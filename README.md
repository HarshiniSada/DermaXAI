
# DermaXAI

### Explainable AI for Skin Lesion Classification Using ResNet-50 and Grad-CAM

## Overview

DermaXAI is an explainable artificial intelligence research
prototype designed to classify dermoscopic skin lesion images
using deep learning and provide visual explanations of model
predictions using Grad-CAM.

## Features

- Four-class skin lesion classification
- ResNet-50 transfer learning
- Grad-CAM visual explainability
- Interactive heatmap opacity adjustment
- Downloadable heatmap overlays
- Real-time image classification
- Model performance dashboard
- Explainability gallery
- React frontend and FastAPI backend

## Dataset

HAM10000 (Human Against Machine with 10000 training images)

Original dataset: 10,015 images
Selected experimental subset: 2,000 images

| Class | Description | Images |
|---|---|---:|
| MEL | Melanoma | 500 |
| NV | Melanocytic Nevi | 500 |
| BCC | Basal Cell Carcinoma | 500 |
| BKL | Benign Keratosis-like Lesions | 500 |

### Dataset Split

- Training: 1,400 images (70%)
- Validation: 300 images (15%)
- Testing: 300 images (15%)

Lesion-level splitting was implemented to prevent shared
lesion IDs across training, validation and testing datasets.

## Technology Stack

### Machine Learning

- Python
- TensorFlow
- Keras
- ResNet-50
- Grad-CAM
- OpenCV
- NumPy
- Pandas
- Scikit-learn
- Matplotlib
- Seaborn

### Frontend

- React.js
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Axios
- Lucide React

### Backend

- FastAPI
- Uvicorn
- REST API

## System Workflow

1. Dermoscopic image acquisition
2. Image preprocessing
3. ResNet-50 feature extraction
4. Skin lesion classification
5. Grad-CAM heatmap generation
6. Visual explanation
7. Interactive result presentation

## Experimental Results

| Metric | Result |
|---|---:|
| Test Accuracy | 63.67% |
| Macro Precision | 66.82% |
| Macro Recall | 63.67% |
| Macro F1-Score | 64.10% |
| Final Training Accuracy | 69.21% |
| Best Validation Accuracy | 66.00% |
| Training Epochs | 5 |
| Grad-CAM Visualizations | 12 |

These results represent the initial experimental baseline
for Review 1.

## Installation

Python 3.13 and Node.js are required.

Create a Python virtual environment:

    py -3.13 -m venv .venv

Activate the environment on Windows:

    .\.venv\Scripts\Activate.ps1

Install Python dependencies:

    pip install -r requirements.txt

Install frontend dependencies:

    cd frontend
    npm install

## Dataset Preparation and Training

Download the HAM10000 dataset from:

https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000

Place the extracted images and HAM10000_metadata.csv
inside the dataset directory.

From the project root, execute:

    python prepare_dataset.py
    python verify_dataset.py
    python test_preprocessing.py
    python train.py
    python evaluate.py
    python gradcam.py

## Running the Application

Start the backend from the project root:

    python -m uvicorn api:app --reload

Start the frontend in a separate terminal:

    cd frontend
    npm run dev

Frontend: http://localhost:5173

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

## Current Development Status

- [x] Dataset acquisition
- [x] Exploratory Data Analysis
- [x] Dataset preprocessing
- [x] ResNet-50 implementation
- [x] Model training
- [x] Model evaluation
- [x] Grad-CAM implementation
- [x] Frontend development
- [x] Backend development
- [x] Live prediction integration
- [x] Performance dashboard
- [x] Explainability gallery
- [ ] Full dataset experimentation
- [ ] Model fine-tuning
- [ ] SHAP implementation
- [ ] Comparative explainability analysis

## Repository Notes

The raw dataset, trained model weights, dataset-derived
Grad-CAM images and local dependencies are excluded from
version control.

These resources must be obtained or generated separately.

## Disclaimer

DermaXAI is developed for academic and research purposes.
It is not a clinically validated diagnostic system and
must not replace professional medical advice.
