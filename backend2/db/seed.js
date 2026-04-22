const db = require('./database');
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('qwerty123', 10);

//Админ
const adminInfo = db.prepare(`
  INSERT INTO users (username, email, password, role)
  VALUES (?, ?, ?, ?)
`).run('admin', 'admin@mail.com', hash, 'admin');
const adminId = adminInfo.lastInsertRowid;

//Пользователь
const userInfo = db.prepare(`
  INSERT INTO users (username, email, password, role)
  VALUES (?, ?, ?, ?)
`).run('user', 'user@mail.com', hash, 'user');
const userId = userInfo.lastInsertRowid;

//Статьи админа
const insertArticle = db.prepare(`
  INSERT INTO articles (title, description, mythology, createdBy)
  VALUES (?, ?, ?, ?)
`);

const articleTitles = [
  'Рождение Японии: Идзанаги и Идзанами',
  'Урасима Таро и подводный дворец',
  'Ткачиха и пастух',
  'Ками: Божества природы',
  'Мир ёкаев: от безобидных до опасных'
];

const articleDescriptions = [
  'Легенда о сотворении Японских островов божествами Идзанаги и Идзанами.',
  'История рыбака Урасима Таро, посетившего дворец дракона и потерявшего время.',
  'Трогательная легенда о любви небожительницы Ткачихи и земного пастуха.',
  'Ками — духи и божества синтоизма, обитающие в каждом природном явлении.',
  'Ёкаи — сверхъестественные существа японского фольклора, от шаловливых до опасных.'
];

const articleIds = [];
for (let i = 0; i < 5; i++) {
  const info = insertArticle.run(
    articleTitles[i],
    articleDescriptions[i],
    'Японская',
    adminId
  );
  articleIds.push(info.lastInsertRowid);
}

//коменты пользователя к статье
const insertComment = db.prepare(`
  INSERT INTO comments (articleId, userId, text)
  VALUES (?, ?, ?)
`);

for (let i = 1; i <= 5; i++) {
  insertComment.run(articleIds[0], userId, 
    `Супер пупер ЙООоОУ! Комментарий #${i}`
);
}

