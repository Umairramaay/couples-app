#!/bin/bash
set -e

# Start pgAdmin in the background
/entrypoint.sh &
PGADMIN_PID=$!

# Wait for pgAdmin to start
sleep 10

# Register the PostgreSQL server using pgAdmin's API
python3 << 'EOF'
import json
import os
import time

# pgAdmin directories
pgadmin_config_dir = '/var/lib/pgadmin'
servers_json = os.path.join(pgadmin_config_dir, 'servers.json')

# Server configuration
server_config = {
    "Servers": {
        "1": {
            "Name": "Couples Database",
            "Group": "Servers",
            "Host": "db",
            "Port": 5432,
            "MaintenanceDB": "postgres",
            "Username": "couples_user",
            "Password": "couples_password_123",
            "SSLMode": "prefer",
            "Shared": False,
            "SSLCompression": False,
            "Timeout": 0,
            "TrustServerCertificate": False
        }
    }
}

# Ensure the directory exists
os.makedirs(pgadmin_config_dir, exist_ok=True)

# Write servers.json
try:
    with open(servers_json, 'w') as f:
        json.dump(server_config, f, indent=2)
    print(f"✓ Server configuration written to {servers_json}")
except Exception as e:
    print(f"✗ Error writing servers.json: {e}")

EOF

# Keep the main process running
wait $PGADMIN_PID
