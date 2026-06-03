-- Siba database ya HRMS niba ihari
DROP DATABASE IF EXISTS HRMS;
-- Kora database ya HRMS
CREATE DATABASE HRMS;
-- Koresha database ya HRMS
USE HRMS;

-- Kora table ya Department (Ishami)
CREATE TABLE Department (
  DepartmentID INT AUTO_INCREMENT PRIMARY KEY,
  DepartmentName VARCHAR(100) NOT NULL UNIQUE
);

-- Kora table ya Position (Umwanya w'akazi)
CREATE TABLE `Position` (
  PositionID INT AUTO_INCREMENT PRIMARY KEY,
  PositionName VARCHAR(100) NOT NULL,
  RequiredQualification VARCHAR(255) NOT NULL
);

-- Kora table ya Employee (Umukozi)
CREATE TABLE Employee (
  EmployeeID INT AUTO_INCREMENT PRIMARY KEY,
  EmpFirstName VARCHAR(50) NOT NULL,
  EmpLastName VARCHAR(50) NOT NULL,
  EmpGender ENUM('Male', 'Female', 'Other') NOT NULL,
  EmpDateOfBirth DATE NOT NULL,
  EmpEmail VARCHAR(100) NOT NULL UNIQUE,
  EmpTelephone VARCHAR(20) NOT NULL,
  EmpAddress VARCHAR(255) NOT NULL,
  EmploymentDate DATE NOT NULL,
  EmpStatus ENUM('active', 'on leave', 'blacklisted', 'dismissed', 'resigned') DEFAULT 'active',
  LeaveStartDate DATE DEFAULT NULL,
  DepartmentID INT,
  PositionID INT,
  FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID) ON DELETE SET NULL,
  FOREIGN KEY (PositionID) REFERENCES `Position`(PositionID) ON DELETE SET NULL
);

-- Users table with Role for RBAC and ResetToken for password reset
-- Kora table ya Users (Abakoresha sisitemu) hamwe na Role kugirango dukore RBAC na ResetToken kugirango dusubize ijambo ry'ibanga
CREATE TABLE Users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  Username VARCHAR(50) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  Role ENUM('admin', 'manager', 'employee') NOT NULL DEFAULT 'employee',
  ResetToken VARCHAR(255) DEFAULT NULL,
  ResetTokenExpiry DATETIME DEFAULT NULL,
  EmployeeID INT UNIQUE,
  FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID) ON DELETE CASCADE
);

-- Injiza amakuru mu table ya Department (Amashami)
INSERT INTO Department (DepartmentName) VALUES
  ('Human Resources'), ('Finance'), ('IT'), ('Sales'), ('Operations');

-- Injiza amakuru mu table ya Position (Imyanya y'akazi)
INSERT INTO `Position` (PositionName, RequiredQualification) VALUES
  ('HR Manager', 'Bachelors in HR'),
  ('Software Engineer', 'Bachelors in Computer Science'),
  ('Accountant', 'Bachelors in Accounting'),
  ('Sales Executive', 'Diploma in Business'),
  ('Operations Manager', 'Bachelors in Business Administration');

-- Injiza amakuru mu table ya Employee (Abakozi)
INSERT INTO Employee (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmploymentDate, EmpStatus, LeaveStartDate, DepartmentID, PositionID) VALUES
  ('Alice', 'Uwimana', 'Female', '1990-05-14', 'alice@dnf.rw', '0781000001', 'Kigali, Gasabo', '2020-01-15', 'active', NULL, 1, 1),
  ('Bob', 'Nkurunziza', 'Male', '1988-08-22', 'bob@dnf.rw', '0781000002', 'Kigali, Kicukiro', '2019-03-10', 'on leave', '2024-11-01', 2, 3),
  ('Clara', 'Mukamana', 'Female', '1995-12-01', 'clara@dnf.rw', '0781000003', 'Kigali, Nyarugenge', '2021-07-20', 'on leave', '2024-12-15', 3, 2),
  ('David', 'Habimana', 'Male', '1992-03-30', 'david@dnf.rw', '0781000004', 'Kigali, Gasabo', '2018-06-01', 'active', NULL, 4, 4),
  ('Eva', 'Ingabire', 'Female', '1993-09-17', 'eva@dnf.rw', '0781000005', 'Kigali, Kicukiro', '2022-02-28', 'resigned', NULL, 5, 5);

-- Passwords: admin=Admin@2024 | manager=Manager@2024 | employee=Employee@2024
-- Injiza amakuru mu table ya Users (Abakoresha sisitemu) | Amagambo y'ibanga: admin=Admin@2024 | manager=Manager@2024 | employee=Employee@2024
INSERT INTO Users (Username, Password, Role, EmployeeID) VALUES
  ('admin',    '$2b$10$OBIMWMul/8dWfHHY2nt04uUJ5T3AUz9lipqhMuX/fpkvyJLdMnkam', 'admin',    1),
  ('manager',  '$2b$10$VMDBXuwMl63nYDA0zlwO6OlmqqxAFo2rWbHBl1JLU7EmKAHjsijgm', 'manager',  2),
  ('employee', '$2b$10$3jGhU.MnLPuv9FvC8ntEcuNYKvtfESAGdT0Q/W30Ken1YgpuStZUK', 'employee', 3);
