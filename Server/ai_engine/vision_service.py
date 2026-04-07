import io
import numpy as np
from fastapi import FastAPI, UploadFile, File
from tensorflow.keras.models import load_model, Model
from tensorflow.keras.preprocessing.image import img_to_array
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from PIL import Image
import os

app = FastAPI()

model_path = os.path.join(os.path.dirname(__file__), 'artifact_model.h5')
try:
    full_model = load_model(model_path)
    feature_extractor = Model(inputs=full_model.input, outputs=full_model.layers[-2].output)
except Exception as e:
    print(f"Error loading model: {e}")
    feature_extractor = None

@app.post("/get-vector")
async def get_vector(file: UploadFile = File(...)):
    if not feature_extractor:
        return {"error": "Model not loaded"}
    
    try:
        content = await file.read()
        image = Image.open(io.BytesIO(content)).convert("RGB")
        image = image.resize((224, 224))
        
        img_array = img_to_array(image)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = preprocess_input(img_array)
        
        features = feature_extractor.predict(img_array)
        return {"vector": features[0].tolist()}
    except Exception as e:
        return {"error": str(e)}
