/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 个人中心脚本：登录拦截、用户资料、猜你喜欢、我的订单、设置弹层、退出登录
 */
(function () {
  let zxy_activeTab = 'feed';
  let zxy_ordersLoaded = false;

  function zxy_maskPhone(zxy_phone) {
    const zxy_value = String(zxy_phone || '');
    if (zxy_value.length !== 11) return zxy_value || '未绑定手机号';
    return zxy_value.slice(0, 3) + '****' + zxy_value.slice(7);
  }

  function zxy_renderUser(zxy_user) {
    document.getElementById('zxy_profile_name').textContent = zxy_user.zxy_nickname || zxy_user.zxy_username;
    document.getElementById('zxy_profile_sub').textContent = zxy_maskPhone(zxy_user.zxy_phone) + ' · 本月已省 6.0 元 ›';
    document.getElementById('zxy_setting_account').textContent =
      '账号：' + (zxy_user.zxy_username || '-') + '　角色：' + (zxy_user.zxy_role === 'admin' ? '管理员' : '普通会员');
    const zxy_avatar = document.getElementById('zxy_profile_avatar');
    zxy_avatar.innerHTML = '<img src="images/zxy_avatar.jpg" alt="用户头像">';
    if (zxy_user.zxy_role === 'admin') {
      document.getElementById('zxy_setting_admin').style.display = '';
    }
  }

  async function zxy_loadUser() {
    try {
      const zxy_data = await zxy_request('/auth/me');
      zxy_renderUser(zxy_data.zxy_user || zxy_data);
      console.log('[个人中心] 用户信息加载成功');
    } catch (zxy_err) {
      zxy_toast('用户信息加载失败', 'error');
    }
  }

  async function zxy_loadFeed() {
    const zxy_feed = document.getElementById('zxy_profile_feed');
    try {
      const zxy_data = await zxy_request('/products?zxy_page=1&zxy_pageSize=6&zxy_sort=sales');
      zxy_feed.innerHTML = (zxy_data.zxy_list || []).map(zxy_productCardHtml).join('');
    } catch (zxy_err) {
      zxy_feed.innerHTML = '<p class="zxy_empty" style="grid-column:1 / -1;">推荐加载失败</p>';
    }
  }

  async function zxy_loadOrders() {
    const zxy_box = document.getElementById('zxy_profile_orders');
    zxy_box.innerHTML = '<div class="zxy_loading">正在加载订单…</div>';
    try {
      const zxy_data = await zxy_request('/orders/mine?zxy_page=1&zxy_pageSize=10');
      const zxy_list = zxy_data.zxy_list || [];
      if (!zxy_list.length) {
        zxy_box.innerHTML = '<div class="zxy_empty"><i class="zxy_icon zxy_icon-kabao"></i>还没有订单<br>去首页挑点好物吧</div>';
        return;
      }
      zxy_box.innerHTML = zxy_list.map(function (zxy_order) {
        const zxy_canCancel = Number(zxy_order.zxy_status) === 0;
        return (
          '<div class="zxy_panel_card" style="margin:0 0 10px;">' +
          '<div class="zxy_panel_head" style="margin-bottom:8px;">' +
          '<h3 style="font-size:12.5px;font-weight:400;color:#c9c9d1;">订单号 ' + zxy_escapeHtml(zxy_order.zxy_order_no) + '</h3>' +
          '<span class="zxy_more" style="color:#ff7a45;">' + zxy_statusText(zxy_order.zxy_status) + '</span></div>' +
          '<div style="display:flex;align-items:baseline;gap:8px;font-size:12px;color:#8c8c96;">' +
          '<span>' + zxy_escapeHtml((zxy_order.zxy_created_at || '').toString().slice(0, 10)) + '</span>' +
          '<b style="margin-left:auto;font-size:16px;color:#ff4d2e;">¥' + Number(zxy_order.zxy_total_amount || 0).toFixed(2) + '</b></div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;">' +
          '<a href="detail.html?zxy_id=3" style="padding:5px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);font-size:11px;color:#c9c9d1;">再次购买</a>' +
          (zxy_canCancel ? '<button type="button" data-zxy-cancel="' + zxy_order.zxy_id + '" style="padding:5px 14px;border-radius:14px;border:1px solid rgba(255,80,0,.5);background:none;color:#ff7a45;font-size:11px;">取消订单</button>' : '') +
          '</div></div>'
        );
      }).join('');
      zxy_ordersLoaded = true;
      console.log('[个人中心] 订单加载 ' + zxy_list.length + ' 条');
    } catch (zxy_err) {
      zxy_box.innerHTML = '<div class="zxy_empty">订单加载失败：' + zxy_escapeHtml(zxy_err.message) + '</div>';
    }
  }

  function zxy_switchTab(zxy_tab) {
    zxy_activeTab = zxy_tab;
    document.querySelectorAll('[data-zxy-tab]').forEach(function (zxy_btn) {
      zxy_btn.classList.toggle('zxy_active', zxy_btn.dataset.zxyTab === zxy_tab);
    });
    document.getElementById('zxy_profile_feed').style.display = zxy_tab === 'feed' ? '' : 'none';
    document.getElementById('zxy_profile_orders').style.display = zxy_tab === 'orders' ? '' : 'none';
    if (zxy_tab === 'orders' && !zxy_ordersLoaded) zxy_loadOrders();
  }

  function zxy_initTabs() {
    document.querySelectorAll('[data-zxy-tab]').forEach(function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        zxy_switchTab(zxy_btn.dataset.zxyTab);
      });
    });
    document.querySelectorAll('[data-zxy-goto-orders]').forEach(function (zxy_el) {
      zxy_el.addEventListener('click', function () {
        zxy_switchTab('orders');
        document.getElementById('zxy_profile_orders').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    document.getElementById('zxy_profile_orders').addEventListener('click', async function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-cancel]');
      if (!zxy_btn) return;
      if (!confirm('确定要取消该订单吗？')) return;
      try {
        await zxy_request('/orders/' + zxy_btn.dataset.zxyCancel + '/cancel', { zxy_method: 'POST' });
        zxy_toast('订单已取消');
        zxy_loadOrders();
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
    });

    const zxy_tab = zxy_getQuery('zxy_tab');
    if (zxy_tab === 'orders') zxy_switchTab('orders');
  }

  function zxy_initSettings() {
    const zxy_mask = document.getElementById('zxy_setting_mask');
    const zxy_sheet = document.getElementById('zxy_setting_sheet');
    function zxy_close() {
      zxy_mask.classList.remove('zxy_show');
      zxy_sheet.classList.remove('zxy_show');
    }
    document.getElementById('zxy_profile_setting').addEventListener('click', function () {
      zxy_mask.classList.add('zxy_show');
      zxy_sheet.classList.add('zxy_show');
    });
    zxy_mask.addEventListener('click', zxy_close);
    document.getElementById('zxy_setting_close').addEventListener('click', zxy_close);
    document.getElementById('zxy_setting_logout').addEventListener('click', function () {
      zxy_clearAuth();
      zxy_toast('已退出登录');
      setTimeout(function () {
        location.replace('login.html');
      }, 500);
    });
    document.getElementById('zxy_setting_admin').addEventListener('click', function () {
      location.href = 'admin.html';
    });
  }

  function zxy_initMisc() {
    document.getElementById('zxy_profile_redpacket').addEventListener('click', function () {
      zxy_toast('今日红包已领取，可在红包卡券中查看');
    });
    document.querySelectorAll('.zxy_coupon button').forEach(function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        zxy_toast('领券成功，已放入卡券包');
      });
    });
    document.getElementById('zxy_profile_address').addEventListener('click', function () {
      zxy_toast('收货地址管理为课程演示入口');
    });
    document.querySelectorAll('.zxy_shortcut, .zxy_order_icon, .zxy_circle').forEach(function (zxy_el) {
      zxy_el.addEventListener('click', function () {
        const zxy_href = zxy_el.getAttribute('href') || '';
        if (zxy_href.indexOf('javascript') === 0) zxy_toast('该功能为课程演示入口');
      });
    });
  }

  async function zxy_loadUnread() {
    try {
      const zxy_data = await zxy_request('/messages');
      localStorage.setItem('zxy_msg_unread', zxy_data.zxy_unread);
      zxy_renderMsgBadge();
    } catch (zxy_err) {
      console.error('[未读消息加载失败]', zxy_err);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zxy_requireLogin()) return;
    zxy_initShell();
    zxy_loadUser();
    zxy_loadFeed();
    zxy_initTabs();
    zxy_initSettings();
    zxy_initMisc();
    zxy_loadUnread();
    console.log('[个人中心] 当前标签页：' + zxy_activeTab);
  });
})();
