/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类路由 /api/categories
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_category_controller');

const zxy_router = express.Router();

zxy_router.get('/', zxy_controller.zxy_list);

module.exports = zxy_router;
