import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('users.db');

export const initDB = () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT,
        name TEXT,
        student_id TEXT,
        profile_image TEXT
      );
      CREATE TABLE IF NOT EXISTS consultations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_email TEXT,
        professor TEXT,
        reason TEXT,
        status TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        meeting_time TEXT,
        location TEXT
      );
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_email TEXT,
        receiver_email TEXT,
        message TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const adminExists = db.getFirstSync('SELECT * FROM users WHERE role = "Admin"');
    if (!adminExists) {
      db.runSync(
        'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
        ['admin@school.com', 'admin123', 'Admin', 'System Administrator']
      );
    }
  } catch (error) {
    console.error(error);
  }
};

export const registerUser = (email, password, role) => {
  try {
    const cleanEmail = email.toLowerCase().trim();
    const defaultName = role === 'Teacher' ? 'Teacher User' : 'Student User';
    db.runSync(
      'INSERT INTO users (email, password, role, name, student_id) VALUES (?, ?, ?, ?, ?)', 
      [cleanEmail, password, role, defaultName, '0000-0000']
    );
    return true;
  } catch (error) { return false; }
};

export const loginUser = (email, password) => {
  try {
    const cleanEmail = email.toLowerCase().trim();
    return db.getFirstSync(
      'SELECT * FROM users WHERE email = ? AND password = ?', 
      [cleanEmail, password]
    );
  } catch (error) { return null; }
};

export const getProfile = (email) => {
  try {
    return db.getFirstSync(
      'SELECT email, name, student_id, profile_image, role FROM users WHERE email = ?', 
      [email.toLowerCase().trim()]
    );
  } catch (error) { return null; }
};

export const getUser = getProfile;

export const updateProfile = (email, name, studentId, profileImage) => {
  try {
    db.runSync(
      'UPDATE users SET name = ?, student_id = ?, profile_image = ? WHERE email = ?',
      [name, studentId, profileImage, email.toLowerCase().trim()]
    );
    return true;
  } catch (error) { return false; }
};

export const sendMessage = (sender, receiver, msg) => {
  try {
    db.runSync(
      'INSERT INTO messages (sender_email, receiver_email, message) VALUES (?, ?, ?)',
      [sender, receiver, msg]
    );
    return true;
  } catch (error) { return false; }
};

export const getMessagesBetween = (user1, user2) => {
  try {
    return db.getAllSync(
      `SELECT m.*, u.name as sender_name, u.profile_image as sender_image,
        strftime('%H:%M', m.timestamp) as time_only 
       FROM messages m
       JOIN users u ON m.sender_email = u.email
       WHERE (m.sender_email = ? AND m.receiver_email = ?) 
       OR (m.sender_email = ? AND m.receiver_email = ?) 
       ORDER BY m.timestamp ASC`,
      [user1, user2, user2, user1]
    );
  } catch (error) { return []; }
};

export const getChattingStudents = (teacherEmail) => {
  try {
    return db.getAllSync(
      `SELECT DISTINCT u.name, u.email, u.profile_image, u.student_id 
       FROM users u
       JOIN messages m ON (u.email = m.sender_email OR u.email = m.receiver_email)
       WHERE (m.sender_email = ? OR m.receiver_email = ?) 
       AND u.role = 'Student'`,
      [teacherEmail, teacherEmail]
    );
  } catch (error) { return []; }
};

export const getTeachers = () => {
  try {
    return db.getAllSync('SELECT name, email, profile_image FROM users WHERE role = "Teacher"');
  } catch (error) { return []; }
};

export const saveConsultation = (studentEmail, professor, reason) => {
  try {
    db.runSync(
      'INSERT INTO consultations (student_email, professor, reason, status) VALUES (?, ?, ?, ?)',
      [studentEmail, professor, reason, 'Pending']
    );
    return true;
  } catch (error) { return false; }
};

export const getConsultations = (email) => {
  try {
    return db.getAllSync(
      'SELECT * FROM consultations WHERE student_email = ? ORDER BY created_at DESC', 
      [email]
    );
  } catch (error) { return []; }
};

export const getConsultationsForProfessor = (profName) => {
  try {
    return db.getAllSync(
      'SELECT * FROM consultations WHERE professor = ? ORDER BY created_at DESC', 
      [profName]
    );
  } catch (error) { return []; }
};

export const approveConsultation = (id, time, location) => {
  try {
    db.runSync(
      'UPDATE consultations SET status = ?, meeting_time = ?, location = ? WHERE id = ?', 
      ['Approved', time, location, id]
    );
    return true;
  } catch (error) { return false; }
};

export const updateConsultationStatus = (id, status) => {
  try {
    db.runSync('UPDATE consultations SET status = ? WHERE id = ?', [status, id]);
    return true;
  } catch (error) { return false; }
};

export const deleteConsultation = (id) => {
  try {
    db.runSync('DELETE FROM consultations WHERE id = ?', [id]);
    return true;
  } catch (error) { return false; }
};

export const getAllUsers = () => {
  try {
    return db.getAllSync('SELECT * FROM users WHERE role != "Admin" ORDER BY role ASC');
  } catch (error) { return []; }
};

export const deleteUser = (email) => {
  try {
    db.runSync('DELETE FROM users WHERE email = ?', [email]);
    return true;
  } catch (error) { return false; }
};