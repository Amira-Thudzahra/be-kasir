'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class TransactionItem extends Model {
    static associate(models) {
      TransactionItem.belongsTo(models.Transaction, { foreignKey: 'transaction_id' });
      TransactionItem.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    }
  }
  TransactionItem.init({
    transaction_id: DataTypes.INTEGER,
    product_id: DataTypes.INTEGER,
    quantity: DataTypes.INTEGER,
    price: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'TransactionItem',
  });
  return TransactionItem;
};