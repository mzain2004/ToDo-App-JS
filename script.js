document.addEventListener('DOMContentLoaded', () => {
  const taskInput = document.getElementById('task-input');
  const taskForm = document.getElementById('task-form');
  const taskList = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const totalTasksEl = document.getElementById('total-tasks');
  const completedTasksEl = document.getElementById('completed-tasks');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const clearAllBtn = document.getElementById('clear-all-btn');

  const loadTasks = () => {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => addTaskToDOM(task.text, task.completed, task.id));
    updateStats();
    updateEmptyState();
  };

  const saveTasks = () => {
    const tasks = [];
    taskList.querySelectorAll('li').forEach(li => {
      tasks.push({
        id: li.dataset.id,
        text: li.querySelector('.task-text').textContent,
        completed: li.classList.contains('completed')
      });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
  };

  const updateEmptyState = () => {
    const hasTasks = taskList.children.length > 0;
    emptyState.style.display = hasTasks ? 'none' : 'block';
  };

  const updateStats = () => {
    const totalTasks = taskList.children.length;
    const completedTasks = taskList.querySelectorAll('li.completed').length;

    totalTasksEl.textContent = `${totalTasks} task${totalTasks !== 1 ? 's' : ''}`;
    completedTasksEl.textContent = `${completedTasks} completed`;

    // Show/hide action buttons based on tasks
    const hasTasks = totalTasks > 0;
    const hasCompletedTasks = completedTasks > 0;

    clearCompletedBtn.style.display = hasCompletedTasks ? 'inline-block' : 'none';
    clearAllBtn.style.display = hasTasks ? 'inline-block' : 'none';
  };

  const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const addTaskToDOM = (text, completed = false, id = null) => {
    const taskId = id || generateId();
    const li = document.createElement('li');
    li.dataset.id = taskId;
    li.setAttribute('role', 'listitem');

    if (completed) li.classList.add('completed');

    li.innerHTML = `
      <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''} aria-label="Mark task as complete">
      <span class="task-text" contenteditable="false">${text}</span>
      <div class="task-actions">
        <button class="edit-btn" aria-label="Edit task">✏️</button>
        <button class="delete-btn" aria-label="Delete task">🗑️</button>
      </div>
    `;

    // Checkbox event
    li.querySelector('.checkbox').addEventListener('change', () => {
      li.classList.toggle('completed');
      saveTasks();
    });

    // Edit functionality
    const editBtn = li.querySelector('.edit-btn');
    const taskText = li.querySelector('.task-text');

    editBtn.addEventListener('click', () => {
      const isEditing = taskText.contentEditable === 'true';
      if (isEditing) {
        taskText.contentEditable = 'false';
        editBtn.textContent = '✏️';
        editBtn.setAttribute('aria-label', 'Edit task');
        saveTasks();
      } else {
        taskText.contentEditable = 'true';
        taskText.focus();
        editBtn.textContent = '💾';
        editBtn.setAttribute('aria-label', 'Save task');
        // Select all text
        const range = document.createRange();
        range.selectNodeContents(taskText);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });

    // Save on Enter key
    taskText.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        taskText.contentEditable = 'false';
        editBtn.textContent = '✏️';
        editBtn.setAttribute('aria-label', 'Edit task');
        saveTasks();
      }
      if (e.key === 'Escape') {
        taskText.contentEditable = 'false';
        editBtn.textContent = '✏️';
        editBtn.setAttribute('aria-label', 'Edit task');
        // Reset text if editing was cancelled
        taskText.textContent = text;
      }
    });

    // Delete event
    li.querySelector('.delete-btn').addEventListener('click', () => {
      li.style.animation = 'slideOut 0.3s ease-out forwards';
      setTimeout(() => {
        li.remove();
        saveTasks();
        updateEmptyState();
      }, 300);
    });

    taskList.appendChild(li);
    updateEmptyState();
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text === '') return;

    addTaskToDOM(text);
    saveTasks();
    taskInput.value = '';

    // Focus back to input for better UX
    taskInput.focus();
  };

  const clearCompletedTasks = () => {
    const completedTasks = taskList.querySelectorAll('li.completed');
    completedTasks.forEach(task => {
      task.style.animation = 'slideOut 0.3s ease-out forwards';
      setTimeout(() => {
        task.remove();
        saveTasks();
        updateEmptyState();
      }, 300);
    });
  };

  const clearAllTasks = () => {
    if (confirm('Are you sure you want to delete all tasks?')) {
      const allTasks = taskList.querySelectorAll('li');
      allTasks.forEach(task => {
        task.style.animation = 'slideOut 0.3s ease-out forwards';
      });
      setTimeout(() => {
        taskList.innerHTML = '';
        saveTasks();
        updateEmptyState();
      }, 300);
    }
  };

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '/') {
      e.preventDefault();
      taskInput.focus();
    }
  });

  // Event listeners
  taskForm.addEventListener('submit', handleAddTask);
  clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  clearAllBtn.addEventListener('click', clearAllTasks);
  loadTasks();
});
