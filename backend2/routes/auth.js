const express = require('express');
const router = express.Router();
const db = require('../db/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
require('dotenv').config();
const SECRET = process.env.JWT_SECRET;

//Регистрация
router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Не все поля заполнены' });
  }

  //Проверяем существует ли пользователь
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ message: 'Пользователь уже существует' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(`
    INSERT INTO users (username, email, password)
    VALUES (?, ?, ?)
  `).run(username, email, hash);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  delete user.password; 

  const token = jwt.sign(user, SECRET, { expiresIn: '24h' });
  res.status(201).json({ token, user });
});
// login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email и пароль обязательны' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }

  delete user.password;
  const token = jwt.sign(user, SECRET, { expiresIn: '24h' });
  res.json({ token, user });
});

//Профиль пользователя
router.get('/profile', auth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
























