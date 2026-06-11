const { Product } = require('../models');

const getProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [['id', 'DESC']],
    });
    
    // Photo URL sudah otomatis diubah oleh getter di model
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, stock, price } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    if (!name || !stock || !price) {
      return res.status(400).json({ message: 'Name, stock, and price are required' });
    }

    const product = await Product.create({
      name,
      photo,
      stock: parseInt(stock),
      price: parseFloat(price),
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, stock, price } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updateData = {
      name,
      stock: parseInt(stock),
      price: parseFloat(price),
    };

    if (photo) {
      updateData.photo = photo;
    }

    await product.update(updateData);

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};