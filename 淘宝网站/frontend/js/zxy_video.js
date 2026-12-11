/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 视频页脚本：视频信息流渲染、上下滑动/滚轮切换、当前视频自动播放、
 * 右侧点赞与评论互动、分享复制、底部商品与直播间跳转
 */
(function () {
  const zxy_feed = document.getElementById('zxy_vd_feed');
  const zxy_app = document.getElementById('zxy_vd_app');

  /* 视频信息流数据（视频为本项目本地生成的资源） */
  const zxy_list = [
    {
      zxy_src: 'videos/zxy_video_1.mp4',
      zxy_title: '桔梗house毛领呢子外套',
      zxy_author: '桔梗house',
      zxy_look: '冬天见面试试这样穿',
      zxy_like: 2,
      zxy_comment: 12,
      zxy_discount: '官方立减15%',
      zxy_price: '235',
      zxy_cut: '已减56元',
      zxy_desc: '套装不用费心搭，直接穿上就能出门...',
      zxy_line: '销量超91.0%同行，直播热卖中'
    },
    {
      zxy_src: 'videos/zxy_video_2.mp4',
      zxy_title: '雪国少女双面呢大衣',
      zxy_author: '桔梗house',
      zxy_look: '通勤保暖不臃肿',
      zxy_like: 128,
      zxy_comment: 36,
      zxy_discount: '官方立减12%',
      zxy_price: '268',
      zxy_cut: '已减38元',
      zxy_desc: '毛领可拆卸，通勤约会一件搞定',
      zxy_line: '近7天加购 1.2 万件'
    },
    {
      zxy_src: 'videos/zxy_video_3.mp4',
      zxy_title: '白鸭绒毛领派克服',
      zxy_author: '桔梗house',
      zxy_look: '零下10度也能美',
      zxy_like: 560,
      zxy_comment: 88,
      zxy_discount: '官方立减20%',
      zxy_price: '399',
      zxy_cut: '已减99元',
      zxy_desc: '加厚防风面料，北方姐妹闭眼入',
      zxy_line: '直播间同款销量第一'
    }
  ];

  let zxy_index = 0;
  let zxy_lock = false;
  let zxy_swiped = false;

  /* ================= 渲染每一屏视频 ================= */
  function zxy_slideHtml(zxy_item) {
    return (
      '<article class="zxy_vd_slide">' +
        '<video class="zxy_vd_video" src="' + zxy_item.zxy_src + '" muted loop playsinline preload="auto"></video>' +
        '<div class="zxy_vd_shade"></div>' +

        /* 右侧互动栏 */
        '<div class="zxy_vd_rail">' +
          '<span class="zxy_vd_look">' + zxy_escapeHtml(zxy_item.zxy_look) + '</span>' +
          '<a class="zxy_vd_avatar" href="detail.html?zxy_id=3" aria-label="进入同款店铺">' +
            '<img src="images/zxy_vd_avatar.jpg" alt="店铺头像">' +
            '<i>+</i>' +
          '</a>' +
          '<button class="zxy_vd_act" type="button" data-zxy-like aria-label="点赞">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 21V11l4.2-7.2c.6-1 2-.6 2 .6V9h5.2c1.2 0 2.1 1.1 1.9 2.3l-1.5 8.2c-.2 1-1 1.6-2 1.6H8z"></path><path d="M3 11h3v10H3z"></path></svg>' +
            '<span data-zxy-like-count>' + zxy_item.zxy_like + '</span>' +
          '</button>' +
          '<button class="zxy_vd_act" type="button" data-zxy-comment aria-label="评论">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 11.5c0 4.1-4 7.5-9 7.5-1.1 0-2.2-.2-3.2-.5L4 20l1.3-3.6C4.5 15 4 13.3 4 11.5 4 7.4 8 4 13 4s8 3.4 8 7.5z"></path><circle cx="9" cy="11.5" r="1" fill="currentColor" stroke="none"></circle><circle cx="13" cy="11.5" r="1" fill="currentColor" stroke="none"></circle><circle cx="17" cy="11.5" r="1" fill="currentColor" stroke="none"></circle></svg>' +
            '<span>' + zxy_item.zxy_comment + '</span>' +
          '</button>' +
          '<button class="zxy_vd_act" type="button" data-zxy-share aria-label="分享">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 15V3"></path><path d="M7.5 7.5L12 3l4.5 4.5"></path><path d="M5 13v7h14v-7"></path></svg>' +
            '<span>分享</span>' +
          '</button>' +
        '</div>' +

        /* 底部信息与商品卡 */
        '<div class="zxy_vd_bottom">' +
          '<div class="zxy_vd_info">' +
            '<div class="zxy_vd_meta">' +
              '<p class="zxy_vd_title">' + zxy_escapeHtml(zxy_item.zxy_title) + '</p>' +
              '<p class="zxy_vd_author">' + zxy_escapeHtml(zxy_item.zxy_author) + '</p>' +
            '</div>' +
            '<a class="zxy_vd_thumb" href="detail.html?zxy_id=3" aria-label="商品同款">' +
              '<img src="images/zxy_vd_coat.jpg" alt="商品主图">' +
              '<span>同款</span>' +
            '</a>' +
          '</div>' +

          '<div class="zxy_vd_card">' +
            '<div class="zxy_vd_card_head">' +
              '<span class="zxy_vd_1212">双12</span>' +
              '<b>AI划重点</b>' +
            '</div>' +
            '<p class="zxy_vd_line">' +
              '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6z"></path></svg>' +
              zxy_escapeHtml(zxy_item.zxy_line) +
            '</p>' +
            '<div class="zxy_vd_card_row">' +
              '<span class="zxy_vd_off">' +
                '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12l3 6-9 12L3 9z"></path></svg>' +
                zxy_escapeHtml(zxy_item.zxy_discount) +
              '</span>' +
              '<div class="zxy_vd_price">' +
                '<span>¥</span><b>' + zxy_item.zxy_price + '</b><i>' + zxy_item.zxy_cut + '</i>' +
              '</div>' +
            '</div>' +
            '<div class="zxy_vd_card_row2">' +
              '<p>' + zxy_escapeHtml(zxy_item.zxy_desc) + '</p>' +
              '<a class="zxy_vd_buy" href="detail.html?zxy_id=3">去购买</a>' +
            '</div>' +
          '</div>' +

          '<button class="zxy_vd_live" type="button" data-zxy-live>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4"></path></svg>' +
            '点击进入直播间' +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function zxy_render() {
    zxy_feed.innerHTML = zxy_list.map(zxy_slideHtml).join('');
    console.log('[视频页] 信息流条数=' + zxy_list.length, zxy_list.map(function (zxy_item) {
      return zxy_item.zxy_src;
    }));
  }

  /* ================= 切换视频 ================= */
  function zxy_videos() {
    return zxy_feed.querySelectorAll('.zxy_vd_video');
  }

  function zxy_playCurrent() {
    zxy_videos().forEach(function (zxy_video, zxy_i) {
      if (zxy_i === zxy_index) {
        if (!zxy_video.paused) return;
        const zxy_promise = zxy_video.play();
        if (zxy_promise && zxy_promise.catch) {
          zxy_promise.catch(function (zxy_err) {
            if (zxy_err && zxy_err.name === 'AbortError') return;
            console.error('[视频播放失败]', zxy_err);
          });
        }
      } else if (!zxy_video.paused) {
        zxy_video.pause();
      }
    });
  }

  /* 手机屏幕比例适配：窗口高度不足时整体等比缩放，保持 1:1 版式 */
  function zxy_fitFrame() {
    const zxy_width = Math.min(window.innerWidth, 420);
    const zxy_scale = Math.min(1, window.innerHeight / 844, window.innerWidth / zxy_width);
    zxy_app.style.width = zxy_width + 'px';
    zxy_app.style.height = '844px';
    zxy_app.style.transform = 'translate(-50%, -50%) scale(' + zxy_scale + ')';
  }

  function zxy_go(zxy_to) {
    if (zxy_to < 0) {
      zxy_toast('已经是第一个视频');
      return;
    }
    if (zxy_to > zxy_list.length - 1) {
      zxy_toast('已经是最后一个视频');
      return;
    }
    if (zxy_to === zxy_index) return;
    zxy_index = zxy_to;
    zxy_feed.style.transform = 'translateY(-' + zxy_index * 100 + '%)';
    zxy_playCurrent();
    console.log('[视频页] 切换到第 ' + (zxy_index + 1) + ' 个视频：' + zxy_list[zxy_index].zxy_title);
  }

  /* ================= 上下滑动 / 滚轮切换 ================= */
  function zxy_initSwipe() {
    let zxy_startY = 0;
    let zxy_startX = 0;

    zxy_app.addEventListener('touchstart', function (zxy_event) {
      zxy_startY = zxy_event.touches[0].clientY;
      zxy_startX = zxy_event.touches[0].clientX;
    }, { passive: true });

    zxy_app.addEventListener('touchend', function (zxy_event) {
      const zxy_dy = zxy_event.changedTouches[0].clientY - zxy_startY;
      const zxy_dx = zxy_event.changedTouches[0].clientX - zxy_startX;
      if (Math.abs(zxy_dy) < 46 || Math.abs(zxy_dy) < Math.abs(zxy_dx)) return;
      zxy_swiped = true;
      setTimeout(function () { zxy_swiped = false; }, 320);
      zxy_go(zxy_index + (zxy_dy < 0 ? 1 : -1));
    });

    let zxy_wheelLock = false;
    zxy_app.addEventListener('wheel', function (zxy_event) {
      if (zxy_wheelLock || Math.abs(zxy_event.deltaY) < 8) return;
      zxy_wheelLock = true;
      setTimeout(function () { zxy_wheelLock = false; }, 700);
      zxy_go(zxy_index + (zxy_event.deltaY > 0 ? 1 : -1));
    }, { passive: true });

    document.addEventListener('keydown', function (zxy_event) {
      if (zxy_event.key === 'ArrowDown') zxy_go(zxy_index + 1);
      if (zxy_event.key === 'ArrowUp') zxy_go(zxy_index - 1);
    });
  }

  /* ================= 互动事件 ================= */
  function zxy_initEvents() {
    // 顶部频道切换
    document.getElementById('zxy_vd_topnav').addEventListener('click', function (zxy_event) {
      const zxy_btn = zxy_event.target.closest('button[data-zxy-tab]');
      if (!zxy_btn) return;
      this.querySelectorAll('button').forEach(function (zxy_item) {
        zxy_item.classList.remove('zxy_active');
      });
      zxy_btn.classList.add('zxy_active');
      if (zxy_btn.dataset.zxyTab !== '推荐') {
        zxy_toast(zxy_btn.dataset.zxyTab + '频道演示中，当前展示「推荐」视频流');
      }
    });

    // 点赞 / 评论 / 分享 / 直播间
    zxy_feed.addEventListener('click', function (zxy_event) {
      if (zxy_swiped) return;

      const zxy_like = zxy_event.target.closest('[data-zxy-like]');
      if (zxy_like) {
        const zxy_count = zxy_like.querySelector('[data-zxy-like-count]');
        const zxy_on = zxy_like.classList.toggle('zxy_liked');
        zxy_count.textContent = Number(zxy_count.textContent) + (zxy_on ? 1 : -1);
        return;
      }

      if (zxy_event.target.closest('[data-zxy-comment]')) {
        zxy_toast('评论区演示：一起来聊聊这件外套～');
        return;
      }

      if (zxy_event.target.closest('[data-zxy-share]')) {
        const zxy_url = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(zxy_url).then(function () {
            zxy_toast('视频链接已复制');
          }).catch(function () {
            zxy_toast('链接：' + zxy_url);
          });
        } else {
          zxy_toast('链接：' + zxy_url);
        }
        return;
      }

      if (zxy_event.target.closest('[data-zxy-live]')) {
        zxy_toast('正在进入桔梗house直播间…');
      }
    });

    // 页面隐藏时暂停视频
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        zxy_videos().forEach(function (zxy_video) { zxy_video.pause(); });
      } else {
        zxy_playCurrent();
      }
    });
  }

  zxy_render();
  zxy_fitFrame();
  zxy_initSwipe();
  zxy_initEvents();
  zxy_playCurrent();

  window.addEventListener('resize', zxy_fitFrame);
  // 浏览器限制自动播放时，首次触摸/点击再播放当前视频
  document.addEventListener('touchstart', zxy_playCurrent, { once: true, passive: true });
  document.addEventListener('click', zxy_playCurrent, { once: true });
})();
