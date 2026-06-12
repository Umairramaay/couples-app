FROM python:3.11-slim AS production

WORKDIR /app

# Install only runtime deps; remove apt cache in same layer to keep image small
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python deps in a separate layer for better caching
# gcc needed only during pip install, so install + remove in one layer
COPY requirements.txt .
RUN apt-get update && apt-get install -y --no-install-recommends gcc \
    && pip install --upgrade pip --no-cache-dir \
    && pip install -r requirements.txt --no-cache-dir \
    && apt-get purge -y gcc \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user and staticfiles dir with correct ownership
RUN useradd -m -u 1000 appuser && mkdir -p /app/staticfiles && chown appuser:appuser /app/staticfiles

# Copy app code and entrypoint
COPY --chown=appuser:appuser . .
COPY --chown=appuser:appuser docker/entrypoint.sh /app/entrypoint.sh
RUN sed -i 's/\r$//' /app/entrypoint.sh && chmod +x /app/entrypoint.sh

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:8000/health/ || exit 1

ENTRYPOINT ["/app/entrypoint.sh"]
# 1 worker + 2 threads: safe for 256MB; avoids the per-worker memory overhead of multiple processes
CMD ["gunicorn", "pulse.wsgi:application", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "1", \
     "--threads", "2", \
     "--timeout", "60", \
     "--max-requests", "1000", \
     "--max-requests-jitter", "100"]
