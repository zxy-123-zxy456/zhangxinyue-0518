/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 认证路由 /api/auth
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_auth_controller');
const { zxy_auth } = require('../middlewares/zxy_auth');

const zxy_router = express.Router();

zxy_router.post('/register', zxy_controller.zxy_register);
zxy_router.post('/code', zxy_controller.zxy_sendCode);
zxy_router.post('/sms-login', zxy_controller.zxy_smsLogin);
zxy_router.post('/login', zxy_controller.zxy_login);
zxy_router.get('/me', zxy_auth, zxy_controller.zxy_me);
zxy_router.put('/profile', zxy_auth, zxy_controller.zxy_updateProfile);
zxy_router.put('/password', zxy_auth, zxy_controller.zxy_updatePassword);

module.exports = zxy_router;
