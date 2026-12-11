/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 页面：数据库连接测试脚本（调用 POST /api/db-test）
 */

(function () {
  'use strict';

  var zxy_form = document.getElementById('zxy_db_form');
  var zxy_usernameInput = document.getElementById('zxy_username');
  var zxy_passwordInput = document.getElementById('zxy_password');
  var zxy_submitButton = document.getElementById('zxy_submit');
  var zxy_resultBox = document.getElementById('zxy_result');
  var zxy_resultTitle = document.getElementById('zxy_result_title');
  var zxy_resultDetail = document.getElementById('zxy_result_detail');

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';
  var zxy_apiUrl = zxy_apiBase + '/api/db-test';

  function zxy_showResult(zxy_isSuccess, zxy_title, zxy_detail) {
    zxy_resultBox.hidden = false;
    zxy_resultBox.classList.remove('zxy_result--success', 'zxy_result--error');
    zxy_resultBox.classList.add(zxy_isSuccess ? 'zxy_result--success' : 'zxy_result--error');
    zxy_resultTitle.textContent = zxy_title;
    zxy_resultDetail.textContent = zxy_detail || '';
  }

  function zxy_setLoading(zxy_loading) {
    zxy_submitButton.disabled = zxy_loading;
    zxy_submitButton.textContent = zxy_loading ? '测试中...' : '测试连接';
  }

  async function zxy_testConnection() {
    var zxy_payload = {
      username: zxy_usernameInput.value.trim(),
      password: zxy_passwordInput.value
    };

    zxy_setLoading(true);

    try {
      var zxy_response = await fetch(zxy_apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zxy_payload)
      });

      var zxy_data = await zxy_response.json();

      if (zxy_data.code === 0) {
        console.log('[zxy_db_test] 连接成功：', zxy_data);
        zxy_showResult(true, zxy_data.msg, 'MySQL 版本：' + (zxy_data.data && zxy_data.data.version ? zxy_data.data.version : '未知'));
      } else {
        console.error('[zxy_db_test] 连接失败：', zxy_data);
        zxy_showResult(false, zxy_data.msg || '数据库连接失败', '错误码：' + zxy_data.code);
      }
    } catch (zxy_error) {
      console.error('[zxy_db_test] 请求异常：', zxy_error);
      zxy_showResult(false, '请求异常，请确认后端服务已启动', '请求地址：' + zxy_apiUrl + '｜' + zxy_error.message);
    } finally {
      zxy_setLoading(false);
    }
  }

  zxy_form.addEventListener('submit', function (zxy_event) {
    zxy_event.preventDefault();

    if (!zxy_usernameInput.value.trim()) {
      console.error('[zxy_db_test] 用户名为空');
      zxy_showResult(false, '请填写用户名', '用户名为空，无法测试连接');
      return;
    }

    zxy_testConnection();
  });
})();
