-- ====================================================================
-- MARLET.AI AUTHENTICATION, PROFILE & KYC PRODUCTION SCHEMA
-- PostgreSQL 14+ compatible
-- ====================================================================

-- 1. USERS TABLE (Primary Authentication Entity)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(64) UNIQUE NOT NULL,
    password_hash TEXT, -- NULL for OAuth-only users
    full_name VARCHAR(128) NOT NULL,
    phone VARCHAR(32),
    role VARCHAR(32) DEFAULT 'freelancer', -- 'freelancer', 'client', 'company', 'admin'
    auth_provider VARCHAR(32) NOT NULL DEFAULT 'local', -- 'local', 'google', 'otp'
    google_id VARCHAR(128) UNIQUE,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    kyc_status VARCHAR(32) DEFAULT 'not_started', -- 'not_started', 'pending', 'verified', 'rejected', 'requires_action'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);

-- 2. USER SESSIONS (Stateful Secure Token Storage)
CREATE TABLE IF NOT EXISTS user_sessions (
    token VARCHAR(128) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_agent TEXT,
    ip_address VARCHAR(64),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);

-- 3. PROFILES (Professional Details & Marketplace Metadata)
CREATE TABLE IF NOT EXISTS profiles (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    headline VARCHAR(255),
    bio TEXT,
    location VARCHAR(128),
    professional_category VARCHAR(128),
    hourly_rate NUMERIC(10, 2) DEFAULT 0,
    availability_status VARCHAR(32) DEFAULT 'available', -- 'available', 'busy', 'offline', 'on-session'
    portfolio_url TEXT,
    github_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. USER SKILLS
CREATE TABLE IF NOT EXISTS user_skills (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_name VARCHAR(128) NOT NULL,
    proficiency VARCHAR(32) DEFAULT 'intermediate', -- 'beginner', 'intermediate', 'expert'
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, skill_name)
);

CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);

-- 5. USER PROJECTS / PORTFOLIO
CREATE TABLE IF NOT EXISTS user_projects (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    skills JSONB DEFAULT '[]',
    technologies JSONB DEFAULT '[]',
    project_image TEXT,
    demo_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    category VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_projects_user_id ON user_projects(user_id);

-- 6. USER VERIFICATION (KYC Records)
CREATE TABLE IF NOT EXISTS user_verification (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type VARCHAR(64) NOT NULL, -- 'passport', 'driving_license', 'national_id'
    document_number VARCHAR(128),
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'rejected', 'requires_action'
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_user_verification_user_id ON user_verification(user_id);

-- 7. USER SETTINGS
CREATE TABLE IF NOT EXISTS user_settings (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT TRUE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    theme VARCHAR(32) DEFAULT 'dark',
    language VARCHAR(16) DEFAULT 'en',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. PASSWORD RESETS
CREATE TABLE IF NOT EXISTS password_resets (
    token VARCHAR(128) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. OTP CODES (Mobile & Email OTP verification)
CREATE TABLE IF NOT EXISTS otp_codes (
    identifier VARCHAR(255) NOT NULL,
    code VARCHAR(8) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (identifier, code)
);

-- 10. AUTH EVENTS (Audit Trail)
CREATE TABLE IF NOT EXISTS auth_events (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64),
    event_type VARCHAR(64) NOT NULL, -- 'register', 'login', 'logout', 'password_reset', 'kyc_submit'
    ip_address VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
