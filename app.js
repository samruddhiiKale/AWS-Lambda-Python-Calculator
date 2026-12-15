const API_URL = "https://upn9vulvz7.execute-api.ap-south-1.amazonaws.com/prod/calculate";

const resultEl = document.getElementById("result");
const expressionEl = document.getElementById("expression");
const statusEl = document.getElementById("status");
const keysEl = document.querySelector(".keys");

let current = "0";
let first = null;
let operation = null;
let waiting = false;

function show() {
    resultEl.textContent = current;
}

function setStatus(message, type = "") {
    statusEl.textContent = message;
    statusEl.className = "status " + type;
}

function opLabel(op) {
    return {
        add: "+",
        subtract: "−",
        multiply: "×",
        divide: "÷"
    }[op] || op;
}

// Call AWS Lambda through API Gateway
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

    const text = await response.text();

    let data;

    try {
        data = JSON.parse(text);
    } catch {
        throw new Error("Invalid response from AWS API.");
    }

    if (!response.ok) {
        throw new Error(
            data.error || data.message || "API request failed."
        );
    }

    // Handle Lambda proxy response
    let payload = data;

    if (typeof data.body === "string") {
        try {
            payload = JSON.parse(data.body);
        } catch {
            throw new Error("Invalid Lambda response body.");
        }
    } else if (data.body && typeof data.body === "object") {
        payload = data.body;
    }

    if (payload.error) {
        throw new Error(payload.error);
    }

    if (payload.result === undefined || payload.result === null) {
        throw new Error("Result not received from Lambda.");
    }

    return String(payload.result);
}

// Calculator button handling
keysEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");

    if (!btn || btn.disabled) return;

    // Number input
    if (btn.dataset.digit !== undefined) {
        const digit = btn.dataset.digit;

        current = waiting || current === "0"
            ? digit
            : current + digit;

        waiting = false;
        show();
        return;
    }

    // Decimal input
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

    // Clear
    if (btn.dataset.action === "clear") {
        current = "0";
        first = null;
        operation = null;
        waiting = false;

        expressionEl.textContent = "Ready";
        show();
        setStatus("Cleared.");
        return;
    }

    // Delete
    if (btn.dataset.action === "delete") {
        if (waiting) return;

        current = current.length > 1
            ? current.slice(0, -1)
            : "0";

        show();
        return;
    }

    // Select operation
    if (btn.dataset.op) {
        first = Number(current);
        operation = btn.dataset.op;
        waiting = true;

        expressionEl.textContent =
            current + " " + opLabel(operation);

        setStatus("Enter the next number.");
        return;
    }

    // Calculate result
    if (btn.dataset.action === "equals") {
        if (first === null || !operation) return;

        const a = first;
        const b = Number(current);
        const op = operation;

        if (op === "divide" && b === 0) {
            setStatus("Cannot divide by zero.", "error");
            return;
        }

        expressionEl.textContent =
            `${a} ${opLabel(op)} ${b} =`;

        setStatus("Connecting to AWS Lambda...");

        btn.disabled = true;

        try {
            const answer = await calculate(a, b, op);

            current = answer;
            show();

            setStatus(
                "Calculation successful! Powered by AWS Lambda.",
                "success"
            );

        } catch (error) {
            console.error("Calculator API error:", error);
            setStatus(error.message, "error");

        } finally {
            btn.disabled = false;
            first = null;
            operation = null;
            waiting = true;
        }
    }
});

show();
setStatus("Ready to calculate.");
