/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  商品列表 / 搜索页脚本：分类筛选、关键字、排序、分页
*/
var zxy_shopState = {
  zxy_keyword: zxy_getQuery('zxy_keyword'),
  zxy_categoryId: zxy_getQuery('zxy_categoryId'),
  zxy_sort: 'sales',
  zxy_page: Number(zxy_getQuery('zxy_page')) || 1,
  zxy_pageSize: 8,
  zxy_total: 0,
  zxy_categories: []
};

function zxy_isSearchPage() {
  return document.body.dataset.zxyPage === 'search';
}

async function zxy_loadCategoryChips() {
  var zxy_box = document.getElementById('zxy_category_chips');
  try {
    var zxy_data = await zxy_request('/categories');
    zxy_shopState.zxy_categories = zxy_data.zxy_list || [];
    var zxy_html = '<button type="button" class="zxy_chip' + (!zxy_shopState.zxy_categoryId ? ' zxy_chip_active' : '') + '" data-zxy-cat="">全部</button>';
    zxy_html += zxy_shopState.zxy_categories
      .map(function (zxy_c) {
        var zxy_active = String(zxy_shopState.zxy_categoryId) === String(zxy_c.zxy_id) ? ' zxy_chip_active' : '';
        return '<button type="button" class="zxy_chip' + zxy_active + '" data-zxy-cat="' + zxy_c.zxy_id + '">' + zxy_escapeHtml(zxy_c.zxy_name) + '</button>';
      })
      .join('');
    zxy_box.innerHTML = zxy_html;

    zxy_box.addEventListener('click', function (zxy_e) {
      var zxy_btn = zxy_e.target.closest('.zxy_chip');
      if (!zxy_btn) return;
      zxy_shopState.zxy_categoryId = zxy_btn.dataset.zxyCat;
      zxy_shopState.zxy_page = 1;
      zxy_loadProducts();
    });
  } catch (zxy_err) {
    console.error('[分类筛选加载失败]', zxy_err);
  }
}

function zxy_renderPager() {
  var zxy_pager = document.getElementById('zxy_list_pager');
  var zxy_pages = Math.max(1, Math.ceil(zxy_shopState.zxy_total / zxy_shopState.zxy_pageSize));
  var zxy_cur = zxy_shopState.zxy_page;
  var zxy_html = '<button type="button" data-zxy-page="' + (zxy_cur - 1) + '"' + (zxy_cur <= 1 ? ' disabled' : '') + '>上一页</button>';

  var zxy_start = Math.max(1, zxy_cur - 2);
  var zxy_end = Math.min(zxy_pages, zxy_start + 4);
  zxy_start = Math.max(1, zxy_end - 4);
  for (var zxy_i = zxy_start; zxy_i <= zxy_end; zxy_i++) {
    zxy_html += '<button type="button" data-zxy-page="' + zxy_i + '" class="' + (zxy_i === zxy_cur ? 'zxy_active' : '') + '">' + zxy_i + '</button>';
  }
  zxy_html += '<button type="button" data-zxy-page="' + (zxy_cur + 1) + '"' + (zxy_cur >= zxy_pages ? ' disabled' : '') + '>下一页</button>';
  zxy_html += '<span class="zxy_pager_info">第 ' + zxy_cur + ' / ' + zxy_pages + ' 页</span>';
  zxy_pager.innerHTML = zxy_html;

  zxy_pager.onclick = function (zxy_e) {
    var zxy_btn = zxy_e.target.closest('button[data-zxy-page]');
    if (!zxy_btn || zxy_btn.disabled) return;
    zxy_shopState.zxy_page = Number(zxy_btn.dataset.zxyPage);
    zxy_loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

async function zxy_loadProducts() {
  var zxy_grid = document.getElementById('zxy_list_grid');
  var zxy_count = document.getElementById('zxy_list_count');
  zxy_grid.innerHTML = '<div class="zxy_loading" style="grid-column:1/-1">正在加载商品…</div>';

  if (zxy_shopState.zxy_categoryId) {
    var zxy_cat = zxy_shopState.zxy_categories.find(function (zxy_c) {
      return String(zxy_c.zxy_id) === String(zxy_shopState.zxy_categoryId);
    });
    if (zxy_cat) {
      document.getElementById('zxy_list_title').textContent = zxy_cat.zxy_name + ' 分类商品';
    }
  }

  try {
    var zxy_data = await zxy_request(
      '/products' +
        zxy_query({
          zxy_keyword: zxy_shopState.zxy_keyword,
          zxy_categoryId: zxy_shopState.zxy_categoryId,
          zxy_sort: zxy_shopState.zxy_sort,
          zxy_page: zxy_shopState.zxy_page,
          zxy_pageSize: zxy_shopState.zxy_pageSize
        })
    );
    zxy_shopState.zxy_total = zxy_data.zxy_total;
    zxy_count.textContent = '共 ' + zxy_data.zxy_total + ' 件商品';
    if (!zxy_data.zxy_list.length) {
      zxy_grid.innerHTML =
        '<div class="zxy_empty" style="grid-column:1/-1"><i class="zxy_icon zxy_icon-faxian"></i>没有找到符合条件的商品，换个关键字试试</div>';
    } else {
      zxy_grid.innerHTML = zxy_data.zxy_list.map(zxy_productCardHtml).join('');
    }
    zxy_renderPager();

    // 同步分类高亮
    document.querySelectorAll('#zxy_category_chips .zxy_chip').forEach(function (zxy_chip) {
      zxy_chip.classList.toggle(
        'zxy_chip_active',
        String(zxy_chip.dataset.zxyCat || '') === String(zxy_shopState.zxy_categoryId || '')
      );
    });
  } catch (zxy_err) {
    console.error('[商品列表加载失败]', zxy_err);
    zxy_grid.innerHTML = '<div class="zxy_empty" style="grid-column:1/-1">商品加载失败：' + zxy_escapeHtml(zxy_err.message) + '</div>';
  }
}

function zxy_bindShopEvents() {
  document.getElementById('zxy_list_search_form').addEventListener('submit', function (zxy_e) {
    zxy_e.preventDefault();
    zxy_shopState.zxy_keyword = document.getElementById('zxy_list_keyword').value.trim();
    zxy_shopState.zxy_page = 1;
    zxy_loadProducts();
  });

  document.getElementById('zxy_list_sort').addEventListener('change', function (zxy_e) {
    zxy_shopState.zxy_sort = zxy_e.target.value;
    zxy_shopState.zxy_page = 1;
    zxy_loadProducts();
  });
}

document.addEventListener('DOMContentLoaded', function () {
  zxy_initShell(zxy_isSearchPage() ? 'search' : 'list');

  var zxy_input = document.getElementById('zxy_list_keyword');
  var zxy_headerInput = document.getElementById('zxy_header_keyword');
  if (zxy_shopState.zxy_keyword) {
    zxy_input.value = zxy_shopState.zxy_keyword;
    if (zxy_headerInput) zxy_headerInput.value = zxy_shopState.zxy_keyword;
    if (zxy_isSearchPage()) {
      document.getElementById('zxy_list_title').textContent = '搜索「' + zxy_shopState.zxy_keyword + '」';
      document.title = '淘宝商城 - 搜索：' + zxy_shopState.zxy_keyword;
    }
  }

  zxy_bindShopEvents();
  zxy_loadCategoryChips();
  zxy_loadProducts();
});
