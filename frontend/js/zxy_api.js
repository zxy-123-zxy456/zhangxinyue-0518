/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 前端接口层：统一 /api 请求、JWT 携带、错误日志、登录跳转
 */
var ZXY_API_BASE = location.protocol === 'file:' ? 'http://localhost:8518/api' : '/api';

function zxy_getToken() {
  return localStorage.getItem('zxy_token') || '';
}

function zxy_getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('zxy_user') || 'null');
  } catch (zxy_err) {
    console.error('[读取本地用户失败]', zxy_err);
    return null;
  }
}

function zxy_setAuth(zxy_token, zxy_user) {
  localStorage.setItem('zxy_token', zxy_token);
  localStorage.setItem('zxy_user', JSON.stringify(zxy_user));
}

function zxy_clearAuth() {
  localStorage.removeItem('zxy_token');
  localStorage.removeItem('zxy_user');
}

/**
 * 统一请求封装
 * @param {string} zxy_path 形如 /products?zxy_page=1
 * @param {{zxy_method?:string,zxy_body?:object}} zxy_options
 */
async function zxy_request(zxy_path, zxy_options) {
  const zxy_opts = zxy_options || {};
  const zxy_method = zxy_opts.zxy_method || 'GET';
  const zxy_headers = { 'Content-Type': 'application/json' };
  const zxy_token = zxy_getToken();
  if (zxy_token) zxy_headers.Authorization = 'Bearer ' + zxy_token;

  const zxy_url = ZXY_API_BASE + zxy_path;
  try {
    const zxy_res = await fetch(zxy_url, {
      method: zxy_method,
      headers: zxy_headers,
      body: zxy_opts.zxy_body ? JSON.stringify(zxy_opts.zxy_body) : undefined
    });
    const zxy_json = await zxy_res.json();
    console.log('[API]', zxy_method, zxy_url, zxy_json);

    if (zxy_res.status === 401 && zxy_token) {
      zxy_clearAuth();
      const zxy_back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
      location.replace('login.html?zxy_redirect=' + zxy_back);
      throw new Error('登录已失效，请重新登录');
    }
    if (zxy_json.code !== 0) {
      throw new Error(zxy_json.msg || '请求失败');
    }
    return zxy_json.data;
  } catch (zxy_err) {
    console.error('[API ERROR]', zxy_method, zxy_url, zxy_err);
    throw zxy_err;
  }
}

/** 拼接查询参数，自动跳过空值 */
function zxy_query(zxy_params) {
  const zxy_us = new URLSearchParams();
  Object.keys(zxy_params || {}).forEach(function (zxy_key) {
    const zxy_val = zxy_params[zxy_key];
    if (zxy_val !== '' && zxy_val !== null && zxy_val !== undefined) {
      zxy_us.set(zxy_key, zxy_val);
    }
  });
  const zxy_str = zxy_us.toString();
  return zxy_str ? '?' + zxy_str : '';
}

/** 读取地址栏参数 */
function zxy_getQuery(zxy_name) {
  return new URLSearchParams(location.search).get(zxy_name) || '';
}

/** 登录拦截：未登录跳转登录页并记录来源 */
function zxy_requireLogin() {
  if (zxy_getToken()) return true;
  const zxy_back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
  location.replace('login.html?zxy_redirect=' + zxy_back);
  return false;
}
