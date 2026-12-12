CREATE TABLE IF NOT EXISTS  users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(250) NOT NULL,
    email VARCHAR(250) NOT NULL UNIQUE,
    passwordHash VARCHAR(250) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW()
);