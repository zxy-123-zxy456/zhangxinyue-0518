/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 商品模型：列表（分页/搜索/分类/排序）、详情、相关推荐、后台 CRUD
 */
const zxy_pool = require('../config/db');

function zxy_buildWhere({ zxy_keyword, zxy_categoryId, zxy_status }) {
  const zxy_where = [];
  const zxy_params = [];
  if (zxy_keyword) {
    zxy_where.push('(p.zxy_name LIKE ? OR p.zxy_desc LIKE ?)');
    const zxy_like = `%${zxy_keyword}%`;
    zxy_params.push(zxy_like, zxy_like);
  }
  if (zxy_categoryId) {
    zxy_where.push('p.zxy_category_id = ?');
    zxy_params.push(zxy_categoryId);
  }
  if (zxy_status !== undefined && zxy_status !== null && zxy_status !== '') {
    zxy_where.push('p.zxy_status = ?');
    zxy_params.push(zxy_status);
  }
  return { zxy_sqlWhere: zxy_where.length ? `WHERE ${zxy_where.join(' AND ')}` : '', zxy_params };
}

function zxy_buildOrder(zxy_sort) {
  if (zxy_sort === 'price_asc') return 'ORDER BY p.zxy_price ASC';
  if (zxy_sort === 'price_desc') return 'ORDER BY p.zxy_price DESC';
  if (zxy_sort === 'new') return 'ORDER BY p.zxy_created_at DESC, p.zxy_id DESC';
  return 'ORDER BY p.zxy_sales DESC, p.zxy_id ASC';
}

async function zxy_list({ zxy_keyword, zxy_categoryId, zxy_status, zxy_sort, zxy_page, zxy_pageSize }) {
  const { zxy_sqlWhere, zxy_params } = zxy_buildWhere({ zxy_keyword, zxy_categoryId, zxy_status });
  const [zxy_countRows] = await zxy_pool.query(
    `SELECT COUNT(*) AS zxy_total FROM zxy_product p ${zxy_sqlWhere}`,
    zxy_params
  );
  const zxy_offset = (zxy_page - 1) * zxy_pageSize;
  const [zxy_rows] = await zxy_pool.query(
    `SELECT p.*, c.zxy_name AS zxy_category_name
     FROM zxy_product p LEFT JOIN zxy_category c ON p.zxy_category_id = c.zxy_id
     ${zxy_sqlWhere} ${zxy_buildOrder(zxy_sort)} LIMIT ? OFFSET ?`,
    [...zxy_params, Number(zxy_pageSize), Number(zxy_offset)]
  );
  return { zxy_total: zxy_countRows[0].zxy_total, zxy_list: zxy_rows };
}

async function zxy_findById(zxy_id) {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT p.*, c.zxy_name AS zxy_category_name
     FROM zxy_product p LEFT JOIN zxy_category c ON p.zxy_category_id = c.zxy_id
     WHERE p.zxy_id = ?`,
    [zxy_id]
  );
  return zxy_rows[0] || null;
}

async function zxy_findRelated(zxy_categoryId, zxy_excludeId, zxy_limit) {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT zxy_id, zxy_name, zxy_price, zxy_origin_price, zxy_image, zxy_sales
     FROM zxy_product WHERE zxy_category_id = ? AND zxy_id <> ? AND zxy_status = 1
     ORDER BY zxy_sales DESC LIMIT ?`,
    [zxy_categoryId, zxy_excludeId, Number(zxy_limit)]
  );
  return zxy_rows;
}

async function zxy_create(zxy_data) {
  const [zxy_result] = await zxy_pool.query(
    `INSERT INTO zxy_product (zxy_name, zxy_price, zxy_origin_price, zxy_stock, zxy_sales, zxy_category_id, zxy_image, zxy_desc, zxy_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      zxy_data.zxy_name,
      zxy_data.zxy_price,
      zxy_data.zxy_origin_price,
      zxy_data.zxy_stock,
      zxy_data.zxy_sales || 0,
      zxy_data.zxy_category_id,
      zxy_data.zxy_image || 'images/zxy_p1.jpg',
      zxy_data.zxy_desc || '',
      zxy_data.zxy_status === undefined ? 1 : zxy_data.zxy_status
    ]
  );
  return zxy_result.insertId;
}

async function zxy_update(zxy_id, zxy_data) {
  await zxy_pool.query(
    `UPDATE zxy_product SET zxy_name = ?, zxy_price = ?, zxy_origin_price = ?, zxy_stock = ?,
     zxy_category_id = ?, zxy_image = ?, zxy_desc = ?, zxy_status = ? WHERE zxy_id = ?`,
    [
      zxy_data.zxy_name,
      zxy_data.zxy_price,
      zxy_data.zxy_origin_price,
      zxy_data.zxy_stock,
      zxy_data.zxy_category_id,
      zxy_data.zxy_image || 'images/zxy_p1.jpg',
      zxy_data.zxy_desc || '',
      zxy_data.zxy_status === undefined ? 1 : zxy_data.zxy_status,
      zxy_id
    ]
  );
}

async function zxy_remove(zxy_id) {
  await zxy_pool.query('DELETE FROM zxy_product WHERE zxy_id = ?', [zxy_id]);
}

module.exports = { zxy_list, zxy_findById, zxy_findRelated, zxy_create, zxy_update, zxy_remove };
