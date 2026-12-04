/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：仪表盘统计、用户管理、订单管理
 */
const zxy_userModel = require('../models/zxy_user');
const zxy_orderModel = require('../models/zxy_order');
const zxy_statsModel = require('../models/zxy_stats');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

async function zxy_stats(req, res, next) {
  try {
    const [zxy_overview, zxy_byCategory, zxy_monthly, zxy_status, zxy_top] = await Promise.all([
      zxy_statsModel.zxy_overview(),
      zxy_statsModel.zxy_salesByCategory(),
      zxy_statsModel.zxy_monthlyOrders(),
      zxy_statsModel.zxy_orderStatus(),
      zxy_statsModel.zxy_topProducts()
    ]);
    zxy_ok(res, {
      zxy_overview,
      zxy_salesByCategory: zxy_byCategory,
      zxy_monthlyOrders: zxy_monthly,
      zxy_orderStatus: zxy_status,
      zxy_topProducts: zxy_top
    });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_users(req, res, next) {
  try {
    const zxy_page = Math.max(Number(req.query.zxy_page) || 1, 1);
    const zxy_pageSize = Math.min(Math.max(Number(req.query.zxy_pageSize) || 8, 1), 50);
    const zxy_result = await zxy_userModel.zxy_list({
      zxy_keyword: req.query.zxy_keyword || '',
      zxy_page,
      zxy_pageSize
    });
    zxy_ok(res, { zxy_total: zxy_result.zxy_total, zxy_page, zxy_pageSize, zxy_list: zxy_result.zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_updateUser(req, res, next) {
  try {
    const { zxy_status, zxy_role } = req.body;
    if (Number(req.params.zxy_id) === req.zxy_user.zxy_id) {
      return zxy_fail(res, '不能修改当前登录的管理员账号');
    }
    await zxy_userModel.zxy_updateStatus(
      req.params.zxy_id,
      zxy_status === undefined ? 1 : Number(zxy_status),
      zxy_role || 'user'
    );
    zxy_ok(res, null, '用户已更新');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_removeUser(req, res, next) {
  try {
    if (Number(req.params.zxy_id) === req.zxy_user.zxy_id) {
      return zxy_fail(res, '不能删除当前登录的管理员账号');
    }
    await zxy_userModel.zxy_remove(req.params.zxy_id);
    zxy_ok(res, null, '用户已删除');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_orders(req, res, next) {
  try {
    const zxy_page = Math.max(Number(req.query.zxy_page) || 1, 1);
    const zxy_pageSize = Math.min(Math.max(Number(req.query.zxy_pageSize) || 8, 1), 50);
    const zxy_result = await zxy_orderModel.zxy_adminList({
      zxy_keyword: req.query.zxy_keyword || '',
      zxy_status: req.query.zxy_status || '',
      zxy_page,
      zxy_pageSize
    });
    zxy_ok(res, { zxy_total: zxy_result.zxy_total, zxy_page, zxy_pageSize, zxy_list: zxy_result.zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_updateOrder(req, res, next) {
  try {
    const zxy_allow = ['pending', 'paid', 'shipped', 'done', 'cancel'];
    if (!zxy_allow.includes(req.body.zxy_status)) {
      return zxy_fail(res, '订单状态不合法');
    }
    await zxy_orderModel.zxy_updateStatus(req.params.zxy_id, req.body.zxy_status);
    zxy_ok(res, null, '订单状态已更新');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_removeOrder(req, res, next) {
  try {
    await zxy_orderModel.zxy_remove(req.params.zxy_id);
    zxy_ok(res, null, '订单已删除');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = {
  zxy_stats,
  zxy_users,
  zxy_updateUser,
  zxy_removeUser,
  zxy_orders,
  zxy_updateOrder,
  zxy_removeOrder
};
