
"use strict";

/* ==========================================
   STUDENT MANAGEMENT SYSTEM
   Complete Updated JavaScript
   Features:
   1. Add Students
   2. View Students
   3. Edit Students
   4. Delete Students
   5. Search Students
   6. Sort Students
   7. Export CSV
   8. Local Storage
   9. Input Validation
   10. Mobile & Laptop Support
========================================== */

/**
 * @typedef {Object} Student
 * @property {string} id
 * @property {string} name
 * @property {string} roll
 * @property {string} email
 */

// ==========================================
// 1. HTML ELEMENTS
// ==========================================

/** @type {HTMLFormElement} */
const studentForm = document.getElementById("studentForm");

/** @type {HTMLTableSectionElement} */
const studentList = document.getElementById("studentList");

/** @type {HTMLInputElement} */
const searchInput = document.getElementById("searchInput");

/** @type {HTMLElement} */
const totalStudents = document.getElementById("totalStudents");

/** @type {HTMLButtonElement} */
const clearSearch = document.getElementById("clearSearch");

/** @type {HTMLSelectElement} */
const sortOrder = document.getElementById("sortOrder");

/** @type {HTMLElement} */
const studentsFound = document.getElementById("studentsFound");

/** @type {HTMLButtonElement} */
const exportCSV = document.getElementById("exportCSV");

/** @type {HTMLButtonElement} */
const submitButton = document.getElementById("submitButton");

/** @type {HTMLButtonElement} */
const cancelEdit = document.getElementById("cancelEdit");

/** @type {HTMLElement} */
const formHeading = document.getElementById("formHeading");

/** @type {HTMLElement} */
const formMessage = document.getElementById("formMessage");

/** @type {HTMLInputElement} */
const nameInput = document.getElementById("name");

/** @type {HTMLInputElement} */
const rollInput = document.getElementById("roll");

/** @type {HTMLInputElement} */
const emailInput = document.getElementById("email");


// ==========================================
// 2. LOCAL STORAGE
// ==========================================

const STORAGE_KEY = "students";

/** @type {Student[]} */
let students = loadStudents();

/** @type {string | null} */
let editingId = null;


/**
 * Load student records.
 * @returns {Student[]}
 */
function loadStudents() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(saved)) {
            return [];
        }

        return saved
            .filter(item =>
                item &&
                typeof item === "object"
            )
            .map((item, index) => ({
                id: String(
                    item.id ?? `legacy-${index}-${Date.now()}`
                ),
                name: String(item.name ?? ""),
                roll: String(item.roll ?? ""),
                email: String(item.email ?? "")
            }));

    } catch (error) {

        console.error("Loading error:", error);

        return [];
    }
}


// ==========================================
// 3. SAVE STUDENT RECORDS
// ==========================================

/**
 * @returns {boolean}
 */
function saveStudents() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(students)
        );

        return true;

    } catch (error) {

        console.error("Saving error:", error);

        showMessage(
            "Unable to save data. Check browser storage.",
            true
        );

        return false;
    }
}


// ==========================================
// 4. DISPLAY MESSAGES
// ==========================================

/**
 * @param {string} message
 * @param {boolean} isError
 */
function showMessage(message, isError = false) {

    formMessage.textContent = message;

    formMessage.classList.toggle(
        "error",
        isError
    );
}


// ==========================================
// 5. CSV FORMATTING
// ==========================================

/**
 * @param {string} value
 * @returns {string}
 */
function escapeCSV(value) {

    return `"${String(value).replace(/"/g, '""')}"`;
}


// ==========================================
// 6. SEARCH AND SORT
// ==========================================

/**
 * @returns {Student[]}
 */
function getFilteredStudents() {

    const query = searchInput.value
        .trim()
        .toLocaleLowerCase();

    const sorted = [...students].sort((a, b) => {

        const comparison = a.name.localeCompare(
            b.name,
            undefined,
            { sensitivity: "base" }
        );

        return sortOrder.value === "desc"
            ? -comparison
            : comparison;
    });

    if (!query) {
        return sorted;
    }

    return sorted.filter(student =>

        student.name.toLocaleLowerCase().includes(query) ||

        student.roll.toLocaleLowerCase().includes(query) ||

        student.email.toLocaleLowerCase().includes(query)
    );
}


// ==========================================
// 7. CREATE ACTION BUTTONS
// ==========================================

/**
 * @param {string} label
 * @param {string} className
 * @param {() => void} onClick
 * @returns {HTMLButtonElement}
 */
function createActionButton(
    label,
    className,
    onClick
) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.className = `action-btn ${className}`;

    button.addEventListener("click", onClick);

    return button;
}


// ==========================================
// 8. DISPLAY STUDENTS
// ==========================================

function renderStudents() {

    const visibleStudents = getFilteredStudents();

    totalStudents.textContent = String(students.length);

    studentsFound.textContent =
        `Students Found: ${visibleStudents.length}`;

    studentList.replaceChildren();

    if (visibleStudents.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 4;

        cell.className = "empty-cell";

        cell.textContent = students.length === 0
            ? "No student records yet. Add your first student."
            : "No students match your search.";

        row.appendChild(cell);

        studentList.appendChild(row);

        return;
    }

    visibleStudents.forEach(student => {

        const row = document.createElement("tr");

        const values = [
            student.name,
            student.roll,
            student.email
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        actionCell.className = "action-cell";

        const editButton = createActionButton(
            "Edit",
            "edit-btn",
            () => startEdit(student.id)
        );

        const deleteButton = createActionButton(
            "Delete",
            "delete-btn",
            () => deleteStudent(student.id)
        );

        actionCell.append(
            editButton,
            deleteButton
        );

        row.appendChild(actionCell);

        studentList.appendChild(row);
    });
}


// ==========================================
// 9. RESET FORM
// ==========================================

function resetForm() {

    studentForm.reset();

    editingId = null;

    submitButton.textContent = "Add Student";

    cancelEdit.hidden = true;

    formHeading.textContent = "Add New Student";
}


// ==========================================
// 10. EDIT STUDENT
// ==========================================

/**
 * @param {string} id
 */
function startEdit(id) {

    const student = students.find(
        item => item.id === id
    );

    if (!student) {
        return;
    }

    editingId = student.id;

    nameInput.value = student.name;

    rollInput.value = student.roll;

    emailInput.value = student.email;

    submitButton.textContent = "Update Student";

    cancelEdit.hidden = false;

    formHeading.textContent =
        "Update Student Details";

    showMessage(
        "You are editing a student record."
    );

    nameInput.focus();

    studentForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// ==========================================
// 11. DELETE STUDENT
// ==========================================

/**
 * @param {string} id
 */
function deleteStudent(id) {

    const student = students.find(
        item => item.id === id
    );

    if (!student) {
        return;
    }

    const confirmed = window.confirm(
        `Delete the record for ${student.name}?`
    );

    if (!confirmed) {
        return;
    }

    const previousStudents = [...students];

    students = students.filter(
        item => item.id !== id
    );

    if (editingId === id) {
        resetForm();
    }

    if (!saveStudents()) {

        students = previousStudents;

        renderStudents();

        return;
    }

    renderStudents();

    showMessage(
        "Student record deleted successfully."
    );
}


// ==========================================
// 12. ADD AND UPDATE STUDENT
// ==========================================

studentForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = nameInput.value
        .trim()
        .replace(/\s+/g, " ");

    const roll = rollInput.value.trim();

    const email = emailInput.value.trim();

    // Required field validation

    if (!name || !roll || !email) {

        showMessage(
            "Please complete all fields.",
            true
        );

        return;
    }

    // Email validation

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

        showMessage(
            "Please enter a valid email address.",
            true
        );

        emailInput.focus();

        return;
    }

    // Duplicate roll number validation

    const duplicateRoll = students.some(student =>

        student.roll.toLowerCase() ===
        roll.toLowerCase() &&

        student.id !== editingId
    );

    if (duplicateRoll) {

        showMessage(
            "This roll number already exists.",
            true
        );

        rollInput.focus();

        return;
    }

    const previousStudents = students.map(
        student => ({ ...student })
    );

    // Update existing student

    if (editingId !== null) {

        const existing = students.find(
            student => student.id === editingId
        );

        if (!existing) {

            showMessage(
                "Student record not found.",
                true
            );

            resetForm();

            return;
        }

        existing.name = name;

        existing.roll = roll;

        existing.email = email;

    } else {

        // Add new student

        /** @type {string} */
        const newId = (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        )
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

        students.push({

            id: newId,

            name: name,

            roll: roll,

            email: email
        });
    }

    if (!saveStudents()) {

        students = previousStudents;

        renderStudents();

        return;
    }

    const message = editingId !== null
        ? "Student updated successfully."
        : "Student added successfully.";

    resetForm();

    renderStudents();

    showMessage(message);
});


// ==========================================
// 13. LIVE SEARCH
// ==========================================

searchInput.addEventListener(
    "input",
    renderStudents
);


// ==========================================
// 14. SORT STUDENTS
// ==========================================

sortOrder.addEventListener(
    "change",
    renderStudents
);


// ==========================================
// 15. CLEAR SEARCH
// ==========================================

clearSearch.addEventListener("click", () => {

    searchInput.value = "";

    renderStudents();

    searchInput.focus();
});


// ==========================================
// 16. CANCEL EDITING
// ==========================================

cancelEdit.addEventListener("click", () => {

    resetForm();

    showMessage(
        "Editing cancelled."
    );
});


// ==========================================
// 17. EXPORT STUDENTS TO CSV
// ==========================================

exportCSV.addEventListener("click", () => {

    if (students.length === 0) {

        showMessage(
            "There are no student records to export.",
            true
        );

        return;
    }

    const headers = [
        "Student Name",
        "Roll Number",
        "Email Address"
    ];

    const rows = students.map(student => [

        student.name,
        student.roll,
        student.email

    ]);

    const csvContent = [
        headers,
        ...rows
    ]
        .map(row =>
            row.map(escapeCSV).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "student-records.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showMessage(
        "Student records exported successfully."
    );
});


// ==========================================
// 18. INITIALIZE APPLICATION
// ==========================================

renderStudents();

console.log(
    "Student Management System loaded successfully!"
);
