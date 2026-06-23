// --- BACKGROUND CACHE DATA MANAGEMENT ---
let globalTasksDatabaseLog = JSON.parse(localStorage.getItem('sct_todo_cache')) || [];

// Target Core UI Handles
const todoForm = document.getElementById('todoForm');
const taskNameInput = document.getElementById('taskNameInput');
const taskDateTimeInput = document.getElementById('taskDateTimeInput');
const todoList = document.getElementById('todoList');
const taskCounterBadge = document.getElementById('taskCounterBadge');

// --- STEP 1: INITIAL RENDERING INVOCATION ---
window.addEventListener('DOMContentLoaded', renderTaskLedgerLayout);

function saveStateToLocalStorage() {
    localStorage.setItem('sct_todo_cache', JSON.stringify(globalTasksDatabaseLog));
    renderTaskLedgerLayout();
}

// --- STEP 2: CREATE MECHANIC ---
todoForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const taskText = taskNameInput.value.trim();
    const datetimeValue = taskDateTimeInput.value;

    if (!taskText || !datetimeValue) return;

    // Build the clean task dictionary payload object
    const newTaskObject = {
        id: Date.now().toString(), // Generate a unique ID string using a timestamp
        title: taskText,
        dueDateTime: datetimeValue,
        isCompleted: false
    };

    globalTasksDatabaseLog.push(newTaskObject);
    saveStateToLocalStorage();

    // Clear structural input forms cleanly
    todoForm.reset();
});

// --- STEP 3: READ MECHANIC (RENDER ENGINE) ---
function renderTaskLedgerLayout() {
    todoList.innerHTML = '';
    
    // Update active tasks counter dashboard metrics numbers
    taskCounterBadge.textContent = `${globalTasksDatabaseLog.length} Task${globalTasksDatabaseLog.length === 1 ? '' : 's'}`;

    if (globalTasksDatabaseLog.length === 0) {
        todoList.innerHTML = '<li class="empty-placeholder">No active parameters logged inside the task ledger.</li>';
        return;
    }

    // Sort tasks logically so uncompleted items sit cleanly above finished items
    const sortedTasks = [...globalTasksDatabaseLog].sort((a, b) => a.isCompleted - b.isCompleted);

    sortedTasks.forEach(task => {
        const liNode = document.createElement('li');
        liNode.className = `todo-item ${task.isCompleted ? 'state-completed' : ''}`;
        liNode.dataset.id = task.id;

        // Parse local browser timestamp string settings into human-readable outputs
        const dateOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        const formattedDateString = new Date(task.dueDateTime).toLocaleDateString(undefined, dateOptions);

        liNode.innerHTML = `
            <div class="item-left-wrapper">
                <input type="checkbox" class="todo-checkbox" ${task.isCompleted ? 'checked' : ''}>
                <div class="task-content-block">
                    <span class="task-title-text">${task.title}</span>
                    <span class="task-datetime-badge">⏳ Due: ${formattedDateString}</span>
                </div>
            </div>
            <div class="item-actions-wrapper">
                <button type="button" class="action-btn edit-btn">Edit</button>
                <button type="button" class="action-btn delete-btn">Delete</button>
            </div>
        `;

        // Bind interactive item operations event listeners
        liNode.querySelector('.todo-checkbox').addEventListener('change', () => toggleTaskCompletionState(task.id));
        liNode.querySelector('.edit-btn').addEventListener('click', () => triggerInlineTaskEditWizard(task.id));
        liNode.querySelector('.delete-btn').addEventListener('click', () => purgeTaskFromLedger(task.id));

        todoList.appendChild(liNode);
    });
}

// --- STEP 4: UPDATE MECHANICS (TOGGLE COMPLETION & EDIT) ---
function toggleTaskCompletionState(targetID) {
    globalTasksDatabaseLog = globalTasksDatabaseLog.map(t => {
        if (t.id === targetID) {
            return { ...t, isCompleted: !t.isCompleted };
        }
        return t;
    });
    saveStateToLocalStorage();
}

function triggerInlineTaskEditWizard(targetID) {
    const targetTask = globalTasksDatabaseLog.find(t => t.id === targetID);
    if (!targetTask) return;

    // Use a clean modal dialog string intercept
    const updatedTextString = prompt("Modify the active task description parameter:", targetTask.title);
    
    if (updatedTextString === null) return; // Break execution if they hit cancel
    if (updatedTextString.trim() === "") return alert("Task string cannot load empty parameters.");

    globalTasksDatabaseLog = globalTasksDatabaseLog.map(t => {
        if (t.id === targetID) {
            return { ...t, title: updatedTextString.trim() };
        }
        return t;
    });
    saveStateToLocalStorage();
}

// --- STEP 5: DELETE MECHANIC ---
function purgeTaskFromLedger(targetID) {
    globalTasksDatabaseLog = globalTasksDatabaseLog.filter(t => t.id !== targetID);
    saveStateToLocalStorage();
}