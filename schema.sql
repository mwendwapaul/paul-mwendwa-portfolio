-- ============================================================
--  Paul Mwendwa Portfolio — MySQL Database Schema
--  Student Management System
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_mgmt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_mgmt;

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(10)  NOT NULL UNIQUE,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  course      VARCHAR(80)  NOT NULL,
  gpa         DECIMAL(3,2) DEFAULT 0.00 CHECK (gpa >= 0.00 AND gpa <= 4.00),
  status      ENUM('Active','Review','Inactive') DEFAULT 'Active',
  enrolled_at DATE         NOT NULL DEFAULT (CURRENT_DATE),
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_course (course)
) ENGINE=InnoDB;

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(20)  NOT NULL UNIQUE,
  name        VARCHAR(120) NOT NULL,
  credits     INT          DEFAULT 3,
  department  VARCHAR(80),
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Enrollments (junction)
CREATE TABLE IF NOT EXISTS enrollments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT NOT NULL,
  course_id   INT NOT NULL,
  grade       DECIMAL(3,2),
  semester    VARCHAR(20),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id)  REFERENCES courses(id)  ON DELETE CASCADE,
  UNIQUE KEY uq_enroll (student_id, course_id, semester)
) ENGINE=InnoDB;

-- Chat logs (AI chatbot)
CREATE TABLE IF NOT EXISTS chat_logs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  session_id  VARCHAR(64),
  role        ENUM('user','bot') NOT NULL,
  message     TEXT NOT NULL,
  intent      VARCHAR(50),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_session (session_id)
) ENGINE=InnoDB;

-- Contact messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  message     TEXT NOT NULL,
  read_status BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Seed data ──
INSERT INTO courses (code, name, credits, department) VALUES
  ('CS 101', 'Introduction to Programming',      3, 'Computer Science'),
  ('CS 201', 'Data Structures & Algorithms',     3, 'Computer Science'),
  ('CS 301', 'Software Engineering',             3, 'Computer Science'),
  ('CS 401', 'Artificial Intelligence',          3, 'Computer Science'),
  ('IT 101', 'IT Fundamentals',                  3, 'Information Technology'),
  ('IT 201', 'Database Management Systems',      3, 'Information Technology'),
  ('NET 101','Computer Networks',                3, 'Networking'),
  ('NET 201','Network Security',                 3, 'Networking');

INSERT INTO students (student_id, full_name, email, course, gpa, status, enrolled_at) VALUES
  ('S-001', 'Alice Kamau',    'alice.kamau@uni.ac.ke',    'CS 301',  3.80, 'Active',   '2023-09-01'),
  ('S-002', 'Brian Odhiambo', 'brian.o@uni.ac.ke',        'IT 201',  3.50, 'Active',   '2023-09-01'),
  ('S-003', 'Carol Wanjiku',  'carol.w@uni.ac.ke',        'NET 101', 3.20, 'Review',   '2023-09-01'),
  ('S-004', 'David Mwangi',   'david.m@uni.ac.ke',        'CS 401',  3.90, 'Active',   '2023-09-01'),
  ('S-005', 'Eve Njoroge',    'eve.n@uni.ac.ke',          'IT 101',  3.10, 'Active',   '2024-01-15'),
  ('S-006', 'Frank Otieno',   'frank.o@uni.ac.ke',        'CS 201',  2.80, 'Inactive', '2023-09-01');
