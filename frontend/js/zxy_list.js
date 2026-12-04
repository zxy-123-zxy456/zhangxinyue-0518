/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 列表 / 搜索页脚本：分类切换、排序、关键字搜索（防抖）、分页、搜索历史本地存储
 */
(function () {
  const zxy_pageType = document.body.dataset.zxyPage || 'list';
  const ZXY_HISTORY_KEY = 'zxy_search_history';
  const zxy_state = {
    zxy_page: 1,
    zxy_pageSize: 8,
    zxy_categoryId: zxy_getQuery('zxy_categoryId'),
    zxy_keyword: zxy_getQuery('zxy_keyword'),
    zxy_sort: zxy_getQuery('zxy_sort') || 'sales',
    zxy_total: 0
  };

  const zxy_grid = document.getElementById('zxy_list_grid');
  const zxy_pager = document.getElementById('zxy_list_pager');
  const zxy_count = document.getElementById('zxy_list_count');
  const zxy_keywordInput = document.getElementById('zxy_list_keyword');
  const zxy_searchForm = document.getElementById('zxy_list_search_form');

  /* ---------- 搜索历史 ---------- */
  function zxy_getHistory() {
    try {
      const zxy_list = JSON.parse(localStorage.getItem(ZXY_HISTORY_KEY) || '[]');
      return Array.isArray(zxy_list) ? zxy_list : [];
    } catch (zxy_err) {
      return [];
    }
  }

  function zxy_addHistory(zxy_keyword) {
    const zxy_kw = String(zxy_keyword || '').trim();
    if (!zxy_kw) return;
    const zxy_list = zxy_getHistory().filter(function (zxy_item) {
      return zxy_item !== zxy_kw;
    });
    zxy_list.unshift(zxy_kw);
    localStorage.setItem(ZXY_HISTORY_KEY, JSON.stringify(zxy_list.slice(0, 8)));
    zxy_renderHistory();
  }

  function zxy_renderHistory() {
    const zxy_box = document.getElementById('zxy_search_history');
    if (!zxy_box) return;
    const zxy_list = zxy_getHistory();
    if (!zxy_list.length) {
      zxy_box.innerHTML = '<span>搜索历史：暂无，试试搜索「毛衣」</span>';
      return;
    }
    zxy_box.innerHTML =
      '<span>搜索历史：</span>' +
      zxy_list.map(function (zxy_kw) {
        return '<button class="zxy_history_chip" type="button" data-zxy-history="' + zxy_escapeHtml(zxy_kw) + '">' + zxy_escapeHtml(zxy_kw) + '</button>';
      }).join('') +
      '<button class="zxy_history_chip" type="button" data-zxy-clear-history style="color:#ff7a45;">清空</button>';
  }

  /* ---------- 渲染 ---------- */
  function zxy_syncUrl() {
    const zxy_params = {
      zxy_categoryId: zxy_state.zxy_categoryId,
      zxy_keyword: zxy_state.zxy_keyword,
      zxy_sort: zxy_state.zxy_sort,
      zxy_page: zxy_state.zxy_page > 1 ? zxy_state.zxy_page : ''
    };
    const zxy_target = (zxy_pageType === 'search' ? 'search.html' : 'list.html') + zxy_query(zxy_params);
    history.replaceState(null, '', zxy_target);
  }

  function zxy_showSkeleton() {
    zxy_grid.innerHTML = '<div class="zxy_skeleton"></div><div class="zxy_skeleton"></div><div class="zxy_skeleton"></div><div class="zxy_skeleton"></div>';
    zxy_pager.innerHTML = '';
    zxy_count.textContent = '正在加载商品…';
  }

  async function zxy_load() {
    zxy_showSkeleton();
    try {
      const zxy_data = await zxy_request(
        '/products' +
          zxy_query({
            zxy_categoryId: zxy_state.zxy_categoryId,
            zxy_keyword: zxy_state.zxy_keyword,
            zxy_sort: zxy_state.zxy_sort,
            zxy_page: zxy_state.zxy_page,
            zxy_pageSize: zxy_state.zxy_pageSize
          })
      );
      const zxy_list = zxy_data.zxy_list || [];
      zxy_state.zxy_total = zxy_data.zxy_total || 0;
      const zxy_totalPages = Math.max(1, Math.ceil(zxy_state.zxy_total / zxy_state.zxy_pageSize));

      if (!zxy_list.length) {
        zxy_grid.innerHTML = '<p class="zxy_empty" style="grid-column:1 / -1;">没有找到相关宝贝<br>换个关键词试试吧～</p>';
      } else {
        zxy_grid.innerHTML = zxy_list.map(zxy_productCardHtml).join('');
      }

      zxy_count.textContent =
        (zxy_state.zxy_keyword ? '“' + zxy_state.zxy_keyword + '” ' : '') +
        '共 ' + zxy_state.zxy_total + ' 件商品 · 第 ' + zxy_state.zxy_page + '/' + zxy_totalPages + ' 页';

      zxy_renderPager(zxy_totalPages);
      zxy_syncUrl();
      console.log('[列表] 第 ' + zxy_state.zxy_page + ' 页，共 ' + zxy_state.zxy_total + ' 条');
    } catch (zxy_err) {
      zxy_grid.innerHTML = '<p class="zxy_empty" style="grid-column:1 / -1;">加载失败：' + zxy_escapeHtml(zxy_err.message) + '</p>';
      zxy_count.textContent = '加载失败';
      zxy_toast('商品加载失败，请检查后端服务', 'error');
    }
  }

  function zxy_renderPager(zxy_totalPages) {
    let zxy_start = Math.max(1, zxy_state.zxy_page - 2);
    let zxy_end = Math.min(zxy_totalPages, zxy_start + 4);
    zxy_start = Math.max(1, zxy_end - 4);

    let zxy_html = '<button type="button" data-zxy-page="' + (zxy_state.zxy_page - 1) + '"' + (zxy_state.zxy_page === 1 ? ' disabled' : '') + '>上一页</button>';
    for (let zxy_i = zxy_start; zxy_i <= zxy_end; zxy_i++) {
      zxy_html += '<button type="button" data-zxy-page="' + zxy_i + '" class="' + (zxy_i === zxy_state.zxy_page ? 'zxy_active' : '') + '">' + zxy_i + '</button>';
    }
    zxy_html += '<button type="button" data-zxy-page="' + (zxy_state.zxy_page + 1) + '"' + (zxy_state.zxy_page === zxy_totalPages ? ' disabled' : '') + '>下一页</button>';
    zxy_html += '<span class="zxy_pager_info">第 ' + zxy_state.zxy_page + ' / ' + zxy_totalPages + ' 页</span>';
    zxy_pager.innerHTML = zxy_html;
  }

  /* ---------- 交互 ---------- */
  function zxy_initCats() {
    const zxy_tabs = document.getElementById('zxy_cat_tabs');
    if (!zxy_tabs) return;
    Array.prototype.forEach.call(zxy_tabs.querySelectorAll('[data-zxy-cat]'), function (zxy_btn) {
      if (String(zxy_btn.dataset.zxyCat) === String(zxy_state.zxy_categoryId || '')) {
        zxy_btn.classList.add('zxy_active');
      } else {
        zxy_btn.classList.remove('zxy_active');
      }
    });
    zxy_tabs.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-cat]');
      if (!zxy_btn) return;
      Array.prototype.forEach.call(zxy_tabs.querySelectorAll('[data-zxy-cat]'), function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      zxy_state.zxy_categoryId = zxy_btn.dataset.zxyCat;
      zxy_state.zxy_page = 1;
      zxy_load();
    });
  }

  function zxy_initSort() {
    const zxy_bar = document.getElementById('zxy_filter_bar');
    if (!zxy_bar) return;
    Array.prototype.forEach.call(zxy_bar.querySelectorAll('[data-zxy-sort]'), function (zxy_btn) {
      if (zxy_btn.dataset.zxySort === zxy_state.zxy_sort && zxy_btn.textContent === '综合') {
        zxy_btn.classList.add('zxy_active');
      }
    });
    zxy_bar.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-sort]');
      if (!zxy_btn) return;
      Array.prototype.forEach.call(zxy_bar.querySelectorAll('[data-zxy-sort]'), function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      zxy_state.zxy_sort = zxy_btn.dataset.zxySort;
      zxy_state.zxy_page = 1;
      zxy_load();
    });
  }

  function zxy_initPager() {
    zxy_pager.addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('[data-zxy-page]');
      if (!zxy_btn || zxy_btn.disabled) return;
      const zxy_targetPage = Number(zxy_btn.dataset.zxyPage);
      if (!zxy_targetPage || zxy_targetPage === zxy_state.zxy_page) return;
      zxy_state.zxy_page = zxy_targetPage;
      zxy_load();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function zxy_initSearch() {
    if (zxy_keywordInput) zxy_keywordInput.value = zxy_state.zxy_keyword || '';

    if (zxy_searchForm) {
      zxy_searchForm.addEventListener('submit', function (zxy_event) {
        zxy_event.preventDefault();
        const zxy_kw = zxy_keywordInput.value.trim();
        if (!zxy_kw) {
          zxy_toast('请输入搜索关键词', 'error');
          return;
        }
        zxy_state.zxy_keyword = zxy_kw;
        zxy_state.zxy_page = 1;
        if (zxy_pageType !== 'search') {
          location.href = 'search.html' + zxy_query({ zxy_keyword: zxy_kw });
          return;
        }
        zxy_addHistory(zxy_kw);
        zxy_load();
      });
    }

    // 搜索页：输入防抖实时过滤
    if (zxy_pageType === 'search' && zxy_keywordInput) {
      let zxy_timer = null;
      zxy_keywordInput.addEventListener('input', function () {
        clearTimeout(zxy_timer);
        zxy_timer = setTimeout(function () {
          zxy_state.zxy_keyword = zxy_keywordInput.value.trim();
          zxy_state.zxy_page = 1;
          if (zxy_state.zxy_keyword) zxy_addHistory(zxy_state.zxy_keyword);
          zxy_load();
        }, 420);
      });
    }

    const zxy_historyBox = document.getElementById('zxy_search_history');
    if (zxy_historyBox) {
      zxy_historyBox.addEventListener('click', function (zxy_event) {
        const zxy_clear = zxy_event.target.closest('[data-zxy-clear-history]');
        if (zxy_clear) {
          localStorage.removeItem(ZXY_HISTORY_KEY);
          zxy_renderHistory();
          zxy_toast('已清空搜索历史');
          return;
        }
        const zxy_chip = zxy_event.target.closest('[data-zxy-history]');
        if (!zxy_chip) return;
        zxy_state.zxy_keyword = zxy_chip.dataset.zxyHistory;
        zxy_state.zxy_page = 1;
        if (zxy_keywordInput) zxy_keywordInput.value = zxy_state.zxy_keyword;
        zxy_load();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    zxy_initShell();
    zxy_initCats();
    zxy_initSort();
    zxy_initPager();
    zxy_initSearch();
    zxy_renderHistory();
    zxy_load();
  });
})();
