-- Create database
CREATE DATABASE IF NOT EXISTS waste_management;
USE waste_management;

-- Table for bins information
CREATE TABLE bins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    bin_id VARCHAR(10) UNIQUE NOT NULL,
    location VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    status ENUM('empty', 'medium', 'full', 'overflow') DEFAULT 'empty',
    gas_level INT DEFAULT 0,
    distance_level INT DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table for drivers
CREATE TABLE drivers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(15),
    status ENUM('available', 'busy') DEFAULT 'available'
);

-- Table for tasks assigned to drivers
CREATE TABLE tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    bin_id VARCHAR(10),
    driver_id INT,
    assigned_by INT, -- municipal officer ID
    status ENUM('assigned', 'picked', 'completed') DEFAULT 'assigned',
    assigned_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_time TIMESTAMP NULL,
    FOREIGN KEY (bin_id) REFERENCES bins(bin_id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id)
);

-- Create a user for municipal officers
CREATE TABLE municipal_officers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL
);

-- Add login users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'municipal', 'driver') NOT NULL,
    name VARCHAR(100) NOT NULL
);

-- Insert sample data for 10 bins
INSERT INTO bins (bin_id, location, latitude, longitude) VALUES
('BIN001', 'Central Park Entrance', 28.6129, 77.2295),
('BIN002', 'Shopping Mall Area', 28.6139, 77.2095),
('BIN003', 'Main Street Corner', 28.6149, 77.2195),
('BIN004', 'Bus Stand', 28.6159, 77.2395),
('BIN005', 'School Road', 28.6169, 77.2495),
('BIN006', 'Hospital Area', 28.6179, 77.2595),
('BIN007', 'Market Square', 28.6189, 77.2695),
('BIN008', 'Residential Block A', 28.6199, 77.2795),
('BIN009', 'Office Complex', 28.6209, 77.2895),
('BIN010', 'Stadium Entrance', 28.6219, 77.2995);

-- Insert sample drivers
INSERT INTO drivers (name, phone) VALUES
('Raj Kumar', '9876543210'),
('Amit Sharma', '9876543211'),
('Priya Singh', '9876543212');

-- Insert sample municipal officer
INSERT INTO municipal_officers (username, password, name) VALUES
('officer1', MD5('password123'), 'Municipal Officer');

-- Insert demo users
INSERT INTO users (username, password, role, name) VALUES
('public', 'demo', 'user', 'Public User'),
('officer1', MD5('password123'), 'municipal', 'Municipal Officer'),
('driver1', 'demo', 'driver', 'Driver Raj'),
('user1', 'demo', 'user', 'John Doe'),
('driver2', 'demo', 'driver', 'Amit Sharma');