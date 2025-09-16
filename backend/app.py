from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
from pymongo import MongoClient
from datetime import datetime

# Init Flask app
app = Flask(__name__)
CORS(app)

# Load trained model
with open("model.pkl", "rb") as f:
    model = pickle.load(f)

# MongoDB connection
client = MongoClient("mongodb://localhost:27017/")  # Local MongoDB
db = client["healthcare_db"]
collection = db["patients"]

@app.route("/")
def home():
    return "Healthcare ML API is running 🚑"

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json  
        features = np.array([data["features"]])  

        prediction = model.predict(features)[0]
        probability = model.predict_proba(features)[0][1]  

        result = {
            "prediction": int(prediction),
            "probability": round(float(probability), 2),
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

        # Save to MongoDB
        patient_record = {
            "features": data["features"],
            "prediction": result["prediction"],
            "probability": result["probability"],
            "timestamp": result["timestamp"]
        }
        collection.insert_one(patient_record)

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)})

if __name__ == "__main__":
    app.run(debug=True)
