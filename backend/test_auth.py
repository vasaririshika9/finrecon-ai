import os
import unittest
from unittest.mock import patch

from fastapi import Response

from auth import (
    create_session_token,
    hash_password,
    set_session_cookie,
    verify_password,
    verify_session_token,
)


class AuthenticationHelpersTests(unittest.TestCase):
    def test_password_hash_is_salted_and_verifies(self):
        first_hash = hash_password("securepass")
        second_hash = hash_password("securepass")

        self.assertNotEqual(first_hash, second_hash)
        self.assertTrue(verify_password("securepass", first_hash))
        self.assertFalse(verify_password("wrongpass", first_hash))
        self.assertFalse(verify_password("securepass", "invalid"))

    def test_session_token_requires_valid_signature_and_expiry(self):
        secret = b"test-signing-secret-that-is-long-enough"
        with patch.dict(os.environ, {"FINRECON_USERNAME": "finance"}):
            token = create_session_token("finance", 200, secret)

            self.assertEqual(verify_session_token(token, secret, now=100), "finance")
            self.assertIsNone(verify_session_token(token, secret, now=200))
            self.assertIsNone(
                verify_session_token(token + "tampered", secret, now=100)
            )
            self.assertIsNone(
                verify_session_token(token, b"a-different-signing-secret", now=100)
            )

    def test_production_session_cookie_is_secure_and_http_only(self):
        response = Response()
        with patch.dict(os.environ, {"APP_ENV": "production"}):
            set_session_cookie(response, "signed-token", remember_me=True)

        cookie = response.headers["set-cookie"]
        self.assertIn("HttpOnly", cookie)
        self.assertIn("Secure", cookie)
        self.assertIn("SameSite=none", cookie)
        self.assertIn("Max-Age=2592000", cookie)


if __name__ == "__main__":
    unittest.main()
