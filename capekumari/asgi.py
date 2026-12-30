"""ASGI config for Cape Kumari Marine."""
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "capekumari.settings")
application = get_asgi_application()
