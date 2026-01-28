const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET not set in .env');
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Response (success): { token, role, email }
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // JWT payload (server is authoritative)
    const payload = {
      userId: user._id.toString(),
      role: user.role
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    // ✅ ALWAYS return JSON
    return res.status(200).json({
      token,
      role: user.role,
      email: user.email
    });

  } catch (err) {
    console.error('❌ Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/auth/register
 * Body: { email, password, role? }
 * Response: { message }
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const finalRole = role === 'admin' ? 'admin' : 'user';
    const nameFromEmail = normalizedEmail.split('@')[0];

    const user = new User({
      name: nameFromEmail,
      email: normalizedEmail,
      password,
      role: finalRole
    });

    await user.save();

    return res.status(201).json({ message: 'User registered' });

  } catch (err) {
    console.error('❌ Register error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
