-- PostgreSQL Database Schema for Healthcare CRM (HCP Module)

-- Drop tables if they exist (for clean initialization)
DROP TABLE IF EXISTS Interactions CASCADE;
DROP TABLE IF EXISTS Products CASCADE;
DROP TABLE IF EXISTS HealthcareProfessionals CASCADE;
DROP TABLE IF EXISTS Users CASCADE;

-- Users Table (CRM Representatives / HCP Sales Reps)
CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Healthcare Professionals (HCPs / Doctors) Table
CREATE TABLE HealthcareProfessionals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    hospital VARCHAR(150) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pharmaceutical Products Table
CREATE TABLE Products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interactions Table (HCP Visits / Logs)
CREATE TABLE Interactions (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER REFERENCES HealthcareProfessionals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    time TIME NOT NULL,
    interaction_type VARCHAR(50) NOT NULL, -- e.g., Meeting, Email, Phone, Video
    topics TEXT NOT NULL,                  -- Commas or JSON list of products/topics discussed
    summary TEXT,                          -- AI generated or rep entered summary
    sentiment VARCHAR(20) NOT NULL,        -- Positive, Neutral, Negative
    materials TEXT,                        -- Educational materials shared
    samples TEXT,                          -- Samples distributed
    outcome TEXT NOT NULL,                 -- Outcomes of meeting
    follow_up TEXT,                        -- Follow-up actions required
    voice_url VARCHAR(255),                -- Simulated link to voice transcript/file
    attachments VARCHAR(255),              -- Simulated link to attachments
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
