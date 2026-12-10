/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 栏目/列表页脚本：分类筛选、商品卡片渲染、分页、双12倒计时、悬浮回到顶部
 */
(function () {
  const zxy_grid = document.getElementById('zxy_list_grid');
  const zxy_pager = document.getElementById('zxy_list_pager');
  const zxy_count = document.getElementById('zxy_list_count');

  const zxy_state = {
    zxy_categoryId: zxy_getQuery('zxy_categoryId') || '',
    zxy_keyword: zxy_getQuery('zxy_keyword') || '',
    zxy_page: Number(zxy_getQuery('zxy_page')) || 1,
    zxy_pageSize: 8,
    zxy_total: 0,
    zxy_totalPages: 1
  };

  /* ---------- 渲染商品卡片 ---------- */
  function zxy_cardHtml(zxy_p, zxy_index) {
    const zxy_price = zxy_formatPrice(zxy_p.zxy_price);
    const zxy_sales = Number(zxy_p.zxy_sales || 0);
    const zxy_salesText = zxy_sales >= 10000 ? (zxy_sales / 10000).toFixed(1) + '万' : zxy_sales;
    const zxy_hot = zxy_index === 0 ? '天天特价' : zxy_index === 1 ? '超值热销' : '限时直降';
    return (
      '<a class="zxy_ls_card" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
        '<div class="zxy_ls_pic"><img src="' + zxy_escapeHtml(zxy_imageUrl(zxy_p)) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '">' +
          (zxy_index % 3 === 2 ? '<span class="zxy_ls_ad">广告</span>' : '') +
        '</div>' +
        '<p class="zxy_ls_name">' + zxy_escapeHtml(zxy_p.zxy_name) + '</p>' +
        '<div class="zxy_ls_hotline"><b>' + zxy_hot + '</b><span>' + zxy_escapeHtml(zxy_p.zxy_category_name || '好物') + ' · 回头客10万+</span></div>' +
        '<div class="zxy_ls_price"><span>¥</span><b>' + zxy_price + '</b><span>券后价</span><i>' + zxy_salesText + '人付款</i></div>' +
        '<div class="zxy_ls_tags"><span>包邮</span><span class="zxy_ls_tag_plain">淘金币已抵0.08元</span></div>' +
        '<div class="zxy_ls_shop"><span>' + zxy_escapeHtml(zxy_p.zxy_category_name || '淘宝') + '优选店</span><i>进店 ›</i></div>' +
      '</a>'
    );
  }

  /* ---------- 分页 ---------- */
  function zxy_renderPager() {
    let zxy_html =
      '<button type="button" data-zxy-page="' + (zxy_state.zxy_page - 1) + '"' +
      (zxy_state.zxy_page === 1 ? ' disabled' : '') + '>上一页</button>';
    for (let zxy_i = 1; zxy_i <= zxy_state.zxy_totalPages; zxy_i++) {
      zxy_html +=
        '<button type="button" data-zxy-page="' + zxy_i + '" class="' +
        (zxy_i === zxy_state.zxy_page ? 'zxy_active' : '') + '">' + zxy_i + '</button>';
    }
    zxy_html +=
      '<button type="button" data-zxy-page="' + (zxy_state.zxy_page + 1) + '"' +
      (zxy_state.zxy_page === zxy_state.zxy_totalPages ? ' disabled' : '') + '>下一页</button>';
    zxy_html += '<span>共 ' + zxy_state.zxy_total + ' 件 · ' + zxy_state.zxy_totalPages + ' 页</span>';
    zxy_pager.innerHTML = zxy_html;
  }

  /* ---------- 加载列表 ---------- */
  async function zxy_load() {
    zxy_count.textContent = '正在加载商品…';
    try {
      let zxy_data = await zxy_request(
        '/products' +
          zxy_query({
            zxy_keyword: zxy_state.zxy_keyword,
            zxy_categoryId: zxy_state.zxy_categoryId,
            zxy_page: zxy_state.zxy_page,
            zxy_pageSize: zxy_state.zxy_pageSize,
            zxy_sort: 'sales'
          })
      );
      // 关键词无结果时兜底展示热销商品，避免搜索后出现空白页
      if (!zxy_data.zxy_total && zxy_state.zxy_keyword) {
        zxy_state.zxy_keyword = '';
        zxy_data = await zxy_request(
          '/products' +
            zxy_query({
              zxy_categoryId: zxy_state.zxy_categoryId,
              zxy_page: zxy_state.zxy_page,
              zxy_pageSize: zxy_state.zxy_pageSize,
              zxy_sort: 'sales'
            })
        );
      }
      zxy_state.zxy_total = zxy_data.zxy_total;
      zxy_state.zxy_totalPages = Math.max(1, Math.ceil(zxy_data.zxy_total / zxy_state.zxy_pageSize));
      zxy_grid.innerHTML = (zxy_data.zxy_list || []).map(zxy_cardHtml).join('');
      zxy_count.textContent =
        '共 ' + zxy_state.zxy_total + ' 件商品 · 第 ' + zxy_state.zxy_page + '/' + zxy_state.zxy_totalPages + ' 页';
      zxy_renderPager();
      console.log('[列表] 第 ' + zxy_state.zxy_page + ' 页，共 ' + zxy_state.zxy_total + ' 条');
    } catch (zxy_err) {
      zxy_count.textContent = '加载失败：' + zxy_err.message;
      zxy_grid.innerHTML = '';
    }
  }

  /* ---------- 分类筛选 ---------- */
  function zxy_initChips() {
    const zxy_chips = document.querySelectorAll('#zxy_ls_chips .zxy_ls_chip');
    Array.prototype.forEach.call(zxy_chips, function (zxy_btn) {
      if (String(zxy_btn.dataset.zxyCat) === String(zxy_state.zxy_categoryId)) {
        zxy_btn.classList.add('zxy_active');
      }
      zxy_btn.addEventListener('click', function () {
        const zxy_cat = zxy_btn.dataset.zxyCat;
        const zxy_isSame = zxy_btn.classList.contains('zxy_active');
        Array.prototype.forEach.call(zxy_chips, function (zxy_other) {
          zxy_other.classList.remove('zxy_active');
        });
        zxy_state.zxy_categoryId = zxy_isSame ? '' : zxy_cat;
        if (!zxy_isSame) zxy_btn.classList.add('zxy_active');
        zxy_state.zxy_page = 1;
        const zxy_url =
          'list.html' +
          zxy_query({ zxy_categoryId: zxy_state.zxy_categoryId });
        history.replaceState(null, '', zxy_url);
        zxy_load();
      });
    });

    zxy_pager.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('button[data-zxy-page]');
      if (!zxy_btn || zxy_btn.disabled) return;
      const zxy_page = Number(zxy_btn.dataset.zxyPage);
      if (zxy_page < 1 || zxy_page > zxy_state.zxy_totalPages || zxy_page === zxy_state.zxy_page) return;
      zxy_state.zxy_page = zxy_page;
      zxy_load();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 双12倒计时 ---------- */
  function zxy_initCountdown() {
    const zxy_box = document.getElementById('zxy_ls_countdown');
    let zxy_left = 4 * 3600 + 4 * 60 + 32;
    setInterval(function () {
      zxy_left = zxy_left > 0 ? zxy_left - 1 : 24 * 3600;
      const zxy_h = String(Math.floor(zxy_left / 3600)).padStart(2, '0');
      const zxy_m = String(Math.floor((zxy_left % 3600) / 60)).padStart(2, '0');
      const zxy_s = String(zxy_left % 60).padStart(2, '0');
      zxy_box.innerHTML = '<b>' + zxy_h + '</b><em>:</em><b>' + zxy_m + '</b><em>:</em><b>' + zxy_s + '</b>';
    }, 1000);
  }

  /* ---------- 其他交互 ---------- */
  function zxy_initMisc() {
    document.getElementById('zxy_ls_coupon').addEventListener('click', function () {
      zxy_toast('已领取 535 元双12购物券');
    });
    document.getElementById('zxy_ls_filter').addEventListener('click', function () {
      zxy_toast('已按销量为你筛选好物');
    });
    document.getElementById('zxy_ls_contact').addEventListener('click', function () {
      zxy_toast('客服小蜜正在赶来～');
    });
    document.getElementById('zxy_ls_top').addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 关键词搜索过滤 ---------- */
  function zxy_initSearch() {
    const zxy_input = document.getElementById('zxy_ls_search_input');
    const zxy_btn = document.getElementById('zxy_ls_search_btn');
    if (!zxy_input || !zxy_btn) return;

    zxy_input.value = zxy_state.zxy_keyword;

    function zxy_doSearch() {
      zxy_state.zxy_keyword = zxy_input.value.trim();
      zxy_state.zxy_page = 1;
      console.log('[列表搜索] 关键词：' + (zxy_state.zxy_keyword || '（空，显示全部）'));
      zxy_load();
    }

    zxy_input.addEventListener('keydown', function (zxy_event) {
      if (zxy_event.key === 'Enter') {
        zxy_event.preventDefault();
        zxy_doSearch();
      }
    });
    zxy_btn.addEventListener('click', zxy_doSearch);
  }

  zxy_initChips();
  zxy_initSearch();
  zxy_initCountdown();
  zxy_initMisc();
  zxy_load();
})();
