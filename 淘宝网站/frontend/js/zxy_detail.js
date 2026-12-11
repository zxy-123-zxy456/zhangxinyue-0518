/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 内容/详情页脚本：URL 传参取 id、轮播图、Canvas 粒子、媒体 tab、滚动监听、
 * 本地存储（收藏/浏览历史/筛选历史）、规格弹层表单校验、相关推荐搜索过滤
 */
(function () {
  const zxy_id = zxy_getQuery('zxy_id') || '1';
  const zxy_favKey = 'zxy_favorites';
  const zxy_historyKey = 'zxy_history';
  const zxy_filterHistoryKey = 'zxy_like_search_history';
  let zxy_product = null;
  let zxy_related = [];
  let zxy_size = '';
  let zxy_qty = 1;
  let zxy_buyNow = false;

  const zxy_el = {
    name: document.getElementById('zxy_dt_name'),
    price: document.getElementById('zxy_dt_price'),
    origin: document.getElementById('zxy_dt_origin'),
    sales: document.getElementById('zxy_dt_sales'),
    desc: document.getElementById('zxy_dt_desc'),
    attrs: document.getElementById('zxy_dt_attrs'),
    tags: document.getElementById('zxy_dt_tags'),
    related: document.getElementById('zxy_dt_related'),
    likeEmpty: document.getElementById('zxy_dt_like_empty'),
    likeSearch: document.getElementById('zxy_dt_like_search'),
    favText: document.getElementById('zxy_dt_fav_text'),
    favBtn: document.getElementById('zxy_dt_fav'),
    dots: document.getElementById('zxy_dt_dots'),
    panel: document.getElementById('zxy_dt_media_panel'),
    topbar: document.getElementById('zxy_dt_topbar'),
    topbarTitle: document.getElementById('zxy_dt_topbar_title'),
    totop: document.getElementById('zxy_dt_totop'),
    mask: document.getElementById('zxy_dt_mask'),
    formErr: document.getElementById('zxy_dt_form_err'),
    qtyInput: document.getElementById('zxy_dt_qty')
  };

  /* ================= 本地存储：收藏 ================= */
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

  /* ================= 本地存储：浏览历史 ================= */
  function zxy_saveHistory() {
    if (!zxy_product) return;
    try {
      const zxy_list = JSON.parse(localStorage.getItem(zxy_historyKey) || '[]') || [];
      const zxy_filtered = zxy_list.filter(function (zxy_item) {
        return String(zxy_item.zxy_id) !== String(zxy_product.zxy_id);
      });
      zxy_filtered.unshift({
        zxy_id: zxy_product.zxy_id,
        zxy_name: zxy_product.zxy_name,
        zxy_price: Number(zxy_product.zxy_price || 0),
        zxy_time: Date.now()
      });
      localStorage.setItem(zxy_historyKey, JSON.stringify(zxy_filtered.slice(0, 10)));
    } catch (zxy_err) {
      console.error('[浏览历史写入失败]', zxy_err);
    }
  }

  /* ================= 轮播图 ================= */
  function zxy_initCarousel() {
    const zxy_slides = document.querySelectorAll('#zxy_dt_carousel .zxy_dt_slide');
    let zxy_index = 0;

    zxy_slides.forEach(function (zxy_item, zxy_i) {
      const zxy_dot = document.createElement('button');
      zxy_dot.type = 'button';
      zxy_dot.setAttribute('aria-label', '第 ' + (zxy_i + 1) + ' 张主图');
      if (zxy_i === 0) zxy_dot.classList.add('zxy_active');
      zxy_dot.addEventListener('click', function () {
        zxy_go(zxy_i);
        zxy_restart();
      });
      zxy_el.dots.appendChild(zxy_dot);
    });

    function zxy_go(zxy_to) {
      zxy_index = (zxy_to + zxy_slides.length) % zxy_slides.length;
      zxy_slides.forEach(function (zxy_item, zxy_i) {
        zxy_item.classList.toggle('zxy_active', zxy_i === zxy_index);
      });
      zxy_el.dots.querySelectorAll('button').forEach(function (zxy_dot, zxy_i) {
        zxy_dot.classList.toggle('zxy_active', zxy_i === zxy_index);
      });
    }

    let zxy_timer = setInterval(function () { zxy_go(zxy_index + 1); }, 3500);
    function zxy_restart() {
      clearInterval(zxy_timer);
      zxy_timer = setInterval(function () { zxy_go(zxy_index + 1); }, 3500);
    }

    // 手动滑动切换
    let zxy_startX = 0;
    const zxy_box = document.getElementById('zxy_dt_media');
    zxy_box.addEventListener('touchstart', function (zxy_e) {
      zxy_startX = zxy_e.touches[0].clientX;
    }, { passive: true });
    zxy_box.addEventListener('touchend', function (zxy_e) {
      const zxy_dx = zxy_e.changedTouches[0].clientX - zxy_startX;
      if (Math.abs(zxy_dx) < 40) return;
      zxy_go(zxy_index + (zxy_dx < 0 ? 1 : -1));
      zxy_restart();
    });
  }

  /* ================= Canvas 粒子 ================= */
  function zxy_initParticles() {
    const zxy_canvas = document.getElementById('zxy_dt_particles');
    if (!zxy_canvas) return;
    const zxy_ctx = zxy_canvas.getContext('2d');
    let zxy_dots = [];
    let zxy_raf = null;
    const zxy_media = document.getElementById('zxy_dt_media');

    function zxy_resize() {
      const zxy_ratio = window.devicePixelRatio || 1;
      zxy_canvas.width = zxy_media.clientWidth * zxy_ratio;
      zxy_canvas.height = zxy_media.clientHeight * zxy_ratio;
      zxy_ctx.setTransform(zxy_ratio, 0, 0, zxy_ratio, 0, 0);
      zxy_dots = Array.from({ length: 26 }, function () {
        return {
          x: Math.random() * zxy_media.clientWidth,
          y: Math.random() * zxy_media.clientHeight,
          r: Math.random() * 1.8 + 0.6,
          vy: Math.random() * 0.35 + 0.12,
          a: Math.random() * 0.4 + 0.15
        };
      });
    }

    function zxy_draw() {
      zxy_ctx.clearRect(0, 0, zxy_media.clientWidth, zxy_media.clientHeight);
      zxy_dots.forEach(function (zxy_d) {
        zxy_d.y -= zxy_d.vy;
        if (zxy_d.y < -4) {
          zxy_d.y = zxy_media.clientHeight + 4;
          zxy_d.x = Math.random() * zxy_media.clientWidth;
        }
        zxy_ctx.beginPath();
        zxy_ctx.arc(zxy_d.x, zxy_d.y, zxy_d.r, 0, Math.PI * 2);
        zxy_ctx.fillStyle = 'rgba(255,255,255,' + zxy_d.a + ')';
        zxy_ctx.fill();
      });
      zxy_raf = requestAnimationFrame(zxy_draw);
    }

    zxy_resize();
    zxy_draw();
    window.addEventListener('resize', zxy_resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(zxy_raf);
      } else {
        zxy_raf = requestAnimationFrame(zxy_draw);
      }
    });
  }

  /* ================= 媒体 tab 内容切换 ================= */
  function zxy_renderMediaPanel(zxy_type) {
    if (zxy_type === '视频') {
      zxy_el.panel.innerHTML =
        '<div class="zxy_dt_video_fake"><b>▶</b><p class="zxy_dt_panel_title">宝贝讲解视频</p>' +
        '<p class="zxy_dt_panel_tip">正在播放：面料细节 / 版型展示 / 穿搭示范</p></div>';
    } else if (zxy_type === '图集') {
      const zxy_img = zxy_product ? zxy_imageUrl(zxy_product) : 'images/zxy_p1.jpg';
      zxy_el.panel.innerHTML =
        '<p class="zxy_dt_panel_title">商品图集（4 张）</p>' +
        '<div class="zxy_dt_gallery">' +
        '<img src="' + zxy_escapeHtml(zxy_img) + '" alt="图集1"><img src="' + zxy_escapeHtml(zxy_img) + '" alt="图集2">' +
        '<img src="' + zxy_escapeHtml(zxy_img) + '" alt="图集3"><img src="' + zxy_escapeHtml(zxy_img) + '" alt="图集4">' +
        '</div>';
    } else if (zxy_type === '尺码') {
      zxy_el.panel.innerHTML =
        '<p class="zxy_dt_panel_title">尺码参考表</p>' +
        '<table class="zxy_dt_size_table"><thead><tr><th>尺码</th><th>肩宽</th><th>胸围</th><th>衣长</th></tr></thead>' +
        '<tbody><tr><td>S</td><td>52</td><td>106</td><td>64</td></tr>' +
        '<tr><td>M</td><td>54</td><td>110</td><td>66</td></tr>' +
        '<tr><td>L</td><td>56</td><td>114</td><td>68</td></tr>' +
        '<tr><td>XL</td><td>58</td><td>118</td><td>70</td></tr></tbody></table>';
    }
    const zxy_show = ['视频', '图集', '尺码'].indexOf(zxy_type) >= 0;
    zxy_el.panel.hidden = !zxy_show;
    document.getElementById('zxy_dt_play').style.display = zxy_type === '视频' ? 'none' : 'flex';
  }

  /* ================= 详情渲染 ================= */
  function zxy_renderProduct(zxy_data) {
    const zxy_p = zxy_data.zxy_product;
    zxy_product = zxy_p;
    zxy_related = zxy_data.zxy_related || [];
    document.title = zxy_p.zxy_name + ' - 淘宝';
    zxy_el.name.textContent = zxy_p.zxy_name;
    zxy_el.topbarTitle.textContent = zxy_p.zxy_name;
    zxy_el.price.textContent = zxy_formatPrice(zxy_p.zxy_price);
    zxy_el.origin.textContent = '¥' + zxy_formatPrice(zxy_p.zxy_origin_price || zxy_p.zxy_price);
    zxy_el.sales.textContent = Number(zxy_p.zxy_sales || 0) + '人已买';
    zxy_el.desc.textContent = zxy_p.zxy_desc || '精选优质面料，版型宽松显瘦，秋冬内搭外穿都合适，支持7天无理由退换。';

    const zxy_img = zxy_imageUrl(zxy_p);
    [1, 2, 3].forEach(function (zxy_n) {
      document.getElementById('zxy_dt_slide_' + zxy_n).src = zxy_img;
    });
    document.getElementById('zxy_dt_detail_1').src = zxy_img;
    document.getElementById('zxy_dt_detail_2').src = zxy_img;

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

    zxy_renderRelated(zxy_related);
    zxy_renderFav();
    zxy_saveHistory();
  }

  function zxy_likeCard(zxy_p) {
    return (
      '<a class="zxy_dt_like_card" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
        '<div class="zxy_dt_like_pic"><img src="' + zxy_escapeHtml(zxy_imageUrl(zxy_p)) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '"></div>' +
        '<p>' + zxy_escapeHtml(zxy_p.zxy_name) + '</p>' +
        '<b>¥' + zxy_formatPrice(zxy_p.zxy_price) + '</b>' +
      '</a>'
    );
  }

  function zxy_renderRelated(zxy_list) {
    if (!zxy_list.length) {
      zxy_el.related.innerHTML = '';
      zxy_el.likeEmpty.hidden = false;
      zxy_el.likeEmpty.textContent = '暂无相关推荐，去频道逛逛吧～';
      return;
    }
    zxy_el.likeEmpty.hidden = true;
    zxy_el.related.innerHTML = zxy_list.map(zxy_likeCard).join('');
  }

  /* ================= 看了又看：关键词过滤 + 本地存储 ================= */
  function zxy_filterRelated() {
    const zxy_kw = zxy_el.likeSearch.value.trim().toLowerCase();
    if (!zxy_kw) {
      zxy_renderRelated(zxy_related);
      return;
    }
    const zxy_hit = zxy_related.filter(function (zxy_p) {
      return String(zxy_p.zxy_name).toLowerCase().indexOf(zxy_kw) >= 0;
    });
    if (!zxy_hit.length) {
      zxy_el.related.innerHTML = '';
      zxy_el.likeEmpty.hidden = false;
      zxy_el.likeEmpty.textContent = '没有匹配的推荐商品';
    } else {
      zxy_renderRelated(zxy_hit);
    }
  }

  function zxy_saveFilterHistory() {
    const zxy_kw = zxy_el.likeSearch.value.trim();
    if (!zxy_kw) return;
    try {
      const zxy_list = JSON.parse(localStorage.getItem(zxy_filterHistoryKey) || '[]') || [];
      const zxy_filtered = zxy_list.filter(function (zxy_item) { return zxy_item !== zxy_kw; });
      zxy_filtered.unshift(zxy_kw);
      localStorage.setItem(zxy_filterHistoryKey, JSON.stringify(zxy_filtered.slice(0, 10)));
    } catch (zxy_err) {
      console.error('[筛选历史写入失败]', zxy_err);
    }
  }

  /* ================= 滚动监听 ================= */
  function zxy_initScroll() {
    window.addEventListener('scroll', function () {
      const zxy_top = window.scrollY || document.documentElement.scrollTop;
      zxy_el.topbar.classList.toggle('zxy_show', zxy_top > 300);
      zxy_el.totop.classList.toggle('zxy_show', zxy_top > 500);
    }, { passive: true });
    zxy_el.totop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================= 规格弹层 + 表单校验 ================= */
  function zxy_openSpec(zxy_isBuy) {
    zxy_size = '';
    zxy_qty = 1;
    zxy_buyNow = !!zxy_isBuy;
    zxy_el.qtyInput.value = '1';
    zxy_el.formErr.textContent = '';
    document.querySelectorAll('#zxy_dt_sizes button').forEach(function (zxy_btn) {
      zxy_btn.classList.remove('zxy_active');
    });
    zxy_el.mask.hidden = false;
  }

  function zxy_closeSpec() {
    zxy_el.mask.hidden = true;
  }

  function zxy_initSpec() {
    document.querySelectorAll('#zxy_dt_sizes button').forEach(function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        zxy_size = zxy_btn.dataset.zxySize;
        document.querySelectorAll('#zxy_dt_sizes button').forEach(function (zxy_other) {
          zxy_other.classList.remove('zxy_active');
        });
        zxy_btn.classList.add('zxy_active');
        zxy_el.formErr.textContent = '';
      });
    });

    document.getElementById('zxy_dt_qty_minus').addEventListener('click', function () {
      zxy_qty = Math.max(1, zxy_qty - 1);
      zxy_el.qtyInput.value = String(zxy_qty);
    });

    document.getElementById('zxy_dt_qty_plus').addEventListener('click', function () {
      zxy_qty = Math.min(5, zxy_qty + 1);
      zxy_el.qtyInput.value = String(zxy_qty);
    });

    document.getElementById('zxy_dt_spec_cancel').addEventListener('click', zxy_closeSpec);

    zxy_el.mask.addEventListener('click', function (zxy_e) {
      if (zxy_e.target === zxy_el.mask) zxy_closeSpec();
    });

    document.getElementById('zxy_dt_spec_confirm').addEventListener('click', function () {
      if (!zxy_size) {
        zxy_el.formErr.textContent = '请先选择尺码';
        return;
      }
      if (zxy_qty < 1 || zxy_qty > 5) {
        zxy_el.formErr.textContent = '数量需在 1-5 之间';
        return;
      }
      zxy_addCart(zxy_product, zxy_qty);
      zxy_closeSpec();
      zxy_toast('已加入购物车：' + zxy_size + ' 码 × ' + zxy_qty);
      if (zxy_buyNow) {
        setTimeout(function () { location.href = 'cart.html'; }, 500);
      } else {
        zxy_buyNow = false;
      }
    });
  }

  /* ================= 接口加载与交互 ================= */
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

  function zxy_initEvents() {
    document.getElementById('zxy_dt_media_tabs').addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('button[data-zxy-media]');
      if (!zxy_btn) return;
      this.querySelectorAll('button').forEach(function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      zxy_renderMediaPanel(zxy_btn.dataset.zxyMedia);
    });

    document.getElementById('zxy_dt_play').addEventListener('click', function () {
      document.querySelector('#zxy_dt_media_tabs button[data-zxy-media="视频"]').click();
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
      zxy_openSpec(false);
    });

    document.getElementById('zxy_dt_buy').addEventListener('click', function () {
      if (!zxy_product) return;
      zxy_openSpec(true);
    });

    zxy_el.likeSearch.addEventListener('input', zxy_filterRelated);
    zxy_el.likeSearch.addEventListener('keydown', function (zxy_event) {
      if (zxy_event.key === 'Enter') {
        zxy_event.preventDefault();
        zxy_saveFilterHistory();
        zxy_filterRelated();
      }
    });
  }

  zxy_initCarousel();
  zxy_initParticles();
  zxy_initScroll();
  zxy_initSpec();
  zxy_initEvents();
  zxy_load();
})();
