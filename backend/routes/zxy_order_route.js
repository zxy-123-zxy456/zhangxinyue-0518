/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 订单路由 /api/orders（需登录）
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_order_controller');
const { zxy_auth } = require('../middlewares/zxy_auth');

const zxy_router = express.Router();

zxy_router.use(zxy_auth);
zxy_router.post('/', zxy_controller.zxy_create);
zxy_router.get('/mine', zxy_controller.zxy_mine);
zxy_router.get('/:zxy_id', zxy_controller.zxy_detail);
zxy_router.put('/:zxy_id/cancel', zxy_controller.zxy_cancel);

module.exports = zxy_router;
