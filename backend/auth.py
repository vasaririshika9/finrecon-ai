"""Environment-provisioned authentication for the FinRecon API."""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Optional

from fastapi import HTTPException, Request, Response, status

SESSION_COOKIE = "finrecon_session"
SESSION_SECONDS = 8 * 60 * 60
REMEMBERED_SESSION_SECONDS = 30 * 24 * 60 * 60
MAX_CREDENTIAL_LENGTH = 10
_SCRYPT_N = 2**14
_SCRYPT_R = 8
_SCRYPT_P = 1
_HASH_BYTES = 32


def hash_password(password: str) -> str:
    """Create a salted scrypt hash suitable for FINRECON_PASSWORD_HASH."""
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=_SCRYPT_N,
        r=_SCRYPT_R,
        p=_SCRYPT_P,
        dklen=_HASH_BYTES,
    )
    return "scrypt${}${}${}${}${}".format(
        _SCRYPT_N,
        _SCRYPT_R,
        _SCRYPT_P,
        salt.hex(),
        digest.hex(),
    )


def verify_password(password: str, encoded_hash: str) -> bool:
    """Compare a submitted password with the configured salted scrypt hash."""
    try:
        algorithm, n, r, p, salt_hex, digest_hex = encoded_hash.split("$")
        if algorithm != "scrypt":
            return False
        n_value, r_value, p_value = int(n), int(r), int(p)
        if (n_value, r_value, p_value) != (_SCRYPT_N, _SCRYPT_R, _SCRYPT_P):
            return False
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
        if len(salt) != 16 or len(expected) != _HASH_BYTES:
            return False
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=n_value,
            r=r_value,
            p=p_value,
            dklen=len(expected),
        )
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def _session_secret() -> bytes:
    value = os.getenv("FINRECON_SESSION_SECRET", "")
    if len(value) < 32:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server.",
        )
    return value.encode("utf-8")


def _configured_credentials():
    username = os.getenv("FINRECON_USERNAME", "")
    password_hash = os.getenv("FINRECON_PASSWORD_HASH", "")
    secret = _session_secret()
    if (
        not username
        or len(username) > MAX_CREDENTIAL_LENGTH
        or not password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server.",
        )
    return username, password_hash, secret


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
        configured_user = os.getenv("FINRECON_USERNAME", "")
        if not hmac.compare_digest(
            data["sub"].encode("utf-8"), configured_user.encode("utf-8")
        ):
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


def set_session_cookie(
    response: Response, token: str, remember_me: bool
) -> None:
    settings = _cookie_settings()
    cookie_options = {
        "key": SESSION_COOKIE,
        "value": token,
        "httponly": True,
        "secure": settings["secure"],
        "samesite": settings["samesite"],
        "path": "/",
    }
    if remember_me:
        cookie_options["max_age"] = REMEMBERED_SESSION_SECONDS
    response.set_cookie(**cookie_options)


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


def authenticate(username: str, password: str):
    configured_username, password_hash, secret = _configured_credentials()
    valid_username = hmac.compare_digest(
        username.encode("utf-8"), configured_username.encode("utf-8")
    )
    valid_password = verify_password(password, password_hash)
    if not (valid_username and valid_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    return configured_username, secret


def require_session(request: Request) -> str:
    _, _, secret = _configured_credentials()
    token = request.cookies.get(SESSION_COOKIE, "")
    username = verify_session_token(token, secret) if token else None
    if username is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        validate_request_origin(request)
    return username
