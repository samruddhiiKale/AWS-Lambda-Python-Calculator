
const API_URL = "https://upn9vulvz7.execute-api.ap-south-1.amazonaws.com/prod/calculate";

const resultEl = document.getElementById("result");
const expressionEl = document.getElementById("expression");
const statusEl = document.getElementById("status");

let current = "0";
let first = null;
let operation = null;
let waiting = false;

function show() {
  resultEl.textContent = current;
}

function status(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "status " + type;
}

function opLabel(op) {
  return ({
    add: "+",
    subtract: "−",
    multiply: "×",
    divide: "÷"
  })[op] || op;
}

// Send calculation request to AWS Lambda through API Gateway
async function calculate(a, b, op) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      num1: a,
      num2: b,
      operation: op
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "API request failed.");
  }

  let payload = data;

  if (typeof data.body === "string") {
    try {
      payload = JSON.parse(data.body);
    } catch (e) {
      throw new Error("Invalid response from Lambda.");
    }
  }

  if (payload.error) {
    throw new Error(payload.error);
  }

  if (payload.result === undefined) {
    throw new Error("No result received from AWS Lambda.");
  }

  return String(payload.result);
}

// Handle calculator button clicks
document.querySelector(".keys").addEventListener("click", async e => {

  const btn = e.target.closest("button");

  if (!btn) return;

  // Number buttons
  if (btn.dataset.digit !== undefined) {
    const d = btn.dataset.digit;

    current = (waiting || current === "0")
      ? d
      : current + d;

    waiting = false;
    show();
    return;
  }

  // Decimal button
  if (btn.dataset.action === "decimal") {
    if (waiting) {
      current = "0.";
      waiting = false;
    } else if (!current.includes(".")) {
      current += ".";
    }

    show();
    return;
  }

  // Clear button
  if (btn.dataset.action === "clear") {
    current = "0";
    first = null;
    operation = null;
    waiting = false;

    expressionEl.textContent = "Ready";
    show();
    status("Cleared.");
    return;
  }

  // Delete button
  if (btn.dataset.action === "delete") {
    current = current.length > 1
      ? current.slice(0, -1)
      : "0";

    show();
    return;
  }

  // Arithmetic operators
  if (btn.dataset.op) {
    first = Number(current);
    operation = btn.dataset.op;
    waiting = true;

    expressionEl.textContent =
      current + " " + opLabel(operation);

    return;
  }

  // Equals button
  if (btn.dataset.action === "equals") {

    if (first === null || !operation) return;

    const a = first;
    const b = Number(current);
    const op = operation;

    expressionEl.textContent =
      `${a} ${opLabel(op)} ${b} =`;

    status("Sending calculation to AWS Lambda...");

    btn.disabled = true;

    try {
      current = await calculate(a, b, op);

      show();

      status(
        "Calculation completed by AWS Lambda.",
        "success"
      );

    } catch (err) {
      status(err.message, "error");

    } finally {
      btn.disabled = false;
      first = null;
      operation = null;
      waiting = true;
    }
  }
});

show();
