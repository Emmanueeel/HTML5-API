// DOM Elements
const apiDataContainer = document.getElementById('apiDataContainer');
const resourceSelect = document.getElementById('resourceSelect');
const loadDataBtn = document.getElementById('loadDataBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendMessageBtn = document.getElementById('sendMessageBtn');
const wsStatusText = document.getElementById('wsStatusText');
const wsLed = document.getElementById('wsLed');
const wsBadge = document.getElementById('wsBadge');
const wsConnectionStatus = document.getElementById('wsConnectionStatus');
const sseMessages = document.getElementById('sseMessages');
const connectSSEBtn = document.getElementById('connectSSEBtn');
const disconnectSSEBtn = document.getElementById('disconnectSSEBtn');
const sseStatusText = document.getElementById('sseStatusText');
const sseLed = document.getElementById('sseLed');
const sseBadge = document.getElementById('sseBadge');
const sseConnectionStatus = document.getElementById('sseConnectionStatus');
const apiStatus = document.getElementById('apiStatus');
const simulateErrorBtn = document.getElementById('simulateErrorBtn');
const notification = document.getElementById('notification');
const errorLog = document.getElementById('errorLog');
const packetLossSpan = document.getElementById('packetLoss');

// Constants
const FAKE_API_URL = 'https://jsonplaceholder.typicode.com';
const WS_SERVER_URL = 'wss://echo.websocket.org';
const SSE_SERVER_URL = 'https://sse.dev/test';

// State variables
let ws = null;
let eventSource = null;
let sseConnected = false;
let isSimulatingError = false;
let errorCount = 0;
let totalRequests = 0;

// Helper Functions
function showNotification(message, isError = false) {
    notification.textContent = `>_ ${message}`;
    notification.className = 'notification' + (isError ? ' error' : '');
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function addToErrorLog(message) {
    const logEntry = document.createElement('span');
    logEntry.className = 'log-entry';
    logEntry.innerHTML = `[${new Date().toLocaleTimeString()}] ${message}`;
    errorLog.appendChild(logEntry);
    errorLog.scrollTop = errorLog.scrollHeight;
    
    // Limit log entries
    while (errorLog.children.length > 20) {
        errorLog.removeChild(errorLog.firstChild);
    }
}

function updatePacketLoss() {
    if (totalRequests === 0) {
        packetLossSpan.textContent = '0%';
        return;
    }
    const lossRate = ((errorCount / totalRequests) * 100).toFixed(1);
    packetLossSpan.textContent = `${lossRate}%`;
    packetLossSpan.style.color = lossRate > 10 ? '#ff3366' : '#00ff9d';
}

function showError(message, source = 'SYSTEM') {
    addToErrorLog(`[${source}] ERROR: ${message}`);
    showNotification(message, true);
    
    // Update packet loss statistics
    if (source === 'API') {
        totalRequests++;
        errorCount++;
        updatePacketLoss();
    }
}

// ==================== FETCH API & FAKE API ====================
async function fetchDataFromAPI() {
    const resource = resourceSelect.value;
    
    if (isSimulatingError) {
        showError('SIMULATED_API_FAILURE: Fake API is offline', 'API');
        apiDataContainer.innerHTML = `
            <div class="message error">
                <span class="timestamp">[ERROR]</span>
                <span class="content">>_ API_UNAVAILABLE [SIMULATION_MODE]</span>
            </div>
        `;
        apiStatus.textContent = 'SIMULATED';
        apiStatus.style.color = '#ffcc00';
        return;
    }
    
    try {
        loadDataBtn.disabled = true;
        loadDataBtn.innerHTML = '<span class="btn-content">[LOADING...]</span>';
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const response = await fetch(`${FAKE_API_URL}/${resource}?_limit=6`, {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        totalRequests++;
        
        if (!response.ok) {
            throw new Error(`HTTP_${response.status}`);
        }
        
        const data = await response.json();
        displayData(data, resource);
        showNotification(`DATA_LOADED: ${resource.toUpperCase()}`, false);
        apiStatus.textContent = 'ONLINE';
        apiStatus.style.color = '#00ff9d';
        
    } catch (error) {
        errorCount++;
        updatePacketLoss();
        
        let errorMessage = 'FETCH_FAILED';
        if (error.name === 'AbortError') {
            errorMessage = 'REQUEST_TIMEOUT [10s]';
        } else if (error.message.includes('HTTP')) {
            errorMessage = error.message;
        } else {
            errorMessage = 'NETWORK_ERROR';
        }
        
        showError(errorMessage, 'API');
        apiStatus.textContent = 'ERROR';
        apiStatus.style.color = '#ff3366';
        
        apiDataContainer.innerHTML = `
            <div class="message error">
                <span class="timestamp">[ERROR]</span>
                <span class="content">>_ ${errorMessage}</span>
            </div>
        `;
    } finally {
        loadDataBtn.disabled = false;
        loadDataBtn.innerHTML = '<span class="btn-content">>_ LOAD_DATA</span>';
    }
}

function displayData(data, resource) {
    apiDataContainer.innerHTML = '';
    
    if (data.length === 0) {
        apiDataContainer.innerHTML = '<div class="placeholder-text">[NO_DATA_FOUND]</div>';
        return;
    }
    
    data.forEach(item => {
        const element = document.createElement('div');
        element.className = 'message';
        
        if (resource === 'users') {
            element.innerHTML = `
                <span class="timestamp">[USER_${item.id}]</span>
                <span class="content">${item.name} | ${item.email} | ${item.address?.city || 'UNKNOWN'}</span>
            `;
        } else if (resource === 'posts') {
            element.innerHTML = `
                <span class="timestamp">[POST_${item.id}]</span>
                <span class="content">${item.title.substring(0, 40)}... | ${item.body.substring(0, 60)}...</span>
            `;
        } else if (resource === 'comments') {
            element.innerHTML = `
                <span class="timestamp">[COMMENT_${item.id}]</span>
                <span class="content">${item.name.substring(0, 30)} | ${item.email}</span>
            `;
        } else {
            element.innerHTML = `
                <span class="timestamp">[${resource.toUpperCase()}_${item.id}]</span>
                <span class="content">${item.title || item.name || 'UNTITLED'}</span>
            `;
        }
        
        apiDataContainer.appendChild(element);
    });
}

// ==================== WEBSOCKET ====================
function initWebSocket() {
    try {
        ws = new WebSocket(WS_SERVER_URL);
        
        ws.onopen = () => {
            wsStatusText.textContent = '[CONNECTION_ESTABLISHED]';
            wsLed.className = 'status-led green';
            wsBadge.textContent = 'CONNECTED';
            wsBadge.style.borderColor = '#00ff9d';
            wsBadge.style.color = '#00ff9d';
            wsConnectionStatus.textContent = 'ACTIVE';
            wsConnectionStatus.style.color = '#00ff9d';
            messageInput.disabled = false;
            sendMessageBtn.disabled = false;
            messageInput.placeholder = '>_ ENCRYPT_MESSAGE_HERE...';
            addChatMessage('system', 'CONNECTION_ESTABLISHED :: READY_TO_TRANSMIT');
            showNotification('WEBSOCKET_CONNECTED', false);
        };
        
        ws.onmessage = (event) => {
            addChatMessage('server', event.data);
        };
        
        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            wsStatusText.textContent = '[CONNECTION_ERROR]';
            wsLed.className = 'status-led red';
            wsBadge.textContent = 'ERROR';
            wsBadge.style.borderColor = '#ff3366';
            wsBadge.style.color = '#ff3366';
            wsConnectionStatus.textContent = 'ERROR';
            wsConnectionStatus.style.color = '#ff3366';
            addChatMessage('error', 'CONNECTION_ERROR :: CHECK_NETWORK');
            showError('WEBSOCKET_CONNECTION_FAILED', 'WS');
        };
        
        ws.onclose = () => {
            wsStatusText.textContent = '[CONNECTION_LOST]';
            wsLed.className = 'status-led red';
            wsBadge.textContent = 'OFFLINE';
            wsBadge.style.borderColor = '#ff3366';
            wsBadge.style.color = '#ff3366';
            wsConnectionStatus.textContent = 'OFFLINE';
            wsConnectionStatus.style.color = '#ff3366';
            messageInput.disabled = true;
            sendMessageBtn.disabled = true;
            messageInput.placeholder = '>_ CONNECTION_LOST...';
            addChatMessage('error', 'CONNECTION_LOST :: RECONNECTING_IN_5S');
            showError('WEBSOCKET_DISCONNECTED', 'WS');
            
            // Auto-reconnect
            setTimeout(initWebSocket, 5000);
        };
        
    } catch (error) {
        showError(`WEBSOCKET_INIT_FAILED: ${error.message}`, 'WS');
        setTimeout(initWebSocket, 10000);
    }
}

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || !ws || ws.readyState !== WebSocket.OPEN) {
        showError('CONNECTION_NOT_READY', 'WS');
        return;
    }
    
    addChatMessage('user', message);
    ws.send(message);
    messageInput.value = '';
}

function addChatMessage(type, text) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    let sender = 'USER';
    if (type === 'server') sender = 'SERVER';
    if (type === 'system') sender = 'SYSTEM';
    if (type === 'error') sender = 'ERROR';
    
    messageElement.innerHTML = `
        <span class="timestamp">[${timestamp}] [${sender}]</span>
        <span class="content">>_ ${text}</span>
    `;
    
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ==================== SERVER-SENT EVENTS (REAL SSE) ====================
function connectSSE() {
    if (eventSource) {
        showNotification('SSE_ALREADY_CONNECTED', false);
        return;
    }
    
    try {
        sseStatusText.textContent = '[CONNECTING_TO_STREAM...]';
        sseLed.className = 'status-led yellow';
        sseBadge.textContent = 'CONNECTING';
        sseConnectionStatus.textContent = 'CONNECTING';
        sseConnectionStatus.style.color = '#ffcc00';
        
        eventSource = new EventSource(SSE_SERVER_URL);
        
        eventSource.onopen = () => {
            sseConnected = true;
            sseStatusText.textContent = '[STREAM_ACTIVE]';
            sseLed.className = 'status-led green';
            sseBadge.textContent = 'STREAMING';
            sseBadge.style.borderColor = '#00ff9d';
            sseBadge.style.color = '#00ff9d';
            sseConnectionStatus.textContent = 'ACTIVE';
            sseConnectionStatus.style.color = '#00ff9d';
            connectSSEBtn.disabled = true;
            disconnectSSEBtn.disabled = false;
            addSSEMessage('system', 'STREAM_CONNECTED :: RECEIVING_REAL_TIME_DATA');
            showNotification('SSE_STREAM_ACTIVE', false);
        };
        
        eventSource.onmessage = (event) => {
            const data = event.data;
            addSSEMessage('server', `NEW_EVENT: ${data}`);
        };
        
        eventSource.onerror = (error) => {
            console.error('SSE error:', error);
            sseStatusText.textContent = '[STREAM_ERROR]';
            sseLed.className = 'status-led red';
            sseBadge.textContent = 'ERROR';
            sseBadge.style.borderColor = '#ff3366';
            sseBadge.style.color = '#ff3366';
            sseConnectionStatus.textContent = 'ERROR';
            sseConnectionStatus.style.color = '#ff3366';
            addSSEMessage('error', 'STREAM_ERROR :: CONNECTION_LOST');
            showError('SSE_STREAM_FAILED', 'SSE');
            
            // Close and cleanup on error
            if (eventSource) {
                eventSource.close();
                eventSource = null;
                sseConnected = false;
            }
            
            connectSSEBtn.disabled = false;
            disconnectSSEBtn.disabled = true;
        };
        
    } catch (error) {
        showError(`SSE_INIT_FAILED: ${error.message}`, 'SSE');
        sseStatusText.textContent = '[INIT_FAILED]';
        sseLed.className = 'status-led red';
        connectSSEBtn.disabled = false;
    }
}

function disconnectSSE() {
    if (eventSource) {
        eventSource.close();
        eventSource = null;
        sseConnected = false;
        sseStatusText.textContent = '[STREAM_OFFLINE]';
        sseLed.className = 'status-led red';
        sseBadge.textContent = 'OFFLINE';
        sseBadge.style.borderColor = '#ff3366';
        sseBadge.style.color = '#ff3366';
        sseConnectionStatus.textContent = 'OFFLINE';
        sseConnectionStatus.style.color = '#ff3366';
        connectSSEBtn.disabled = false;
        disconnectSSEBtn.disabled = true;
        addSSEMessage('system', 'STREAM_DISCONNECTED');
        showNotification('SSE_STREAM_TERMINATED', true);
    }
}

function addSSEMessage(type, text) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    let sender = 'SSE';
    if (type === 'server') sender = 'STREAM';
    if (type === 'system') sender = 'SYSTEM';
    if (type === 'error') sender = 'ERROR';
    
    messageElement.innerHTML = `
        <span class="timestamp">[${timestamp}] [${sender}]</span>
        <span class="content">>_ ${text}</span>
    `;
    
    sseMessages.appendChild(messageElement);
    sseMessages.scrollTop = sseMessages.scrollHeight;
}

// ==================== ERROR SIMULATION ====================
function toggleErrorSimulation() {
    isSimulatingError = !isSimulatingError;
    
    if (isSimulatingError) {
        simulateErrorBtn.innerHTML = '<span class="btn-content">🔧 RESTORE_API_CONNECTION</span>';
        apiStatus.textContent = 'SIMULATED';
        apiStatus.style.color = '#ffcc00';
        apiDataContainer.innerHTML = `
            <div class="message error">
                <span class="timestamp">[SIMULATION]</span>
                <span class="content">>_ API_FAILURE_SIMULATED :: SERVICE_UNAVAILABLE</span>
            </div>
        `;
        showNotification('API_FAILURE_SIMULATION_ACTIVE', true);
        addToErrorLog('[SIMULATION] API failure mode activated');
    } else {
        simulateErrorBtn.innerHTML = '<span class="btn-content">⚠ SIMULATE_API_FAILURE</span>';
        apiStatus.textContent = 'ONLINE';
        apiStatus.style.color = '#00ff9d';
        apiDataContainer.innerHTML = '<div class="placeholder-text">[AWAITING_DATA_INPUT]</div>';
        showNotification('API_SERVICE_RESTORED', false);
        addToErrorLog('[SIMULATION] API failure mode deactivated');
    }
}

// ==================== EVENT LISTENERS ====================
loadDataBtn.addEventListener('click', fetchDataFromAPI);
clearDataBtn.addEventListener('click', () => {
    apiDataContainer.innerHTML = '<div class="placeholder-text">[AWAITING_DATA_INPUT]</div>';
    showNotification('DATA_BUFFER_CLEARED', false);
});

sendMessageBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

connectSSEBtn.addEventListener('click', connectSSE);
disconnectSSEBtn.addEventListener('click', disconnectSSE);
simulateErrorBtn.addEventListener('click', toggleErrorSimulation);

// ==================== INITIALIZATION ====================
function init() {
    addToErrorLog('[SYSTEM] NEONPUNK_API_DASHBOARD v2.0 initialized');
    addToErrorLog('[SYSTEM] Fetch API: ONLINE');
    addToErrorLog('[SYSTEM] WebSocket: INITIALIZING');
    addToErrorLog('[SYSTEM] SSE: READY');
    
    initWebSocket();
    // SSE is not auto-connected - user must click connect button
}

// Start the application
init();