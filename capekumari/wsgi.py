"""WSGI config for Cape Kumari Marine."""
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "capekumari.settings")
application = get_wsgi_application()
