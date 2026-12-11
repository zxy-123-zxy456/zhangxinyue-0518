/*
 * 姓名：【张欣悦】 | 学号：【24002120518】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 页面：首页脚本 - Canvas 星尘粒子背景
 */

(function () {
  'use strict';

  var zxy_canvas = document.getElementById('zxy_canvas');
  if (!zxy_canvas) {
    return;
  }

  var zxy_ctx = zxy_canvas.getContext('2d');
  var zxy_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var zxy_colors = ['86, 225, 233', '139, 123, 247', '214, 228, 255'];
  var zxy_particles = [];
  var zxy_width = 0;
  var zxy_height = 0;
  var zxy_pointer = { x: -9999, y: -9999, active: false };
  var zxy_frameId = null;

  function zxy_random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function zxy_pickColor() {
    return zxy_colors[Math.floor(Math.random() * zxy_colors.length)];
  }

  function zxy_createParticles() {
    var zxy_area = zxy_width * zxy_height;
    var zxy_count = Math.round(zxy_area / 17000);
    zxy_count = Math.max(34, Math.min(96, zxy_count));

    zxy_particles = [];
    for (var zxy_i = 0; zxy_i < zxy_count; zxy_i++) {
      zxy_particles.push({
        zxy_x: zxy_random(0, zxy_width),
        zxy_y: zxy_random(0, zxy_height),
        zxy_vx: zxy_random(-0.22, 0.22),
        zxy_vy: zxy_random(-0.22, 0.22),
        zxy_r: zxy_random(0.8, 2.2),
        zxy_color: zxy_pickColor(),
        zxy_alpha: zxy_random(0.35, 0.9)
      });
    }
  }

  function zxy_resizeCanvas() {
    var zxy_dpr = Math.min(window.devicePixelRatio || 1, 2);
    zxy_width = window.innerWidth;
    zxy_height = window.innerHeight;

    zxy_canvas.width = Math.round(zxy_width * zxy_dpr);
    zxy_canvas.height = Math.round(zxy_height * zxy_dpr);
    zxy_canvas.style.width = zxy_width + 'px';
    zxy_canvas.style.height = zxy_height + 'px';

    zxy_ctx.setTransform(zxy_dpr, 0, 0, zxy_dpr, 0, 0);
    zxy_createParticles();
    zxy_draw();
  }

  function zxy_update() {
    for (var zxy_i = 0; zxy_i < zxy_particles.length; zxy_i++) {
      var zxy_p = zxy_particles[zxy_i];
      zxy_p.zxy_x += zxy_p.zxy_vx;
      zxy_p.zxy_y += zxy_p.zxy_vy;

      if (zxy_p.zxy_x < 0 || zxy_p.zxy_x > zxy_width) {
        zxy_p.zxy_vx *= -1;
        zxy_p.zxy_x = Math.max(0, Math.min(zxy_width, zxy_p.zxy_x));
      }
      if (zxy_p.zxy_y < 0 || zxy_p.zxy_y > zxy_height) {
        zxy_p.zxy_vy *= -1;
        zxy_p.zxy_y = Math.max(0, Math.min(zxy_height, zxy_p.zxy_y));
      }

      // 鼠标周围轻微排斥，让粒子有互动感
      if (zxy_pointer.active) {
        var zxy_dx = zxy_p.zxy_x - zxy_pointer.x;
        var zxy_dy = zxy_p.zxy_y - zxy_pointer.y;
        var zxy_dist = Math.sqrt(zxy_dx * zxy_dx + zxy_dy * zxy_dy);
        if (zxy_dist < 120 && zxy_dist > 0.01) {
          var zxy_force = (120 - zxy_dist) / 120;
          zxy_p.zxy_x += (zxy_dx / zxy_dist) * zxy_force * 1.1;
          zxy_p.zxy_y += (zxy_dy / zxy_dist) * zxy_force * 1.1;
        }
      }
    }
  }

  function zxy_draw() {
    zxy_ctx.clearRect(0, 0, zxy_width, zxy_height);

    var zxy_linkDist = 132;

    // 粒子之间的连线
    for (var zxy_i = 0; zxy_i < zxy_particles.length; zxy_i++) {
      var zxy_a = zxy_particles[zxy_i];
      for (var zxy_j = zxy_i + 1; zxy_j < zxy_particles.length; zxy_j++) {
        var zxy_b = zxy_particles[zxy_j];
        var zxy_dx = zxy_a.zxy_x - zxy_b.zxy_x;
        var zxy_dy = zxy_a.zxy_y - zxy_b.zxy_y;
        var zxy_dist2 = zxy_dx * zxy_dx + zxy_dy * zxy_dy;

        if (zxy_dist2 < zxy_linkDist * zxy_linkDist) {
          var zxy_dist = Math.sqrt(zxy_dist2);
          var zxy_opacity = (1 - zxy_dist / zxy_linkDist) * 0.32;
          zxy_ctx.strokeStyle = 'rgba(126, 176, 255, ' + zxy_opacity.toFixed(3) + ')';
          zxy_ctx.lineWidth = 0.7;
          zxy_ctx.beginPath();
          zxy_ctx.moveTo(zxy_a.zxy_x, zxy_a.zxy_y);
          zxy_ctx.lineTo(zxy_b.zxy_x, zxy_b.zxy_y);
          zxy_ctx.stroke();
        }
      }
    }

    // 粒子本体
    for (var zxy_k = 0; zxy_k < zxy_particles.length; zxy_k++) {
      var zxy_p = zxy_particles[zxy_k];
      zxy_ctx.beginPath();
      zxy_ctx.fillStyle = 'rgba(' + zxy_p.zxy_color + ', ' + zxy_p.zxy_alpha.toFixed(2) + ')';
      zxy_ctx.shadowColor = 'rgba(' + zxy_p.zxy_color + ', 0.75)';
      zxy_ctx.shadowBlur = 10;
      zxy_ctx.arc(zxy_p.zxy_x, zxy_p.zxy_y, zxy_p.zxy_r, 0, Math.PI * 2);
      zxy_ctx.fill();
    }
    zxy_ctx.shadowBlur = 0;
  }

  function zxy_loop() {
    zxy_update();
    zxy_draw();
    zxy_frameId = window.requestAnimationFrame(zxy_loop);
  }

  function zxy_start() {
    if (zxy_frameId !== null) {
      window.cancelAnimationFrame(zxy_frameId);
      zxy_frameId = null;
    }

    if (zxy_reduceMotion.matches) {
      zxy_draw();
      return;
    }
    zxy_loop();
  }

  var zxy_resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(zxy_resizeTimer);
    zxy_resizeTimer = window.setTimeout(function () {
      zxy_resizeCanvas();
      zxy_start();
    }, 160);
  });

  window.addEventListener('mousemove', function (zxy_event) {
    zxy_pointer.x = zxy_event.clientX;
    zxy_pointer.y = zxy_event.clientY;
    zxy_pointer.active = true;
  });

  window.addEventListener('mouseleave', function () {
    zxy_pointer.active = false;
  });

  window.addEventListener('touchmove', function (zxy_event) {
    if (zxy_event.touches.length > 0) {
      zxy_pointer.x = zxy_event.touches[0].clientX;
      zxy_pointer.y = zxy_event.touches[0].clientY;
      zxy_pointer.active = true;
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (zxy_frameId !== null) {
        window.cancelAnimationFrame(zxy_frameId);
        zxy_frameId = null;
      }
    } else {
      zxy_start();
    }
  });

  if (typeof zxy_reduceMotion.addEventListener === 'function') {
    zxy_reduceMotion.addEventListener('change', zxy_start);
  }

  zxy_resizeCanvas();
  zxy_start();
})();
