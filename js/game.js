let secretCode = [];
let currentInput = [];
let historyData = [];
let isGameOver = false;
let isCriticalMode = false;
let alarmInterval = null;
const maxAttempts = 10;
const themes = ['', 'theme-cyber', 'theme-matrix', 'theme-teal', 'theme-sun'];

function initGame() {
    // 恢復隨機密碼邏輯
    secretCode = Array.from({ length: 10 }, (_, i) => i).sort(() => 0.5 - Math.random()).slice(0, 4);

    currentInput = [];
    historyData = [];
    isGameOver = false;
    isCriticalMode = false;

    clearInterval(alarmInterval);
    document.body.classList.remove('critical-mode');
    const container = document.getElementById('game-container');
    container.classList.remove('critical-alert');
    document.getElementById('screen-warning').style.display = 'none';
    document.getElementById('status-light').classList.remove('strobe-fast');
    document.getElementById('top-attempt-value').classList.remove('critical-text');

    updateDisplay();
    updateHistory();
    switchView('game');
    document.getElementById('result-modal').classList.add('hidden');
    document.getElementById('status-light').className = "w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_red]";
    document.getElementById('status-light').style.backgroundColor = '';

    console.log("Mission Start - Secure Code Generated.");
}

function toggleMute() {
    const muted = SoundEngine.toggleMute();
    const icon = document.getElementById('mute-icon');
    icon.setAttribute('data-lucide', muted ? 'volume-x' : 'volume-2');
    lucide.createIcons();
}

function switchView(viewName) {
    document.querySelectorAll('.view-page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    document.getElementById(`tab-${viewName}`).classList.add('active');
    SoundEngine.init();
    SoundEngine.click();
}

function toggleThemeMenu(e) {
    e.stopPropagation();
    const menu = document.getElementById('theme-menu');
    menu.classList.toggle('show');
    SoundEngine.init();
    SoundEngine.click();
}

function setTheme(cls, idx) {
    document.body.classList.remove(...themes.filter(t => t !== ''));
    if (cls) document.body.classList.add(cls);
    document.querySelectorAll('.theme-option').forEach((o, i) => o.classList.toggle('active', i === idx));
    setTimeout(() => document.getElementById('theme-menu').classList.remove('show'), 150);
    SoundEngine.click();
}

window.addEventListener('click', (e) => {
    const menu = document.getElementById('theme-menu');
    const trigger = document.getElementById('theme-trigger');
    if (menu && !menu.contains(e.target) && trigger && !trigger.contains(e.target)) menu.classList.remove('show');
});

function startMission() {
    SoundEngine.init();
    SoundEngine.boot();
    const rules = document.getElementById('rules-overlay');
    const game = document.getElementById('game-container');
    rules.style.opacity = '0';
    setTimeout(() => {
        rules.style.display = 'none';
        game.classList.remove('entrance-hidden');
        game.classList.add('entrance-visible');
    }, 500);
}

function pressKey(n) {
    if (isGameOver || currentInput.length >= 4) return;
    if (currentInput.includes(n)) { triggerShake(); showHint("數字不可重複！"); return; }
    currentInput.push(n);
    SoundEngine.init();
    SoundEngine.click();

    const slot = document.getElementById(`slot-${currentInput.length - 1}`);
    slot.classList.add('pop');
    setTimeout(() => slot.classList.remove('pop'), 200);

    if (isCriticalMode) {
        const container = document.getElementById('game-container');
        container.classList.add('critical-tap');
        setTimeout(() => container.classList.remove('critical-tap'), 100);
    }
    updateDisplay();
    showHint("輸入中...");
}

function backspace() {
    if (isGameOver || currentInput.length === 0) return;
    currentInput.pop();
    SoundEngine.init();
    SoundEngine.backspace();
    updateDisplay();
    showHint(currentInput.length === 0 ? "請輸入 4 位不重複數字" : "輸入中...");
}

function updateDisplay() {
    for (let i = 0; i < 4; i++) {
        document.getElementById(`slot-${i}`).innerText = currentInput[i] !== undefined ? currentInput[i] : "-";
    }
}

function checkCode() {
    if (isGameOver || currentInput.length < 4) {
        if (currentInput.length < 4) { triggerShake(); showHint("長度不足！"); }
        return;
    }

    SoundEngine.init();
    SoundEngine.scan();
    const screen = document.getElementById('main-display');
    screen.classList.remove('scanning');
    void screen.offsetWidth;
    screen.classList.add('scanning');

    let a = 0, b = 0;
    currentInput.forEach((d, i) => {
        if (d === secretCode[i]) a++;
        else if (secretCode.includes(d)) b++;
    });

    historyData.unshift({ guess: currentInput.join(''), a, b });

    if (a === 4) endGame(true);
    else if (historyData.length >= maxAttempts) endGame(false);
    else {
        updateHistory();
        currentInput = [];
        updateDisplay();
        showHint(`上次結果: ${a}A${b}B`);
        triggerFeedback(a, b);

        const remaining = maxAttempts - historyData.length;
        if (remaining <= 3) activateCriticalMode();

        const tab = document.getElementById('tab-history');
        tab.classList.add('animate-bounce');
        setTimeout(() => tab.classList.remove('animate-bounce'), 1000);
    }
}

function activateCriticalMode() {
    if (isCriticalMode) return;
    isCriticalMode = true;
    document.body.classList.add('critical-mode');
    document.getElementById('game-container').classList.add('critical-alert');
    document.getElementById('screen-warning').style.display = 'block';

    const light = document.getElementById('status-light');
    light.classList.add('strobe-fast');
    light.style.backgroundColor = '#ff0000';
    light.style.boxShadow = '0 0 15px red';

    alarmInterval = setInterval(() => {
        if (isGameOver) clearInterval(alarmInterval);
        else SoundEngine.alarm();
    }, 1500);
}

function endGame(isWin) {
    isGameOver = true;
    clearInterval(alarmInterval);
    const modal = document.getElementById('result-modal');
    const content = document.getElementById('modal-content');
    const iconBg = document.getElementById('modal-icon-bg');
    const icon = document.getElementById('modal-icon');
    const title = document.getElementById('modal-title');
    const message = document.getElementById('modal-message');
    const btn = document.getElementById('modal-btn');

    modal.classList.remove('hidden');
    SoundEngine.init();

    if (isWin) {
        SoundEngine.success();
        content.style.borderColor = "var(--v-accent)";
        iconBg.style.backgroundColor = "var(--v-accent)";
        icon.setAttribute('data-lucide', 'party-popper');
        title.innerText = "金庫已解鎖";
        title.style.color = "var(--v-accent)";
        message.innerHTML = `恭喜破解！密碼正是 <span class="text-white font-bold">${secretCode.join('')}</span>。<br>總嘗試次數：<span class="text-white font-bold">${historyData.length}</span>`;
        btn.style.backgroundColor = "var(--v-accent)";
    } else {
        SoundEngine.fail();
        content.style.borderColor = "#ff4444";
        iconBg.style.backgroundColor = "#ff4444";
        icon.setAttribute('data-lucide', 'lock');
        title.innerText = "系統封鎖";
        title.style.color = "#ff4444";
        message.innerHTML = `遺憾！解鎖失敗。<br>正確密碼：<span class="text-white font-bold">${secretCode.join('')}</span>`;
        btn.style.backgroundColor = "#ff4444";
        triggerShake();
    }
    lucide.createIcons();
}

function updateHistory() {
    const list = document.getElementById('history-list');
    const topLabel = document.getElementById('top-attempt-value');
    const remaining = maxAttempts - historyData.length;
    topLabel.innerText = remaining;

    if (historyData.length === 0) {
        list.innerHTML = '<div class="text-center text-gray-600 text-xs py-10 italic">SYSTEM READY... NO LOGS FOUND.</div>';
        return;
    }
    list.innerHTML = historyData.map((item) => `
        <div class="history-item">
            <span class="orbitron text-lg tracking-widest text-white">${item.guess}</span>
            <div class="flex gap-3">
                <span class="px-2 py-1 rounded bg-green-900/30 text-green-400 text-[11px] font-bold">${item.a} A</span>
                <span class="px-2 py-1 rounded bg-yellow-900/30 text-yellow-400 text-[11px] font-bold">${item.b} B</span>
            </div>
        </div>
    `).join('');
}

function triggerShake() {
    const el = document.getElementById('main-display');
    const container = document.getElementById('game-container');
    el.classList.add('shake');
    container.classList.add('container-shake');
    SoundEngine.backspace();
    setTimeout(() => {
        el.classList.remove('shake');
        container.classList.remove('container-shake');
    }, 400);
}

function showHint(t) { document.getElementById('hint-text').innerText = t; }

function triggerFeedback(a, b) {
    const body = document.body;
    let color = 'rgba(255, 0, 0, 0.2)';
    if (a > 0) color = 'rgba(0, 255, 0, 0.25)';
    else if (b > 0) color = 'rgba(255, 235, 59, 0.25)';
    document.documentElement.style.setProperty('--feedback-color', color);
    body.classList.add('feedback-active');
    setTimeout(() => body.classList.remove('feedback-active'), 400);
}

function resetGame() {
    SoundEngine.init();
    SoundEngine.click();
    initGame();
}

document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') pressKey(parseInt(e.key));
    else if (e.key === 'Enter') checkCode();
    else if (e.key === 'Backspace') backspace();
});

window.onload = () => {
    lucide.createIcons(); // Initialize icons
    initGame();
    setTimeout(() => {
        const loader = document.getElementById('loading-overlay');
        const rules = document.getElementById('rules-overlay');
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
            rules.style.display = 'flex';
        }, 800);
    }, 1500);
};
