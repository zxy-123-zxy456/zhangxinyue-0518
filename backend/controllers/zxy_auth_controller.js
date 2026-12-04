/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 认证控制器：注册、登录、当前用户、修改资料、修改密码
 */
const bcrypt = require('bcryptjs');
const zxy_userModel = require('../models/zxy_user');
const { zxy_sign } = require('../middlewares/zxy_auth');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

function zxy_publicUser(zxy_user) {
  return {
    zxy_id: zxy_user.zxy_id,
    zxy_username: zxy_user.zxy_username,
    zxy_nickname: zxy_user.zxy_nickname,
    zxy_phone: zxy_user.zxy_phone,
    zxy_avatar: zxy_user.zxy_avatar,
    zxy_role: zxy_user.zxy_role,
    zxy_status: zxy_user.zxy_status,
    zxy_created_at: zxy_user.zxy_created_at
  };
}

async function zxy_register(req, res, next) {
  try {
    const { zxy_username, zxy_password, zxy_nickname, zxy_phone } = req.body;
    if (!zxy_username || !zxy_password) {
      return zxy_fail(res, '用户名和密码不能为空');
    }
    if (String(zxy_username).length < 3 || String(zxy_password).length < 6) {
      return zxy_fail(res, '用户名至少 3 位，密码至少 6 位');
    }
    const zxy_exists = await zxy_userModel.zxy_findByUsername(zxy_username);
    if (zxy_exists) {
      return zxy_fail(res, '用户名已存在');
    }
    const zxy_hashPassword = await bcrypt.hash(zxy_password, 10);
    const zxy_id = await zxy_userModel.zxy_create({
      zxy_username,
      zxy_password: zxy_hashPassword,
      zxy_nickname: zxy_nickname || zxy_username,
      zxy_phone: zxy_phone || ''
    });
    const zxy_user = await zxy_userModel.zxy_findById(zxy_id);
    const zxy_token = zxy_sign(zxy_user);
    zxy_ok(res, { zxy_token, zxy_user: zxy_publicUser(zxy_user) }, '注册成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_login(req, res, next) {
  try {
    const { zxy_username, zxy_password } = req.body;
    if (!zxy_username || !zxy_password) {
      return zxy_fail(res, '用户名和密码不能为空');
    }
    const zxy_user = await zxy_userModel.zxy_findByUsername(zxy_username);
    if (!zxy_user) {
      return zxy_fail(res, '用户不存在');
    }
    if (zxy_user.zxy_status !== 1) {
      return zxy_fail(res, '账号已被禁用，请联系管理员');
    }
    const zxy_match = await bcrypt.compare(zxy_password, zxy_user.zxy_password);
    if (!zxy_match) {
      return zxy_fail(res, '密码错误');
    }
    const zxy_token = zxy_sign(zxy_user);
    zxy_ok(res, { zxy_token, zxy_user: zxy_publicUser(zxy_user) }, '登录成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_me(req, res, next) {
  try {
    const zxy_user = await zxy_userModel.zxy_findById(req.zxy_user.zxy_id);
    if (!zxy_user) return zxy_fail(res, '用户不存在', 404);
    zxy_ok(res, zxy_publicUser(zxy_user));
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_updateProfile(req, res, next) {
  try {
    const { zxy_nickname, zxy_phone, zxy_avatar } = req.body;
    await zxy_userModel.zxy_updateProfile(req.zxy_user.zxy_id, {
      zxy_nickname: zxy_nickname || '',
      zxy_phone: zxy_phone || '',
      zxy_avatar: zxy_avatar || ''
    });
    const zxy_user = await zxy_userModel.zxy_findById(req.zxy_user.zxy_id);
    zxy_ok(res, zxy_publicUser(zxy_user), '资料已更新');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_updatePassword(req, res, next) {
  try {
    const { zxy_oldPassword, zxy_newPassword } = req.body;
    if (!zxy_oldPassword || !zxy_newPassword) return zxy_fail(res, '原密码和新密码不能为空');
    if (String(zxy_newPassword).length < 6) return zxy_fail(res, '新密码至少 6 位');
    const zxy_user = await zxy_userModel.zxy_findByUsername(req.zxy_user.zxy_username);
    const zxy_match = await bcrypt.compare(zxy_oldPassword, zxy_user.zxy_password);
    if (!zxy_match) return zxy_fail(res, '原密码错误');
    const zxy_hashPassword = await bcrypt.hash(zxy_newPassword, 10);
    await zxy_userModel.zxy_updatePassword(req.zxy_user.zxy_id, zxy_hashPassword);
    zxy_ok(res, null, '密码修改成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_register, zxy_login, zxy_me, zxy_updateProfile, zxy_updatePassword };
