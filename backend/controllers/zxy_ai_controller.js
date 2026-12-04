/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * AI 导购控制器：优先调用大模型（OpenAI 兼容接口），未配置密钥时使用本地商品知识库兜底
 * 环境变量：LLM_API_KEY / LLM_BASE_URL / LLM_MODEL
 */
const zxy_productModel = require('../models/zxy_product');
const { zxy_ok, zxy_fail } = require('../utils/zxy_response');

const zxy_systemPrompt =
  '你是淘宝商城 App 内的 AI 购物助手，名字叫“淘淘”。请用中文口语化回答，控制在 120 字以内，' +
  '结合给出的在售商品进行推荐，必须提到商品名的关键词和价格，不要编造不存在的商品。';

/** 按关键字取商品（最多 4 件） */
async function zxy_queryProducts(zxy_keyword, zxy_pageSize) {
  const zxy_data = await zxy_productModel.zxy_list({
    zxy_keyword: zxy_keyword || '',
    zxy_sort: 'sales',
    zxy_page: 1,
    zxy_pageSize
  });
  return zxy_data.zxy_list || [];
}

/** 从整句里抽取候选关键词（去掉常见口语词，再按 2-4 字切片匹配商品） */
function zxy_extractKeywords(zxy_message) {
  const zxy_stop = /推荐|一件|一些|帮我|我想|想要|有没有|什么|怎么|适合|秋冬|夏天|春天|穿的|用的|好的|便宜|划算|吗|呢|吧|的|了|个|件|款/g;
  const zxy_clean = zxy_message.replace(zxy_stop, ' ').replace(/[，。！？,.!?、\s]+/g, ' ').trim();
  const zxy_words = new Set();
  zxy_clean.split(' ').forEach((zxy_seg) => {
    if (!zxy_seg) return;
    if (zxy_seg.length <= 4) zxy_words.add(zxy_seg);
    for (let zxy_i = 0; zxy_i < zxy_seg.length - 1; zxy_i++) {
      zxy_words.add(zxy_seg.slice(zxy_i, zxy_i + 2));
      if (zxy_seg.length - zxy_i >= 3) zxy_words.add(zxy_seg.slice(zxy_i, zxy_i + 3));
    }
  });
  return Array.from(zxy_words).filter((zxy_w) => zxy_w.length >= 2).slice(0, 8);
}

/** 语义别名 → 分类ID（商品库里没有“毛衣”这类词时按分类兜底推荐） */
const zxy_aliasMap = [
  { zxy_words: /毛衣|针织|卫衣|外套|衣服|羽绒|短袖|T恤|裤|穿搭|秋冬|保暖/, zxy_categoryId: 3 },
  { zxy_words: /耳机|手机|数码|降噪/, zxy_categoryId: 1 },
  { zxy_words: /电脑|笔记本|键盘|办公/, zxy_categoryId: 2 },
  { zxy_words: /书|图书|阅读/, zxy_categoryId: 4 },
  { zxy_words: /护肤|洁面|美妆|洗面奶|面膜/, zxy_categoryId: 5 },
  { zxy_words: /零食|水果|苹果|生鲜|吃的/, zxy_categoryId: 6 },
  { zxy_words: /家居|餐桌|桌子|杯子|榨汁/, zxy_categoryId: 7 },
  { zxy_words: /跑步|运动|户外|球鞋/, zxy_categoryId: 8 }
];

/** 按分类取商品（最多 4 件，按销量排序） */
async function zxy_queryByCategory(zxy_categoryId) {
  const zxy_data = await zxy_productModel.zxy_list({
    zxy_keyword: '',
    zxy_categoryId,
    zxy_sort: 'sales',
    zxy_page: 1,
    zxy_pageSize: 4
  });
  return zxy_data.zxy_list || [];
}

/** 先用整句匹配，再按语义分类，再按抽取的关键词匹配，最后用销量兜底推荐 */
async function zxy_matchProducts(zxy_message) {
  const zxy_exact = await zxy_queryProducts(zxy_message, 4);
  if (zxy_exact.length) return { zxy_list: zxy_exact, zxy_via: 'keyword' };
  for (const zxy_alias of zxy_aliasMap) {
    if (zxy_alias.zxy_words.test(zxy_message)) {
      const zxy_hit = await zxy_queryByCategory(zxy_alias.zxy_categoryId);
      if (zxy_hit.length) return { zxy_list: zxy_hit, zxy_via: 'category' };
    }
  }
  for (const zxy_word of zxy_extractKeywords(zxy_message)) {
    const zxy_hit = await zxy_queryProducts(zxy_word, 4);
    if (zxy_hit.length) return { zxy_list: zxy_hit, zxy_via: 'keyword' };
  }
  return { zxy_list: await zxy_queryProducts('', 4), zxy_via: 'fallback' };
}

/** 本地兜底：基于商品库的规则回复 */
function zxy_localReply(zxy_message, zxy_products, zxy_via) {
  const zxy_lines = zxy_products.map(
    (zxy_p, zxy_index) =>
      `${zxy_index + 1}. ${zxy_p.zxy_name}，券后 ¥${Number(zxy_p.zxy_price).toFixed(1)}，已售 ${zxy_p.zxy_sales}+`
  );
  if (!zxy_products.length) {
    return '淘淘暂时没找到相关宝贝～ 可以换“耳机”“跑鞋”“苹果”“外套”这些关键词再试试。';
  }
  const zxy_tip = /便宜|省钱|优惠|券|划算/.test(zxy_message)
    ? '下面这几件都有立减券，叠加后更划算：'
    : /礼物|送|生日/.test(zxy_message)
      ? '送人的话这几件包装体面又实用：'
      : zxy_via === 'category'
        ? '暂时没有完全一致的款式，这几件同类好物也很合适：'
        : '根据你的需求，淘淘挑了几件高销量好物：';
  return zxy_tip + '\n' + zxy_lines.join('\n') + '\n需要我帮你对比哪两件吗？';
}

async function zxy_chat(req, res, next) {
  try {
    const zxy_message = String(req.body.zxy_message || '').trim();
    if (!zxy_message) return zxy_fail(res, '请输入想咨询的内容');
    if (zxy_message.length > 200) return zxy_fail(res, '问题太长了，请控制在 200 字以内');

    const zxy_matched = await zxy_matchProducts(zxy_message);
    const zxy_products = zxy_matched.zxy_list;
    const zxy_context = zxy_products
      .map((zxy_p) => `${zxy_p.zxy_name}|价格${zxy_p.zxy_price}|销量${zxy_p.zxy_sales}|${zxy_p.zxy_desc || ''}`)
      .join('\n');

    const zxy_apiKey = process.env.LLM_API_KEY || '';
    const zxy_baseUrl = (process.env.LLM_BASE_URL || 'https://api.deepseek.com').replace(/\/+$/, '');
    const zxy_model = process.env.LLM_MODEL || 'deepseek-chat';

    // 已配置大模型密钥：真实调用，失败时回退本地知识库
    if (zxy_apiKey) {
      try {
        const zxy_response = await fetch(zxy_baseUrl + '/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + zxy_apiKey
          },
          body: JSON.stringify({
            model: zxy_model,
            temperature: 0.7,
            max_tokens: 300,
            messages: [
              { role: 'system', content: zxy_systemPrompt },
              { role: 'system', content: '在售商品：\n' + (zxy_context || '暂无商品数据') },
              { role: 'user', content: zxy_message }
            ]
          })
        });
        const zxy_json = await zxy_response.json();
        const zxy_reply = zxy_json.choices && zxy_json.choices[0] && zxy_json.choices[0].message
          ? zxy_json.choices[0].message.content
          : '';
        if (zxy_reply) {
          console.log('[AI大模型调用成功]', zxy_model);
          return zxy_ok(res, { zxy_reply, zxy_products, zxy_source: 'llm' });
        }
        console.error('[AI大模型返回异常]', JSON.stringify(zxy_json).slice(0, 300));
      } catch (zxy_err) {
        console.error('[AI大模型调用失败，启用本地兜底]', zxy_err.message);
      }
    }

    console.log('[AI本地兜底]', zxy_message);
    zxy_ok(res, {
      zxy_reply: zxy_localReply(zxy_message, zxy_products, zxy_matched.zxy_via),
      zxy_products,
      zxy_source: 'local'
    });
  } catch (zxy_err) {
    next(zxy_err);
  }
}

module.exports = { zxy_chat };
