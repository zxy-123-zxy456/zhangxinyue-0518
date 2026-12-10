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

---

## 2026-12-04 新增：移动端页面配套接口

### 24. 发送短信验证码

- 接口路径 | 方法：`/api/auth/code` | `POST`
- 请求参数示例：`{ "zxy_phone": "13800000002" }`
- 响应示例：
```json
{ "code": 0, "msg": "验证码已发送（演示环境固定 123456）", "data": { "zxy_phone": "13800000002", "zxy_code": "123456", "zxy_expire": 60 } }
```
- 修改时间：2026-12-04

### 25. 短信验证码登录

- 接口路径 | 方法：`/api/auth/sms-login` | `POST`
- 请求参数示例：`{ "zxy_phone": "13800000002", "zxy_code": "123456" }`
- 响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "zxy_token": "eyJhbGciOi...", "zxy_user": { "zxy_id": 2, "zxy_username": "zhangxinyue", "zxy_nickname": "张欣悦", "zxy_role": "user" } } }
```
- 修改时间：2026-12-04

> 说明：`/api/auth/login` 已扩展支持手机号密码登录，请求体传 `{ "zxy_phone": "13800000002", "zxy_password": "123456" }` 即可；`/api/auth/register` 支持 `{ zxy_username(手机号), zxy_phone, zxy_code, zxy_nickname, zxy_password }`，密码经 bcrypt 加密入库。

### 26. 消息列表

- 接口路径 | 方法：`/api/messages` | `GET`
- 请求参数示例：无
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_unread": 13, "zxy_list": [ { "zxy_id": 1, "zxy_title": "交易物流", "zxy_desc": "暂无包裹动态更新", "zxy_icon": "交", "zxy_color": "orange", "zxy_time": "", "zxy_section": "top", "zxy_unread": 0 } ] } }
```
- 修改时间：2026-12-04

### 27. 清除未读消息

- 接口路径 | 方法：`/api/messages/read` | `POST`
- 请求参数示例：无
- 响应示例：
```json
{ "code": 0, "msg": "已清除未读", "data": { "zxy_unread": 0 } }
```
- 修改时间：2026-12-04

### 28. AI 购物助手对话（大模型）

- 接口路径 | 方法：`/api/ai/chat` | `POST`
- 请求参数示例：`{ "zxy_message": "推荐一件秋冬穿的毛衣" }`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_reply": "根据你的需求，淘淘挑了几件高销量好物：……", "zxy_source": "local", "zxy_products": [ { "zxy_id": 3, "zxy_name": "韩系慵懒风麻花毛衣", "zxy_price": "71.90" } ] } }
```
- 修改时间：2026-12-04

> 说明：在 `backend/.env` 配置 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL` 后，接口会真实调用 OpenAI 兼容的大模型接口（默认 DeepSeek），
> 返回 `zxy_source = "llm"`；未配置密钥时自动降级为本地商品库智能推荐，返回 `zxy_source = "local"`。

### 28-1. AI 购物助手对话（匹配策略优化）

- 接口路径 | 方法：`/api/ai/chat` | `POST`（接口不变，仅优化本地兜底的商品匹配逻辑）
- 匹配顺序：整句关键词匹配 → 语义别名匹配（如「毛衣/卫衣/外套」→ 服饰鞋包分类）→ 分词关键词匹配 → 热销商品兜底
- 请求示例：`{ "zxy_message": "推荐一件秋冬穿的毛衣" }`
- 响应示例：
```json
{ "code": 0, "msg": "操作成功", "data": { "zxy_reply": "暂时没有完全一致的款式，这几件同类好物也很合适：\n1. 纯棉宽松圆领短袖T恤，券后 ¥89.0，已售 2402+……", "zxy_products": [ { "zxy_id": 3, "zxy_name": "纯棉宽松圆领短袖T恤", "zxy_price": "89.00" } ], "zxy_source": "local" } }
```
- 修改时间：2026-12-04

---

## 后台分类管理（2026-12-09 新增，均需登录且管理员）

### 分类列表
- 接口路径：/api/admin/categories
- HTTP 方法：GET
- 请求参数：`?zxy_keyword=手机&zxy_page=1&zxy_pageSize=8`（均可选）
- 响应示例：
```json
{ "code": 0, "msg": "success", "data": { "zxy_total": 8, "zxy_page": 1, "zxy_pageSize": 8, "zxy_list": [ { "zxy_id": 1, "zxy_name": "手机数码", "zxy_icon": "zxy_icon-shouji", "zxy_sort": 1, "zxy_product_count": 10 } ] } }
```
- 修改时间：2026-12-09

### 新增分类
- 接口路径：/api/admin/categories
- HTTP 方法：POST
- 请求参数：`{ "zxy_name": "测试分类", "zxy_icon": "zxy_icon-shouji", "zxy_sort": 50 }`
- 响应示例：`{ "code": 0, "msg": "分类已新增", "data": { "zxy_id": 9 } }`
- 修改时间：2026-12-09

### 编辑分类
- 接口路径：/api/admin/categories/:zxy_id
- HTTP 方法：PUT
- 请求参数：`{ "zxy_name": "测试分类改", "zxy_icon": "zxy_icon-tushu", "zxy_sort": 51 }`
- 响应示例：`{ "code": 0, "msg": "分类已更新", "data": null }`
- 修改时间：2026-12-09

### 删除分类
- 接口路径：/api/admin/categories/:zxy_id
- HTTP 方法：DELETE
- 请求参数：无
- 响应示例：成功 `{ "code": 0, "msg": "分类已删除", "data": null }`；分类下有商品时 `{ "code": 1, "msg": "该分类下还有 10 件商品，请先调整商品分类", "data": null }`
- 修改时间：2026-12-09

### 新增用户
- 接口路径：/api/admin/users
- HTTP 方法：POST
- 请求参数：`{ "zxy_username": "testuser01", "zxy_password": "123456", "zxy_nickname": "测试用户", "zxy_phone": "13900000001", "zxy_role": "user", "zxy_status": 1 }`
- 响应示例：`{ "code": 0, "msg": "用户已新增", "data": { "zxy_id": 9 } }`
- 修改时间：2026-12-09

### 编辑用户
- 接口路径：/api/admin/users/:zxy_id
- HTTP 方法：PUT
- 请求参数：`{ "zxy_nickname": "李四四", "zxy_phone": "13800000003", "zxy_password": "abc123456", "zxy_role": "user", "zxy_status": 1 }`（昵称/手机号/密码可只传其一；密码留空表示不修改；当前登录管理员不可被禁用或降级）
- 响应示例：`{ "code": 0, "msg": "用户已更新", "data": null }`
- 修改时间：2026-12-09
