const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findByEmail, findById, createUser } = require('../models/userModel');

function signToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function validateRegisterInput({ name, email, password }) {
  if (!name || !email || !password) {
    return 'Name, email, and password are required';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Invalid email format';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  return null;
}

function validateLoginInput({ email, password }) {
  if (!email || !password) {
    return 'Email and password are required';
  }
  return null;
}

async function register(req, res, next) {
  try {
    const error = validateRegisterInput(req.body);
    if (error) return res.status(422).json({ error });

    const { name, email, password } = req.body;

    const existing = await findByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already in use' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await createUser({ name, email: email.toLowerCase(), password: hashed });

    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const error = validateLoginInput(req.body);
    if (error) return res.status(422).json({ error });

    const { email, password } = req.body;

    const user = await findByEmail(email.toLowerCase());
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    const token = signToken(user);
    const { password: _pw, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe };
