/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由 /api/admin（需管理员）
 */
const express = require('express');
const zxy_admin = require('../controllers/zxy_admin_controller');
const zxy_product = require('../controllers/zxy_product_controller');
const zxy_category = require('../controllers/zxy_category_controller');
const { zxy_auth, zxy_adminOnly } = require('../middlewares/zxy_auth');

const zxy_router = express.Router();

zxy_router.use(zxy_auth, zxy_adminOnly);

zxy_router.get('/stats', zxy_admin.zxy_stats);

zxy_router.get('/products', zxy_product.zxy_adminList);
zxy_router.post('/products', zxy_product.zxy_create);
zxy_router.put('/products/:zxy_id', zxy_product.zxy_update);
zxy_router.delete('/products/:zxy_id', zxy_product.zxy_remove);

zxy_router.get('/categories', zxy_category.zxy_adminCategories);
zxy_router.post('/categories', zxy_category.zxy_createCategory);
zxy_router.put('/categories/:zxy_id', zxy_category.zxy_updateCategory);
zxy_router.delete('/categories/:zxy_id', zxy_category.zxy_removeCategory);

zxy_router.get('/users', zxy_admin.zxy_users);
zxy_router.post('/users', zxy_admin.zxy_createUser);
zxy_router.put('/users/:zxy_id', zxy_admin.zxy_editUser);
zxy_router.delete('/users/:zxy_id', zxy_admin.zxy_removeUser);

zxy_router.get('/orders', zxy_admin.zxy_orders);
zxy_router.put('/orders/:zxy_id', zxy_admin.zxy_updateOrder);
zxy_router.delete('/orders/:zxy_id', zxy_admin.zxy_removeOrder);

module.exports = zxy_router;
