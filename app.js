const STORAGE_KEY = 'tasks';
const UNDO_TIME = 7000;
const EMPTY = {
  all: 'Nothing on the list. Write your first task above.',
  open: 'Everything is done.',
  done: 'Nothing is done yet. Tick a task and it shows up here.',
};

const $ = (id) => document.getElementById(id);
const form = $('task-form');
const input = $('task-input');
const list = $('task-list');

const tasks = new TaskList(readSaved());
let filter = 'all';
let editingId = null;
let undoTimer;

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Damaged data in storage: start with an empty list rather than a broken page
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.items));
  } catch {
    say('Your browser is not letting this page save. Tasks will be lost when you close it.');
  }
}

function update() {
  save();
  render();
}

function make(tag, className, props = {}) {
  return Object.assign(document.createElement(tag), { className }, props);
}

function render() {
  const { items, doneCount } = tasks;
  const shown = tasks.view(filter);
  list.replaceChildren(...shown.map(renderTask));
  $('empty').textContent = shown.length ? '' : items.length ? EMPTY[filter] : EMPTY.all;
  $('count').textContent = items.length ? `${doneCount} of ${items.length} done` : '';
  $('filters').hidden = !items.length;
  $('clear-done').hidden = !doneCount;
  $('clear-all').hidden = !items.length;
  document.title = items.length > doneCount ? `(${items.length - doneCount}) To do` : 'To do';
}

// Task text is always set as text, never as HTML, so a task can't inject markup
function renderTask(task) {
  const row = make('li', task.completed ? 'task done' : 'task');
  row.dataset.id = task.id;
  if (task.id === editingId) {
    row.append(renderEditor(task));
    return row;
  }

  const label = make('label', 'tick');
  const box = make('input', '', { type: 'checkbox', checked: task.completed });
  // The inner span stays inline, so the line runs through every row of a long task
  const text = make('span', '');
  text.append(make('span', 'text', { textContent: task.text }));
  box.addEventListener('change', () => {
    tasks.toggle(task.id);
    save();
    row.classList.toggle('done', box.checked);
    // Let the line be drawn through the task before the list is drawn again
    setTimeout(() => {
      render();
      if (document.activeElement === document.body) {
        list.querySelector(`[data-id="${task.id}"] input`)?.focus();
      }
    }, 380);
  });
  label.append(box, text);

  const edit = make('button', '', { type: 'button', textContent: 'Edit' });
  edit.setAttribute('aria-label', `Edit ${task.text}`);
  edit.addEventListener('click', () => {
    editingId = task.id;
    render();
    list.querySelector('.editor input').select();
  });

  const remove = make('button', '', { type: 'button', textContent: 'Delete' });
  remove.setAttribute('aria-label', `Delete ${task.text}`);
  remove.addEventListener('click', () => removeTasks((other) => other.id === task.id));

  const actions = make('div', 'actions');
  actions.append(edit, remove);
  row.append(label, actions);
  return row;
}

function renderEditor(task) {
  const editor = make('form', 'editor');
  const field = make('input', '', { type: 'text', value: task.text, maxLength: input.maxLength });
  field.setAttribute('aria-label', 'Task');
  const close = (keep) => {
    if (editingId !== task.id) return;
    editingId = null;
    if (keep) tasks.rename(task.id, field.value);
    update();
    list.querySelector(`[data-id="${task.id}"] button`)?.focus();
  };
  editor.addEventListener('submit', (event) => {
    event.preventDefault();
    close(true);
  });
  field.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close(false);
  });
  editor.append(
    field,
    make('button', '', { type: 'submit', textContent: 'Save' }),
    make('button', '', { type: 'button', textContent: 'Cancel', onclick: () => close(false) })
  );
  return editor;
}

function say(message, canUndo = false) {
  clearTimeout(undoTimer);
  $('notice-text').textContent = message;
  $('undo').hidden = !canUndo;
  $('notice').classList.add('shown');
  undoTimer = setTimeout(hideNotice, UNDO_TIME);
}

function hideNotice() {
  $('notice').classList.remove('shown');
  $('undo').hidden = true;
}

function removeTasks(matches) {
  const removed = tasks.remove(matches);
  if (!removed) return;
  update();
  say(removed === 1 ? 'Task deleted.' : `${removed} tasks deleted.`, true);
  input.focus({ preventScroll: true });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!tasks.add(input.value)) return;
  input.value = '';
  // A new task is not done, so show a list that includes it
  if (filter === 'done') setFilter('all');
  hideNotice();
  update();
  list.lastElementChild?.scrollIntoView({ block: 'nearest' });
});

function setFilter(value) {
  filter = value;
  document.querySelector(`[name="filter"][value="${value}"]`).checked = true;
}

$('filters').addEventListener('change', (event) => {
  setFilter(event.target.value);
  render();
});
$('clear-done').addEventListener('click', () => removeTasks((task) => task.completed));
$('clear-all').addEventListener('click', () => removeTasks(() => true));
$('undo').addEventListener('click', () => {
  tasks.undo();
  hideNotice();
  update();
});

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.key === '/') {
    event.preventDefault();
    input.focus();
  }
});

// Another tab changed the list
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY || editingId) return;
  tasks.items = new TaskList(readSaved()).items;
  tasks.beforeRemoval = null;
  hideNotice();
  render();
});

render();
