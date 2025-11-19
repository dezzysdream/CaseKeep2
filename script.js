document.addEventListener("DOMContentLoaded", () => {
  console.log("CaseKeep JS loaded ✅");

  // Add class to trigger panel fade-in
  setTimeout(() => {
    document.body.classList.add("page-loaded");
  }, 50);

  // --- Data layer ---

  // Load cases from localStorage, or start with an empty list
  let cases = JSON.parse(localStorage.getItem("casekeep_cases") || "[]");

  // Save helper
  function saveCases() {
    localStorage.setItem("casekeep_cases", JSON.stringify(cases));
  }

  // --- DOM references ---
  const form = document.getElementById("case-form");
  const tableBody = document.querySelector("#cases-table tbody");
  const searchInput = document.getElementById("search-text");
  const classFilter = document.getElementById("class-filter");
  const saveButton = form.querySelector("button[type='submit']");

  if (!form || !tableBody || !searchInput || !classFilter) {
    console.error(
      "One or more DOM elements not found. Check your IDs in the HTML."
    );
    return;
  }

  // --- Event: add / edit case ---
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Little pulse on the button
    if (saveButton) {
      saveButton.classList.add("save-pulse");
      setTimeout(() => saveButton.classList.remove("save-pulse"), 250);
    }

    const newCase = {
      id: crypto.randomUUID(), // fine in modern browsers
      name: document.getElementById("case-name").value.trim(),
      course: document.getElementById("case-class").value.trim(),
      topic: document.getElementById("case-topic").value.trim(),
      difficulty:
        Number(document.getElementById("case-difficulty").value) || 3,
      tags: document
        .getElementById("case-tags")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: document.getElementById("case-notes").value.trim(),
      createdAt: new Date().toISOString(),
    };

    // quick validation
    if (!newCase.name) {
      alert("Case name is required.");
      return;
    }

    cases.push(newCase);
    saveCases();
    form.reset();
    document.getElementById("case-difficulty").value = 3; // reset difficulty

    renderClassFilterOptions();
    // highlight the new row by passing its id
    renderTable(newCase.id);
  });

  // --- Rendering functions ---
  function renderTable(highlightId = null) {
    const searchText = searchInput.value.toLowerCase();
    const selectedClass = classFilter.value;

    tableBody.innerHTML = "";

    const filtered = cases.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchText) ||
        c.topic.toLowerCase().includes(searchText);

      const matchesClass = selectedClass === "" || c.course === selectedClass;
      return matchesSearch && matchesClass;
    });

    for (const c of filtered) {
      const tr = document.createElement("tr");

      // if this is the newly added case, tag it for animation
      if (c.id === highlightId) {
        tr.classList.add("case-row-new");
      }

      tr.innerHTML = `
        <td>${c.name}</td>
        <td>${c.course || "-"}</td>
        <td>${c.topic || "-"}</td>
        <td>${"★".repeat(c.difficulty)}</td>
        <td>${c.tags
          .map((tag) => `<span class="tag-pill">${tag}</span>`)
          .join("")}</td>
        <td>
          <button data-id="${c.id}" class="delete-btn">Delete</button>
        </td>
      `;

      tableBody.appendChild(tr);
    }

    // hook up delete buttons with animation
    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const row = btn.closest("tr");

        if (!row) {
          return;
        }

        // add deleting animation class
        row.classList.add("case-row-deleting");

        // wait for animation, then actually remove & re-render
        setTimeout(() => {
          cases = cases.filter((c) => c.id !== id);
          saveCases();
          renderClassFilterOptions();
          renderTable();
        }, 220); // match CSS animation duration
      });
    });
  }

  function renderClassFilterOptions() {
    const classes = Array.from(
      new Set(cases.map((c) => c.course).filter(Boolean))
    );

    // Preserve first option ("All classes")
    classFilter.innerHTML =
      `<option value="">All classes</option>` +
      classes.map((cls) => `<option value="${cls}">${cls}</option>`).join("");
  }

  // --- Filter events ---
  searchInput.addEventListener("input", () => renderTable());
  classFilter.addEventListener("change", () => renderTable());

  // --- Initial load ---
  renderClassFilterOptions();
  renderTable();
});
