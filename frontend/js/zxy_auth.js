/**
 * 姓名：【张欣悦】 | 学号：【24002120518】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 登录 / 注册脚本：Canvas 粒子动画、手机号切换与掩码、验证码倒计时、表单校验、登录态保存
 */
(function () {
  let zxy_codeSent = false;
  let zxy_loginMode = 'sms';
  let zxy_countdownTimer = null;

  /* ---------------- Canvas 粒子背景 ---------------- */
  function zxy_initAuthCanvas() {
    const zxy_canvas = document.getElementById('zxy_auth_canvas');
    if (!zxy_canvas) return;
    const zxy_ctx = zxy_canvas.getContext('2d');
    let zxy_width = 0;
    let zxy_height = 0;
    let zxy_dots = [];

    function zxy_resize() {
      const zxy_dpr = window.devicePixelRatio || 1;
      zxy_width = zxy_canvas.clientWidth || window.innerWidth;
      zxy_height = zxy_canvas.clientHeight || window.innerHeight;
      zxy_canvas.width = zxy_width * zxy_dpr;
      zxy_canvas.height = zxy_height * zxy_dpr;
      zxy_ctx.setTransform(zxy_dpr, 0, 0, zxy_dpr, 0, 0);
      zxy_dots = [];
      for (let zxy_i = 0; zxy_i < 46; zxy_i++) {
        zxy_dots.push({
          zxy_x: Math.random() * zxy_width,
          zxy_y: Math.random() * zxy_height,
          zxy_r: Math.random() * 2.2 + 0.6,
          zxy_vx: (Math.random() - 0.5) * 0.35,
          zxy_vy: (Math.random() - 0.5) * 0.35,
          zxy_alpha: Math.random() * 0.5 + 0.15
        });
      }
    }

    function zxy_draw() {
      zxy_ctx.clearRect(0, 0, zxy_width, zxy_height);
      zxy_dots.forEach(function (zxy_dot) {
        zxy_dot.zxy_x += zxy_dot.zxy_vx;
        zxy_dot.zxy_y += zxy_dot.zxy_vy;
        if (zxy_dot.zxy_x < 0 || zxy_dot.zxy_x > zxy_width) zxy_dot.zxy_vx *= -1;
        if (zxy_dot.zxy_y < 0 || zxy_dot.zxy_y > zxy_height) zxy_dot.zxy_vy *= -1;
        zxy_ctx.beginPath();
        zxy_ctx.arc(zxy_dot.zxy_x, zxy_dot.zxy_y, zxy_dot.zxy_r, 0, Math.PI * 2);
        zxy_ctx.fillStyle = 'rgba(255,122,40,' + zxy_dot.zxy_alpha + ')';
        zxy_ctx.fill();
      });
      requestAnimationFrame(zxy_draw);
    }

    zxy_resize();
    zxy_draw();
    window.addEventListener('resize', zxy_resize);
    console.log('[登录页] Canvas 粒子动画已启动，粒子数 ' + zxy_dots.length);
  }

  /* ---------------- 公共：手机号显示 / 切换 ---------------- */
  function zxy_maskPhone(zxy_phone) {
    const zxy_value = String(zxy_phone || '');
    if (zxy_value.length !== 11) return zxy_value;
    return zxy_value.slice(0, 3) + '****' + zxy_value.slice(7);
  }

  function zxy_initPhoneSwitch(zxy_inputId, zxy_textId, zxy_switchId) {
    const zxy_input = document.getElementById(zxy_inputId);
    const zxy_text = document.getElementById(zxy_textId);
    const zxy_switch = document.getElementById(zxy_switchId);
    if (!zxy_input || !zxy_text || !zxy_switch) return;

    zxy_text.textContent = zxy_maskPhone(zxy_input.value);

    zxy_switch.addEventListener('click', function () {
      const zxy_editing = zxy_input.style.display !== 'none';
      if (zxy_editing) {
        if (!/^1\d{10}$/.test(zxy_input.value)) {
          zxy_toast('请输入 11 位手机号', 'error');
          zxy_input.focus();
          return;
        }
        zxy_text.textContent = zxy_maskPhone(zxy_input.value);
        zxy_input.style.display = 'none';
        zxy_text.style.display = '';
        zxy_switch.textContent = '切换';
      } else {
        zxy_text.style.display = 'none';
        zxy_input.style.display = '';
        zxy_input.focus();
        zxy_switch.textContent = '完成';
      }
    });

    zxy_input.addEventListener('input', function () {
      zxy_input.value = zxy_input.value.replace(/\D/g, '').slice(0, 11);
    });
  }

  function zxy_getPhone(zxy_inputId) {
    return document.getElementById(zxy_inputId).value.trim();
  }

  /* ---------------- 协议勾选 ---------------- */
  function zxy_initAgree(zxy_boxId) {
    const zxy_box = document.getElementById(zxy_boxId);
    if (!zxy_box) return;
    zxy_box.addEventListener('click', function () {
      zxy_box.classList.toggle('zxy_checked');
      zxy_box.textContent = zxy_box.classList.contains('zxy_checked') ? '✓' : '';
    });
  }

  function zxy_isAgree(zxy_boxId) {
    const zxy_box = document.getElementById(zxy_boxId);
    return !!(zxy_box && zxy_box.classList.contains('zxy_checked'));
  }

  /* ---------------- 登录 ---------------- */
  function zxy_initLogin() {
    const zxy_form = document.getElementById('zxy_login_form');
    if (!zxy_form) return;

    zxy_initPhoneSwitch('zxy_login_phone', 'zxy_phone_text', 'zxy_switch_phone');
    zxy_initAgree('zxy_login_agree');

    const zxy_submit = document.getElementById('zxy_login_submit');
    const zxy_codeWrap = document.getElementById('zxy_login_code_wrap');
    const zxy_pwdWrap = document.getElementById('zxy_login_pwd_wrap');
    const zxy_codeInput = document.getElementById('zxy_login_code');
    const zxy_resend = document.getElementById('zxy_login_resend');
    const zxy_pwdMode = document.getElementById('zxy_login_pwd_mode');

    zxy_resend.addEventListener('click', function () {
      zxy_sendCode(zxy_getPhone('zxy_login_phone'), zxy_resend);
    });

    zxy_pwdMode.addEventListener('click', function () {
      if (zxy_loginMode === 'sms') {
        zxy_loginMode = 'pwd';
        zxy_codeWrap.classList.remove('zxy_show');
        zxy_pwdWrap.classList.add('zxy_show');
        zxy_submit.textContent = '登录';
        zxy_pwdMode.textContent = '短信验证码登录';
        document.getElementById('zxy_login_password').focus();
      } else {
        zxy_loginMode = 'sms';
        zxy_pwdWrap.classList.remove('zxy_show');
        zxy_codeWrap.classList.toggle('zxy_show', zxy_codeSent);
        zxy_submit.textContent = zxy_codeSent ? '登录' : '获取短信验证码';
        zxy_pwdMode.textContent = '账号密码登录';
      }
    });

    zxy_form.addEventListener('submit', async function (zxy_event) {
      zxy_event.preventDefault();
      const zxy_phone = zxy_getPhone('zxy_login_phone');
      if (!/^1\d{10}$/.test(zxy_phone)) {
        zxy_toast('请输入正确的 11 位手机号', 'error');
        return;
      }
      if (!zxy_isAgree('zxy_login_agree')) {
        zxy_toast('请先阅读并同意相关协议', 'error');
        return;
      }

      // 账号密码登录
      if (zxy_loginMode === 'pwd') {
        const zxy_password = document.getElementById('zxy_login_password').value;
        if (zxy_password.length < 6) {
          zxy_toast('密码至少 6 位', 'error');
          return;
        }
        zxy_submit.disabled = true;
        try {
          const zxy_data = await zxy_request('/auth/login', {
            zxy_method: 'POST',
            zxy_body: { zxy_phone, zxy_password }
          });
          zxy_afterLogin(zxy_data);
        } catch (zxy_err) {
          zxy_toast(zxy_err.message, 'error');
        } finally {
          zxy_submit.disabled = false;
        }
        return;
      }

      // 第一步：获取验证码
      if (!zxy_codeSent) {
        const zxy_ok = await zxy_sendCode(zxy_phone, zxy_resend);
        if (!zxy_ok) return;
        zxy_codeSent = true;
        zxy_codeWrap.classList.add('zxy_show');
        zxy_submit.textContent = '登录';
        zxy_codeInput.focus();
        return;
      }

      // 第二步：验证码登录
      const zxy_code = zxy_codeInput.value.trim();
      if (!/^\d{6}$/.test(zxy_code)) {
        zxy_toast('请输入 6 位短信验证码', 'error');
        return;
      }
      zxy_submit.disabled = true;
      try {
        const zxy_data = await zxy_request('/auth/sms-login', {
          zxy_method: 'POST',
          zxy_body: { zxy_phone, zxy_code }
        });
        zxy_afterLogin(zxy_data);
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      } finally {
        zxy_submit.disabled = false;
      }
    });
  }

  /** 发送验证码 + 60 秒倒计时 */
  async function zxy_sendCode(zxy_phone, zxy_btn) {
    if (!/^1\d{10}$/.test(zxy_phone)) {
      zxy_toast('请输入正确的 11 位手机号', 'error');
      return false;
    }
    try {
      const zxy_data = await zxy_request('/auth/code', {
        zxy_method: 'POST',
        zxy_body: { zxy_phone }
      });
      zxy_toast('验证码已发送：' + zxy_data.zxy_code);
      if (zxy_btn) zxy_startCountdown(zxy_btn, 60);
      return true;
    } catch (zxy_err) {
      zxy_toast(zxy_err.message, 'error');
      return false;
    }
  }

  function zxy_startCountdown(zxy_btn, zxy_seconds) {
    let zxy_left = zxy_seconds;
    zxy_btn.disabled = true;
    zxy_btn.textContent = zxy_left + 's';
    clearInterval(zxy_countdownTimer);
    zxy_countdownTimer = setInterval(function () {
      zxy_left -= 1;
      if (zxy_left <= 0) {
        clearInterval(zxy_countdownTimer);
        zxy_btn.disabled = false;
        zxy_btn.textContent = '重新获取';
      } else {
        zxy_btn.textContent = zxy_left + 's';
      }
    }, 1000);
  }

  /** 登录成功：保存登录态并跳转 */
  function zxy_afterLogin(zxy_data) {
    zxy_setAuth(zxy_data.zxy_token, zxy_data.zxy_user);
    zxy_toast('登录成功，欢迎回来～');
    console.log('[登录成功]', zxy_data.zxy_user);
    const zxy_redirect = zxy_getQuery('zxy_redirect');
    setTimeout(function () {
      if (zxy_redirect) {
        location.replace(decodeURIComponent(zxy_redirect));
      } else if (zxy_data.zxy_user.zxy_role === 'admin') {
        location.replace('admin.html');
      } else {
        location.replace('../index.html');
      }
    }, 600);
  }

  /* ---------------- 注册 ---------------- */
  function zxy_initRegister() {
    const zxy_form = document.getElementById('zxy_register_form');
    if (!zxy_form) return;

    zxy_initPhoneSwitch('zxy_register_phone', 'zxy_phone_text', 'zxy_switch_phone');
    zxy_initAgree('zxy_register_agree');

    const zxy_sendBtn = document.getElementById('zxy_register_send');
    zxy_sendBtn.addEventListener('click', function () {
      zxy_sendCode(zxy_getPhone('zxy_register_phone'), zxy_sendBtn);
    });

    zxy_form.addEventListener('submit', async function (zxy_event) {
      zxy_event.preventDefault();
      const zxy_phone = zxy_getPhone('zxy_register_phone');
      const zxy_code = document.getElementById('zxy_register_code').value.trim();
      const zxy_nickname = document.getElementById('zxy_register_nickname').value.trim();
      const zxy_password = document.getElementById('zxy_register_password').value;
      const zxy_password2 = document.getElementById('zxy_register_password2').value;

      if (!/^1\d{10}$/.test(zxy_phone)) return zxy_toast('请输入正确的 11 位手机号', 'error');
      if (!/^\d{6}$/.test(zxy_code)) return zxy_toast('请输入 6 位短信验证码', 'error');
      if (zxy_nickname.length < 2 || zxy_nickname.length > 16) return zxy_toast('昵称需 2-16 位', 'error');
      if (zxy_password.length < 6) return zxy_toast('密码至少 6 位', 'error');
      if (zxy_password !== zxy_password2) return zxy_toast('两次输入的密码不一致', 'error');
      if (!zxy_isAgree('zxy_register_agree')) return zxy_toast('请先阅读并同意相关协议', 'error');

      const zxy_submit = document.getElementById('zxy_register_submit');
      zxy_submit.disabled = true;
      try {
        const zxy_data = await zxy_request('/auth/register', {
          zxy_method: 'POST',
          zxy_body: {
            zxy_username: zxy_phone,
            zxy_phone,
            zxy_code,
            zxy_nickname,
            zxy_password
          }
        });
        zxy_setAuth(zxy_data.zxy_token, zxy_data.zxy_user);
        zxy_toast('注册成功，正在进入商城…');
        setTimeout(function () {
          location.replace('../index.html');
        }, 700);
      } catch (zxy_err) {
        zxy_toast(zxy_err.message, 'error');
      } finally {
        zxy_submit.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    zxy_initAuthCanvas();
    zxy_initLogin();
    zxy_initRegister();
  });
})();
