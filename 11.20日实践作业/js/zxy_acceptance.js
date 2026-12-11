/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 页面：课堂实践作业验收脚本（截图灯箱）
 */

(function () {
  'use strict';

  var zxy_lightbox = document.getElementById('zxy_lightbox');
  var zxy_lightboxImg = document.getElementById('zxy_lightbox_img');

  function zxy_close() {
    zxy_lightbox.hidden = true;
    zxy_lightboxImg.src = '';
  }

  document.querySelectorAll('.zxy_shot').forEach(function (zxy_shot) {
    zxy_shot.addEventListener('click', function () {
      var zxy_img = zxy_shot.querySelector('.zxy_shot_img');
      if (!zxy_img) {
        return;
      }
      zxy_lightboxImg.src = zxy_img.src;
      zxy_lightboxImg.alt = zxy_img.alt;
      zxy_lightbox.hidden = false;
    });
  });

  zxy_lightbox.addEventListener('click', zxy_close);

  document.addEventListener('keydown', function (zxy_event) {
    if (zxy_event.key === 'Escape' && !zxy_lightbox.hidden) {
      zxy_close();
    }
  });
})();
