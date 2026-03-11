web: cd backend && python manage.py migrate && gunicorn pulse.wsgi:application --bind 0.0.0.0:$PORT --workers 4 --worker-class sync --timeout 60
