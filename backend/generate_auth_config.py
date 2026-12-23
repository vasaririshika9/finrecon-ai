"""Generate a signing secret for the backend authentication environment."""
import secrets


def main():
    print("Add this value to the backend deployment environment:")
    print("FINRECON_SESSION_SECRET={}".format(secrets.token_urlsafe(48)))


if __name__ == "__main__":
    main()
