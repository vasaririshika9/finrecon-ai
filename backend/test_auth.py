import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException, Response
from fastapi.testclient import TestClient

from auth import (
    _normalize_identity,
    create_session_token,
    request_login_code,
    set_session_cookie,
    verify_session_token,
)
import main


class AuthenticationHelpersTests(unittest.TestCase):
    def test_session_token_requires_valid_signature_and_expiry(self):
        secret = b"test-signing-secret-that-is-long-enough"
        token = create_session_token("finance", 200, secret)

        self.assertEqual(verify_session_token(token, secret, now=100), "finance")
        self.assertIsNone(verify_session_token(token, secret, now=200))
        self.assertIsNone(verify_session_token(token + "tampered", secret, now=100))
        self.assertIsNone(
            verify_session_token(token, b"a-different-signing-secret", now=100)
        )

    def test_identity_normalization_and_validation(self):
        self.assertEqual(
            _normalize_identity(" Finance.Team ", " User@Example.com "),
            ("Finance.Team", "finance.team", "user@example.com"),
        )
        with self.assertRaises(HTTPException):
            _normalize_identity("invalid username", "user@example.com")
        with self.assertRaises(HTTPException):
            _normalize_identity("finance", "not-an-email")

    def test_unapproved_email_does_not_issue_or_send_a_code(self):
        with patch.dict(
            os.environ,
            {
                "FINRECON_ALLOWED_EMAILS": "approved@example.com",
                "FINRECON_SESSION_SECRET": "test-signing-secret-that-is-long-enough",
            },
        ), patch("auth.initialize_auth_store") as initialize_store, patch(
            "auth._send_login_code"
        ) as send_code:
            challenge_id = request_login_code("finance", "other@example.com")

        self.assertTrue(challenge_id)
        initialize_store.assert_not_called()
        send_code.assert_not_called()

    def test_production_session_cookie_is_secure_and_http_only(self):
        response = Response()
        with patch.dict(os.environ, {"APP_ENV": "production"}):
            set_session_cookie(response, "signed-token")

        cookie = response.headers["set-cookie"]
        self.assertIn("HttpOnly", cookie)
        self.assertIn("Secure", cookie)
        self.assertIn("SameSite=none", cookie)
        self.assertIn("Max-Age=28800", cookie)


class AuthenticationRouteTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)

    def test_login_request_and_code_verification_issue_session(self):
        with patch("main.request_login_code", return_value="challenge-id"), patch(
            "main.verify_login_code", return_value="finance"
        ), patch(
            "main.session_secret",
            return_value=b"test-signing-secret-that-is-long-enough",
        ):
            request = self.client.post(
                "/auth/login",
                json={"username": "finance", "email": "finance@example.com"},
                headers={"origin": "http://localhost:5173"},
            )
            verification = self.client.post(
                "/auth/login/verify",
                json={"challenge_id": "challenge-id", "code": "123456"},
                headers={"origin": "http://localhost:5173"},
            )

        self.assertEqual(request.status_code, 200)
        self.assertEqual(request.json()["challenge_id"], "challenge-id")
        self.assertEqual(verification.status_code, 200)
        self.assertEqual(verification.json(), {"username": "finance"})
        self.assertIn("finrecon_session=", verification.headers["set-cookie"])

    def test_password_login_payload_is_rejected(self):
        response = self.client.post(
            "/auth/login",
            json={"username": "finance", "password": "unneeded"},
            headers={"origin": "http://localhost:5173"},
        )

        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
