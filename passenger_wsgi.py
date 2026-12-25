"""Entry point for Phusion Passenger (the slowbrew host). See docs/DEPLOY.md."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault("CODEMATH_ENV", "production")  # Secure cookies; refuse to start without a pepper

from app import create_app  # noqa: E402

application = create_app()
