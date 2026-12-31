CREATE TABLE IF NOT EXISTS users (
  id           SERIAL PRIMARY KEY,
  full_name    VARCHAR(50)  NOT NULL,
  email        VARCHAR(120) NOT NULL UNIQUE,
  passwordhash TEXT         NOT NULL,
  role         VARCHAR(20)  NOT NULL DEFAULT 'doctor',
  staff_code   VARCHAR(40),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_staff_code_unique
  ON users (staff_code) WHERE staff_code IS NOT NULL;

CREATE SEQUENCE IF NOT EXISTS doctor_id_seq START 1;
CREATE SEQUENCE IF NOT EXISTS staff_id_seq START 1;

CREATE TABLE IF NOT EXISTS used_authorization_codes (
  id SERIAL PRIMARY KEY,
  code_hash CHAR(64) NOT NULL UNIQUE,
  used_by_role VARCHAR(20) NOT NULL CHECK (used_by_role IN ('doctor','kiosk_staff')),
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patients (
  id             SERIAL PRIMARY KEY,
  patient_code   VARCHAR(30)  NOT NULL UNIQUE,
  full_name VARCHAR(150),
  first_name     VARCHAR(60),
  last_name      VARCHAR(60),
  age            INTEGER,
  phone          VARCHAR(25),
  pregnancy_week INTEGER,
  emergency_contact_name  VARCHAR(100),
  emergency_contact_phone VARCHAR(25),
  assigned_doctor_id INTEGER NOT NULL REFERENCES users(id),
  next_clinic_visit  DATE,
  portal_active      BOOLEAN NOT NULL DEFAULT TRUE,
  patient_password_hash TEXT,
  portal_closed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS readings (
  id          SERIAL PRIMARY KEY,
  patient_id  INTEGER      NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  heart_rate  NUMERIC(5,1) NOT NULL,
  spo2        NUMERIC(5,1) NOT NULL,
  kick_count  INTEGER,
  temperature NUMERIC(4,1),
  feelings    VARCHAR(1000),
  kiosk_staff_id INTEGER REFERENCES users(id),
  recorded_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alerts (
  id          SERIAL PRIMARY KEY,
  patient_id  INTEGER     NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  reading_id  INTEGER     REFERENCES readings(id) ON DELETE CASCADE,
  alert_type  VARCHAR(30) NOT NULL,
  message     TEXT        NOT NULL,
  severity    VARCHAR(10) NOT NULL,
  is_resolved BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_notes (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id  INTEGER NOT NULL REFERENCES users(id),
  note_type  VARCHAR(20) NOT NULL DEFAULT 'recommendation',
  note       TEXT NOT NULL,
  visible_to_patient BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION set_next_clinic_visit()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.next_clinic_visit IS NULL THEN
    NEW.next_clinic_visit := (NEW.created_at::date + INTERVAL '1 month')::date;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS patients_set_next_clinic_visit ON patients;
CREATE TRIGGER patients_set_next_clinic_visit
  BEFORE INSERT ON patients
  FOR EACH ROW
  EXECUTE FUNCTION set_next_clinic_visit();

CREATE SEQUENCE IF NOT EXISTS patient_code_seq START 1;

CREATE INDEX IF NOT EXISTS patients_doctor_idx        ON patients(assigned_doctor_id);
CREATE INDEX IF NOT EXISTS notes_patient_time_idx     ON patient_notes(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS patients_portal_lookup_idx ON patients (patient_code, LOWER(first_name)) WHERE portal_active = TRUE;
CREATE INDEX IF NOT EXISTS readings_patient_time      ON readings (patient_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS alerts_open                ON alerts (patient_id) WHERE is_resolved = FALSE;