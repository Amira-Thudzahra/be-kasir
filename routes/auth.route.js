const express = require('express');
const { login, getMe } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

router.post('/login', login);
router.get('/me', verifyToken, getMe);

module.exports = router;