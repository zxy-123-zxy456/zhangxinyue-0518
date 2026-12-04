/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 统一响应工具：{ code, msg, data }
 */
function zxy_ok(res, data, msg) {
  res.json({ code: 0, msg: msg || '操作成功', data: data === undefined ? null : data });
}

function zxy_fail(res, msg, code, httpStatus) {
  res.status(httpStatus || 200).json({ code: code || 1, msg: msg || '操作失败', data: null });
}

module.exports = { zxy_ok, zxy_fail };
