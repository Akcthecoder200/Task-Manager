// Interactive Task Manager - script.js

(function () {
  const taskForm = document.getElementById("taskForm");
  const taskInput = document.getElementById("taskInput");
  const taskList = document.getElementById("taskList");
  const feedback = document.getElementById("feedback");
  const totalEl = document.getElementById("total");
  const completedEl = document.getElementById("completed");
  const themeToggle = document.getElementById("themeToggle");
  const STORAGE_KEY = "taskManager.tasks";
  const THEME_KEY = "taskManager.theme";

  let tasks = [];

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      tasks = raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to load tasks:", e);
      tasks = [];
    }
  }

  function render() {
    taskList.innerHTML = "";
    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.done ? " completed" : "");
      li.dataset.id = task.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = !!task.done;
      checkbox.addEventListener("change", () => toggleDone(task.id));

      const text = document.createElement("div");
      text.className = "text";
      text.textContent = task.text;

      const actions = document.createElement("div");
      actions.className = "actions";

      const del = document.createElement("button");
      del.className = "action-btn";
      del.textContent = "Delete";
      del.addEventListener("click", () => removeTask(task.id));

      actions.appendChild(del);
      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(actions);

      taskList.appendChild(li);
    });
    updateStats();
  }

  function updateStats() {
    totalEl.textContent = `Total: ${tasks.length}`;
    const done = tasks.filter((t) => t.done).length;
    completedEl.textContent = `Completed: ${done}`;
  }

  function addTask(text) {
    const trimmed = (text || "").trim();
    if (!trimmed) {
      showFeedback("Please enter a non-empty task.");
      return false;
    }
    const task = { id: uid(), text: trimmed, done: false };
    tasks.unshift(task);
    save();
    render();
    showFeedback("Task added", 1200);
    return true;
  }

  function removeTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
    showFeedback("Task removed", 1000);
  }

  function toggleDone(id) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    save();
    render();
  }

  function showFeedback(msg, timeout = 2000) {
    feedback.textContent = msg;
    setTimeout(() => {
      if (feedback.textContent === msg) feedback.textContent = "";
    }, timeout);
  }

  // Theme handling
  function applyTheme(theme) {
    if (theme === "dark") {
      document.body.classList.add("dark");
      themeToggle.textContent = "☀️ Light";
      themeToggle.setAttribute("aria-pressed", "true");
    } else {
      document.body.classList.remove("dark");
      themeToggle.textContent = "🌙 Dark";
      themeToggle.setAttribute("aria-pressed", "false");
    }
    localStorage.setItem(THEME_KEY, theme);
  }

  themeToggle.addEventListener("click", () => {
    const now = document.body.classList.contains("dark") ? "light" : "dark";
    applyTheme(now);
  });

  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = addTask(taskInput.value);
    if (ok) taskInput.value = "";
    taskInput.focus();
  });

  // Allow Enter to submit from the input (already happens) and Escape to clear
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") taskInput.value = "";
  });

  // Initialize app
  function init() {
    load();
    render();
    // restore theme
    const savedTheme = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(savedTheme);
    // small debug hint
    console.log("Task Manager initialized —", tasks.length, "tasks loaded");
  }

  init();
})();
