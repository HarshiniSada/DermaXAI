
import io
import base64
import threading

import cv2
import numpy as np
import pandas as pd
import tensorflow as tf

from PIL import Image, ImageOps, UnidentifiedImageError
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from tensorflow.keras.applications.resnet50 import preprocess_input

from config import (
    MODEL_DIR,
    OUTPUT_DIR,
    GRADCAM_DIR,
    IMG_SIZE,
    CLASSES,
    CLASS_NAMES
)

from gradcam import generate_heatmap


# Initialise FastAPI
app = FastAPI(
    title="DermaXAI API",
    description="Skin Lesion Classification and Explainable AI",
    version="1.0.0"
)


# Allow React frontend to communicate with Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Model configuration
MODEL_PATH = MODEL_DIR / "best_model.keras"

model = None
model_lock = threading.Lock()


# Serve generated visualisations
app.mount(
    "/outputs",
    StaticFiles(directory=str(OUTPUT_DIR)),
    name="outputs"
)

app.mount(
    "/gradcam-images",
    StaticFiles(directory=str(GRADCAM_DIR)),
    name="gradcam-images"
)


# Load trained model when required
def get_model():

    global model

    if not MODEL_PATH.exists():
        raise HTTPException(
            status_code=503,
            detail="Trained model is not available yet."
        )

    with model_lock:

        if model is None:
            model = tf.keras.models.load_model(
                MODEL_PATH,
                compile=False
            )

    return model


# Convert image into Base64
def encode_image(image_array):

    image = Image.fromarray(
        image_array.astype(np.uint8)
    )

    buffer = io.BytesIO()

    image.save(buffer, format="PNG")

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")

    return f"data:image/png;base64,{encoded}"


# Root endpoint
@app.get("/")
def root():

    return {
        "application": "DermaXAI",
        "version": "1.0.0",
        "status": "Backend running"
    }


# Health check
@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "backend": "FastAPI",
        "tensorflow_version": tf.__version__
    }


# Model availability
@app.get("/model-status")
def model_status():

    return {
        "model_available": MODEL_PATH.exists(),
        "model_loaded": model is not None,
        "architecture": "ResNet-50",
        "classes": CLASSES,
        "image_size": list(IMG_SIZE),
        "explainability": "Grad-CAM"
    }


# Image prediction and Grad-CAM
@app.post("/predict")
def predict(file: UploadFile = File(...)):

    if file.content_type not in [
        "image/jpeg",
        "image/png"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are supported."
        )

    contents = file.file.read(10 * 1024 * 1024 + 1)

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size exceeds 10 MB."
        )

    try:

        with Image.open(io.BytesIO(contents)) as uploaded:

            if uploaded.width * uploaded.height > 25_000_000:
                raise HTTPException(
                    status_code=400,
                    detail="Image dimensions are too large."
                )

            image = ImageOps.exif_transpose(uploaded)
            image = image.convert("RGB")
            image = image.resize(
                (IMG_SIZE[1], IMG_SIZE[0]),
                Image.Resampling.BILINEAR
            )

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError
    ):

        raise HTTPException(
            status_code=400,
            detail="Unable to read the uploaded image."
        )

    trained_model = get_model()

    original = np.array(image)

    image_array = np.expand_dims(
        original.astype(np.float32),
        axis=0
    )

    image_array = preprocess_input(image_array)

    image_tensor = tf.convert_to_tensor(
        image_array,
        dtype=tf.float32
    )

    # Generate prediction and Grad-CAM
    heatmap, predicted_index, probabilities = (
        generate_heatmap(
            image_tensor,
            trained_model
        )
    )

    predicted_code = CLASSES[predicted_index]

    # Resize heatmap
    heatmap = cv2.resize(
        heatmap,
        (IMG_SIZE[1], IMG_SIZE[0])
    )

    heatmap = np.uint8(
        255 * np.clip(heatmap, 0, 1)
    )

    # Apply colour map
    coloured_heatmap = cv2.applyColorMap(
        heatmap,
        cv2.COLORMAP_JET
    )

    coloured_heatmap = cv2.cvtColor(
        coloured_heatmap,
        cv2.COLOR_BGR2RGB
    )

    # Create heatmap overlay
    overlay = cv2.addWeighted(
        original,
        0.6,
        coloured_heatmap,
        0.4,
        0
    )

    # Class-wise prediction scores
    class_probabilities = {
        code: float(probabilities[index])
        for index, code in enumerate(CLASSES)
    }

    return {
        "predicted_class": predicted_code,

        "predicted_name": CLASS_NAMES[predicted_code],

        "confidence": float(
            probabilities[predicted_index]
        ),

        "probabilities": class_probabilities,

        "original_image": encode_image(original),

        "heatmap": encode_image(coloured_heatmap),

        "overlay": encode_image(overlay),

        "disclaimer": (
            "Academic research prototype. "
            "Not intended for clinical diagnosis."
        )
    }


# Read generated CSV files
def read_csv_records(path):

    dataframe = pd.read_csv(path)

    dataframe = dataframe.astype(object).where(
        pd.notna(dataframe),
        None
    )

    return dataframe.to_dict(orient="records")


# Evaluation metrics
@app.get("/metrics")
def get_metrics():

    metrics_path = OUTPUT_DIR / "test_metrics.csv"
    report_path = OUTPUT_DIR / "classification_report.csv"
    matrix_path = OUTPUT_DIR / "confusion_matrix.png"

    return {
        "available": (
            metrics_path.exists()
            and report_path.exists()
        ),

        "metrics": (
            read_csv_records(metrics_path)
            if metrics_path.exists()
            else []
        ),

        "classification_report": (
            read_csv_records(report_path)
            if report_path.exists()
            else []
        ),

        "confusion_matrix": (
            "/outputs/confusion_matrix.png"
            if matrix_path.exists()
            else None
        )
    }


# Training history
@app.get("/training-history")
def training_history():

    history_path = OUTPUT_DIR / "training_log.csv"

    if not history_path.exists():

        return {
            "available": False,
            "history": []
        }

    return {
        "available": True,
        "history": read_csv_records(history_path)
    }


# Grad-CAM gallery
@app.get("/gallery")
def gradcam_gallery():

    images = sorted(
        GRADCAM_DIR.glob("*_gradcam.png")
    )

    gallery = [
        {
            "filename": image.name,
            "url": f"/gradcam-images/{image.name}"
        }
        for image in images
    ]

    return {
        "available": len(gallery) > 0,
        "total_images": len(gallery),
        "images": gallery
    }
