/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：轮播图、秒杀倒计时、商品接口渲染、滚动监听返回顶部、未读消息角标
 */
(function () {
  let zxy_slideIndex = 0;
  let zxy_slideTimer = null;
  let zxy_slideCount = 0;

  /** 轮播图 */
  function zxy_initBanner() {
    const zxy_track = document.getElementById('zxy_banner_track');
    const zxy_dots = document.getElementById('zxy_banner_dots');
    if (!zxy_track || !zxy_dots) return;
    zxy_slideCount = zxy_track.children.length;

    function zxy_go(zxy_index) {
      zxy_slideIndex = (zxy_index + zxy_slideCount) % zxy_slideCount;
      zxy_track.style.transform = 'translateX(-' + zxy_slideIndex * 100 + '%)';
      Array.prototype.forEach.call(zxy_dots.children, function (zxy_dot, zxy_i) {
        zxy_dot.className = 'zxy_banner_dot' + (zxy_i === zxy_slideIndex ? ' zxy_active' : '');
      });
    }

    zxy_dots.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-slide]');
      if (!zxy_btn) return;
      zxy_go(Number(zxy_btn.dataset.zxySlide));
      zxy_autoPlay();
    });

    function zxy_autoPlay() {
      clearInterval(zxy_slideTimer);
      zxy_slideTimer = setInterval(function () {
        zxy_go(zxy_slideIndex + 1);
      }, 3600);
    }

    zxy_autoPlay();
    console.log('[首页轮播] 共 ' + zxy_slideCount + ' 张');
  }

  /** 秒杀倒计时到当天 24 点 */
  function zxy_initCountdown() {
    const zxy_h = document.getElementById('zxy_countdown_h');
    const zxy_m = document.getElementById('zxy_countdown_m');
    const zxy_s = document.getElementById('zxy_countdown_s');
    if (!zxy_h) return;

    function zxy_tick() {
      const zxy_now = new Date();
      const zxy_end = new Date(zxy_now.getFullYear(), zxy_now.getMonth(), zxy_now.getDate() + 1, 0, 0, 0);
      let zxy_left = Math.max(0, Math.floor((zxy_end - zxy_now) / 1000));
      const zxy_hh = Math.floor(zxy_left / 3600);
      const zxy_mm = Math.floor((zxy_left % 3600) / 60);
      const zxy_ss = zxy_left % 60;
      zxy_h.textContent = String(zxy_hh).padStart(2, '0');
      zxy_m.textContent = String(zxy_mm).padStart(2, '0');
      zxy_s.textContent = String(zxy_ss).padStart(2, '0');
    }

    zxy_tick();
    setInterval(zxy_tick, 1000);
  }

  /** 商品数据渲染 */
  async function zxy_loadProducts() {
    const zxy_feed = document.getElementById('zxy_home_feed');
    const zxy_seckill = document.getElementById('zxy_seckill_body');
    try {
      const zxy_data = await zxy_request('/products?zxy_sort=sales&zxy_page=1&zxy_pageSize=12');
      const zxy_list = zxy_data.zxy_list || [];

      if (zxy_feed) {
        zxy_feed.innerHTML = zxy_list.slice(0, 8).map(zxy_productCardHtml).join('');
      }
      if (zxy_seckill) {
        zxy_seckill.innerHTML = zxy_list.slice(0, 4).map(function (zxy_p) {
          return (
            '<a class="zxy_seckill_item" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
            '<img src="' + zxy_imageUrl(zxy_p) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '" loading="lazy">' +
            '<p>' + zxy_escapeHtml(zxy_p.zxy_name) + '</p>' +
            '<span><em>¥</em>' + Number(zxy_p.zxy_price).toFixed(1) + '</span></a>'
          );
        }).join('');
      }
      console.log('[首页商品] 共加载 ' + zxy_list.length + ' 条');
    } catch (zxy_err) {
      if (zxy_feed) zxy_feed.innerHTML = '<p class="zxy_empty" style="grid-column:1 / -1;">商品加载失败：' + zxy_escapeHtml(zxy_err.message) + '</p>';
      if (zxy_seckill) zxy_seckill.innerHTML = '';
      zxy_toast('商品加载失败，请检查后端服务', 'error');
    }
  }

  /** 未读消息 */
  async function zxy_loadUnread() {
    try {
      const zxy_data = await zxy_request('/messages');
      localStorage.setItem('zxy_msg_unread', zxy_data.zxy_unread);
      zxy_renderMsgBadge();
      console.log('[首页消息] 未读 ' + zxy_data.zxy_unread + ' 条');
    } catch (zxy_err) {
      console.error('[首页消息加载失败]', zxy_err);
    }
  }

  /** 滚动监听：返回顶部按钮 */
  function zxy_initBacktop() {
    const zxy_btn = document.getElementById('zxy_backtop');
    if (!zxy_btn) return;
    window.addEventListener('scroll', function () {
      zxy_btn.className = 'zxy_backtop' + (window.scrollY > 420 ? ' zxy_show' : '');
    }, { passive: true });
    zxy_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    zxy_initShell();
    zxy_initBanner();
    zxy_initCountdown();
    zxy_initBacktop();
    zxy_loadProducts();
    zxy_loadUnread();

    const zxy_scan = document.getElementById('zxy_home_scan');
    if (zxy_scan) {
      zxy_scan.addEventListener('click', function () {
        zxy_toast('扫一扫为课程演示入口，暂未接入相机');
      });
    }
  });
})();
