/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 前端公共方法：Toast、转义、价格、商品卡片、购物车（localStorage）、角标
 */

/** 价格格式化 */
function zxy_formatPrice(zxy_value) {
  return Number(zxy_value || 0).toFixed(2);
}

/** HTML 转义，防止商品名称注入 */
function zxy_escapeHtml(zxy_str) {
  return String(zxy_str === null || zxy_str === undefined ? '' : zxy_str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 图片地址兜底：统一使用本地 images 目录素材 */
function zxy_imageUrl(zxy_product) {
  const zxy_img = (zxy_product && (zxy_product.zxy_image || zxy_product.zxy_cover)) || '';
  if (!zxy_img) return 'images/zxy_p1.jpg';
  if (/^https?:/.test(zxy_img) || zxy_img.charAt(0) === '/') return zxy_img;
  if (zxy_img.indexOf('images/') === 0) return zxy_img;
  return 'images/' + zxy_img;
}

/** 轻提示 */
function zxy_toast(zxy_message, zxy_type) {
  let zxy_el = document.getElementById('zxy_global_toast');
  if (!zxy_el) {
    zxy_el = document.createElement('div');
    zxy_el.id = 'zxy_global_toast';
    zxy_el.className = 'zxy_toast';
    document.body.appendChild(zxy_el);
  }
  zxy_el.className = 'zxy_toast zxy_show' + (zxy_type === 'error' ? ' zxy_toast_error' : ' zxy_toast_success');
  zxy_el.textContent = zxy_message;
  clearTimeout(zxy_el.zxy_timer);
  zxy_el.zxy_timer = setTimeout(function () {
    zxy_el.className = 'zxy_toast';
  }, 2200);
}

/* ================= 购物车（本地存储） ================= */
const ZXY_CART_KEY = 'zxy_cart';

function zxy_getCart() {
  try {
    const zxy_list = JSON.parse(localStorage.getItem(ZXY_CART_KEY) || '[]');
    return Array.isArray(zxy_list) ? zxy_list : [];
  } catch (zxy_err) {
    console.error('[购物车解析失败]', zxy_err);
    return [];
  }
}

function zxy_saveCart(zxy_list) {
  localStorage.setItem(ZXY_CART_KEY, JSON.stringify(zxy_list));
  zxy_renderCartBadge();
}

function zxy_cartCount() {
  return zxy_getCart().reduce(function (zxy_sum, zxy_item) {
    return zxy_sum + Number(zxy_item.zxy_quantity || 0);
  }, 0);
}

/** 加入购物车 */
function zxy_addCart(zxy_product, zxy_quantity) {
  const zxy_qty = Math.max(1, Number(zxy_quantity || 1));
  const zxy_list = zxy_getCart();
  const zxy_found = zxy_list.find(function (zxy_item) {
    return String(zxy_item.zxy_id) === String(zxy_product.zxy_id);
  });
  if (zxy_found) {
    zxy_found.zxy_quantity += zxy_qty;
    zxy_found.zxy_checked = true;
  } else {
    zxy_list.push({
      zxy_id: zxy_product.zxy_id,
      zxy_name: zxy_product.zxy_name,
      zxy_price: Number(zxy_product.zxy_price || 0),
      zxy_origin_price: Number(zxy_product.zxy_origin_price || zxy_product.zxy_price || 0),
      zxy_image: zxy_imageUrl(zxy_product),
      zxy_category_id: zxy_product.zxy_category_id || 0,
      zxy_category_name: zxy_product.zxy_category_name || '精选好物',
      zxy_quantity: zxy_qty,
      zxy_checked: true
    });
  }
  zxy_saveCart(zxy_list);
}

/** 更新购物车角标 */
function zxy_renderCartBadge() {
  const zxy_total = zxy_cartCount();
  document.querySelectorAll('[data-zxy-cart-badge]').forEach(function (zxy_el) {
    zxy_el.textContent = zxy_total;
    if (zxy_total === 0) {
      zxy_el.style.display = 'none';
    } else {
      zxy_el.style.display = '';
    }
  });
}

/** 消息未读角标（与消息页共享本地缓存） */
function zxy_renderMsgBadge() {
  const zxy_unread = localStorage.getItem('zxy_msg_unread');
  const zxy_num = zxy_unread === null ? 13 : Number(zxy_unread);
  document.querySelectorAll('[data-zxy-msg-badge]').forEach(function (zxy_el) {
    zxy_el.textContent = zxy_num;
    zxy_el.style.display = zxy_num > 0 ? '' : 'none';
  });
  document.querySelectorAll('#zxy_home_msg_dot').forEach(function (zxy_el) {
    zxy_el.textContent = zxy_num;
    zxy_el.style.display = zxy_num > 0 ? '' : 'none';
  });
}

/** 商品双列卡片 */
function zxy_productCardHtml(zxy_product) {
  const zxy_price = Number(zxy_product.zxy_price || 0);
  const zxy_origin = Number(zxy_product.zxy_origin_price || 0);
  return (
    '<a class="zxy_card" href="detail.html?zxy_id=' + zxy_product.zxy_id + '">' +
    '<div class="zxy_card_thumb"><img src="' + zxy_imageUrl(zxy_product) + '" alt="' + zxy_escapeHtml(zxy_product.zxy_name) + '" loading="lazy">' +
    '<span class="zxy_card_tag">立减</span></div>' +
    '<div class="zxy_card_body">' +
    '<h3 class="zxy_card_name">' + zxy_escapeHtml(zxy_product.zxy_name) + '</h3>' +
    '<div class="zxy_card_tags"><span>包邮</span><span>7天无理由</span></div>' +
    '<div class="zxy_card_price"><em>¥</em><strong>' + zxy_price.toFixed(1) + '</strong>' +
    (zxy_origin > zxy_price ? '<del>¥' + zxy_origin.toFixed(0) + '</del>' : '') +
    '<span class="zxy_card_sales">已售 ' + (zxy_product.zxy_sales || 0) + '+</span></div>' +
    '</div></a>'
  );
}

/** 订单状态文案 */
function zxy_statusText(zxy_status) {
  const zxy_map = {
    0: '待付款',
    1: '待发货',
    2: '待收货',
    3: '已完成',
    4: '已取消'
  };
  return zxy_map[zxy_status] || '未知状态';
}

/** 渲染全局角标 */
function zxy_initShell() {
  zxy_renderCartBadge();
  zxy_renderMsgBadge();
}
