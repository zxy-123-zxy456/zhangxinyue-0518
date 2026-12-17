/*
  zxy
  创建时间：2026-10-21
  使用大模型：DeepSeek-V4.1-Flash
  功能名称：网页抓小球小游戏 —— 游戏逻辑（开始 / 3-2-1-Go! / 计时 / 计分 / 结束 / 再来一局）
*/

/* ---------- 游戏状态 ---------- */
var zxy_state = 'idle';        // idle 初始 / countdown 开场倒计时 / playing 游戏中 / over 结束
var zxy_score = 0;             // 当前分数
var zxy_timeLeft = 120;        // 剩余秒数
var zxy_timerId = null;        // 正计时器句柄
var zxy_countdownId = null;    // 开场倒计时句柄
var zxy_ballEl = null;         // 小球元素

/* ---------- DOM 引用 ---------- */
var zxy_playArea = document.getElementById('zxy_playArea');
var zxy_startBtn = document.getElementById('zxy_startBtn');
var zxy_scoreValue = document.getElementById('zxy_scoreValue');
var zxy_timerValue = document.getElementById('zxy_timerValue');
var zxy_countdownOverlay = document.getElementById('zxy_countdownOverlay');
var zxy_endOverlay = document.getElementById('zxy_endOverlay');
var zxy_finalScore = document.getElementById('zxy_finalScore');
var zxy_restartBtn = document.getElementById('zxy_restartBtn');

/* ---------- 常量 ---------- */
var ZXY_GAME_DURATION = 120;   // 正式游戏时长（秒）
var ZXY_BALL_SIZE = 50;        // 小球直径
var ZXY_BALL_PADDING = 20;     // 小球距活动区四边的最小距离

/* 把秒数格式化成 MM:SS，例如 120 → 2:00 */
function zxy_formatTime(zxy_sec) {
    var zxy_m = Math.floor(zxy_sec / 60);
    var zxy_s = zxy_sec % 60;
    return zxy_m + ':' + (zxy_s < 10 ? '0' + zxy_s : zxy_s);
}

/* 刷新顶部分数显示 */
function zxy_updateScore() {
    zxy_scoreValue.textContent = zxy_score;
}

/* 刷新顶部倒计时显示 */
function zxy_updateTimer() {
    zxy_timerValue.textContent = zxy_formatTime(zxy_timeLeft);
}

/* 在活动区内随机取一个保证不贴边的坐标（返回 {x, y}） */
function zxy_randomPos() {
    var zxy_w = zxy_playArea.clientWidth;
    var zxy_h = zxy_playArea.clientHeight;
    var zxy_maxX = Math.max(ZXY_BALL_PADDING, zxy_w - ZXY_BALL_SIZE - ZXY_BALL_PADDING);
    var zxy_maxY = Math.max(ZXY_BALL_PADDING, zxy_h - ZXY_BALL_SIZE - ZXY_BALL_PADDING);
    return {
        x: ZXY_BALL_PADDING + Math.random() * (zxy_maxX - ZXY_BALL_PADDING),
        y: ZXY_BALL_PADDING + Math.random() * (zxy_maxY - ZXY_BALL_PADDING)
    };
}

/* 创建小球元素并绑定点击事件（整局只创建一次） */
function zxy_createBall() {
    zxy_ballEl = document.createElement('div');
    zxy_ballEl.className = 'zxy_ball';
    zxy_ballEl.addEventListener('click', zxy_onBallClick);
    zxy_playArea.appendChild(zxy_ballEl);
}

/* 把小球移动到新的随机位置 */
function zxy_placeBall() {
    if (!zxy_ballEl) {
        zxy_createBall();
    }
    var zxy_pos = zxy_randomPos();
    zxy_ballEl.style.left = zxy_pos.x + 'px';
    zxy_ballEl.style.top = zxy_pos.y + 'px';
    zxy_ballEl.style.display = 'block';
}

/* 隐藏并移除小球 */
function zxy_removeBall() {
    if (zxy_ballEl) {
        zxy_playArea.removeChild(zxy_ballEl);
        zxy_ballEl = null;
    }
}

/* 点击小球：+2 分并立刻换新位置，同时阻止事件冒泡到活动区（避免再扣 1 分） */
function zxy_onBallClick(zxy_e) {
    zxy_e.stopPropagation();
    if (zxy_state !== 'playing') {
        return;
    }
    zxy_score += 2;
    zxy_updateScore();
    zxy_placeBall();
}

/* 点击活动区空白：-1 分（顶部信息栏在活动区之外，天然不会触发） */
function zxy_onPlayAreaClick() {
    if (zxy_state !== 'playing') {
        return;
    }
    zxy_score -= 1;
    zxy_updateScore();
}

/* 每秒执行一次：递减倒计时，归零则结束游戏 */
function zxy_tick() {
    zxy_timeLeft -= 1;
    if (zxy_timeLeft <= 0) {
        zxy_timeLeft = 0;
        zxy_updateTimer();
        zxy_endGame();
        return;
    }
    zxy_updateTimer();
}

/* 3-2-1-Go! 开场倒计时，结束后进入正式游戏（用 setTimeout 串联，便于中途取消） */
function zxy_runCountdown() {
    var zxy_steps = ['3', '2', '1', 'Go!'];
    var zxy_index = 0;

    zxy_state = 'countdown';
    zxy_countdownOverlay.classList.add('zxy_show');
    zxy_countdownOverlay.textContent = zxy_steps[0];

    /* 推进到下一个字符：数字停留 1 秒，Go! 停留 0.5 秒后开始游戏 */
    function zxy_step() {
        zxy_index += 1;
        if (zxy_index >= zxy_steps.length) {
            return;
        }
        zxy_countdownOverlay.textContent = zxy_steps[zxy_index];
        if (zxy_steps[zxy_index] === 'Go!') {
            zxy_countdownId = setTimeout(zxy_beginPlay, 500);
        } else {
            zxy_countdownId = setTimeout(zxy_step, 1000);
        }
    }

    zxy_countdownId = setTimeout(zxy_step, 1000);
}

/* 开始正式游戏：显示小球、启动计时 */
function zxy_beginPlay() {
    zxy_state = 'playing';
    zxy_countdownOverlay.classList.remove('zxy_show');
    zxy_countdownOverlay.textContent = '';
    zxy_placeBall();
    zxy_updateTimer();
    zxy_timerId = setInterval(zxy_tick, 1000);
}

/* 结束游戏：停表、停球、显示最终得分 */
function zxy_endGame() {
    zxy_state = 'over';
    clearInterval(zxy_timerId);
    zxy_timerId = null;
    zxy_removeBall();
    zxy_finalScore.textContent = zxy_score;
    zxy_endOverlay.classList.add('zxy_show');
}

/* 重置为初始数据（分数、时间、覆盖层、小球） */
function zxy_reset() {
    clearInterval(zxy_timerId);
    clearTimeout(zxy_countdownId);
    zxy_timerId = null;
    zxy_countdownId = null;
    zxy_score = 0;
    zxy_timeLeft = ZXY_GAME_DURATION;
    zxy_updateScore();
    zxy_updateTimer();
    zxy_removeBall();
    zxy_endOverlay.classList.remove('zxy_show');
    zxy_countdownOverlay.classList.remove('zxy_show');
    zxy_countdownOverlay.textContent = '';
}

/* 点击「开始游戏」：隐藏按钮并进入开场倒计时 */
function zxy_onStartClick() {
    if (zxy_state !== 'idle') {
        return;
    }
    zxy_reset();
    zxy_startBtn.classList.add('zxy_hidden');
    zxy_runCountdown();
}

/* 点击「再来一局」：清零后重新走 3-2-1-Go! */
function zxy_onRestartClick() {
    zxy_reset();
    zxy_startBtn.classList.add('zxy_hidden');
    zxy_runCountdown();
}

/* ---------- 事件绑定 ---------- */
zxy_startBtn.addEventListener('click', zxy_onStartClick);
zxy_restartBtn.addEventListener('click', zxy_onRestartClick);
zxy_playArea.addEventListener('click', zxy_onPlayAreaClick);
