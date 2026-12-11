/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 页面：科技新闻列表脚本（请求 GET /api/news 并渲染）
 */

(function () {
  'use strict';

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';
  var zxy_apiUrl = zxy_apiBase + '/api/news';
  var zxy_apiLink = document.getElementById('zxy_api_link');
  var zxy_countBox = document.getElementById('zxy_count');
  var zxy_stateBox = document.getElementById('zxy_state');
  var zxy_listBox = document.getElementById('zxy_list');

  zxy_apiLink.textContent = zxy_apiUrl;
  zxy_apiLink.href = zxy_apiUrl;

  function zxy_showState(zxy_text, zxy_isError) {
    zxy_stateBox.hidden = false;
    zxy_stateBox.textContent = zxy_text;
    zxy_stateBox.classList.toggle('zxy_state--error', Boolean(zxy_isError));
  }

  function zxy_createItem(zxy_news, zxy_index) {
    var zxy_item = document.createElement('li');
    zxy_item.className = 'zxy_item';

    var zxy_top = document.createElement('div');
    zxy_top.className = 'zxy_item_top';

    var zxy_indexSpan = document.createElement('span');
    zxy_indexSpan.className = 'zxy_item_index';
    zxy_indexSpan.textContent = zxy_index < 10 ? '0' + zxy_index : String(zxy_index);

    var zxy_tag = document.createElement('span');
    zxy_tag.className = 'zxy_tag';
    zxy_tag.textContent = zxy_news.source;

    var zxy_time = document.createElement('span');
    zxy_time.className = 'zxy_item_time';
    zxy_time.textContent = zxy_news.publish_time;

    zxy_top.appendChild(zxy_indexSpan);
    zxy_top.appendChild(zxy_tag);
    zxy_top.appendChild(zxy_time);

    var zxy_title = document.createElement('h3');
    zxy_title.className = 'zxy_item_title';
    zxy_title.textContent = zxy_news.title;

    var zxy_summary = document.createElement('p');
    zxy_summary.className = 'zxy_item_summary';
    zxy_summary.textContent = zxy_news.summary;

    zxy_item.appendChild(zxy_top);
    zxy_item.appendChild(zxy_title);
    zxy_item.appendChild(zxy_summary);

    return zxy_item;
  }

  function zxy_renderList(zxy_list) {
    zxy_listBox.innerHTML = '';

    if (!zxy_list || zxy_list.length === 0) {
      zxy_countBox.textContent = '共 0 条';
      zxy_showState('数据库中暂无新闻数据', false);
      return;
    }

    zxy_list.forEach(function (zxy_news, zxy_i) {
      zxy_listBox.appendChild(zxy_createItem(zxy_news, zxy_i + 1));
    });

    zxy_countBox.textContent = '共 ' + zxy_list.length + ' 条 · 来自 zxy_news 表';
    zxy_stateBox.hidden = true;
  }

  async function zxy_loadNews() {
    console.log('[zxy_news] 请求接口：', zxy_apiUrl);

    try {
      var zxy_response = await fetch(zxy_apiUrl);
      var zxy_result = await zxy_response.json();

      if (zxy_result.code === 0) {
        console.log('[zxy_news] 接口返回数据：', zxy_result);
        zxy_renderList(zxy_result.data.list);
      } else {
        console.error('[zxy_news] 接口返回失败：', zxy_result);
        zxy_countBox.textContent = '加载失败';
        zxy_showState(zxy_result.msg || '新闻列表获取失败', true);
      }
    } catch (zxy_error) {
      console.error('[zxy_news] 请求异常：', zxy_error);
      zxy_countBox.textContent = '加载失败';
      zxy_showState('请求异常（' + zxy_apiUrl + '），请确认后端服务已启动：' + zxy_error.message, true);
    }
  }

  zxy_loadNews();
})();
