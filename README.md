# To do

A to-do list that stays in your browser. Plain HTML, CSS and JavaScript, with nothing to install or build.

Open `index.html` in a browser.

## What it does

- Add, tick, edit and delete tasks
- Show all tasks, only open ones, or only finished ones
- Undo a delete, including "Delete all tasks"
- Keeps the list in this browser and in step across open tabs

In an edit, `Enter` saves and `Escape` cancels. `Ctrl + /` jumps to the new-task field.

## How it's built

| File | Job |
| --- | --- |
| `tasks.js` | The list and its rules. It doesn't touch the page |
| `app.js` | Draws the list, handles input and saves it |
| `fonts/` | Bricolage Grotesque, under the SIL Open Font License |

Test the rules with Node 18 or newer:

```
node --test tests/tasks.test.js
```
