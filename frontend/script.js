
const API_URL = "http://127.0.0.1:8000";

let totalQueries = 0;
let latestSQL = "";


// GET ELEMENTS

const questionInput = document.getElementById("question-input");
const askButton = document.getElementById("ask-button");
const buttonText = document.getElementById("button-text");

const loading = document.getElementById("loading");
const errorBox = document.getElementById("error-box");

const resultsSection = document.getElementById("results-section");


// SET EXAMPLE QUESTION

function setQuestion(question) {
    questionInput.value = question;
    questionInput.focus();
}


// SHOW ERROR

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}


// HIDE ERROR

function hideError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}


// CHECK BACKEND CONNECTION

async function checkConnection() {

    const status = document.getElementById("connection-status");
    const dot = document.querySelector(".status-dot");

    try {
        const response = await fetch(`${API_URL}/health`);

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        status.textContent = "Backend Connected";
        dot.classList.add("online");

    } catch (error) {

        status.textContent = "Backend Offline";
        dot.classList.remove("online");

    }
}


// ASK AI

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

        const response = await fetch(
            `${API_URL}/api/query`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    question: question
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            const message =
                typeof data.detail === "string"
                    ? data.detail
                    : JSON.stringify(data.detail || data);

            throw new Error(message || "Query failed");
        }

        // DISPLAY RESULTS

        displayResults(data);

        // UPDATE QUERY COUNT

        totalQueries++;

        document.getElementById("total-queries")
            .textContent = totalQueries;

        // ADD TO HISTORY

        addHistory(question);

    } catch (error) {

        showError(error.message || "Something went wrong.");

    } finally {

        loading.classList.add("hidden");

        askButton.disabled = false;

        buttonText.textContent = "✦ Generate SQL";

    }
}


// DISPLAY RESULTS

function displayResults(data) {

    latestSQL = data.sql_query || "";

    // SQL QUERY

    document.getElementById("sql-output")
        .textContent = latestSQL;

    // EXPLANATION

    document.getElementById("explanation-output")
        .textContent = data.explanation || "No explanation provided.";

    // ROW COUNT

    document.getElementById("row-count")
        .textContent = data.row_count ?? 0;

    // EXECUTION TIME

    document.getElementById("execution-time")
        .textContent = `${data.execution_time ?? 0} sec`;

    // TABLE RESULTS

    displayTable(data.results || []);

    // SHOW RESULT SECTION

    resultsSection.classList.remove("hidden");

    // SCROLL TO RESULTS

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// DISPLAY DATABASE TABLE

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

    // GET COLUMN NAMES

    const columns = Object.keys(results[0]);

    // CREATE TABLE HEADER

    const headerRow = document.createElement("tr");

    columns.forEach(column => {

        const th = document.createElement("th");

        th.textContent = column;

        headerRow.appendChild(th);

    });

    thead.appendChild(headerRow);


    // CREATE TABLE BODY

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


// COPY SQL

async function copySQL() {

    if (!latestSQL) {
        return;
    }

    try {

        await navigator.clipboard.writeText(latestSQL);

        const button = document.querySelector(".copy-btn");

        button.textContent = "Copied!";

        setTimeout(() => {
            button.textContent = "Copy SQL";
        }, 1500);

    } catch (error) {

        showError("Could not copy SQL. Please copy it manually.");

    }

}


// ADD QUERY HISTORY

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


// LOAD DATABASE SCHEMA

async function loadSchema() {

    const output = document.getElementById("schema-output");

    output.textContent = "Loading database schema...";

    try {

        const response = await fetch(`${API_URL}/api/schema`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Could not load schema");
        }

        output.textContent = data.schema || "No schema found.";

    } catch (error) {

        output.textContent = error.message;

    }

}


// KEYBOARD SHORTCUT

questionInput.addEventListener("keydown", function(event) {

    if (event.ctrlKey && event.key === "Enter") {
        askAI();
    }

});


// INITIALIZE APPLICATION

checkConnection();
