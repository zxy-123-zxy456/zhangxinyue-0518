/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 页面：在线客服脚本（请求 POST /api/service，由后端代理七牛云接口）
 */

(function () {
  'use strict';

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';
  var zxy_apiUrl = zxy_apiBase + '/api/service';

  var zxy_form = document.getElementById('zxy_form');
  var zxy_input = document.getElementById('zxy_input');
  var zxy_sendBtn = document.getElementById('zxy_send');
  var zxy_messages = document.getElementById('zxy_messages');
  var zxy_quickBtns = document.querySelectorAll('.zxy_quick_btn');

  var zxy_history = [];
  var zxy_pending = false;

  document.getElementById('zxy_api_link').textContent = zxy_apiUrl;

  function zxy_scrollBottom() {
    zxy_messages.scrollTop = zxy_messages.scrollHeight;
  }

  function zxy_appendMessage(zxy_role, zxy_text, zxy_isError) {
    var zxy_msg = document.createElement('div');
    zxy_msg.className = 'zxy_msg zxy_msg--' + (zxy_isError ? 'error' : zxy_role);

    var zxy_name = document.createElement('span');
    zxy_name.className = 'zxy_msg_name';
    zxy_name.textContent = zxy_role === 'user' ? '我' : zxy_isError ? '错误提示' : '客服 小屿';

    var zxy_bubble = document.createElement('div');
    zxy_bubble.className = 'zxy_bubble';
    zxy_bubble.textContent = zxy_text;

    zxy_msg.appendChild(zxy_name);
    zxy_msg.appendChild(zxy_bubble);
    zxy_messages.appendChild(zxy_msg);
    zxy_scrollBottom();

    return zxy_msg;
  }

  function zxy_appendTyping() {
    var zxy_msg = document.createElement('div');
    zxy_msg.className = 'zxy_msg zxy_msg--ai';

    var zxy_name = document.createElement('span');
    zxy_name.className = 'zxy_msg_name';
    zxy_name.textContent = '客服 小屿';

    var zxy_bubble = document.createElement('div');
    zxy_bubble.className = 'zxy_bubble zxy_bubble--typing';
    zxy_bubble.textContent = '正在输入...';

    zxy_msg.appendChild(zxy_name);
    zxy_msg.appendChild(zxy_bubble);
    zxy_messages.appendChild(zxy_msg);
    zxy_scrollBottom();

    return zxy_msg;
  }

  function zxy_setPending(zxy_isPending) {
    zxy_pending = zxy_isPending;
    zxy_sendBtn.disabled = zxy_isPending;
    zxy_input.disabled = zxy_isPending;
    zxy_sendBtn.textContent = zxy_isPending ? '回复中' : '发送';

    zxy_quickBtns.forEach(function (zxy_btn) {
      zxy_btn.disabled = zxy_isPending;
    });
  }

  async function zxy_sendMessage(zxy_text) {
    zxy_appendMessage('user', zxy_text, false);
    zxy_history.push({ role: 'user', content: zxy_text });
    zxy_setPending(true);

    var zxy_typing = zxy_appendTyping();

    try {
      console.log('[zxy_service] 请求接口：', zxy_apiUrl, '，消息数：', zxy_history.length);

      var zxy_response = await fetch(zxy_apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: zxy_history })
      });

      var zxy_result = await zxy_response.json();

      if (zxy_typing.parentNode === zxy_messages) {
        zxy_messages.removeChild(zxy_typing);
      }

      if (zxy_result.code === 0) {
        console.log('[zxy_service] 接口返回数据：', zxy_result);
        var zxy_reply = zxy_result.data.reply;
        zxy_history.push({ role: 'assistant', content: zxy_reply });
        zxy_appendMessage('ai', zxy_reply, false);
      } else {
        console.error('[zxy_service] 接口返回失败：', zxy_result);
        zxy_history.pop();
        zxy_appendMessage('ai', zxy_result.msg || '客服回复失败，请稍后重试', true);
      }
    } catch (zxy_error) {
      console.error('[zxy_service] 请求异常：', zxy_error);

      if (zxy_typing.parentNode === zxy_messages) {
        zxy_messages.removeChild(zxy_typing);
      }

      zxy_history.pop();
      zxy_appendMessage(
        'ai',
        '请求异常（' + zxy_apiUrl + '），请确认后端服务已启动：' + zxy_error.message,
        true
      );
    } finally {
      zxy_setPending(false);
      zxy_input.focus();
    }
  }

  zxy_form.addEventListener('submit', function (zxy_event) {
    zxy_event.preventDefault();

    var zxy_text = zxy_input.value.trim();
    if (!zxy_text || zxy_pending) {
      return;
    }

    zxy_input.value = '';
    zxy_sendMessage(zxy_text);
  });

  zxy_input.addEventListener('keydown', function (zxy_event) {
    if (zxy_event.key === 'Enter' && !zxy_event.shiftKey) {
      zxy_event.preventDefault();
      zxy_form.requestSubmit();
    }
  });

  zxy_quickBtns.forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      if (zxy_pending) {
        return;
      }
      zxy_sendMessage(zxy_btn.textContent.trim());
    });
  });

  zxy_input.focus();
})();
