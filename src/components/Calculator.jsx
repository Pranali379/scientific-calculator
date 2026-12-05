
import { useState, useEffect } from "react";
import { evaluate } from "mathjs";
import "./Calculator.css";

function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [angleMode, setAngleMode] = useState("DEG");
  const [history, setHistory] = useState([]);

  const buttons = [
    { label: "AC", type: "clear" },
    { label: "DEL", type: "delete" },
    { label: "(", value: "(" },
    { label: ")", value: ")" },
    { label: "%", value: "%" },
    { label: "÷", value: "/" },

    { label: "sin", value: "sin(" },
    { label: "cos", value: "cos(" },
    { label: "tan", value: "tan(" },
    { label: "√", value: "sqrt(" },
    { label: "x²", value: "^2" },
    { label: "×", value: "*" },

    { label: "log", value: "log10(" },
    { label: "ln", value: "log(" },
    { label: "xʸ", value: "^" },
    { label: "n!", value: "!" },
    { label: "π", value: "pi" },
    { label: "−", value: "-" },

    { label: "e", value: "e" },
    { label: "1/x", type: "reciprocal" },
    { label: "7", value: "7", type: "number" },
    { label: "8", value: "8", type: "number" },
    { label: "9", value: "9", type: "number" },
    { label: "+", value: "+" },

    { label: "Ans", type: "answer" },
    { label: "4", value: "4", type: "number" },
    { label: "5", value: "5", type: "number" },
    { label: "6", value: "6", type: "number" },
    { label: "1", value: "1", type: "number" },
    { label: "2", value: "2", type: "number" },

    { label: "3", value: "3", type: "number" },
    { label: "0", value: "0", type: "number" },
    { label: ".", value: "." },
    { label: "00", value: "00" },
    { label: "=", type: "equals" },
  ];

  const handleButton = (button) => {
    switch (button.type) {
      case "clear":
        setExpression("");
        setResult("");
        break;

      case "delete":
        setExpression((prev) => prev.slice(0, -1));
        break;

      case "equals":
        calculate();
        break;

      case "reciprocal":
        if (expression) {
          setExpression(`1/(${expression})`);
        }
        break;

      case "answer":
        if (result !== "") {
          setExpression(result.toString());
        }
        break;

      default:
        setExpression((prev) => prev + button.value);
    }
  };

  const calculate = () => {
    if (!expression.trim()) return;

    try {
      const toRadians = (x) =>
        angleMode === "DEG" ? (x * Math.PI) / 180 : x;

      const fromRadians = (x) =>
        angleMode === "DEG" ? (x * 180) / Math.PI : x;

      const scope = {
        sin: (x) => Math.sin(toRadians(x)),
        cos: (x) => Math.cos(toRadians(x)),
        tan: (x) => Math.tan(toRadians(x)),
        asin: (x) => fromRadians(Math.asin(x)),
        acos: (x) => fromRadians(Math.acos(x)),
        atan: (x) => fromRadians(Math.atan(x)),
      };

      const answer = evaluate(expression, scope);

      if (typeof answer !== "number" || !Number.isFinite(answer)) {
        throw new Error("Invalid result");
      }

      const formatted = Number(answer.toPrecision(12));

      setResult(formatted.toString());
      setHistory((prev) =>
        [{ expression, result: formatted.toString() }, ...prev].slice(0, 5)
      );
    } catch {
      setResult("Error");
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (/^[0-9.+\-*/()%!^]$/.test(event.key)) {
        setExpression((prev) => prev + event.key);
      } else if (event.key === "Enter") {
        event.preventDefault();
        calculate();
      } else if (event.key === "Backspace") {
        setExpression((prev) => prev.slice(0, -1));
      } else if (event.key === "Escape") {
        setExpression("");
        setResult("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expression, angleMode]);

  return (
    <div className="calculator-container">
      <div className="calculator">

        <div className="calculator-header">
          <div>
            <h2>SCIENTIFIC CALCULATOR</h2>
            <p>Precision at your fingertips</p>
          </div>

          <button
            className="mode-button"
            onClick={() =>
              setAngleMode((prev) => (prev === "DEG" ? "RAD" : "DEG"))
            }
          >
            {angleMode}
          </button>
        </div>

        <div className="display">
          <div className="expression">
            {expression || "0"}
          </div>
          <div className="result">
            {result !== "" ? `= ${result}` : " "}
          </div>
        </div>

        <div className="button-grid">
          {buttons.map((button, index) => (
            <button
              key={index}
              className={`calc-button ${button.type || ""} ${
                ["+", "-", "*", "/"].includes(button.value)
                  ? "operator"
                  : ""
              }`}
              onClick={() => handleButton(button)}
            >
              {button.label}
            </button>
          ))}
        </div>

        <div className="calculator-footer">
          <span>Scientific Mode</span>
          <span>DEG / RAD</span>
          <span>React Calculator</span>
        </div>

        {history.length > 0 && (
          <div className="history">
            <div className="history-header">
  <h3>Recent Calculations</h3>
  <button
    className="clear-history"
    onClick={() => setHistory([])}
  >
    Clear History
  </button>
</div>
            {history.map((item, index) => (
           <div
  className="history-item"
  key={index}
  onClick={() => {
    setExpression(item.expression);
    setResult(item.result);
  }}
  title="Click to reuse this calculation"
>
  <span>{item.expression}</span>
  <strong>{item.result}</strong>
</div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Calculator;