/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 消息页脚本：消息接口渲染、清除未读、AI 购物助手对话（调用 /api/ai/chat 大模型接口）
 */
(function () {
  const zxy_listBox = document.getElementById('zxy_msg_list');
  const zxy_unreadEl = document.getElementById('zxy_msg_unread');
  const zxy_aiMask = document.getElementById('zxy_ai_mask');
  const zxy_aiPanel = document.getElementById('zxy_ai_panel');
  const zxy_aiBody = document.getElementById('zxy_ai_body');
  const zxy_aiSource = document.getElementById('zxy_ai_source');
  const zxy_aiForm = document.getElementById('zxy_ai_form');
  const zxy_aiInput = document.getElementById('zxy_ai_input');
  const zxy_aiSend = document.getElementById('zxy_ai_send');

  /** 单条消息 */
  function zxy_msgHtml(zxy_msg) {
    const zxy_color = zxy_msg.zxy_color || 'orange';
    const zxy_icon = zxy_msg.zxy_icon || (zxy_msg.zxy_title || '').slice(0, 1);
    return (
      '<div class="zxy_msg_item" data-zxy-msg="' + zxy_msg.zxy_id + '" data-zxy-title="' + zxy_escapeHtml(zxy_msg.zxy_title) + '">' +
      '<span class="zxy_msg_icon zxy_c_' + zxy_escapeHtml(zxy_color) + '">' + zxy_escapeHtml(zxy_icon) + '</span>' +
      '<div class="zxy_msg_body">' +
      '<div class="zxy_msg_title_row"><h3>' + zxy_escapeHtml(zxy_msg.zxy_title) + '</h3><time>' + zxy_escapeHtml(zxy_msg.zxy_time) + '</time></div>' +
      '<p>' + zxy_escapeHtml(zxy_msg.zxy_desc) + '</p>' +
      '</div>' +
      (Number(zxy_msg.zxy_unread) > 0 ? '<span class="zxy_msg_badge">' + zxy_msg.zxy_unread + '</span>' : '') +
      '</div>'
    );
  }

  function zxy_renderMessages(zxy_list, zxy_unread) {
    const zxy_top = zxy_list.filter(function (zxy_msg) {
      return zxy_msg.zxy_section === 'top';
    });
    const zxy_recent = zxy_list.filter(function (zxy_msg) {
      return zxy_msg.zxy_section === 'recent';
    });
    const zxy_older = zxy_list.filter(function (zxy_msg) {
      return zxy_msg.zxy_section === 'older';
    });

    zxy_listBox.innerHTML =
      zxy_top.map(zxy_msgHtml).join('') +
      zxy_recent.map(zxy_msgHtml).join('') +
      (zxy_older.length ? '<div class="zxy_msg_section" style="padding-left:0;">两周前的消息</div>' + zxy_older.map(zxy_msgHtml).join('') : '');

    zxy_unreadEl.textContent = zxy_unread;
    localStorage.setItem('zxy_msg_unread', zxy_unread);
    zxy_renderMsgBadge();
    console.log('[消息页] 共 ' + zxy_list.length + ' 条消息，未读 ' + zxy_unread + ' 条');
  }

  async function zxy_loadMessages() {
    try {
      const zxy_data = await zxy_request('/messages');
      zxy_renderMessages(zxy_data.zxy_list || [], zxy_data.zxy_unread || 0);
    } catch (zxy_err) {
      zxy_listBox.innerHTML = '<div class="zxy_empty">消息加载失败：' + zxy_escapeHtml(zxy_err.message) + '</div>';
      zxy_toast('消息加载失败，请检查后端服务', 'error');
    }
  }

  async function zxy_clearUnread() {
    try {
      await zxy_request('/messages/read', { zxy_method: 'POST' });
      zxy_unreadEl.textContent = '0';
      localStorage.setItem('zxy_msg_unread', '0');
      zxy_renderMsgBadge();
      document.querySelectorAll('.zxy_msg_badge').forEach(function (zxy_badge) {
        zxy_badge.remove();
      });
      zxy_toast('已清除全部未读');
    } catch (zxy_err) {
      zxy_toast(zxy_err.message, 'error');
    }
  }

  /* -------------- AI 购物助手 -------------- */
  function zxy_openAi() {
    zxy_aiMask.classList.add('zxy_show');
    zxy_aiPanel.classList.add('zxy_show');
    document.body.style.overflow = 'hidden';
    setTimeout(function () {
      zxy_aiBody.scrollTop = 0;
    }, 320);
  }

  function zxy_closeAi() {
    zxy_aiMask.classList.remove('zxy_show');
    zxy_aiPanel.classList.remove('zxy_show');
    document.body.style.overflow = '';
  }

  function zxy_addBubble(zxy_role, zxy_text) {
    const zxy_item = document.createElement('div');
    zxy_item.className = 'zxy_ai_msg' + (zxy_role === 'user' ? ' zxy_ai_user' : '');
    const zxy_avatar = document.createElement('span');
    zxy_avatar.className = 'zxy_ai_avatar';
    zxy_avatar.textContent = zxy_role === 'user' ? '我' : 'AI';
    const zxy_bubble = document.createElement('div');
    zxy_bubble.className = 'zxy_ai_bubble';
    zxy_bubble.textContent = zxy_text;
    zxy_item.appendChild(zxy_avatar);
    zxy_item.appendChild(zxy_bubble);
    zxy_aiBody.appendChild(zxy_item);
    zxy_aiBody.scrollTop = zxy_aiBody.scrollHeight;
    return zxy_item;
  }

  function zxy_addProducts(zxy_products) {
    if (!zxy_products || !zxy_products.length) return;
    const zxy_box = document.createElement('div');
    zxy_box.className = 'zxy_ai_products';
    zxy_box.innerHTML = zxy_products.map(function (zxy_p) {
      return (
        '<a class="zxy_ai_product" href="detail.html?zxy_id=' + zxy_p.zxy_id + '">' +
        '<img src="' + zxy_imageUrl(zxy_p) + '" alt="' + zxy_escapeHtml(zxy_p.zxy_name) + '">' +
        '<p>' + zxy_escapeHtml(zxy_p.zxy_name) + '</p>' +
        '<b>¥' + Number(zxy_p.zxy_price).toFixed(1) + '</b></a>'
      );
    }).join('');
    zxy_aiBody.appendChild(zxy_box);
    zxy_aiBody.scrollTop = zxy_aiBody.scrollHeight;
  }

  function zxy_wait(zxy_ms) {
    return new Promise(function (zxy_resolve) {
      setTimeout(zxy_resolve, zxy_ms);
    });
  }

  async function zxy_ask(zxy_question) {
    const zxy_text = String(zxy_question || '').trim();
    if (!zxy_text) return;
    zxy_addBubble('user', zxy_text);
    zxy_aiInput.value = '';
    zxy_aiForm.classList.remove('zxy_has_text');
    zxy_aiSend.disabled = true;
    zxy_aiInput.disabled = true;
    const zxy_typing = zxy_addBubble('ai', '淘淘正在挑选…');
    zxy_typing.classList.add('zxy_ai_typing');

    const zxy_start = Date.now();
    try {
      const zxy_data = await zxy_request('/ai/chat', {
        zxy_method: 'POST',
        zxy_body: { zxy_message: zxy_text }
      });
      // 模拟真人思考节奏：至少停留 1.6~2.6 秒再展示回复
      const zxy_delay = 1600 + Math.random() * 1000;
      await zxy_wait(Math.max(0, zxy_delay - (Date.now() - zxy_start)));
      zxy_aiBody.removeChild(zxy_typing);
      zxy_addBubble('ai', zxy_data.zxy_reply);
      zxy_addProducts(zxy_data.zxy_products);
      zxy_aiSource.textContent = zxy_data.zxy_source === 'llm'
        ? '由大模型实时生成'
        : '本地商品库智能推荐（配置 LLM_API_KEY 后启用大模型）';
      console.log('[AI购物助手] 来源：' + zxy_data.zxy_source);
    } catch (zxy_err) {
      zxy_aiBody.removeChild(zxy_typing);
      zxy_addBubble('ai', '抱歉，淘淘暂时开小差了：' + zxy_err.message);
      zxy_aiSource.textContent = '服务异常，请稍后再试';
    } finally {
      zxy_aiSend.disabled = false;
      zxy_aiInput.disabled = false;
      zxy_aiInput.focus();
    }
  }

  function zxy_initAi() {
    document.getElementById('zxy_ai_close').addEventListener('click', zxy_closeAi);
    zxy_aiMask.addEventListener('click', zxy_closeAi);

    zxy_aiForm.addEventListener('submit', function (zxy_event) {
      zxy_event.preventDefault();
      zxy_ask(zxy_aiInput.value);
    });

    // 输入有内容时把“+”切换为橙色发送箭头
    zxy_aiInput.addEventListener('input', function () {
      zxy_aiForm.classList.toggle('zxy_has_text', zxy_aiInput.value.trim() !== '');
    });

    document.querySelectorAll('[data-zxy-ask]').forEach(function (zxy_btn) {
      zxy_btn.addEventListener('click', function () {
        zxy_ask(zxy_btn.dataset.zxyAsk);
      });
    });
  }

  function zxy_initList() {
    zxy_listBox.addEventListener('click', function (zxy_event) {
      const zxy_item = zxy_event.target.closest('[data-zxy-msg]');
      if (!zxy_item) return;
      const zxy_title = zxy_item.dataset.zxyTitle || '';
      if (zxy_title.indexOf('AI') >= 0) {
        zxy_openAi();
        return;
      }
      zxy_toast('「' + zxy_title + '」详情为课程演示内容');
    });
    document.getElementById('zxy_msg_readall').addEventListener('click', zxy_clearUnread);
  }

  document.addEventListener('DOMContentLoaded', function () {
    zxy_initShell();
    zxy_initList();
    zxy_initAi();
    zxy_loadMessages();
  });
})();
