const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_db',
  multipleStatements: true

});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL database: luct_db');
});

// SIMPLE CLASSES ENDPOINT
app.get('/api/classes', (req, res) => {
  console.log('📦 Fetching classes...');
  const sql = 'SELECT * FROM classes';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Classes query error:', err);
      return res.status(500).json({ error: 'Failed to load classes - Database error' });
    }
    console.log(`✅ Returning ${results.length} classes`);
    res.json(results);
  });
});

// SIMPLE STUDENT ACADEMIC ENDPOINT
app.get('/api/student-academic', (req, res) => {
  console.log('📦 Fetching student academic data...');
  const sql = `
    SELECT 
      c.course_name,
      c.course_code,
      cl.class_name,
      cl.schedule,
      cl.venue
    FROM courses c
    LEFT JOIN classes cl ON c.course_name = cl.course_name
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Student academic query error:', err);
      return res.status(500).json({ error: 'Failed to load academic data' });
    }
    console.log(`✅ Returning ${results.length} academic records`);
    res.json(results);
  });
});

// SIMPLE ASSIGNMENTS ENDPOINT
app.get('/api/assignments', (req, res) => {
  console.log('📦 Fetching assignments...');
  const sql = 'SELECT * FROM assignments';
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Assignments query error:', err);
      return res.status(500).json({ error: 'Failed to load assignments' });
    }
    console.log(`✅ Returning ${results.length} assignments`);
    res.json(results);
  });
});

// REGISTER ENDPOINT
app.post('/api/register', (req, res) => {
  const { name, email, password, role, faculty } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const sql = 'INSERT INTO users (name, email, password, role, faculty) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, email, password, role, faculty], (err, result) => {
    if (err) {
      console.error('❌ Registration error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Registration failed due to server error' });
    }
    console.log('✅ New user registered:', email);
    res.status(201).json({ success: true, message: 'User registered successfully!' });
  });
});

// LOGIN ENDPOINT
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const sql = 'SELECT id, name, email, role, faculty FROM users WHERE email = ? AND password = ?';
  db.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error('❌ Login query error:', err);
      return res.status(500).json({ error: 'Login failed due to server error' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = results[0];
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      faculty: user.faculty
    });
  });
});

// TEST DATA ENDPOINT (CREATES TABLES IF NOT EXISTS)
app.get('/api/test-data', (req, res) => {
  console.log('🔄 Creating tables and test data...');

  // Create tables if they don't exist
  const createTablesSQL = `
    CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_code VARCHAR(50) UNIQUE,
      course_name VARCHAR(255),
      faculty VARCHAR(100)
    );
    
    CREATE TABLE IF NOT EXISTS classes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      class_name VARCHAR(100),
      course_name VARCHAR(255),
      lecturer_name VARCHAR(255),
      schedule VARCHAR(100),
      venue VARCHAR(100)
    );
    
    CREATE TABLE IF NOT EXISTS assignments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_name VARCHAR(255),
      assignment_title VARCHAR(255),
      description TEXT,
      due_date DATE,
      lecturer_name VARCHAR(255)
    );

    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      faculty VARCHAR(100)
    );
  `;

  // Insert sample data
  const insertDataSQL = `
    INSERT IGNORE INTO courses (course_code, course_name, faculty) VALUES
    ('IT101', 'Introduction to IT', 'ICT'),
    ('DB101', 'Database Systems', 'ICT'),
    ('SE101', 'Software Engineering', 'ICT');
    
    INSERT IGNORE INTO classes (class_name, course_name, lecturer_name, schedule, venue) VALUES
    ('IT101-L1', 'Introduction to IT', 'Dr. Neo', 'Monday 10:00-12:00', 'Room A'),
    ('DB101-L1', 'Database Systems', 'Dr. Anna', 'Wednesday 09:00-11:00', 'Lab 1'),
    ('SE101-L1', 'Software Engineering', 'Dr. Ntsoele', 'Thursday 13:00-15:00', 'Room C');
    
    INSERT IGNORE INTO assignments (course_name, assignment_title, description, due_date, lecturer_name) VALUES
    ('Introduction to IT', 'Programming Basics', 'Create a simple calculator program', '2024-02-15', 'Dr. Neo'),
    ('Database Systems', 'SQL Queries', 'Design and implement a student database', '2024-02-20', 'Dr. Anna'),
    ('Software Engineering', 'Project Proposal', 'Submit your final project proposal', '2024-02-25', 'Dr. Ntsoele');

    INSERT IGNORE INTO users (name, email, password, role, faculty) VALUES
    ('Test Student', 'student@example.com', 'password123', 'Student', 'ICT'),
    ('Dr. Neo', 'neo@luct.ac.ls', 'password123', 'Lecturer', 'ICT');
  `;

  // Execute table creation first
  db.query(createTablesSQL, (err1) => {
    if (err1) {
      console.error('❌ Table creation error:', err1);
      return res.status(500).send('Table creation failed');
    }
    
    console.log('✅ Tables created/verified');
    
    // Then insert data
    db.query(insertDataSQL, (err2) => {
      if (err2) {
        console.error('❌ Data insertion error:', err2);
        return res.status(500).send('Data insertion failed');
      }
      
      console.log('✅ Test data inserted successfully!');
      res.send('✅ Tables created and test data inserted successfully!');
    });
  });
});

// HEALTH CHECK ENDPOINT
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running', 
    database: 'Connected',
    timestamp: new Date().toISOString()
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🛠️  Test data: http://localhost:${PORT}/api/test-data`);
  console.log(`🔐 Register: POST http://localhost:${PORT}/api/register`);
  console.log(`🔑 Login: POST http://localhost:${PORT}/api/login`);
});