const express = require('express');
const router = express.Router();

const {
    createTransaction,
    getTransactions,
    getTransactionDetails,
    getDashboardStats
} = require('../controllers/transaction.controller');
const { verifyToken, checkRole } = require('../middlewares/auth');

router.post('/', verifyToken, createTransaction);
router.get('/', verifyToken, getTransactions);
router.get('/stats', verifyToken, checkRole(['admin']), getDashboardStats);
router.get('/:id/details', verifyToken, getTransactionDetails);

module.exports = router;