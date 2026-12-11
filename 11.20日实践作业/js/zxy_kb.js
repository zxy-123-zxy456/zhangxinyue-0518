/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 页面：知识库管理 + 知识库问答脚本
 */

(function () {
  'use strict';

  var zxy_apiBase = /^https?:$/.test(window.location.protocol) ? window.location.origin : 'http://localhost:8518';

  var zxy_kbSelect = document.getElementById('zxy_kb_select');
  var zxy_createForm = document.getElementById('zxy_create_form');
  var zxy_kbName = document.getElementById('zxy_kb_name');
  var zxy_kbDesc = document.getElementById('zxy_kb_desc');
  var zxy_refreshBtn = document.getElementById('zxy_refresh_kb');
  var zxy_deleteKbBtn = document.getElementById('zxy_delete_kb');

  var zxy_fileInput = document.getElementById('zxy_file');
  var zxy_uploadBtn = document.getElementById('zxy_upload_btn');
  var zxy_uploadState = document.getElementById('zxy_upload_state');

  var zxy_docList = document.getElementById('zxy_doc_list');
  var zxy_docEmpty = document.getElementById('zxy_doc_empty');

  var zxy_question = document.getElementById('zxy_question');
  var zxy_askBtn = document.getElementById('zxy_ask_btn');
  var zxy_answerBox = document.getElementById('zxy_answer');
  var zxy_answerMeta = document.getElementById('zxy_answer_meta');
  var zxy_answerBody = document.getElementById('zxy_answer_body');
  var zxy_sources = document.getElementById('zxy_sources');
  var zxy_askState = document.getElementById('zxy_ask_state');

  document.getElementById('zxy_api_list').textContent = zxy_apiBase + '/api/kb';
  document.getElementById('zxy_api_upload').textContent = zxy_apiBase + '/api/kb/:zxy_kb_id/upload';
  document.getElementById('zxy_api_ask').textContent = zxy_apiBase + '/api/kb/ask';

  function zxy_showState(zxy_el, zxy_text, zxy_type) {
    zxy_el.hidden = !zxy_text;
    zxy_el.textContent = zxy_text || '';
    zxy_el.className = 'zxy_state' + (zxy_type ? ' zxy_state--' + zxy_type : '');
  }

  function zxy_formatSize(zxy_bytes) {
    if (zxy_bytes < 1024) {
      return zxy_bytes + ' B';
    }
    if (zxy_bytes < 1024 * 1024) {
      return (zxy_bytes / 1024).toFixed(1) + ' KB';
    }
    return (zxy_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function zxy_currentKbId() {
    return Number(zxy_kbSelect.value) || null;
  }

  function zxy_renderSelect(zxy_list) {
    zxy_kbSelect.innerHTML = '';

    if (zxy_list.length === 0) {
      var zxy_option = document.createElement('option');
      zxy_option.value = '';
      zxy_option.textContent = '暂无知识库，请先新建';
      zxy_kbSelect.appendChild(zxy_option);
      zxy_uploadBtn.disabled = true;
      zxy_askBtn.disabled = true;
      zxy_deleteKbBtn.disabled = true;
      return;
    }

    zxy_list.forEach(function (zxy_kb) {
      var zxy_opt = document.createElement('option');
      zxy_opt.value = zxy_kb.zxy_kb_id;
      zxy_opt.textContent = zxy_kb.zxy_name;
      zxy_kbSelect.appendChild(zxy_opt);
    });

    zxy_uploadBtn.disabled = false;
    zxy_askBtn.disabled = false;
    zxy_deleteKbBtn.disabled = false;
  }

  async function zxy_loadKbs(zxy_selectId) {
    console.log('[zxy_kb] GET', zxy_apiBase + '/api/kb');

    try {
      var zxy_resp = await fetch(zxy_apiBase + '/api/kb');
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 知识库列表返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      var zxy_list = zxy_result.data.list || [];
      zxy_renderSelect(zxy_list);

      if (zxy_selectId) {
        zxy_kbSelect.value = String(zxy_selectId);
      }

      await zxy_loadDocs();
    } catch (zxy_err) {
      console.error('[zxy_kb] 获取知识库异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常（' + zxy_apiBase + '/api/kb）：' + zxy_err.message, 'error');
    }
  }

  function zxy_renderDocs(zxy_list) {
    zxy_docList.innerHTML = '';

    if (zxy_list.length === 0) {
      zxy_docEmpty.hidden = false;
      zxy_docEmpty.textContent = '当前知识库还没有文档，试试上传 TXT / DOCX / PPTX / PDF';
      return;
    }

    zxy_docEmpty.hidden = true;

    zxy_list.forEach(function (zxy_doc) {
      var zxy_item = document.createElement('div');
      zxy_item.className = 'zxy_doc_item';

      var zxy_type = document.createElement('span');
      zxy_type.className = 'zxy_doc_type';
      zxy_type.textContent = String(zxy_doc.zxy_file_type).toUpperCase();

      var zxy_main = document.createElement('div');
      zxy_main.className = 'zxy_doc_main';

      var zxy_name = document.createElement('div');
      zxy_name.className = 'zxy_doc_name';
      zxy_name.textContent = zxy_doc.zxy_file_name;

      var zxy_meta = document.createElement('div');
      zxy_meta.className = 'zxy_doc_meta';
      zxy_meta.textContent =
        zxy_formatSize(zxy_doc.zxy_file_size) + ' · 字符 ' + zxy_doc.zxy_content_length +
        ' · 切片 ' + zxy_doc.zxy_chunk_count + ' · ' + zxy_doc.zxy_create_time;

      zxy_main.appendChild(zxy_name);
      zxy_main.appendChild(zxy_meta);

      var zxy_delBtn = document.createElement('button');
      zxy_delBtn.className = 'zxy_mini_btn zxy_mini_btn--danger';
      zxy_delBtn.type = 'button';
      zxy_delBtn.textContent = '删除';
      zxy_delBtn.addEventListener('click', function () {
        zxy_deleteDoc(zxy_doc.zxy_doc_id, zxy_doc.zxy_file_name);
      });

      zxy_item.appendChild(zxy_type);
      zxy_item.appendChild(zxy_main);
      zxy_item.appendChild(zxy_delBtn);
      zxy_docList.appendChild(zxy_item);
    });
  }

  async function zxy_loadDocs() {
    var zxy_kbId = zxy_currentKbId();

    if (!zxy_kbId) {
      zxy_renderDocs([]);
      zxy_docEmpty.textContent = '请先新建或选择知识库';
      return;
    }

    var zxy_url = zxy_apiBase + '/api/kb/' + zxy_kbId + '/docs';
    console.log('[zxy_kb] GET', zxy_url);

    try {
      var zxy_resp = await fetch(zxy_url);
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 文档列表返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      zxy_renderDocs(zxy_result.data.list || []);
    } catch (zxy_err) {
      console.error('[zxy_kb] 获取文档异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常（' + zxy_url + '）：' + zxy_err.message, 'error');
    }
  }

  async function zxy_createKb(zxy_event) {
    zxy_event.preventDefault();

    var zxy_name = zxy_kbName.value.trim();
    if (!zxy_name) {
      zxy_showState(zxy_uploadState, '请输入知识库名称', 'error');
      return;
    }

    var zxy_payload = { name: zxy_name, desc: zxy_kbDesc.value.trim() };
    console.log('[zxy_kb] POST', zxy_apiBase + '/api/kb', zxy_payload);

    try {
      var zxy_resp = await fetch(zxy_apiBase + '/api/kb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zxy_payload)
      });
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 新建知识库返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      zxy_kbName.value = '';
      zxy_kbDesc.value = '';
      zxy_showState(zxy_uploadState, '知识库「' + zxy_name + '」创建成功', 'ok');
      await zxy_loadKbs(zxy_result.data.zxy_kb_id);
    } catch (zxy_err) {
      console.error('[zxy_kb] 新建知识库异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常：' + zxy_err.message, 'error');
    }
  }

  async function zxy_deleteKb() {
    var zxy_kbId = zxy_currentKbId();
    if (!zxy_kbId) {
      return;
    }

    if (!window.confirm('删除知识库会同时删除其中所有文档与切片，确定继续？')) {
      return;
    }

    try {
      var zxy_resp = await fetch(zxy_apiBase + '/api/kb/' + zxy_kbId, { method: 'DELETE' });
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 删除知识库返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      zxy_showState(zxy_uploadState, '知识库已删除', 'ok');
      await zxy_loadKbs();
    } catch (zxy_err) {
      console.error('[zxy_kb] 删除知识库异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常：' + zxy_err.message, 'error');
    }
  }

  async function zxy_uploadFile() {
    var zxy_kbId = zxy_currentKbId();
    var zxy_file = zxy_fileInput.files[0];

    if (!zxy_kbId) {
      zxy_showState(zxy_uploadState, '请先选择知识库', 'error');
      return;
    }

    if (!zxy_file) {
      zxy_showState(zxy_uploadState, '请选择要上传的文件', 'error');
      return;
    }

    var zxy_formData = new FormData();
    zxy_formData.append('file', zxy_file);

    zxy_uploadBtn.disabled = true;
    zxy_uploadBtn.textContent = '解析中';
    zxy_showState(zxy_uploadState, '正在上传并解析「' + zxy_file.name + '」...');

    var zxy_url = zxy_apiBase + '/api/kb/' + zxy_kbId + '/upload';
    console.log('[zxy_kb] POST', zxy_url, '文件：', zxy_file.name, zxy_file.size + ' 字节');

    try {
      var zxy_resp = await fetch(zxy_url, { method: 'POST', body: zxy_formData });
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 上传返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      var zxy_data = zxy_result.data;
      zxy_showState(
        zxy_uploadState,
        '解析成功：' + zxy_data.zxy_file_name + '，字符 ' + zxy_data.zxy_content_length +
          '，生成切片 ' + zxy_data.zxy_chunk_count + ' 个',
        'ok'
      );
      zxy_fileInput.value = '';
      await zxy_loadDocs();
    } catch (zxy_err) {
      console.error('[zxy_kb] 上传异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常（' + zxy_url + '）：' + zxy_err.message, 'error');
    } finally {
      zxy_uploadBtn.disabled = false;
      zxy_uploadBtn.textContent = '上传并解析';
    }
  }

  async function zxy_deleteDoc(zxy_docId, zxy_fileName) {
    if (!window.confirm('确定删除文档「' + zxy_fileName + '」及其全部切片？')) {
      return;
    }

    try {
      var zxy_resp = await fetch(zxy_apiBase + '/api/kb/doc/' + zxy_docId, { method: 'DELETE' });
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 删除文档返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_uploadState, zxy_result.msg, 'error');
        return;
      }

      zxy_showState(zxy_uploadState, '文档「' + zxy_fileName + '」已删除', 'ok');
      await zxy_loadDocs();
    } catch (zxy_err) {
      console.error('[zxy_kb] 删除文档异常：', zxy_err);
      zxy_showState(zxy_uploadState, '请求异常：' + zxy_err.message, 'error');
    }
  }

  function zxy_renderAnswer(zxy_data) {
    zxy_answerBox.hidden = false;
    zxy_answerBody.textContent = zxy_data.answer;
    zxy_answerMeta.textContent =
      (zxy_data.model ? zxy_data.model + ' · ' : '') + '引用片段 ' + (zxy_data.sources ? zxy_data.sources.length : 0) + ' 条';

    zxy_sources.innerHTML = '';
    (zxy_data.sources || []).forEach(function (zxy_src, zxy_index) {
      var zxy_item = document.createElement('div');
      zxy_item.className = 'zxy_source_item';

      var zxy_tag = document.createElement('span');
      zxy_tag.className = 'zxy_source_tag';
      zxy_tag.textContent = '资料 ' + (zxy_index + 1);

      zxy_item.appendChild(zxy_tag);
      zxy_item.appendChild(
        document.createTextNode(
          zxy_src.file_name + ' · 片段 #' + zxy_src.chunk_index + ' · 相关度 ' + zxy_src.score +
            '｜' + zxy_src.snippet + '...'
        )
      );
      zxy_sources.appendChild(zxy_item);
    });
  }

  async function zxy_ask() {
    var zxy_text = zxy_question.value.trim();

    if (!zxy_text) {
      zxy_showState(zxy_askState, '请输入问题', 'error');
      return;
    }

    var zxy_payload = { question: zxy_text, kb_id: zxy_currentKbId() };
    console.log('[zxy_kb] POST', zxy_apiBase + '/api/kb/ask', '请求参数：', zxy_payload);

    zxy_askBtn.disabled = true;
    zxy_askBtn.textContent = '检索中';
    zxy_showState(zxy_askState, '正在检索知识库并请求大模型...');

    try {
      var zxy_resp = await fetch(zxy_apiBase + '/api/kb/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zxy_payload)
      });
      var zxy_result = await zxy_resp.json();
      console.log('[zxy_kb] 问答返回：', zxy_result);

      if (zxy_result.code !== 0) {
        zxy_showState(zxy_askState, zxy_result.msg, 'error');
        return;
      }

      zxy_showState(zxy_askState, '');
      zxy_renderAnswer(zxy_result.data);
    } catch (zxy_err) {
      console.error('[zxy_kb] 问答异常：', zxy_err);
      zxy_showState(zxy_askState, '请求异常（' + zxy_apiBase + '/api/kb/ask）：' + zxy_err.message, 'error');
    } finally {
      zxy_askBtn.disabled = false;
      zxy_askBtn.textContent = '提问';
    }
  }

  zxy_kbSelect.addEventListener('change', zxy_loadDocs);
  zxy_refreshBtn.addEventListener('click', function () {
    zxy_loadKbs();
  });
  zxy_deleteKbBtn.addEventListener('click', zxy_deleteKb);
  zxy_createForm.addEventListener('submit', zxy_createKb);
  zxy_uploadBtn.addEventListener('click', zxy_uploadFile);
  zxy_askBtn.addEventListener('click', zxy_ask);

  zxy_loadKbs();
})();
