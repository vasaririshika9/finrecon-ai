"""Interactively generate values for the backend authentication environment."""
import getpass
import secrets

from auth import MAX_CREDENTIAL_LENGTH, hash_password


def main():
    username = input("FinRecon username (1-10 characters): ").strip()
    if not username or len(username) > MAX_CREDENTIAL_LENGTH:
        raise SystemExit("Username must contain between 1 and 10 characters.")

    password = getpass.getpass("FinRecon password (1-10 characters): ")
    if not password or len(password) > MAX_CREDENTIAL_LENGTH:
        raise SystemExit("Password must contain between 1 and 10 characters.")
    confirmation = getpass.getpass("Confirm password: ")
    if password != confirmation:
        raise SystemExit("Passwords do not match.")

    print("\nAdd these values to the backend deployment environment:")
    print("FINRECON_USERNAME={}".format(username))
    print("FINRECON_PASSWORD_HASH={}".format(hash_password(password)))
    print("FINRECON_SESSION_SECRET={}".format(secrets.token_urlsafe(48)))


if __name__ == "__main__":
    main()
