
// ======================================
// TASKFLOW - WALKING SKELETON PROJECT
// ======================================

// Get HTML Elements
const taskForm = document.getElementById("taskForm");
const formSection = document.getElementById("taskFormSection");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskStatus = document.getElementById("taskStatus");
const taskDate = document.getElementById("taskDate");
const taskId = document.getElementById("taskId");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

// Load Tasks from Local Storage
let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

// Save Tasks
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Escape HTML to safely display user-entered text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Open Task Form
function openForm() {
    taskForm.reset();
    taskId.value = "";
    document.getElementById("formTitle").textContent = "Create New Task";

    formSection.classList.remove("hidden");
    formSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    taskTitle.focus();
}

// Close Task Form
function closeForm() {
    formSection.classList.add("hidden");
    taskForm.reset();
    taskId.value = "";
}

// Add Task Button
document.getElementById("addTaskBtn").addEventListener("click", openForm);

document.getElementById("closeFormBtn").addEventListener("click", closeForm);

document.getElementById("cancelBtn").addEventListener("click", closeForm);

// Add or Update Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task title.");
        return;
    }

    const existingId = taskId.value;

    if (existingId) {
        // Update Existing Task
        const task = tasks.find(item => item.id === existingId);

        if (task) {
            task.title = title;
            task.description = taskDescription.value.trim();
            task.priority = taskPriority.value;
            task.status = taskStatus.value;
            task.date = taskDate.value;
        }

    } else {
        // Create New Task
        const newTask = {
            id: Date.now().toString(),
            title: title,
            description: taskDescription.value.trim(),
            priority: taskPriority.value,
            status: taskStatus.value,
            date: taskDate.value,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    closeForm();
});

// Edit Task
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    taskId.value = task.id;
    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskPriority.value = task.priority;
    taskStatus.value = task.status;
    taskDate.value = task.date;

    document.getElementById("formTitle").textContent = "Edit Task";

    formSection.classList.remove("hidden");

    formSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// Delete Task
function deleteTask(id) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(item => item.id !== id);

    saveTasks();
    renderTasks();
}

// Change Task Status
function updateTaskStatus(id, newStatus) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.status = newStatus;

    saveTasks();
    renderTasks();
}

// Render Single Task Card
function createTaskCard(task) {
    const card = document.createElement("div");
    card.className = "task-card";

    card.innerHTML = `
        <span class="priority ${escapeHTML(task.priority)}">
            ${escapeHTML(task.priority)} Priority
        </span>

        <h4>${escapeHTML(task.title)}</h4>

        <p>${escapeHTML(task.description || "No description added.")}</p>

        <div class="task-date">
            📅 ${escapeHTML(task.date || "No due date")}
        </div>

        <select class="status-select" aria-label="Change task status">
            <option value="Todo" ${task.status === "Todo" ? "selected" : ""}>
                To Do
            </option>

            <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>
                In Progress
            </option>

            <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>
                Completed
            </option>
        </select>

        <div class="task-actions">
            <button type="button" class="edit-btn">✏️ Edit</button>
            <button type="button" class="delete-btn">🗑 Delete</button>
        </div>
    `;

    // Attach actions to this card
    card.querySelector(".edit-btn").addEventListener("click", function() {
        editTask(task.id);
    });

    card.querySelector(".delete-btn").addEventListener("click", function() {
        deleteTask(task.id);
    });

    card.querySelector(".status-select").addEventListener("change", function() {
        updateTaskStatus(task.id, this.value);
    });

    return card;
}

// Render All Tasks
function renderTasks() {

    const todoList = document.getElementById("todoList");
    const progressList = document.getElementById("progressList");
    const doneList = document.getElementById("doneList");

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    doneList.innerHTML = "";

    // Apply Search
    const searchValue = searchInput.value.toLowerCase().trim();

    // Apply Filters
    const selectedStatus = statusFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" || task.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "All" || task.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    // Display Tasks
    filteredTasks.forEach(task => {

        const card = createTaskCard(task);

        if (task.status === "Todo") {
            todoList.appendChild(card);
        }

        else if (task.status === "In Progress") {
            progressList.appendChild(card);
        }

        else if (task.status === "Completed") {
            doneList.appendChild(card);
        }
    });

    // Empty Messages
    if (todoList.children.length === 0) {
        todoList.innerHTML = '<p class="empty-message">No tasks found.</p>';
    }

    if (progressList.children.length === 0) {
        progressList.innerHTML = '<p class="empty-message">No tasks found.</p>';
    }

    if (doneList.children.length === 0) {
        doneList.innerHTML = '<p class="empty-message">No tasks found.</p>';
    }

    updateDashboard();
}

// Update Dashboard Statistics
function updateDashboard() {

    const total = tasks.length;

    const todo = tasks.filter(task => task.status === "Todo").length;

    const progress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    // Update Statistics
    document.getElementById("totalTasks").textContent = total;

    document.getElementById("progressTasks").textContent = progress;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = todo;

    // Update Kanban Counts
    document.getElementById("todoCount").textContent = todo;

    document.getElementById("progressCount").textContent = progress;

    document.getElementById("doneCount").textContent = completed;

    // Calculate Completion Percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("completionPercent").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    // Analytics Message
    let message = "Start adding tasks to track your progress.";

    if (total > 0 && percentage === 100) {
        message = "Excellent! All tasks completed. 🎉";
    } else if (total > 0 && percentage >= 50) {
        message = "Great progress! Keep going. 💪";
    } else if (total > 0) {
        message = "Keep working! You can do it. 🚀";
    }

    document.getElementById("analyticsMessage").textContent = message;
}

// Search Functionality
searchInput.addEventListener("input", renderTasks);

// Filter Functionality
statusFilter.addEventListener("change", renderTasks);

priorityFilter.addEventListener("change", renderTasks);

// Dark Mode
const themeToggle = document.getElementById("themeToggle");

// Restore Theme
const savedTheme = localStorage.getItem("taskflowTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";
}

// Toggle Theme
themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem(
        "taskflowTheme",
        isDark ? "dark" : "light"
    );
});

// Navigation Active Link
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });

});

// Initial Application Load
renderTasks();

console.log("TaskFlow application started successfully!");
