const mysql = require('mysql2/promise');
const { getDatabaseName, getMysqlBootstrapOptions } = require('./db-config');
const pool = require('./mysql-pool');

const TABLE_OPTS = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

const dbName = getDatabaseName();
const createDatabaseQuery = `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

const dropTablesQueries = [
  `DROP TABLE IF EXISTS STUDENT_PROFILE;`,
  `DROP TABLE IF EXISTS TREATMENT_PLAN;`,
  `DROP TABLE IF EXISTS MESSAGE;`,
  `DROP TABLE IF EXISTS NOTIFICATION;`,
  `DROP TABLE IF EXISTS SESSION;`,
  `DROP TABLE IF EXISTS MENTAL_HEALTH_RECORD;`,
  `DROP TABLE IF EXISTS FEEDBACK;`,
  `DROP TABLE IF EXISTS APPOINTMENT;`,
  `DROP TABLE IF EXISTS STUDENT;`,
  `DROP TABLE IF EXISTS COUNSELOR;`,
  `DROP TABLE IF EXISTS ADMIN;`,
  `DROP TABLE IF EXISTS DEPARTMENT;`,
  `DROP TABLE IF EXISTS SPECIALIZATION;`,
  `DROP TABLE IF EXISTS RESOURCE;`
];

const createTablesQueries = [
  `CREATE TABLE IF NOT EXISTS DEPARTMENT (
    department_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    INDEX idx_department_name (name)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS SPECIALIZATION (
    specialization_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    INDEX idx_specialization_name (name)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS ADMIN (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_admin_email (email)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS STUDENT (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    dob DATE,
    gender ENUM('Male', 'Female', 'Other'),
    address TEXT,
    enrollment_no VARCHAR(50) UNIQUE,
    department_id INT,
    last_session_date TIMESTAMP NULL,
    total_sessions INT DEFAULT 0,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES DEPARTMENT(department_id) ON DELETE SET NULL,
    INDEX idx_student_department (department_id),
    INDEX idx_student_email (email),
    INDEX idx_student_enrollment (enrollment_no)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS STUDENT_PROFILE (
    profile_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL UNIQUE,
    academic_year INT,
    semester INT,
    cgpa DECIMAL(4,2),
    emergency_contact VARCHAR(20),
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES STUDENT(student_id) ON DELETE CASCADE
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS COUNSELOR (
    counselor_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    qualification TEXT,
    license_no VARCHAR(50) UNIQUE,
    specialization_id INT,
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (specialization_id) REFERENCES SPECIALIZATION(specialization_id) ON DELETE SET NULL,
    INDEX idx_counselor_email (email),
    INDEX idx_counselor_available (available),
    INDEX idx_counselor_specialization (specialization_id)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS APPOINTMENT (
    appointment_id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    mode ENUM('Online', 'In-Person') DEFAULT 'Online',
    status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected') DEFAULT 'Pending',
    student_id INT NOT NULL,
    counselor_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES STUDENT(student_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES COUNSELOR(counselor_id) ON DELETE CASCADE,
    INDEX idx_appt_student (student_id),
    INDEX idx_appt_counselor (counselor_id),
    INDEX idx_appt_date_status (appointment_date, status),
    INDEX idx_appt_counselor_slot (counselor_id, appointment_date, appointment_time)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS SESSION (
    session_id INT PRIMARY KEY AUTO_INCREMENT,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    notes TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    appointment_id INT NOT NULL UNIQUE,
    counselor_id INT NOT NULL,
    student_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES COUNSELOR(counselor_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES STUDENT(student_id) ON DELETE CASCADE,
    INDEX idx_session_student (student_id),
    INDEX idx_session_counselor (counselor_id)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS MENTAL_HEALTH_RECORD (
    record_id INT PRIMARY KEY AUTO_INCREMENT,
    record_date DATE NOT NULL,
    summary TEXT,
    diagnosis TEXT,
    observations TEXT,
    student_id INT NOT NULL,
    counselor_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES STUDENT(student_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES COUNSELOR(counselor_id) ON DELETE CASCADE,
    INDEX idx_mhr_student_date (student_id, record_date)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS TREATMENT_PLAN (
    plan_id INT PRIMARY KEY AUTO_INCREMENT,
    plan_details TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    record_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (record_id) REFERENCES MENTAL_HEALTH_RECORD(record_id) ON DELETE CASCADE
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS FEEDBACK (
    feedback_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    counselor_id INT NOT NULL,
    appointment_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES STUDENT(student_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES COUNSELOR(counselor_id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES APPOINTMENT(appointment_id) ON DELETE SET NULL,
    INDEX idx_feedback_counselor (counselor_id),
    INDEX idx_feedback_appointment (appointment_id)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS RESOURCE (
    resource_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    type ENUM('Article', 'Video', 'Document', 'Link', 'Audio') NOT NULL,
    url TEXT,
    description TEXT,
    uploaded_by INT,
    uploaded_by_role ENUM('Admin', 'Counselor') DEFAULT 'Admin',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_resource_uploaded (uploaded_at)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS MESSAGE (
    message_id INT PRIMARY KEY AUTO_INCREMENT,
    from_id INT NOT NULL,
    to_id INT NOT NULL,
    from_role ENUM('Student', 'Counselor', 'Admin') NOT NULL,
    to_role ENUM('Student', 'Counselor', 'Admin') NOT NULL,
    content TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_status BOOLEAN DEFAULT FALSE,
    INDEX idx_message_to (to_id, read_status)
  )${TABLE_OPTS};`,

  `CREATE TABLE IF NOT EXISTS NOTIFICATION (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    user_role ENUM('Student', 'Counselor', 'Admin') NOT NULL,
    message TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_status BOOLEAN DEFAULT FALSE,
    INDEX idx_notification_user (user_id, user_role, read_status),
    INDEX idx_notification_sent (sent_at)
  )${TABLE_OPTS};`
];

const insertSampleDataQueries = [
  `INSERT IGNORE INTO DEPARTMENT (name) VALUES 
    ('Computer Science'), 
    ('Psychology'), 
    ('Engineering'), 
    ('Business Administration'), 
    ('Medicine');`,

  `INSERT IGNORE INTO SPECIALIZATION (name, description) VALUES 
    ('Anxiety Disorders', 'Specialization in treating anxiety and panic disorders'),
    ('Depression', 'Specialization in treating depression and mood disorders'),
    ('Trauma Therapy', 'Specialization in treating trauma and PTSD'),
    ('Addiction Counseling', 'Specialization in substance abuse and addiction recovery'),
    ('Academic Stress', 'Specialization in academic pressure and performance anxiety');`,

  `INSERT IGNORE INTO ADMIN (name, email, password) VALUES 
    ('System Administrator', 'admin@example.local', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');`
];

async function initializeDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection(getMysqlBootstrapOptions());

    console.log('Connected to MySQL server');

    await connection.query(createDatabaseQuery);
    console.log('Database created or already exists');

    const safeName = dbName.replace(/`/g, '');
    await connection.query(`USE \`${safeName}\``);
    console.log(`Using database: ${safeName}`);

    console.log('Dropping existing tables...');
    for (const query of dropTablesQueries) {
      await connection.query(query);
    }

    console.log('Creating tables...');
    for (const query of createTablesQueries) {
      await connection.query(query);
    }
    console.log('All tables created successfully');

    for (const query of insertSampleDataQueries) {
      await connection.query(query);
    }
    console.log('Sample data inserted successfully');

    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function getConnection() {
  try {
    return await pool.getConnection();
  } catch (error) {
    console.error('Error getting database connection:', error);
    throw error;
  }
}

async function executeQuery(query, params = []) {
  let connection;
  try {
    connection = await getConnection();
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    console.error('Error executing query:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

async function closePool() {
  try {
    await pool.end();
    console.log('Database pool closed');
  } catch (error) {
    console.error('Error closing database pool:', error);
  }
}

module.exports = {
  initializeDatabase,
  getConnection,
  executeQuery,
  closePool,
  pool
};

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database setup failed:', error);
      process.exit(1);
    });
}
