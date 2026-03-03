#!/bin/sh
# Frontend entrypoint for dynamic environment variable substitution

set -e

# Substitute environment variables in index.html if needed
# This allows runtime configuration without rebuilding the image
if [ -n "$VITE_API_URL" ]; then
  sed -i "s|__VITE_API_URL__|$VITE_API_URL|g" /usr/share/nginx/html/index.html || true
fi

# Pass control to the main nginx process
exec "$@"
