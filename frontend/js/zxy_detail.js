/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 内容/详情页脚本：URL 传参取 id、详情渲染、媒体 tab 切换、收藏、加入购物车、相关推荐
 */
(function () {
  const zxy_id = zxy_getQuery('zxy_id') || '1';
  const zxy_favKey = 'zxy_favorites';
  let zxy_product = null;

  const zxy_el = {
    name: document.getElementById('zxy_dt_name'),
    price: document.getElementById('zxy_dt_price'),
    origin: document.getElementById('zxy_dt_origin'),
    sales: document.getElementById('zxy_dt_sales'),
    desc: document.getElementById('zxy_dt_desc'),
    attrs: document.getElementById('zxy_dt_attrs'),
    tags: document.getElementById('zxy_dt_tags'),
    related: document.getElementById('zxy_dt_related'),
    favText: document.getElementById('zxy_dt_fav_text'),
    favBtn: document.getElementById('zxy_dt_fav')
  };

  /* ---------- 收藏 ---------- */
  function zxy_getFavorites() {
    try {
      const zxy_list = JSON.parse(localStorage.getItem(zxy_favKey) || '[]');
      return Array.isArray(zxy_list) ? zxy_list : [];
    } catch (zxy_err) {
      console.error('[收藏解析失败]', zxy_err);
      return [];
    }
  }

  function zxy_isFaved() {
    return zxy_getFavorites().some(function (zxy_item) {
      return String(zxy_item) === String(zxy_id);
    });
  }

  function zxy_renderFav() {
    const zxy_faved = zxy_isFaved();
    zxy_el.favBtn.classList.toggle('zxy_faved', zxy_faved);
    zxy_el.favText.textContent = '收藏' + (12864 + (zxy_faved ? 1 : 0));
  }

  function zxy_toggleFav() {
    const zxy_list = zxy_getFavorites();
    const zxy_index = zxy_list.findIndex(function (zxy_item) {
      return String(zxy_item) === String(zxy_id);
    });
    if (zxy_index >= 0) {
      zxy_list.splice(zxy_index, 1);
      zxy_toast('已取消收藏');
    } else {
      zxy_list.push(Number(zxy_id) || zxy_id);
      zxy_toast('收藏成功，可在“我的”中查看');
    }
    localStorage.setItem(zxy_favKey, JSON.stringify(zxy_list));
    zxy_renderFav();
  }

  /* ---------- 详情渲染 ---------- */
  function zxy_renderProduct(zxy_data) {
    const zxy_p = zxy_data.zxy_product;
    zxy_product = zxy_p;
    document.title = zxy_p.zxy_name + ' - 淘宝';
    zxy_el.name.textContent = zxy_p.zxy_name;
    zxy_el.price.textContent = zxy_formatPrice(zxy_p.zxy_price);
    zxy_el.origin.textContent = '¥' + zxy_formatPrice(zxy_p.zxy_origin_price || zxy_p.zxy_price);
    zxy_el.sales.textContent = Number(zxy_p.zxy_sales || 0) + '人已买';
    zxy_el.desc.textContent = zxy_p.zxy_desc || '精选优质面料，版型宽松显瘦，秋冬内搭外穿都合适，支持7天无理由退换。';

    zxy_el.attrs.innerHTML = [
      '分类：' + (zxy_p.zxy_category_name || '精选好物'),
      '库存：' + zxy_p.zxy_stock + ' 件',
      '编号：ZXY-' + zxy_p.zxy_id,
      '服务：7天无理由 · 极速退款'
    ].map(function (zxy_text) {
      return '<span>' + zxy_escapeHtml(zxy_text) + '</span>';
    }).join('');

    zxy_el.tags.innerHTML =
      '<span class="zxy_dt_tag_purple">' + zxy_escapeHtml(zxy_p.zxy_category_name || '热卖') + ' 热度+13% ›</span>' +
      '<span class="zxy_dt_tag_line">店铺一年回头客20万 ›</span>' +
      '<span class="zxy_dt_tag_line">超' + (700 + Number(zxy_p.zxy_id) * 8) + '人加购</span>';

    zxy_renderRelated(zxy_data.zxy_related || []);
    zxy_renderFav();
  }

  function zxy_renderRelated(zxy_list) {
    if (!zxy_list.length) {
      zxy_el.related.innerHTML = '<p class="zxy_dt_desc">暂无相关推荐，去频道逛逛吧～</p>';
      return;
    }
    zxy_el.related.innerHTML = zxy_list.map(function (zxy_p) {
      return (
        '<a class="zxy_dt_like_card" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
          '<div class="zxy_dt_like_pic"><img src="' + zxy_escapeHtml(zxy_imageUrl(zxy_p)) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '"></div>' +
          '<p>' + zxy_escapeHtml(zxy_p.zxy_name) + '</p>' +
          '<b>¥' + zxy_formatPrice(zxy_p.zxy_price) + '</b>' +
        '</a>'
      );
    }).join('');
  }

  /* ---------- 加载接口数据 ---------- */
  async function zxy_load() {
    try {
      const zxy_data = await zxy_request('/products/' + zxy_id);
      zxy_renderProduct(zxy_data);
      console.log('[详情] 商品ID=' + zxy_id + ' 名称=' + zxy_data.zxy_product.zxy_name);
    } catch (zxy_err) {
      console.error('[详情加载失败]', zxy_err);
      zxy_el.name.textContent = '商品加载失败';
      zxy_el.desc.textContent = zxy_err.message;
      zxy_toast(zxy_err.message || '详情加载失败', 'error');
    }
  }

  /* ---------- 页面交互 ---------- */
  function zxy_initEvents() {
    document.getElementById('zxy_dt_media_tabs').addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('button[data-zxy-media]');
      if (!zxy_btn) return;
      this.querySelectorAll('button').forEach(function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      if (zxy_btn.dataset.zxyMedia !== '尺码') {
        zxy_toast('正在切换：' + zxy_btn.dataset.zxyMedia);
      } else {
        zxy_toast('尺码表：S / M / L / XL 均有现货');
      }
    });

    document.getElementById('zxy_dt_play').addEventListener('click', function () {
      zxy_toast('宝贝讲解视频准备中…');
    });

    document.getElementById('zxy_dt_share').addEventListener('click', function () {
      const zxy_url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(zxy_url).then(function () {
          zxy_toast('宝贝链接已复制');
        }).catch(function () {
          zxy_toast('链接：' + zxy_url);
        });
      } else {
        zxy_toast('链接：' + zxy_url);
      }
    });

    document.getElementById('zxy_dt_more').addEventListener('click', function () {
      zxy_toast('更多操作：分享 / 举报 / 不感兴趣');
    });

    document.getElementById('zxy_dt_service').addEventListener('click', function () {
      zxy_toast('客服小蜜：亲，有什么可以帮您？');
    });

    document.getElementById('zxy_dt_gift').addEventListener('click', function () {
      zxy_toast('已为你选好送礼包装');
    });

    zxy_el.favBtn.addEventListener('click', zxy_toggleFav);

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

  zxy_initEvents();
  zxy_load();
})();
