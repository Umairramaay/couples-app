import os
import sys
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "pulse.settings")
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

username = os.getenv("DJANGO_SUPERUSER_USERNAME", "admin")
email = os.getenv("DJANGO_SUPERUSER_EMAIL", "admin@example.com")
password = os.getenv("DJANGO_SUPERUSER_PASSWORD", "admin123")
country_code = os.getenv("DJANGO_SUPERUSER_COUNTRY_CODE", "+1")
phone_number = os.getenv("DJANGO_SUPERUSER_PHONE", "0000000000")

try:
    if not User.objects.filter(username=username).exists():
        User.objects.create_superuser(
            username,
            email,
            password,
            country_code=country_code,
            phone_number=phone_number,
        )
        print("Superuser created", flush=True)
    else:
        print("Superuser already exists", flush=True)
except Exception as e:
    print(f"Superuser creation failed: {e}", flush=True)
    sys.exit(1)
