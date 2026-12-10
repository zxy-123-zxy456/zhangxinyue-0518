/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类控制器
 */
const zxy_categoryModel = require('../models/zxy_category');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

async function zxy_list(req, res, next) {
  try {
    const zxy_list = await zxy_categoryModel.zxy_listAll();
    zxy_ok(res, { zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_adminCategories(req, res, next) {
  try {
    const zxy_page = Math.max(Number(req.query.zxy_page) || 1, 1);
    const zxy_pageSize = Math.min(Math.max(Number(req.query.zxy_pageSize) || 8, 1), 50);
    const zxy_result = await zxy_categoryModel.zxy_adminList({
      zxy_keyword: req.query.zxy_keyword || '',
      zxy_page,
      zxy_pageSize
    });
    zxy_ok(res, { zxy_total: zxy_result.zxy_total, zxy_page, zxy_pageSize, zxy_list: zxy_result.zxy_list });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_createCategory(req, res, next) {
  try {
    const zxy_name = String(req.body.zxy_name || '').trim();
    if (!zxy_name) return zxy_fail(res, '请填写分类名称');
    if (zxy_name.length > 20) return zxy_fail(res, '分类名称不能超过 20 个字');
    if (await zxy_categoryModel.zxy_findByName(zxy_name)) return zxy_fail(res, '分类名称已存在');
    const zxy_id = await zxy_categoryModel.zxy_create({
      zxy_name,
      zxy_icon: req.body.zxy_icon || 'zxy_icon-tushu',
      zxy_sort: Number(req.body.zxy_sort) || 99
    });
    zxy_ok(res, { zxy_id }, '分类已新增');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_updateCategory(req, res, next) {
  try {
    const zxy_id = Number(req.params.zxy_id);
    const zxy_name = String(req.body.zxy_name || '').trim();
    if (!zxy_name) return zxy_fail(res, '请填写分类名称');
    if (await zxy_categoryModel.zxy_findByName(zxy_name, zxy_id)) return zxy_fail(res, '分类名称已存在');
    await zxy_categoryModel.zxy_update(zxy_id, {
      zxy_name,
      zxy_icon: req.body.zxy_icon || 'zxy_icon-tushu',
      zxy_sort: Number(req.body.zxy_sort) || 99
    });
    zxy_ok(res, null, '分类已更新');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_removeCategory(req, res, next) {
  try {
    const zxy_id = Number(req.params.zxy_id);
    const zxy_used = await zxy_categoryModel.zxy_countProducts(zxy_id);
    if (zxy_used > 0) return zxy_fail(res, '该分类下还有 ' + zxy_used + ' 件商品，请先调整商品分类');
    await zxy_categoryModel.zxy_remove(zxy_id);
    zxy_ok(res, null, '分类已删除');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_list, zxy_adminCategories, zxy_createCategory, zxy_updateCategory, zxy_removeCategory };
