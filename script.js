const STORAGE_KEY = "student-study-planner-tasks";
let tasks = loadTasks();

const form = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const subjectInput = document.getElementById("subjectInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const filterSelect = document.getElementById("filterSelect");

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) return;

  tasks.unshift({
    id: Date.now(),
    name,
    subject: subjectInput.value.trim() || "General",
    dueDate: dateInput.value,
    completed: false
  });

  saveTasks();
  form.reset();
  renderTasks();
  taskInput.focus();
});

filterSelect.addEventListener("change", renderTasks);

function renderTasks() {
  const filter = filterSelect.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  taskList.innerHTML = "";
  document.getElementById("emptyMessage").hidden = visibleTasks.length > 0;

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as completed`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";
    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;
    const meta = document.createElement("span");
    meta.className = "task-meta";
    meta.textContent = task.dueDate
      ? `${task.subject} · Due ${task.dueDate}`
      : task.subject;
    info.append(name, meta);

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, info, remove);
    taskList.appendChild(item);
  });

  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("pendingCount").textContent = tasks.filter(t => !t.completed).length;
  document.getElementById("completedCount").textContent = tasks.filter(t => t.completed).length;
}

renderTasks();
