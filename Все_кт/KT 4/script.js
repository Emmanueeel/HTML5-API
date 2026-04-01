let locationData = { lat: null, lng: null, mocked: false };
let db = null;
const DB_NAME = 'GeoDB';
const DB_VERSION = 1;
const STORE_NAME = 'locations';

// Экранирование HTML для защиты от XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    initIndexedDB();
    loadLocalStorage();
    setupEvents();
});

function setupEvents() {
    document.getElementById('getLocationBtn').addEventListener('click', getLocation);
    document.getElementById('mockLocationBtn').addEventListener('click', mockLocation);
    document.getElementById('saveToLocalBtn').addEventListener('click', saveLocal);
    document.getElementById('clearLocalBtn').addEventListener('click', clearLocal);
    document.getElementById('saveToIndexedDBBtn').addEventListener('click', saveDB);
    document.getElementById('clearIndexedDBBtn').addEventListener('click', clearDB);
    document.getElementById('commentInput').addEventListener('input', updateButtons);
    document.getElementById('commentInputDB').addEventListener('input', updateButtons);
}

function showMessage(message, isError = false) {
    const statusDiv = document.getElementById('locationStatus');
    statusDiv.textContent = isError ? `❌ ${message}` : `✅ ${message}`;
    statusDiv.style.background = isError ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)';
    statusDiv.style.color = isError ? '#ef4444' : '#10b981';
    setTimeout(() => {
        if (locationData.lat) {
            statusDiv.textContent = '📍 Координаты определены';
            statusDiv.style.background = 'rgba(59, 130, 246, 0.1)';
            statusDiv.style.color = '#60a5fa';
        } else {
            statusDiv.textContent = '⚡ Готово к работе';
            statusDiv.style.background = 'rgba(59, 130, 246, 0.1)';
            statusDiv.style.color = '#60a5fa';
        }
    }, 3000);
}

function getLocation() {
    if (!navigator.geolocation) {
        alert('❌ Геолокация не поддерживается вашим браузером');
        return;
    }
    
    document.getElementById('locationStatus').textContent = '🔄 Определение местоположения...';
    
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            locationData = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                mocked: false
            };
            updateDisplay();
            updateButtons();
            showMessage('Координаты успешно определены!');
        },
        (err) => {
            let errorMessage = '';
            switch(err.code) {
                case err.PERMISSION_DENIED:
                    errorMessage = 'Доступ к геолокации запрещен';
                    break;
                case err.POSITION_UNAVAILABLE:
                    errorMessage = 'Информация о местоположении недоступна';
                    break;
                case err.TIMEOUT:
                    errorMessage = 'Время ожидания истекло';
                    break;
                default:
                    errorMessage = 'Ошибка при определении местоположения';
            }
            
            document.getElementById('locationStatus').textContent = `❌ ${errorMessage}`;
            showMessage(errorMessage, true);
            
            if (confirm(`${errorMessage}\n\nИспользовать тестовые координаты (Москва)?`)) {
                mockLocation();
            }
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

function mockLocation() {
    locationData = { lat: 55.7558, lng: 37.6173, mocked: true };
    updateDisplay();
    updateButtons();
    showMessage('Используются тестовые координаты (Москва)');
}

function updateDisplay() {
    if (locationData.lat) {
        document.getElementById('latitude').textContent = locationData.lat.toFixed(6);
        document.getElementById('longitude').textContent = locationData.lng.toFixed(6);
        const statusText = locationData.mocked ? '📱 Тестовые координаты' : '📍 Реальные координаты';
        document.getElementById('locationStatus').textContent = statusText;
    }
}

function updateButtons() {
    const hasLocation = !!locationData.lat;
    const localComment = document.getElementById('commentInput').value.trim();
    const dbComment = document.getElementById('commentInputDB').value.trim();
    
    document.getElementById('saveToLocalBtn').disabled = !(hasLocation && localComment);
    document.getElementById('saveToIndexedDBBtn').disabled = !(hasLocation && dbComment);
}

function saveLocal() {
    const comment = document.getElementById('commentInput').value.trim();
    if (!comment || !locationData.lat) return;
    
    const data = JSON.parse(localStorage.getItem('geoData') || '[]');
    data.unshift({
        id: Date.now(),
        comment: comment,
        lat: locationData.lat,
        lng: locationData.lng,
        time: new Date().toLocaleString('ru-RU'),
        createdAt: new Date().toISOString(),
        mocked: locationData.mocked
    });
    
    localStorage.setItem('geoData', JSON.stringify(data));
    loadLocalStorage();
    document.getElementById('commentInput').value = '';
    updateButtons();
    showMessage('Запись успешно сохранена в LocalStorage!');
}

function loadLocalStorage() {
    const data = JSON.parse(localStorage.getItem('geoData') || '[]');
    const container = document.getElementById('localStorageData');
    
    if (!data.length) {
        container.innerHTML = '<div class="data-item" style="text-align: center; opacity: 0.6;">📭 Нет сохраненных данных</div>';
        return;
    }
    
    container.innerHTML = data.map(item => `
        <div class="data-item">
            <div class="comment">${escapeHtml(item.comment)}</div>
            <div class="coords">📍 ${item.lat.toFixed(6)}, ${item.lng.toFixed(6)} ${item.mocked ? '(тест)' : ''}</div>
            <div class="time">🕐 ${escapeHtml(item.time)}</div>
        </div>
    `).join('');
}

function clearLocal() {
    if (confirm('🗑️ Вы уверены, что хотите полностью очистить LocalStorage? Это действие нельзя отменить.')) {
        localStorage.removeItem('geoData');
        loadLocalStorage();
        showMessage('LocalStorage полностью очищен');
    }
}

function initIndexedDB() {
    if (!window.indexedDB) {
        console.error('IndexedDB не поддерживается');
        alert('Ваш браузер не поддерживает IndexedDB');
        return;
    }
    
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (event) => {
        console.error('Ошибка IndexedDB:', event.target.error);
        alert('❌ Ошибка при открытии базы данных IndexedDB');
    };
    
    request.onsuccess = (event) => {
        db = event.target.result;
        console.log('IndexedDB успешно открыта');
        loadIndexedDB();
        
        // Обработка закрытия базы данных
        db.onerror = (event) => {
            console.error('Ошибка базы данных:', event.target.error);
        };
    };
    
    request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
            store.createIndex('createdAt', 'createdAt', { unique: false });
            store.createIndex('time', 'time', { unique: false });
            console.log('Объектное хранилище создано');
        }
    };
}

function saveDB() {
    const comment = document.getElementById('commentInputDB').value.trim();
    if (!comment || !locationData.lat || !db) {
        if (!db) alert('❌ База данных не инициализирована');
        return;
    }
    
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const item = {
        comment: comment,
        lat: locationData.lat,
        lng: locationData.lng,
        time: new Date().toLocaleString('ru-RU'),
        createdAt: new Date().toISOString(),
        mocked: locationData.mocked
    };
    
    const request = store.add(item);
    
    request.onsuccess = () => {
        loadIndexedDB();
        document.getElementById('commentInputDB').value = '';
        updateButtons();
        showMessage('Запись успешно сохранена в IndexedDB!');
    };
    
    request.onerror = (event) => {
        console.error('Ошибка сохранения:', event.target.error);
        alert('❌ Ошибка при сохранении в IndexedDB');
    };
    
    transaction.onerror = (event) => {
        console.error('Ошибка транзакции:', event.target.error);
        alert('❌ Ошибка транзакции IndexedDB');
    };
}

function loadIndexedDB() {
    if (!db) {
        console.log('База данных не инициализирована');
        return;
    }
    
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = (event) => {
        const data = event.target.result;
        const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const container = document.getElementById('indexedDBData');
        
        if (!sortedData.length) {
            container.innerHTML = '<div class="data-item" style="text-align: center; opacity: 0.6;">📭 Нет сохраненных данных</div>';
            return;
        }
        
        container.innerHTML = sortedData.map(item => `
            <div class="data-item">
                <div class="comment">${escapeHtml(item.comment)}</div>
                <div class="coords">📍 ${item.lat.toFixed(6)}, ${item.lng.toFixed(6)} ${item.mocked ? '(тест)' : ''}</div>
                <div class="time">🕐 ${escapeHtml(item.time)}</div>
            </div>
        `).join('');
    };
    
    request.onerror = (event) => {
        console.error('Ошибка загрузки данных:', event.target.error);
        alert('❌ Ошибка при загрузке данных из IndexedDB');
    };
}

function clearDB() {
    if (!db) {
        alert('❌ База данных не инициализирована');
        return;
    }
    
    if (!confirm('🗑️ Вы уверены, что хотите полностью очистить IndexedDB? Это действие нельзя отменить.')) {
        return;
    }
    
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    
    request.onsuccess = () => {
        loadIndexedDB();
        showMessage('IndexedDB полностью очищена');
    };
    
    request.onerror = (event) => {
        console.error('Ошибка очистки:', event.target.error);
        alert('❌ Ошибка при очистке IndexedDB');
    };
}