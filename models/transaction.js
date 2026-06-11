'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Transaction extends Model {
    static associate(models) {
      Transaction.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
      Transaction.hasMany(models.TransactionItem, { foreignKey: 'transaction_id', as: 'items' });
    }
  }
  Transaction.init({
    user_id: DataTypes.INTEGER,
    total: DataTypes.DECIMAL,
    payment_method: {
      type: DataTypes.ENUM('cash', 'qris')
    },
    amount_paid: DataTypes.DECIMAL,
    change: DataTypes.DECIMAL,
    date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW  
    }
  }, {
    sequelize,
    modelName: 'Transaction',
  });
  return Transaction;
};