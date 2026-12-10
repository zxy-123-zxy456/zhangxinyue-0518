/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类模型
 */
const zxy_pool = require('../config/db');

async function zxy_listAll() {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT c.zxy_id, c.zxy_name, c.zxy_icon, c.zxy_sort,
            (SELECT COUNT(*) FROM zxy_product p WHERE p.zxy_category_id = c.zxy_id AND p.zxy_status = 1) AS zxy_count
     FROM zxy_category c ORDER BY c.zxy_sort ASC, c.zxy_id ASC`
  );
  return zxy_rows;
}

async function zxy_adminList({ zxy_keyword, zxy_page, zxy_pageSize }) {
  const zxy_where = [];
  const zxy_params = [];
  if (zxy_keyword) {
    zxy_where.push('c.zxy_name LIKE ?');
    zxy_params.push(`%${zxy_keyword}%`);
  }
  const zxy_sqlWhere = zxy_where.length ? `WHERE ${zxy_where.join(' AND ')}` : '';
  const [zxy_countRows] = await zxy_pool.query(
    `SELECT COUNT(*) AS zxy_total FROM zxy_category c ${zxy_sqlWhere}`,
    zxy_params
  );
  const zxy_offset = (zxy_page - 1) * zxy_pageSize;
  const [zxy_rows] = await zxy_pool.query(
    `SELECT c.zxy_id, c.zxy_name, c.zxy_icon, c.zxy_sort,
            (SELECT COUNT(*) FROM zxy_product p WHERE p.zxy_category_id = c.zxy_id) AS zxy_product_count
     FROM zxy_category c ${zxy_sqlWhere}
     ORDER BY c.zxy_sort ASC, c.zxy_id ASC LIMIT ? OFFSET ?`,
    [...zxy_params, Number(zxy_pageSize), Number(zxy_offset)]
  );
  return { zxy_total: zxy_countRows[0].zxy_total, zxy_list: zxy_rows };
}

async function zxy_findByName(zxy_name, zxy_excludeId) {
  const [zxy_rows] = await zxy_pool.query(
    'SELECT zxy_id FROM zxy_category WHERE zxy_name = ? AND zxy_id <> ? LIMIT 1',
    [zxy_name, zxy_excludeId || 0]
  );
  return zxy_rows[0] || null;
}

async function zxy_create({ zxy_name, zxy_icon, zxy_sort }) {
  const [zxy_result] = await zxy_pool.query(
    'INSERT INTO zxy_category (zxy_name, zxy_icon, zxy_sort) VALUES (?, ?, ?)',
    [zxy_name, zxy_icon, zxy_sort]
  );
  return zxy_result.insertId;
}

async function zxy_update(zxy_id, { zxy_name, zxy_icon, zxy_sort }) {
  await zxy_pool.query('UPDATE zxy_category SET zxy_name = ?, zxy_icon = ?, zxy_sort = ? WHERE zxy_id = ?', [
    zxy_name,
    zxy_icon,
    zxy_sort,
    zxy_id
  ]);
}

async function zxy_countProducts(zxy_id) {
  const [zxy_rows] = await zxy_pool.query('SELECT COUNT(*) AS zxy_total FROM zxy_product WHERE zxy_category_id = ?', [
    zxy_id
  ]);
  return zxy_rows[0].zxy_total;
}

async function zxy_remove(zxy_id) {
  await zxy_pool.query('DELETE FROM zxy_category WHERE zxy_id = ?', [zxy_id]);
}

module.exports = {
  zxy_listAll,
  zxy_adminList,
  zxy_findByName,
  zxy_create,
  zxy_update,
  zxy_countProducts,
  zxy_remove
};
