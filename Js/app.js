//  Student Registration System
//  Features:
//  Add, edit, delete student records
//  Name: only letters & spaces
//  Student ID: numbers only, positive
//  Email: valid email format
//  Contact: numbers only
//  Prevent empty rows
//  Dynamic vertical scrollbar

(function () {
  const LS_KEY = "students";
  const form = document.getElementById("student-form");
  const nameInput = document.getElementById("name");
  const idInput = document.getElementById("studentId");
  const emailInput = document.getElementById("email");
  const contactInput = document.getElementById("contact");
  const submitBtn = document.getElementById("submit-btn");
  const resetBtn = document.getElementById("reset-btn");

  const tbody = document.getElementById("students-tbody");
  const emptyState = document.getElementById("empty-state");
  const status = document.getElementById("status");
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // keeps in sync with local storage
  let students = loadFromStorage();
  let editingId = null;

  render();

  // Event Listeners
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Trim values for clean validation
    const name = nameInput.value.trim();
    const studentId = idInput.value.trim();
    const email = emailInput.value.trim();
    const contact = contactInput.value.trim();

    // Validate inputs and shows contextual error messages
    const isValid = validateAll({ name, studentId, email, contact });
    if (!isValid) return;

    // Prevent empty row
    if (!name || !studentId || !email || !contact) {
      announce("All fields are required.");
      return;
    }

    // Duplicate check on studentId
    const duplicate = students.some(
      (s) => s.studentId === studentId && s.studentId !== editingId
    );
    if (duplicate) {
      setError("id-error", "Student ID already exists. Use a unique ID.");
      idInput.focus();
      return;
    }

    if (editingId === null) {
      // Add new student
      students.push({ name, studentId, email, contact });
      announce("Student added.");
    } else {
      // Update existing
      const idx = students.findIndex((s) => s.studentId === editingId);
      if (idx !== -1) {
        students[idx] = { name, studentId, email, contact };
        announce("Student updated.");
      }
      // Exit edit mode
      editingId = null;
      submitBtn.textContent = "Add Student";
    }

    saveToStorage(students);
    render();
    form.reset();
    nameInput.focus();
  });

  resetBtn.addEventListener("click", () => {
    clearErrors();
    // If user cancels editing, reset mode
    if (editingId !== null) {
      editingId = null;
      submitBtn.textContent = "Add Student";
      announce("Edit cancelled.");
    }
  });

  // Event delegation for Edit/Delete buttons
  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const sid = btn.dataset.id;

    if (action === "edit") {
      startEdit(sid);
    } else if (action === "delete") {
      const student = students.find((s) => s.studentId === sid);
      if (!student) return;
      const ok = confirm(`Delete record for ${student.name} (ID: ${sid})?`);
      if (!ok) return;
      students = students.filter((s) => s.studentId !== sid);
      saveToStorage(students);
      render();
      announce("Student deleted.");
    }
  });

  // Functions

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveToStorage(data) {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  }

  function render() {
    // Toggle empty state & table visibility
    if (students.length === 0) {
      emptyState.style.display = "block";
    } else {
      emptyState.style.display = "none"; 
    }

    tbody.innerHTML = "";
    const frag = document.createDocumentFragment();

    students.forEach((s) => {
      const tr = document.createElement("tr");

      const tdName = document.createElement("td");
      tdName.textContent = s.name;
      tr.appendChild(tdName);

      const tdId = document.createElement("td");
      tdId.textContent = s.studentId;
      tr.appendChild(tdId);

      const tdEmail = document.createElement("td");
      tdEmail.textContent = s.email;
      tr.appendChild(tdEmail);

      const tdContact = document.createElement("td");
      tdContact.textContent = s.contact;
      tr.appendChild(tdContact);

      const tdActions = document.createElement("td");
      tdActions.innerHTML = `
        <div style="display:flex; gap:8px;">
          <button class="btn edit" data-action="edit" data-id="${s.studentId}" aria-label="Edit ${s.name} (ID: ${s.studentId})">Edit</button>
          <button class="btn delete" data-action="delete" data-id="${s.studentId}" aria-label="Delete ${s.name} (ID: ${s.studentId})">Delete</button>
        </div>
      `;
      tr.appendChild(tdActions);

      frag.appendChild(tr);
    });

    tbody.appendChild(frag);
  }

  function startEdit(studentId) {
    const s = students.find((x) => x.studentId === studentId);
    if (!s) return;

    // Fill form with existing values
    nameInput.value = s.name;
    idInput.value = s.studentId;
    emailInput.value = s.email;
    contactInput.value = s.contact;

    editingId = studentId;
    submitBtn.textContent = "Update Student";
    clearErrors();
    announce(`Editing record for ${s.name} (ID: ${s.studentId}).`);
    nameInput.focus();
  }

  function setError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }

  function clearErrors() {
    ["name-error", "id-error", "email-error", "contact-error"].forEach((i) =>
      setError(i, "")
    );
  }

  function validateAll({ name, studentId, email, contact }) {
    clearErrors();
    let ok = true;

    // Name
    const nameOk = /^[A-Za-z\s]+$/.test(name);
    if (!nameOk) {
      setError("name-error", "Only letters and spaces allowed.");
      ok = false;
    }

    // Student ID
    const idOk = /^\d+$/.test(studentId) && Number(studentId) > 0;
    if (!idOk) {
      setError("id-error", "Use a positive number.");
      ok = false;
    }

    // Email
    const emailOk = /^\S+@\S+\.\S+$/.test(email);
    if (!emailOk) {
      setError("email-error", "Enter a valid email address.");
      ok = false;
    }

    // Contact
    const contactOk = /^\d+$/.test(contact);
    if (!contactOk) {
      setError("contact-error", "Digits only.");
      ok = false;
    }

    return ok;
  }

  function announce(msg) {
    if (!status) return;
    status.textContent = msg;
  }
})();