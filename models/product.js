'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      Product.hasMany(models.TransactionItem, { foreignKey: 'product_id' });
    }
  }
  Product.init({
    name: DataTypes.STRING,
    photo: DataTypes.STRING,
    stock: DataTypes.INTEGER,
    price: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'Product',
  });
  return Product;
};