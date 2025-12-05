const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage });

const movieController = require('../controllers/movieController');
const auth = require('../middleware/authMiddleware');
const validation = require('../middleware/validationMiddleware');

// show add form
router.get('/add', auth.ensureLoggedIn, movieController.getAdd);

// handle add (upload optional)
router.post('/add', auth.ensureLoggedIn, upload.single('thumbnail'), validation.validateMovie, movieController.postAdd);

// details
router.get('/:id', movieController.getDetails);

// edit
router.get('/:id/edit', auth.ensureLoggedIn, auth.ensureOwner, movieController.getEdit);
router.post('/:id/edit', auth.ensureLoggedIn, auth.ensureOwner, upload.single('thumbnail'), validation.validateMovie, movieController.postEdit);

// delete (AJAX)
router.post('/:id/delete', auth.ensureLoggedIn, auth.ensureOwner, movieController.postDelete);

module.exports = router;
