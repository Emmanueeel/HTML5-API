document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    updateTaskCounts();
});

document.getElementById('addTaskBtn').addEventListener('click', addTask);
document.getElementById('taskInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

function dragStart(event) {
    const taskCard = event.target.closest('.task-card');
    if (taskCard) {
        event.dataTransfer.setData('text/plain', taskCard.id);
        event.dataTransfer.effectAllowed = 'move';
        taskCard.classList.add('dragging');
    }
}

function dragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
}

function dragEnter(event) {
    const columnContent = event.target.closest('.column-content');
    if (columnContent && !columnContent.classList.contains('highlight')) {
        columnContent.classList.add('highlight');
    }
}

function dragLeave(event) {
    const columnContent = event.target.closest('.column-content');
    if (columnContent) {
        columnContent.classList.remove('highlight');
    }
}

function drop(event) {
    event.preventDefault();
    
    const columnContent = event.target.closest('.column-content');
    if (!columnContent) return;
    
    columnContent.classList.remove('highlight');
    
    const taskId = event.dataTransfer.getData('text/plain');
    const draggedElement = document.getElementById(taskId);
    const draggingClass = document.querySelector('.task-card.dragging');
    if (draggingClass) draggingClass.classList.remove('dragging');
    
    if (draggedElement && columnContent !== draggedElement.parentElement) {
        columnContent.appendChild(draggedElement);
        saveTasks();
        updateTaskCounts();
        showNotification('Задача перемещена', 'move');
    }
}

function createTaskCard(id, text, time = null) {
    const taskCard = document.createElement('div');
    taskCard.className = 'task-card';
    taskCard.id = id;
    taskCard.draggable = true;
    taskCard.ondragstart = dragStart;
    
    const now = new Date();
    const timeString = time || now.toLocaleString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit'
    });
    
    taskCard.innerHTML = `
        <button class="delete-task" onclick="deleteTask('${id}')">✕</button>
        <p>${escapeHtml(text)}</p>
        <small>📅 ${timeString}</small>
    `;
    
    return taskCard;
}

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        showNotification('Введите текст задачи', 'error');
        return;
    }
    
    const taskId = 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    const taskCard = createTaskCard(taskId, taskText);
    
    document.getElementById('todo-content').appendChild(taskCard);
    saveTasks();
    updateTaskCounts();
    
    taskInput.value = '';
    showNotification('Задача добавлена', 'success');
    taskInput.focus();
}

function deleteTask(taskId) {
    if (confirm('Удалить задачу?')) {
        const task = document.getElementById(taskId);
        if (task) {
            task.remove();
            saveTasks();
            updateTaskCounts();
            showNotification('Задача удалена', 'delete');
        }
    }
}

function saveTasks() {
    const columns = ['todo', 'inprogress', 'done'];
    const tasksData = {};
    
    columns.forEach(columnId => {
        const columnContent = document.getElementById(`${columnId}-content`);
        const tasks = columnContent.querySelectorAll('.task-card');
        
        tasksData[columnId] = Array.from(tasks).map(task => ({
            id: task.id,
            text: task.querySelector('p').textContent,
            time: task.querySelector('small').textContent.replace('📅 ', '')
        }));
    });
    
    localStorage.setItem('kanban_tasks', JSON.stringify(tasksData));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('kanban_tasks');
    
    if (savedTasks) {
        const tasksData = JSON.parse(savedTasks);
        const columns = ['todo', 'inprogress', 'done'];
        
        columns.forEach(columnId => {
            const columnContent = document.getElementById(`${columnId}-content`);
            columnContent.innerHTML = '';
            
            if (tasksData[columnId]) {
                tasksData[columnId].forEach(task => {
                    const taskCard = createTaskCard(task.id, task.text, task.time);
                    columnContent.appendChild(taskCard);
                });
            }
        });
    } else {
        addDemoTasks();
    }
    
    updateTaskCounts();
}

function addDemoTasks() {
    const demoTask = createTaskCard('demo_1', 'Изучить основы Drag and Drop API', 'сегодня 10:00');
    document.getElementById('todo-content').appendChild(demoTask);
    
    const demoTask2 = createTaskCard('demo_2', 'Создать канбан-доску', 'сегодня 14:30');
    document.getElementById('todo-content').appendChild(demoTask2);
    
    const demoTask3 = createTaskCard('demo_3', 'Добавить сохранение в localStorage', 'вчера');
    document.getElementById('inprogress-content').appendChild(demoTask3);
    
    saveTasks();
}

function updateTaskCounts() {
    const columns = [
        { id: 'todo', countId: 'todo-count' },
        { id: 'inprogress', countId: 'inprogress-count' },
        { id: 'done', countId: 'done-count' }
    ];
    
    columns.forEach(column => {
        const content = document.getElementById(`${column.id}-content`);
        const count = content.querySelectorAll('.task-card').length;
        const countElement = document.getElementById(column.countId);
        if (countElement) {
            countElement.textContent = count;
            countElement.style.transform = 'scale(1.2)';
            setTimeout(() => {
                countElement.style.transform = 'scale(1)';
            }, 200);
        }
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    
    const icons = {
        success: '✓',
        error: '✗',
        delete: '🗑',
        move: '⇄',
        info: '✦'
    };
    
    const icon = icons[type] || '✦';
    
    notification.innerHTML = `
        <span style="margin-right: 10px;">${icon}</span>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: rgba(74, 55, 39, 0.95);
        backdrop-filter: blur(10px);
        color: #f0e5d8;
        padding: 12px 24px;
        border-radius: 40px;
        font-family: 'Inter', sans-serif;
        font-size: 0.85rem;
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        border-left: 3px solid #b87333;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

const observer = new MutationObserver(() => {
    updateTaskCounts();
    saveTasks();
});

document.querySelectorAll('.column-content').forEach(column => {
    observer.observe(column, { childList: true, subtree: true });
});