const displayEl = document.getElementById("display");
const exprEl = document.getElementById("expr");
const keysEl = document.getElementById("keys");

const MAX_LEN = 18;

let current = "0"; // current input buffer
let acc = null; // accumulator number
let pendingOp = null; // "+", "-", "*", "/"
let justEvaluated = false;

function formatNumber(n) {
  if (!Number.isFinite(n)) return "Error";
  const abs = Math.abs(n);
  if ((abs !== 0 && (abs >= 1e12 || abs < 1e-6)) || String(n).length > MAX_LEN) {
    const s = n.toExponential(10);
    return s.replace(/(\.\d*?[1-9])0+e/, "$1e").replace(/\.0+e/, "e");
  }
  const s = String(n);
  if (s.length <= MAX_LEN) return s;
  return n.toPrecision(12).replace(/\.?0+$/, "");
}

function clampLen(s) {
  if (s.length <= MAX_LEN) return s;
  return s.slice(0, MAX_LEN);
}

function updateUI() {
  displayEl.textContent = clampLen(current);
  const parts = [];
  if (acc !== null) parts.push(formatNumber(acc));
  if (pendingOp) parts.push(pendingOp);
  if (acc !== null && pendingOp && !justEvaluated) parts.push(current);
  exprEl.textContent = parts.join(" ");
}

function clearAll() {
  current = "0";
  acc = null;
  pendingOp = null;
  justEvaluated = false;
  updateUI();
}

function inputDigit(d) {
  if (displayEl.textContent === "Error") clearAll();

  if (justEvaluated && acc === null && pendingOp === null) {
    current = "0";
    justEvaluated = false;
  }

  if (current === "0") current = d;
  else if (current === "-0") current = "-" + d;
  else current = clampLen(current + d);
  updateUI();
}

function inputDot() {
  if (displayEl.textContent === "Error") clearAll();

  if (justEvaluated && acc === null && pendingOp === null) {
    current = "0";
    justEvaluated = false;
  }

  if (!current.includes(".")) current = clampLen(current + ".");
  updateUI();
}

function toggleSign() {
  if (displayEl.textContent === "Error") return;
  if (current === "0") return;
  if (current.startsWith("-")) current = current.slice(1);
  else current = "-" + current;
  updateUI();
}

function backspace() {
  if (displayEl.textContent === "Error") {
    clearAll();
    return;
  }
  if (justEvaluated) return;

  if (current.length <= 1 || (current.length === 2 && current.startsWith("-"))) current = "0";
  else current = current.slice(0, -1);
  updateUI();
}

function inputPercent() {
  if (displayEl.textContent === "Error") return;
  const x = Number(current);
  if (!Number.isFinite(x)) return;
  current = formatNumber(x / 100);
  updateUI();
}

function compute(a, op, b) {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

function setOperator(op) {
  if (displayEl.textContent === "Error") return;

  const x = Number(current);
  if (!Number.isFinite(x)) return;

  if (acc === null) {
    acc = x;
  } else if (pendingOp && !justEvaluated) {
    acc = compute(acc, pendingOp, x);
    if (!Number.isFinite(acc)) {
      current = "Error";
      acc = null;
      pendingOp = null;
      justEvaluated = true;
      updateUI();
      return;
    }
  }

  pendingOp = op;
  current = "0";
  justEvaluated = false;
  updateUI();
}

function equals() {
  if (displayEl.textContent === "Error") return;
  if (pendingOp === null || acc === null) return;

  const x = Number(current);
  if (!Number.isFinite(x)) return;

  const result = compute(acc, pendingOp, x);
  if (!Number.isFinite(result)) {
    current = "Error";
    acc = null;
    pendingOp = null;
    justEvaluated = true;
    updateUI();
    return;
  }

  current = formatNumber(result);
  acc = null;
  pendingOp = null;
  justEvaluated = true;
  updateUI();
}

function handleClick(btn) {
  const digit = btn.dataset.digit;
  const op = btn.dataset.op;
  const action = btn.dataset.action;

  if (digit !== undefined) return inputDigit(digit);
  if (op) return setOperator(op);

  switch (action) {
    case "clear":
      return clearAll();
    case "dot":
      return inputDot();
    case "equals":
      return equals();
    case "sign":
      return toggleSign();
    case "percent":
      return inputPercent();
    default:
      return;
  }
}

keysEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  handleClick(btn);
});

document.addEventListener("keydown", (e) => {
  const k = e.key;

  if (k >= "0" && k <= "9") {
    e.preventDefault();
    inputDigit(k);
    return;
  }

  if (k === ".") {
    e.preventDefault();
    inputDot();
    return;
  }

  if (k === "Backspace") {
    e.preventDefault();
    backspace();
    return;
  }

  if (k === "Escape") {
    e.preventDefault();
    clearAll();
    return;
  }

  if (k === "Enter" || k === "=") {
    e.preventDefault();
    equals();
    return;
  }

  if (k === "+" || k === "-" || k === "*" || k === "/") {
    e.preventDefault();
    setOperator(k);
  }
});

clearAll();
