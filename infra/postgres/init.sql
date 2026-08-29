-- CivicPulse+ Database Initialization Script
-- Creates all required databases and schemas

-- Create databases
CREATE DATABASE civicpulse_users;
CREATE DATABASE civicpulse_grievances;
CREATE DATABASE civicpulse_audit;
CREATE DATABASE civicpulse_analytics;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE civicpulse_users TO civicpulse;
GRANT ALL PRIVILEGES ON DATABASE civicpulse_grievances TO civicpulse;
GRANT ALL PRIVILEGES ON DATABASE civicpulse_audit TO civicpulse;
GRANT ALL PRIVILEGES ON DATABASE civicpulse_analytics TO civicpulse;

-- Connect to civicpulse_users and create schema
\c civicpulse_users;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'CITIZEN',
    department_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Connect to civicpulse_grievances and create schema
\c civicpulse_grievances;

CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    sla_hours INTEGER DEFAULT 72,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS grievances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    citizen_id UUID NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    status VARCHAR(50) DEFAULT 'SUBMITTED' CHECK (status IN (
        'SUBMITTED', 'AI_PROCESSING', 'PENDING_REVIEW', 'ASSIGNED',
        'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'REOPENED', 'REJECTED', 'CLOSED'
    )),
    priority VARCHAR(20) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    department_id UUID REFERENCES departments(id),
    assigned_officer_id UUID,
    ai_category VARCHAR(100),
    ai_confidence DECIMAL(5,4),
    ai_priority VARCHAR(20) CHECK (ai_priority IS NULL OR ai_priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    ai_priority_score DECIMAL(5,4),
    ai_keywords TEXT,
    ai_explanation TEXT,
    is_ai_overridden BOOLEAN DEFAULT false,
    override_justification TEXT,
    override_by UUID,
    requires_human_review BOOLEAN DEFAULT false,
    human_review_reason VARCHAR(255),
    reviewed_by UUID,
    reviewed_at TIMESTAMP,
    duplicate_of UUID REFERENCES grievances(id),
    similarity_score DECIMAL(5,4),
    sla_deadline TIMESTAMP,
    sla_breached BOOLEAN DEFAULT false,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_grievances_citizen ON grievances(citizen_id);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_department ON grievances(department_id);
CREATE INDEX IF NOT EXISTS idx_grievances_officer ON grievances(assigned_officer_id);

CREATE TABLE IF NOT EXISTS grievance_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grievance_id UUID REFERENCES grievances(id),
    old_status VARCHAR(50) CHECK (old_status IS NULL OR old_status IN (
        'SUBMITTED', 'AI_PROCESSING', 'PENDING_REVIEW', 'ASSIGNED',
        'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'REOPENED', 'REJECTED', 'CLOSED'
    )),
    new_status VARCHAR(50) NOT NULL CHECK (new_status IN (
        'SUBMITTED', 'AI_PROCESSING', 'PENDING_REVIEW', 'ASSIGNED',
        'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'REOPENED', 'REJECTED', 'CLOSED'
    )),
    changed_by UUID NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS grievance_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grievance_id UUID REFERENCES grievances(id),
    citizen_id UUID NOT NULL,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default departments
INSERT INTO departments (name, description, sla_hours) VALUES
    ('Public Works Department', 'Roads, bridges, and infrastructure', 72),
    ('Water Resources Department', 'Water supply and drainage', 48),
    ('Power & Energy Department', 'Electricity and power supply', 24),
    ('Municipal Corporation', 'Sanitation, waste management, and civic amenities', 72),
    ('Police Department', 'Law enforcement and public safety', 24),
    ('Health Department', 'Healthcare and public health', 48),
    ('Education Department', 'Schools, colleges, and education', 96),
    ('Transport Department', 'Public transport and traffic', 72),
    ('Housing & Urban Development', 'Housing schemes and urban planning', 120),
    ('Environment Department', 'Environmental protection and pollution control', 72),
    ('Revenue Department', 'Tax and revenue matters', 96),
    ('Social Welfare Department', 'Social welfare schemes and programs', 96),
    ('Anti-Corruption Bureau', 'Corruption complaints and investigations', 48),
    ('General Administration', 'General complaints and unclassified', 72)
ON CONFLICT (name) DO NOTHING;

-- Connect to civicpulse_audit and create schema
\c civicpulse_audit;

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    actor_id VARCHAR(255) NOT NULL,
    actor_role VARCHAR(50),
    old_value JSONB,
    new_value JSONB,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

-- Connect to civicpulse_analytics and create schema
\c civicpulse_analytics;

CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,
    grievance_id VARCHAR(255),
    department_id VARCHAR(255),
    officer_id VARCHAR(255),
    category VARCHAR(100),
    priority VARCHAR(20),
    resolution_time_hours DECIMAL(10,2),
    sla_met BOOLEAN,
    ai_accuracy BOOLEAN,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_dept ON analytics_events(department_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at);
