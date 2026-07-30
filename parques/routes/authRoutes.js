const express = require('express');
const authController = require('../controllers/authController');
const protegerRuta = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/registro', authController.registrar);
router.post('/login', authController.login);
router.get('/perfil', protegerRuta, authController.perfil);

module.exports = router;
