dotenv.config();

import express from 'express';
import ejs from 'ejs';
import nodemon from "nodemon";
import bodyParser from 'body-parser';
import dotenv from "dotenv";
import mysql from 'mysql2/promise';

// Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
});

try {
  await db.query('SELECT 1');
  console.log('Database connected');
} catch (err) {
  console.error('Database connection failed:', err.message);
}

// Routes and middlewares
app.use(express.json());
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.render('index.ejs');
});

app.get('/login', (req, res) => {
    res.render('login.ejs');
});

app.get('/signup', (req, res) => {
    res.render('signup.ejs');
});

app.post('/signupform', async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;
  if (!username || username.trim().length < 3 || !email || !password || password.length < 8) {
    return res.status(400).send('Username needs 3+ characters and password 8+.');
  }
  if (password !== confirmPassword) {
    return res.status(400).send('Passwords do not match.');
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    await db.execute(
      'INSERT INTO users (username, email, hashedpassowrd) VALUES (?, ?, ?)',
      [username.trim(), email, hash]
    );
    res.redirect('/login');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).send('Username or email already taken.');
    }
    console.error(err);
    res.status(500).send('Something went wrong.');
  }
});

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server listening on http://localhost:${PORT}`);
});