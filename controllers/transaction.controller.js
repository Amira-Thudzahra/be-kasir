const { Transaction, TransactionItem, Product, User } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../models').sequelize;

const createTransaction = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { items, total, paymentMethod, amountPaid, change } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: 'No items in transaction' });
    }

    // Check stock availability
    for (const item of items) {
      const product = await Product.findByPk(item.id, { transaction });
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({ message: `Product with id ${item.id} not found` });
      }
      if (product.stock < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
    }

    // Create transaction
    const newTransaction = await Transaction.create(
      {
        user_id: userId,
        total,
        payment_method: paymentMethod,
        amount_paid: amountPaid || total,
        change: change || 0,
      },
      { transaction }
    );

    // Create transaction items and update stock
    for (const item of items) {
      await TransactionItem.create(
        {
          transaction_id: newTransaction.id,
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
        },
        { transaction }
      );

      await Product.decrement(
        { stock: item.quantity },
        { where: { id: item.id }, transaction }
      );
    }

    await transaction.commit();

    res.status(201).json({
      message: 'Transaction successful',
      transactionId: newTransaction.id,
      total,
      paymentMethod,
      change: change || 0,
    });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getTransactions = async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'cashier') {
      where.user_id = req.user.id;
    }

    const transactions = await Transaction.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'username'],
        },
      ],
      order: [['date', 'DESC']],
    });

    res.json(transactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getTransactionDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const items = await TransactionItem.findAll({
      where: { transaction_id: id },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['name', 'photo'],
        },
      ],
    });

    res.json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailySales = await Transaction.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('date')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'transaction_count'],
        [sequelize.fn('SUM', sequelize.col('total')), 'daily_total'],
      ],
      where: {
        date: { [Op.gte]: sevenDaysAgo },
      },
      group: [sequelize.fn('DATE', sequelize.col('date'))],
      order: [[sequelize.fn('DATE', sequelize.col('date')), 'ASC']],
      raw: true,
    });


    const topProducts = await Product.findAll({
      attributes: [
        'id',
        'name',
        [
          sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('TransactionItems.quantity')), 0),
          'total_sold',
        ],
      ],
      include: [
        {
          model: TransactionItem,
          attributes: [],
          required: false,
          include: [
            {
              model: Transaction,
              attributes: [],
              required: false,
              where: {
                date: { [Op.gte]: thirtyDaysAgo },
              },
            },
          ],
        },
      ],
      group: ['Product.id'],
      order: [[sequelize.literal('total_sold'), 'DESC']],
      limit: 5,
      subQuery: false,
      raw: true,
    });

    res.json({ dailySales, topProducts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionDetails,
  getDashboardStats,
};