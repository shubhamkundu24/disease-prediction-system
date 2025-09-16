import React, { useState } from "react";
import axios from "axios";

function App() {
  const [formData, setFormData] = useState({
    Pregnancies: "",
    Glucose: "",
    BloodPressure: "",
    SkinThickness: "",
    Insulin: "",
    BMI: "",
    DiabetesPedigreeFunction: "",
    Age: ""
  });

  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const features = Object.values(formData).map(Number);
      const res = await axios.post("http://127.0.0.1:5000/predict", {
        features: features
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ margin: "50px" }}>
      <h1>🩺 Diabetes Prediction</h1>
      <form onSubmit={handleSubmit}>
        {Object.keys(formData).map((key) => (
          <div key={key}>
            <label>{key}: </label>
            <input
              type="number"
              name={key}
              value={formData[key]}
              onChange={handleChange}
              required
            />
          </div>
        ))}
        <button type="submit" style={{ marginTop: "20px" }}>Predict</button>
      </form>

      {result && (
        <div style={{ marginTop: "20px" }}>
          <h2>Result:</h2>
          <p>
            Prediction: {result.prediction === 1 ? "High Risk (Diabetic)" : "Low Risk (Non-Diabetic)"}
          </p>
          <p>Probability: {result.probability}</p>
        </div>
      )}
    </div>
  );
}

export default App;
