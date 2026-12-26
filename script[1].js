/* Student Management System — CRUD, search, sorting and CSV export */
"use strict";

const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const totalStudents = document.getElementById("totalStudents");
const clearSearch = document.getElementById("clearSearch");
const sortOrder = document.getElementById("sortOrder");
const studentsFound = document.getElementById("studentsFound");
const exportCSV = document.getElementById("exportCSV");
const submitButton = document.getElementById("submitButton");
const cancelEdit = document.getElementById("cancelEdit");
const formHeading = document.getElementById("formHeading");
const formMessage = document.getElementById("formMessage");

const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const emailInput = document.getElementById("email");

const STORAGE_KEY = "students";
let students = loadStudents();
let editingId = null;

function loadStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(item => item && typeof item === "object")
      .map((item, index) => ({
        id: item.id ?? `legacy-${index}-${Date.now()}`,
        name: String(item.name ?? ""),
        roll: String(item.roll ?? ""),
        email: String(item.email ?? "")
      }));
  } catch (error) {
    console.error("Could not read saved student records:", error);
    return [];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error("Could not save student records:", error);
    showMessage("Unable to save data in this browser. Check available storage.", true);
    return false;
  }
}

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error", isError);
}

function escapeCSV(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function getFilteredStudents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const sorted = [...students].sort((a, b) => {
    const comparison = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    return sortOrder.value === "desc" ? -comparison : comparison;
  });

  if (!query) return sorted;
  return sorted.filter(student =>
    student.name.toLocaleLowerCase().includes(query) ||
    student.roll.toLocaleLowerCase().includes(query) ||
    student.email.toLocaleLowerCase().includes(query)
  );
}

function createActionButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = `action-btn ${className}`;
  button.addEventListener("click", onClick);
  return button;
}

function renderStudents() {
  const visibleStudents = getFilteredStudents();

  totalStudents.textContent = String(students.length);
  studentsFound.textContent = `Students Found: ${visibleStudents.length}`;
  studentList.replaceChildren();

  if (visibleStudents.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty-cell";
    cell.textContent = students.length === 0
      ? "No student records yet. Add your first student using the form above."
      : "No students match your search.";
    row.appendChild(cell);
    studentList.appendChild(row);
    return;
  }

  visibleStudents.forEach(student => {
    const row = document.createElement("tr");

    [student.name, student.roll, student.email].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    actionCell.className = "action-cell";

    const editButton = createActionButton("Edit", "edit-btn", () => startEdit(student.id));
    const deleteButton = createActionButton("Delete", "delete-btn", () => deleteStudent(student.id));

    actionCell.append(editButton, deleteButton);
    row.appendChild(actionCell);
    studentList.appendChild(row);
  });
}

function resetForm() {
  studentForm.reset();
  editingId = null;
  submitButton.textContent = "Add Student";
  cancelEdit.hidden = true;
  formHeading.textContent = "Add New Student";
}

function startEdit(id) {
  const student = students.find(item => String(item.id) === String(id));
  if (!student) return;

  editingId = student.id;
  nameInput.value = student.name;
  rollInput.value = student.roll;
  emailInput.value = student.email;
  submitButton.textContent = "Update Student";
  cancelEdit.hidden = false;
  formHeading.textContent = "Update Student Details";
  showMessage("You are editing a student record.");
  document.getElementById("name").focus();
  document.getElementById("studentForm").scrollIntoView({ behavior: "smooth", block: "center" });
}

function deleteStudent(id) {
  const student = students.find(item => String(item.id) === String(id));
  if (!student) return;

  const confirmed = window.confirm(`Delete the record for ${student.name}?`);
  if (!confirmed) return;

  students = students.filter(item => String(item.id) !== String(id));
  if (String(editingId) === String(id)) resetForm();

  saveStudents();
  renderStudents();
  showMessage("Student record deleted.");
}

studentForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = nameInput.value.trim().replace(/\s+/g, " ");
  const roll = rollInput.value.trim();
  const email = emailInput.value.trim();

  if (!name || !roll || !email) {
    showMessage("Please complete all fields.", true);
    return;
  }

  const duplicateRoll = students.some(student =>
    student.roll.toLocaleLowerCase() === roll.toLocaleLowerCase() &&
    String(student.id) !== String(editingId)
  );

  if (duplicateRoll) {
    showMessage("This roll number already exists. Please use a different one.", true);
    rollInput.focus();
    return;
  }

  if (editingId !== null) {
    const existing = students.find(student => String(student.id) === String(editingId));
    if (!existing) {
      showMessage("The selected student record could not be found. Please try again.", true);
      resetForm();
      return;
    }
    existing.name = name;
    existing.roll = roll;
    existing.email = email;
    showMessage("Student details updated successfully.");
  } else {
    students.push({
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      roll,
      email
    });
    showMessage("Student added successfully.");
  }

  saveStudents();
  resetForm();
  renderStudents();
});

searchInput.addEventListener("input", renderStudents);
sortOrder.addEventListener("change", renderStudents);

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  renderStudents();
  searchInput.focus();
});

cancelEdit.addEventListener("click", () => {
  resetForm();
  showMessage("Editing cancelled.");
});

exportCSV.addEventListener("click", () => {
  if (students.length === 0) {
    showMessage("There are no student records to export.", true);
    return;
  }

  const headers = ["Student Name", "Roll Number", "Email Address"];
  const rows = students.map(student => [
    student.name,
    student.roll,
    student.email
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-records.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  showMessage("Student records exported as student-records.csv.");
});

renderStudents();
