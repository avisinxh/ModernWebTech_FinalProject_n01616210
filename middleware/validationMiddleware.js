const { body, validationResult } = require('express-validator');

exports.validateRegister = [
  body('username').trim().notEmpty().withMessage('Username required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).render('auth/register', { errors: errors.array(), data: req.body });
    next();
  }
];

exports.validateLogin = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).render('auth/login', { errors: errors.array(), data: req.body });
    next();
  }
];

exports.validateMovie = [
  body('name').trim().notEmpty().withMessage('Title required'),
  body('description').trim().notEmpty().withMessage('Description required'),
  body('year').optional().isInt({ min: 1800 }).withMessage('Enter valid year'),
  body('rating').optional().isFloat({ min: 0, max: 10 }).withMessage('Rating 0-10'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).render('movies/add', { errors: errors.array(), data: req.body });
    next();
  }
];
