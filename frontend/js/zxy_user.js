/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  个人中心脚本：登录态校验、资料修改、我的订单、取消订单、修改密码
*/
var zxy_orderPage = 1;
var zxy_orderPageSize = 4;
var zxy_orderTotal = 0;

function zxy_switchTab(zxy_tab) {
  ['profile', 'orders', 'password'].forEach(function (zxy_name) {
    var zxy_panel = document.getElementById('zxy_user_panel_' + zxy_name);
    if (zxy_panel) zxy_panel.style.display = zxy_name === zxy_tab ? 'block' : 'none';
  });
  document.querySelectorAll('.zxy_user_tab[data-zxy-tab]').forEach(function (zxy_el) {
    zxy_el.classList.toggle('zxy_active', zxy_el.dataset.zxyTab === zxy_tab);
  });
  if (zxy_tab === 'orders') {
    zxy_loadOrders(1);
  }
}

async function zxy_loadMe() {
  var zxy_user = await zxy_request('/auth/me');
  zxy_setAuth(zxy_getToken(), zxy_user);
  zxy_renderUserHeader(zxy_user);
  zxy_fillProfile(zxy_user);
  return zxy_user;
}

function zxy_renderUserHeader(zxy_user) {
  document.getElementById('zxy_user_name').textContent = zxy_user.zxy_nickname || zxy_user.zxy_username;
  document.getElementById('zxy_user_sub').textContent =
    (zxy_user.zxy_role === 'admin' ? '管理员 · ' : '普通会员 · ') +
    '账号：' + zxy_user.zxy_username +
    ' · 注册于 ' + String(zxy_user.zxy_created_at || '').slice(0, 10);

  var zxy_avatar = document.getElementById('zxy_user_avatar');
  if (zxy_user.zxy_avatar) {
    zxy_avatar.innerHTML = '<img src="' + zxy_escapeHtml(zxy_user.zxy_avatar) + '" alt="头像">';
  } else {
    zxy_avatar.textContent = String(zxy_user.zxy_nickname || zxy_user.zxy_username).slice(0, 1).toUpperCase();
  }

  if (zxy_user.zxy_role === 'admin') {
    document.getElementById('zxy_user_admin_entry').style.display = 'flex';
  }
}

function zxy_fillProfile(zxy_user) {
  document.getElementById('zxy_profile_nickname').value = zxy_user.zxy_nickname || '';
  document.getElementById('zxy_profile_phone').value = zxy_user.zxy_phone || '';
  document.getElementById('zxy_profile_avatar').value = zxy_user.zxy_avatar || '';
}

async function zxy_saveProfile() {
  var zxy_body = {
    zxy_nickname: document.getElementById('zxy_profile_nickname').value.trim(),
    zxy_phone: document.getElementById('zxy_profile_phone').value.trim(),
    zxy_avatar: document.getElementById('zxy_profile_avatar').value.trim()
  };
  if (!zxy_body.zxy_nickname) {
    zxy_toast('昵称不能为空', 'error');
    return;
  }
  try {
    var zxy_user = await zxy_request('/auth/profile', { zxy_method: 'PUT', zxy_body: zxy_body });
    zxy_setAuth(zxy_getToken(), zxy_user);
    zxy_renderUserHeader(zxy_user);
    zxy_updateAuthNav();
    zxy_toast('资料已保存', 'success');
  } catch (zxy_err) {
    zxy_toast(zxy_err.message, 'error');
  }
}

async function zxy_loadOrders(zxy_page) {
  zxy_orderPage = zxy_page || 1;
  var zxy_box = document.getElementById('zxy_order_list');
  zxy_box.innerHTML = '<div class="zxy_loading">正在加载订单…</div>';
  try {
    var zxy_data = await zxy_request(
      '/orders/mine' + zxy_query({ zxy_page: zxy_orderPage, zxy_pageSize: zxy_orderPageSize })
    );
    zxy_orderTotal = zxy_data.zxy_total;
    var zxy_list = zxy_data.zxy_list || [];
    if (!zxy_list.length) {
      zxy_box.innerHTML =
        '<div class="zxy_empty"><i class="zxy_icon zxy_icon-tushu"></i>还没有订单，去挑选心仪的商品吧<br><br><a class="zxy_btn zxy_btn_primary" href="list.html">去购物</a></div>';
      document.getElementById('zxy_order_pager').innerHTML = '';
      return;
    }
    zxy_box.innerHTML = zxy_list
      .map(function (zxy_order) {
        var zxy_stateClass =
          zxy_order.zxy_status === 'cancel' ? ' zxy_state_cancel' : zxy_order.zxy_status === 'done' ? ' zxy_state_done' : '';
        var zxy_canCancel = ['pending', 'paid'].indexOf(zxy_order.zxy_status) >= 0;
        return (
          '<article class="zxy_order_card">' +
          '<div class="zxy_order_top">' +
          '<span class="zxy_order_no">订单号：' + zxy_escapeHtml(zxy_order.zxy_order_no) + '</span>' +
          '<span>' + String(zxy_order.zxy_created_at).replace('T', ' ').slice(0, 16) + '</span>' +
          '<span class="zxy_order_state' + zxy_stateClass + '">' + zxy_statusText(zxy_order.zxy_status) + '</span>' +
          '</div>' +
          '<div class="zxy_order_products">' +
          '<div class="zxy_order_product"><img src="images/OIP-C.webp" alt="商品"><span>' +
          zxy_escapeHtml(zxy_order.zxy_receiver) + ' · ' + zxy_escapeHtml(zxy_order.zxy_phone) + '</span></div>' +
          '<div class="zxy_order_product"><span>收货地址：' + zxy_escapeHtml(zxy_order.zxy_address) + '</span></div>' +
          '</div>' +
          '<div class="zxy_order_bottom">' +
          '<span>订单金额：<strong class="zxy_price">' + zxy_formatPrice(zxy_order.zxy_total) + '</strong></span>' +
          '<span>' +
          (zxy_canCancel
            ? '<button class="zxy_btn zxy_btn_sm zxy_btn_danger zxy_order_cancel" type="button" data-zxy-id="' + zxy_order.zxy_id + '">取消订单</button>'
            : '') +
          '</span></div></article>'
        );
      })
      .join('');

    zxy_bindOrderCancel();
    zxy_renderOrderPager();
  } catch (zxy_err) {
    console.error('[订单加载失败]', zxy_err);
    zxy_box.innerHTML = '<div class="zxy_empty">订单加载失败：' + zxy_escapeHtml(zxy_err.message) + '</div>';
  }
}

function zxy_renderOrderPager() {
  var zxy_pager = document.getElementById('zxy_order_pager');
  var zxy_pages = Math.max(1, Math.ceil(zxy_orderTotal / zxy_orderPageSize));
  if (zxy_pages <= 1) {
    zxy_pager.innerHTML = '';
    return;
  }
  var zxy_html = '<button type="button" data-zxy-page="' + (zxy_orderPage - 1) + '"' + (zxy_orderPage <= 1 ? ' disabled' : '') + '>上一页</button>';
  for (var zxy_i = 1; zxy_i <= zxy_pages; zxy_i++) {
    zxy_html += '<button type="button" data-zxy-page="' + zxy_i + '" class="' + (zxy_i === zxy_orderPage ? 'zxy_active' : '') + '">' + zxy_i + '</button>';
  }
  zxy_html += '<button type="button" data-zxy-page="' + (zxy_orderPage + 1) + '"' + (zxy_orderPage >= zxy_pages ? ' disabled' : '') + '>下一页</button>';
  zxy_pager.innerHTML = zxy_html;
  zxy_pager.querySelectorAll('button[data-zxy-page]').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      if (!zxy_btn.disabled) zxy_loadOrders(Number(zxy_btn.dataset.zxyPage));
    });
  });
}

function zxy_bindOrderCancel() {
  document.querySelectorAll('.zxy_order_cancel').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', async function () {
      if (!confirm('确定要取消该订单吗？')) return;
      try {
        await zxy_request('/orders/' + zxy_btn.dataset.zxyId + '/cancel', { zxy_method: 'PUT' });
        zxy_toast('订单已取消', 'success');
        zxy_loadOrders(zxy_orderPage);
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
    });
  });
}

async function zxy_savePassword() {
  var zxy_old = document.getElementById('zxy_password_old').value.trim();
  var zxy_new = document.getElementById('zxy_password_new').value.trim();
  var zxy_new2 = document.getElementById('zxy_password_new2').value.trim();
  if (!zxy_old || !zxy_new) return zxy_toast('请填写原密码和新密码', 'error');
  if (zxy_new.length < 6) return zxy_toast('新密码至少 6 位', 'error');
  if (zxy_new !== zxy_new2) return zxy_toast('两次输入的新密码不一致', 'error');
  try {
    await zxy_request('/auth/password', {
      zxy_method: 'PUT',
      zxy_body: { zxy_oldPassword: zxy_old, zxy_newPassword: zxy_new }
    });
    zxy_toast('密码修改成功', 'success');
    document.getElementById('zxy_password_old').value = '';
    document.getElementById('zxy_password_new').value = '';
    document.getElementById('zxy_password_new2').value = '';
  } catch (zxy_err) {
    zxy_toast(zxy_err.message, 'error');
  }
}

document.addEventListener('DOMContentLoaded', async function () {
  zxy_initShell('user');

  if (!zxy_getToken()) {
    location.href = 'login.html?zxy_redirect=' + encodeURIComponent('user.html');
    return;
  }

  document.querySelectorAll('.zxy_user_tab[data-zxy-tab]').forEach(function (zxy_el) {
    zxy_el.addEventListener('click', function () {
      zxy_switchTab(zxy_el.dataset.zxyTab);
    });
  });

  document.getElementById('zxy_profile_save').addEventListener('click', zxy_saveProfile);
  document.getElementById('zxy_password_save').addEventListener('click', zxy_savePassword);
  document.getElementById('zxy_user_logout').addEventListener('click', function () {
    if (!confirm('确定退出登录吗？')) return;
    zxy_clearAuth();
    zxy_toast('已退出登录');
    setTimeout(function () {
      location.href = 'index.html';
    }, 500);
  });

  try {
    await zxy_loadMe();
    var zxy_tab = zxy_getQuery('zxy_tab') || 'profile';
    zxy_switchTab(zxy_tab);
  } catch (zxy_err) {
    console.error('[个人中心初始化失败]', zxy_err);
    zxy_toast(zxy_err.message, 'error');
  }
});
