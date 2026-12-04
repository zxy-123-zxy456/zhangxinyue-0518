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
    const { zxy_username, zxy_password, zxy_nickname, zxy_phone, zxy_code } = req.body;
    const zxy_account = zxy_username || zxy_phone;
    if (!zxy_account || !zxy_password) {
      return zxy_fail(res, '手机号和密码不能为空');
    }
    if (String(zxy_password).length < 6) {
      return zxy_fail(res, '密码至少 6 位');
    }
    if (zxy_phone) {
      if (!/^1\d{10}$/.test(String(zxy_phone))) return zxy_fail(res, '手机号格式不正确');
      if (zxy_code && String(zxy_code) !== '123456') return zxy_fail(res, '短信验证码错误（演示验证码 123456）');
      const zxy_phoneExists = await zxy_userModel.zxy_findByPhone(zxy_phone);
      if (zxy_phoneExists) return zxy_fail(res, '该手机号已注册，请直接登录');
    }
    if (zxy_username && String(zxy_username).length < 3) {
      return zxy_fail(res, '用户名至少 3 位');
    }
    const zxy_exists = await zxy_userModel.zxy_findByUsername(zxy_account);
    if (zxy_exists) {
      return zxy_fail(res, '用户名已存在');
    }
    const zxy_hashPassword = await bcrypt.hash(zxy_password, 10);
    const zxy_id = await zxy_userModel.zxy_create({
      zxy_username: zxy_account,
      zxy_password: zxy_hashPassword,
      zxy_nickname: zxy_nickname || zxy_account,
      zxy_phone: zxy_phone || ''
    });
    const zxy_user = await zxy_userModel.zxy_findById(zxy_id);
    const zxy_token = zxy_sign(zxy_user);
    zxy_ok(res, { zxy_token, zxy_user: zxy_publicUser(zxy_user) }, '注册成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

/** 发送短信验证码（课程演示：固定 123456，并输出到后端控制台） */
async function zxy_sendCode(req, res, next) {
  try {
    const { zxy_phone } = req.body;
    if (!/^1\d{10}$/.test(String(zxy_phone || ''))) {
      return zxy_fail(res, '请输入 11 位手机号');
    }
    console.log(`[短信验证码] 手机号 ${zxy_phone} 的验证码为 123456`);
    zxy_ok(res, { zxy_phone, zxy_code: '123456', zxy_expire: 60 }, '验证码已发送（演示环境固定 123456）');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

/** 短信验证码登录 */
async function zxy_smsLogin(req, res, next) {
  try {
    const { zxy_phone, zxy_code } = req.body;
    if (!/^1\d{10}$/.test(String(zxy_phone || ''))) return zxy_fail(res, '请输入 11 位手机号');
    if (String(zxy_code || '') !== '123456') return zxy_fail(res, '短信验证码错误（演示验证码 123456）');
    const zxy_user = await zxy_userModel.zxy_findByPhone(zxy_phone);
    if (!zxy_user) return zxy_fail(res, '该手机号还未注册，请先注册');
    if (zxy_user.zxy_status !== 1) return zxy_fail(res, '账号已被禁用，请联系管理员');
    const zxy_token = zxy_sign(zxy_user);
    zxy_ok(res, { zxy_token, zxy_user: zxy_publicUser(zxy_user) }, '登录成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_login(req, res, next) {
  try {
    const { zxy_username, zxy_password, zxy_phone } = req.body;
    const zxy_account = zxy_username || zxy_phone;
    if (!zxy_account || !zxy_password) {
      return zxy_fail(res, '账号和密码不能为空');
    }
    const zxy_user =
      zxy_phone && !zxy_username
        ? await zxy_userModel.zxy_findByPhone(zxy_phone)
        : await zxy_userModel.zxy_findByUsername(zxy_account);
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

module.exports = {
  zxy_register,
  zxy_sendCode,
  zxy_smsLogin,
  zxy_login,
  zxy_me,
  zxy_updateProfile,
  zxy_updatePassword
};
