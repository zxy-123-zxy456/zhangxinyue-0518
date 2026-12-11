/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 页面：科技图文列表脚本（请求 GET /api/gallery 并渲染）
 */

(function () {
  'use strict';

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';
  var zxy_apiUrl = zxy_apiBase + '/api/gallery';
  var zxy_apiLink = document.getElementById('zxy_api_link');
  var zxy_countBox = document.getElementById('zxy_count');
  var zxy_stateBox = document.getElementById('zxy_state');
  var zxy_gridBox = document.getElementById('zxy_grid');

  zxy_apiLink.textContent = zxy_apiUrl;
  zxy_apiLink.href = zxy_apiUrl;

  function zxy_showState(zxy_text, zxy_isError) {
    zxy_stateBox.hidden = false;
    zxy_stateBox.textContent = zxy_text;
    zxy_stateBox.classList.toggle('zxy_state--error', Boolean(zxy_isError));
  }

  function zxy_createItem(zxy_item) {
    var zxy_article = document.createElement('article');
    zxy_article.className = 'zxy_item';

    var zxy_cover = document.createElement('div');
    zxy_cover.className = 'zxy_cover';

    var zxy_img = document.createElement('img');
    zxy_img.className = 'zxy_cover_img';
    zxy_img.loading = 'lazy';
    zxy_img.alt = zxy_item.title;
    zxy_img.src = zxy_item.img_url;
    zxy_img.addEventListener('error', function () {
      console.error('[zxy_gallery] 图片加载失败，已显示占位色块：', zxy_item.img_url);
      zxy_cover.classList.add('zxy_cover--empty');
      if (zxy_img.parentNode === zxy_cover) {
        zxy_cover.removeChild(zxy_img);
      }
    });

    var zxy_tag = document.createElement('span');
    zxy_tag.className = 'zxy_tag';
    zxy_tag.textContent = zxy_item.category;

    zxy_cover.appendChild(zxy_img);
    zxy_cover.appendChild(zxy_tag);

    var zxy_body = document.createElement('div');
    zxy_body.className = 'zxy_item_body';

    var zxy_title = document.createElement('h3');
    zxy_title.className = 'zxy_item_title';
    zxy_title.textContent = zxy_item.title;

    var zxy_desc = document.createElement('p');
    zxy_desc.className = 'zxy_item_desc';
    zxy_desc.textContent = zxy_item.description;

    var zxy_time = document.createElement('span');
    zxy_time.className = 'zxy_item_time';
    zxy_time.textContent = zxy_item.create_time;

    zxy_body.appendChild(zxy_title);
    zxy_body.appendChild(zxy_desc);
    zxy_body.appendChild(zxy_time);

    zxy_article.appendChild(zxy_cover);
    zxy_article.appendChild(zxy_body);

    return zxy_article;
  }

  function zxy_renderList(zxy_list) {
    zxy_gridBox.innerHTML = '';

    if (!zxy_list || zxy_list.length === 0) {
      zxy_countBox.textContent = '共 0 条';
      zxy_showState('数据库中暂无图文数据', false);
      return;
    }

    zxy_list.forEach(function (zxy_item) {
      zxy_gridBox.appendChild(zxy_createItem(zxy_item));
    });

    zxy_countBox.textContent = '共 ' + zxy_list.length + ' 条 · 来自 zxy_gallery 表';
    zxy_stateBox.hidden = true;
  }

  async function zxy_loadGallery() {
    console.log('[zxy_gallery] 请求接口：', zxy_apiUrl);

    try {
      var zxy_response = await fetch(zxy_apiUrl);
      var zxy_result = await zxy_response.json();

      if (zxy_result.code === 0) {
        console.log('[zxy_gallery] 接口返回数据：', zxy_result);
        zxy_renderList(zxy_result.data.list);
      } else {
        console.error('[zxy_gallery] 接口返回失败：', zxy_result);
        zxy_countBox.textContent = '加载失败';
        zxy_showState(zxy_result.msg || '图文列表获取失败', true);
      }
    } catch (zxy_error) {
      console.error('[zxy_gallery] 请求异常：', zxy_error);
      zxy_countBox.textContent = '加载失败';
      zxy_showState('请求异常（' + zxy_apiUrl + '），请确认后端服务已启动：' + zxy_error.message, true);
    }
  }

  zxy_loadGallery();
})();
