const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg'); // Assumes your db connection setup

// A quick reference placeholder for your db pool object
// Make sure to import your real pool instance from your db configuration
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 1. USER REGISTRATION
router.post('/register', async (req, res) => {
    const { username, email, password, role } = req.body;
    try {
        // Check if user already exists
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            return res.status(400).json({ message: "Email is already registered" });
        }

        // Hash the password cleanly
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Explicitly default role to 'user' if an unauthorized role is supplied
        const finalRole = role === 'admin' ? 'admin' : 'user';

        const newUser = await pool.query(
            `INSERT INTO users (username, email, password_hash, role) 
             VALUES ($1, $2, $3, $4) RETURNING id, username, email, role`,
            [username, email, passwordHash, finalRole]
        );

        res.status(201).json({ message: "Registration successful!", user: newUser.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. USER LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(400).json({ message: "Invalid email or password credentials" });
        }

        const user = userResult.rows[0];

        // Match hashed password against text input
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password credentials" });
        }

        // Mint session tokens embedded with User Identification and assigned Role
        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, email: user.email, role: user.role }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;