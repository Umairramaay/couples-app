-- PostgreSQL initialization script for couples-app
-- This script is run when the PostgreSQL container starts for the first time

-- Enable useful extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create a testing database for automated tests
CREATE DATABASE pulse_test
    TEMPLATE template0
    ENCODING 'UTF8'
    LC_COLLATE 'C'
    LC_CTYPE 'C';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE pulse_test TO pulse;

-- Log initialization
SELECT 'PostgreSQL initialized successfully' as status;
