/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 商品控制器：前台列表/详情/搜索，后台 CRUD
 */
const zxy_productModel = require('../models/zxy_product');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

function zxy_parsePage(req) {
  const zxy_page = Math.max(Number(req.query.zxy_page) || 1, 1);
  const zxy_pageSize = Math.min(Math.max(Number(req.query.zxy_pageSize) || 8, 1), 50);
  return { zxy_page, zxy_pageSize };
}

async function zxy_list(req, res, next) {
  try {
    const { zxy_page, zxy_pageSize } = zxy_parsePage(req);
    const zxy_result = await zxy_productModel.zxy_list({
      zxy_keyword: req.query.zxy_keyword || '',
      zxy_categoryId: req.query.zxy_categoryId || '',
      zxy_status: 1,
      zxy_sort: req.query.zxy_sort || '',
      zxy_page,
      zxy_pageSize
    });
    zxy_ok(res, {
      zxy_total: zxy_result.zxy_total,
      zxy_page,
      zxy_pageSize,
      zxy_list: zxy_result.zxy_list
    });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_detail(req, res, next) {
  try {
    const zxy_product = await zxy_productModel.zxy_findById(req.params.zxy_id);
    if (!zxy_product) return zxy_fail(res, '商品不存在', 404);
    const zxy_related = await zxy_productModel.zxy_findRelated(
      zxy_product.zxy_category_id,
      zxy_product.zxy_id,
      4
    );
    zxy_ok(res, { zxy_product, zxy_related });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_adminList(req, res, next) {
  try {
    const { zxy_page, zxy_pageSize } = zxy_parsePage(req);
    const zxy_result = await zxy_productModel.zxy_list({
      zxy_keyword: req.query.zxy_keyword || '',
      zxy_categoryId: req.query.zxy_categoryId || '',
      zxy_status: req.query.zxy_status === undefined || req.query.zxy_status === '' ? '' : req.query.zxy_status,
      zxy_sort: 'new',
      zxy_page,
      zxy_pageSize
    });
    zxy_ok(res, {
      zxy_total: zxy_result.zxy_total,
      zxy_page,
      zxy_pageSize,
      zxy_list: zxy_result.zxy_list
    });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_create(req, res, next) {
  try {
    const zxy_body = req.body;
    if (!zxy_body.zxy_name || zxy_body.zxy_price === undefined || !zxy_body.zxy_category_id) {
      return zxy_fail(res, '商品名称、价格、分类不能为空');
    }
    const zxy_id = await zxy_productModel.zxy_create(zxy_body);
    zxy_ok(res, { zxy_id }, '商品创建成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_update(req, res, next) {
  try {
    const zxy_exist = await zxy_productModel.zxy_findById(req.params.zxy_id);
    if (!zxy_exist) return zxy_fail(res, '商品不存在', 404);
    await zxy_productModel.zxy_update(req.params.zxy_id, req.body);
    zxy_ok(res, null, '商品更新成功');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

async function zxy_remove(req, res, next) {
  try {
    const zxy_exist = await zxy_productModel.zxy_findById(req.params.zxy_id);
    if (!zxy_exist) return zxy_fail(res, '商品不存在', 404);
    await zxy_productModel.zxy_remove(req.params.zxy_id);
    zxy_ok(res, null, '商品已删除');
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_list, zxy_detail, zxy_adminList, zxy_create, zxy_update, zxy_remove };
