# 数据库设计文档（zxy_database.md）

> 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
>
> 说明：本文件按执行顺序记录全部建库、建表与测试数据 SQL，仅凭本文件即可在新机器上完整重建数据库。

## 实体与关联关系

| 实体 | 表名 | 主键 | 关联关系 |
| --- | --- | --- | --- |
| 分类 | zxy_category | zxy_id | 1 个分类对应 N 个商品（zxy_product.zxy_category_id） |
| 用户 | zxy_user | zxy_id | 1 个用户对应 N 个订单（zxy_order.zxy_user_id） |
| 商品 | zxy_product | zxy_id | 归属 1 个分类；被 N 条订单明细引用（zxy_order_item.zxy_product_id） |
| 订单 | zxy_order | zxy_id | 归属 1 个用户；包含 N 条订单明细（zxy_order_item.zxy_order_id） |
| 订单明细 | zxy_order_item | zxy_id | 关联 1 个订单与 1 个商品，保存下单时价格快照 |
| 消息 | zxy_message | zxy_id | 独立实体，按 zxy_section 分组展示，zxy_unread 汇总未读数 |

---

## 2026-12-04 | 初始化数据库与五张业务表

### 1. 建库

```sql
CREATE DATABASE IF NOT EXISTS `zxy_course_db` DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_general_ci;
USE `zxy_course_db`;
```

### 2. 建表（按依赖顺序）

```sql
CREATE TABLE IF NOT EXISTS zxy_category (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  zxy_icon VARCHAR(50) DEFAULT '' COMMENT '图标类名',
  zxy_sort INT DEFAULT 0 COMMENT '排序',
  zxy_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

CREATE TABLE IF NOT EXISTS zxy_user (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  zxy_password VARCHAR(100) NOT NULL COMMENT '密码哈希',
  zxy_nickname VARCHAR(50) DEFAULT '' COMMENT '昵称',
  zxy_phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  zxy_avatar VARCHAR(200) DEFAULT '' COMMENT '头像',
  zxy_role VARCHAR(20) DEFAULT 'user' COMMENT '角色 user/admin',
  zxy_status TINYINT DEFAULT 1 COMMENT '状态 1正常 0禁用',
  zxy_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE IF NOT EXISTS zxy_product (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_name VARCHAR(100) NOT NULL COMMENT '商品名称',
  zxy_price DECIMAL(10,2) NOT NULL COMMENT '现价',
  zxy_origin_price DECIMAL(10,2) DEFAULT 0 COMMENT '原价',
  zxy_stock INT DEFAULT 0 COMMENT '库存',
  zxy_sales INT DEFAULT 0 COMMENT '销量',
  zxy_category_id INT NOT NULL COMMENT '分类ID',
  zxy_image VARCHAR(200) DEFAULT '' COMMENT '图片',
  zxy_desc VARCHAR(500) DEFAULT '' COMMENT '描述',
  zxy_status TINYINT DEFAULT 1 COMMENT '状态 1上架 0下架',
  zxy_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY zxy_idx_category (zxy_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

CREATE TABLE IF NOT EXISTS zxy_order (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_order_no VARCHAR(40) NOT NULL UNIQUE COMMENT '订单号',
  zxy_user_id INT NOT NULL COMMENT '下单用户',
  zxy_total DECIMAL(10,2) NOT NULL COMMENT '订单总额',
  zxy_status VARCHAR(20) DEFAULT 'pending' COMMENT 'pending/paid/shipped/done/cancel',
  zxy_receiver VARCHAR(50) DEFAULT '' COMMENT '收货人',
  zxy_phone VARCHAR(20) DEFAULT '' COMMENT '联系电话',
  zxy_address VARCHAR(200) DEFAULT '' COMMENT '收货地址',
  zxy_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY zxy_idx_user (zxy_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

CREATE TABLE IF NOT EXISTS zxy_order_item (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_order_id INT NOT NULL COMMENT '订单ID',
  zxy_product_id INT NOT NULL COMMENT '商品ID',
  zxy_product_name VARCHAR(100) NOT NULL COMMENT '商品名称快照',
  zxy_price DECIMAL(10,2) NOT NULL COMMENT '成交单价',
  zxy_quantity INT NOT NULL COMMENT '数量',
  zxy_subtotal DECIMAL(10,2) NOT NULL COMMENT '小计',
  KEY zxy_idx_order (zxy_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';
```

### 3. 测试数据

```sql
-- 分类（8 条）
INSERT INTO zxy_category (zxy_id, zxy_name, zxy_icon, zxy_sort) VALUES
(1, '手机数码', 'zxy_icon-shouji', 1),
(2, '电脑办公', 'zxy_icon-tushu', 2),
(3, '服饰鞋包', 'zxy_icon-kabao', 3),
(4, '图书文娱', 'zxy_icon-tushu', 4),
(5, '美妆个护', 'zxy_icon-aixin', 5),
(6, '食品生鲜', 'zxy_icon-dianzan', 6),
(7, '家居家装', 'zxy_icon-shouye', 7),
(8, '运动户外', 'zxy_icon-dianyingpiao', 8);

-- 用户（8 条，密码均为 123456 的 bcrypt 哈希）
INSERT INTO zxy_user (zxy_id, zxy_username, zxy_password, zxy_nickname, zxy_phone, zxy_role, zxy_status) VALUES
(1, 'admin', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '超级管理员', '13800000001', 'admin', 1),
(2, 'zhangxinyue', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '张欣悦', '13800000002', 'user', 1),
(3, 'lisi', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '李四', '13800000003', 'user', 1),
(4, 'wangwu', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '王五', '13800000004', 'user', 1),
(5, 'zhaoliu', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '赵六', '13800000005', 'user', 1),
(6, 'sunqi', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '孙七', '13800000006', 'user', 1),
(7, 'zhouba', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '周八', '13800000007', 'user', 1),
(8, 'wujiu', '$2b$10$VPgHiV7FELw0Na4OLnk6EOCKBvyDPL8hggi288gmgsS7n3EAsUW2i', '吴九', '13800000008', 'user', 1);

-- 商品（12 条）
INSERT INTO zxy_product (zxy_id, zxy_name, zxy_price, zxy_origin_price, zxy_stock, zxy_sales, zxy_category_id, zxy_image, zxy_desc, zxy_status) VALUES
(1, '星海 X9 5G 智能手机 12+256G', 2999.00, 3599.00, 120, 860, 1, 'images/OIP-C.webp', '6.7英寸高刷屏，骁龙旗舰芯片，5000mAh 长续航。', 1),
(2, '云翼 Pro 14 轻薄笔记本', 5299.00, 6299.00, 60, 320, 2, 'images/OIP-C.webp', '14英寸 2.8K 屏，16G 内存 + 1T 固态，商务办公首选。', 1),
(3, '纯棉宽松圆领短袖T恤', 89.00, 159.00, 500, 2400, 3, 'images/OIP-C.webp', '新疆长绒棉，透气亲肤，多色可选。', 1),
(4, '《JavaScript 高级程序设计》第4版', 79.00, 129.00, 300, 1500, 4, 'images/OIP-C.webp', '前端开发经典红宝书，全面覆盖 ES6+ 新特性。', 1),
(5, '温和氨基酸洁面乳 120g', 69.00, 99.00, 800, 3200, 5, 'images/OIP-C.webp', '弱酸性配方，敏感肌可用，深层清洁不紧绷。', 1),
(6, '新疆阿克苏冰糖心苹果 5斤装', 39.90, 59.90, 1000, 5600, 6, 'images/OIP-C.webp', '当季现摘，脆甜多汁，坏果包赔。', 1),
(7, '北欧简约实木餐桌 1.4m', 1299.00, 1899.00, 40, 210, 7, 'images/OIP-C.webp', '橡胶木材质，环保水性漆，可坐 4-6 人。', 1),
(8, '专业减震跑步鞋 男女同款', 399.00, 599.00, 260, 980, 8, 'images/OIP-C.webp', '回弹中底，透气网面，适合日常慢跑训练。', 1),
(9, '智能降噪蓝牙耳机', 499.00, 799.00, 180, 760, 1, 'images/OIP-C.webp', '主动降噪，单次续航 8 小时，支持无线充电。', 1),
(10, '机械键盘 87 键 青轴', 259.00, 399.00, 150, 640, 2, 'images/OIP-C.webp', 'RGB 背光，热插拔轴体，游戏办公两相宜。', 1),
(11, '轻便防泼水双肩背包', 159.00, 259.00, 400, 1300, 3, 'images/OIP-C.webp', '15.6 英寸电脑仓，USB 外接充电口。', 1),
(12, '手持便携榨汁杯 350ml', 129.00, 199.00, 350, 880, 7, 'images/OIP-C.webp', '一键榨汁，Type-C 充电，随身携带。', 1);

-- 订单（9 条）
INSERT INTO zxy_order (zxy_id, zxy_order_no, zxy_user_id, zxy_total, zxy_status, zxy_receiver, zxy_phone, zxy_address, zxy_created_at) VALUES
(1, 'ZXY202612010001', 2, 2999.00, 'paid', '张欣悦', '13800000002', '浙江省杭州市西湖区文一西路 100 号', '2026-12-01 10:12:00'),
(2, 'ZXY202612010002', 2, 168.00, 'shipped', '张欣悦', '13800000002', '浙江省杭州市西湖区文一西路 100 号', '2026-12-01 15:30:00'),
(3, 'ZXY202612020001', 3, 5299.00, 'done', '李四', '13800000003', '北京市海淀区中关村大街 1 号', '2026-12-02 09:05:00'),
(4, 'ZXY202612020002', 4, 158.00, 'pending', '王五', '13800000004', '上海市浦东新区世纪大道 200 号', '2026-12-02 11:45:00'),
(5, 'ZXY202612030001', 5, 69.00, 'paid', '赵六', '13800000005', '广东省深圳市南山区科技园 8 号', '2026-12-03 08:20:00'),
(6, 'ZXY202612030002', 6, 39.90, 'cancel', '孙七', '13800000006', '江苏省南京市玄武区中山路 30 号', '2026-12-03 13:10:00'),
(7, 'ZXY202612030003', 7, 1299.00, 'shipped', '周八', '13800000007', '四川省成都市武侯区天府大道 66 号', '2026-12-03 17:55:00'),
(8, 'ZXY202612040001', 8, 399.00, 'done', '吴九', '13800000008', '湖北省武汉市洪山区珞喻路 129 号', '2026-12-04 09:40:00'),
(9, 'ZXY202612040002', 3, 499.00, 'pending', '李四', '13800000003', '北京市海淀区中关村大街 1 号', '2026-12-04 10:25:00');

-- 订单明细（11 条）
INSERT INTO zxy_order_item (zxy_order_id, zxy_product_id, zxy_product_name, zxy_price, zxy_quantity, zxy_subtotal) VALUES
(1, 1, '星海 X9 5G 智能手机 12+256G', 2999.00, 1, 2999.00),
(2, 3, '纯棉宽松圆领短袖T恤', 89.00, 1, 89.00),
(2, 4, '《JavaScript 高级程序设计》第4版', 79.00, 1, 79.00),
(3, 2, '云翼 Pro 14 轻薄笔记本', 5299.00, 1, 5299.00),
(4, 3, '纯棉宽松圆领短袖T恤', 89.00, 1, 89.00),
(4, 5, '温和氨基酸洁面乳 120g', 69.00, 1, 69.00),
(5, 5, '温和氨基酸洁面乳 120g', 69.00, 1, 69.00),
(6, 6, '新疆阿克苏冰糖心苹果 5斤装', 39.90, 1, 39.90),
(7, 7, '北欧简约实木餐桌 1.4m', 1299.00, 1, 1299.00),
(8, 8, '专业减震跑步鞋 男女同款', 399.00, 1, 399.00),
(9, 9, '智能降噪蓝牙耳机', 499.00, 1, 499.00);
```

> 提示：上方用户密码哈希为 `bcrypt.hashSync('123456', 10)` 的实际输出，可直接执行登录；
> 如需重新生成，可运行 `node scripts/zxy_init_db.js` 重建整库。

---

## 2026-12-04 新增：消息表 zxy_message（消息页数据来源）

```sql
CREATE TABLE IF NOT EXISTS zxy_message (
  zxy_id INT PRIMARY KEY AUTO_INCREMENT,
  zxy_title VARCHAR(50) NOT NULL COMMENT '消息标题',
  zxy_desc VARCHAR(200) DEFAULT '' COMMENT '消息摘要',
  zxy_icon VARCHAR(10) DEFAULT '' COMMENT '图标文字',
  zxy_color VARCHAR(20) DEFAULT '' COMMENT '图标配色',
  zxy_time VARCHAR(30) DEFAULT '' COMMENT '消息时间',
  zxy_section VARCHAR(20) DEFAULT 'recent' COMMENT '分组 top/recent/older',
  zxy_unread INT DEFAULT 0 COMMENT '未读数',
  zxy_sort INT DEFAULT 0 COMMENT '排序',
  zxy_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

INSERT INTO zxy_message (zxy_id, zxy_title, zxy_desc, zxy_icon, zxy_color, zxy_time, zxy_section, zxy_unread, zxy_sort) VALUES
(1, '交易物流', '暂无包裹动态更新', '交', 'orange', '', 'top', 0, 1),
(2, '售后保障', '您购买的宝贝即将确认收货', '售', 'blue', '星期一', 'top', 0, 2),
(3, 'AI购物助手', '更建议【香芋紫】卡槽+防滑托 60cm，床上追…', 'AI', 'gradient', '26/10/07', 'recent', 0, 3),
(4, '服务提醒', '您有新的包裹送到菜鸟驿站，请及时取件～', '提', 'yellow', '10:36', 'recent', 7, 4),
(5, '淘宝闪购消息通知', '骑士苗志刚：您的订单 5 分钟后送达楼下闪购…', '闪', 'red', '昨天', 'recent', 6, 5),
(6, '赞评通知', '评价返 1 元超市卡，先到先得！', '赞', 'gold', '26/11/22', 'recent', 0, 6),
(7, '珍德好食品企业店', '请确认收货地址', '珍', 'red', '26/11/21', 'recent', 0, 7),
(8, '盐津铺子官方旗舰店', '商品使用说明', '盐', 'red', '26/11/15', 'older', 0, 8),
(9, '芽芽', '今天是 TA 的生日，快来送上祝福', '芽', 'pink', '26/11/12', 'older', 0, 9),
(10, '你近期关注的店铺', '上新提醒：店铺 12 款新品已上架', '店', 'orange', '26/11/07', 'older', 0, 10);
```

> 说明：该表共 10 条测试数据（满足不少于 8 条的要求），消息页的未读角标由 `zxy_unread` 汇总得出。

---

## 2026-12-08 新增：首页瀑布流 4 件商品（保证首页卡片与详情页一致）

```sql
INSERT INTO zxy_product (zxy_id, zxy_name, zxy_price, zxy_origin_price, zxy_stock, zxy_sales, zxy_category_id, zxy_image, zxy_desc, zxy_status) VALUES
(13, '二次元卡通风格水杯仿2D胸', 32.90, 59.90, 500, 2000, 7, 'images/OIP-C.webp', '二次元卡通印花，仿 2D 胸像造型水杯，随杯赠送防烫杯套。', 1),
(14, '慵懒风甜美粉色V领麻花针', 53.90, 99.00, 300, 50, 3, 'images/OIP-C.webp', '慵懒奶油风粉色 V 领麻花针织衫，软糯亲肤，本月热度持续上涨。', 1),
(15, 'MINI WASHING MACHINE SET', 89.00, 159.00, 260, 300, 7, 'images/OIP-C.webp', '迷你洗衣机套装，丰富配件自由搭配，宿舍租房都能用。', 1),
(16, '宿舍上铺床边收纳挂架免打孔', 19.90, 39.90, 600, 1000, 7, 'images/OIP-C.webp', '免打孔床边收纳挂架，上铺下铺通用，承重稳固不伤床架。', 1);
```

---

## 2026-12-08 商品图片与商品内容一一对应

> 全部商品改用与内容匹配的本地实拍图 `frontend/images/zxy_p1.jpg ~ zxy_p16.jpg`，替换原统一的占位图。

```sql
UPDATE zxy_product SET zxy_image = 'images/zxy_p1.jpg'  WHERE zxy_id = 1;
UPDATE zxy_product SET zxy_image = 'images/zxy_p2.jpg'  WHERE zxy_id = 2;
UPDATE zxy_product SET zxy_image = 'images/zxy_p3.jpg'  WHERE zxy_id = 3;
UPDATE zxy_product SET zxy_image = 'images/zxy_p4.jpg'  WHERE zxy_id = 4;
UPDATE zxy_product SET zxy_image = 'images/zxy_p5.jpg'  WHERE zxy_id = 5;
UPDATE zxy_product SET zxy_image = 'images/zxy_p6.jpg'  WHERE zxy_id = 6;
UPDATE zxy_product SET zxy_image = 'images/zxy_p7.jpg'  WHERE zxy_id = 7;
UPDATE zxy_product SET zxy_image = 'images/zxy_p8.jpg'  WHERE zxy_id = 8;
UPDATE zxy_product SET zxy_image = 'images/zxy_p9.jpg'  WHERE zxy_id = 9;
UPDATE zxy_product SET zxy_image = 'images/zxy_p10.jpg' WHERE zxy_id = 10;
UPDATE zxy_product SET zxy_image = 'images/zxy_p11.jpg' WHERE zxy_id = 11;
UPDATE zxy_product SET zxy_image = 'images/zxy_p12.jpg' WHERE zxy_id = 12;
UPDATE zxy_product SET zxy_image = 'images/zxy_p13.jpg' WHERE zxy_id = 13;
UPDATE zxy_product SET zxy_image = 'images/zxy_p14.jpg' WHERE zxy_id = 14;
UPDATE zxy_product SET zxy_image = 'images/zxy_p15.jpg' WHERE zxy_id = 15;
UPDATE zxy_product SET zxy_image = 'images/zxy_p16.jpg' WHERE zxy_id = 16;
```

---

## 2026-12-08 首页商品扩充（新增 8 件：17~24）

```sql
INSERT INTO zxy_product (zxy_id, zxy_name, zxy_price, zxy_origin_price, zxy_stock, zxy_sales, zxy_category_id, zxy_image, zxy_desc, zxy_status) VALUES
(17, '无线磁吸充电宝 10000mAh', 129.00, 199.00, 400, 900, 1, 'images/zxy_p17.jpg', '磁吸无线快充，10000mAh 大容量，轻薄便携可上飞机。', 1),
(18, '情侣陶瓷马克杯 带盖勺', 39.90, 69.90, 350, 1600, 7, 'images/zxy_p18.jpg', '一对情侣马克杯，配木盖与陶瓷勺，送人自用都合适。', 1),
(19, '加绒加厚连帽卫衣 男女同款', 129.00, 199.00, 280, 2100, 3, 'images/zxy_p19.jpg', '加绒加厚面料，宽松落肩版型，秋冬保暖百搭。', 1),
(20, '白茶香薰蜡烛礼盒', 69.00, 99.00, 200, 700, 7, 'images/zxy_p20.jpg', '白茶香调，天然植物蜡，礼盒装含干花装饰。', 1),
(21, '智能运动手表 心率监测', 299.00, 499.00, 150, 480, 1, 'images/zxy_p21.jpg', '全天候心率与血氧监测，支持多种运动模式与消息提醒。', 1),
(22, '折叠收纳箱 布艺 3个装', 45.90, 79.90, 500, 1900, 7, 'images/zxy_p22.jpg', '可折叠布艺收纳箱，带盖防尘，衣柜床底都能放。', 1),
(23, '家用空气炸锅 4.5L', 239.00, 359.00, 180, 760, 7, 'images/zxy_p23.jpg', '4.5L 大容量，触控面板，少油健康炸物一锅搞定。', 1),
(24, '厚底增高老爹鞋 女款', 159.00, 259.00, 260, 1100, 3, 'images/zxy_p24.jpg', '厚底增高显腿长，软弹鞋底，复古百搭老爹鞋。', 1);
```

---

## 2026-12-09 新增：蓝牙耳机搜索结果商品（25~30）

```sql
INSERT INTO zxy_product (zxy_id, zxy_name, zxy_price, zxy_origin_price, zxy_stock, zxy_sales, zxy_category_id, zxy_image, zxy_desc, zxy_status) VALUES
(25, '联想投资异能者蓝牙耳机 半入耳式新款', 49.00, 99.00, 500, 2000, 1, 'images/zxy_p25.jpg', '蓝牙4.0芯片，高清语音通话，澎湃沉浸式音质，支持专属APP调音。', 1),
(26, '全新Air8降噪版蓝牙耳机 ANC主动降噪', 46.62, 99.00, 400, 50000, 1, 'images/zxy_p26.jpg', 'ANC主动降噪，入耳式高保真立体声，全功能还原，顺丰包邮。', 1),
(27, '千元降噪Air4代 蓝牙耳机 入耳式', 45.33, 129.00, 300, 100000, 1, 'images/zxy_p27.jpg', '千元音质降噪，125dB 深度降噪，2026 新款全功能。', 1),
(28, '蓝牙耳机小米2025新款真无线入耳式游戏', 20.97, 59.00, 800, 300000, 1, 'images/zxy_p28.jpg', '低延迟游戏模式，超清通话，超长续航，舒适半入耳。', 1),
(29, '联想蓝牙耳机 ANC智能消噪 全景环绕', 43.91, 99.00, 450, 100000, 1, 'images/zxy_p29.jpg', '智能消噪，全景环绕声，舒适佩戴，超长续航。', 1),
(30, 'ThinkPlus W302t 顶配入耳式蓝牙耳机', 53.50, 129.00, 350, 50000, 1, 'images/zxy_p30.jpg', '顶配入耳式设计，澎湃音质，主动降噪，超长续航。', 1);
```




