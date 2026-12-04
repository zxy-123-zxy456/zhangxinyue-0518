/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  首页脚本：分类、秒杀、热销榜、倒计时
*/
var zxy_flashTimer = null;

async function zxy_loadCategories() {
  var zxy_grid = document.getElementById('zxy_category_grid');
  try {
    var zxy_data = await zxy_request('/categories');
    var zxy_list = zxy_data.zxy_list || [];
    zxy_grid.innerHTML = zxy_list
      .map(function (zxy_c) {
        return (
          '<a class="zxy_category_item" href="list.html?zxy_categoryId=' + zxy_c.zxy_id + '">' +
          '<i class="zxy_icon ' + zxy_escapeHtml(zxy_c.zxy_icon || 'zxy_icon-tushu') + '"></i>' +
          '<span class="zxy_category_name">' + zxy_escapeHtml(zxy_c.zxy_name) + '</span>' +
          '<span class="zxy_category_count">' + zxy_c.zxy_count + ' 件商品</span>' +
          '</a>'
        );
      })
      .join('');
  } catch (zxy_err) {
    console.error('[首页分类加载失败]', zxy_err);
    zxy_grid.innerHTML = '<div class="zxy_empty" style="grid-column:1/-1">分类加载失败</div>';
  }
}

async function zxy_loadFlash() {
  var zxy_box = document.getElementById('zxy_flash_list');
  try {
    var zxy_data = await zxy_request('/products' + zxy_query({ zxy_sort: 'price_asc', zxy_page: 1, zxy_pageSize: 4 }));
    zxy_box.innerHTML = (zxy_data.zxy_list || []).map(zxy_productCardHtml).join('');
  } catch (zxy_err) {
    console.error('[首页秒杀加载失败]', zxy_err);
    zxy_box.innerHTML = '<div class="zxy_empty" style="grid-column:1/-1">商品加载失败</div>';
  }
}

async function zxy_loadHot() {
  var zxy_box = document.getElementById('zxy_hot_list');
  try {
    var zxy_data = await zxy_request('/products' + zxy_query({ zxy_sort: 'sales', zxy_page: 1, zxy_pageSize: 8 }));
    zxy_box.innerHTML = (zxy_data.zxy_list || []).map(zxy_productCardHtml).join('');
  } catch (zxy_err) {
    console.error('[首页热销加载失败]', zxy_err);
    zxy_box.innerHTML = '<div class="zxy_empty" style="grid-column:1/-1">商品加载失败</div>';
  }
}

function zxy_startCountdown() {
  var zxy_el = document.getElementById('zxy_flash_countdown');
  if (!zxy_el) return;
  function zxy_tick() {
    var zxy_now = new Date();
    var zxy_end = new Date(zxy_now.getFullYear(), zxy_now.getMonth(), zxy_now.getDate() + 1, 0, 0, 0);
    var zxy_diff = Math.max(0, Math.floor((zxy_end - zxy_now) / 1000));
    var zxy_h = String(Math.floor(zxy_diff / 3600)).padStart(2, '0');
    var zxy_m = String(Math.floor((zxy_diff % 3600) / 60)).padStart(2, '0');
    var zxy_s = String(zxy_diff % 60).padStart(2, '0');
    zxy_el.textContent = zxy_h + ':' + zxy_m + ':' + zxy_s;
  }
  zxy_tick();
  clearInterval(zxy_flashTimer);
  zxy_flashTimer = setInterval(zxy_tick, 1000);
}

document.addEventListener('DOMContentLoaded', function () {
  zxy_initShell('index');
  zxy_loadCategories();
  zxy_loadFlash();
  zxy_loadHot();
  zxy_startCountdown();
});
