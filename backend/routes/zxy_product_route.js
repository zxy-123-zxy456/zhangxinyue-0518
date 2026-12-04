/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 商品路由 /api/products
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_product_controller');

const zxy_router = express.Router();

zxy_router.get('/', zxy_controller.zxy_list);
zxy_router.get('/:zxy_id', zxy_controller.zxy_detail);

module.exports = zxy_router;
