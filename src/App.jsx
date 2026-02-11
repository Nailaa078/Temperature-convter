import { useState } from "react";

function App() {
  const [temp, settemp] = useState(""); 
  const [unit, setUnit] = useState("C"); 
  const [result, setResult] = useState(null);

  const handleConvert = (e) => {
    e.preventDefault();
    const valueTemp = parseFloat(temp);
    if (isNaN(valueTemp)) {
      setResult("Please enter a valid number");
      return;
    }

    if (unit === "C") {

      const f = (temp * 9) / 5 + 32;
      setResult(`${temp}°C = ${f.toFixed()}°F`);
    } else {

      const c = ((temp - 32) * 5) / 9;
      setResult(`${temp}°F = ${c.toFixed()}°C`);
    }
  };

  const handleUnitChange = (e) => {
    setUnit(e.target.value);
    setResult(null); 
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Temperator Converter</h1>
      <form onSubmit={handleConvert}>
        <input type="text" value={temp} onChange={(e) => settemp(e.target.value)} placeholder="Enter temperature" />

        <br /><br />
        <select value={unit} onChange={handleUnitChange}>
          <option value="C">Celsius to Fahrenheit</option>
          <option value="F">Fahrenheit to Celsius</option>
        </select>
        <br /><br />
        <button type="submit">Convert</button>
      </form>
      {result && <h2>{result}</h2>}
    </div>
  );
}

export default App;
