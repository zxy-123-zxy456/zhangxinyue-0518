/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  商品详情页脚本：详情渲染、数量增减、加入购物车、立即购买、同类推荐
*/
var zxy_detailProduct = null;

function zxy_renderDetail(zxy_product) {
  var zxy_wrap = document.getElementById('zxy_detail_wrap');
  var zxy_originHtml =
    Number(zxy_product.zxy_origin_price) > Number(zxy_product.zxy_price)
      ? '<span class="zxy_detail_origin">¥' + zxy_formatPrice(zxy_product.zxy_origin_price) + '</span>' +
        '<span class="zxy_detail_save">立省 ¥' +
        (Number(zxy_product.zxy_origin_price) - Number(zxy_product.zxy_price)).toFixed(2) +
        '</span>'
      : '';
  zxy_wrap.innerHTML =
    '<div class="zxy_gallery"><img src="' + zxy_escapeHtml(zxy_product.zxy_image || 'images/OIP-C.webp') + '" alt="' + zxy_escapeHtml(zxy_product.zxy_name) + '"></div>' +
    '<div class="zxy_detail_info">' +
    '<h1 class="zxy_detail_name">' + zxy_escapeHtml(zxy_product.zxy_name) + '</h1>' +
    '<p class="zxy_detail_sub">' + zxy_escapeHtml(zxy_product.zxy_desc || '品质好物，放心选购') + '</p>' +
    '<div class="zxy_detail_price_box">' +
    '<span class="zxy_detail_price">' + zxy_formatPrice(zxy_product.zxy_price) + '</span>' +
    zxy_originHtml +
    '</div>' +
    '<div class="zxy_meta_list">' +
    '<span>分类：<strong>' + zxy_escapeHtml(zxy_product.zxy_category_name || '-') + '</strong></span>' +
    '<span>销量：<strong>' + zxy_product.zxy_sales + '</strong></span>' +
    '<span>库存：<strong id="zxy_detail_stock">' + zxy_product.zxy_stock + '</strong></span>' +
    '<span>状态：<strong>' + (zxy_product.zxy_status === 1 ? '在售' : '已下架') + '</strong></span>' +
    '</div>' +
    '<div class="zxy_form_item">' +
    '<span class="zxy_label">购买数量</span>' +
    '<div class="zxy_quantity">' +
    '<button type="button" id="zxy_qty_minus">−</button>' +
    '<input type="number" id="zxy_qty_input" value="1" min="1" max="' + zxy_product.zxy_stock + '">' +
    '<button type="button" id="zxy_qty_plus">＋</button>' +
    '</div>' +
    '</div>' +
    '<div class="zxy_detail_actions">' +
    '<button type="button" class="zxy_btn zxy_btn_ghost" id="zxy_detail_add_cart">' +
    '<i class="zxy_navicon zxy_navicon-gouwuche"></i> 加入购物车</button>' +
    '<button type="button" class="zxy_btn zxy_btn_primary" id="zxy_detail_buy_now">立即购买</button>' +
    '</div>' +
    '</div>';

  var zxy_desc = document.getElementById('zxy_detail_desc');
  zxy_desc.style.display = 'block';
  zxy_desc.innerHTML =
    '<h2>商品详情</h2>' +
    '<p>' + zxy_escapeHtml(zxy_product.zxy_desc || '暂无详情描述') + '</p>' +
    '<p>温馨提示：本页面为课程作业演示数据，商品图片统一使用本地 image 目录素材。</p>' +
    '<p>服务承诺：正品保障 · 七天无理由退换 · 全场包邮</p>';

  zxy_bindDetailActions();
}

function zxy_bindDetailActions() {
  var zxy_input = document.getElementById('zxy_qty_input');
  var zxy_max = Number(zxy_detailProduct.zxy_stock) || 1;

  function zxy_clamp(zxy_val) {
    var zxy_num = Number(zxy_val) || 1;
    return Math.min(Math.max(zxy_num, 1), zxy_max);
  }

  document.getElementById('zxy_qty_minus').addEventListener('click', function () {
    zxy_input.value = zxy_clamp(Number(zxy_input.value) - 1);
  });
  document.getElementById('zxy_qty_plus').addEventListener('click', function () {
    zxy_input.value = zxy_clamp(Number(zxy_input.value) + 1);
  });
  zxy_input.addEventListener('change', function () {
    zxy_input.value = zxy_clamp(zxy_input.value);
  });

  document.getElementById('zxy_detail_add_cart').addEventListener('click', function () {
    zxy_addToCart(
      {
        zxy_product_id: zxy_detailProduct.zxy_id,
        zxy_name: zxy_detailProduct.zxy_name,
        zxy_price: zxy_detailProduct.zxy_price,
        zxy_image: zxy_detailProduct.zxy_image,
        zxy_stock: zxy_detailProduct.zxy_stock
      },
      zxy_clamp(zxy_input.value)
    );
  });

  document.getElementById('zxy_detail_buy_now').addEventListener('click', function () {
    zxy_addToCart(
      {
        zxy_product_id: zxy_detailProduct.zxy_id,
        zxy_name: zxy_detailProduct.zxy_name,
        zxy_price: zxy_detailProduct.zxy_price,
        zxy_image: zxy_detailProduct.zxy_image,
        zxy_stock: zxy_detailProduct.zxy_stock
      },
      zxy_clamp(zxy_input.value)
    );
    location.href = 'cart.html';
  });
}

async function zxy_loadDetail() {
  var zxy_id = zxy_getQuery('zxy_id');
  var zxy_wrap = document.getElementById('zxy_detail_wrap');
  if (!zxy_id) {
    zxy_wrap.innerHTML = '<div class="zxy_empty">缺少商品编号，请从商品列表进入</div>';
    return;
  }
  try {
    var zxy_data = await zxy_request('/products/' + zxy_id);
    zxy_detailProduct = zxy_data.zxy_product;
    document.title = '淘宝商城 - ' + zxy_detailProduct.zxy_name;
    zxy_renderDetail(zxy_detailProduct);

    var zxy_related = zxy_data.zxy_related || [];
    if (zxy_related.length) {
      document.getElementById('zxy_related_section').style.display = 'block';
      document.getElementById('zxy_related_grid').innerHTML = zxy_related
        .map(function (zxy_p) {
          return (
            '<a class="zxy_product_card" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
            '<div class="zxy_product_thumb"><img src="' + zxy_escapeHtml(zxy_p.zxy_image || 'images/OIP-C.webp') + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '" loading="lazy"></div>' +
            '<div class="zxy_product_body"><h3 class="zxy_product_name">' + zxy_escapeHtml(zxy_p.zxy_name) + '</h3>' +
            '<div class="zxy_product_price_row"><span class="zxy_price">' + zxy_formatPrice(zxy_p.zxy_price) + '</span></div></div></a>'
          );
        })
        .join('');
    }
  } catch (zxy_err) {
    console.error('[商品详情加载失败]', zxy_err);
    zxy_wrap.innerHTML = '<div class="zxy_empty">商品加载失败：' + zxy_escapeHtml(zxy_err.message) + '</div>';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  zxy_initShell('detail');
  zxy_loadDetail();
});
