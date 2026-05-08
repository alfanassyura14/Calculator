const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const keysEl = document.getElementById("keys");

let expression = "";
let justEvaluated = false;

function formatForDisplay(input) {
  return input
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−");
}

function normalizePercent(input) {
  return input.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
}

function sanitizeExpression(input) {
  return input.replace(/[^0-9+\-*/.%()]/g, "");
}

function evaluateExpression(rawExpr) {
  const safe = sanitizeExpression(normalizePercent(rawExpr));

  if (!safe) {
    return "0";
  }

  // Guard against malformed operator chains that can break evaluation.
  if (/([+\-*/.]){2,}$/.test(safe)) {
    return "Error";
  }

  try {
    const value = Function(`"use strict"; return (${safe})`)();

    if (typeof value !== "number" || !Number.isFinite(value)) {
      return "Error";
    }

    return Number(value.toFixed(10)).toString();
  } catch {
    return "Error";
  }
}

function updateDisplay(preview = true) {
  expressionEl.textContent = expression ? formatForDisplay(expression) : "0";

  if (!preview) {
    return;
  }

  if (!expression) {
    resultEl.textContent = "0";
    return;
  }

  const previewResult = evaluateExpression(expression);
  resultEl.textContent = previewResult;
}

function appendValue(value) {
  if (justEvaluated && /\d|\./.test(value)) {
    expression = "";
  }

  justEvaluated = false;
  expression += value;
  updateDisplay(true);
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  updateDisplay(true);
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justEvaluated = false;
  updateDisplay(true);
}

function toggleSign() {
  if (!expression) {
    expression = "-";
    updateDisplay(true);
    return;
  }

  if (expression.startsWith("-")) {
    expression = expression.slice(1);
  } else {
    expression = `-${expression}`;
  }

  updateDisplay(true);
}

function runEquals() {
  const value = evaluateExpression(expression);
  resultEl.textContent = value;

  if (value !== "Error") {
    expression = value;
    justEvaluated = true;
    expressionEl.textContent = formatForDisplay(expression);
  }
}

keysEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { value, action } = button.dataset;

  if (value) {
    appendValue(value);
    return;
  }

  if (action === "clear") {
    clearAll();
  } else if (action === "delete") {
    deleteLast();
  } else if (action === "plusminus") {
    toggleSign();
  } else if (action === "equals") {
    runEquals();
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key) || ["+", "-", "*", "/", ".", "%"].includes(key)) {
    appendValue(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    runEquals();
    return;
  }

  if (key === "Backspace") {
    deleteLast();
    return;
  }

  if (key === "Escape") {
    clearAll();
  }
});

updateDisplay(true);
