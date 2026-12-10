/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：仪表盘统计、用户管理、订单管理
 */
const zxy_userModel = require('../models/zxy_user');
const zxy_orderModel = require('../models/zxy_order');
const zxy_statsModel = require('../models/zxy_stats');
const bcrypt = require('bcryptjs');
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

async function zxy_createUser(req, res, next) {
  try {
    const zxy_username = String(req.body.zxy_username || '').trim();
    const zxy_password = String(req.body.zxy_password || '');
    const zxy_phone = String(req.body.zxy_phone || '').trim();
    const zxy_nickname = String(req.body.zxy_nickname || '').trim() || zxy_username;

    if (zxy_username.length < 3) return zxy_fail(res, '用户名至少 3 位');
    if (zxy_password.length < 6) return zxy_fail(res, '密码至少 6 位');
    if (zxy_phone && !/^1\d{10}$/.test(zxy_phone)) return zxy_fail(res, '手机号格式不正确');
    if (await zxy_userModel.zxy_findByUsername(zxy_username)) return zxy_fail(res, '用户名已存在');
    if (zxy_phone && (await zxy_userModel.zxy_findByPhone(zxy_phone))) return zxy_fail(res, '手机号已被注册');

    const zxy_id = await zxy_userModel.zxy_adminCreate({
      zxy_username,
      zxy_password: await bcrypt.hash(zxy_password, 10),
      zxy_nickname,
      zxy_phone: zxy_phone || null,
      zxy_role: req.body.zxy_role === 'admin' ? 'admin' : 'user',
      zxy_status: req.body.zxy_status === undefined ? 1 : Number(req.body.zxy_status)
    });
    zxy_ok(res, { zxy_id }, '用户已新增');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_editUser(req, res, next) {
  try {
    const zxy_id = Number(req.params.zxy_id);
    const zxy_phone = String(req.body.zxy_phone || '').trim();
    if (req.body.zxy_phone && zxy_phone && !/^1\d{10}$/.test(zxy_phone)) return zxy_fail(res, '手机号格式不正确');

    const zxy_target = await zxy_userModel.zxy_findById(zxy_id);
    if (!zxy_target) return zxy_fail(res, '用户不存在');
    const zxy_isSelf = zxy_id === req.zxy_user.zxy_id;
    await zxy_userModel.zxy_adminUpdate(zxy_id, {
      zxy_nickname:
        req.body.zxy_nickname === undefined ? zxy_target.zxy_nickname : String(req.body.zxy_nickname).trim(),
      zxy_phone: req.body.zxy_phone === undefined ? zxy_target.zxy_phone : zxy_phone || null,
      zxy_role: zxy_isSelf ? zxy_target.zxy_role : req.body.zxy_role === 'admin' ? 'admin' : 'user',
      zxy_status: zxy_isSelf
        ? zxy_target.zxy_status
        : req.body.zxy_status === undefined
          ? 1
          : Number(req.body.zxy_status)
    });

    const zxy_password = String(req.body.zxy_password || '');
    if (zxy_password) {
      if (zxy_password.length < 6) return zxy_fail(res, '密码至少 6 位');
      await zxy_userModel.zxy_updatePassword(zxy_id, await bcrypt.hash(zxy_password, 10));
    }
    zxy_ok(res, null, '用户已更新');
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
  zxy_createUser,
  zxy_editUser,
  zxy_updateUser,
  zxy_removeUser,
  zxy_orders,
  zxy_updateOrder,
  zxy_removeOrder
};
