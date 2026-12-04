/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 消息模型：消息列表、未读统计、全部标记已读
 */
const zxy_pool = require('../config/db');

async function zxy_listAll() {
  const [zxy_rows] = await zxy_pool.query(
    `SELECT zxy_id, zxy_title, zxy_desc, zxy_icon, zxy_color, zxy_time, zxy_section, zxy_unread
     FROM zxy_message ORDER BY zxy_sort ASC, zxy_id ASC`
  );
  return zxy_rows;
}

async function zxy_markAllRead() {
  await zxy_pool.query('UPDATE zxy_message SET zxy_unread = 0');
}

module.exports = { zxy_listAll, zxy_markAllRead };
