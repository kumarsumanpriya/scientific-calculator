let expression = "";
let isDegree = true;

const result = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");

function append(value) {
    expression += value;
    result.value = expression;
}

function clearDisplay() {
    expression = "";
    result.value = "0";
    expressionDisplay.innerText = "";
}

function deleteLast() {
    expression = expression.slice(0, -1);
    result.value = expression || "0";
}

function toggleMode() {
    isDegree = !isDegree;

    document.getElementById("mode").innerText =
        isDegree ? "DEG" : "RAD";
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Invalid factorial");
    }

    let answer = 1;

    for (let i = 2; i <= n; i++) {
        answer *= i;
    }

    return answer;
}

// Convert expression into a safe mathematical calculation
function calculateExpression(input) {

    input = input.replace(/\s/g, "");

    // Factorial
    input = input.replace(
        /(\d+(?:\.\d+)?|\([^()]*\))!/g,
        "factorial($1)"
    );

    // Scientific functions
    input = input.replace(/sin\(/g, "sin(");
    input = input.replace(/cos\(/g, "cos(");
    input = input.replace(/tan\(/g, "tan(");

    // Constants
    input = input.replace(/pi/g, "Math.PI");
    input = input.replace(/e/g, "Math.E");

    // Other functions
    input = input.replace(/sqrt\(/g, "Math.sqrt(");
    input = input.replace(/log\(/g, "Math.log10(");
    input = input.replace(/ln\(/g, "Math.log(");

    // Power
    input = input.replace(/\^/g, "**");

    // Percentage
    input = input.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    // Degree conversion
    if (isDegree) {
        input = input.replace(
            /sin\(/g,
            "Math.sin(Math.PI/180*"
        );

        input = input.replace(
            /cos\(/g,
            "Math.cos(Math.PI/180*"
        );

        input = input.replace(
            /tan\(/g,
            "Math.tan(Math.PI/180*"
        );
    } else {
        input = input.replace(/sin\(/g, "Math.sin(");
        input = input.replace(/cos\(/g, "Math.cos(");
        input = input.replace(/tan\(/g, "Math.tan(");
    }

    // Replace factorial function
    input = input.replace(
        /factorial/g,
        "factorial"
    );

    // Allow only calculator expressions
    if (!/^[0-9+\-*/().,%\sA-Za-z]+$/.test(input)) {
        throw new Error("Invalid Expression");
    }

    const allowed = [
        "Math.PI",
        "Math.E",
        "Math.sqrt",
        "Math.log10",
        "Math.log",
        "Math.sin",
        "Math.cos",
        "Math.tan",
        "factorial"
    ];

    const tokens = input.match(/[A-Za-z_][A-Za-z_0-9.]*/g) || [];

    for (const token of tokens) {
        if (!allowed.includes(token)) {
            throw new Error("Invalid Expression");
        }
    }

    const answer = Function(
        "factorial",
        '"use strict"; return (' + input + ')'
    )(factorial);

    if (!Number.isFinite(answer)) {
        throw new Error("Math Error");
    }

    return Number(answer.toPrecision(12));
}

function calculate() {

    if (!expression) return;

    try {
        const answer = calculateExpression(expression);

        expressionDisplay.innerText = expression + " =";

        result.value = answer;

        expression = String(answer);

    } catch (error) {

        result.value = "Error";

        setTimeout(() => {
            result.value = expression || "0";
        }, 1200);
    }
}

// Keyboard support
document.addEventListener("keydown", function(event) {

    if ("0123456789+-*/().%".includes(event.key)) {
        append(event.key);
    }

    else if (event.key === "Enter") {
        calculate();
    }

    else if (event.key === "Backspace") {
        deleteLast();
    }

    else if (event.key === "Escape") {
        clearDisplay();
    }

});