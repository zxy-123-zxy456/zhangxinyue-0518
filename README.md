<!--
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
-->

# 淘宝 App 的模仿与制作

《高级网页设计 I》三级项目 · 移动端全栈实现（原生 HTML / CSS / JavaScript + Node.js Express + MySQL）

## 项目简介

以淘宝移动端为原型，复刻首页、列表、详情、登录、注册、个人中心、购物车、消息、视频、搜索结果共 10 个前台页面，并提供后台管理（商品 / 分类 / 用户 / 订单）与 AI 购物助手。全站不依赖任何第三方库与 CDN，图标字体、图片、视频全部本地化。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 / CSS3 / JavaScript（ES5+，无框架、无 CDN） |
| 后端 | Node.js + Express，RESTful + MVC，端口 8518 |
| 数据库 | MySQL（mysql2 连接池） |
| 鉴权 | JWT + bcrypt 密码加密 + 短信验证码登录 |
| AI | DeepSeek-V4.1-Flash（`POST /api/ai/chat`，驱动消息页 AI 购物助手） |
| 可视化 | 原生 Canvas 手绘仪表盘图表 |

## 目录结构

```
网页代码/
├── index.html               首页（固定在根目录）
├── AGENTS.md                开发约定
├── zxy_prompt.md            AI 提示词记录
├── backend/
│   ├── server.js            入口（端口 8518）
│   ├── routes/              zxy_*_route.js
│   ├── controllers/         zxy_*_controller.js
│   ├── models/              数据访问层
│   ├── middlewares/         鉴权 / 管理员校验
│   ├── scripts/             数据库初始化脚本
│   ├── zxy_interface.md     接口文档
│   ├── zxy_database.md      数据库文档（建表 + 测试数据 SQL）
│   └── .env                 数据库凭据（不纳入版本库）
└── frontend/
    ├── css/  js/  fonts/  images/  videos/
    └── list.html / detail.html / login.html / register.html
        profile.html / cart.html / messages.html / video.html
        search.html / admin.html
```

## 本地运行

1. 安装依赖（先切国内镜像）

```bash
npm config set registry https://registry.npmmirror.com
cd backend
npm i
```

2. 在 `backend/.env` 中配置数据库连接

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=zxy_course_db
JWT_SECRET=自定义密钥
LLM_API_KEY=大模型接口密钥
LLM_BASE_URL=大模型接口地址
LLM_MODEL=模型名称
```

3. 初始化数据库（建表 + 测试数据）

```bash
node scripts/zxy_init_db.js
```

4. 启动服务

```bash
npm start
```

5. 访问

- 首页：http://localhost:8518/
- 后台管理：http://localhost:8518/frontend/admin.html
- 接口示例：http://localhost:8518/api/products?zxy_pageSize=6

## 功能清单

- 前台 10 页：首页、列表、详情、登录、注册、个人中心、购物车、消息、视频、搜索结果
- 后台管理 4 类实体：商品、分类、用户、订单，均支持增删改查、搜索、分页；未登录访问管理接口返回 401，非管理员返回 403
- 数据库 6 张表：`zxy_category`、`zxy_product`、`zxy_user`、`zxy_order`、`zxy_order_item`、`zxy_message`（每表 ≥ 8 条测试数据）
- 后端 33 个 RESTful 接口，统一响应格式 `{ code, msg, data }`，`code = 0` 表示成功
- JavaScript 交互 11 项：轮播图、Tab 选项卡、搜索过滤、滚动监听、localStorage、表单校验、短视频上下滑动、购物车勾选与数量、AI 对话、验证码倒计时、后台搜索分页
- 动画 4 处：transition 卡片悬停、animation 指示点呼吸 / 正在输入脉冲、canvas 粒子背景

## 文档

- 接口文档：[backend/zxy_interface.md](backend/zxy_interface.md)
- 数据库文档：[backend/zxy_database.md](backend/zxy_database.md)
- 提示词记录：[zxy_prompt.md](zxy_prompt.md)
- 开发约定：[AGENTS.md](AGENTS.md)

## 仓库

- Gitee：https://gitee.com/neusoft_wangyao_jsj/zhang-xinyue
- GitHub：https://github.com/zxy-123-zxy456/zhangxinyue-0518

> 仅用于课程学习与演示，商品图片为本地示意图，未接入真实交易与支付。
