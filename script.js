document.addEventListener('DOMContentLoaded', () => {
  const taskInput = document.getElementById('task-input');
  const taskForm = document.getElementById('task-form');
  const taskList = document.getElementById('task-list');

  const loadTasks = () => {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => addTaskToDOM(task.text, task.completed));
  };
  const saveTasks = () => {
    const tasks = [];
    taskList.querySelectorAll('li').forEach(li => {
      tasks.push({
        text: li.querySelector('span').textContent,
        completed: li.classList.contains('completed')
      });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
  };
  const addTaskToDOM = (text, completed = false) => {
    const li = document.createElement('li');
    if (completed) li.classList.add('completed');
    li.innerHTML = `
      <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''}>
      <span class="task-text">${text}</span>
      <button class="delete-btn">X</button>
    `;
    li.querySelector('.checkbox').addEventListener('change', () => {
      li.classList.toggle('completed');
      saveTasks();
    });
    li.querySelector('.delete-btn').addEventListener('click', () => {
      li.remove();
      saveTasks();
    });
    taskList.appendChild(li);
  };
  const handleAddTask = (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text === '') return;
    addTaskToDOM(text);
    saveTasks();
    taskInput.value = '';
  };
  taskForm.addEventListener('submit', handleAddTask);
  loadTasks();
});
