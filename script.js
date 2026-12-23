const display = document.querySelector("#display");
const keypad = document.querySelector(".keypad");

let displayValue = "0";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;
let hasError = false;

function updateDisplay() {
  display.textContent = displayValue;
  display.classList.toggle("display-error", hasError);
}

function enterDigit(digit) {
  if (hasError) {
    clearCalculator();
  }

  if (waitingForSecondOperand) {
    displayValue = digit;
    waitingForSecondOperand = false;
  } else {
    displayValue = displayValue === "0" ? digit : displayValue + digit;
  }

  updateDisplay();
}

function enterDecimal() {
  if (hasError) {
    clearCalculator();
  }

  if (waitingForSecondOperand) {
    displayValue = "0.";
    waitingForSecondOperand = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }

  updateDisplay();
}

function calculate(left, right, selectedOperator) {
  switch (selectedOperator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? null : left / right;
    default:
      return right;
  }
}

function formatResult(result) {
  if (!Number.isFinite(result)) {
    return null;
  }

  return String(Number(result.toPrecision(10)));
}

function showError() {
  displayValue = "Cannot divide by zero";
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;
  hasError = true;
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (hasError) {
    clearCalculator();
  }

  const inputValue = Number(displayValue);

  if (operator && !waitingForSecondOperand) {
    const result = calculate(firstOperand, inputValue, operator);
    const formattedResult = result === null ? null : formatResult(result);

    if (formattedResult === null) {
      showError();
      return;
    }

    displayValue = formattedResult;
    firstOperand = result;
    updateDisplay();
  } else {
    firstOperand = inputValue;
  }

  operator = nextOperator;
  waitingForSecondOperand = true;
}

function calculateResult() {
  if (!operator || waitingForSecondOperand || hasError) {
    return;
  }

  const secondOperand = Number(displayValue);
  const result = calculate(firstOperand, secondOperand, operator);
  const formattedResult = result === null ? null : formatResult(result);

  if (formattedResult === null) {
    showError();
    return;
  }

  displayValue = formattedResult;
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = true;
  updateDisplay();
}

function backspace() {
  if (hasError) {
    clearCalculator();
    return;
  }

  if (waitingForSecondOperand) {
    return;
  }

  displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : "0";
  if (displayValue === "-") {
    displayValue = "0";
  }
  updateDisplay();
}

function clearCalculator() {
  displayValue = "0";
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;
  hasError = false;
  updateDisplay();
}

function handleAction(action) {
  if (action === "clear") {
    clearCalculator();
  } else if (action === "backspace") {
    backspace();
  } else if (action === "decimal") {
    enterDecimal();
  } else if (action === "equals") {
    calculateResult();
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else {
    handleAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    event.preventDefault();
    const keyboardOperators = { "+": "+", "-": "−", "*": "×", "/": "÷" };
    chooseOperator(keyboardOperators[event.key]);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculateResult();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    backspace();
  } else if (event.key === "Escape" || event.key === "Delete") {
    clearCalculator();
  }
});

updateDisplay();
