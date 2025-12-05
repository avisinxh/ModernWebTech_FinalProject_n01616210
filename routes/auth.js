const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validation = require('../middleware/validationMiddleware');

router.get('/register', authController.getRegister);
router.post('/register', validation.validateRegister, authController.postRegister);

router.get('/login', authController.getLogin);
router.post('/login', validation.validateLogin, authController.postLogin);

router.post('/logout', authController.postLogout);

module.exports = router;
