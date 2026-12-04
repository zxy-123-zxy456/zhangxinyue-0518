/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 订单控制器：下单、我的订单、订单详情、取消订单
 */
const zxy_orderModel = require('../models/zxy_order');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

async function zxy_create(req, res, next) {
  try {
    const { zxy_items, zxy_receiver, zxy_phone, zxy_address } = req.body;
    if (!Array.isArray(zxy_items) || zxy_items.length === 0) {
      return zxy_fail(res, '订单商品不能为空');
    }
    if (!zxy_receiver || !zxy_phone || !zxy_address) {
      return zxy_fail(res, '收货人、电话、地址不能为空');
    }
    const zxy_result = await zxy_orderModel.zxy_createOrder(req.zxy_user.zxy_id, req.body);
    zxy_ok(res, zxy_result, '下单成功');
  } catch (zxy_err) {
    if (zxy_err.message && (zxy_err.message.includes('库存') || zxy_err.message.includes('下架'))) {
      return zxy_fail(res, zxy_err.message);
    }
    next(zxy_err);
  }
}

async function zxy_mine(req, res, next) {
  try {
    const zxy_page = Math.max(Number(req.query.zxy_page) || 1, 1);
    const zxy_pageSize = Math.min(Math.max(Number(req.query.zxy_pageSize) || 6, 1), 50);
    const zxy_result = await zxy_orderModel.zxy_listByUser(req.zxy_user.zxy_id, { zxy_page, zxy_pageSize });
    zxy_ok(res, { zxy_total: zxy_result.zxy_total, zxy_page, zxy_pageSize, zxy_list: zxy_result.zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_detail(req, res, next) {
  try {
    const zxy_order = await zxy_orderModel.zxy_findById(req.params.zxy_id);
    if (!zxy_order) return zxy_fail(res, '订单不存在', 404);
    if (zxy_order.zxy_user_id !== req.zxy_user.zxy_id && req.zxy_user.zxy_role !== 'admin') {
      return zxy_fail(res, '无权查看该订单', 403);
    }
    zxy_ok(res, zxy_order);
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_cancel(req, res, next) {
  try {
    await zxy_orderModel.zxy_cancel(req.params.zxy_id, req.zxy_user.zxy_id, req.zxy_user.zxy_role === 'admin');
    zxy_ok(res, null, '订单已取消');
  } catch (zxy_err) {
    zxy_fail(res, zxy_err.message || '取消失败');
  }
}

module.exports = { zxy_create, zxy_mine, zxy_detail, zxy_cancel };
