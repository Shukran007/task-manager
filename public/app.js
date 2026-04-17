const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const feedback = document.getElementById('feedback');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');

async function fetchTasks() {
  const response = await fetch('/api/tasks');
  const { data, error } = await response.json();
  if (error) {
    showFeedback(error);
    return [];
  }
  return data;
}

async function createTask(text) {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const { data, error } = await response.json();
  if (error) throw new Error(error);
  return data;
}

async function updateTask(id, updates) {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  const { data, error } = await response.json();
  if (error) throw new Error(error);
  return data;
}

async function deleteTask(id) {
  const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  const { data, error } = await response.json();
  if (error) throw new Error(error);
  return data;
}

function showFeedback(message, isError = true) {
  feedback.textContent = message || '';
  feedback.style.color = isError ? '#dc2626' : '#16a34a';
}

function renderTasks(tasks) {
  taskList.innerHTML = '';
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;

  if (tasks.length === 0) {
    taskList.innerHTML = '<li class="task-item"><p class="task-text">No tasks yet. Add one above.</p></li>';
    return;
  }

  tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark ${task.text} ${task.completed ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', async () => {
      try {
        await updateTask(task.id, { completed: checkbox.checked });
        await loadTasks();
      } catch (err) {
        showFeedback(err.message);
      }
    });

    const text = document.createElement('p');
    text.className = `task-text${task.completed ? ' completed' : ''}`;
    text.textContent = task.text;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'task-button';
    removeButton.textContent = 'Delete';
    removeButton.addEventListener('click', async () => {
      if (!confirm('Delete this task?')) return;
      try {
        await deleteTask(task.id);
        await loadTasks();
      } catch (err) {
        showFeedback(err.message);
      }
    });

    actions.append(removeButton);
    item.append(checkbox, text, actions);
    taskList.append(item);
  });
}

async function loadTasks() {
  try {
    showFeedback('');
    const tasks = await fetchTasks();
    renderTasks(tasks);
  } catch (err) {
    showFeedback(err.message);
  }
}

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const value = taskInput.value.trim();
  if (!value) {
    showFeedback('Please enter a task description.');
    return;
  }

  try {
    await createTask(value);
    taskInput.value = '';
    showFeedback('Task added successfully.', false);
    await loadTasks();
  } catch (err) {
    showFeedback(err.message);
  }
});

window.addEventListener('load', loadTasks);
