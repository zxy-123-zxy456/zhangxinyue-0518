/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类控制器
 */
const zxy_categoryModel = require('../models/zxy_category');
const { zxy_ok } = require('../utils/zxy_response');

async function zxy_list(req, res, next) {
  try {
    const zxy_list = await zxy_categoryModel.zxy_listAll();
    zxy_ok(res, { zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_list };
