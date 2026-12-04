/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  接口请求封装：统一 /api 前缀、Token 携带、登录态保持、控制台输出、401 跳转
*/
var ZXY_API_BASE = '/api';
var ZXY_KEYS = {
  zxy_token: 'zxy_token',
  zxy_user: 'zxy_user',
  zxy_cart: 'zxy_cart'
};

function zxy_getToken() {
  return localStorage.getItem(ZXY_KEYS.zxy_token) || '';
}

function zxy_setAuth(zxy_token, zxy_user) {
  localStorage.setItem(ZXY_KEYS.zxy_token, zxy_token);
  localStorage.setItem(ZXY_KEYS.zxy_user, JSON.stringify(zxy_user || {}));
}

function zxy_clearAuth() {
  localStorage.removeItem(ZXY_KEYS.zxy_token);
  localStorage.removeItem(ZXY_KEYS.zxy_user);
}

function zxy_getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(ZXY_KEYS.zxy_user) || 'null');
  } catch (zxy_err) {
    console.error('[本地用户解析失败]', zxy_err);
    return null;
  }
}

/**
 * 统一请求方法
 * @param {string} zxy_path 例如 /products?zxy_page=1
 * @param {{zxy_method?:string, zxy_body?:any}} zxy_options
 */
async function zxy_request(zxy_path, zxy_options) {
  var zxy_opts = zxy_options || {};
  var zxy_method = zxy_opts.zxy_method || 'GET';
  var zxy_headers = { 'Content-Type': 'application/json' };
  var zxy_token = zxy_getToken();
  if (zxy_token) {
    zxy_headers.Authorization = 'Bearer ' + zxy_token;
  }

  var zxy_config = { method: zxy_method, headers: zxy_headers };
  if (zxy_opts.zxy_body !== undefined) {
    zxy_config.body = JSON.stringify(zxy_opts.zxy_body);
  }

  console.log('[API请求]', zxy_method, ZXY_API_BASE + zxy_path, zxy_opts.zxy_body || '');

  var zxy_res;
  try {
    zxy_res = await fetch(ZXY_API_BASE + zxy_path, zxy_config);
  } catch (zxy_err) {
    console.error('[API网络错误]', zxy_path, zxy_err);
    throw new Error('网络异常，请确认后端服务已启动（8518 端口）');
  }

  var zxy_json = null;
  try {
    zxy_json = await zxy_res.json();
  } catch (zxy_err) {
    console.error('[API响应解析失败]', zxy_path, zxy_err);
    throw new Error('服务器响应格式异常');
  }

  console.log('[API响应]', zxy_method, zxy_path, zxy_json);

  if (zxy_res.status === 401) {
    zxy_clearAuth();
    if (!location.pathname.endsWith('login.html')) {
      var zxy_current = location.pathname.split('/').pop() || 'index.html';
      location.href = 'login.html?zxy_redirect=' + encodeURIComponent(zxy_current + location.search);
    }
    throw new Error(zxy_json.msg || '请先登录');
  }

  if (!zxy_res.ok || zxy_json.code !== 0) {
    console.error('[API业务错误]', zxy_path, zxy_json);
    throw new Error(zxy_json.msg || '请求失败');
  }
  return zxy_json.data;
}

/** 拼接查询字符串 */
function zxy_query(zxy_params) {
  var zxy_parts = [];
  Object.keys(zxy_params).forEach(function (zxy_key) {
    var zxy_val = zxy_params[zxy_key];
    if (zxy_val !== undefined && zxy_val !== null && zxy_val !== '') {
      zxy_parts.push(encodeURIComponent(zxy_key) + '=' + encodeURIComponent(zxy_val));
    }
  });
  return zxy_parts.length ? '?' + zxy_parts.join('&') : '';
}

/** 读取地址栏参数 */
function zxy_getQuery(zxy_name) {
  return new URLSearchParams(location.search).get(zxy_name) || '';
}
