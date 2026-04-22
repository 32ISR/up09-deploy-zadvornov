const express = require('express');
const router = express.Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

//Получить все статьи
router.get('/', (req, res) => {
  const articles = db.prepare(`
    SELECT articles.*, users.username
    FROM articles
    JOIN users ON users.id = articles.createdBy
    ORDER BY articles.createdAt DESC
  `).all();
  res.json(articles);
});

//Получить одну статью
router.get('/:id', (req, res) => {
  const article = db.prepare(`
    SELECT articles.*, users.username
    FROM articles
    JOIN users ON users.id = articles.createdBy
    WHERE articles.id = ?
  `).get(req.params.id);

  if (!article) {
    return res.status(404).json({ message: 'Статья не найдена' });
  }

  const comments = db.prepare(`
    SELECT comments.*, users.username
    FROM comments
    JOIN users ON users.id = comments.userId
    WHERE comments.articleId = ?
    ORDER BY comments.createdAt ASC
  `).all(req.params.id);

  res.json({ ...article, comments });
});

//Создать статью
router.post('/', auth, (req, res) => {
  const { title, description, mythology } = req.body;
  if (!title || !description) {
    return res.status(400).json({ message: 'Название и описание обязательны' });
  }

  const info = db.prepare(`
    INSERT INTO articles (title, description, mythology, createdBy)
    VALUES (?, ?, ?, ?)
  `).run(title, description, mythology, req.user.id);

  const newArticle = db.prepare(`
    SELECT articles.*, users.username
    FROM articles
    JOIN users ON users.id = articles.createdBy
    WHERE articles.id = ?
  `).get(info.lastInsertRowid);

  res.status(201).json(newArticle);
});

//Обновить статью
router.put('/:id', auth, (req, res) => {
  const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
  if (!article) {
    return res.status(404).json({ message: 'Статья не найдена' });
  }

  if (req.user.role !== 'admin' && article.createdBy !== req.user.id) {
    return res.status(403).json({ message: 'Нет прав на редактирование' });
  }

  const { title, description, mythology } = req.body;
  db.prepare(`
    UPDATE articles SET title = ?, description = ?, mythology = ? WHERE id = ?
  `).run(title, description, mythology, req.params.id);

  res.json({ message: 'Статья обновлена' });
});

//Удалить статью 
router.delete('/:id', auth, (req, res) => {
  const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
  if (!article) {
    return res.status(404).json({ message: 'Статья не найдена' });
  }

  if (req.user.role !== 'admin' && article.createdBy !== req.user.id) {
    return res.status(403).json({ message: 'Нет прав на удаление' });
  }

  db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
  res.json({ message: 'Статья удалена' });
});

//Добавить коммент к статье
router.post('/:id/comments', auth, (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ message: 'Текст комментария обязателен' });
  }

  const article = db.prepare('SELECT id FROM articles WHERE id = ?').get(req.params.id);
  if (!article) {
    return res.status(404).json({ message: 'Статья не найдена' });
  }

  db.prepare(`
    INSERT INTO comments (articleId, userId, text)
    VALUES (?, ?, ?)
  `).run(req.params.id, req.user.id, text);

  res.status(201).json({ message: 'Комментарий добавлен' });
});

//Получить коммент
router.get('/:id/comments', (req, res) => {
  const comments = db.prepare(`
    SELECT comments.*, users.username
    FROM comments
    JOIN users ON users.id = comments.userId
    WHERE comments.articleId = ?
    ORDER BY comments.createdAt ASC
  `).all(req.params.id);
  res.json(comments);
});

//Удалить комментарий
router.delete('/comments/:id', auth, (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
  if (!comment) {
    return res.status(404).json({ message: 'Комментарий не найден' });
  }

  if (req.user.role !== 'admin' && comment.userId !== req.user.id) {
    return res.status(403).json({ message: 'Нет прав на удаление' });
  }

  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Комментарий удалён' });
});

module.exports = router;