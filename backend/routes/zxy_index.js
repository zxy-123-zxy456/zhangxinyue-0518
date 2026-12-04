/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 路由汇总：统一挂载到 /api
 */
const express = require('express');

const zxy_router = express.Router();

zxy_router.use('/auth', require('./zxy_auth_route'));
zxy_router.use('/products', require('./zxy_product_route'));
zxy_router.use('/categories', require('./zxy_category_route'));
zxy_router.use('/orders', require('./zxy_order_route'));
zxy_router.use('/messages', require('./zxy_message_route'));
zxy_router.use('/ai', require('./zxy_ai_route'));
zxy_router.use('/admin', require('./zxy_admin_route'));

module.exports = zxy_router;
