const express = require('express');
const router = express.Router();       
const db = require('../db/database');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');

router.get('/users', auth, checkRole('admin'), (req, res) => {
    const users = db.prepare
("SELECT id, username, email, role, createdAt FROM users").all();
    res.json(users);
});

router.delete('/users/:id', auth, checkRole('admin'), (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    res.json({ message: 'User deleted' });
});

module.exports = router;