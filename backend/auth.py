"""Email-verified authentication for the FinRecon API."""
import base64
from contextlib import contextmanager
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import ssl
import time
from email.message import EmailMessage
from typing import Optional

import psycopg
from fastapi import HTTPException, Request, Response, status
from psycopg.rows import dict_row

SESSION_COOKIE = "finrecon_session"
SESSION_SECONDS = 8 * 60 * 60
MAX_USERNAME_LENGTH = 32
OTP_SECONDS = 10 * 60
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_SECONDS = 60
_OTP_PATTERN = re.compile(r"^[0-9]{6}$")
_USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9._-]{1,32}$")
_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def session_secret() -> bytes:
    value = os.getenv("FINRECON_SESSION_SECRET", "")
    if len(value) < 32:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server.",
        )
    return value.encode("utf-8")


def _database_url() -> str:
    value = os.getenv("FINRECON_DATABASE_URL", "").strip()
    if not value:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server.",
        )
    return value


@contextmanager
def _connect():
    try:
        with psycopg.connect(
            _database_url(), connect_timeout=5, row_factory=dict_row
        ) as connection:
            yield connection
    except HTTPException:
        raise
    except psycopg.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication storage is temporarily unavailable.",
        ) from exc


def initialize_auth_store() -> None:
    with _connect() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_users (
                username_key TEXT PRIMARY KEY,
                username TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_login_challenges (
                challenge_id TEXT PRIMARY KEY,
                username_key TEXT NOT NULL,
                username TEXT NOT NULL,
                email TEXT NOT NULL,
                code_digest TEXT NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                consumed BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                expires_at TIMESTAMPTZ NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE INDEX IF NOT EXISTS auth_login_challenges_email_created
            ON auth_login_challenges (email, created_at DESC)
            """
        )
        initial_username = os.getenv("FINRECON_INITIAL_USERNAME", "").strip()
        initial_email = os.getenv("FINRECON_INITIAL_EMAIL", "").strip()
        if bool(initial_username) != bool(initial_email):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Initial account configuration is incomplete.",
            )
        if initial_username:
            initial_username, username_key, initial_email = _normalize_identity(
                initial_username, initial_email
            )
            if initial_email not in _allowed_emails():
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Initial account email must be approved.",
                )
            existing = connection.execute(
                """
                SELECT username_key, email
                FROM auth_users
                WHERE username_key = %s OR email = %s
                FOR UPDATE
                """,
                (username_key, initial_email),
            ).fetchall()
            if existing and not (
                len(existing) == 1
                and existing[0]["username_key"] == username_key
                and existing[0]["email"] == initial_email
            ):
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Initial account conflicts with a registered account.",
                )
            if not existing:
                connection.execute(
                    """
                    INSERT INTO auth_users (username_key, username, email)
                    VALUES (%s, %s, %s)
                    """,
                    (username_key, initial_username, initial_email),
                )


def _normalize_identity(username: str, email: str):
    username = username.strip()
    email = email.strip().lower()
    if not _USERNAME_PATTERN.fullmatch(username):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Username must be 1–32 characters and use letters, numbers, dots, underscores, or hyphens.",
        )
    if len(email) > 254 or not _EMAIL_PATTERN.fullmatch(email):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter a valid email address.",
        )
    return username, username.casefold(), email


def _allowed_emails():
    configured = os.getenv("FINRECON_ALLOWED_EMAILS", "")
    allowed = {
        item.strip().lower()
        for item in configured.split(",")
        if item.strip()
    }
    if not allowed or any(
        len(email) > 254 or not _EMAIL_PATTERN.fullmatch(email)
        for email in allowed
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server.",
        )
    return allowed


def _smtp_settings():
    host = os.getenv("FINRECON_SMTP_HOST", "").strip()
    sender = os.getenv("FINRECON_SMTP_FROM", "").strip()
    username = os.getenv("FINRECON_SMTP_USERNAME", "").strip()
    password = os.getenv("FINRECON_SMTP_PASSWORD", "")
    try:
        port = int(os.getenv("FINRECON_SMTP_PORT", "587"))
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Email verification is not configured on this server.",
        ) from exc
    if (
        not host
        or not _EMAIL_PATTERN.fullmatch(sender)
        or not 1 <= port <= 65535
        or bool(username) != bool(password)
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Email verification is not configured on this server.",
        )
    return host, port, sender, username, password


def _send_login_code(email: str, code: str) -> None:
    host, port, sender, username, password = _smtp_settings()
    message = EmailMessage()
    message["Subject"] = "Your FinRecon AI sign-in code"
    message["From"] = sender
    message["To"] = email
    message.set_content(
        "Your FinRecon AI sign-in code is {}. It expires in 10 minutes. "
        "If you did not request this code, you can ignore this email.".format(code)
    )
    try:
        with smtplib.SMTP(host, port, timeout=10) as server:
            server.ehlo()
            server.starttls(context=ssl.create_default_context())
            server.ehlo()
            if username:
                server.login(username, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Email verification is temporarily unavailable.",
        ) from exc


def _code_digest(challenge_id: str, code: str) -> str:
    value = "{}:{}".format(challenge_id, code).encode("utf-8")
    return hmac.new(session_secret(), value, hashlib.sha256).hexdigest()


def request_login_code(username: str, email: str) -> str:
    username, username_key, email = _normalize_identity(username, email)
    challenge_id = secrets.token_urlsafe(32)
    allowed_emails = _allowed_emails()

    if email not in allowed_emails:
        return challenge_id

    initialize_auth_store()
    code = "{:06d}".format(secrets.randbelow(1_000_000))
    with _connect() as connection:
        connection.execute(
            "SELECT pg_advisory_xact_lock(hashtext(%s))",
            (email,),
        )
        identities = connection.execute(
            """
            SELECT username_key, email
            FROM auth_users
            WHERE username_key = %s OR email = %s
            FOR UPDATE
            """,
            (username_key, email),
        ).fetchall()
        if identities and not (
            len(identities) == 1
            and identities[0]["username_key"] == username_key
            and identities[0]["email"] == email
        ):
            return challenge_id

        recent_challenge = connection.execute(
            """
            SELECT challenge_id
            FROM auth_login_challenges
            WHERE email = %s
              AND created_at > NOW() - (%s * INTERVAL '1 second')
            LIMIT 1
            """,
            (email, OTP_RESEND_SECONDS),
        ).fetchone()
        if recent_challenge:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="A sign-in code was requested recently. Please wait before trying again.",
            )

        connection.execute(
            "DELETE FROM auth_login_challenges WHERE created_at < NOW() - INTERVAL '1 day'"
        )
        connection.execute(
            """
            INSERT INTO auth_login_challenges
                (challenge_id, username_key, username, email, code_digest, expires_at)
            VALUES (%s, %s, %s, %s, %s, NOW() + (%s * INTERVAL '1 second'))
            """,
            (
                challenge_id,
                username_key,
                username,
                email,
                _code_digest(challenge_id, code),
                OTP_SECONDS,
            ),
        )

    try:
        _send_login_code(email, code)
    except HTTPException:
        with _connect() as connection:
            connection.execute(
                "UPDATE auth_login_challenges SET consumed = TRUE WHERE challenge_id = %s",
                (challenge_id,),
            )
        raise

    return challenge_id


def verify_login_code(challenge_id: str, code: str) -> str:
    if not _OTP_PATTERN.fullmatch(code):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter the six-digit verification code.",
        )
    allowed_emails = _allowed_emails()
    username = None
    invalid = False

    with _connect() as connection:
        challenge = connection.execute(
            """
            SELECT username_key, username, email, code_digest, attempts, consumed,
                   expires_at <= NOW() AS expired
            FROM auth_login_challenges
            WHERE challenge_id = %s
            FOR UPDATE
            """,
            (challenge_id,),
        ).fetchone()
        if (
            not challenge
            or challenge["consumed"]
            or challenge["expired"]
            or challenge["attempts"] >= OTP_MAX_ATTEMPTS
            or challenge["email"] not in allowed_emails
        ):
            invalid = True
        else:
            actual_digest = _code_digest(challenge_id, code)
            if not hmac.compare_digest(actual_digest, challenge["code_digest"]):
                connection.execute(
                    """
                    UPDATE auth_login_challenges
                    SET attempts = attempts + 1
                    WHERE challenge_id = %s
                    """,
                    (challenge_id,),
                )
                invalid = True
            else:
                existing = connection.execute(
                    """
                    SELECT username_key, email
                    FROM auth_users
                    WHERE username_key = %s OR email = %s
                    FOR UPDATE
                    """,
                    (challenge["username_key"], challenge["email"]),
                ).fetchall()
                if existing and not (
                    len(existing) == 1
                    and existing[0]["username_key"] == challenge["username_key"]
                    and existing[0]["email"] == challenge["email"]
                ):
                    invalid = True
                else:
                    if not existing:
                        connection.execute(
                            """
                            INSERT INTO auth_users (username_key, username, email)
                            VALUES (%s, %s, %s)
                            """,
                            (
                                challenge["username_key"],
                                challenge["username"],
                                challenge["email"],
                            ),
                        )
                    connection.execute(
                        "UPDATE auth_login_challenges SET consumed = TRUE WHERE challenge_id = %s",
                        (challenge_id,),
                    )
                    username = challenge["username"]
                    session_secret()

    if invalid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The verification code is invalid or expired. Request a new code and try again.",
        )
    return username


def _encode_payload(payload: dict) -> str:
    raw = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def _decode_payload(value: str) -> dict:
    padded = value + ("=" * (-len(value) % 4))
    return json.loads(base64.urlsafe_b64decode(padded.encode("ascii")))


def create_session_token(username: str, expires_at: int, secret: bytes) -> str:
    payload = _encode_payload(
        {"exp": expires_at, "nonce": secrets.token_urlsafe(18), "sub": username}
    )
    signature = hmac.new(secret, payload.encode("ascii"), hashlib.sha256).hexdigest()
    return "{}.{}".format(payload, signature)


def verify_session_token(token: str, secret: bytes, now: Optional[int] = None):
    try:
        if len(token) > 2048:
            return None
        payload, signature = token.rsplit(".", 1)
        expected = hmac.new(
            secret, payload.encode("ascii"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(signature, expected):
            return None
        data = _decode_payload(payload)
        if not isinstance(data.get("sub"), str) or not data.get("nonce"):
            return None
        current_time = int(time.time()) if now is None else now
        if not isinstance(data.get("exp"), int) or data["exp"] <= current_time:
            return None
        return data["sub"]
    except (ValueError, TypeError, UnicodeError, json.JSONDecodeError):
        return None


def _cookie_settings():
    is_development = os.getenv("APP_ENV", "").lower() == "development"
    return {
        "secure": not is_development,
        "samesite": "lax" if is_development else "none",
    }


def set_session_cookie(response: Response, token: str) -> None:
    settings = _cookie_settings()
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=SESSION_SECONDS,
        httponly=True,
        secure=settings["secure"],
        samesite=settings["samesite"],
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    settings = _cookie_settings()
    response.delete_cookie(
        SESSION_COOKIE,
        path="/",
        httponly=True,
        secure=settings["secure"],
        samesite=settings["samesite"],
    )


def validate_request_origin(request: Request) -> None:
    origin = request.headers.get("origin", "").rstrip("/")
    if not origin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="A valid request origin is required.",
        )
    allowed = {
        item.strip().rstrip("/")
        for item in os.getenv("ALLOWED_ORIGINS", "").split(",")
        if item.strip()
    }
    frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    if frontend_url:
        allowed.add(frontend_url)
    allowed.update(
        {
            "https://finrecon-ai-beryl.vercel.app",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        }
    )
    if origin not in allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Request origin is not allowed.",
        )


def require_session(request: Request) -> str:
    secret = session_secret()
    token = request.cookies.get(SESSION_COOKIE, "")
    username = verify_session_token(token, secret) if token else None
    if username is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        validate_request_origin(request)

    _, username_key, _ = _normalize_identity(username, "session@example.com")
    with _connect() as connection:
        user = connection.execute(
            "SELECT username, email FROM auth_users WHERE username_key = %s",
            (username_key,),
        ).fetchone()
    if not user or user["email"] not in _allowed_emails():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return user["username"]
