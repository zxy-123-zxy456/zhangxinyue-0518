/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 页面：图像识别脚本（请求 POST /api/vision）
 */

(function () {
  'use strict';

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';
  var zxy_apiUrl = zxy_apiBase + '/api/vision';

  var zxy_input = document.getElementById('zxy_image');
  var zxy_btn = document.getElementById('zxy_recognize_btn');
  var zxy_state = document.getElementById('zxy_state');
  var zxy_previewBox = document.getElementById('zxy_preview_box');
  var zxy_previewImg = document.getElementById('zxy_preview_img');
  var zxy_previewMeta = document.getElementById('zxy_preview_meta');
  var zxy_resultPanel = document.getElementById('zxy_result_panel');
  var zxy_resultMeta = document.getElementById('zxy_result_meta');
  var zxy_resultBody = document.getElementById('zxy_result_body');

  var zxy_objectUrl = null;

  document.getElementById('zxy_api_link').textContent = zxy_apiUrl;

  function zxy_showState(zxy_text, zxy_type) {
    zxy_state.hidden = !zxy_text;
    zxy_state.textContent = zxy_text || '';
    zxy_state.className = 'zxy_state' + (zxy_type ? ' zxy_state--' + zxy_type : '');
  }

  function zxy_formatSize(zxy_bytes) {
    if (zxy_bytes < 1024 * 1024) {
      return (zxy_bytes / 1024).toFixed(1) + ' KB';
    }
    return (zxy_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  zxy_input.addEventListener('change', function () {
    var zxy_file = zxy_input.files[0];

    zxy_resultPanel.hidden = true;
    zxy_showState('');

    if (!zxy_file) {
      zxy_previewBox.hidden = true;
      zxy_btn.disabled = true;
      return;
    }

    if (zxy_objectUrl) {
      URL.revokeObjectURL(zxy_objectUrl);
    }

    zxy_objectUrl = URL.createObjectURL(zxy_file);
    zxy_previewImg.src = zxy_objectUrl;
    zxy_previewMeta.textContent = zxy_file.name + ' · ' + zxy_formatSize(zxy_file.size) + ' · ' + zxy_file.type;
    zxy_previewBox.hidden = false;
    zxy_btn.disabled = false;
  });

  async function zxy_recognize() {
    var zxy_file = zxy_input.files[0];

    if (!zxy_file) {
      zxy_showState('请先选择一张图片', 'error');
      return;
    }

    var zxy_formData = new FormData();
    zxy_formData.append('image', zxy_file);

    zxy_btn.disabled = true;
    zxy_btn.textContent = '识别中';
    zxy_showState('正在上传图片并请求视觉大模型，请稍候...');

    console.log('[zxy_vision] POST', zxy_apiUrl, '图片：', zxy_file.name, zxy_file.size + ' 字节', zxy_file.type);

    try {
      var zxy_response = await fetch(zxy_apiUrl, { method: 'POST', body: zxy_formData });
      var zxy_result = await zxy_response.json();
      console.log('[zxy_vision] 接口返回数据：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_result.msg, 'error');
        return;
      }

      var zxy_data = zxy_result.data;
      zxy_showState('识别完成，图片描述已生成', 'ok');
      zxy_resultPanel.hidden = false;
      zxy_resultBody.textContent = zxy_data.description;
      zxy_resultMeta.textContent =
        '模型：' + zxy_data.model +
        (zxy_data.usage ? ' · 消耗 tokens：' + zxy_data.usage.total_tokens : '');
      zxy_resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (zxy_error) {
      console.error('[zxy_vision] 请求异常：', zxy_error);
      zxy_showState('请求异常（' + zxy_apiUrl + '），请确认后端服务已启动：' + zxy_error.message, 'error');
    } finally {
      zxy_btn.disabled = false;
      zxy_btn.textContent = '开始识别';
    }
  }

  zxy_btn.addEventListener('click', zxy_recognize);
})();
