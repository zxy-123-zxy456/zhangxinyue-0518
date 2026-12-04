/*
  姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  登录 / 注册页脚本：Canvas 粒子背景动效、登录、注册、演示账号一键填入
*/

/* ============ Canvas 粒子背景 ============ */
function zxy_initAuthCanvas() {
  var zxy_canvas = document.getElementById('zxy_auth_canvas');
  if (!zxy_canvas) return;
  var zxy_ctx = zxy_canvas.getContext('2d');
  var zxy_w = 0;
  var zxy_h = 0;
  var zxy_dots = [];

  function zxy_resize() {
    zxy_w = zxy_canvas.width = window.innerWidth;
    zxy_h = zxy_canvas.height = window.innerHeight;
    var zxy_count = Math.min(80, Math.max(30, Math.floor(zxy_w / 18)));
    zxy_dots = [];
    for (var zxy_i = 0; zxy_i < zxy_count; zxy_i++) {
      zxy_dots.push({
        zxy_x: Math.random() * zxy_w,
        zxy_y: Math.random() * zxy_h,
        zxy_vx: (Math.random() - 0.5) * 0.5,
        zxy_vy: (Math.random() - 0.5) * 0.5,
        zxy_r: Math.random() * 2 + 1
      });
    }
  }

  function zxy_draw() {
    zxy_ctx.clearRect(0, 0, zxy_w, zxy_h);
    for (var zxy_i = 0; zxy_i < zxy_dots.length; zxy_i++) {
      var zxy_d = zxy_dots[zxy_i];
      zxy_d.zxy_x += zxy_d.zxy_vx;
      zxy_d.zxy_y += zxy_d.zxy_vy;
      if (zxy_d.zxy_x < 0 || zxy_d.zxy_x > zxy_w) zxy_d.zxy_vx *= -1;
      if (zxy_d.zxy_y < 0 || zxy_d.zxy_y > zxy_h) zxy_d.zxy_vy *= -1;

      zxy_ctx.beginPath();
      zxy_ctx.arc(zxy_d.zxy_x, zxy_d.zxy_y, zxy_d.zxy_r, 0, Math.PI * 2);
      zxy_ctx.fillStyle = 'rgba(255, 190, 140, 0.9)';
      zxy_ctx.fill();

      for (var zxy_j = zxy_i + 1; zxy_j < zxy_dots.length; zxy_j++) {
        var zxy_d2 = zxy_dots[zxy_j];
        var zxy_dx = zxy_d.zxy_x - zxy_d2.zxy_x;
        var zxy_dy = zxy_d.zxy_y - zxy_d2.zxy_y;
        var zxy_dist = Math.sqrt(zxy_dx * zxy_dx + zxy_dy * zxy_dy);
        if (zxy_dist < 120) {
          zxy_ctx.beginPath();
          zxy_ctx.moveTo(zxy_d.zxy_x, zxy_d.zxy_y);
          zxy_ctx.lineTo(zxy_d2.zxy_x, zxy_d2.zxy_y);
          zxy_ctx.strokeStyle = 'rgba(255, 130, 60, ' + (0.22 * (1 - zxy_dist / 120)) + ')';
          zxy_ctx.lineWidth = 1;
          zxy_ctx.stroke();
        }
      }
    }
    requestAnimationFrame(zxy_draw);
  }

  zxy_resize();
  zxy_draw();
  window.addEventListener('resize', zxy_resize);
}

/* ============ 表单提示 ============ */
function zxy_authError(zxy_msg) {
  var zxy_el = document.getElementById('zxy_auth_error');
  if (zxy_el) zxy_el.textContent = zxy_msg || '';
  if (zxy_msg) console.error('[登录注册提示]', zxy_msg);
}

/* ============ 登录 ============ */
function zxy_bindLogin() {
  var zxy_form = document.getElementById('zxy_login_form');
  if (!zxy_form) return;

  document.querySelectorAll('[data-zxy-fill]').forEach(function (zxy_btn) {
    zxy_btn.addEventListener('click', function () {
      var zxy_isAdmin = zxy_btn.dataset.zxyFill === 'admin';
      document.getElementById('zxy_login_username').value = zxy_isAdmin ? 'admin' : 'zhangxinyue';
      document.getElementById('zxy_login_password').value = '123456';
      zxy_authError('');
    });
  });

  zxy_form.addEventListener('submit', async function (zxy_e) {
    zxy_e.preventDefault();
    var zxy_username = document.getElementById('zxy_login_username').value.trim();
    var zxy_password = document.getElementById('zxy_login_password').value.trim();
    if (!zxy_username || !zxy_password) {
      zxy_authError('请输入用户名和密码');
      return;
    }
    var zxy_btn = document.getElementById('zxy_login_submit');
    zxy_btn.disabled = true;
    zxy_btn.textContent = '登录中…';
    zxy_authError('');
    try {
      var zxy_data = await zxy_request('/auth/login', {
        zxy_method: 'POST',
        zxy_body: { zxy_username: zxy_username, zxy_password: zxy_password }
      });
      zxy_setAuth(zxy_data.zxy_token, zxy_data.zxy_user);
      zxy_toast('登录成功，正在跳转…', 'success');
      var zxy_redirect = zxy_getQuery('zxy_redirect');
      var zxy_target = zxy_redirect || (zxy_data.zxy_user.zxy_role === 'admin' ? 'admin.html' : 'index.html');
      setTimeout(function () {
        location.href = zxy_target;
      }, 450);
    } catch (zxy_err) {
      zxy_authError(zxy_err.message);
    } finally {
      zxy_btn.disabled = false;
      zxy_btn.textContent = '登 录';
    }
  });
}

/* ============ 注册 ============ */
function zxy_bindRegister() {
  var zxy_form = document.getElementById('zxy_register_form');
  if (!zxy_form) return;

  zxy_form.addEventListener('submit', async function (zxy_e) {
    zxy_e.preventDefault();
    var zxy_username = document.getElementById('zxy_reg_username').value.trim();
    var zxy_nickname = document.getElementById('zxy_reg_nickname').value.trim();
    var zxy_phone = document.getElementById('zxy_reg_phone').value.trim();
    var zxy_password = document.getElementById('zxy_reg_password').value.trim();
    var zxy_password2 = document.getElementById('zxy_reg_password2').value.trim();

    if (zxy_username.length < 3) return zxy_authError('用户名至少 3 位');
    if (zxy_password.length < 6) return zxy_authError('密码至少 6 位');
    if (zxy_password !== zxy_password2) return zxy_authError('两次输入的密码不一致');

    var zxy_btn = document.getElementById('zxy_register_submit');
    zxy_btn.disabled = true;
    zxy_btn.textContent = '注册中…';
    zxy_authError('');
    try {
      var zxy_data = await zxy_request('/auth/register', {
        zxy_method: 'POST',
        zxy_body: {
          zxy_username: zxy_username,
          zxy_password: zxy_password,
          zxy_nickname: zxy_nickname,
          zxy_phone: zxy_phone
        }
      });
      zxy_setAuth(zxy_data.zxy_token, zxy_data.zxy_user);
      zxy_toast('注册成功，正在进入首页…', 'success');
      setTimeout(function () {
        location.href = 'index.html';
      }, 500);
    } catch (zxy_err) {
      zxy_authError(zxy_err.message);
    } finally {
      zxy_btn.disabled = false;
      zxy_btn.textContent = '注 册';
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  zxy_initAuthCanvas();
  if (document.body.dataset.zxyPage === 'login') {
    zxy_bindLogin();
  } else {
    zxy_bindRegister();
  }
});
