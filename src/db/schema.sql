CREATE TABEL user (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(250) NOT NULL,
    email VARCHAR(250) NOT NULL UNIQUE,
    passwordHash VARCHAR(250) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
)