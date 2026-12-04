/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 消息路由 /api/messages
 */
const express = require('express');
const zxy_controller = require('../controllers/zxy_message_controller');

const zxy_router = express.Router();

zxy_router.get('/', zxy_controller.zxy_list);
zxy_router.post('/read', zxy_controller.zxy_readAll);

module.exports = zxy_router;
