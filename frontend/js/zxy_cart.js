/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  购物车脚本：本地购物车渲染、选择、数量调整、删除、提交订单
*/
var zxy_cartSelected = {};

function zxy_renderCart() {
  var zxy_box = document.getElementById('zxy_cart_items');
  var zxy_cart = zxy_getCart();

  if (!zxy_cart.length) {
    zxy_box.innerHTML =
      '<div class="zxy_empty"><i class="zxy_navicon zxy_navicon-gouwuche"></i>购物车还是空的，去挑几件好物吧<br><br>' +
      '<a class="zxy_btn zxy_btn_primary" href="list.html">去逛逛</a></div>';
    document.getElementById('zxy_cart_check_all').checked = false;
    zxy_updateCartTotal();
    return;
  }

  zxy_box.innerHTML = zxy_cart
    .map(function (zxy_item) {
      var zxy_id = zxy_item.zxy_product_id;
      var zxy_checked = zxy_cartSelected[zxy_id] ? ' checked' : '';
      return (
        '<div class="zxy_cart_item" data-zxy-id="' + zxy_id + '">' +
        '<input type="checkbox" class="zxy_checkbox zxy_cart_check" data-zxy-id="' + zxy_id + '"' + zxy_checked + '>' +
        '<a href="detail.html?zxy_id=' + zxy_id + '"><img src="' + zxy_escapeHtml(zxy_item.zxy_image || 'images/OIP-C.webp') + '" alt="' + zxy_escapeHtml(zxy_item.zxy_name) + '"></a>' +
        '<div><a href="detail.html?zxy_id=' + zxy_id + '"><h3 class="zxy_cart_name">' + zxy_escapeHtml(zxy_item.zxy_name) + '</h3></a>' +
        '<span class="zxy_cart_item_price">¥' + zxy_formatPrice(zxy_item.zxy_price) + '</span></div>' +
        '<div class="zxy_cart_right">' +
        '<div class="zxy_quantity">' +
        '<button type="button" class="zxy_cart_minus" data-zxy-id="' + zxy_id + '">−</button>' +
        '<input type="number" class="zxy_cart_qty" data-zxy-id="' + zxy_id + '" value="' + zxy_item.zxy_quantity + '" min="1" max="' + (zxy_item.zxy_stock || 99) + '">' +
        '<button type="button" class="zxy_cart_plus" data-zxy-id="' + zxy_id + '">＋</button>' +
        '</div>' +
        '<div class="zxy_cart_line_total">¥' + zxy_formatPrice(zxy_item.zxy_price * zxy_item.zxy_quantity) + '</div>' +
        '<button type="button" class="zxy_btn zxy_btn_sm zxy_btn_danger zxy_cart_remove" data-zxy-id="' + zxy_id + '">删除</button>' +
        '</div></div>'
      );
    })
    .join('');

  zxy_bindCartEvents();
  zxy_updateCartTotal();
}

function zxy_bindCartEvents() {
  document.querySelectorAll('.zxy_cart_check').forEach(function (zxy_cb) {
    zxy_cb.addEventListener('change', function () {
      zxy_cartSelected[zxy_cb.dataset.zxyId] = zxy_cb.checked;
      zxy_updateCartTotal();
    });
  });

  document.querySelectorAll('.zxy_cart_minus, .zxy_cart_plus').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      var zxy_id = zxy_btn.dataset.zxyId;
      var zxy_input = document.querySelector('.zxy_cart_qty[data-zxy-id="' + zxy_id + '"]');
      var zxy_step = zxy_btn.classList.contains('zxy_cart_plus') ? 1 : -1;
      zxy_input.value = Math.min(Math.max(Number(zxy_input.value) + zxy_step, 1), Number(zxy_input.max));
      zxy_changeQty(zxy_id, Number(zxy_input.value));
    });
  });

  document.querySelectorAll('.zxy_cart_qty').forEach(function (zxy_input) {
    zxy_input.addEventListener('change', function () {
      var zxy_val = Math.min(Math.max(Number(zxy_input.value) || 1, 1), Number(zxy_input.max));
      zxy_input.value = zxy_val;
      zxy_changeQty(zxy_input.dataset.zxyId, zxy_val);
    });
  });

  document.querySelectorAll('.zxy_cart_remove').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      var zxy_id = Number(zxy_btn.dataset.zxyId);
      var zxy_cart = zxy_getCart().filter(function (zxy_item) {
        return Number(zxy_item.zxy_product_id) !== zxy_id;
      });
      delete zxy_cartSelected[zxy_id];
      zxy_saveCart(zxy_cart);
      zxy_renderCart();
      zxy_toast('已从购物车移除');
    });
  });
}

function zxy_changeQty(zxy_id, zxy_qty) {
  var zxy_cart = zxy_getCart();
  var zxy_item = zxy_cart.find(function (zxy_p) {
    return Number(zxy_p.zxy_product_id) === Number(zxy_id);
  });
  if (!zxy_item) return;
  zxy_item.zxy_quantity = zxy_qty;
  zxy_saveCart(zxy_cart);
  var zxy_row = document.querySelector('.zxy_cart_item[data-zxy-id="' + zxy_id + '"] .zxy_cart_line_total');
  if (zxy_row) {
    zxy_row.textContent = '¥' + zxy_formatPrice(zxy_item.zxy_price * zxy_qty);
  }
  zxy_updateCartTotal();
}

function zxy_updateCartTotal() {
  var zxy_cart = zxy_getCart();
  var zxy_count = 0;
  var zxy_total = 0;
  zxy_cart.forEach(function (zxy_item) {
    if (zxy_cartSelected[zxy_item.zxy_product_id]) {
      zxy_count += Number(zxy_item.zxy_quantity);
      zxy_total += Number(zxy_item.zxy_price) * Number(zxy_item.zxy_quantity);
    }
  });
  document.getElementById('zxy_cart_selected_count').textContent = zxy_count + ' 件';
  document.getElementById('zxy_cart_subtotal').textContent = '¥' + zxy_formatPrice(zxy_total);
  document.getElementById('zxy_cart_total').textContent = zxy_formatPrice(zxy_total);

  var zxy_allChecked = zxy_cart.length > 0 && zxy_cart.every(function (zxy_item) {
    return zxy_cartSelected[zxy_item.zxy_product_id];
  });
  document.getElementById('zxy_cart_check_all').checked = zxy_allChecked;
}

async function zxy_submitOrder() {
  var zxy_cart = zxy_getCart();
  var zxy_selected = zxy_cart.filter(function (zxy_item) {
    return zxy_cartSelected[zxy_item.zxy_product_id];
  });
  if (!zxy_selected.length) {
    zxy_toast('请先勾选要结算的商品', 'error');
    return;
  }
  var zxy_receiver = document.getElementById('zxy_order_receiver').value.trim();
  var zxy_phone = document.getElementById('zxy_order_phone').value.trim();
  var zxy_address = document.getElementById('zxy_order_address').value.trim();
  if (!zxy_receiver || !zxy_phone || !zxy_address) {
    zxy_toast('请填写收货人、电话和地址', 'error');
    return;
  }

  var zxy_btn = document.getElementById('zxy_cart_submit');
  zxy_btn.disabled = true;
  zxy_btn.textContent = '提交中…';
  try {
    var zxy_data = await zxy_request('/orders', {
      zxy_method: 'POST',
      zxy_body: {
        zxy_items: zxy_selected.map(function (zxy_item) {
          return {
            zxy_product_id: zxy_item.zxy_product_id,
            zxy_quantity: zxy_item.zxy_quantity
          };
        }),
        zxy_receiver: zxy_receiver,
        zxy_phone: zxy_phone,
        zxy_address: zxy_address
      }
    });
    console.log('[下单成功]', zxy_data);
    var zxy_selectedIds = zxy_selected.map(function (zxy_item) {
      return Number(zxy_item.zxy_product_id);
    });
    var zxy_rest = zxy_cart.filter(function (zxy_item) {
      return zxy_selectedIds.indexOf(Number(zxy_item.zxy_product_id)) === -1;
    });
    zxy_selectedIds.forEach(function (zxy_id) {
      delete zxy_cartSelected[zxy_id];
    });
    zxy_saveCart(zxy_rest);
    zxy_toast('下单成功，订单号：' + zxy_data.zxy_order_no, 'success');
    setTimeout(function () {
      location.href = 'user.html?zxy_tab=orders';
    }, 900);
  } catch (zxy_err) {
    console.error('[下单失败]', zxy_err);
    zxy_toast(zxy_err.message, 'error');
  } finally {
    zxy_btn.disabled = false;
    zxy_btn.textContent = '提交订单';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  zxy_initShell('cart');

  zxy_renderCart();

  document.getElementById('zxy_cart_check_all').addEventListener('change', function (zxy_e) {
    var zxy_cart = zxy_getCart();
    zxy_cart.forEach(function (zxy_item) {
      zxy_cartSelected[zxy_item.zxy_product_id] = zxy_e.target.checked;
    });
    zxy_renderCart();
  });

  document.getElementById('zxy_cart_clear').addEventListener('click', function () {
    if (!zxy_getCart().length) return;
    zxy_saveCart([]);
    zxy_cartSelected = {};
    zxy_renderCart();
    zxy_toast('购物车已清空');
  });

  document.getElementById('zxy_cart_submit').addEventListener('click', zxy_submitOrder);

  // 已登录时自动填充收货信息
  var zxy_user = zxy_getCurrentUser();
  if (zxy_user) {
    document.getElementById('zxy_order_receiver').value = zxy_user.zxy_nickname || zxy_user.zxy_username || '';
    document.getElementById('zxy_order_phone').value = zxy_user.zxy_phone || '';
  }
});
