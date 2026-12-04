/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * AI 导购路由 /api/ai
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_ai_controller');

const zxy_router = express.Router();

zxy_router.post('/chat', zxy_controller.zxy_chat);

module.exports = zxy_router;
