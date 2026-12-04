/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 商品详情脚本：URL 传参取详情、滚动导航变色、媒体 tab、收藏、加购、立即购买、同类推荐
 */
(function () {
  let zxy_product = null;
  const zxy_nav = document.getElementById('zxy_dt_nav');
  const ZXY_FAV_KEY = 'zxy_favorites';

  function zxy_getFavs() {
    try {
      const zxy_list = JSON.parse(localStorage.getItem(ZXY_FAV_KEY) || '[]');
      return Array.isArray(zxy_list) ? zxy_list : [];
    } catch (zxy_err) {
      return [];
    }
  }

  function zxy_setFavs(zxy_list) {
    localStorage.setItem(ZXY_FAV_KEY, JSON.stringify(zxy_list));
  }

  function zxy_renderFav() {
    const zxy_btn = document.getElementById('zxy_dt_fav');
    const zxy_count = document.getElementById('zxy_dt_fav_count');
    if (!zxy_product || !zxy_btn) return;
    const zxy_faved = zxy_getFavs().some(function (zxy_id) {
      return String(zxy_id) === String(zxy_product.zxy_id);
    });
    zxy_btn.classList.toggle('zxy_faved', zxy_faved);
    if (zxy_count) zxy_count.textContent = zxy_faved ? 12865 : 12864;
  }

  async function zxy_loadDetail() {
    const zxy_id = zxy_getQuery('zxy_id') || '3';
    try {
      const zxy_data = await zxy_request('/products/' + zxy_id);
      zxy_product = zxy_data.zxy_product;
      console.log('[详情]', zxy_product);

      document.title = '淘宝商城 - ' + zxy_product.zxy_name;
      document.getElementById('zxy_dt_name').textContent = zxy_product.zxy_name;
      document.getElementById('zxy_dt_price').textContent = Number(zxy_product.zxy_price).toFixed(1);
      document.getElementById('zxy_dt_origin').textContent = '¥' + Number(zxy_product.zxy_origin_price || zxy_product.zxy_price).toFixed(1);
      document.getElementById('zxy_dt_sales').textContent = zxy_product.zxy_sales || 0;
      document.getElementById('zxy_dt_desc').textContent = zxy_product.zxy_desc || '暂无商品描述';
      document.getElementById('zxy_dt_image').src = zxy_imageUrl(zxy_product);

      const zxy_related = zxy_data.zxy_related || [];
      const zxy_grid = document.getElementById('zxy_dt_related_grid');
      zxy_grid.innerHTML = zxy_related.length
        ? zxy_related.map(zxy_productCardHtml).join('')
        : '<p class="zxy_empty" style="grid-column:1 / -1;padding:20px 0;">暂无同类推荐</p>';

      zxy_renderFav();
      zxy_renderCartBadge();
    } catch (zxy_err) {
      zxy_toast('商品详情加载失败：' + zxy_err.message, 'error');
      document.getElementById('zxy_dt_related_grid').innerHTML =
        '<p class="zxy_empty" style="grid-column:1 / -1;">加载失败，请确认后端服务已启动</p>';
    }
  }

  function zxy_initNav() {
    window.addEventListener('scroll', function () {
      if (!zxy_nav) return;
      zxy_nav.classList.toggle('zxy_solid', window.scrollY > 180);
    }, { passive: true });
  }

  function zxy_initMediaTabs() {
    const zxy_box = document.getElementById('zxy_dt_media_tabs');
    if (!zxy_box) return;
    zxy_box.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-media]');
      if (!zxy_btn) return;
      Array.prototype.forEach.call(zxy_box.children, function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      zxy_toast('「' + zxy_btn.dataset.zxyMedia + '」内容为课程演示占位');
    });
  }

  function zxy_initActions() {
    document.getElementById('zxy_dt_back').addEventListener('click', function () {
      if (history.length > 1) history.back();
      else location.href = 'index.html';
    });
    document.getElementById('zxy_dt_search').addEventListener('click', function () {
      location.href = 'search.html';
    });
    document.getElementById('zxy_dt_share').addEventListener('click', function () {
      const zxy_url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(zxy_url).then(function () {
          zxy_toast('商品链接已复制');
        }).catch(function () {
          zxy_toast('已生成分享链接（演示）');
        });
      } else {
        zxy_toast('已生成分享链接（演示）');
      }
    });
    document.getElementById('zxy_dt_play').addEventListener('click', function () {
      zxy_toast('正在播放商品讲解视频（演示）');
    });
    document.getElementById('zxy_dt_follow_shop').addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.currentTarget;
      const zxy_followed = zxy_btn.textContent.indexOf('已关注') >= 0;
      zxy_btn.textContent = zxy_followed ? '+ 关注' : '已关注';
      zxy_toast(zxy_followed ? '已取消关注店铺' : '关注店铺成功');
    });
    document.getElementById('zxy_dt_shop_btn').addEventListener('click', function () {
      zxy_toast('店铺首页为课程演示入口');
    });
    document.getElementById('zxy_dt_service_btn').addEventListener('click', function () {
      location.href = 'messages.html';
    });

    document.getElementById('zxy_dt_fav').addEventListener('click', function () {
      if (!zxy_product) return;
      const zxy_list = zxy_getFavs();
      const zxy_index = zxy_list.findIndex(function (zxy_id) {
        return String(zxy_id) === String(zxy_product.zxy_id);
      });
      if (zxy_index >= 0) {
        zxy_list.splice(zxy_index, 1);
        zxy_toast('已取消收藏');
      } else {
        zxy_list.push(zxy_product.zxy_id);
        zxy_toast('收藏成功');
      }
      zxy_setFavs(zxy_list);
      zxy_renderFav();
    });

    document.getElementById('zxy_dt_add_cart').addEventListener('click', function () {
      if (!zxy_product) return;
      zxy_addCart(zxy_product, 1);
      zxy_toast('已加入购物车');
    });

    document.getElementById('zxy_dt_buy').addEventListener('click', function () {
      if (!zxy_product) return;
      zxy_addCart(zxy_product, 1);
      location.href = 'cart.html';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    zxy_initShell();
    zxy_initNav();
    zxy_initMediaTabs();
    zxy_initActions();
    zxy_loadDetail();
  });
})();
