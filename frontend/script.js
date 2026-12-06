
// ==========================================
// QUERY PILOT - FRONTEND JAVASCRIPT
// ==========================================

// Frontend and backend are hosted on the same Render service.
// Use relative URLs instead of localhost.
const API_URL = "";

let totalQueries = 0;
let latestSQL = "";

// ==========================================
// GET HTML ELEMENTS
// ==========================================

const questionInput = document.getElementById("question-input");
const askButton = document.getElementById("ask-button");
const buttonText = document.getElementById("button-text");

const loading = document.getElementById("loading");
const errorBox = document.getElementById("error-box");
const resultsSection = document.getElementById("results-section");

// ==========================================
// SET EXAMPLE QUESTION
// ==========================================

function setQuestion(question) {
    questionInput.value = question;
    questionInput.focus();
}

// ==========================================
// SHOW ERROR
// ==========================================

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

// ==========================================
// HIDE ERROR
// ==========================================

function hideError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}

// ==========================================
// API RESPONSE HANDLER
// ==========================================

async function handleResponse(response) {
    const contentType = response.headers.get("content-type") || "";

    let data;

    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const text = await response.text();
        data = { detail: text || "Unexpected server response." };
    }

    if (!response.ok) {
        const message =
            typeof data.detail === "string"
                ? data.detail
                : JSON.stringify(data.detail || data);

        throw new Error(message || `Request failed: ${response.status}`);
    }

    return data;
}

// ==========================================
// CHECK BACKEND CONNECTION
// ==========================================

async function checkConnection() {
    const status = document.getElementById("connection-status");
    const dot = document.querySelector(".status-dot");

    try {
        const response = await fetch("/health");
        await handleResponse(response);

        if (status) {
            status.textContent = "Backend Connected";
        }

        if (dot) {
            dot.classList.add("online");
        }

    } catch (error) {
        if (status) {
            status.textContent = "Backend Offline";
        }

        if (dot) {
            dot.classList.remove("online");
        }

        console.error("Backend connection error:", error);
    }
}

// ==========================================
// ASK AI
// ==========================================

async function askAI() {
    const question = questionInput.value.trim();

    if (!question) {
        showError("Please enter a question first.");
        return;
    }

    hideError();

    resultsSection.classList.add("hidden");
    loading.classList.remove("hidden");

    askButton.disabled = true;
    buttonText.textContent = "Generating...";

    try {
        const response = await fetch("/api/query", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })
        });

        const data = await handleResponse(response);

        displayResults(data);

        totalQueries++;

        document.getElementById("total-queries").textContent = totalQueries;

        addHistory(question);

    } catch (error) {
        console.error("Query error:", error);

        showError(
            error.message === "Failed to fetch"
                ? "Cannot connect to the server. Please check your internet connection or try again."
                : error.message
        );

    } finally {
        loading.classList.add("hidden");

        askButton.disabled = false;

        buttonText.textContent = "✦ Generate SQL";
    }
}

// ==========================================
// DISPLAY RESULTS
// ==========================================

function displayResults(data) {
    latestSQL = data.sql_query || "";

    document.getElementById("sql-output").textContent = latestSQL;

    document.getElementById("explanation-output").textContent =
        data.explanation || "No explanation provided.";

    document.getElementById("row-count").textContent =
        data.row_count ?? 0;

    document.getElementById("execution-time").textContent =
        `${data.execution_time ?? 0} sec`;

    displayTable(data.results || []);

    resultsSection.classList.remove("hidden");

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// DISPLAY DATABASE TABLE
// ==========================================

function displayTable(results) {
    const table = document.getElementById("results-table");

    const thead = table.querySelector("thead");
    const tbody = table.querySelector("tbody");

    thead.replaceChildren();
    tbody.replaceChildren();

    if (!Array.isArray(results) || results.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.textContent = "No records found.";

        row.appendChild(cell);
        tbody.appendChild(row);

        return;
    }

    const columns = Object.keys(results[0]);

    // CREATE HEADER

    const headerRow = document.createElement("tr");

    columns.forEach(column => {
        const th = document.createElement("th");

        th.textContent = column;

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    // CREATE ROWS

    results.forEach(record => {
        const row = document.createElement("tr");

        columns.forEach(column => {
            const td = document.createElement("td");
            const value = record[column];

            if (value === null || value === undefined) {
                td.textContent = "NULL";
            } else if (typeof value === "object") {
                td.textContent = JSON.stringify(value);
            } else {
                td.textContent = String(value);
            }

            row.appendChild(td);
        });

        tbody.appendChild(row);
    });
}

// ==========================================
// COPY SQL
// ==========================================

async function copySQL() {
    if (!latestSQL) {
        return;
    }

    try {
        await navigator.clipboard.writeText(latestSQL);

        const button = document.querySelector(".copy-btn");

        if (button) {
            button.textContent = "Copied!";

            setTimeout(() => {
                button.textContent = "Copy SQL";
            }, 1500);
        }

    } catch (error) {
        showError("Could not copy SQL. Please copy it manually.");
    }
}

// ==========================================
// ADD QUERY HISTORY
// ==========================================

function addHistory(question) {
    const historyList = document.getElementById("history-list");

    const emptyMessage = historyList.querySelector(".empty-history");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const item = document.createElement("div");

    item.className = "history-item";

    const questionText = document.createElement("span");
    questionText.textContent = question;

    const timeText = document.createElement("span");
    timeText.textContent = new Date().toLocaleTimeString();

    item.append(questionText, timeText);

    historyList.prepend(item);
}

// ==========================================
// LOAD DATABASE SCHEMA
// ==========================================

async function loadSchema() {
    const output = document.getElementById("schema-output");

    output.textContent = "Loading database schema...";

    try {
        const response = await fetch("/api/schema");

        const data = await handleResponse(response);

        output.textContent = data.schema || "No schema found.";

    } catch (error) {
        console.error("Schema loading error:", error);

        output.textContent = error.message;
    }
}

// ==========================================
// KEYBOARD SHORTCUT
// ==========================================

questionInput.addEventListener("keydown", function(event) {
    if (event.ctrlKey && event.key === "Enter") {
        askAI();
    }
});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

checkConnection();
