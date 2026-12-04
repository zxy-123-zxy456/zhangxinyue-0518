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

module.exports = { zxy_listAll };
