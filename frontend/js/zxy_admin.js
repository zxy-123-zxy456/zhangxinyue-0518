/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  后台管理脚本：登录鉴权、仪表盘 Canvas 图表、商品/用户/订单 CRUD、搜索与分页
*/
var zxy_categoriesCache = [];
var zxy_statsCache = null;
var zxy_productState = { zxy_keyword: '', zxy_categoryId: '', zxy_page: 1, zxy_pageSize: 8, zxy_total: 0 };
var zxy_userState = { zxy_keyword: '', zxy_page: 1, zxy_pageSize: 8, zxy_total: 0 };
var zxy_categoryState = { zxy_keyword: '', zxy_page: 1, zxy_pageSize: 8, zxy_total: 0 };
var zxy_orderState = { zxy_keyword: '', zxy_status: '', zxy_page: 1, zxy_pageSize: 8, zxy_total: 0 };

/* ================= Canvas 图表工具 ================= */
function zxy_prepareCanvas(zxy_canvas) {
  var zxy_rect = zxy_canvas.getBoundingClientRect();
  if (!zxy_rect.width || !zxy_rect.height) return null;
  var zxy_dpr = window.devicePixelRatio || 1;
  zxy_canvas.width = Math.round(zxy_rect.width * zxy_dpr);
  zxy_canvas.height = Math.round(zxy_rect.height * zxy_dpr);
  var zxy_ctx = zxy_canvas.getContext('2d');
  zxy_ctx.setTransform(zxy_dpr, 0, 0, zxy_dpr, 0, 0);
  return { zxy_ctx: zxy_ctx, zxy_w: zxy_rect.width, zxy_h: zxy_rect.height };
}

function zxy_drawGrid(zxy_ctx, zxy_w, zxy_h, zxy_pad, zxy_max) {
  zxy_ctx.strokeStyle = '#eef0f5';
  zxy_ctx.fillStyle = '#98a2b3';
  zxy_ctx.font = '10px sans-serif';
  zxy_ctx.lineWidth = 1;
  for (var zxy_i = 0; zxy_i <= 4; zxy_i++) {
    var zxy_y = zxy_pad.t + ((zxy_h - zxy_pad.t - zxy_pad.b) * zxy_i) / 4;
    zxy_ctx.beginPath();
    zxy_ctx.moveTo(zxy_pad.l, zxy_y);
    zxy_ctx.lineTo(zxy_w - zxy_pad.r, zxy_y);
    zxy_ctx.stroke();
    var zxy_val = Math.round(zxy_max * (1 - zxy_i / 4));
    zxy_ctx.textAlign = 'right';
    zxy_ctx.fillText(String(zxy_val), zxy_pad.l - 6, zxy_y + 3);
  }
}

function zxy_drawBar(zxy_canvas, zxy_data) {
  var zxy_conf = zxy_prepareCanvas(zxy_canvas);
  if (!zxy_conf) return;
  var zxy_ctx = zxy_conf.zxy_ctx;
  var zxy_w = zxy_conf.zxy_w;
  var zxy_h = zxy_conf.zxy_h;
  var zxy_pad = { l: 46, r: 14, t: 18, b: 44 };
  var zxy_max = Math.max.apply(null, zxy_data.map(function (zxy_d) { return zxy_d.zxy_value; }).concat([1]));
  zxy_drawGrid(zxy_ctx, zxy_w, zxy_h, zxy_pad, zxy_max);

  var zxy_plotW = zxy_w - zxy_pad.l - zxy_pad.r;
  var zxy_plotH = zxy_h - zxy_pad.t - zxy_pad.b;
  var zxy_slot = zxy_plotW / Math.max(zxy_data.length, 1);
  var zxy_barW = Math.min(34, zxy_slot * 0.5);

  zxy_data.forEach(function (zxy_item, zxy_index) {
    var zxy_ratio = zxy_item.zxy_value / zxy_max;
    var zxy_barH = Math.max(zxy_ratio * zxy_plotH, zxy_item.zxy_value > 0 ? 3 : 0);
    var zxy_x = zxy_pad.l + zxy_slot * zxy_index + (zxy_slot - zxy_barW) / 2;
    var zxy_y = zxy_pad.t + zxy_plotH - zxy_barH;

    var zxy_grad = zxy_ctx.createLinearGradient(0, zxy_y, 0, zxy_pad.t + zxy_plotH);
    zxy_grad.addColorStop(0, '#ff8a00');
    zxy_grad.addColorStop(1, '#ff5000');
    zxy_ctx.fillStyle = zxy_grad;
    zxy_ctx.beginPath();
    var zxy_r = Math.min(5, zxy_barW / 2);
    zxy_ctx.moveTo(zxy_x, zxy_y + zxy_barH);
    zxy_ctx.lineTo(zxy_x, zxy_y + zxy_r);
    zxy_ctx.quadraticCurveTo(zxy_x, zxy_y, zxy_x + zxy_r, zxy_y);
    zxy_ctx.lineTo(zxy_x + zxy_barW - zxy_r, zxy_y);
    zxy_ctx.quadraticCurveTo(zxy_x + zxy_barW, zxy_y, zxy_x + zxy_barW, zxy_y + zxy_r);
    zxy_ctx.lineTo(zxy_x + zxy_barW, zxy_y + zxy_barH);
    zxy_ctx.closePath();
    zxy_ctx.fill();

    zxy_ctx.fillStyle = '#667085';
    zxy_ctx.font = '10px sans-serif';
    zxy_ctx.textAlign = 'center';
    var zxy_label = zxy_item.zxy_label.length > 4 ? zxy_item.zxy_label.slice(0, 4) : zxy_item.zxy_label;
    zxy_ctx.fillText(zxy_label, zxy_x + zxy_barW / 2, zxy_h - zxy_pad.b + 16);
    if (zxy_item.zxy_value > 0) {
      zxy_ctx.fillStyle = '#ff5000';
      zxy_ctx.fillText(String(Math.round(zxy_item.zxy_value)), zxy_x + zxy_barW / 2, zxy_y - 5);
    }
  });
}

function zxy_drawLine(zxy_canvas, zxy_data) {
  var zxy_conf = zxy_prepareCanvas(zxy_canvas);
  if (!zxy_conf) return;
  var zxy_ctx = zxy_conf.zxy_ctx;
  var zxy_w = zxy_conf.zxy_w;
  var zxy_h = zxy_conf.zxy_h;
  var zxy_pad = { l: 56, r: 18, t: 22, b: 40 };
  var zxy_max = Math.max.apply(null, zxy_data.map(function (zxy_d) { return zxy_d.zxy_amount; }).concat([1]));
  zxy_drawGrid(zxy_ctx, zxy_w, zxy_h, zxy_pad, zxy_max);

  var zxy_plotW = zxy_w - zxy_pad.l - zxy_pad.r;
  var zxy_plotH = zxy_h - zxy_pad.t - zxy_pad.b;
  var zxy_points = zxy_data.map(function (zxy_item, zxy_index) {
    var zxy_x = zxy_data.length === 1 ? zxy_pad.l + zxy_plotW / 2 : zxy_pad.l + (zxy_plotW * zxy_index) / (zxy_data.length - 1);
    var zxy_y = zxy_pad.t + zxy_plotH - (zxy_item.zxy_amount / zxy_max) * zxy_plotH;
    return { zxy_x: zxy_x, zxy_y: zxy_y, zxy_item: zxy_item };
  });

  if (!zxy_points.length) return;

  var zxy_area = zxy_ctx.createLinearGradient(0, zxy_pad.t, 0, zxy_pad.t + zxy_plotH);
  zxy_area.addColorStop(0, 'rgba(255, 80, 0, 0.28)');
  zxy_area.addColorStop(1, 'rgba(255, 80, 0, 0.02)');
  zxy_ctx.beginPath();
  zxy_ctx.moveTo(zxy_points[0].zxy_x, zxy_pad.t + zxy_plotH);
  zxy_points.forEach(function (zxy_p) {
    zxy_ctx.lineTo(zxy_p.zxy_x, zxy_p.zxy_y);
  });
  zxy_ctx.lineTo(zxy_points[zxy_points.length - 1].zxy_x, zxy_pad.t + zxy_plotH);
  zxy_ctx.closePath();
  zxy_ctx.fillStyle = zxy_area;
  zxy_ctx.fill();

  zxy_ctx.beginPath();
  zxy_points.forEach(function (zxy_p, zxy_index) {
    if (zxy_index === 0) zxy_ctx.moveTo(zxy_p.zxy_x, zxy_p.zxy_y);
    else zxy_ctx.lineTo(zxy_p.zxy_x, zxy_p.zxy_y);
  });
  zxy_ctx.strokeStyle = '#ff5000';
  zxy_ctx.lineWidth = 2.5;
  zxy_ctx.lineJoin = 'round';
  zxy_ctx.stroke();

  zxy_points.forEach(function (zxy_p) {
    zxy_ctx.beginPath();
    zxy_ctx.arc(zxy_p.zxy_x, zxy_p.zxy_y, 4, 0, Math.PI * 2);
    zxy_ctx.fillStyle = '#fff';
    zxy_ctx.fill();
    zxy_ctx.lineWidth = 2.5;
    zxy_ctx.strokeStyle = '#ff5000';
    zxy_ctx.stroke();

    zxy_ctx.fillStyle = '#667085';
    zxy_ctx.font = '10px sans-serif';
    zxy_ctx.textAlign = 'center';
    zxy_ctx.fillText(zxy_p.zxy_item.zxy_label.slice(2), zxy_p.zxy_x, zxy_h - zxy_pad.b + 16);
    zxy_ctx.fillStyle = '#ff5000';
    zxy_ctx.fillText('¥' + Math.round(zxy_p.zxy_item.zxy_amount), zxy_p.zxy_x, zxy_p.zxy_y - 10);
  });
}

function zxy_drawDonut(zxy_canvas, zxy_data) {
  var zxy_conf = zxy_prepareCanvas(zxy_canvas);
  if (!zxy_conf) return;
  var zxy_ctx = zxy_conf.zxy_ctx;
  var zxy_w = zxy_conf.zxy_w;
  var zxy_h = zxy_conf.zxy_h;
  var zxy_colors = ['#ff5000', '#ff9000', '#3d7eff', '#16a05a', '#7d4bff', '#98a2b3'];
  var zxy_total = zxy_data.reduce(function (zxy_sum, zxy_d) { return zxy_sum + zxy_d.zxy_value; }, 0);

  var zxy_cx = zxy_w / 2;
  var zxy_cy = zxy_h * 0.4;
  var zxy_radius = Math.min(zxy_w, zxy_h) * 0.27;
  var zxy_inner = zxy_radius * 0.62;
  var zxy_start = -Math.PI / 2;

  if (zxy_total === 0) {
    zxy_ctx.beginPath();
    zxy_ctx.arc(zxy_cx, zxy_cy, (zxy_radius + zxy_inner) / 2, 0, Math.PI * 2);
    zxy_ctx.strokeStyle = '#eef0f5';
    zxy_ctx.lineWidth = zxy_radius - zxy_inner;
    zxy_ctx.stroke();
  } else {
    zxy_data.forEach(function (zxy_item, zxy_index) {
      var zxy_angle = (zxy_item.zxy_value / zxy_total) * Math.PI * 2;
      zxy_ctx.beginPath();
      zxy_ctx.arc(zxy_cx, zxy_cy, zxy_radius, zxy_start, zxy_start + zxy_angle);
      zxy_ctx.arc(zxy_cx, zxy_cy, zxy_inner, zxy_start + zxy_angle, zxy_start, true);
      zxy_ctx.closePath();
      zxy_ctx.fillStyle = zxy_colors[zxy_index % zxy_colors.length];
      zxy_ctx.fill();
      zxy_start += zxy_angle;
    });
  }

  zxy_ctx.fillStyle = '#1d2939';
  zxy_ctx.font = '700 18px sans-serif';
  zxy_ctx.textAlign = 'center';
  zxy_ctx.fillText(String(zxy_total), zxy_cx, zxy_cy + 2);
  zxy_ctx.fillStyle = '#98a2b3';
  zxy_ctx.font = '11px sans-serif';
  zxy_ctx.fillText('订单总数', zxy_cx, zxy_cy + 18);

  // 图例
  var zxy_legendY = zxy_h - 58;
  zxy_data.forEach(function (zxy_item, zxy_index) {
    var zxy_col = zxy_index % 2;
    var zxy_row = Math.floor(zxy_index / 2);
    var zxy_lx = 18 + zxy_col * (zxy_w / 2);
    var zxy_ly = zxy_legendY + zxy_row * 18;
    zxy_ctx.fillStyle = zxy_colors[zxy_index % zxy_colors.length];
    zxy_ctx.beginPath();
    zxy_ctx.arc(zxy_lx + 4, zxy_ly - 4, 4, 0, Math.PI * 2);
    zxy_ctx.fill();
    zxy_ctx.fillStyle = '#667085';
    zxy_ctx.font = '11px sans-serif';
    zxy_ctx.textAlign = 'left';
    zxy_ctx.fillText(zxy_statusText(zxy_item.zxy_label) + ' ' + zxy_item.zxy_value, zxy_lx + 14, zxy_ly);
  });
}

/* ================= 仪表盘 ================= */
function zxy_renderStats(zxy_data) {
  var zxy_overview = zxy_data.zxy_overview;
  document.getElementById('zxy_stat_grid').innerHTML =
    '<div class="zxy_stat_card"><div class="zxy_stat_icon"><i class="zxy_icon zxy_icon-shouji"></i></div><div><div class="zxy_stat_value">' +
    zxy_overview.zxy_userCount + '</div><div class="zxy_stat_label">注册用户</div></div></div>' +
    '<div class="zxy_stat_card"><div class="zxy_stat_icon zxy_stat_icon_blue"><i class="zxy_icon zxy_icon-tushu"></i></div><div><div class="zxy_stat_value">' +
    zxy_overview.zxy_productCount + '</div><div class="zxy_stat_label">在库商品</div></div></div>' +
    '<div class="zxy_stat_card"><div class="zxy_stat_icon zxy_stat_icon_green"><i class="zxy_icon zxy_icon-kabao"></i></div><div><div class="zxy_stat_value">' +
    zxy_overview.zxy_orderCount + '</div><div class="zxy_stat_label">累计订单</div></div></div>' +
    '<div class="zxy_stat_card"><div class="zxy_stat_icon zxy_stat_icon_purple"><i class="zxy_icon zxy_icon-dianzan"></i></div><div><div class="zxy_stat_value">¥' +
    zxy_formatPrice(zxy_overview.zxy_totalAmount) + '</div><div class="zxy_stat_label">成交总额</div></div></div>';

  zxy_drawBar(document.getElementById('zxy_chart_category'), zxy_data.zxy_salesByCategory);
  zxy_drawDonut(document.getElementById('zxy_chart_status'), zxy_data.zxy_orderStatus);
  zxy_drawLine(document.getElementById('zxy_chart_monthly'), zxy_data.zxy_monthlyOrders);

  document.getElementById('zxy_top_products').innerHTML = zxy_data.zxy_topProducts
    .map(function (zxy_p) {
      return (
        '<tr><td><img class="zxy_table_img" src="' + zxy_escapeHtml(zxy_p.zxy_image || 'images/zxy_p1.jpg') + '" alt="商品"></td>' +
        '<td class="zxy_table_name" title="' + zxy_escapeHtml(zxy_p.zxy_name) + '">' + zxy_escapeHtml(zxy_p.zxy_name) + '</td>' +
        '<td>¥' + zxy_formatPrice(zxy_p.zxy_price) + '</td><td>' + zxy_p.zxy_sales + '</td></tr>'
      );
    })
    .join('');
}

async function zxy_loadDashboard() {
  try {
    zxy_statsCache = await zxy_request('/admin/stats');
    zxy_renderStats(zxy_statsCache);
  } catch (zxy_err) {
    console.error('[仪表盘加载失败]', zxy_err);
    zxy_toast(zxy_err.message, 'error');
  }
}

/* ================= 通用分页 ================= */
function zxy_renderPager(zxy_pagerId, zxy_state, zxy_callback) {
  var zxy_pager = document.getElementById(zxy_pagerId);
  var zxy_pages = Math.max(1, Math.ceil(zxy_state.zxy_total / zxy_state.zxy_pageSize));
  var zxy_html = '<button type="button" data-zxy-page="' + (zxy_state.zxy_page - 1) + '"' + (zxy_state.zxy_page <= 1 ? ' disabled' : '') + '>上一页</button>';
  for (var zxy_i = 1; zxy_i <= zxy_pages; zxy_i++) {
    zxy_html += '<button type="button" data-zxy-page="' + zxy_i + '" class="' + (zxy_i === zxy_state.zxy_page ? 'zxy_active' : '') + '">' + zxy_i + '</button>';
  }
  zxy_html += '<button type="button" data-zxy-page="' + (zxy_state.zxy_page + 1) + '"' + (zxy_state.zxy_page >= zxy_pages ? ' disabled' : '') + '>下一页</button>';
  zxy_html += '<span class="zxy_pager_info">共 ' + zxy_state.zxy_total + ' 条</span>';
  zxy_pager.innerHTML = zxy_html;
  zxy_pager.querySelectorAll('button[data-zxy-page]').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      if (zxy_btn.disabled) return;
      zxy_state.zxy_page = Number(zxy_btn.dataset.zxyPage);
      zxy_callback();
    });
  });
}

/* ================= 商品管理 ================= */
async function zxy_loadProducts() {
  var zxy_tbody = document.getElementById('zxy_admin_product_rows');
  zxy_tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#98a2b3">加载中…</td></tr>';
  try {
    var zxy_data = await zxy_request(
      '/admin/products' +
        zxy_query({
          zxy_keyword: zxy_productState.zxy_keyword,
          zxy_categoryId: zxy_productState.zxy_categoryId,
          zxy_page: zxy_productState.zxy_page,
          zxy_pageSize: zxy_productState.zxy_pageSize
        })
    );
    zxy_productState.zxy_total = zxy_data.zxy_total;
    zxy_tbody.innerHTML =
      zxy_data.zxy_list
        .map(function (zxy_p) {
          return (
            '<tr><td>' + zxy_p.zxy_id + '</td>' +
            '<td><img class="zxy_table_img" src="' + zxy_escapeHtml(zxy_p.zxy_image || 'images/zxy_p1.jpg') + '" alt="商品"></td>' +
            '<td class="zxy_table_name" title="' + zxy_escapeHtml(zxy_p.zxy_name) + '">' + zxy_escapeHtml(zxy_p.zxy_name) + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_p.zxy_category_name || '-') + '</td>' +
            '<td>¥' + zxy_formatPrice(zxy_p.zxy_price) + '</td>' +
            '<td>' + zxy_p.zxy_stock + '</td><td>' + zxy_p.zxy_sales + '</td>' +
            '<td>' + (zxy_p.zxy_status === 1 ? '<span class="zxy_badge zxy_badge_on">上架</span>' : '<span class="zxy_badge zxy_badge_off">下架</span>') + '</td>' +
            '<td><div class="zxy_table_actions">' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_ghost" type="button" data-zxy-edit="' + zxy_p.zxy_id + '">编辑</button>' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_danger" type="button" data-zxy-del="' + zxy_p.zxy_id + '" data-zxy-name="' + zxy_escapeHtml(zxy_p.zxy_name) + '">删除</button>' +
            '</div></td></tr>'
          );
        })
        .join('') || '<tr><td colspan="9" style="text-align:center;color:#98a2b3">暂无符合条件的数据</td></tr>';
    zxy_renderPager('zxy_admin_product_pager', zxy_productState, zxy_loadProducts);
  } catch (zxy_err) {
    console.error('[商品管理加载失败]', zxy_err);
    zxy_tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#d64545">' + zxy_escapeHtml(zxy_err.message) + '</td></tr>';
  }
}

function zxy_fillCategorySelects() {
  var zxy_filter = document.getElementById('zxy_admin_product_category');
  var zxy_form = document.getElementById('zxy_product_category');
  var zxy_options = zxy_categoriesCache
    .map(function (zxy_c) {
      return '<option value="' + zxy_c.zxy_id + '">' + zxy_escapeHtml(zxy_c.zxy_name) + '</option>';
    })
    .join('');
  zxy_filter.innerHTML = '<option value="">全部分类</option>' + zxy_options;
  zxy_form.innerHTML = zxy_options;
}

function zxy_openProductModal(zxy_product) {
  document.getElementById('zxy_product_modal').classList.add('zxy_show');
  document.getElementById('zxy_product_modal_title').textContent = zxy_product ? '编辑商品' : '新增商品';
  document.getElementById('zxy_product_id').value = zxy_product ? zxy_product.zxy_id : '';
  document.getElementById('zxy_product_name').value = zxy_product ? zxy_product.zxy_name : '';
  document.getElementById('zxy_product_price').value = zxy_product ? zxy_product.zxy_price : '';
  document.getElementById('zxy_product_origin_price').value = zxy_product ? zxy_product.zxy_origin_price : '';
  document.getElementById('zxy_product_stock').value = zxy_product ? zxy_product.zxy_stock : '';
  document.getElementById('zxy_product_category').value = zxy_product ? zxy_product.zxy_category_id : zxy_categoriesCache[0] ? zxy_categoriesCache[0].zxy_id : '';
  document.getElementById('zxy_product_status').value = zxy_product ? String(zxy_product.zxy_status) : '1';
  document.getElementById('zxy_product_image').value = zxy_product ? zxy_product.zxy_image || 'images/zxy_p1.jpg' : 'images/zxy_p1.jpg';
  document.getElementById('zxy_product_desc').value = zxy_product ? zxy_product.zxy_desc || '' : '';
}

function zxy_closeProductModal() {
  document.getElementById('zxy_product_modal').classList.remove('zxy_show');
}

async function zxy_saveProduct(zxy_event) {
  zxy_event.preventDefault();
  var zxy_id = document.getElementById('zxy_product_id').value;
  var zxy_body = {
    zxy_name: document.getElementById('zxy_product_name').value.trim(),
    zxy_price: Number(document.getElementById('zxy_product_price').value),
    zxy_origin_price: Number(document.getElementById('zxy_product_origin_price').value) || 0,
    zxy_stock: Number(document.getElementById('zxy_product_stock').value) || 0,
    zxy_category_id: Number(document.getElementById('zxy_product_category').value),
    zxy_status: Number(document.getElementById('zxy_product_status').value),
    zxy_image: document.getElementById('zxy_product_image').value.trim() || 'images/zxy_p1.jpg',
    zxy_desc: document.getElementById('zxy_product_desc').value.trim()
  };
  if (!zxy_body.zxy_name) return zxy_toast('请填写商品名称', 'error');
  if (!(zxy_body.zxy_price >= 0)) return zxy_toast('请填写正确的价格', 'error');

  try {
    if (zxy_id) {
      await zxy_request('/admin/products/' + zxy_id, { zxy_method: 'PUT', zxy_body: zxy_body });
      zxy_toast('商品已更新', 'success');
    } else {
      await zxy_request('/admin/products', { zxy_method: 'POST', zxy_body: zxy_body });
      zxy_toast('商品已创建', 'success');
    }
    zxy_closeProductModal();
    zxy_loadProducts();
  } catch (zxy_err) {
    zxy_toast(zxy_err.message, 'error');
  }
}

function zxy_bindProductEvents() {
  document.getElementById('zxy_admin_product_search').addEventListener('click', function () {
    zxy_productState.zxy_keyword = document.getElementById('zxy_admin_product_keyword').value.trim();
    zxy_productState.zxy_categoryId = document.getElementById('zxy_admin_product_category').value;
    zxy_productState.zxy_page = 1;
    zxy_loadProducts();
  });
  document.getElementById('zxy_admin_product_category').addEventListener('change', function () {
    zxy_productState.zxy_categoryId = document.getElementById('zxy_admin_product_category').value;
    zxy_productState.zxy_page = 1;
    zxy_loadProducts();
  });
  document.getElementById('zxy_admin_product_add').addEventListener('click', function () {
    zxy_openProductModal(null);
  });
  document.getElementById('zxy_product_cancel').addEventListener('click', zxy_closeProductModal);
  document.getElementById('zxy_product_modal_close').addEventListener('click', zxy_closeProductModal);
  document.getElementById('zxy_product_form').addEventListener('submit', zxy_saveProduct);

  document.getElementById('zxy_admin_product_rows').addEventListener('click', async function (zxy_e) {
    var zxy_editBtn = zxy_e.target.closest('[data-zxy-edit]');
    if (zxy_editBtn) {
      try {
        var zxy_data = await zxy_request('/products/' + zxy_editBtn.dataset.zxyEdit);
        zxy_openProductModal(zxy_data.zxy_product);
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
      return;
    }
    var zxy_delBtn = zxy_e.target.closest('[data-zxy-del]');
    if (zxy_delBtn) {
      if (!confirm('确定删除商品「' + zxy_delBtn.dataset.zxyName + '」吗？')) return;
      try {
        await zxy_request('/admin/products/' + zxy_delBtn.dataset.zxyDel, { zxy_method: 'DELETE' });
        zxy_toast('商品已删除', 'success');
        zxy_loadProducts();
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
    }
  });
}

/* ================= 用户管理 ================= */
async function zxy_loadUsers() {
  var zxy_tbody = document.getElementById('zxy_admin_user_rows');
  zxy_tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#98a2b3">加载中…</td></tr>';
  try {
    var zxy_data = await zxy_request(
      '/admin/users' + zxy_query({ zxy_keyword: zxy_userState.zxy_keyword, zxy_page: zxy_userState.zxy_page, zxy_pageSize: zxy_userState.zxy_pageSize })
    );
    zxy_userState.zxy_total = zxy_data.zxy_total;
    zxy_tbody.innerHTML =
      zxy_data.zxy_list
        .map(function (zxy_u) {
          var zxy_on = zxy_u.zxy_status === 1;
          return (
            '<tr><td>' + zxy_u.zxy_id + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_u.zxy_username) + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_u.zxy_nickname || '-') + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_u.zxy_phone || '-') + '</td>' +
            '<td>' + (zxy_u.zxy_role === 'admin' ? '<span class="zxy_badge zxy_badge_admin">管理员</span>' : '<span class="zxy_badge">普通用户</span>') + '</td>' +
            '<td>' + (zxy_on ? '<span class="zxy_badge zxy_badge_on">正常</span>' : '<span class="zxy_badge zxy_badge_off">禁用</span>') + '</td>' +
            '<td>' + String(zxy_u.zxy_created_at).replace('T', ' ').slice(0, 16) + '</td>' +
            '<td><div class="zxy_table_actions">' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_ghost" type="button" data-zxy-edituser="' + zxy_u.zxy_id + '" data-zxy-username="' + zxy_escapeHtml(zxy_u.zxy_username) + '" data-zxy-nickname="' + zxy_escapeHtml(zxy_u.zxy_nickname || '') + '" data-zxy-phone="' + zxy_escapeHtml(zxy_u.zxy_phone || '') + '" data-zxy-role="' + zxy_u.zxy_role + '" data-zxy-status="' + zxy_u.zxy_status + '">编辑</button>' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_ghost" type="button" data-zxy-toggle="' + zxy_u.zxy_id + '" data-zxy-status="' + zxy_u.zxy_status + '" data-zxy-role="' + zxy_u.zxy_role + '">' + (zxy_on ? '禁用' : '启用') + '</button>' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_danger" type="button" data-zxy-deluser="' + zxy_u.zxy_id + '" data-zxy-name="' + zxy_escapeHtml(zxy_u.zxy_username) + '">删除</button>' +
            '</div></td></tr>'
          );
        })
        .join('') || '<tr><td colspan="8" style="text-align:center;color:#98a2b3">暂无数据</td></tr>';
    zxy_renderPager('zxy_admin_user_pager', zxy_userState, zxy_loadUsers);
  } catch (zxy_err) {
    console.error('[用户管理加载失败]', zxy_err);
    zxy_tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#d64545">' + zxy_escapeHtml(zxy_err.message) + '</td></tr>';
  }
}

function zxy_openUserModal(zxy_user) {
  document.getElementById('zxy_user_modal').classList.add('zxy_show');
  document.getElementById('zxy_user_modal_title').textContent = zxy_user ? '编辑用户' : '新增用户';
  document.getElementById('zxy_user_id').value = zxy_user ? zxy_user.zxy_id : '';
  document.getElementById('zxy_user_username').value = zxy_user ? zxy_user.zxy_username : '';
  document.getElementById('zxy_user_username').disabled = !!zxy_user;
  document.getElementById('zxy_user_nickname').value = zxy_user ? zxy_user.zxy_nickname || '' : '';
  document.getElementById('zxy_user_phone').value = zxy_user ? zxy_user.zxy_phone || '' : '';
  document.getElementById('zxy_user_password').value = '';
  document.getElementById('zxy_user_role').value = zxy_user ? zxy_user.zxy_role : 'user';
  document.getElementById('zxy_user_status').value = zxy_user ? String(zxy_user.zxy_status) : '1';
}

function zxy_closeUserModal() {
  document.getElementById('zxy_user_modal').classList.remove('zxy_show');
}

async function zxy_saveUser(zxy_event) {
  zxy_event.preventDefault();
  var zxy_id = document.getElementById('zxy_user_id').value;
  var zxy_body = {
    zxy_username: document.getElementById('zxy_user_username').value.trim(),
    zxy_nickname: document.getElementById('zxy_user_nickname').value.trim(),
    zxy_phone: document.getElementById('zxy_user_phone').value.trim(),
    zxy_password: document.getElementById('zxy_user_password').value,
    zxy_role: document.getElementById('zxy_user_role').value,
    zxy_status: Number(document.getElementById('zxy_user_status').value)
  };
  if (!zxy_id && zxy_body.zxy_username.length < 3) return zxy_toast('用户名至少 3 位', 'error');
  if (!zxy_id && zxy_body.zxy_password.length < 6) return zxy_toast('密码至少 6 位', 'error');
  if (zxy_body.zxy_phone && !/^1\d{10}$/.test(zxy_body.zxy_phone)) return zxy_toast('手机号格式不正确', 'error');

  try {
    if (zxy_id) {
      await zxy_request('/admin/users/' + zxy_id, { zxy_method: 'PUT', zxy_body: zxy_body });
      zxy_toast('用户已更新', 'success');
    } else {
      await zxy_request('/admin/users', { zxy_method: 'POST', zxy_body: zxy_body });
      zxy_toast('用户已新增', 'success');
    }
    zxy_closeUserModal();
    zxy_loadUsers();
  } catch (zxy_err) {
    zxy_toast(zxy_err.message, 'error');
  }
}

function zxy_bindUserEvents() {
  document.getElementById('zxy_admin_user_add').addEventListener('click', function () {
    zxy_openUserModal(null);
  });
  document.getElementById('zxy_user_cancel').addEventListener('click', zxy_closeUserModal);
  document.getElementById('zxy_user_modal_close').addEventListener('click', zxy_closeUserModal);
  document.getElementById('zxy_user_form').addEventListener('submit', zxy_saveUser);

  document.getElementById('zxy_admin_user_search').addEventListener('click', function () {
    zxy_userState.zxy_keyword = document.getElementById('zxy_admin_user_keyword').value.trim();
    zxy_userState.zxy_page = 1;
    zxy_loadUsers();
  });

  document.getElementById('zxy_admin_user_rows').addEventListener('click', async function (zxy_e) {
    var zxy_editBtn = zxy_e.target.closest('[data-zxy-edituser]');
    if (zxy_editBtn) {
      zxy_openUserModal({
        zxy_id: zxy_editBtn.dataset.zxyEdituser,
        zxy_username: zxy_editBtn.dataset.zxyUsername,
        zxy_nickname: zxy_editBtn.dataset.zxyNickname,
        zxy_phone: zxy_editBtn.dataset.zxyPhone,
        zxy_role: zxy_editBtn.dataset.zxyRole,
        zxy_status: Number(zxy_editBtn.dataset.zxyStatus)
      });
      return;
    }
    var zxy_toggle = zxy_e.target.closest('[data-zxy-toggle]');
    if (zxy_toggle) {
      var zxy_next = Number(zxy_toggle.dataset.zxyStatus) === 1 ? 0 : 1;
      try {
        await zxy_request('/admin/users/' + zxy_toggle.dataset.zxyToggle, {
          zxy_method: 'PUT',
          zxy_body: { zxy_status: zxy_next, zxy_role: zxy_toggle.dataset.zxyRole }
        });
        zxy_toast(zxy_next === 1 ? '已启用该用户' : '已禁用该用户', 'success');
        zxy_loadUsers();
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
      return;
    }
    var zxy_del = zxy_e.target.closest('[data-zxy-deluser]');
    if (zxy_del) {
      if (!confirm('确定删除用户「' + zxy_del.dataset.zxyName + '」吗？')) return;
      try {
        await zxy_request('/admin/users/' + zxy_del.dataset.zxyDeluser, { zxy_method: 'DELETE' });
        zxy_toast('用户已删除', 'success');
        zxy_loadUsers();
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
    }
  });
}

/* ================= 订单管理 ================= */
async function zxy_loadOrders() {
  var zxy_tbody = document.getElementById('zxy_admin_order_rows');
  zxy_tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#98a2b3">加载中…</td></tr>';
  try {
    var zxy_data = await zxy_request(
      '/admin/orders' +
        zxy_query({
          zxy_keyword: zxy_orderState.zxy_keyword,
          zxy_status: zxy_orderState.zxy_status,
          zxy_page: zxy_orderState.zxy_page,
          zxy_pageSize: zxy_orderState.zxy_pageSize
        })
    );
    zxy_orderState.zxy_total = zxy_data.zxy_total;
    zxy_tbody.innerHTML =
      zxy_data.zxy_list
        .map(function (zxy_o) {
          var zxy_states = ['pending', 'paid', 'shipped', 'done', 'cancel'];
          var zxy_options = zxy_states
            .map(function (zxy_s) {
              return '<option value="' + zxy_s + '"' + (zxy_s === zxy_o.zxy_status ? ' selected' : '') + '>' + zxy_statusText(zxy_s) + '</option>';
            })
            .join('');
          return (
            '<tr><td>' + zxy_o.zxy_id + '</td>' +
            '<td class="zxy_order_no">' + zxy_escapeHtml(zxy_o.zxy_order_no) + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_o.zxy_username || '-') + '</td>' +
            '<td>' + zxy_escapeHtml(zxy_o.zxy_receiver || '-') + '</td>' +
            '<td>¥' + zxy_formatPrice(zxy_o.zxy_total) + '</td>' +
            '<td><select class="zxy_select zxy_admin_order_state" style="width:110px;padding:5px 8px" data-zxy-id="' + zxy_o.zxy_id + '">' + zxy_options + '</select></td>' +
            '<td>' + String(zxy_o.zxy_created_at).replace('T', ' ').slice(0, 16) + '</td>' +
            '<td><button class="zxy_btn zxy_btn_sm zxy_btn_danger" type="button" data-zxy-delorder="' + zxy_o.zxy_id + '">删除</button></td></tr>'
          );
        })
        .join('') || '<tr><td colspan="8" style="text-align:center;color:#98a2b3">暂无订单</td></tr>';
    zxy_renderPager('zxy_admin_order_pager', zxy_orderState, zxy_loadOrders);
  } catch (zxy_err) {
    console.error('[订单管理加载失败]', zxy_err);
    zxy_tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#d64545">' + zxy_escapeHtml(zxy_err.message) + '</td></tr>';
  }
}

function zxy_bindOrderEvents() {
  document.getElementById('zxy_admin_order_search').addEventListener('click', function () {
    zxy_orderState.zxy_keyword = document.getElementById('zxy_admin_order_keyword').value.trim();
    zxy_orderState.zxy_status = document.getElementById('zxy_admin_order_status').value;
    zxy_orderState.zxy_page = 1;
    zxy_loadOrders();
  });
  document.getElementById('zxy_admin_order_status').addEventListener('change', function () {
    zxy_orderState.zxy_status = document.getElementById('zxy_admin_order_status').value;
    zxy_orderState.zxy_page = 1;
    zxy_loadOrders();
  });

  document.getElementById('zxy_admin_order_rows').addEventListener('change', async function (zxy_e) {
    var zxy_select = zxy_e.target.closest('.zxy_admin_order_state');
    if (!zxy_select) return;
    try {
      await zxy_request('/admin/orders/' + zxy_select.dataset.zxyId, {
        zxy_method: 'PUT',
        zxy_body: { zxy_status: zxy_select.value }
      });
      zxy_toast('订单状态已更新为「' + zxy_statusText(zxy_select.value) + '」', 'success');
    } catch (zxy_err) {
      zxy_toast(zxy_err.message, 'error');
      zxy_loadOrders();
    }
  });

  document.getElementById('zxy_admin_order_rows').addEventListener('click', async function (zxy_e) {
    var zxy_del = zxy_e.target.closest('[data-zxy-delorder]');
    if (!zxy_del) return;
    if (!confirm('确定删除该订单吗？')) return;
    try {
      await zxy_request('/admin/orders/' + zxy_del.dataset.zxyDelorder, { zxy_method: 'DELETE' });
      zxy_toast('订单已删除', 'success');
      zxy_loadOrders();
    } catch (zxy_err) {
      zxy_toast(zxy_err.message, 'error');
    }
  });
}

/* ================= 分类管理 ================= */
async function zxy_refreshCategoryCache() {
  try {
    var zxy_data = await zxy_request('/categories');
    zxy_categoriesCache = zxy_data.zxy_list || [];
    zxy_fillCategorySelects();
  } catch (zxy_err) {
    console.error('[分类缓存刷新失败]', zxy_err);
  }
}

async function zxy_loadCategories() {
  var zxy_tbody = document.getElementById('zxy_admin_category_rows');
  zxy_tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#98a2b3">加载中…</td></tr>';
  try {
    var zxy_data = await zxy_request(
      '/admin/categories' +
        zxy_query({
          zxy_keyword: zxy_categoryState.zxy_keyword,
          zxy_page: zxy_categoryState.zxy_page,
          zxy_pageSize: zxy_categoryState.zxy_pageSize
        })
    );
    zxy_categoryState.zxy_total = zxy_data.zxy_total;
    zxy_tbody.innerHTML =
      zxy_data.zxy_list
        .map(function (zxy_c) {
          return (
            '<tr><td>' + zxy_c.zxy_id + '</td>' +
            '<td><i class="zxy_icon ' + zxy_escapeHtml(zxy_c.zxy_icon || 'zxy_icon-tushu') + '"></i></td>' +
            '<td class="zxy_table_name">' + zxy_escapeHtml(zxy_c.zxy_name) + '</td>' +
            '<td>' + zxy_c.zxy_sort + '</td>' +
            '<td>' + zxy_c.zxy_product_count + '</td>' +
            '<td><div class="zxy_table_actions">' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_ghost" type="button" data-zxy-editcat="' + zxy_c.zxy_id + '" data-zxy-name="' + zxy_escapeHtml(zxy_c.zxy_name) + '" data-zxy-icon="' + zxy_escapeHtml(zxy_c.zxy_icon || 'zxy_icon-tushu') + '" data-zxy-sort="' + zxy_c.zxy_sort + '">编辑</button>' +
            '<button class="zxy_btn zxy_btn_sm zxy_btn_danger" type="button" data-zxy-delcat="' + zxy_c.zxy_id + '" data-zxy-name="' + zxy_escapeHtml(zxy_c.zxy_name) + '">删除</button>' +
            '</div></td></tr>'
          );
        })
        .join('') || '<tr><td colspan="6" style="text-align:center;color:#98a2b3">暂无分类</td></tr>';
    zxy_renderPager('zxy_admin_category_pager', zxy_categoryState, zxy_loadCategories);
  } catch (zxy_err) {
    console.error('[分类管理加载失败]', zxy_err);
    zxy_tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#d64545">' + zxy_escapeHtml(zxy_err.message) + '</td></tr>';
  }
}

function zxy_openCategoryModal(zxy_category) {
  document.getElementById('zxy_category_modal').classList.add('zxy_show');
  document.getElementById('zxy_category_modal_title').textContent = zxy_category ? '编辑分类' : '新增分类';
  document.getElementById('zxy_category_id').value = zxy_category ? zxy_category.zxy_id : '';
  document.getElementById('zxy_category_name').value = zxy_category ? zxy_category.zxy_name : '';
  document.getElementById('zxy_category_icon').value = zxy_category ? zxy_category.zxy_icon : 'zxy_icon-tushu';
  document.getElementById('zxy_category_sort').value = zxy_category ? zxy_category.zxy_sort : '';
}

function zxy_closeCategoryModal() {
  document.getElementById('zxy_category_modal').classList.remove('zxy_show');
}

async function zxy_saveCategory(zxy_event) {
  zxy_event.preventDefault();
  var zxy_id = document.getElementById('zxy_category_id').value;
  var zxy_body = {
    zxy_name: document.getElementById('zxy_category_name').value.trim(),
    zxy_icon: document.getElementById('zxy_category_icon').value,
    zxy_sort: Number(document.getElementById('zxy_category_sort').value) || 99
  };
  if (!zxy_body.zxy_name) return zxy_toast('请填写分类名称', 'error');
  try {
    if (zxy_id) {
      await zxy_request('/admin/categories/' + zxy_id, { zxy_method: 'PUT', zxy_body: zxy_body });
      zxy_toast('分类已更新', 'success');
    } else {
      await zxy_request('/admin/categories', { zxy_method: 'POST', zxy_body: zxy_body });
      zxy_toast('分类已新增', 'success');
    }
    zxy_closeCategoryModal();
    await zxy_refreshCategoryCache();
    zxy_loadCategories();
  } catch (zxy_err) {
    zxy_toast(zxy_err.message, 'error');
  }
}

function zxy_bindCategoryEvents() {
  document.getElementById('zxy_admin_category_search').addEventListener('click', function () {
    zxy_categoryState.zxy_keyword = document.getElementById('zxy_admin_category_keyword').value.trim();
    zxy_categoryState.zxy_page = 1;
    zxy_loadCategories();
  });
  document.getElementById('zxy_admin_category_add').addEventListener('click', function () {
    zxy_openCategoryModal(null);
  });
  document.getElementById('zxy_category_cancel').addEventListener('click', zxy_closeCategoryModal);
  document.getElementById('zxy_category_modal_close').addEventListener('click', zxy_closeCategoryModal);
  document.getElementById('zxy_category_form').addEventListener('submit', zxy_saveCategory);

  document.getElementById('zxy_admin_category_rows').addEventListener('click', async function (zxy_e) {
    var zxy_editBtn = zxy_e.target.closest('[data-zxy-editcat]');
    if (zxy_editBtn) {
      zxy_openCategoryModal({
        zxy_id: zxy_editBtn.dataset.zxyEditcat,
        zxy_name: zxy_editBtn.dataset.zxyName,
        zxy_icon: zxy_editBtn.dataset.zxyIcon,
        zxy_sort: zxy_editBtn.dataset.zxySort
      });
      return;
    }
    var zxy_delBtn = zxy_e.target.closest('[data-zxy-delcat]');
    if (zxy_delBtn) {
      if (!confirm('确定删除分类「' + zxy_delBtn.dataset.zxyName + '」吗？')) return;
      try {
        await zxy_request('/admin/categories/' + zxy_delBtn.dataset.zxyDelcat, { zxy_method: 'DELETE' });
        zxy_toast('分类已删除', 'success');
        await zxy_refreshCategoryCache();
        zxy_loadCategories();
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      }
    }
  });
}

/* ================= 面板切换 ================= */
var zxy_panelTitles = {
  dashboard: '数据仪表盘',
  products: '商品管理',
  categories: '分类管理',
  users: '用户管理',
  orders: '订单管理'
};

function zxy_switchPanel(zxy_name) {
  ['dashboard', 'products', 'categories', 'users', 'orders'].forEach(function (zxy_key) {
    document.getElementById('zxy_panel_' + zxy_key).style.display = zxy_key === zxy_name ? 'block' : 'none';
  });
  document.querySelectorAll('.zxy_admin_menu_item').forEach(function (zxy_btn) {
    zxy_btn.classList.toggle('zxy_active', zxy_btn.dataset.zxyPanel === zxy_name);
  });
  document.getElementById('zxy_admin_title').textContent = zxy_panelTitles[zxy_name];

  if (zxy_name === 'dashboard') zxy_loadDashboard();
  if (zxy_name === 'products') zxy_loadProducts();
  if (zxy_name === 'categories') zxy_loadCategories();
  if (zxy_name === 'users') zxy_loadUsers();
  if (zxy_name === 'orders') zxy_loadOrders();
}

/* ================= 初始化 ================= */
document.addEventListener('DOMContentLoaded', async function () {
  var zxy_user = zxy_getCurrentUser();
  if (!zxy_getToken() || !zxy_user || zxy_user.zxy_role !== 'admin') {
    location.href = 'login.html?zxy_redirect=' + encodeURIComponent('admin.html');
    return;
  }

  try {
    var zxy_me = await zxy_request('/auth/me');
    if (zxy_me.zxy_role !== 'admin') {
      zxy_toast('无管理员权限', 'error');
      setTimeout(function () {
        location.href = '../index.html';
      }, 800);
      return;
    }
    zxy_setAuth(zxy_getToken(), zxy_me);
    document.getElementById('zxy_admin_user_name').textContent = zxy_me.zxy_nickname || zxy_me.zxy_username;
    document.getElementById('zxy_admin_user_badge').textContent = String(zxy_me.zxy_nickname || zxy_me.zxy_username).slice(0, 1);
  } catch (zxy_err) {
    console.error('[后台鉴权失败]', zxy_err);
    return;
  }

  try {
    var zxy_catData = await zxy_request('/categories');
    zxy_categoriesCache = zxy_catData.zxy_list || [];
    zxy_fillCategorySelects();
  } catch (zxy_err) {
    console.error('[分类加载失败]', zxy_err);
  }

  document.querySelectorAll('.zxy_admin_menu_item').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      zxy_switchPanel(zxy_btn.dataset.zxyPanel);
    });
  });

  document.getElementById('zxy_admin_logout').addEventListener('click', function () {
    if (!confirm('确定退出登录吗？')) return;
    zxy_clearAuth();
    location.href = 'login.html';
  });

  zxy_bindProductEvents();
  zxy_bindCategoryEvents();
  zxy_bindUserEvents();
  zxy_bindOrderEvents();

  var zxy_resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(zxy_resizeTimer);
    zxy_resizeTimer = setTimeout(function () {
      if (zxy_statsCache && document.getElementById('zxy_panel_dashboard').style.display !== 'none') {
        zxy_renderStats(zxy_statsCache);
      }
    }, 180);
  });

  zxy_loadDashboard();
});
