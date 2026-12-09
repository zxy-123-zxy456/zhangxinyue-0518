/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 搜索结果页脚本：关键词读取、商品接口渲染、静态兜底、排序 tabs、筛选 chips、悬浮回到顶部
 */
(function () {
  'use strict';

  var zxy_keyword = zxy_getQuery('zxy_keyword') || '蓝牙耳机';
  var zxy_goods = document.getElementById('zxy_srch_goods');
  var zxy_meta = document.getElementById('zxy_srch_meta');
  var zxy_topBtn = document.getElementById('zxy_srch_top');

  var zxy_state = {
    zxy_sort: ''
  };

  /* ---------- 静态兜底数据（接口失败或为空时使用） ---------- */
  var ZXY_FALLBACK = [
    { zxy_id: 25, zxy_name: '联想投资异能者蓝牙耳机 半入耳式新款', zxy_price: 49, zxy_sales: 50000, zxy_image: 'images/zxy_p25.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 26, zxy_name: '全新Air8降噪版蓝牙耳机 ANC主动降噪', zxy_price: 46.62, zxy_sales: 50000, zxy_image: 'images/zxy_p26.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 27, zxy_name: '千元降噪Air4代 蓝牙耳机 入耳式', zxy_price: 45.33, zxy_sales: 100000, zxy_image: 'images/zxy_p27.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 28, zxy_name: '蓝牙耳机小米2025新款真无线入耳式游戏', zxy_price: 20.97, zxy_sales: 300000, zxy_image: 'images/zxy_p28.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 29, zxy_name: '联想蓝牙耳机 ANC智能消噪 全景环绕', zxy_price: 43.91, zxy_sales: 100000, zxy_image: 'images/zxy_p29.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 30, zxy_name: 'ThinkPlus W302t 顶配入耳式蓝牙耳机', zxy_price: 53.5, zxy_sales: 50000, zxy_image: 'images/zxy_p30.jpg', zxy_category_name: '蓝牙耳机' },
    { zxy_id: 9, zxy_name: '智能降噪蓝牙耳机 自适应主动降噪', zxy_price: 499, zxy_sales: 20000, zxy_image: 'images/zxy_p9.jpg', zxy_category_name: '蓝牙耳机' }
  ];

  /* ---------- 每个商品图片上的促销文案（纯 HTML 文本层） ---------- */
  var ZXY_ADS = {
    25: {
      brand: '异能者 联想投资', corner: '', title: '专属APP 个性随心',
      sub: '蓝牙5.0芯片 | 高清语音通话 | 澎湃沉浸式音质',
      bar: '游戏模式 · 个性调音 · 自定义触控', flag: '',
      tag: '双12', priceNote: '券后价', salesText: '100+人看过',
      shop: '音灵雅影音专营店', note: '月涨粉1万 深圳华强北',
      labels: ['退货宝', '包邮'], perks: ['消费券', '官方立减30元']
    },
    26: {
      brand: '官方正品', corner: '2026顶配新款', title: '新降噪八代',
      sub: 'ANC主动降噪 | 入耳式 | 高清通话',
      bar: '全功能还原 | 顺丰包邮', flag: '赠运费险',
      tag: '天猫', priceNote: '补贴价', salesText: '5万+人付款',
      shop: '数码严选专营店', note: '月涨粉2万 广东东莞',
      labels: ['以旧换新', '退货宝', '包邮'], perks: ['政府补贴15%', '消费券']
    },
    27: {
      brand: '品牌自营', corner: '双12大促', title: '千元降噪Air4代',
      sub: '125dB顶配主动降噪 | 90天免费试用',
      bar: '2026新款全功能 | 顺丰送货上门', flag: '全国补贴',
      tag: '双12', priceNote: '券后价', salesText: '10万+人付款',
      shop: '千元音频旗舰店', note: '月涨粉2千 华强北正品',
      labels: ['退货宝', '包邮'], perks: ['政府补贴15%', '消费券']
    },
    28: {
      brand: '国货严选', corner: '2026新款', title: '一年只充1次',
      sub: '舒适零压 | 沉浸音质 | 蓝牙5.4',
      bar: '舒适半入耳 | 超长续航', flag: '',
      tag: '天猫', priceNote: '券后价', salesText: '全网30万+人付款',
      shop: '国货数码旗舰店', note: '月涨粉50万 国货严选',
      labels: ['只换不修', '以旧换新', '退货宝'], perks: ['淘宝秒杀', '消费券']
    },
    29: {
      brand: 'Lenovo 联想', corner: '国货严选', title: '小贵!但特好听',
      sub: '高清音质 | 舒适佩戴 | 58h续航',
      bar: '千元音质 · 主动降噪 · 超长续航', flag: '',
      tag: '天猫', priceNote: '券后价', salesText: '全网10万+人付款',
      shop: '联想音频专营店', note: '月涨粉50万 国货严选',
      labels: ['以旧换新', '退货宝', '包邮'], perks: ['淘宝秒杀', '消费券']
    },
    30: {
      brand: 'Lenovo thinkplus', corner: '国货严选', title: '联想官方正品',
      sub: '360环绕音效 | LED智能电量 | 24H续航',
      bar: '澎湃音质 · 主动降噪 · 超长续航', flag: '国家补贴',
      tag: '双12', priceNote: '券后价', salesText: '5万+人付款',
      shop: 'ThinkPlus官方旗舰店', note: '月涨粉50万 国货严选',
      labels: ['以旧换新', '退货宝', '包邮'], perks: ['消费券', '官方立减12%']
    },
    9: {
      brand: '旗舰降噪', corner: '', title: '智能降噪耳机',
      sub: '自适应降噪 | 通透模式 | 长续航',
      bar: '限时直降 | 顺丰包邮', flag: '',
      tag: '天猫', priceNote: '券后价', salesText: '2000+人付款',
      shop: '智能音频旗舰店', note: '月涨粉8千 深圳南山',
      labels: ['退货宝', '包邮'], perks: ['消费券', '官方立减50元']
    }
  };

  var ZXY_AD_DEFAULT = {
    brand: '热卖好物', corner: '', title: '蓝牙耳机',
    sub: '高音质 | 低延迟 | 长续航',
    bar: '顺丰包邮 | 限时直降', flag: '',
    tag: '天猫', priceNote: '券后价', salesText: '',
    shop: '淘宝优选店', note: '月涨粉1万 品质好店',
    labels: ['退货宝', '包邮'], perks: ['消费券']
  };

  /* ---------- 工具函数 ---------- */
  function zxy_priceText(zxy_value) {
    var zxy_num = Number(zxy_value) || 0;
    if (zxy_num % 1 === 0) return String(zxy_num);
    return zxy_num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }

  function zxy_adOf(zxy_id) {
    return ZXY_ADS[String(zxy_id)] || ZXY_AD_DEFAULT;
  }

  function zxy_salesText(zxy_product, zxy_ad) {
    if (zxy_ad.salesText) return zxy_ad.salesText;
    var zxy_sales = Number(zxy_product.zxy_sales) || 0;
    if (!zxy_sales) return '';
    if (zxy_sales >= 10000) return (zxy_sales / 10000).toFixed(1).replace('.0', '') + '万+人付款';
    return zxy_sales + '+人付款';
  }

  function zxy_perkClass(zxy_text) {
    if (zxy_text.indexOf('补贴') > -1) return 'zxy_srch_perk_green';
    if (zxy_text.indexOf('立减') > -1 || zxy_text.indexOf('秒杀') > -1) return 'zxy_srch_perk_red';
    return 'zxy_srch_perk_orange';
  }

  /* ---------- 商品卡片 ---------- */
  function zxy_cardHtml(zxy_product) {
    var zxy_ad = zxy_adOf(zxy_product.zxy_id);
    var zxy_name = zxy_escapeHtml(zxy_product.zxy_name);
    var zxy_img = zxy_escapeHtml(zxy_imageUrl(zxy_product));
    var zxy_tagCls = zxy_ad.tag === '双12' ? 'zxy_srch_tag_12' : 'zxy_srch_tag_tm';
    var zxy_labels = (zxy_ad.labels || ['退货宝', '包邮']).map(function (zxy_item) {
      return '<span>' + zxy_escapeHtml(zxy_item) + '</span>';
    }).join('');
    var zxy_perks = (zxy_ad.perks || []).map(function (zxy_item) {
      return '<span class="zxy_srch_perk ' + zxy_perkClass(zxy_item) + '">' + zxy_escapeHtml(zxy_item) + '</span>';
    }).join('');
    var zxy_shop = zxy_escapeHtml(zxy_ad.shop);

    return (
      '<a class="zxy_srch_card" href="detail.html?zxy_id=' + encodeURIComponent(zxy_product.zxy_id) + '">' +
        '<div class="zxy_srch_pic">' +
          '<img src="' + zxy_img + '" alt="' + zxy_name + '" loading="lazy">' +
          '<div class="zxy_srch_ad">' +
            (zxy_ad.brand ? '<span class="zxy_srch_adbrand">' + zxy_escapeHtml(zxy_ad.brand) + '</span>' : '') +
            (zxy_ad.corner ? '<span class="zxy_srch_adcorner">' + zxy_escapeHtml(zxy_ad.corner) + '</span>' : '') +
            '<span class="zxy_srch_adtit">' + zxy_escapeHtml(zxy_ad.title) + '</span>' +
            '<span class="zxy_srch_adsub">' + zxy_escapeHtml(zxy_ad.sub) + '</span>' +
            (zxy_ad.flag ? '<span class="zxy_srch_adflag">' + zxy_escapeHtml(zxy_ad.flag) + '</span>' : '') +
            '<span class="zxy_srch_adbar">' + zxy_escapeHtml(zxy_ad.bar) + '</span>' +
          '</div>' +
        '</div>' +
        '<p class="zxy_srch_name"><span class="zxy_srch_tag ' + zxy_tagCls + '">' + zxy_escapeHtml(zxy_ad.tag) + '</span>' + zxy_name + '</p>' +
        '<div class="zxy_srch_price">' +
          '<span class="zxy_srch_unit">¥</span>' +
          '<b>' + zxy_priceText(zxy_product.zxy_price) + '</b>' +
          '<span class="zxy_srch_after">' + zxy_escapeHtml(zxy_ad.priceNote || '券后价') + '</span>' +
          '<span class="zxy_srch_sales">' + zxy_escapeHtml(zxy_salesText(zxy_product, zxy_ad)) + '</span>' +
        '</div>' +
        '<div class="zxy_srch_labels">' + zxy_labels + '</div>' +
        '<div class="zxy_srch_perks">' + zxy_perks + '</div>' +
        '<div class="zxy_srch_shop">' +
          '<span class="zxy_srch_shoplogo">' + zxy_escapeHtml(zxy_shop.charAt(0)) + '</span>' +
          '<span class="zxy_srch_shopname">' + zxy_shop + '</span>' +
          '<i>进店 ›</i>' +
        '</div>' +
        '<p class="zxy_srch_note">' + zxy_escapeHtml(zxy_ad.note) + '</p>' +
      '</a>'
    );
  }

  function zxy_render(zxy_list) {
    zxy_goods.innerHTML = zxy_list.map(zxy_cardHtml).join('');
  }

  function zxy_skeletonHtml() {
    var zxy_html = '';
    for (var zxy_i = 0; zxy_i < 4; zxy_i++) {
      zxy_html += '<div class="zxy_srch_sk"></div>';
    }
    return zxy_html;
  }

  /* ---------- 请求接口 ---------- */
  function zxy_load() {
    zxy_goods.innerHTML = zxy_skeletonHtml();
    zxy_meta.textContent = '正在加载商品…';

    var zxy_path = '/products' + zxy_query({
      zxy_keyword: zxy_keyword,
      zxy_pageSize: 6,
      zxy_sort: zxy_state.zxy_sort
    });

    zxy_request(zxy_path).then(function (zxy_data) {
      console.log('[搜索页] 关键词=' + zxy_keyword + '，接口返回：', zxy_data);
      var zxy_list = zxy_data && Array.isArray(zxy_data.zxy_list) ? zxy_data.zxy_list : [];
      if (!zxy_list.length) {
        console.error('[搜索页] 接口返回空列表，已使用静态兜底数据');
        zxy_render(ZXY_FALLBACK);
        zxy_meta.textContent = '接口暂无结果，已展示推荐商品';
        return;
      }
      // 综合排序下按参考图顺序展示耳机商品（销量排序保留接口顺序）
      if (zxy_state.zxy_sort !== 'sales' && zxy_keyword.indexOf('蓝牙耳机') > -1) {
        var zxy_pref = [25, 26, 27, 28, 29, 30];
        zxy_list = zxy_list.slice().sort(function (zxy_a, zxy_b) {
          var zxy_ai = zxy_pref.indexOf(Number(zxy_a.zxy_id));
          var zxy_bi = zxy_pref.indexOf(Number(zxy_b.zxy_id));
          if (zxy_ai === -1) zxy_ai = 99;
          if (zxy_bi === -1) zxy_bi = 99;
          return zxy_ai - zxy_bi;
        });
      }
      zxy_render(zxy_list);
      zxy_meta.textContent = '共 ' + (zxy_data.zxy_total || zxy_list.length) + ' 件商品 · 按销量优选';
    }).catch(function (zxy_err) {
      console.error('[搜索页] 商品接口请求失败，已使用静态兜底数据：', zxy_err);
      zxy_render(ZXY_FALLBACK);
      zxy_meta.textContent = '网络异常，已展示推荐商品';
      zxy_toast('网络异常，已为你展示推荐商品', 'error');
    });
  }

  /* ---------- 排序 tabs ---------- */
  function zxy_initTabs() {
    var zxy_tabs = document.querySelectorAll('#zxy_srch_tabs .zxy_srch_tab');
    Array.prototype.forEach.call(zxy_tabs, function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        var zxy_name = zxy_btn.dataset.zxyTab;
        Array.prototype.forEach.call(zxy_tabs, function (zxy_other) {
          zxy_other.classList.remove('zxy_active');
        });
        zxy_btn.classList.add('zxy_active');

        if (zxy_name === '销量') {
          zxy_state.zxy_sort = 'sales';
          zxy_load();
          zxy_toast('已按销量排序');
        } else if (zxy_name === '综合') {
          zxy_state.zxy_sort = '';
          zxy_load();
          zxy_toast('已按综合排序');
        } else {
          zxy_toast('当前筛选：' + zxy_name);
        }
      });
    });
  }

  /* ---------- 筛选 chips ---------- */
  function zxy_initChips() {
    var zxy_chips = document.querySelectorAll('#zxy_srch_chips .zxy_srch_chip');
    Array.prototype.forEach.call(zxy_chips, function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        zxy_btn.classList.toggle('zxy_active');
      });
    });

    document.getElementById('zxy_srch_funnel').addEventListener('click', function () {
      Array.prototype.forEach.call(zxy_chips, function (zxy_btn) {
        zxy_btn.classList.remove('zxy_active');
      });
      zxy_toast('筛选条件已重置');
    });
  }

  /* ---------- 其他交互 ---------- */
  function zxy_initMisc() {
    document.getElementById('zxy_srch_back').addEventListener('click', function () {
      history.back();
    });

    document.getElementById('zxy_srch_camera').addEventListener('click', function () {
      zxy_toast('拍照搜同款即将上线');
    });

    document.getElementById('zxy_srch_more').addEventListener('click', function () {
      zxy_toast('更多功能敬请期待');
    });

    document.getElementById('zxy_srch_gridbtn').addEventListener('click', function () {
      zxy_toast('当前为双列视图');
    });

    document.getElementById('zxy_srch_ai_more').addEventListener('click', function () {
      zxy_toast('正在为你加载更多新品');
    });

    document.getElementById('zxy_srch_coupon').addEventListener('click', function () {
      zxy_toast('已为你筛选可用消费券商品');
    });

    document.getElementById('zxy_srch_contact').addEventListener('click', function () {
      zxy_toast('客服小蜜正在赶来');
    });

    document.getElementById('zxy_srch_feedback').addEventListener('click', function () {
      zxy_toast('感谢反馈，我们会尽快处理');
    });

    zxy_topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', function () {
      zxy_topBtn.classList.toggle('zxy_show', window.scrollY > 400);
    }, { passive: true });
  }

  /* ---------- 初始化 ---------- */
  document.title = '淘宝 - ' + zxy_keyword;
  document.getElementById('zxy_srch_title').textContent = zxy_keyword;

  // AI 总结卡只对「蓝牙耳机」关键词展示，其他关键词搜索时隐藏该区域
  var zxy_aiPanel = document.getElementById('zxy_srch_ai');
  if (zxy_aiPanel && zxy_keyword.indexOf('蓝牙耳机') === -1) {
    zxy_aiPanel.style.display = 'none';
    console.log('[搜索页] 关键词「' + zxy_keyword + '」不展示 AI 总结卡');
  }

  zxy_initTabs();
  zxy_initChips();
  zxy_initMisc();
  zxy_load();

  if (typeof zxy_initShell === 'function') {
    zxy_initShell();
  }
})();
