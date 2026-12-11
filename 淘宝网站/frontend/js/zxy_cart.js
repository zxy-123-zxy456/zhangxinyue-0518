/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 购物车脚本：店铺分组渲染、勾选/全选、数量增减、删除、合计、结算下单
 */
(function () {
  const zxy_groupsBox = document.getElementById('zxy_cart_groups');
  const zxy_totalEl = document.getElementById('zxy_cart_total');
  const zxy_checkAllEl = document.getElementById('zxy_cart_check_all');
  const zxy_settleBtn = document.getElementById('zxy_cart_settle');
  const zxy_manageBtn = document.getElementById('zxy_cart_manage');
  const zxy_mask = document.getElementById('zxy_order_mask');
  const zxy_sheet = document.getElementById('zxy_order_sheet');
  const zxy_titleCount = document.getElementById('zxy_cart_title_count');
  let zxy_managing = false;

  const ZXY_SHOP_NAMES = {
    1: '冰冠品位专卖店',
    2: '宣魁旗舰店',
    3: '华夏万卷文具旗舰店',
    4: '新华文轩旗舰店',
    5: '花漾美妆旗舰店',
    6: '珍德好食品企业店',
    7: '久量家居照明',
    8: '暴走的萝莉旗舰店'
  };

  function zxy_priceText(zxy_value) {
    const zxy_num = Number(zxy_value || 0);
    return zxy_num % 1 === 0 ? zxy_num.toFixed(0) : zxy_num.toFixed(1);
  }

  function zxy_shopTag(zxy_categoryId) {
    return ['1', '2', '5', '7'].indexOf(String(zxy_categoryId)) >= 0 ? '天猫' : '淘宝';
  }

  /** 结算合计 */
  function zxy_updateTotal() {
    const zxy_list = zxy_getCart();
    const zxy_total = zxy_list.reduce(function (zxy_sum, zxy_item) {
      return zxy_sum + (zxy_item.zxy_checked ? Number(zxy_item.zxy_price) * Number(zxy_item.zxy_quantity) : 0);
    }, 0);
    zxy_totalEl.textContent = zxy_total.toFixed(2);
    const zxy_allChecked = zxy_list.length > 0 && zxy_list.every(function (zxy_item) {
      return zxy_item.zxy_checked;
    });
    zxy_checkAllEl.classList.toggle('zxy_checked', zxy_allChecked);
    zxy_titleCount.textContent = zxy_cartCount();
    zxy_renderCartBadge();
  }

  /** 渲染店铺分组 */
  function zxy_render() {
    const zxy_list = zxy_getCart();
    zxy_titleCount.textContent = zxy_cartCount();

    if (!zxy_list.length) {
      zxy_groupsBox.innerHTML =
        '<div class="zxy_empty"><i class="zxy_navicon zxy_navicon-gouwuche"></i>购物车还是空的<br>' +
        '<a href="list.html" style="display:inline-block;margin-top:12px;padding:8px 22px;border-radius:18px;background:linear-gradient(90deg,#ff3d00,#ff8a00);color:#fff;font-size:13px;">去逛逛</a></div>';
      zxy_updateTotal();
      return;
    }

    const zxy_groups = {};
    zxy_list.forEach(function (zxy_item) {
      const zxy_key = String(zxy_item.zxy_category_id || 0);
      if (!zxy_groups[zxy_key]) zxy_groups[zxy_key] = [];
      zxy_groups[zxy_key].push(zxy_item);
    });

    zxy_groupsBox.innerHTML = Object.keys(zxy_groups).map(function (zxy_key) {
      const zxy_items = zxy_groups[zxy_key];
      const zxy_first = zxy_items[0];
      const zxy_shopName = ZXY_SHOP_NAMES[zxy_key] || (zxy_first.zxy_category_name ? zxy_first.zxy_category_name + '旗舰店' : '精选好物店');
      const zxy_itemsHtml = zxy_items.map(function (zxy_item) {
        return (
          '<div class="zxy_cart_item" data-zxy-id="' + zxy_item.zxy_id + '">' +
          '<button class="zxy_check' + (zxy_item.zxy_checked ? ' zxy_checked' : '') + '" type="button" data-zxy-check="' + zxy_item.zxy_id + '">✓</button>' +
          '<a href="detail.html?zxy_id=' + zxy_item.zxy_id + '"><img src="' + zxy_imageUrl(zxy_item) + '" alt="' + zxy_escapeHtml(zxy_item.zxy_name) + '"></a>' +
          '<div class="zxy_cart_info">' +
          '<h3 class="zxy_cart_name">' + zxy_escapeHtml(zxy_item.zxy_name) + '</h3>' +
          '<div class="zxy_cart_tags"><span>立减 11 元</span><span>退货宝</span><span>15 天价保</span></div>' +
          '<div class="zxy_cart_price_row">' +
          '<span class="zxy_kill">秒杀</span>券后<strong><em>¥</em>' + zxy_priceText(zxy_item.zxy_price) + '</strong>' +
          (Number(zxy_item.zxy_origin_price) > Number(zxy_item.zxy_price) ? '<del>¥' + zxy_priceText(zxy_item.zxy_origin_price) + '</del>' : '') +
          '<div class="zxy_cart_qty">' +
          '<button type="button" data-zxy-minus="' + zxy_item.zxy_id + '">-</button>' +
          '<span>' + zxy_item.zxy_quantity + '</span>' +
          '<button type="button" data-zxy-plus="' + zxy_item.zxy_id + '">+</button>' +
          '</div></div>' +
          '<div class="zxy_cart_discount">优惠合计 <b>¥11</b>' +
          '<button class="zxy_cart_del" type="button" data-zxy-del="' + zxy_item.zxy_id + '">删除</button></div>' +
          '</div></div>'
        );
      }).join('');

      return (
        '<section class="zxy_shop_group">' +
        '<div class="zxy_shop_head"><span class="zxy_shop_tag' + (zxy_shopTag(zxy_key) === '淘宝' ? ' zxy_taobao' : '') + '">' + zxy_shopTag(zxy_key) + '</span>' +
        zxy_shopName + '<span class="zxy_arrow">›</span></div>' +
        '<div class="zxy_shop_vip">88VIP 可用 2 张券 · <b>预计省 ¥11</b></div>' +
        zxy_itemsHtml +
        '</section>'
      );
    }).join('');

    zxy_updateTotal();
    console.log('[购物车] 共 ' + zxy_list.length + ' 种商品，' + zxy_cartCount() + ' 件');
  }

  /** 数量变化 */
  function zxy_changeQty(zxy_id, zxy_delta) {
    const zxy_list = zxy_getCart();
    const zxy_item = zxy_list.find(function (zxy_p) {
      return String(zxy_p.zxy_id) === String(zxy_id);
    });
    if (!zxy_item) return;
    const zxy_next = Number(zxy_item.zxy_quantity) + zxy_delta;
    if (zxy_next < 1) {
      zxy_toast('数量不能少于 1 件', 'error');
      return;
    }
    if (zxy_next > 99) {
      zxy_toast('单件商品最多 99 件', 'error');
      return;
    }
    zxy_item.zxy_quantity = zxy_next;
    zxy_saveCart(zxy_list);
    zxy_render();
  }

  function zxy_toggleItem(zxy_id) {
    const zxy_list = zxy_getCart();
    const zxy_item = zxy_list.find(function (zxy_p) {
      return String(zxy_p.zxy_id) === String(zxy_id);
    });
    if (!zxy_item) return;
    zxy_item.zxy_checked = !zxy_item.zxy_checked;
    zxy_saveCart(zxy_list);
    zxy_render();
  }

  function zxy_removeItem(zxy_id) {
    const zxy_list = zxy_getCart().filter(function (zxy_p) {
      return String(zxy_p.zxy_id) !== String(zxy_id);
    });
    zxy_saveCart(zxy_list);
    zxy_render();
    zxy_toast('已删除该宝贝');
  }

  /** 首次进入自动放入演示商品，方便展示完整结构 */
  async function zxy_seedDemoCart() {
    if (zxy_getCart().length || localStorage.getItem('zxy_cart_seed_done')) return;
    try {
      const zxy_data = await zxy_request('/products?zxy_page=1&zxy_pageSize=4&zxy_sort=sales');
      (zxy_data.zxy_list || []).slice(0, 3).forEach(function (zxy_p) {
        zxy_addCart(zxy_p, 1);
      });
      localStorage.setItem('zxy_cart_seed_done', '1');
      console.log('[购物车] 已初始化演示商品');
    } catch (zxy_err) {
      console.error('[购物车初始化失败]', zxy_err);
    }
  }

  function zxy_openSheet() {
    zxy_mask.classList.add('zxy_show');
    zxy_sheet.classList.add('zxy_show');
  }

  function zxy_closeSheet() {
    zxy_mask.classList.remove('zxy_show');
    zxy_sheet.classList.remove('zxy_show');
  }

  async function zxy_submitOrder() {
    const zxy_checked = zxy_getCart().filter(function (zxy_item) {
      return zxy_item.zxy_checked;
    });
    if (!zxy_checked.length) {
      zxy_toast('请先勾选要结算的商品', 'error');
      return;
    }
    const zxy_receiver = document.getElementById('zxy_order_receiver').value.trim();
    const zxy_phone = document.getElementById('zxy_order_phone').value.trim();
    const zxy_address = document.getElementById('zxy_order_address').value.trim();
    if (!zxy_receiver) return zxy_toast('请输入收货人姓名', 'error');
    if (!/^1\d{10}$/.test(zxy_phone)) return zxy_toast('请输入正确的 11 位手机号', 'error');
    if (zxy_address.length < 5) return zxy_toast('请输入完整的收货地址', 'error');

    const zxy_btn = document.getElementById('zxy_order_submit');
    zxy_btn.disabled = true;
    try {
      await zxy_request('/orders', {
        zxy_method: 'POST',
        zxy_body: {
          zxy_receiver,
          zxy_phone,
          zxy_address,
          zxy_items: zxy_checked.map(function (zxy_item) {
            return { zxy_product_id: zxy_item.zxy_id, zxy_quantity: zxy_item.zxy_quantity };
          })
        }
      });
      const zxy_keep = zxy_getCart().filter(function (zxy_item) {
        return !zxy_item.zxy_checked;
      });
      zxy_saveCart(zxy_keep);
      zxy_closeSheet();
      zxy_toast('下单成功，正在跳转我的订单…');
      setTimeout(function () {
        location.href = 'profile.html?zxy_tab=orders';
      }, 900);
    } catch (zxy_err) {
      zxy_toast(zxy_err.message, 'error');
    } finally {
      zxy_btn.disabled = false;
    }
  }

  /** 全选 / 取消全选 */
  function zxy_toggleAll() {
    const zxy_list = zxy_getCart();
    const zxy_allChecked = zxy_list.length > 0 && zxy_list.every(function (zxy_item) {
      return zxy_item.zxy_checked;
    });
    zxy_list.forEach(function (zxy_item) {
      zxy_item.zxy_checked = !zxy_allChecked;
    });
    zxy_saveCart(zxy_list);
    zxy_render();
  }

  function zxy_initEvents() {
    zxy_groupsBox.addEventListener('click', function (zxy_event) {
      const zxy_check = zxy_event.target.closest('[data-zxy-check]');
      if (zxy_check) return zxy_toggleItem(zxy_check.dataset.zxyCheck);

      const zxy_plus = zxy_event.target.closest('[data-zxy-plus]');
      if (zxy_plus) return zxy_changeQty(zxy_plus.dataset.zxyPlus, 1);

      const zxy_minus = zxy_event.target.closest('[data-zxy-minus]');
      if (zxy_minus) return zxy_changeQty(zxy_minus.dataset.zxyMinus, -1);

      const zxy_del = zxy_event.target.closest('[data-zxy-del]');
      if (zxy_del) return zxy_removeItem(zxy_del.dataset.zxyDel);
    });

    document.getElementById('zxy_cart_check_all_btn').addEventListener('click', zxy_toggleAll);

    zxy_manageBtn.addEventListener('click', function () {
      zxy_managing = !zxy_managing;
      document.body.classList.toggle('zxy_managing', zxy_managing);
      zxy_manageBtn.textContent = zxy_managing ? '完成' : '管理';
      zxy_settleBtn.textContent = zxy_managing ? '删除' : '结算';
    });

    zxy_settleBtn.addEventListener('click', function () {
      if (zxy_managing) {
        const zxy_checked = zxy_getCart().filter(function (zxy_item) {
          return zxy_item.zxy_checked;
        });
        if (!zxy_checked.length) return zxy_toast('请先勾选要删除的商品', 'error');
        const zxy_keep = zxy_getCart().filter(function (zxy_item) {
          return !zxy_item.zxy_checked;
        });
        zxy_saveCart(zxy_keep);
        zxy_render();
        zxy_toast('已删除 ' + zxy_checked.length + ' 种商品');
        return;
      }
      const zxy_checked = zxy_getCart().filter(function (zxy_item) {
        return zxy_item.zxy_checked;
      });
      if (!zxy_checked.length) return zxy_toast('请先勾选要结算的商品', 'error');
      if (!zxy_requireLogin()) return;
      zxy_openSheet();
    });

    zxy_mask.addEventListener('click', zxy_closeSheet);
    zxy_sheet.addEventListener('click', function (zxy_event) {
      if (zxy_event.target === zxy_sheet) zxy_closeSheet();
    });
    document.getElementById('zxy_order_submit').addEventListener('click', zxy_submitOrder);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    zxy_initShell();
    await zxy_seedDemoCart();
    zxy_render();
    zxy_initEvents();
  });
})();
