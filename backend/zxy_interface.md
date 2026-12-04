# 接口文档（zxy_interface.md）

> 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
>
> 通用约定：所有接口以 `/api` 为前缀，端口 `8518`；统一响应 `{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 成功。
> 需要登录的接口请在请求头携带 `Authorization: Bearer <token>`。
> 字段命名统一使用 `zxy_` 前缀。

---

## 2026-12-04 | 初始化全部接口

### 1. 用户注册

- 接口路径 | 方法：`/api/auth/register` | `POST`
- 请求参数（JSON 示例）：
```json
{ "zxy_username": "testuser", "zxy_password": "123456", "zxy_nickname": "测试用户", "zxy_phone": "13900000000" }
```
- 响应示例：
```json
{ "code": 0, "msg": "注册成功", "data": { "zxy_token": "eyJhbGci...", "zxy_user": { "zxy_id": 9, "zxy_username": "testuser", "zxy_nickname": "测试用户", "zxy_role": "user" } } }
```
- 修改时间：2026-12-04

### 2. 用户登录

- 接口路径 | 方法：`/api/auth/login` | `POST`
- 请求参数：
```json
{ "zxy_username": "admin", "zxy_password": "123456" }
```
- 响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "zxy_token": "eyJhbGci...", "zxy_user": { "zxy_id": 1, "zxy_username": "admin", "zxy_role": "admin" } } }
```
- 修改时间：2026-12-04

### 3. 获取当前登录用户

- 接口路径 | 方法：`/api/auth/me` | `GET`（需登录）
- 请求参数：无（Header 携带 token）
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_id": 1, "zxy_username": "admin", "zxy_nickname": "超级管理员", "zxy_phone": "13800000001", "zxy_role": "admin", "zxy_status": 1 } }
```
- 修改时间：2026-12-04

### 4. 修改个人资料

- 接口路径 | 方法：`/api/auth/profile` | `PUT`（需登录）
- 请求参数：
```json
{ "zxy_nickname": "新昵称", "zxy_phone": "13900000000", "zxy_avatar": "" }
```
- 响应示例：
```json
{ "code": 0, "msg": "资料已更新", "data": { "zxy_id": 2, "zxy_nickname": "新昵称" } }
```
- 修改时间：2026-12-04

### 5. 修改密码

- 接口路径 | 方法：`/api/auth/password` | `PUT`（需登录）
- 请求参数：
```json
{ "zxy_oldPassword": "123456", "zxy_newPassword": "654321" }
```
- 响应示例：
```json
{ "code": 0, "msg": "密码修改成功", "data": null }
```
- 修改时间：2026-12-04

### 6. 商品列表（分页 / 搜索 / 分类 / 排序）

- 接口路径 | 方法：`/api/products` | `GET`
- 请求参数（Query，均可选）：
```text
zxy_page=1&zxy_pageSize=8&zxy_keyword=手机&zxy_categoryId=1&zxy_sort=sales
```
排序值：`sales`（默认销量）/ `price_asc` / `price_desc` / `new`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_total": 12, "zxy_page": 1, "zxy_pageSize": 8, "zxy_list": [ { "zxy_id": 1, "zxy_name": "星海 X9 5G 智能手机 12+256G", "zxy_price": "2999.00", "zxy_image": "images/OIP-C.webp", "zxy_sales": 860 } ] } }
```
- 修改时间：2026-12-04

### 7. 商品详情（含同类推荐）

- 接口路径 | 方法：`/api/products/:zxy_id` | `GET`
- 请求参数示例：`/api/products/1`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_product": { "zxy_id": 1, "zxy_name": "星海 X9 5G 智能手机 12+256G", "zxy_category_name": "手机数码" }, "zxy_related": [ { "zxy_id": 9, "zxy_name": "智能降噪蓝牙耳机" } ] } }
```
- 修改时间：2026-12-04

### 8. 商品分类列表

- 接口路径 | 方法：`/api/categories` | `GET`
- 请求参数：无
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_list": [ { "zxy_id": 1, "zxy_name": "手机数码", "zxy_icon": "zxy_icon-shouji", "zxy_count": 2 } ] } }
```
- 修改时间：2026-12-04

### 9. 创建订单（事务扣库存）

- 接口路径 | 方法：`/api/orders` | `POST`（需登录）
- 请求参数：
```json
{
  "zxy_items": [ { "zxy_product_id": 1, "zxy_quantity": 1 } ],
  "zxy_receiver": "张欣悦",
  "zxy_phone": "13800000002",
  "zxy_address": "浙江省杭州市西湖区文一西路 100 号"
}
```
- 响应示例：
```json
{ "code": 0, "msg": "下单成功", "data": { "zxy_order_id": 10, "zxy_order_no": "ZXY202612041230001234", "zxy_total": 2999 } }
```
- 修改时间：2026-12-04

### 10. 我的订单（分页）

- 接口路径 | 方法：`/api/orders/mine` | `GET`（需登录）
- 请求参数 Query 示例：`zxy_page=1&zxy_pageSize=4`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_total": 2, "zxy_page": 1, "zxy_pageSize": 4, "zxy_list": [ { "zxy_id": 1, "zxy_order_no": "ZXY202612010001", "zxy_total": "2999.00", "zxy_status": "paid" } ] } }
```
- 修改时间：2026-12-04

### 11. 订单详情（含明细）

- 接口路径 | 方法：`/api/orders/:zxy_id` | `GET`（需登录，仅本人或管理员）
- 请求参数示例：`/api/orders/1`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_id": 1, "zxy_order_no": "ZXY202612010001", "zxy_total": "2999.00", "zxy_items": [ { "zxy_product_name": "星海 X9 5G 智能手机 12+256G", "zxy_quantity": 1, "zxy_subtotal": "2999.00" } ] } }
```
- 修改时间：2026-12-04

### 12. 取消订单

- 接口路径 | 方法：`/api/orders/:zxy_id/cancel` | `PUT`（需登录，仅待付款/待发货可取消）
- 请求参数：无
- 响应示例：
```json
{ "code": 0, "msg": "订单已取消", "data": null }
```
- 修改时间：2026-12-04

### 13. 后台仪表盘统计

- 接口路径 | 方法：`/api/admin/stats` | `GET`（需管理员）
- 请求参数：无
- 响应示例：
```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "zxy_overview": { "zxy_userCount": 8, "zxy_productCount": 12, "zxy_orderCount": 9, "zxy_totalAmount": 10890 },
    "zxy_salesByCategory": [ { "zxy_label": "手机数码", "zxy_value": 3498 } ],
    "zxy_monthlyOrders": [ { "zxy_label": "2026-12", "zxy_count": 8, "zxy_amount": 10890 } ],
    "zxy_orderStatus": [ { "zxy_label": "pending", "zxy_value": 2 } ],
    "zxy_topProducts": [ { "zxy_id": 6, "zxy_name": "新疆阿克苏冰糖心苹果 5斤装", "zxy_sales": 5600 } ]
  }
}
```
- 修改时间：2026-12-04

### 14. 后台商品列表（含下架商品）

- 接口路径 | 方法：`/api/admin/products` | `GET`（需管理员）
- 请求参数 Query 示例：`zxy_keyword=&zxy_categoryId=&zxy_status=&zxy_page=1&zxy_pageSize=8`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_total": 12, "zxy_page": 1, "zxy_pageSize": 8, "zxy_list": [ { "zxy_id": 1, "zxy_name": "星海 X9 5G 智能手机 12+256G", "zxy_status": 1 } ] } }
```
- 修改时间：2026-12-04

### 15. 后台新增商品

- 接口路径 | 方法：`/api/admin/products` | `POST`（需管理员）
- 请求参数：
```json
{ "zxy_name": "新品名称", "zxy_price": 99.9, "zxy_origin_price": 129.9, "zxy_stock": 100, "zxy_category_id": 1, "zxy_image": "images/OIP-C.webp", "zxy_desc": "商品描述", "zxy_status": 1 }
```
- 响应示例：
```json
{ "code": 0, "msg": "商品创建成功", "data": { "zxy_id": 13 } }
```
- 修改时间：2026-12-04

### 16. 后台修改商品

- 接口路径 | 方法：`/api/admin/products/:zxy_id` | `PUT`（需管理员）
- 请求参数：同新增商品
- 响应示例：
```json
{ "code": 0, "msg": "商品更新成功", "data": null }
```
- 修改时间：2026-12-04

### 17. 后台删除商品

- 接口路径 | 方法：`/api/admin/products/:zxy_id` | `DELETE`（需管理员）
- 请求参数示例：`/api/admin/products/13`
- 响应示例：
```json
{ "code": 0, "msg": "商品已删除", "data": null }
```
- 修改时间：2026-12-04

### 18. 后台用户列表（分页 / 搜索）

- 接口路径 | 方法：`/api/admin/users` | `GET`（需管理员）
- 请求参数 Query 示例：`zxy_keyword=张&zxy_page=1&zxy_pageSize=8`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_total": 8, "zxy_page": 1, "zxy_pageSize": 8, "zxy_list": [ { "zxy_id": 2, "zxy_username": "zhangxinyue", "zxy_nickname": "张欣悦", "zxy_role": "user", "zxy_status": 1 } ] } }
```
- 修改时间：2026-12-04

### 19. 后台修改用户（启用/禁用、角色）

- 接口路径 | 方法：`/api/admin/users/:zxy_id` | `PUT`（需管理员）
- 请求参数：
```json
{ "zxy_status": 1, "zxy_role": "user" }
```
- 响应示例：
```json
{ "code": 0, "msg": "用户已更新", "data": null }
```
- 修改时间：2026-12-04

### 20. 后台删除用户

- 接口路径 | 方法：`/api/admin/users/:zxy_id` | `DELETE`（需管理员）
- 请求参数示例：`/api/admin/users/8`
- 响应示例：
```json
{ "code": 0, "msg": "用户已删除", "data": null }
```
- 修改时间：2026-12-04

### 21. 后台订单列表（分页 / 搜索 / 状态筛选）

- 接口路径 | 方法：`/api/admin/orders` | `GET`（需管理员）
- 请求参数 Query 示例：`zxy_keyword=&zxy_status=pending&zxy_page=1&zxy_pageSize=8`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_total": 9, "zxy_page": 1, "zxy_pageSize": 8, "zxy_list": [ { "zxy_id": 1, "zxy_order_no": "ZXY202612010001", "zxy_username": "zhangxinyue", "zxy_total": "2999.00", "zxy_status": "paid" } ] } }
```
- 修改时间：2026-12-04

### 22. 后台修改订单状态

- 接口路径 | 方法：`/api/admin/orders/:zxy_id` | `PUT`（需管理员）
- 请求参数：
```json
{ "zxy_status": "shipped" }
```
合法值：`pending` / `paid` / `shipped` / `done` / `cancel`
- 响应示例：
```json
{ "code": 0, "msg": "订单状态已更新", "data": null }
```
- 修改时间：2026-12-04

### 23. 后台删除订单

- 接口路径 | 方法：`/api/admin/orders/:zxy_id` | `DELETE`（需管理员）
- 请求参数示例：`/api/admin/orders/9`
- 响应示例：
```json
{ "code": 0, "msg": "订单已删除", "data": null }
```
- 修改时间：2026-12-04
