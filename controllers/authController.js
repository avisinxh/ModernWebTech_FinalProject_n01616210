const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

exports.getRegister = (req, res) => res.render('auth/register', { errors: null, data: {} });

exports.postRegister = [
  body('username').trim().notEmpty().withMessage('Username required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  async (req, res) => {
    const errors = validationResult(req);
    const data = req.body;
    if (!errors.isEmpty()) return res.status(400).render('auth/register', { errors: errors.array(), data });
    const { username, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).render('auth/register', { errors: [{ msg: 'Email already used' }], data });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashed });
    await user.save();
    res.redirect('/login');
  }
];

exports.getLogin = (req, res) => res.render('auth/login', { errors: null, data: {} });

exports.postLogin = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
  async (req, res) => {
    const errors = validationResult(req);
    const data = req.body;
    if (!errors.isEmpty()) return res.status(400).render('auth/login', { errors: errors.array(), data });
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }], data });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }], data });
    req.session.user = { id: user._id, username: user.username, email: user.email };
    res.redirect('/');
  }
];

exports.postLogout = (req, res) => {
  req.session.destroy(err => {
    res.redirect('/');
  });
};
