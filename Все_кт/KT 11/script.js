(function() {
    const globalStatus = document.getElementById('globalStatus');
    function showStatus(message, type = 'info') {
        globalStatus.innerHTML = ''; 
        const span = document.createElement('span');
        span.className = type === 'error' ? 'error-msg' : (type === 'success' ? 'status-msg' : '');
        span.style.display = 'inline-block';
        span.innerText = message;
        const footer = document.createElement('span');
        footer.className = 'footer-log';
        footer.innerText = 'История · Canvas · Worker';
        globalStatus.appendChild(span);
        globalStatus.appendChild(footer);
        console.log(`[${type}] ${message}`);
    }
    const backBtn = document.getElementById('backBtn');
    const forwardBtn = document.getElementById('forwardBtn');
    const pushPageBtn = document.getElementById('pushPageBtn');
    const currentStateLabel = document.getElementById('currentStateLabel');
    const historyLengthLabel = document.getElementById('historyLengthLabel');
    function updateHistoryInfo() {
        const state = history.state;
        let stateStr = 'index: 0 (главная)';
        if (state && state.pageIndex !== undefined) {
            stateStr = `страница #${state.pageIndex} · ${state.name || ''}`;
        } else if (state && state.custom) {
            stateStr = `«${state.custom}»`;
        }
        currentStateLabel.innerText = stateStr;
        historyLengthLabel.innerText = history.length;
    }
    if (history.state === null) {
        history.replaceState({ pageIndex: 0, name: 'главная' }, '');
    }
    updateHistoryInfo();
    window.addEventListener('popstate', function(event) {
        updateHistoryInfo();
        showStatus(`Переход по истории: состояние ${JSON.stringify(event.state)}`, 'info');
    });
    backBtn.addEventListener('click', () => {
        if (window.history.length > 1) {
            history.back();
            showStatus('◀ Назад', 'info');
        } else {
            showStatus('Нет истории для перехода назад', 'error');
        }
    });
    forwardBtn.addEventListener('click', () => {
        history.forward();
        showStatus('▶ Вперед', 'info');
    });
    pushPageBtn.addEventListener('click', () => {
        const newIndex = (history.state?.pageIndex ?? 0) + 1;
        const newState = { pageIndex: newIndex, name: `шаг ${newIndex}`, custom: `data-${Date.now()}` };
        history.pushState(newState, '', `#page${newIndex}`);
        updateHistoryInfo();
        showStatus(`✨ Добавлена запись истории: страница ${newIndex}`, 'success');
    });
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const toggleBtn = document.getElementById('toggleAnimationBtn');
    const addCircleBtn = document.getElementById('addCircleBtn');
    const clearCirclesBtn = document.getElementById('clearCirclesBtn');
    let balls = [];
    let animationId = null;
    let animationActive = true;
    function initBalls(count = 3) {
        balls = [];
        const colors = ['#ffbe5c', '#6ec4b6', '#ff8a7a', '#b480d8', '#5b8cff'];
        for (let i = 0; i < count; i++) {
            balls.push({
                x: 40 + i * 50,
                y: 30 + i * 30,
                vx: (Math.random() * 1.6 + 0.8) * (Math.random() > 0.5 ? 1 : -1),
                vy: (Math.random() * 1.4 + 0.6) * (Math.random() > 0.5 ? 1 : -1),
                radius: 12 + i * 3,
                color: colors[i % colors.length]
            });
        }
    }
    initBalls(4);
    function drawAndUpdate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#17212f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);       
        for (let i = 0; i < canvas.width; i += 20) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, canvas.height);
            ctx.strokeStyle = '#203349';
            ctx.stroke();
        }
        for (let i = 0; i < canvas.height; i += 20) {
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(canvas.width, i);
            ctx.strokeStyle = '#203349';
            ctx.stroke();
        }
        for (let b of balls) {
            b.x += b.vx;
            b.y += b.vy;
            if (b.x - b.radius < 0) { b.x = b.radius; b.vx *= -1; }
            if (b.x + b.radius > canvas.width) { b.x = canvas.width - b.radius; b.vx *= -1; }
            if (b.y - b.radius < 0) { b.y = b.radius; b.vy *= -1; }
            if (b.y + b.radius > canvas.height) { b.y = canvas.height - b.radius; b.vy *= -1; }
        }
        for (let b of balls) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, 2 * Math.PI);
            ctx.shadowColor = 'white';
            ctx.shadowBlur = 12;
            ctx.fillStyle = b.color;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#ffffff90';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        if (animationActive) {
            animationId = requestAnimationFrame(drawAndUpdate);
        }
    }
    function startAnimation() {
        if (animationId) cancelAnimationFrame(animationId);
        animationActive = true;
        toggleBtn.innerHTML = '⏸️ Пауза';
        animationId = requestAnimationFrame(drawAndUpdate);
    }
    function stopAnimation() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        animationActive = false;
        toggleBtn.innerHTML = '▶️ Запустить';
    }
    toggleBtn.addEventListener('click', () => {
        if (animationActive) {
            stopAnimation();
            showStatus('⏸ Анимация на паузе', 'info');
        } else {
            startAnimation();
            showStatus('▶ Анимация возобновлена', 'info');
        }
    });
    addCircleBtn.addEventListener('click', () => {
        const newBall = {
            x: Math.random() * (canvas.width - 40) + 20,
            y: Math.random() * (canvas.height - 40) + 20,
            vx: (Math.random() - 0.5) * 2.2,
            vy: (Math.random() - 0.5) * 2.2,
            radius: 8 + Math.floor(Math.random() * 15),
            color: `hsl(${Math.random() * 360}, 70%, 65%)`
        };
        balls.push(newBall);
        showStatus(`➕ Добавлен круг (всего ${balls.length})`, 'success');
        if (!animationActive) startAnimation();
    });
    clearCirclesBtn.addEventListener('click', () => {
        balls = balls.slice(0, 2);
        if (balls.length === 0) {
            initBalls(2);
        } else {
            balls.forEach((b, idx) => {
                b.x = 50 + idx * 70;
                b.y = 40 + idx * 40;
                b.vx = (idx+1) * 0.8;
                b.vy = (idx+1) * 0.6;
            });
        }
        showStatus('Круги очищены (оставлено 2)', 'info');
    });
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const mouseX = (e.clientX - rect.left) * scaleX;
        const mouseY = (e.clientY - rect.top) * scaleY;
        balls.push({
            x: mouseX,
            y: mouseY,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            radius: 10 + Math.floor(Math.random() * 12),
            color: `hsl(${Math.random()*360}, 75%, 60%)`
        });
        showStatus('Круг по клику', 'success');
        if (!animationActive) startAnimation();
    });
    startAnimation();
    const workerInput = document.getElementById('workerInput');
    const runWorkerBtn = document.getElementById('runWorkerBtn');
    const workerResultDiv = document.getElementById('workerResult');
    const workerCode = `
        self.onmessage = function(e) {
            const n = e.data.num;
            if (typeof n !== 'number' || n <= 0) {
                self.postMessage({ error: 'Некорректное число' });
                return;
            }
            let sum = 0;
            for (let i = 1; i <= n; i++) {
                sum += i;
            }
            self.postMessage({ result: sum });
        };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    worker.onmessage = function(e) {
        const data = e.data;
        if (data.error) {
            workerResultDiv.innerText = 'Ошибка: ' + data.error;
            showStatus('Ошибка воркера: ' + data.error, 'error');
        } else {
            const res = data.result;
            workerResultDiv.innerText = 'Результат: ' + res.toLocaleString('ru-RU');
            showStatus('✔ Web Worker успешно завершил вычисления', 'success');
        }
    };
    worker.onerror = function(err) {
        workerResultDiv.innerText = 'Ошибка worker: ' + err.message;
        showStatus('Фатальная ошибка воркера', 'error');
    };
    runWorkerBtn.addEventListener('click', () => {
        const rawValue = workerInput.value.trim();
        const num = Number(rawValue);
        if (isNaN(num) || num <= 0 || !Number.isInteger(num) || num > 2e9) {
            showStatus('Введите положительное целое число до 2e9', 'error');
            workerResultDiv.innerText = 'Некорректный ввод';
            return;
        }
        workerResultDiv.innerText = '⏳ вычисление в фоне... (не блокирует интерфейс)';
        showStatus(`Запущен worker для N = ${num}`, 'info');
        worker.postMessage({ num: num });
    });
    window.addEventListener('load', () => {
        updateHistoryInfo();
        showStatus('Приложение загружено, все модули активны', 'success');
    });
})();