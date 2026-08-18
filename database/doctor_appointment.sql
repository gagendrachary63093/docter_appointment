-- =========================================================
-- ONLINE DOCTOR APPOINTMENT SYSTEM (MEDICONNECT / DOCPULSE)
-- Full MySQL Schema & Seed Data Dump
-- Compatible with MySQL 5.7+ / 8.0+ / MariaDB / phpMyAdmin
-- =========================================================

CREATE DATABASE IF NOT EXISTS `doctor_appointment` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `doctor_appointment`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `admin_actions`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `appointments`;
DROP TABLE IF EXISTS `doctor_availability`;
DROP TABLE IF EXISTS `doctors`;
DROP TABLE IF EXISTS `patients`;
DROP TABLE IF EXISTS `specializations`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- --------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `phone` VARCHAR(20) DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'doctor', 'patient') NOT NULL DEFAULT 'patient',
  `status` ENUM('active', 'inactive', 'pending') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `specializations`
-- --------------------------------------------------------
CREATE TABLE `specializations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `icon` VARCHAR(50) DEFAULT 'HeartPulse',
  `description` TEXT DEFAULT NULL,
  `status` TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `patients`
-- --------------------------------------------------------
CREATE TABLE `patients` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `date_of_birth` DATE DEFAULT NULL,
  `gender` ENUM('Male', 'Female', 'Other') DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `blood_group` VARCHAR(5) DEFAULT NULL,
  `emergency_contact` VARCHAR(20) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_patients_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `doctors`
-- --------------------------------------------------------
CREATE TABLE `doctors` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `specialization_id` INT NOT NULL,
  `qualification` VARCHAR(255) NOT NULL,
  `license_number` VARCHAR(100) NOT NULL,
  `experience_years` INT NOT NULL DEFAULT 0,
  `consultation_fee` DECIMAL(10,2) NOT NULL DEFAULT 500.00,
  `clinic_name` VARCHAR(200) NOT NULL,
  `address` TEXT DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `profile_image` VARCHAR(255) DEFAULT NULL,
  `approval_status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_doctors_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_doctors_spec` FOREIGN KEY (`specialization_id`) REFERENCES `specializations` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `doctor_availability`
-- --------------------------------------------------------
CREATE TABLE `doctor_availability` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` INT NOT NULL,
  `day_of_week` VARCHAR(20) NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `slot_duration` INT DEFAULT 30,
  `status` TINYINT(1) DEFAULT 1,
  CONSTRAINT `fk_avail_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `appointments`
-- --------------------------------------------------------
CREATE TABLE `appointments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `patient_id` INT NOT NULL,
  `doctor_id` INT NOT NULL,
  `appointment_date` DATE NOT NULL,
  `appointment_time` TIME NOT NULL,
  `reason` TEXT NOT NULL,
  `symptoms` TEXT DEFAULT NULL,
  `status` ENUM('pending', 'confirmed', 'rejected', 'cancelled', 'completed') DEFAULT 'pending',
  `admin_note` TEXT DEFAULT NULL,
  `rejection_reason` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_app_patient` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_app_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `notifications`
-- --------------------------------------------------------
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) DEFAULT 'general',
  `is_read` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `admin_actions`
-- --------------------------------------------------------
CREATE TABLE `admin_actions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `admin_id` INT NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `appointment_id` INT DEFAULT NULL,
  `doctor_id` INT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_admin_act_user` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_admin_act_app` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_admin_act_doc` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================================
-- SEED DATA (Password for all users is password hashed or standard test credentials)
-- Passwords below use standard bcrypt hash for:
-- admin@medicare.com -> Admin@123
-- doctors -> Doctor@123
-- patients -> Patient@123
-- =========================================================

INSERT INTO `specializations` (`id`, `name`, `icon`, `description`, `status`) VALUES
(1, 'Cardiology', 'HeartPulse', 'Comprehensive heart, valve & cardiovascular disorder diagnostics and treatment.', 1),
(2, 'Dermatology', 'Sparkles', 'Advanced skin treatments, acne care, eczema, and cosmetic dermatology.', 1),
(3, 'Neurology', 'Brain', 'Specialized diagnosis for brain, spinal cord, and nervous system disorders.', 1),
(4, 'Dentistry', 'Smile', 'Preventative, restorative dental care, root canals, and orthodontic alignment.', 1),
(5, 'Orthopedics', 'Activity', 'Bone, joint replacements, sports injuries, and arthritis management.', 1),
(6, 'Pediatrics', 'Baby', 'Newborn, infant, and adolescent health care, immunizations, and growth tracking.', 1);

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password`, `role`, `status`) VALUES
(1, 'Dr. Arthur Harrison (Admin)', 'admin@medicare.com', '+91 99000 11223', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'admin', 'active'),
(2, 'Dr. Raj Kumar', 'raj.kumar@medicare.com', '+91 98450 12345', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'active'),
(3, 'Dr. Anita Sharma', 'anita.sharma@medicare.com', '+91 98765 43210', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'active'),
(4, 'Dr. Vikram Mehra', 'vikram.mehra@medicare.com', '+91 98112 34567', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'active'),
(5, 'Dr. Sarah Jenkins', 'sarah.jenkins@medicare.com', '+91 98220 98765', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'active'),
(6, 'Dr. Priya Nair', 'priya.nair@medicare.com', '+91 94440 55667', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'active'),
(7, 'Dr. Rohan Joshi', 'rohan.joshi@medicare.com', '+91 97654 32109', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'doctor', 'pending'),
(8, 'Rahul Sharma', 'rahul@example.com', '+91 98765 00001', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'patient', 'active'),
(9, 'Priya Patel', 'priya@example.com', '+91 98123 00002', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'patient', 'active'),
(10, 'Amit Verma', 'amit@example.com', '+91 98987 00003', '$2b$10$wB50wZcEflh6m7M3Oq1G/OGbWj.jE0fB6a1/GZ8oPz1k7A9pG7R2e', 'patient', 'active');

INSERT INTO `doctors` (`id`, `user_id`, `specialization_id`, `qualification`, `license_number`, `experience_years`, `consultation_fee`, `clinic_name`, `address`, `bio`, `profile_image`, `approval_status`) VALUES
(1, 2, 1, 'MBBS, MD - Cardiology, DM - AIIMS New Delhi', 'MCI-CARD-2011-8841', 15, 700.00, 'Apollo Heart Institute', 'Plot 45, Jubilee Hills, Hyderabad', 'Senior Interventional Cardiologist with 15+ years experience in preventive cardiology, coronary angioplasty, hypertension, and heart failure management.', 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80', 'approved'),
(2, 3, 2, 'MBBS, MD - Dermatology & Venereology', 'KMC-DERM-2015-4029', 9, 550.00, 'Glow Skin & Laser Center', '100 Feet Road, Indiranagar, Bengaluru', 'Renowned clinical dermatologist specializing in psoriasis, chronic eczema, laser skin resurfacing, and hair restoration therapies.', 'https://images.unsplash.com/photo-1594824813589-3221a719c836?w=400&auto=format&fit=crop&q=80', 'approved'),
(3, 4, 3, 'MBBS, MD, DM - Neurology (NIMHANS)', 'DMC-NEUR-2008-1922', 18, 950.00, 'NeuroCare Brain & Spine Clinic', 'South Extension Part II, New Delhi', 'Chief Consultant Neurologist with extensive expertise in stroke management, epilepsy, migraine syndromes, and Parkinson’s disease therapy.', 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80', 'approved'),
(4, 5, 4, 'BDS, MDS - Orthodontics & Dentofacial Orthopedics', 'MMC-DENT-2016-5512', 8, 450.00, 'SmileCraft Dental Studio', 'Linking Road, Bandra West, Mumbai', 'Certified Orthodontist with over 1,200 successful smile makeovers, clear aligners, pain-free root canals, and cosmetic dental restorations.', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80', 'approved'),
(5, 6, 6, 'MBBS, DCH, MD - Pediatrics (MMC)', 'TNC-PEDI-2012-7731', 12, 600.00, 'LittleStars Child Health Clinic', 'Anna Nagar West, Chennai', 'Compassionate pediatrician focusing on developmental milestones, adolescent nutrition, newborn critical care, and comprehensive pediatric vaccines.', 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=400&auto=format&fit=crop&q=80', 'approved'),
(6, 7, 5, 'MBBS, MS - Orthopedics, Fellowship in Joint Replacement', 'MMC-ORTH-2018-9104', 6, 650.00, 'Apex Ortho & Sports Injury Care', 'FC Road, Shivaji Nagar, Pune', 'Orthopedic specialist in minimally invasive arthroscopy, sports trauma, knee ligament reconstructions, and degenerative joint pain.', 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&auto=format&fit=crop&q=80', 'pending');

INSERT INTO `patients` (`id`, `user_id`, `date_of_birth`, `gender`, `address`, `blood_group`, `emergency_contact`) VALUES
(1, 8, '1995-05-14', 'Male', 'Flat 402, Green Meadows, Banjara Hills, Hyderabad', 'O+', '+91 98765 00009'),
(2, 9, '1990-11-22', 'Female', 'B-12, Palm Residency, Koramangala, Bengaluru', 'B+', '+91 98123 00008'),
(3, 10, '1982-03-08', 'Male', '45, Silver Oak Enclave, Saket, New Delhi', 'A+', '+91 98987 00007');

INSERT INTO `doctor_availability` (`doctor_id`, `day_of_week`, `start_time`, `end_time`, `slot_duration`, `status`) VALUES
(1, 'Monday', '09:00:00', '13:00:00', 30, 1),
(1, 'Monday', '16:00:00', '20:00:00', 30, 1),
(1, 'Tuesday', '09:00:00', '13:00:00', 30, 1),
(1, 'Tuesday', '16:00:00', '20:00:00', 30, 1),
(1, 'Wednesday', '09:00:00', '13:00:00', 30, 1),
(1, 'Thursday', '09:00:00', '13:00:00', 30, 1),
(1, 'Friday', '09:00:00', '13:00:00', 30, 1),
(2, 'Monday', '10:00:00', '14:00:00', 30, 1),
(2, 'Wednesday', '10:00:00', '14:00:00', 30, 1),
(3, 'Tuesday', '09:00:00', '13:00:00', 30, 1),
(4, 'Monday', '09:30:00', '13:30:00', 30, 1),
(5, 'Friday', '09:00:00', '13:00:00', 30, 1);

INSERT INTO `appointments` (`id`, `patient_id`, `doctor_id`, `appointment_date`, `appointment_time`, `reason`, `symptoms`, `status`, `admin_note`, `rejection_reason`) VALUES
(1, 1, 1, CURDATE() + INTERVAL 1 DAY, '10:30:00', 'Routine cardiac health assessment & blood pressure checkup.', 'Mild chest tightness after climbing stairs, occasional palpitation.', 'confirmed', 'Verified previous ECG records. Approved slot with Dr. Raj Kumar.', NULL),
(2, 2, 2, CURDATE() + INTERVAL 2 DAY, '11:00:00', 'Severe dry skin breakout and allergic rash consultation.', 'Redness and itching along arms and neck over the last 4 days.', 'pending', NULL, NULL),
(3, 3, 3, CURDATE() + INTERVAL 5 DAY, '16:30:00', 'Chronic migraine headaches occurring twice weekly.', 'Throbbing temple pain, light sensitivity, and nausea.', 'pending', NULL, NULL),
(4, 1, 4, CURDATE() - INTERVAL 3 DAY, '09:30:00', 'Semi-annual dental cleaning and wisdom tooth inspection.', 'Occasional lower jaw discomfort while chewing.', 'completed', 'Completed successfully. Prescription issued.', NULL),
(5, 2, 1, CURDATE() - INTERVAL 5 DAY, '12:00:00', 'General wellness check', 'None', 'cancelled', 'Patient cancelled due to unexpected travel schedule.', NULL);

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`) VALUES
(1, 8, 'Appointment Confirmed! 🩺', 'Your consultation with Dr. Raj Kumar has been confirmed.', 'booking', 0),
(2, 2, 'New Confirmed Appointment', 'Rahul Sharma is scheduled for consultation tomorrow at 10:30 AM.', 'booking', 0),
(3, 1, 'Doctor Pending Approval ⚠️', 'Dr. Rohan Joshi (Orthopedics) registered and is awaiting credentials verification.', 'doctor_approval', 0);

INSERT INTO `admin_actions` (`id`, `admin_id`, `action`, `appointment_id`, `doctor_id`, `description`) VALUES
(1, 1, 'Approved Appointment', 1, NULL, 'Admin approved appointment #1 for Dr. Raj Kumar.');
