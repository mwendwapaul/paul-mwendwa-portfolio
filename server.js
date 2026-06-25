// ============================================================
//  Paul Mwendwa Portfolio — Node.js / Express Backend
//  Stack: Node.js · Express · MySQL2 · CORS · dotenv
// ============================================================

const express    = require('express');
const mysql      = require('mysql2/promise');
const cors       = require('cors');
const dotenv     = require('dotenv');

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// ── DB Pool ──────────────────────────────────────────────────
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASS     || '',
  database: process.env.DB_NAME     || 'student_mgmt',
  waitForConnections: true,
  connectionLimit: 10,
});

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================================
//  STUDENTS — CRUD
// ============================================================

// GET  /api/students          — list all
app.get('/api/students', async (req, res) => {
  try {
    const { status, course, search } = req.query;
    let sql = 'SELECT * FROM students WHERE 1=1';
    const params = [];
    if (status)  { sql += ' AND status = ?';           params.push(status); }
    if (course)  { sql += ' AND course LIKE ?';         params.push('%' + course + '%'); }
    if (search)  { sql += ' AND full_name LIKE ?';      params.push('%' + search + '%'); }
    sql += ' ORDER BY created_at DESC';
    const rows = await query(sql, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET  /api/students/:id
app.get('/api/students/:id', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, error: 'Student not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/students          — create
app.post('/api/students', async (req, res) => {
  try {
    const { student_id, full_name, email, course, gpa, status, enrolled_at } = req.body;
    if (!student_id || !full_name || !email || !course) {
      return res.status(400).json({ success: false, error: 'student_id, full_name, email and course are required' });
    }
    const result = await query(
      'INSERT INTO students (student_id, full_name, email, course, gpa, status, enrolled_at) VALUES (?,?,?,?,?,?,?)',
      [student_id, full_name, email, course, gpa || 0, status || 'Active', enrolled_at || new Date()]
    );
    const newStudent = await query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newStudent[0] });
  } catch (err) {
    const msg = err.code === 'ER_DUP_ENTRY' ? 'Student ID or email already exists' : err.message;
    res.status(400).json({ success: false, error: msg });
  }
});

// PUT  /api/students/:id      — update
app.put('/api/students/:id', async (req, res) => {
  try {
    const { full_name, email, course, gpa, status } = req.body;
    await query(
      'UPDATE students SET full_name=?, email=?, course=?, gpa=?, status=? WHERE id=?',
      [full_name, email, course, gpa, status, req.params.id]
    );
    const updated = await query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/students/:id
app.delete('/api/students/:id', async (req, res) => {
  try {
    await query('DELETE FROM students WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
//  COURSES
// ============================================================
app.get('/api/courses', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM courses ORDER BY code');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
//  CHATBOT — NLP intent classification
// ============================================================
const KB = {
  greet:    { keys: ['hi','hello','hey','good morning','good afternoon','howdy'], reply: "Hi! I'm Paul's AI assistant. Ask me about his projects, skills, or availability!" },
  projects: { keys: ['project','built','made','created','developed','portfolio'], reply: "Paul built 4 projects: (1) This AI Chatbot with NLP, (2) Student Management System with MySQL/Node.js, (3) Enterprise Network in Cisco Packet Tracer, (4) GitHub portfolio at github.com/mwendwapaul." },
  skills:   { keys: ['skill','technology','stack','language','know','expert'], reply: "Paul is skilled in Node.js, Express, MySQL, Python, JavaScript, PHP, HTML/CSS, Git, Linux, Cisco networking (OSPF, VLANs, ACLs), and ML principles." },
  backend:  { keys: ['backend','api','server','node','express','rest'], reply: "This backend is built with Node.js and Express, connected to MySQL via mysql2, with CRUD endpoints for students, chatbot logging, and contact messages." },
  database: { keys: ['database','mysql','sql','student','crud','schema'], reply: "The Student Management System uses MySQL with tables for students, courses, enrollments, chat_logs, and contact_messages. Full CRUD via REST API." },
  network:  { keys: ['network','cisco','router','vlan','ospf','firewall','acl'], reply: "Paul designed a Cisco enterprise network with a stateful firewall, OSPF routers, L2 switches, VLANs 10 and 20, and ACL-based security policies." },
  github:   { keys: ['github','git','repo','repository','code','open source'], reply: "Paul's GitHub: github.com/mwendwapaul — contains all projects with READMEs and clean commit history." },
  hire:     { keys: ['hire','job','internship','collaborate','freelance','available','opportunity'], reply: "Paul is open to internships, collaborations, and full-time roles in software engineering, networking, and AI. Contact via the form on his portfolio." },
  contact:  { keys: ['contact','reach','email','message'], reply: "Use the contact form on Paul's portfolio, or visit github.com/mwendwapaul." },
};
const fallbacks = [
  "Great question! Paul's work spans AI, databases, and networking. Ask me anything specific!",
  "I can tell you about Paul's chatbot, student system, network design, or GitHub. What interests you?",
  "For more, check the interactive demos on the portfolio or use the contact form.",
];
let fbIdx = 0;

function classify(text) {
  const t = text.toLowerCase();
  let best = null, bestLen = 0;
  for (const [key, val] of Object.entries(KB)) {
    for (const kw of val.keys) {
      if (t.includes(kw) && kw.length > bestLen) { bestLen = kw.length; best = key; }
    }
  }
  return best;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, session_id } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'message required' });

    const intent = classify(message);
    const reply  = intent ? KB[intent].reply : fallbacks[fbIdx++ % fallbacks.length];

    // Log to DB (fire and forget)
    const sid = session_id || 'anon';
    query('INSERT INTO chat_logs (session_id, role, message, intent) VALUES (?,?,?,?)', [sid, 'user', message, intent]).catch(() => {});
    query('INSERT INTO chat_logs (session_id, role, message, intent) VALUES (?,?,?,?)', [sid, 'bot', reply, intent]).catch(() => {});

    res.json({ success: true, reply, intent: intent || 'unknown' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
//  CONTACT FORM
// ============================================================
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'name, email and message required' });
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email address' });
    }
    await query('INSERT INTO contact_messages (name, email, message) VALUES (?,?,?)', [name, email, message]);
    res.status(201).json({ success: true, message: 'Message received! Paul will get back to you soon.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/contact  — admin view (in production, add auth middleware)
app.get('/api/contact', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Paul Mwendwa Portfolio API running on http://localhost:${PORT}`);
});

module.exports = app;
