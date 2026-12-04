/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 鉴权中间件：校验 JWT，注入 req.zxy_user；提供管理员校验
 */
const path = require('path');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const zxy_secret = process.env.JWT_SECRET || 'zxy_course_secret_2026';
const zxy_expires = '7d';

function zxy_sign(zxy_user) {
  return jwt.sign(
    { zxy_id: zxy_user.zxy_id, zxy_username: zxy_user.zxy_username, zxy_role: zxy_user.zxy_role },
    zxy_secret,
    { expiresIn: zxy_expires }
  );
}

function zxy_auth(req, res, next) {
  const zxy_header = req.headers.authorization || '';
  const zxy_token = zxy_header.startsWith('Bearer ') ? zxy_header.slice(7) : '';
  if (!zxy_token) {
    return res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  try {
    req.zxy_user = jwt.verify(zxy_token, zxy_secret);
    next();
  } catch (zxy_err) {
    return res.status(401).json({ code: 401, msg: '登录凭证无效，请重新登录', data: null });
  }
}

function zxy_adminOnly(req, res, next) {
  if (!req.zxy_user || req.zxy_user.zxy_role !== 'admin') {
    return res.status(403).json({ code: 403, msg: '无管理员权限', data: null });
  }
  next();
}

module.exports = { zxy_sign, zxy_auth, zxy_adminOnly };
