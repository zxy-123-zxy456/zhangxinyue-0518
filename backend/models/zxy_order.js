/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 订单模型：创建订单（事务）、我的订单、订单详情、后台订单管理
 */
const zxy_pool = require('../config/db');

function zxy_makeOrderNo() {
  const zxy_now = new Date();
  const zxy_pad = (zxy_n) => String(zxy_n).padStart(2, '0');
  const zxy_stamp =
    zxy_now.getFullYear() +
    zxy_pad(zxy_now.getMonth() + 1) +
    zxy_pad(zxy_now.getDate()) +
    zxy_pad(zxy_now.getHours()) +
    zxy_pad(zxy_now.getMinutes()) +
    zxy_pad(zxy_now.getSeconds());
  const zxy_rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `ZXY${zxy_stamp}${zxy_rand}`;
}

async function zxy_createOrder(zxy_userId, zxy_payload) {
  const zxy_conn = await zxy_pool.getConnection();
  try {
    await zxy_conn.beginTransaction();
    let zxy_total = 0;
    const zxy_items = [];

    for (const zxy_item of zxy_payload.zxy_items) {
      const [zxy_rows] = await zxy_conn.query(
        'SELECT zxy_id, zxy_name, zxy_price, zxy_stock, zxy_status FROM zxy_product WHERE zxy_id = ? FOR UPDATE',
        [zxy_item.zxy_product_id]
      );
      const zxy_product = zxy_rows[0];
      if (!zxy_product || zxy_product.zxy_status !== 1) {
        throw new Error('商品不存在或已下架');
      }
      const zxy_qty = Number(zxy_item.zxy_quantity) || 1;
      if (zxy_qty <= 0 || zxy_product.zxy_stock < zxy_qty) {
        throw new Error(`「${zxy_product.zxy_name}」库存不足`);
      }
      const zxy_subtotal = Number((zxy_product.zxy_price * zxy_qty).toFixed(2));
      zxy_total += zxy_subtotal;
      zxy_items.push({
        zxy_product_id: zxy_product.zxy_id,
        zxy_product_name: zxy_product.zxy_name,
        zxy_price: zxy_product.zxy_price,
        zxy_quantity: zxy_qty,
        zxy_subtotal
      });
    }

    zxy_total = Number(zxy_total.toFixed(2));
    const zxy_orderNo = zxy_makeOrderNo();
    const [zxy_orderResult] = await zxy_conn.query(
      `INSERT INTO zxy_order (zxy_order_no, zxy_user_id, zxy_total, zxy_status, zxy_receiver, zxy_phone, zxy_address)
       VALUES (?, ?, ?, 'pending', ?, ?, ?)`,
      [zxy_orderNo, zxy_userId, zxy_total, zxy_payload.zxy_receiver, zxy_payload.zxy_phone, zxy_payload.zxy_address]
    );
    const zxy_orderId = zxy_orderResult.insertId;

    for (const zxy_item of zxy_items) {
      await zxy_conn.query(
        `INSERT INTO zxy_order_item (zxy_order_id, zxy_product_id, zxy_product_name, zxy_price, zxy_quantity, zxy_subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          zxy_orderId,
          zxy_item.zxy_product_id,
          zxy_item.zxy_product_name,
          zxy_item.zxy_price,
          zxy_item.zxy_quantity,
          zxy_item.zxy_subtotal
        ]
      );
      await zxy_conn.query(
        'UPDATE zxy_product SET zxy_stock = zxy_stock - ?, zxy_sales = zxy_sales + ? WHERE zxy_id = ?',
        [zxy_item.zxy_quantity, zxy_item.zxy_quantity, zxy_item.zxy_product_id]
      );
    }

    await zxy_conn.commit();
    return { zxy_order_id: zxy_orderId, zxy_order_no: zxy_orderNo, zxy_total };
  } catch (zxy_err) {
    await zxy_conn.rollback();
    throw zxy_err;
  } finally {
    zxy_conn.release();
  }
}

async function zxy_listByUser(zxy_userId, { zxy_page, zxy_pageSize }) {
  const [zxy_countRows] = await zxy_pool.query(
    'SELECT COUNT(*) AS zxy_total FROM zxy_order WHERE zxy_user_id = ?',
    [zxy_userId]
  );
  const zxy_offset = (zxy_page - 1) * zxy_pageSize;
  const [zxy_rows] = await zxy_pool.query(
    `SELECT * FROM zxy_order WHERE zxy_user_id = ? ORDER BY zxy_id DESC LIMIT ? OFFSET ?`,
    [zxy_userId, Number(zxy_pageSize), Number(zxy_offset)]
  );
  return { zxy_total: zxy_countRows[0].zxy_total, zxy_list: zxy_rows };
}

async function zxy_findById(zxy_id) {
  const [zxy_rows] = await zxy_pool.query('SELECT * FROM zxy_order WHERE zxy_id = ?', [zxy_id]);
  const zxy_order = zxy_rows[0];
  if (!zxy_order) return null;
  const [zxy_items] = await zxy_pool.query(
    `SELECT oi.*, p.zxy_image FROM zxy_order_item oi
     LEFT JOIN zxy_product p ON oi.zxy_product_id = p.zxy_id
     WHERE oi.zxy_order_id = ?`,
    [zxy_id]
  );
  zxy_order.zxy_items = zxy_items;
  return zxy_order;
}

async function zxy_cancel(zxy_id, zxy_userId, zxy_isAdmin) {
  const zxy_conn = await zxy_pool.getConnection();
  try {
    await zxy_conn.beginTransaction();
    const [zxy_rows] = await zxy_conn.query('SELECT * FROM zxy_order WHERE zxy_id = ? FOR UPDATE', [zxy_id]);
    const zxy_order = zxy_rows[0];
    if (!zxy_order) throw new Error('订单不存在');
    if (!zxy_isAdmin && zxy_order.zxy_user_id !== zxy_userId) throw new Error('无权操作该订单');
    if (!['pending', 'paid'].includes(zxy_order.zxy_status)) throw new Error('当前订单状态不可取消');

    const [zxy_items] = await zxy_conn.query('SELECT * FROM zxy_order_item WHERE zxy_order_id = ?', [zxy_id]);
    for (const zxy_item of zxy_items) {
      await zxy_conn.query(
        'UPDATE zxy_product SET zxy_stock = zxy_stock + ?, zxy_sales = GREATEST(zxy_sales - ?, 0) WHERE zxy_id = ?',
        [zxy_item.zxy_quantity, zxy_item.zxy_quantity, zxy_item.zxy_product_id]
      );
    }
    await zxy_conn.query(`UPDATE zxy_order SET zxy_status = 'cancel' WHERE zxy_id = ?`, [zxy_id]);
    await zxy_conn.commit();
    return true;
  } catch (zxy_err) {
    await zxy_conn.rollback();
    throw zxy_err;
  } finally {
    zxy_conn.release();
  }
}

async function zxy_adminList({ zxy_keyword, zxy_status, zxy_page, zxy_pageSize }) {
  const zxy_where = [];
  const zxy_params = [];
  if (zxy_keyword) {
    zxy_where.push('(o.zxy_order_no LIKE ? OR o.zxy_receiver LIKE ? OR u.zxy_username LIKE ?)');
    const zxy_like = `%${zxy_keyword}%`;
    zxy_params.push(zxy_like, zxy_like, zxy_like);
  }
  if (zxy_status) {
    zxy_where.push('o.zxy_status = ?');
    zxy_params.push(zxy_status);
  }
  const zxy_sqlWhere = zxy_where.length ? `WHERE ${zxy_where.join(' AND ')}` : '';
  const [zxy_countRows] = await zxy_pool.query(
    `SELECT COUNT(*) AS zxy_total FROM zxy_order o LEFT JOIN zxy_user u ON o.zxy_user_id = u.zxy_id ${zxy_sqlWhere}`,
    zxy_params
  );
  const zxy_offset = (zxy_page - 1) * zxy_pageSize;
  const [zxy_rows] = await zxy_pool.query(
    `SELECT o.*, u.zxy_username FROM zxy_order o LEFT JOIN zxy_user u ON o.zxy_user_id = u.zxy_id
     ${zxy_sqlWhere} ORDER BY o.zxy_id DESC LIMIT ? OFFSET ?`,
    [...zxy_params, Number(zxy_pageSize), Number(zxy_offset)]
  );
  return { zxy_total: zxy_countRows[0].zxy_total, zxy_list: zxy_rows };
}

async function zxy_updateStatus(zxy_id, zxy_status) {
  await zxy_pool.query('UPDATE zxy_order SET zxy_status = ? WHERE zxy_id = ?', [zxy_status, zxy_id]);
}

async function zxy_remove(zxy_id) {
  const zxy_conn = await zxy_pool.getConnection();
  try {
    await zxy_conn.beginTransaction();
    await zxy_conn.query('DELETE FROM zxy_order_item WHERE zxy_order_id = ?', [zxy_id]);
    await zxy_conn.query('DELETE FROM zxy_order WHERE zxy_id = ?', [zxy_id]);
    await zxy_conn.commit();
  } catch (zxy_err) {
    await zxy_conn.rollback();
    throw zxy_err;
  } finally {
    zxy_conn.release();
  }
}

module.exports = {
  zxy_createOrder,
  zxy_listByUser,
  zxy_findById,
  zxy_cancel,
  zxy_adminList,
  zxy_updateStatus,
  zxy_remove
};
