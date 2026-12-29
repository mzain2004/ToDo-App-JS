// The task list and its rules. No page code here, so it can be tested alone.
(function (root) {
  const newId = () => `${Date.now()}${Math.random().toString(36).slice(2, 11)}`;

  class TaskList {
    constructor(saved = []) {
      this.items = (Array.isArray(saved) ? saved : [])
        .filter((task) => typeof task?.text === 'string' && task.text.trim())
        .map((task) => ({
          id: String(task.id ?? newId()),
          text: task.text,
          completed: Boolean(task.completed),
        }));
      this.beforeRemoval = null;
    }

    add(text) {
      const clean = text.trim();
      if (!clean) return null;
      const task = { id: newId(), text: clean, completed: false };
      this.items.push(task);
      this.beforeRemoval = null;
      return task;
    }

    toggle(id) {
      this.change(id, (task) => ({ ...task, completed: !task.completed }));
    }

    // An empty edit keeps the old text
    rename(id, text) {
      this.change(id, (task) => ({ ...task, text: text.trim() || task.text }));
    }

    change(id, update) {
      this.items = this.items.map((task) => (task.id === id ? update(task) : task));
      this.beforeRemoval = null;
    }

    // Returns how many tasks were removed. undo() brings them back in their old places.
    remove(matches) {
      const kept = this.items.filter((task) => !matches(task));
      const removed = this.items.length - kept.length;
      if (removed) {
        this.beforeRemoval = this.items;
        this.items = kept;
      }
      return removed;
    }

    undo() {
      if (this.beforeRemoval) this.items = this.beforeRemoval;
      this.beforeRemoval = null;
    }

    view(filter) {
      if (filter === 'open') return this.items.filter((task) => !task.completed);
      if (filter === 'done') return this.items.filter((task) => task.completed);
      return this.items;
    }

    get doneCount() {
      return this.items.filter((task) => task.completed).length;
    }
  }

  if (typeof module !== 'undefined') module.exports = { TaskList };
  else root.TaskList = TaskList;
})(this);
