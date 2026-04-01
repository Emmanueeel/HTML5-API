// 1. АУДИО И ВИДЕО
const audio = document.getElementById('audioPlayer');
const video = document.getElementById('videoPlayer');

// Аудио контролы
document.getElementById('audioPlayBtn').onclick = () => {
    audio.play();
    showStatus('audio', '▶️ Воспроизведение');
};

document.getElementById('audioPauseBtn').onclick = () => {
    audio.pause();
    showStatus('audio', '⏸️ Пауза');
};

document.getElementById('audioStopBtn').onclick = () => {
    audio.pause();
    audio.currentTime = 0;
    showStatus('audio', '⏹️ Остановлено');
};

document.getElementById('audioVolume').oninput = (e) => {
    audio.volume = parseFloat(e.target.value);
};

// Видео контролы
document.getElementById('videoPlayBtn').onclick = () => {
    video.play();
    showStatus('video', '▶️ Воспроизведение');
};

document.getElementById('videoPauseBtn').onclick = () => {
    video.pause();
    showStatus('video', '⏸️ Пауза');
};

document.getElementById('videoStopBtn').onclick = () => {
    video.pause();
    video.currentTime = 0;
    showStatus('video', '⏹️ Остановлено');
};

document.getElementById('videoVolume').oninput = (e) => {
    video.volume = parseFloat(e.target.value);
};

// Видео прогресс
const videoProgress = document.getElementById('videoProgress');

video.ontimeupdate = () => {
    if (video.duration && !isNaN(video.duration)) {
        videoProgress.value = (video.currentTime / video.duration) * 100;
        document.getElementById('videoTime').textContent = 
            `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    }
};

videoProgress.oninput = (e) => {
    video.currentTime = (e.target.value / 100) * video.duration;
};

// Аудио время
audio.ontimeupdate = () => {
    if (audio.duration && !isNaN(audio.duration)) {
        document.getElementById('audioTime').textContent = 
            `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    }
};

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showStatus(type, message) {
    console.log(`${type}: ${message}`);
}

//2. CANVAS АНИМАЦИЯ
const canvas = document.getElementById('animationCanvas');
const ctx = canvas.getContext('2d');
let balls = [];
let animationId = null;
let animationRunning = true;

// Настройки
let speed = 1;
let ballSize = 20;
let ballColor = '#667eea';

// Инициализация мячей
function initBalls() {
    balls = [
        { x: 100, y: 100, dx: 2, dy: 2, size: 20, color: '#667eea' },
        { x: 300, y: 200, dx: -1.8, dy: 2.2, size: 18, color: '#e74c3c' },
        { x: 450, y: 300, dx: 2.5, dy: -1.5, size: 22, color: '#2ecc71' },
        { x: 200, y: 350, dx: -2, dy: -2, size: 16, color: '#f39c12' }
    ];
}
initBalls();

// Обновление параметров мячей
function updateBallParams() {
    balls.forEach(ball => {
        ball.size = ballSize;
        ball.color = ballColor;
    });
}

// Добавление мяча
function addBall(x, y) {
    balls.push({
        x: x || Math.random() * canvas.width,
        y: y || Math.random() * canvas.height,
        dx: (Math.random() - 0.5) * 4 * speed,
        dy: (Math.random() - 0.5) * 4 * speed,
        size: ballSize,
        color: ballColor
    });
    document.getElementById('animationStatus').innerHTML = `✅ Добавлен мяч. Всего: ${balls.length}`;
    setTimeout(() => {
        document.getElementById('animationStatus').innerHTML = '💡 Кликните по Canvas, чтобы добавить мяч в точку клика';
    }, 2000);
}

// Анимация
function animate() {
    if (!animationRunning) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем фон с градиентом
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f8f9fa');
    gradient.addColorStop(1, '#e9ecef');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    balls.forEach((ball, index) => {
        // Движение
        ball.x += ball.dx * speed;
        ball.y += ball.dy * speed;
        
        // Отскок от стен
        if (ball.x + ball.size > canvas.width || ball.x - ball.size < 0) {
            ball.dx = -ball.dx;
            ball.x = Math.min(Math.max(ball.x, ball.size), canvas.width - ball.size);
        }
        if (ball.y + ball.size > canvas.height || ball.y - ball.size < 0) {
            ball.dy = -ball.dy;
            ball.y = Math.min(Math.max(ball.y, ball.size), canvas.height - ball.size);
        }
        
        // Отрисовка мяча с тенью
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
        
        // Градиент для мяча
        const ballGradient = ctx.createRadialGradient(ball.x - 5, ball.y - 5, 5, ball.x, ball.y, ball.size);
        ballGradient.addColorStop(0, ball.color);
        ballGradient.addColorStop(1, this.adjustColor ? this.adjustColor(ball.color, -40) : ball.color);
        ctx.fillStyle = ballGradient;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
    ctx.shadowBlur = 0;
    
    animationId = requestAnimationFrame(animate);
}

function adjustColor(color, percent) {
    // Простая функция для затемнения цвета
    return color;
}

// Запуск анимации
animate();

// Контролы анимации
document.getElementById('startAnimation').onclick = () => {
    animationRunning = true;
    animate();
    document.getElementById('animationStatus').innerHTML = '▶️ Анимация запущена';
};

document.getElementById('stopAnimation').onclick = () => {
    animationRunning = false;
    document.getElementById('animationStatus').innerHTML = '⏹️ Анимация остановлена';
};

document.getElementById('addBallBtn').onclick = () => addBall();
document.getElementById('removeBallBtn').onclick = () => {
    if (balls.length > 0) {
        balls.pop();
        document.getElementById('animationStatus').innerHTML = `🗑️ Мяч удален. Осталось: ${balls.length}`;
        setTimeout(() => {
            document.getElementById('animationStatus').innerHTML = '💡 Кликните по Canvas, чтобы добавить мяч в точку клика';
        }, 2000);
    }
};

document.getElementById('clearBallsBtn').onclick = () => {
    balls = [];
    document.getElementById('animationStatus').innerHTML = '🧹 Все мячи удалены';
    setTimeout(() => {
        document.getElementById('animationStatus').innerHTML = '💡 Кликните по Canvas, чтобы добавить мяч в точку клика';
    }, 2000);
};

// Интерактивность: клик по canvas
canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    addBall(x, y);
};

// Ползунки для анимации
document.getElementById('speedControl').oninput = (e) => {
    speed = parseFloat(e.target.value);
    document.getElementById('speedValue').textContent = speed.toFixed(1);
};

document.getElementById('sizeControl').oninput = (e) => {
    ballSize = parseInt(e.target.value);
    document.getElementById('sizeValue').textContent = ballSize;
    updateBallParams();
};

document.getElementById('colorControl').oninput = (e) => {
    ballColor = e.target.value;
    updateBallParams();
};

// 3. РАБОТА С ИЗОБРАЖЕНИЯМИ
const imageCanvas = document.getElementById('imageCanvas');
const imgCtx = imageCanvas.getContext('2d');
let originalImage = null;
let currentImage = null;
let currentFilter = 'normal';
let brightness = 100;
let contrast = 100;
let cropSettings = { x: 0, y: 0, w: 100, h: 100 };

// Загрузка изображения
document.getElementById('imageUpload').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            currentImage = img;
            imageCanvas.width = img.width;
            imageCanvas.height = img.height;
            document.getElementById('imgWidth').value = img.width;
            document.getElementById('imgHeight').value = img.height;
            document.getElementById('widthValue').textContent = img.width;
            document.getElementById('heightValue').textContent = img.height;
            drawImage();
            document.getElementById('imageStatus').innerHTML = '✅ Изображение успешно загружено';
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
};

// Отрисовка изображения с применением фильтров
function drawImage() {
    if (!originalImage) return;
    
    imgCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
    imgCtx.drawImage(originalImage, 0, 0, imageCanvas.width, imageCanvas.height);
    
    if (currentFilter !== 'normal') {
        const imageData = imgCtx.getImageData(0, 0, imageCanvas.width, imageCanvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i+1];
            let b = data[i+2];
            
            switch(currentFilter) {
                case 'grayscale':
                    const gray = (r + g + b) / 3;
                    r = g = b = gray;
                    break;
                case 'sepia':
                    const tr = r, tg = g, tb = b;
                    r = Math.min(255, (tr * 0.393) + (tg * 0.769) + (tb * 0.189));
                    g = Math.min(255, (tr * 0.349) + (tg * 0.686) + (tb * 0.168));
                    b = Math.min(255, (tr * 0.272) + (tg * 0.534) + (tb * 0.131));
                    break;
                case 'invert':
                    r = 255 - r;
                    g = 255 - g;
                    b = 255 - b;
                    break;
                case 'brightness':
                    r = Math.min(255, r * (brightness / 100));
                    g = Math.min(255, g * (brightness / 100));
                    b = Math.min(255, b * (brightness / 100));
                    break;
                case 'contrast':
                    const factor = contrast / 100;
                    r = Math.min(255, Math.max(0, ((r / 255 - 0.5) * factor + 0.5) * 255));
                    g = Math.min(255, Math.max(0, ((g / 255 - 0.5) * factor + 0.5) * 255));
                    b = Math.min(255, Math.max(0, ((b / 255 - 0.5) * factor + 0.5) * 255));
                    break;
            }
            
            data[i] = r;
            data[i+1] = g;
            data[i+2] = b;
        }
        imgCtx.putImageData(imageData, 0, 0);
    }
}

// Фильтры
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        
        document.getElementById('brightnessSlider').style.display = currentFilter === 'brightness' ? 'flex' : 'none';
        document.getElementById('contrastSlider').style.display = currentFilter === 'contrast' ? 'flex' : 'none';
        
        drawImage();
        document.getElementById('imageStatus').innerHTML = `🎨 Применен фильтр: ${btn.textContent}`;
    };
});

document.getElementById('brightnessValue').oninput = (e) => {
    brightness = parseInt(e.target.value);
    document.getElementById('brightnessDisplay').textContent = brightness;
    if (currentFilter === 'brightness') drawImage();
};

document.getElementById('contrastValue').oninput = (e) => {
    contrast = parseInt(e.target.value);
    document.getElementById('contrastDisplay').textContent = contrast;
    if (currentFilter === 'contrast') drawImage();
};

// Изменение размера
document.getElementById('applySizeBtn').onclick = () => {
    if (!originalImage) {
        document.getElementById('imageStatus').innerHTML = '⚠️ Сначала загрузите изображение';
        return;
    }
    const newWidth = parseInt(document.getElementById('imgWidth').value);
    const newHeight = parseInt(document.getElementById('imgHeight').value);
    imageCanvas.width = newWidth;
    imageCanvas.height = newHeight;
    drawImage();
    document.getElementById('imageStatus').innerHTML = `✅ Размер изменен: ${newWidth}x${newHeight}`;
};

document.getElementById('imgWidth').oninput = (e) => {
    document.getElementById('widthValue').textContent = e.target.value;
};

document.getElementById('imgHeight').oninput = (e) => {
    document.getElementById('heightValue').textContent = e.target.value;
};

// Обрезка
document.getElementById('cropX').oninput = (e) => {
    cropSettings.x = parseInt(e.target.value);
    document.getElementById('cropXValue').textContent = cropSettings.x;
};

document.getElementById('cropY').oninput = (e) => {
    cropSettings.y = parseInt(e.target.value);
    document.getElementById('cropYValue').textContent = cropSettings.y;
};

document.getElementById('cropW').oninput = (e) => {
    cropSettings.w = parseInt(e.target.value);
    document.getElementById('cropWValue').textContent = cropSettings.w;
};

document.getElementById('cropH').oninput = (e) => {
    cropSettings.h = parseInt(e.target.value);
    document.getElementById('cropHValue').textContent = cropSettings.h;
};

document.getElementById('applyCropBtn').onclick = () => {
    if (!originalImage) {
        document.getElementById('imageStatus').innerHTML = '⚠️ Сначала загрузите изображение';
        return;
    }
    
    const w = originalImage.width;
    const h = originalImage.height;
    const sx = (cropSettings.x / 100) * w;
    const sy = (cropSettings.y / 100) * h;
    const sw = (cropSettings.w / 100) * w;
    const sh = (cropSettings.h / 100) * h;
    
    imageCanvas.width = sw;
    imageCanvas.height = sh;
    imgCtx.drawImage(originalImage, sx, sy, sw, sh, 0, 0, sw, sh);
    
    // Сохраняем обрезанное изображение как оригинал для дальнейших операций
    const croppedImg = new Image();
    croppedImg.onload = () => {
        originalImage = croppedImg;
        currentImage = croppedImg;
    };
    croppedImg.src = imageCanvas.toDataURL();
    
    document.getElementById('imageStatus').innerHTML = `✅ Обрезка применена: ${Math.round(sw)}x${Math.round(sh)}`;
};

// Сохранение изображения
document.getElementById('saveImageBtn').onclick = () => {
    if (!originalImage) {
        document.getElementById('imageStatus').innerHTML = '⚠️ Нет изображения для сохранения';
        return;
    }
    
    const link = document.createElement('a');
    link.download = 'edited-image.png';
    link.href = imageCanvas.toDataURL('image/png');
    link.click();
    document.getElementById('imageStatus').innerHTML = '💾 Изображение сохранено на устройство';
};

// Сброс изображения
document.getElementById('resetImageBtn').onclick = () => {
    if (!originalImage) return;
    
    currentFilter = 'normal';
    brightness = 100;
    contrast = 100;
    
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn[data-filter="normal"]').classList.add('active');
    
    document.getElementById('brightnessSlider').style.display = 'none';
    document.getElementById('contrastSlider').style.display = 'none';
    document.getElementById('brightnessValue').value = 100;
    document.getElementById('contrastValue').value = 100;
    
    imageCanvas.width = originalImage.width;
    imageCanvas.height = originalImage.height;
    drawImage();
    document.getElementById('imageStatus').innerHTML = '⟳ Изображение сброшено к оригиналу';
};