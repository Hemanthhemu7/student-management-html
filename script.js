

/**
 * Student Management System
 * Complete JavaScript Code
*/

const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const totalStudents = document.getElementById("totalStudents");
const clearSearch = document.getElementById("clearSearch");
const sortOrder = document.getElementById("sortOrder");
const studentsFound = document.getElementById("studentsFound");
const exportCSV = document.getElementById("exportCSV");

// Load saved students
/** @type {Student[]} */
let students = JSON.parse(localStorage.getItem("students")) || [];

let editingId = null;

// Save students to Local Storage
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Display students
function displayStudents(searchValue = "") {

    studentList.innerHTML = "";

    // Update total student count
    totalStudents.textContent = students.length;

    // Sort students by name
    /** @type {Student[]} */
    const sortedStudents = [...students].sort(function(a, b) {

        if (sortOrder.value === "asc") {
            return a.name.localeCompare(b.name);
        } else {
            return b.name.localeCompare(a.name);
        }

    });

    // Display matching students
    sortedStudents.forEach(function(student) {

        // Search by name, roll number or email
        const matches =
            student.name.toLowerCase().includes(searchValue) ||
            student.roll.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue);

        if (!matches) {
            return;
        }

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const rollCell = document.createElement("td");
        rollCell.textContent = student.roll;

        const emailCell = document.createElement("td");
        emailCell.textContent = student.email;

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", function() {

            document.getElementById("name").value = student.name;
            document.getElementById("roll").value = student.roll;
            document.getElementById("email").value = student.email;

            editingId = student.id;

            studentForm.querySelector("button").textContent =
                "Update Student";
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete this student?"
            );

            if (!confirmDelete) {
                return;
            }

            // Remove student
            students = students.filter(function(item) {
                return item.id !== student.id;
            });

            // Reset form if deleting the student being edited
            if (editingId === student.id) {

                editingId = null;
                studentForm.reset();

                studentForm.querySelector("button").textContent =
                    "Add Student";
            }

            saveStudents();

            displayStudents(searchInput.value.toLowerCase().trim());
        });

        // Action column
        const actionCell = document.createElement("td");

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        // Add cells to row
        row.appendChild(nameCell);
        row.appendChild(rollCell);
        row.appendChild(emailCell);
        row.appendChild(actionCell);

        studentList.appendChild(row);
    });

    // Find matching students
    const visibleStudents = sortedStudents.filter(function(student) {

        return student.name.toLowerCase().includes(searchValue) ||
            student.roll.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue);

    });

    // Update students found counter
    studentsFound.textContent =
        "Students Found: " + visibleStudents.length;

    // Show message when no students are found
    if (visibleStudents.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No students found!";
        cell.style.textAlign = "center";

        row.appendChild(cell);
        studentList.appendChild(row);
    }
}

// Add or Update Student
studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const email = document.getElementById("email").value.trim();

    // Check duplicate roll number
    const duplicateRoll = students.some(function(student) {

        return student.roll.toLowerCase() === roll.toLowerCase()
            && student.id !== editingId;

    });

    if (duplicateRoll) {
        alert("This roll number already exists!");
        return;
    }

    if (editingId !== null) {

        // Update existing student
        const student = students.find(function(item) {
            return item.id === editingId;
        });

        if (student) {
            student.name = name;
            student.roll = roll;
            student.email = email;
        }

        editingId = null;

        studentForm.querySelector("button").textContent =
            "Add Student";

    } else {

        // Add new student
        /** @type {Student} */
        const newStudent = {
            id: Date.now(),
            name: name,
            roll: roll,
            email: email
        };

        students.push(newStudent);
    }

    saveStudents();

    studentForm.reset();

    displayStudents(searchInput.value.toLowerCase().trim());
});

// Search students
searchInput.addEventListener("input", function() {

    const searchValue = searchInput.value.toLowerCase().trim();

    displayStudents(searchValue);
});

// Clear search
clearSearch.addEventListener("click", function() {

    searchInput.value = "";

    displayStudents();

});

// Change sorting order
sortOrder.addEventListener("change", function() {

    displayStudents(searchInput.value.toLowerCase().trim());

});

// Export students to CSV preview
exportCSV.addEventListener("click", function() {

    if (students.length === 0) {
        alert("No students available to export!");
        return;
    }

    // CSV heading
    let csv = "Name,Roll Number,Email\n";

    // Add student records
    students.forEach(function(student) {

        const name = '"' + student.name.replace(/"/g, '""') + '"';
        const roll = '"' + student.roll.replace(/"/g, '""') + '"';
        const email = '"' + student.email.replace(/"/g, '""') + '"';

        csv += name + "," + roll + "," + email + "\n";

    });

    // Remove previous CSV preview
    const oldPreview = document.getElementById("csvPreview");

    if (oldPreview) {
        oldPreview.remove();
    }

    // Create CSV preview
    const preview = document.createElement("div");
    preview.id = "csvPreview";

    preview.style.backgroundColor = "#ffffff";
    preview.style.padding = "20px";
    preview.style.margin = "20px 0";
    preview.style.borderRadius = "12px";

    const heading = document.createElement("h2");
    heading.textContent = "Your Student CSV Data";

    const instructions = document.createElement("p");
    instructions.textContent =
        "Select and copy the CSV data below.";

    const textarea = document.createElement("textarea");
    textarea.value = csv;
    textarea.rows = 10;
    textarea.style.width = "100%";
    textarea.style.boxSizing = "border-box";
    textarea.style.padding = "12px";

    const closeButton = document.createElement("button");
    closeButton.textContent = "Close CSV Preview";
    closeButton.type = "button";

    closeButton.addEventListener("click", function() {
        preview.remove();
    });

    preview.appendChild(heading);
    preview.appendChild(instructions);
    preview.appendChild(textarea);
    preview.appendChild(closeButton);

    document.body.appendChild(preview);

    textarea.focus();
    textarea.select();

});

// Display saved students when app opens
displayStudents();
