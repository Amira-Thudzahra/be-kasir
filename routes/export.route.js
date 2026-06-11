const express = require('express');
const { exportSalesReport } = require('../controllers/export.controller');
const { verifyToken, checkRole } = require('../middlewares/auth');

const router = express.Router();

router.get('/sales', verifyToken, checkRole(['admin']), exportSalesReport);

module.exports = router;