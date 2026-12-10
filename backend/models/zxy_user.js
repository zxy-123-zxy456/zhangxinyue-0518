/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 用户模型：登录、注册、资料、后台用户管理
 */
const zxy_pool = require('../config/db');

async function zxy_findByUsername(zxy_username) {
  const [zxy_rows] = await zxy_pool.query('SELECT * FROM zxy_user WHERE zxy_username = ?', [zxy_username]);
  return zxy_rows[0] || null;
}

async function zxy_findByPhone(zxy_phone) {
  const [zxy_rows] = await zxy_pool.query('SELECT * FROM zxy_user WHERE zxy_phone = ? LIMIT 1', [zxy_phone]);
  return zxy_rows[0] || null;
}

async function zxy_findById(zxy_id) {
  const [zxy_rows] = await zxy_pool.query(
    'SELECT zxy_id, zxy_username, zxy_nickname, zxy_phone, zxy_avatar, zxy_role, zxy_status, zxy_created_at FROM zxy_user WHERE zxy_id = ?',
    [zxy_id]
  );
  return zxy_rows[0] || null;
}

async function zxy_create(zxy_data) {
  const [zxy_result] = await zxy_pool.query(
    `INSERT INTO zxy_user (zxy_username, zxy_password, zxy_nickname, zxy_phone, zxy_role, zxy_status)
     VALUES (?, ?, ?, ?, 'user', 1)`,
    [zxy_data.zxy_username, zxy_data.zxy_password, zxy_data.zxy_nickname, zxy_data.zxy_phone]
  );
  return zxy_result.insertId;
}

async function zxy_updateProfile(zxy_id, zxy_data) {
  await zxy_pool.query('UPDATE zxy_user SET zxy_nickname = ?, zxy_phone = ?, zxy_avatar = ? WHERE zxy_id = ?', [
    zxy_data.zxy_nickname,
    zxy_data.zxy_phone,
    zxy_data.zxy_avatar,
    zxy_id
  ]);
}

async function zxy_updatePassword(zxy_id, zxy_password) {
  await zxy_pool.query('UPDATE zxy_user SET zxy_password = ? WHERE zxy_id = ?', [zxy_password, zxy_id]);
}

async function zxy_list({ zxy_keyword, zxy_page, zxy_pageSize }) {
  const zxy_where = [];
  const zxy_params = [];
  if (zxy_keyword) {
    zxy_where.push('(zxy_username LIKE ? OR zxy_nickname LIKE ? OR zxy_phone LIKE ?)');
    const zxy_like = `%${zxy_keyword}%`;
    zxy_params.push(zxy_like, zxy_like, zxy_like);
  }
  const zxy_sqlWhere = zxy_where.length ? `WHERE ${zxy_where.join(' AND ')}` : '';
  const [zxy_countRows] = await zxy_pool.query(`SELECT COUNT(*) AS zxy_total FROM zxy_user ${zxy_sqlWhere}`, zxy_params);
  const zxy_offset = (zxy_page - 1) * zxy_pageSize;
  const [zxy_rows] = await zxy_pool.query(
    `SELECT zxy_id, zxy_username, zxy_nickname, zxy_phone, zxy_role, zxy_status, zxy_created_at
     FROM zxy_user ${zxy_sqlWhere} ORDER BY zxy_id ASC LIMIT ? OFFSET ?`,
    [...zxy_params, Number(zxy_pageSize), Number(zxy_offset)]
  );
  return { zxy_total: zxy_countRows[0].zxy_total, zxy_list: zxy_rows };
}

async function zxy_updateStatus(zxy_id, zxy_status, zxy_role) {
  await zxy_pool.query('UPDATE zxy_user SET zxy_status = ?, zxy_role = ? WHERE zxy_id = ?', [
    zxy_status,
    zxy_role,
    zxy_id
  ]);
}

async function zxy_remove(zxy_id) {
  await zxy_pool.query('DELETE FROM zxy_user WHERE zxy_id = ?', [zxy_id]);
}

async function zxy_adminCreate(zxy_data) {
  const [zxy_result] = await zxy_pool.query(
    `INSERT INTO zxy_user (zxy_username, zxy_password, zxy_nickname, zxy_phone, zxy_role, zxy_status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      zxy_data.zxy_username,
      zxy_data.zxy_password,
      zxy_data.zxy_nickname,
      zxy_data.zxy_phone,
      zxy_data.zxy_role,
      zxy_data.zxy_status
    ]
  );
  return zxy_result.insertId;
}

async function zxy_adminUpdate(zxy_id, zxy_data) {
  await zxy_pool.query(
    'UPDATE zxy_user SET zxy_nickname = ?, zxy_phone = ?, zxy_role = ?, zxy_status = ? WHERE zxy_id = ?',
    [zxy_data.zxy_nickname, zxy_data.zxy_phone, zxy_data.zxy_role, zxy_data.zxy_status, zxy_id]
  );
}

module.exports = {
  zxy_findByUsername,
  zxy_findByPhone,
  zxy_findById,
  zxy_create,
  zxy_adminCreate,
  zxy_adminUpdate,
  zxy_updateProfile,
  zxy_updatePassword,
  zxy_list,
  zxy_updateStatus,
  zxy_remove
};
