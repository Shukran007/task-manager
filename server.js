import express from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function createResponse(data = null, error = null) {
  return { data, error };
}

async function readTasks() {
  try {
    const json = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(json);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(TASKS_FILE, '[]', 'utf8');
      return [];
    }
    throw err;
  }
}

async function writeTasks(tasks) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await readTasks();
    res.json(createResponse(tasks, null));
  } catch (error) {
    res.status(500).json(createResponse(null, 'Unable to load tasks.'));
  }
});

app.post('/api/tasks', async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json(createResponse(null, 'Task text is required.'));
  }

  try {
    const tasks = await readTasks();
    const task = {
      id: uuidv4(),
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    tasks.push(task);
    await writeTasks(tasks);
    res.status(201).json(createResponse(task, null));
  } catch (error) {
    res.status(500).json(createResponse(null, 'Unable to create task.'));
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { text, completed } = req.body;

  if (text !== undefined && (typeof text !== 'string' || !text.trim())) {
    return res.status(400).json(createResponse(null, 'Task text must be a non-empty string.'));
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json(createResponse(null, 'Completed must be a boolean.'));
  }

  try {
    const tasks = await readTasks();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return res.status(404).json(createResponse(null, 'Task not found.'));
    }
    const updatedTask = { ...tasks[index] };
    if (text !== undefined) updatedTask.text = text.trim();
    if (completed !== undefined) updatedTask.completed = completed;
    tasks[index] = updatedTask;
    await writeTasks(tasks);
    res.json(createResponse(updatedTask, null));
  } catch (error) {
    res.status(500).json(createResponse(null, 'Unable to update task.'));
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const tasks = await readTasks();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return res.status(404).json(createResponse(null, 'Task not found.'));
    }
    const [deletedTask] = tasks.splice(index, 1);
    await writeTasks(tasks);
    res.json(createResponse(deletedTask, null));
  } catch (error) {
    res.status(500).json(createResponse(null, 'Unable to delete task.'));
  }
});

app.use((req, res) => {
  res.status(404).json(createResponse(null, 'Resource not found.'));
});

app.listen(PORT, () => {
  console.log(`Task Manager server listening on http://localhost:${PORT}`);
});
