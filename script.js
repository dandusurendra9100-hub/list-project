const exprEl = document.getElementById("expression");
const resEl = document.getElementById("result");
const degToggle = document.getElementById("degToggle");
const keys = document.querySelectorAll("button[data-val]");
let expression = "";
let lastAns = "0";

function render() {
  exprEl.textContent = expression || "0";
}

function safeEval(raw) {
  let s = raw.replace(/×/g, "*").replace(/÷/g, "/");
  s = s.replace(/(\\d+(?:\\.\\d+)?)%/g, "($1/100)");
  s = s.replace(/\^/g, "**");
  s = s.replace(/\bPI\b/gi, "Math.PI");
  s = s.replace(/\be\b/g, "Math.E");
  s = s.replace(/\bln\(/g, "Math.log(");
  s = s.replace(/\blog10\(/g, "Math.log10(");
  s = s.replace(/\blog\(/g, "Math.log10(");
  s = s.replace(/\bsqrt\(/g, "Math.sqrt(");
  s = s.replace(/(\d+\.?\d*|\([^()]*\))!/g, "factorial($1)");

  const helpers = `
    const factorial = (n) => {
      n = Number(n);
      if (!Number.isFinite(n) || n < 0) throw "Invalid factorial";
      if (Math.floor(n) !== n) throw "Factorial only for integers";
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    };
    const deg2rad = (d) => (d * Math.PI / 180);
    const sin = (v) => ${degToggle.checked ? "Math.sin(deg2rad(v))" : "Math.sin(v)"};
    const cos = (v) => ${degToggle.checked ? "Math.cos(deg2rad(v))" : "Math.cos(v)"};
    const tan = (v) => ${degToggle.checked ? "Math.tan(deg2rad(v))" : "Math.tan(v)"};
  `;

  const fn = new Function(helpers + "return (" + s + ");");
  return fn();
}

function computeAndShow() {
  if (!expression) return;
  try {
    let val = safeEval(expression);
    resEl.textContent = String(val);
    lastAns = String(val);
  } catch {
    resEl.textContent = "Error";
  }
}

keys.forEach((k) =>
  k.addEventListener("click", () => {
    const v = k.dataset.val;
    if (k.id === "pi") {
      expression += "PI";
      render();
      computeAndShow();
      return;
    }
    if (k.id === "equals") return;
    if (k.id === "ans") {
      expression += lastAns;
      render();
      computeAndShow();
      return;
    }
    expression += v;
    render();
    computeAndShow();
  })
);

document.getElementById("equals").addEventListener("click", () => {
  try {
    const val = safeEval(expression);
    resEl.textContent = String(val);
    expression = String(val);
    render();
  } catch {
    resEl.textContent = "Error";
  }
});

document.getElementById("clear").addEventListener("click", () => {
  expression = "";
  render();
  resEl.textContent = "0";
});
document.getElementById("allclear").addEventListener("click", () => {
  expression = "";
  resEl.textContent = "0";
  lastAns = "0";
  render();
});
document.getElementById("back").addEventListener("click", () => {
  expression = expression.slice(0, -1);
  render();
  computeAndShow();
});

window.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    ev.preventDefault();
    document.getElementById("equals").click();
  }
  if (ev.key === "Backspace") {
    ev.preventDefault();
    document.getElementById("back").click();
  }
  const key = ev.key;
  if (/^[0-9.]$/.test(key)) {
    expression += key;
    render();
    computeAndShow();
  }
  if (["+","-","*","/","^","%","(",")"].includes(key)) {
    expression += key;
    render();
  }
});

render();
computeAndShow();
