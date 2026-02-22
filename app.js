// app.js

const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const csrf = require('csurf');
const csrfProtection = csrf({ cookie: true });

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(csrfProtection);  // Глобальная CSRF-защита
app.set('view engine', 'ejs');


// "База данных" пользователя
let user = {
  id: 1,
  email: 'OkhunovAF23@st.ithub.ru'
};

// Middleware для дополнительной проверки Referer/Origin
function checkOriginReferer(req, res, next) {
  const referer = req.headers.referer;
  const origin = req.headers.origin;
  const allowedHost = 'http://localhost:3000';

  if (
    (referer && referer.startsWith(allowedHost)) ||
    (origin && origin === allowedHost)
  ) {
    return next();
  }
  res.status(403).send('Invalid Referer or Origin');
}

// Главная страница с формой (генерируем CSRF-токен)
app.get('/', (req, res) => {
  res.render('profile', { 
    email: user.email,
    csrfToken: req.csrfToken() 
  });
});

// Защищенный обработчик (CSRF + Referer/Origin)
app.post('/update-email', checkOriginReferer, (req, res) => {
  user.email = req.body.email;
  res.redirect('/');
});

// Обработка ошибок CSRF
app.use((err, req, res, next) => {
  if (err.code !== 'EBADCSRFTOKEN') return next(err);
  res.status(403).send('Invalid CSRF token');
});


app.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));