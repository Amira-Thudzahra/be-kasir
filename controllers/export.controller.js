const { Product, TransactionItem, Transaction } = require('../models');
const sequelize = require('../models').sequelize;
const XLSX = require('xlsx');

const exportSalesReport = async (req, res) => {
  try {
    const results = await Product.findAll({
      attributes: [
        'id',
        'name',
        'photo',
        'price',
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('TransactionItems.quantity')), 0), 'total_sold'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.literal('TransactionItems.quantity * TransactionItems.price')), 0), 'total_revenue'],
      ],
      include: [
        {
          model: TransactionItem,
          attributes: [],
          required: false,
        },
      ],
      group: ['Product.id'],
      order: [[sequelize.literal('total_sold'), 'DESC']],
      subQuery: false,
      raw: true,
    });

    const wsData = results.map(item => ({
      'ID produk': item.id,
      'Product Name': item.name,
      'Photo URL': item.photo || '-',
      'Total Sold': item.total_sold,
      'Price (Rp)': item.price,
      'Total Revenue (Rp)': item.total_revenue,
    }));

    const totalRevenue = results.reduce((sum, item) => sum + parseFloat(item.total_revenue), 0);
    const totalItemsSold = results.reduce((sum, item) => sum + parseInt(item.total_sold), 0);

    wsData.push({});
    wsData.push({
      'Product ID': 'SUMMARY',
      'Product Name': 'TOTAL',
      'Photo URL': '',
      'Total Sold': totalItemsSold,
      'Price (Rp)': '',
      'Total Revenue (Rp)': totalRevenue,
    });

    const ws = XLSX.utils.json_to_sheet(wsData);
    ws['!cols'] = [{ wch: 12 }, { wch: 30 }, { wch: 40 }, { wch: 12 }, { wch: 15 }, { wch: 20 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const filename = `sales_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { exportSalesReport };