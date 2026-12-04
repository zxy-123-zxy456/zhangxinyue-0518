/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express + CORS + 静态资源托管 + RESTful 路由
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const zxy_app = express();
const zxy_port = 8518;

zxy_app.use(cors());
zxy_app.use(express.json());
zxy_app.use(express.urlencoded({ extended: true }));

// 托管 frontend/ 静态资源（根路径 + /frontend 前缀均可访问）
const zxy_frontend = path.join(__dirname, '..', 'frontend');
const zxy_root = path.join(__dirname, '..');
zxy_app.use(express.static(zxy_frontend));
zxy_app.use('/frontend', express.static(zxy_frontend));

// 首页使用项目根目录的 index.html，并托管其本地样式、图片与图标字体
zxy_app.get('/', (req, res) => res.sendFile(path.join(zxy_root, 'index.html')));
zxy_app.get('/index.html', (req, res) => res.sendFile(path.join(zxy_root, 'index.html')));
zxy_app.get('/index.css', (req, res) => res.sendFile(path.join(zxy_root, 'index.css')));
zxy_app.use('/image', express.static(path.join(zxy_root, 'image')));
zxy_app.use('/font-2', express.static(path.join(zxy_root, 'font-2')));

// 接口统一挂载在 /api 前缀下
zxy_app.use('/api', require('./routes/zxy_index'));

// /api 下未匹配的接口返回统一 JSON
zxy_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 全局异常处理，错误信息输出到服务端控制台
zxy_app.use((zxy_err, req, res, next) => {
  console.error('[服务端异常]', req.method, req.originalUrl, zxy_err.message);
  res.status(500).json({ code: 500, msg: '服务器内部错误：' + zxy_err.message, data: null });
});

zxy_app.listen(zxy_port, () => {
  console.log(`服务已启动：http://localhost:${zxy_port}`);
});
