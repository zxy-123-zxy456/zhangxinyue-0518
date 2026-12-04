/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  公共脚本：登录态展示、购物车本地存储、商品卡片渲染、提示条、通用交互
*/

/* ============ 基础工具 ============ */
function zxy_formatPrice(zxy_num) {
  return Number(zxy_num || 0).toFixed(2);
}

function zxy_escapeHtml(zxy_str) {
  return String(zxy_str === undefined || zxy_str === null ? '' : zxy_str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

var zxy_toastTimer = null;
function zxy_toast(zxy_msg, zxy_type) {
  var zxy_el = document.getElementById('zxy_toast');
  if (!zxy_el) {
    zxy_el = document.createElement('div');
    zxy_el.id = 'zxy_toast';
    zxy_el.className = 'zxy_toast';
    document.body.appendChild(zxy_el);
  }
  zxy_el.textContent = zxy_msg;
  zxy_el.className = 'zxy_toast zxy_show' + (zxy_type ? ' zxy_toast_' + zxy_type : '');
  clearTimeout(zxy_toastTimer);
  zxy_toastTimer = setTimeout(function () {
    zxy_el.className = 'zxy_toast';
  }, 2200);
}

/* ============ 购物车（localStorage） ============ */
function zxy_getCart() {
  try {
    var zxy_cart = JSON.parse(localStorage.getItem(ZXY_KEYS.zxy_cart) || '[]');
    return Array.isArray(zxy_cart) ? zxy_cart : [];
  } catch (zxy_err) {
    console.error('[购物车解析失败]', zxy_err);
    return [];
  }
}

function zxy_saveCart(zxy_cart) {
  localStorage.setItem(ZXY_KEYS.zxy_cart, JSON.stringify(zxy_cart));
  zxy_renderCartBadge();
}

function zxy_cartCount() {
  return zxy_getCart().reduce(function (zxy_sum, zxy_item) {
    return zxy_sum + Number(zxy_item.zxy_quantity || 0);
  }, 0);
}

function zxy_addToCart(zxy_product, zxy_num) {
  var zxy_qty = Number(zxy_num) || 1;
  var zxy_cart = zxy_getCart();
  var zxy_found = zxy_cart.find(function (zxy_item) {
    return Number(zxy_item.zxy_product_id) === Number(zxy_product.zxy_product_id);
  });
  if (zxy_found) {
    zxy_found.zxy_quantity = Math.min(zxy_found.zxy_quantity + zxy_qty, zxy_product.zxy_stock || 99);
  } else {
    zxy_cart.push({
      zxy_product_id: zxy_product.zxy_product_id,
      zxy_name: zxy_product.zxy_name,
      zxy_price: Number(zxy_product.zxy_price),
      zxy_image: zxy_product.zxy_image || 'images/OIP-C.webp',
      zxy_stock: Number(zxy_product.zxy_stock || 99),
      zxy_quantity: zxy_qty
    });
  }
  zxy_saveCart(zxy_cart);
  zxy_toast('已加入购物车', 'success');
}

function zxy_renderCartBadge() {
  var zxy_badge = document.getElementById('zxy_cart_badge');
  if (zxy_badge) {
    zxy_badge.textContent = zxy_cartCount();
  }
}

/* ============ 登录态展示 ============ */
function zxy_updateAuthNav() {
  var zxy_user = zxy_getCurrentUser();
  var zxy_authLink = document.getElementById('zxy_nav_auth');
  if (!zxy_authLink) return;
  if (zxy_user && zxy_getToken()) {
    zxy_authLink.textContent = zxy_user.zxy_nickname || zxy_user.zxy_username || '我的';
    zxy_authLink.href = 'user.html';
    if (zxy_user.zxy_role === 'admin') {
      zxy_authLink.textContent = (zxy_user.zxy_nickname || zxy_user.zxy_username) + '（管理员）';
    }
  } else {
    zxy_authLink.textContent = '登录';
    zxy_authLink.href = 'login.html';
  }
}

/* ============ 商品卡片 ============ */
function zxy_productCardHtml(zxy_p) {
  var zxy_img = zxy_p.zxy_image || 'images/OIP-C.webp';
  var zxy_origin = '';
  if (Number(zxy_p.zxy_origin_price) > Number(zxy_p.zxy_price)) {
    zxy_origin = '<span class="zxy_origin_price">¥' + zxy_formatPrice(zxy_p.zxy_origin_price) + '</span>';
  }
  var zxy_off = '';
  if (Number(zxy_p.zxy_origin_price) > Number(zxy_p.zxy_price)) {
    zxy_off = '<span class="zxy_product_badge">省 ¥' + (Number(zxy_p.zxy_origin_price) - Number(zxy_p.zxy_price)).toFixed(0) + '</span>';
  }
  return (
    '<article class="zxy_product_card">' +
    '<a class="zxy_product_thumb" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
    '<img src="' + zxy_escapeHtml(zxy_img) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '" loading="lazy">' +
    zxy_off +
    '</a>' +
    '<div class="zxy_product_body">' +
    '<a href="detail.html?zxy_id=' + zxy_p.zxy_id + '"><h3 class="zxy_product_name">' + zxy_escapeHtml(zxy_p.zxy_name) + '</h3></a>' +
    '<div class="zxy_product_price_row"><span class="zxy_price">' + zxy_formatPrice(zxy_p.zxy_price) + '</span>' + zxy_origin + '</div>' +
    '<div class="zxy_product_meta"><span>已售 ' + (zxy_p.zxy_sales || 0) + '</span><span>库存 ' + (zxy_p.zxy_stock || 0) + '</span></div>' +
    '<div class="zxy_product_actions">' +
    '<button class="zxy_btn zxy_btn_primary zxy_btn_sm zxy_add_cart" type="button"' +
    ' data-zxy-id="' + zxy_p.zxy_id + '"' +
    ' data-zxy-name="' + zxy_escapeHtml(zxy_p.zxy_name) + '"' +
    ' data-zxy-price="' + zxy_p.zxy_price + '"' +
    ' data-zxy-image="' + zxy_escapeHtml(zxy_img) + '"' +
    ' data-zxy-stock="' + (zxy_p.zxy_stock || 99) + '">加入购物车</button>' +
    '<a class="zxy_btn zxy_btn_ghost zxy_btn_sm" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">详情</a>' +
    '</div></div></article>'
  );
}

/* ============ 订单状态 ============ */
function zxy_statusText(zxy_status) {
  var zxy_map = {
    pending: '待付款',
    paid: '待发货',
    shipped: '待收货',
    done: '已完成',
    cancel: '已取消'
  };
  return zxy_map[zxy_status] || zxy_status;
}

/* ============ 页面通用初始化 ============ */
function zxy_initShell(zxy_active) {
  zxy_renderCartBadge();
  zxy_updateAuthNav();

  // 桌面导航高亮
  var zxy_links = document.querySelectorAll('.zxy_nav_link');
  zxy_links.forEach(function (zxy_link) {
    if (zxy_link.dataset.zxyNav === zxy_active) {
      zxy_link.classList.add('zxy_active');
    }
  });

  // 移动端底部导航高亮
  var zxy_tabs = document.querySelectorAll('.zxy_tabbar a');
  zxy_tabs.forEach(function (zxy_tab) {
    if (zxy_tab.dataset.zxyNav === zxy_active) {
      zxy_tab.classList.add('zxy_active');
    }
  });

  // 顶部搜索
  var zxy_searchForm = document.getElementById('zxy_header_search');
  if (zxy_searchForm) {
    zxy_searchForm.addEventListener('submit', function (zxy_e) {
      zxy_e.preventDefault();
      var zxy_input = document.getElementById('zxy_header_keyword');
      var zxy_kw = zxy_input ? zxy_input.value.trim() : '';
      location.href = 'search.html' + (zxy_kw ? '?zxy_keyword=' + encodeURIComponent(zxy_kw) : '');
    });
  }

  // 商品卡片“加入购物车”事件委托
  document.addEventListener('click', function (zxy_e) {
    var zxy_btn = zxy_e.target.closest('.zxy_add_cart');
    if (!zxy_btn) return;
    zxy_e.preventDefault();
    zxy_addToCart(
      {
        zxy_product_id: Number(zxy_btn.dataset.zxyId),
        zxy_name: zxy_btn.dataset.zxyName,
        zxy_price: Number(zxy_btn.dataset.zxyPrice),
        zxy_image: zxy_btn.dataset.zxyImage,
        zxy_stock: Number(zxy_btn.dataset.zxyStock)
      },
      1
    );
  });
}

document.addEventListener('DOMContentLoaded', function () {
  console.log('页面已加载：' + location.pathname);
});
