/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 消息控制器：消息列表（含未读汇总）、清除未读
 */
const zxy_messageModel = require('../models/zxy_message');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

async function zxy_list(req, res, next) {
  try {
    const zxy_list = await zxy_messageModel.zxy_listAll();
    const zxy_unread = zxy_list.reduce((zxy_sum, zxy_item) => zxy_sum + Number(zxy_item.zxy_unread || 0), 0);
    zxy_ok(res, { zxy_list, zxy_unread });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_readAll(req, res, next) {
  try {
    await zxy_messageModel.zxy_markAllRead();
    zxy_ok(res, { zxy_unread: 0 }, '已清除未读');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_list, zxy_readAll, zxy_fail };
