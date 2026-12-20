// ========================================
// Smart Task Manager - Full Website JS
// ========================================

const STORAGE_KEY = "smart_task_manager_tasks";
const THEME_KEY = "smart_task_manager_theme";
const CATEGORIES = ["Work", "Study", "Personal", "Health"];

// Helper: returns YYYY-MM-DD shifted by daysFromToday
function getDateOffset(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split("T")[0];
}

// Starter tasks shown on first visit
const DEFAULT_TASKS = [
  {
    id: 1,
    text: "Design the Smart Task Manager dashboard",
    completed: true,
    category: "Work",
    priority: "high",
    dueDate: getDateOffset(-1),
  },
  {
    id: 2,
    text: "Connect Local Storage to save tasks",
    completed: true,
    category: "Study",
    priority: "medium",
    dueDate: getDateOffset(0),
  },
  {
    id: 3,
    text: "Review JavaScript notes for 30 minutes",
    completed: false,
    category: "Study",
    priority: "high",
    dueDate: getDateOffset(0),
  },
  {
    id: 4,
    text: "Go for an evening walk",
    completed: false,
    category: "Health",
    priority: "low",
    dueDate: getDateOffset(1),
  },
  {
    id: 5,
    text: "Organize weekly personal goals",
    completed: false,
    category: "Personal",
    priority: "medium",
    dueDate: getDateOffset(2),
  },
];

// ========================================
// 1. Grab References to HTML Elements
// ========================================
const siteNav = document.getElementById("siteNav");
const navItems = document.querySelectorAll(".nav-item");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const settingsThemeBtn = document.getElementById("settingsThemeBtn");
const currentDateEl = document.getElementById("currentDate");
const footerYearEl = document.getElementById("footerYear");

// Hero live preview elements
const heroTotalStat = document.getElementById("heroTotalStat");
const heroCompletedStat = document.getElementById("heroCompletedStat");
const heroRateStat = document.getElementById("heroRateStat");
const previewTotal = document.getElementById("previewTotal");
const previewCompleted = document.getElementById("previewCompleted");
const previewPercent = document.getElementById("previewPercent");
const previewFill = document.getElementById("previewFill");
const heroPreviewList = document.getElementById("heroPreviewList");

// Dashboard tabs & stats
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
const navTotalBadge = document.getElementById("navTotalBadge");
const navCompletedBadge = document.getElementById("navCompletedBadge");
const greetingTextEl = document.getElementById("greetingText");

const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const pendingTasksEl = document.getElementById("pendingTasks");
const completionRateEl = document.getElementById("completionRate");

const progressPercentEl = document.getElementById("progressPercent");
const progressFillEl = document.getElementById("progressFill");
const progressBarEl = document.getElementById("progressBar");
const progressCaptionEl = document.getElementById("progressCaption");
const categoryBreakdownEl = document.getElementById("categoryBreakdown");

// Quick add & overview focus list
const quickTaskForm = document.getElementById("quickTaskForm");
const quickTaskInput = document.getElementById("quickTaskInput");
const quickError = document.getElementById("quickError");
const viewAllFocusBtn = document.getElementById("viewAllFocusBtn");
const dashboardTaskList = document.getElementById("dashboardTaskList");
const dashboardEmpty = document.getElementById("dashboardEmpty");

// Detailed add & full task list
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const inputError = document.getElementById("inputError");

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const priorityFilter = document.getElementById("priorityFilter");
const visibleCountText = document.getElementById("visibleCountText");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyTitle = document.getElementById("emptyTitle");
const emptyMessage = document.getElementById("emptyMessage");

// Completed tab
const completedTaskList = document.getElementById("completedTaskList");
const completedEmptyState = document.getElementById("completedEmptyState");
const completedViewSubtitle = document.getElementById("completedViewSubtitle");
const clearCompletedViewBtn = document.getElementById("clearCompletedViewBtn");

// Settings buttons
const exportBtn = document.getElementById("exportBtn");
const resetSampleBtn = document.getElementById("resetSampleBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

// Contact form
const contactForm = document.getElementById("contactForm");
const contactName = document.getElementById("contactName");
const contactEmail = document.getElementById("contactEmail");
const contactMessage = document.getElementById("contactMessage");
const contactError = document.getElementById("contactError");
const contactSuccess = document.getElementById("contactSuccess");

// Edit modal
const editModal = document.getElementById("editModal");
const editTaskForm = document.getElementById("editTaskForm");
const editTaskInput = document.getElementById("editTaskInput");
const editTaskCategory = document.getElementById("editTaskCategory");
const editTaskPriority = document.getElementById("editTaskPriority");
const editTaskDueDate = document.getElementById("editTaskDueDate");
const editError = document.getElementById("editError");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

// Confirmation modal
const confirmModal = document.getElementById("confirmModal");
const confirmTitle = document.getElementById("confirmTitle");
const confirmMessage = document.getElementById("confirmMessage");
const confirmCancelBtn = document.getElementById("confirmCancelBtn");
const confirmOkBtn = document.getElementById("confirmOkBtn");

// Toast notifications
const toastContainer = document.getElementById("toastContainer");

// ========================================
// 2. App State
// ========================================
let tasks = loadTasks();
let statusFilter = "all";
let currentPriorityFilter = "all";
let searchQuery = "";
let editingTaskId = null;
let pendingConfirmAction = null;

// ========================================
// 3. Storage & Helper Functions
// ========================================
function normalizeTask(task) {
  return {
    id: task.id || Date.now(),
    text: String(task.text || "").trim(),
    completed: Boolean(task.completed),
    category: CATEGORIES.includes(task.category) ? task.category : "Personal",
    priority: ["high", "medium", "low"].includes(task.priority) ? task.priority : "medium",
    dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
  };
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const starter = DEFAULT_TASKS.map((task) => ({ ...task }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map(normalizeTask) : [];
  } catch (error) {
    return DEFAULT_TASKS.map((task) => ({ ...task }));
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Ignore storage errors in strict privacy mode
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2400);
}

function formatDueDate(dateStr) {
  if (!dateStr) return "";
  if (dateStr === getDateOffset(0)) return "Due Today";
  if (dateStr === getDateOffset(1)) return "Due Tomorrow";

  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function isOverdue(task) {
  return Boolean(task.dueDate && !task.completed && task.dueDate < getDateOffset(0));
}

function displayDateAndGreeting() {
  const now = new Date();
  currentDateEl.textContent = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  footerYearEl.textContent = String(now.getFullYear());

  const hour = now.getHours();
  if (hour < 12) {
    greetingTextEl.textContent = "Good morning! Manage your tasks and start strong.";
  } else if (hour < 17) {
    greetingTextEl.textContent = "Good afternoon! Keep checking off your goals.";
  } else {
    greetingTextEl.textContent = "Good evening! Review progress and wrap up strong.";
  }
}

// Theme helpers
function applySavedTheme() {
  try {
    if (localStorage.getItem(THEME_KEY) === "dark") {
      document.body.classList.add("dark-theme");
    }
  } catch (error) {
    // Default to light theme
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark-theme");
  try {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  } catch (error) {
    // Ignore error
  }
  showToast(isDark ? "Dark theme enabled" : "Light theme enabled");
}

// ========================================
// 4. Tabs & Navigation
// ========================================
function switchTab(tabName) {
  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

function closeMobileNav() {
  siteNav.classList.remove("open");
  mobileMenuBtn.setAttribute("aria-expanded", "false");
}

function updateActiveNavLink() {
  const scrollY = window.scrollY + 120;
  const sections = document.querySelectorAll("main > section[id]");
  let currentId = "home";

  sections.forEach((section) => {
    if (section.offsetTop <= scrollY) {
      currentId = section.id;
    }
  });

  navItems.forEach((item) => {
    item.classList.toggle("active", item.getAttribute("href") === `#${currentId}`);
  });
}

// ========================================
// 5. Task CRUD Functions
// ========================================
function addTask({ text, category = "Personal", priority = "medium", dueDate = "" }) {
  tasks.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    text,
    completed: false,
    category,
    priority,
    dueDate,
  });

  saveTasks();
  renderAll();
  showToast("Task added!");
}

function toggleTask(taskId) {
  let completedNow = false;
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      completedNow = !task.completed;
      return { ...task, completed: completedNow };
    }
    return task;
  });

  saveTasks();
  renderAll();
  showToast(completedNow ? "Task completed!" : "Task marked active");
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderAll();
  showToast("Task deleted");
}

function clearCompletedTasks() {
  const count = tasks.filter((t) => t.completed).length;
  if (count === 0) return;

  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderAll();
  showToast(`Cleared ${count} completed task${count === 1 ? "" : "s"}`);
}

// ========================================
// 6. Modals & Export
// ========================================
function openEditModal(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  editingTaskId = task.id;
  editTaskInput.value = task.text;
  editTaskCategory.value = task.category;
  editTaskPriority.value = task.priority;
  editTaskDueDate.value = task.dueDate;
  editError.textContent = "";

  editModal.hidden = false;
  editTaskInput.focus();
}

function closeEditModal() {
  editingTaskId = null;
  editModal.hidden = true;
}

function openConfirmModal(title, message, onConfirm) {
  confirmTitle.textContent = title;
  confirmMessage.textContent = message;
  pendingConfirmAction = onConfirm;
  confirmModal.hidden = false;
}

function closeConfirmModal() {
  pendingConfirmAction = null;
  confirmModal.hidden = true;
}

function exportTasksAsJSON() {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `smart-tasks-backup-${getDateOffset(0)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Backup exported as JSON");
}

// ========================================
// 7. Rendering Functions
// ========================================
function updateStatsAndHero() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Sync hero trust numbers and preview card
  heroTotalStat.textContent = total;
  heroCompletedStat.textContent = completed;
  heroRateStat.textContent = `${percent}%`;
  previewTotal.textContent = total;
  previewCompleted.textContent = completed;
  previewPercent.textContent = `${percent}%`;
  previewFill.style.width = `${percent}%`;

  heroPreviewList.innerHTML = "";
  const previewItems = tasks.slice(0, 3);
  if (previewItems.length === 0) {
    const li = document.createElement("li");
    li.className = "preview-task-item";
    li.textContent = "No tasks yet — add one below!";
    heroPreviewList.appendChild(li);
  } else {
    const previewFrag = document.createDocumentFragment();
    previewItems.forEach((task) => {
      const li = document.createElement("li");
      li.className = `preview-task-item${task.completed ? " done" : ""}`;
      const dot = document.createElement("span");
      dot.className = "preview-dot";
      const label = document.createElement("span");
      label.textContent = task.text;
      li.appendChild(dot);
      li.appendChild(label);
      previewFrag.appendChild(li);
    });
    heroPreviewList.appendChild(previewFrag);
  }

  // Dashboard tabs badges and stat cards
  navTotalBadge.textContent = total;
  navCompletedBadge.textContent = completed;
  totalTasksEl.textContent = total;
  completedTasksEl.textContent = completed;
  pendingTasksEl.textContent = pending;
  completionRateEl.textContent = `${percent}%`;

  // Progress bar
  progressPercentEl.textContent = `${percent}%`;
  progressFillEl.style.width = `${percent}%`;
  progressBarEl.setAttribute("aria-valuenow", percent);
  progressCaptionEl.textContent = `${completed} of ${total} tasks completed`;

  clearCompletedBtn.hidden = completed === 0;
  clearCompletedViewBtn.hidden = completed === 0;

  // Category breakdown bars
  categoryBreakdownEl.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat);
    const catTotal = catTasks.length;
    const catDone = catTasks.filter((t) => t.completed).length;
    const widthPct = total === 0 ? 0 : Math.round((catTotal / total) * 100);

    const item = document.createElement("div");
    item.className = "breakdown-item";

    const top = document.createElement("div");
    top.className = "breakdown-top";
    const name = document.createElement("span");
    name.className = "breakdown-name";
    name.textContent = cat;
    const count = document.createElement("span");
    count.className = "breakdown-count";
    count.textContent = `${catDone}/${catTotal} done`;
    top.appendChild(name);
    top.appendChild(count);

    const barBg = document.createElement("div");
    barBg.className = "breakdown-bar-bg";
    const barFill = document.createElement("div");
    barFill.className = `breakdown-bar-fill cat-${cat}`;
    barFill.style.width = `${widthPct}%`;
    barBg.appendChild(barFill);

    item.appendChild(top);
    item.appendChild(barBg);
    categoryBreakdownEl.appendChild(item);
  });
}

function createTaskElement(task, showEdit = true) {
  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " completed" : ""}`;

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "task-toggle";
  toggleBtn.setAttribute(
    "aria-label",
    task.completed ? `Mark "${task.text}" as active` : `Mark "${task.text}" as completed`
  );
  toggleBtn.setAttribute("aria-pressed", String(task.completed));
  toggleBtn.addEventListener("click", () => toggleTask(task.id));

  const checkCircle = document.createElement("span");
  checkCircle.className = "check-circle";
  checkCircle.setAttribute("aria-hidden", "true");
  if (task.completed) {
    checkCircle.innerHTML =
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  const content = document.createElement("div");
  content.className = "task-content";

  const textSpan = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.textContent = task.text;
  content.appendChild(textSpan);

  const badges = document.createElement("div");
  badges.className = "task-badges";

  const catBadge = document.createElement("span");
  catBadge.className = "badge badge-category";
  catBadge.textContent = task.category;
  badges.appendChild(catBadge);

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge-priority-${task.priority}`;
  priorityBadge.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
  badges.appendChild(priorityBadge);

  if (task.dueDate) {
    const dateBadge = document.createElement("span");
    const overdue = isOverdue(task);
    dateBadge.className = `badge badge-date${overdue ? " overdue" : ""}`;
    dateBadge.textContent = overdue
      ? `Overdue · ${formatDueDate(task.dueDate)}`
      : formatDueDate(task.dueDate);
    badges.appendChild(dateBadge);
  }

  content.appendChild(badges);
  toggleBtn.appendChild(checkCircle);
  toggleBtn.appendChild(content);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  if (showEdit) {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn";
    editBtn.setAttribute("aria-label", `Edit "${task.text}"`);
    editBtn.title = "Edit task";
    editBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';
    editBtn.addEventListener("click", () => openEditModal(task.id));
    actions.appendChild(editBtn);
  }

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "icon-btn delete";
  deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
  deleteBtn.title = "Delete task";
  deleteBtn.innerHTML =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>';
  deleteBtn.addEventListener("click", () => deleteTask(task.id));
  actions.appendChild(deleteBtn);

  li.appendChild(toggleBtn);
  li.appendChild(actions);
  return li;
}

function renderDashboardList() {
  const focusTasks = tasks.filter((t) => !t.completed).slice(0, 4);
  dashboardTaskList.innerHTML = "";
  dashboardEmpty.hidden = focusTasks.length > 0;
  const frag = document.createDocumentFragment();
  focusTasks.forEach((task) => frag.appendChild(createTaskElement(task, true)));
  dashboardTaskList.appendChild(frag);
}

function renderFullTaskList() {
  const query = searchQuery.toLowerCase();
  const filtered = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && !task.completed) ||
      (statusFilter === "completed" && task.completed);
    const matchesPriority =
      currentPriorityFilter === "all" || task.priority === currentPriorityFilter;
    const matchesSearch =
      query === "" ||
      task.text.toLowerCase().includes(query) ||
      task.category.toLowerCase().includes(query);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  visibleCountText.textContent = `Showing ${filtered.length} of ${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
  taskList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.hidden = false;
    emptyTitle.textContent = tasks.length === 0 ? "No tasks yet" : "No matching tasks";
    emptyMessage.textContent =
      tasks.length === 0
        ? "Add your first task above to get started!"
        : "Try changing your search text or filters.";
  } else {
    emptyState.hidden = true;
    const frag = document.createDocumentFragment();
    filtered.forEach((task) => frag.appendChild(createTaskElement(task, true)));
    taskList.appendChild(frag);
  }
}

function renderCompletedView() {
  const completedList = tasks.filter((t) => t.completed);
  completedTaskList.innerHTML = "";
  completedViewSubtitle.textContent =
    completedList.length === 0
      ? "Complete a task to see it listed here."
      : `Great job! You have completed ${completedList.length} task${completedList.length === 1 ? "" : "s"}.`;
  completedEmptyState.hidden = completedList.length > 0;
  const frag = document.createDocumentFragment();
  completedList.forEach((task) => frag.appendChild(createTaskElement(task, false)));
  completedTaskList.appendChild(frag);
}

function renderAll() {
  updateStatsAndHero();
  renderDashboardList();
  renderFullTaskList();
  renderCompletedView();
}

// ========================================
// 8. Event Listeners
// ========================================
mobileMenuBtn.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

navItems.forEach((item) => item.addEventListener("click", closeMobileNav));
let scrollTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateActiveNavLink();
        scrollTicking = false;
      });
    }
  },
  { passive: true }
);

themeToggleBtn.addEventListener("click", toggleTheme);
settingsThemeBtn.addEventListener("click", toggleTheme);

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
viewAllFocusBtn.addEventListener("click", () => switchTab("tasks"));

// Quick add form
quickTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = quickTaskInput.value.trim();
  if (text === "") {
    quickError.textContent = "Please enter a task before adding.";
    quickTaskInput.focus();
    return;
  }
  quickError.textContent = "";
  addTask({ text });
  quickTaskInput.value = "";
});

quickTaskInput.addEventListener("input", () => {
  if (quickError.textContent !== "") quickError.textContent = "";
});

// Detailed add form
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (text === "") {
    inputError.textContent = "Please enter a task before adding.";
    taskInput.focus();
    return;
  }
  inputError.textContent = "";
  addTask({
    text,
    category: taskCategory.value,
    priority: taskPriority.value,
    dueDate: taskDueDate.value,
  });
  taskInput.value = "";
  taskDueDate.value = "";
  taskInput.focus();
});

taskInput.addEventListener("input", () => {
  if (inputError.textContent !== "") inputError.textContent = "";
});

// Search & filters
searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderFullTaskList();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    statusFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderFullTaskList();
  });
});

priorityFilter.addEventListener("change", (event) => {
  currentPriorityFilter = event.target.value;
  renderFullTaskList();
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);
clearCompletedViewBtn.addEventListener("click", clearCompletedTasks);

// Edit modal
editTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const updatedText = editTaskInput.value.trim();
  if (updatedText === "") {
    editError.textContent = "Task title cannot be empty.";
    editTaskInput.focus();
    return;
  }

  tasks = tasks.map((task) =>
    task.id === editingTaskId
      ? {
          ...task,
          text: updatedText,
          category: editTaskCategory.value,
          priority: editTaskPriority.value,
          dueDate: editTaskDueDate.value,
        }
      : task
  );
  saveTasks();
  closeEditModal();
  renderAll();
  showToast("Task updated!");
});

closeModalBtn.addEventListener("click", closeEditModal);
cancelEditBtn.addEventListener("click", closeEditModal);
editModal.addEventListener("click", (event) => {
  if (event.target === editModal) closeEditModal();
});

// Confirmation modal
confirmCancelBtn.addEventListener("click", closeConfirmModal);
confirmModal.addEventListener("click", (event) => {
  if (event.target === confirmModal) closeConfirmModal();
});
confirmOkBtn.addEventListener("click", () => {
  if (typeof pendingConfirmAction === "function") pendingConfirmAction();
  closeConfirmModal();
});

// Settings
exportBtn.addEventListener("click", exportTasksAsJSON);

resetSampleBtn.addEventListener("click", () => {
  openConfirmModal(
    "Restore Sample Tasks?",
    "This will replace your current task list with the 5 beginner sample tasks.",
    () => {
      tasks = DEFAULT_TASKS.map((task) => ({ ...task }));
      saveTasks();
      renderAll();
      showToast("Sample tasks restored!");
    }
  );
});

clearAllBtn.addEventListener("click", () => {
  openConfirmModal(
    "Delete All Tasks?",
    "This will permanently remove every task stored in this browser.",
    () => {
      tasks = [];
      saveTasks();
      renderAll();
      showToast("All tasks deleted");
    }
  );
});

// Contact form
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = contactName.value.trim();
  const email = contactEmail.value.trim();
  const message = contactMessage.value.trim();

  contactSuccess.textContent = "";

  if (!name || !email || !message) {
    contactError.textContent = "Please fill in your name, email, and message.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    contactError.textContent = "Please enter a valid email address.";
    contactEmail.focus();
    return;
  }

  contactError.textContent = "";
  contactSuccess.textContent = `Thanks, ${name}! Your message was received (demo mode).`;
  contactForm.reset();
  showToast("Message sent!");
});

// Keyboard Escape support
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!editModal.hidden) closeEditModal();
    if (!confirmModal.hidden) closeConfirmModal();
    closeMobileNav();
  }
});

// ========================================
// 9. Initialize Website
// ========================================
applySavedTheme();
displayDateAndGreeting();
renderAll();
updateActiveNavLink();
