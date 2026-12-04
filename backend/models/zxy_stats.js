/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘统计模型
 */
const zxy_pool = require('../config/db');

async function zxy_overview() {
  const [[zxy_users]] = await zxy_pool.query('SELECT COUNT(*) AS zxy_count FROM zxy_user');
  const [[zxy_products]] = await zxy_pool.query('SELECT COUNT(*) AS zxy_count FROM zxy_product');
  const [[zxy_orders]] = await zxy_pool.query('SELECT COUNT(*) AS zxy_count FROM zxy_order');
  const [[zxy_amount]] = await zxy_pool.query(
    `SELECT COALESCE(SUM(zxy_total), 0) AS zxy_amount FROM zxy_order WHERE zxy_status <> 'cancel'`
  );
  return {
    zxy_userCount: zxy_users.zxy_count,
    zxy_productCount: zxy_products.zxy_count,
    zxy_orderCount: zxy_orders.zxy_count,
    zxy_totalAmount: Number(zxy_amount.zxy_amount)
  };
}

async function zxy_salesByCategory() {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT c.zxy_name AS zxy_label, COALESCE(SUM(oi.zxy_subtotal), 0) AS zxy_value
     FROM zxy_category c
     LEFT JOIN zxy_product p ON p.zxy_category_id = c.zxy_id
     LEFT JOIN zxy_order_item oi ON oi.zxy_product_id = p.zxy_id
     LEFT JOIN zxy_order o ON o.zxy_id = oi.zxy_order_id AND o.zxy_status <> 'cancel'
     GROUP BY c.zxy_id, c.zxy_name ORDER BY c.zxy_sort ASC`
  );
  return zxy_rows.map((zxy_r) => ({ zxy_label: zxy_r.zxy_label, zxy_value: Number(zxy_r.zxy_value) }));
}

async function zxy_monthlyOrders() {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT DATE_FORMAT(zxy_created_at, '%Y-%m') AS zxy_label,
            COUNT(*) AS zxy_count, COALESCE(SUM(zxy_total), 0) AS zxy_amount
     FROM zxy_order WHERE zxy_status <> 'cancel'
     GROUP BY zxy_label ORDER BY zxy_label ASC`
  );
  return zxy_rows.map((zxy_r) => ({
    zxy_label: zxy_r.zxy_label,
    zxy_count: zxy_r.zxy_count,
    zxy_amount: Number(zxy_r.zxy_amount)
  }));
}

async function zxy_orderStatus() {
  const [zxy_rows] = await zxy_pool.query(
    'SELECT zxy_status AS zxy_label, COUNT(*) AS zxy_value FROM zxy_order GROUP BY zxy_status'
  );
  return zxy_rows.map((zxy_r) => ({ zxy_label: zxy_r.zxy_label, zxy_value: zxy_r.zxy_value }));
}

async function zxy_topProducts() {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT zxy_id, zxy_name, zxy_sales, zxy_price, zxy_image FROM zxy_product ORDER BY zxy_sales DESC LIMIT 5`
  );
  return zxy_rows;
}

module.exports = { zxy_overview, zxy_salesByCategory, zxy_monthlyOrders, zxy_orderStatus, zxy_topProducts };
