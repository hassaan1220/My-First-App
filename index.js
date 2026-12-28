dotenv.config();

import express from 'express';
import ejs from 'ejs';
import nodemon from "nodemon";
import bodyParser from 'body-parser';
import dotenv from "dotenv";
import mysql from 'mysql2/promise';
import bcrypt from "bcrypt";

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

// sign up route
app.post('/signupform', async(req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password || password.length < 8) {
        return res.status(400).send('Fill all fields. Password needs 8+ characters.');
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO users (username, email, hashedpassword) VALUES (?, ?, ?)';
        await db.execute(sql, [username, email, hash]);
        res.redirect('/login');
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).send('Username or email already taken.');
        }
        console.error('Signup error:', err.message);
        res.status(500).send('Error occurred while creating your account.');
    }
});

// login route
app.post('/login', async(req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('Enter your email and password.');
    }

    try {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];
        const valid = user && await bcrypt.compare(password, user.hashedpassword);

        if (!valid) {
            return res.status(401).send('Invalid email or password.');
        }
        res.send('Login successful');
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).send('Error occurred while logging in.');
    }
});

app.listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Server listening on http://localhost:${PORT}`);
});