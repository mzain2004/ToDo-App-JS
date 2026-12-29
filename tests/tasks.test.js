const test = require('node:test');
const assert = require('node:assert/strict');
const { TaskList } = require('../tasks.js');

const texts = (list) => list.items.map((task) => task.text);
const listOf = (...names) => {
  const list = new TaskList();
  names.forEach((name) => list.add(name));
  return list;
};

test('loads lists saved by earlier versions and skips damaged entries', () => {
  const saved = [{ id: '1', text: 'milk', completed: true }, null, { text: '' }, { id: 2, text: 'eggs' }];
  const list = new TaskList(saved);
  assert.deepEqual(list.items, [
    { id: '1', text: 'milk', completed: true },
    { id: '2', text: 'eggs', completed: false },
  ]);
  assert.deepEqual(new TaskList({ nonsense: true }).items, []);
  assert.deepEqual(new TaskList(null).items, []);
});

test('adds trimmed tasks and ignores empty ones', () => {
  assert.deepEqual(texts(listOf('  milk ', '   ')), ['milk']);
});

test('an empty edit keeps the old text', () => {
  const list = listOf('milk');
  const { id } = list.items[0];
  list.rename(id, '  ');
  assert.deepEqual(texts(list), ['milk']);
  list.rename(id, 'bread');
  assert.deepEqual(texts(list), ['bread']);
});

test('filters by state', () => {
  const list = listOf('milk', 'eggs');
  list.toggle(list.items[1].id);
  assert.deepEqual(list.view('open').map((task) => task.text), ['milk']);
  assert.deepEqual(list.view('done').map((task) => task.text), ['eggs']);
  assert.equal(list.view('all').length, 2);
  assert.equal(list.doneCount, 1);
});

test('undo puts removed tasks back in place, until the list changes again', () => {
  const list = listOf('a', 'b', 'c');
  assert.equal(list.remove((task) => task.text === 'b'), 1);
  list.undo();
  assert.deepEqual(texts(list), ['a', 'b', 'c']);
  list.remove(() => true);
  list.add('d');
  list.undo();
  assert.deepEqual(texts(list), ['d']);
});
