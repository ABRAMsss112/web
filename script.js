// Отримання посилань на елементи DOM
const newTaskInput = document.getElementById('new-task-input');
const taskList = document.getElementById('task-list');
const sortSelect = document.getElementById('sort-select');

// Масив для зберігання завдань. Завантажується з LocalStorage (Завдання 7)
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // Початковий фільтр

// Функція для збереження завдань у LocalStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Форматування дати у виді 12.12.22, 16:09 (Завдання 2)
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

// Функція для рендерингу (відображення) списку завдань
function renderTasks() {
    taskList.innerHTML = ''; // Очищення списку перед рендерингом

    // Фільтрація завдань відповідно до обраного сортування (Завдання 8)
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true; // 'all'
    });

    filteredTasks.forEach((task, index) => {
        const listItem = document.createElement('li');
        // Додавання класу 'completed' якщо завдання виконано (Завдання 4)
        if (task.completed) {
            listItem.classList.add('completed');
        }

        // Внутрішня структура елемента списку
        listItem.innerHTML = `
            ${!task.completed ? `<input type="checkbox" data-index="${index}">` : ''} <span class="task-text">${task.text}</span> <span class="task-date">${formatDate(task.timestamp)}</span> <button class="delete-btn" data-index="${index}">x</button> `;

        // Обробники подій
        addEventListeners(listItem, index);

        taskList.appendChild(listItem);
    });
}

// Додавання нового завдання (Завдання 1)
newTaskInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const text = newTaskInput.value.trim();
        if (text) {
            const newTask = {
                text: text,
                completed: false,
                timestamp: Date.now() // Збереження часу додавання (Завдання 2)
            };
            tasks.unshift(newTask); // Додаємо на початок
            saveTasks();
            renderTasks();
            newTaskInput.value = ''; // Очищення поля
        }
    }
});

// Обробка подій Checkbox, Видалення, Редагування
function addEventListeners(listItem, originalIndex) {
    const taskText = listItem.querySelector('.task-text');
    const deleteBtn = listItem.querySelector('.delete-btn');
    const checkbox = listItem.querySelector('input[type="checkbox"]');

    // Обробник Checkbox (Завдання 4)
    if (checkbox) {
        checkbox.addEventListener('change', function() {
            // Знаходимо реальний індекс завдання у масиві tasks
            const taskIndex = tasks.findIndex(t => t.text === taskText.textContent && !t.completed); 
            if (taskIndex !== -1) {
                tasks[taskIndex].completed = true;
                saveTasks();
                renderTasks(); // Перерендеринг для застосування стилів completed
            }
        });
    }

    // Обробник Видалення (Завдання 5)
    deleteBtn.addEventListener('click', function() {
         // Знаходимо реальний індекс завдання у масиві tasks
        const taskIndex = tasks.findIndex(t => {
            const dateStr = formatDate(t.timestamp);
            const listItemDate = listItem.querySelector('.task-date').textContent;
            return t.text === taskText.textContent && dateStr === listItemDate;
        });

        if (taskIndex !== -1) {
             tasks.splice(taskIndex, 1);
            saveTasks();
            renderTasks();
        }
    });

    // Обробник Редагування (Подвійний клік) (Завдання 6)
    taskText.addEventListener('dblclick', function() {
        if (listItem.classList.contains('completed')) return; // Не редагувати виконані

        const currentText = taskText.textContent;
        const indexToEdit = tasks.findIndex(t => t.text === currentText && !t.completed);
        if (indexToEdit === -1) return;

        // Створення елемента <input>
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.classList.add('edit-input');
        editInput.value = currentText;

        // Заміна елемента <span> на <input>
        listItem.replaceChild(editInput, taskText);
        editInput.focus();

        // Обробка завершення редагування (Enter або втрата фокусу)
        const finishEditing = () => {
            const newText = editInput.value.trim();
            if (newText && newText !== currentText) {
                // Оновлення тексту завдання в масиві
                tasks[indexToEdit].text = newText;
                saveTasks();
            }
            // Повернення <span> замість <input>
            listItem.replaceChild(taskText, editInput);
            taskText.textContent = newText || currentText; // Оновлення відображення
            renderTasks(); // Перерендеринг, щоб забезпечити коректне відображення
        };

        editInput.addEventListener('blur', finishEditing); // Втрата фокусу
        editInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                finishEditing();
            }
        });
    });
}

// Обробник для сортування (Завдання 8)
sortSelect.addEventListener('change', function() {
    currentFilter = this.value;
    renderTasks();
});


// Початковий рендеринг при завантаженні сторінки (Завдання 7)
renderTasks();