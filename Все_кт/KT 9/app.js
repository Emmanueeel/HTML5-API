const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const fileStatus = document.getElementById('fileStatus');
fileInput.addEventListener('change', handleFileSelect);
function handleFileSelect(event) {
    const files = event.target.files;
    if (files.length === 0) return;
    filePreview.innerHTML = '';
    Array.from(files).forEach(file =>{
        if (!file.type.startsWith('image/')) {
            showStatus(fileStatus, `Файл "${file.name}" не является изображением`, 'error');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e){
            createImagePreview(e.target.result, file.name, file.size);
        };
        reader.onerror = function(){
            showStatus(fileStatus, `Ошибка чтения файла "${file.name}"`, 'error');
        };
        reader.readAsDataURL(file);
    });
    showStatus(fileStatus, `Загружено ${files.length} файлов успешно`, 'success');
}
function createImagePreview(dataUrl, fileName, fileSize){
    const previewItem = document.createElement('div');
    previewItem.className = 'preview-item';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = fileName;
    img.className = 'preview-image';
    const info = document.createElement('div');
    info.className = 'preview-info';
    const name = document.createElement('p');
    name.textContent = fileName;
    const size = document.createElement('p');
    size.textContent = formatFileSize(fileSize);
    info.appendChild(name);
    info.appendChild(size);
    previewItem.appendChild(img);
    previewItem.appendChild(info);
    filePreview.appendChild(previewItem);
}
const dropZone = document.getElementById('dropZone');
const dropPreview = document.getElementById('dropPreview');
const dropStatus = document.getElementById('dropStatus');
dropZone.addEventListener('dragover', handleDragOver);
dropZone.addEventListener('dragleave', handleDragLeave);
dropZone.addEventListener('drop', handleDrop);
function handleDragOver(e){
    e.preventDefault();
    dropZone.classList.add('drag-over');
}
function handleDragLeave(e){
    e.preventDefault();
    dropZone.classList.remove('drag-over');
}
function handleDrop(e){
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;   
    if (files.length === 0){
        showStatus(dropStatus, 'Нет файлов для загрузки', 'warning');
        return;
    }
    dropPreview.innerHTML = '';
    Array.from(files).forEach(file =>{
        if (!file.type.startsWith('image/')){
            showStatus(dropStatus, `Файл "${file.name}" не является изображением`, 'error');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e){
            createDropPreview(e.target.result, file.name, file.size);
        };
        reader.onerror = function(){
            showStatus(dropStatus, `Ошибка чтения файла "${file.name}"`, 'error');
        };
        reader.readAsDataURL(file);
    });
    showStatus(dropStatus, `Перетащено ${files.length} файлов успешно`, 'success');
}
function createDropPreview(dataUrl, fileName, fileSize){
    const previewItem = document.createElement('div');
    previewItem.className = 'preview-item';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = fileName;
    img.className = 'preview-image';
    const info = document.createElement('div');
    info.className = 'preview-info';
    const name = document.createElement('p');
    name.textContent = fileName;
    const size = document.createElement('p');
    size.textContent = formatFileSize(fileSize);
    info.appendChild(name);
    info.appendChild(size);
    previewItem.appendChild(img);
    previewItem.appendChild(info);
    dropPreview.appendChild(previewItem);
}
const getLocationBtn = document.getElementById('getLocationBtn');
const locationInfo = document.getElementById('locationInfo');
const locationStatus = document.getElementById('locationStatus');
getLocationBtn.addEventListener('click', getLocation);
function getLocation(){
    if (!navigator.geolocation){
        showStatus(locationStatus, 'Geolocation не поддерживается вашим браузером', 'error');
        return;
    }
    showStatus(locationStatus, 'Запрашиваем местоположение...', 'warning');
    navigator.geolocation.getCurrentPosition(
        successCallback,
        errorCallback,
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
}
function successCallback(position){
    const { latitude, longitude, accuracy } = position.coords;
    locationInfo.innerHTML = `
        <h3>Ваше местоположение:</h3>
        <p><strong>Широта:</strong> ${latitude.toFixed(6)}°</p>
        <p><strong>Долгота:</strong> ${longitude.toFixed(6)}°</p>
        <p><strong>Точность:</strong> ${accuracy.toFixed(2)} метров</p>
        <p><strong>Время:</strong> ${new Date(position.timestamp).toLocaleString()}</p>
    `;
    showStatus(locationStatus, 'Местоположение успешно получено!', 'success');
}
function errorCallback(error){
    let message = 'Не удалось получить местоположение: ';
    switch(error.code) {
        case error.PERMISSION_DENIED:
            message += 'Пользователь отклонил запрос на геолокацию';
            break;
        case error.POSITION_UNAVAILABLE:
            message += 'Информация о местоположении недоступна';
            break;
        case error.TIMEOUT:
            message += 'Превышено время ожидания запроса';
            break;
        default:
            message += error.message;
    }
    showStatus(locationStatus, message, 'error');
}
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const startCameraBtn = document.getElementById('startCameraBtn');
const takePhotoBtn = document.getElementById('takePhotoBtn');
const downloadPhotoBtn = document.getElementById('downloadPhotoBtn');
const photoPreview = document.getElementById('photoPreview');
const cameraStatus = document.getElementById('cameraStatus');
let stream = null;
startCameraBtn.addEventListener('click', startCamera);
takePhotoBtn.addEventListener('click', takePhoto);
downloadPhotoBtn.addEventListener('click', downloadPhoto);
async function startCamera(){
    try{
        showStatus(cameraStatus, 'Запрашиваем доступ к камере...', 'warning');
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: true,
            audio: false 
        });
        video.srcObject = stream;
        video.classList.remove('hidden');
        startCameraBtn.classList.add('hidden');
        takePhotoBtn.classList.remove('hidden');
        showStatus(cameraStatus, 'Камера успешно запущена', 'success');
    } catch (error) {
        let message = 'Ошибка доступа к камере: ';
        
        if (error.name === 'NotAllowedError') {
            message += 'Доступ к камере запрещен. Проверьте настройки браузера.';
        } else if (error.name === 'NotFoundError') {
            message += 'Камера не найдена.';
        } else {
            message += error.message;
        }
        showStatus(cameraStatus, message, 'error');
        console.error('Camera error:', error);
    }
}
function takePhoto(){
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.classList.remove('hidden');
    takePhotoBtn.classList.add('hidden');
    downloadPhotoBtn.classList.remove('hidden');
    showStatus(cameraStatus, 'Фотография сделана успешно', 'success');
}
function downloadPhoto(){
    const link = document.createElement('a');
    link.download = `photo-${new Date().toISOString().replace(/:/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showStatus(cameraStatus, 'Фотография скачана', 'success');
}
function showStatus(element, message, type){
    element.textContent = message;
    element.className = 'status-message';
    switch(type){
        case 'success':
            element.classList.add('status-success');
            break;
        case 'error':
            element.classList.add('status-error');
            break;
        case 'warning':
            element.classList.add('status-warning');
            break;
    }
    if (type === 'success'){
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}
function formatFileSize(bytes){
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
window.addEventListener('beforeunload', () =>{
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});
console.log('Приложение управления устройствами загружено');
console.log('Доступные функции:');
console.log('- FileReader API: загрузка файлов');
console.log('- Drag & Drop API: перетаскивание файлов');
console.log('- Geolocation API: определение местоположения');
console.log('- Media Devices API: работа с камерой');