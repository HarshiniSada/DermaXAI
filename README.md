
# DermaXAI

### Explainable Artificial Intelligence for Skin Lesion Classification Using ResNet-50 and Grad-CAM

![Status](https://img.shields.io/badge/Status-Review%201%20Completed-blue)
![Python](https://img.shields.io/badge/Python-3.13-blue)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.22-orange)
![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![XAI](https://img.shields.io/badge/Explainability-Grad--CAM-purple)

## 1. Overview

DermaXAI is an explainable artificial intelligence research
prototype developed for dermoscopic skin lesion classification.

The system integrates ResNet-50 transfer learning with
Gradient-weighted Class Activation Mapping (Grad-CAM) to
generate image classifications and visual explanations of
the regions influencing model predictions.

DermaXAI combines a deep learning pipeline, a FastAPI
backend and an interactive React frontend into an integrated
research application.

The project aims to investigate model interpretability,
prediction transparency and the limitations of deep learning
in medical image classification.

It is intended exclusively for academic and research purposes.

## 2. Project Objectives

- Develop a deep learning model for skin lesion classification.
- Investigate transfer learning using ResNet-50.
- Address dataset imbalance through balanced subset selection.
- Prevent shared lesion IDs across experimental dataset splits.
- Generate visual explanations using Grad-CAM.
- Evaluate classification performance using multiple metrics.
- Develop an interactive interface for image analysis.
- Investigate correct and incorrect model predictions.
- Establish an experimental baseline for future improvements.

## 3. Product Features

- Dermoscopic image upload
- Built-in example image
- Four-class skin lesion classification
- Model confidence scores
- Class-wise prediction scores
- Low-confidence prediction warnings
- Original image visualization
- Grad-CAM heatmap visualization
- Interactive Grad-CAM overlay
- Adjustable heatmap visibility
- Downloadable Grad-CAM overlays
- Optional case reference information
- Age, sex and lesion localization fields
- Additional case observations
- Downloadable PDF analysis summaries
- Backend connectivity and model readiness checks
- Responsive user interface
- Local offline inference

Case information is maintained within the frontend session
and included in exported reports. It is not used as an
input to the classification model or stored in a patient
database.

## 4. Dataset

The project uses the HAM10000 dataset:

Human Against Machine with 10000 Training Images.

Dataset source:

https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000

### Original Dataset Distribution

| Class | Description | Images |
|---|---|---:|
| MEL | Melanoma | 1,113 |
| NV | Melanocytic Nevi | 6,705 |
| BCC | Basal Cell Carcinoma | 514 |
| BKL | Benign Keratosis-like Lesions | 1,099 |
| AKIEC | Actinic Keratoses and Intraepithelial Carcinoma | 327 |
| VASC | Vascular Lesions | 142 |
| DF | Dermatofibroma | 115 |
| **Total** | | **10,015** |

### Review 1 Experimental Subset

A balanced subset of 2,000 images was selected from four
lesion categories for the initial experimental baseline.

| Class | Description | Images |
|---|---|---:|
| MEL | Melanoma | 500 |
| NV | Melanocytic Nevi | 500 |
| BCC | Basal Cell Carcinoma | 500 |
| BKL | Benign Keratosis-like Lesions | 500 |
| **Total** | | **2,000** |

The remaining three lesion categories are outside the
scope of the current classification model.

### Dataset Splitting

| Dataset | Images | Percentage | Unique Lesion IDs |
|---|---:|---:|---:|
| Training | 1,400 | 70% | 1,138 |
| Validation | 300 | 15% | 244 |
| Testing | 300 | 15% | 245 |
| **Total** | **2,000** | **100%** | **1,627** |

Each class contains:

- 350 training images
- 75 validation images
- 75 testing images

Lesion-level splitting was implemented using lesion_id
to prevent shared lesion IDs across training, validation
and testing sets.

Random seed: 42.

### Dataset Integrity

- Missing selected images: 0
- Corrupted selected images: 0
- Shared image IDs across splits: 0
- Shared lesion IDs across splits: 0

Patient-level independence and image-content duplicate
detection have not been independently established.

## 5. Exploratory Data Analysis

Exploratory data analysis was performed to investigate:

- Original class distribution
- Balanced experimental class distribution
- Training, validation and testing distribution
- Age distribution
- Sex distribution
- Lesion localization distribution

Generated visualizations and experimental outputs are
maintained in the outputs directory.

## 6. Image Preprocessing

The preprocessing pipeline includes:

1. Dermoscopic image loading.
2. RGB color conversion.
3. Resizing to 224 x 224 pixels.
4. Conversion to floating-point image tensors.
5. ResNet-50 specific ImageNet preprocessing.
6. Preparation of model input batches.

### Training Data Augmentation

- Random horizontal flipping
- Random vertical flipping
- Random rotation
- Random zoom

Data augmentation is applied only during training.

Validation and testing images are not augmented.

## 7. Model Architecture

The classification model uses ResNet-50 pretrained on
ImageNet as a feature extraction backbone.

The original ImageNet classification head is removed
and replaced with a custom four-class classification head.

### Architecture

    Input Image (224 x 224 x 3)
                |
                v
    ResNet-50 Pretrained Backbone
                |
                v
    Global Average Pooling
                |
                v
    Dense Layer (256, ReLU)
                |
                v
    Dropout (0.5)
                |
                v
    Dense Layer (4, Softmax)
                |
                v
    Class Prediction

The ResNet-50 backbone remains frozen during the initial
transfer learning experiment.

### Model Parameters

| Parameter | Count |
|---|---:|
| Total Parameters | 24,113,284 |
| Trainable Parameters | 525,572 |
| Non-Trainable Parameters | 23,587,712 |

### Training Configuration

| Parameter | Configuration |
|---|---|
| Backbone | ResNet-50 |
| Pretrained Weights | ImageNet |
| Input Size | 224 x 224 x 3 |
| Output Classes | 4 |
| Optimizer | Adam |
| Initial Learning Rate | 0.001 |
| Loss Function | Sparse Categorical Cross-Entropy |
| Batch Size | 16 |
| Training Epochs | 5 |
| Dropout | 0.5 |
| Backbone | Frozen |
| Random Seed | 42 |

Training callbacks include:

- ModelCheckpoint
- EarlyStopping
- ReduceLROnPlateau

The best model checkpoint is selected using validation loss.

## 8. Experimental Results

The following results represent the initial Review 1
experimental baseline.

| Metric | Result |
|---|---:|
| Test Accuracy | 63.67% |
| Macro Precision | 66.82% |
| Macro Recall | 63.67% |
| Macro F1-Score | 64.10% |
| Test Loss | 0.8187 |
| Final Training Accuracy | 69.21% |
| Best Validation Accuracy | 66.00% |
| Correct Test Predictions | 191 / 300 |
| Incorrect Test Predictions | 109 / 300 |
| Training Epochs | 5 |
| Grad-CAM Research Visualizations | 12 |

### Class-wise F1-Score

| Class | F1-Score |
|---|---:|
| Melanoma | 60.47% |
| Melanocytic Nevi | 76.60% |
| Basal Cell Carcinoma | 62.90% |
| Benign Keratosis-like Lesions | 56.44% |

### Confusion Matrix

Rows represent actual classes.
Columns represent predicted classes.

| Actual / Predicted | MEL | NV | BCC | BKL |
|---|---:|---:|---:|---:|
| MEL | 52 | 5 | 4 | 14 |
| NV | 14 | 54 | 0 | 7 |
| BCC | 14 | 1 | 39 | 21 |
| BKL | 17 | 6 | 6 | 46 |

These results establish a baseline for subsequent
experimentation and model improvement.

They do not establish clinical diagnostic reliability.

## 9. Explainable AI Using Grad-CAM

Gradient-weighted Class Activation Mapping is used to
generate class-specific visual explanations.

The target convolutional feature layer is:

    conv5_block3_out

Feature map dimensions:

    7 x 7 x 2048

### Grad-CAM Workflow

1. Perform a forward pass through the trained model.
2. Identify the target prediction class.
3. Compute gradients of the target class score with
   respect to the selected convolutional feature maps.
4. Apply global average pooling to the gradients.
5. Calculate gradient-based feature map weights.
6. Generate a weighted combination of feature maps.
7. Apply ReLU activation.
8. Normalize the resulting activation map.
9. Resize and apply a color map.
10. Overlay the heatmap on the original image.

The application allows users to adjust heatmap visibility
between 0% and 100%, with a default value of 40%.

### Heatmap Interpretation

- Red and yellow: relatively higher positive activation.
- Blue and cooler colors: relatively lower activation.

Grad-CAM highlights regions associated with the selected
model prediction.

It does not provide confirmed lesion boundaries,
clinical segmentation or proof of correct classification.

A visually relevant heatmap can also accompany an
incorrect model prediction.

## 10. System Architecture

    User
      |
      v
    React Frontend
      |
      | HTTP / REST API
      v
    FastAPI Backend
      |
      v
    Image Validation and Preprocessing
      |
      v
    Trained ResNet-50 Model
      |
      +---------------------+
      |                     |
      v                     v
    Classification       Grad-CAM
      |                     |
      +----------+----------+
                 |
                 v
    Prediction and Visualization Response
                 |
                 v
    Interactive Analysis Interface
                 |
                 v
    Overlay Download / PDF Report

## 11. Technology Stack

### Machine Learning

- Python 3.13
- TensorFlow 2.22
- Keras
- ResNet-50
- Grad-CAM
- OpenCV
- NumPy
- Pandas
- Scikit-learn
- Pillow
- Matplotlib
- Seaborn

### Frontend

- React.js
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Axios
- Lucide React
- jsPDF
- Recharts (research interface)

### Backend

- FastAPI
- Uvicorn
- REST API

### Development Environment

- Visual Studio Code
- Windows 11
- Git
- GitHub
- Python virtual environment
- CPU-based model training and inference

## 12. Repository Structure

    DermaXAI/
    |
    |-- dataset/
    |-- models/
    |-- notebooks/
    |-- outputs/
    |-- gradcam/
    |
    |-- frontend/
    |   |-- src/
    |   |   |-- components/
    |   |   |-- pages/
    |   |   |-- services/
    |   |   |-- assets/
    |   |   |-- App.jsx
    |   |-- package.json
    |   |-- package-lock.json
    |
    |-- api.py
    |-- config.py
    |-- model.py
    |-- preprocessing.py
    |-- prepare_dataset.py
    |-- verify_dataset.py
    |-- test_preprocessing.py
    |-- test_pipeline.py
    |-- train.py
    |-- evaluate.py
    |-- gradcam.py
    |-- generate_preview.py
    |-- generate_gallery_metadata.py
    |-- start_backend.ps1
    |-- requirements.txt
    |-- README.md
    |-- .gitignore

Dataset files, trained models and selected generated
assets are maintained locally and excluded from Git.

## 13. Repository Branches

| Branch | Purpose |
|---|---|
| main | Original project implementation |
| ui-redesign | Research interface with EDA, performance metrics and explainability gallery |
| product-interface | Final Review 1 product interface with case information and PDF reporting |

The research and product interfaces are maintained
separately to support both experimental evaluation
and end-user demonstration.

## 14. Installation

### Prerequisites

- Python 3.13
- Node.js and npm
- Git
- Visual Studio Code or another suitable IDE
- HAM10000 dataset
- Sufficient local storage

### Clone the Repository

```bash
git clone -b product-interface https://github.com/HarshiniSada/DermaXAI.git
cd DermaXAI
```

### Create a Python Virtual Environment

```powershell
py -3.13 -m venv .venv
```

### Activate the Environment on Windows

```powershell
.\.venv\Scripts\Activate.ps1
```

### Install Python Dependencies

```powershell
python -m pip install -r requirements.txt
```

### Install Frontend Dependencies

```powershell
cd frontend
npm ci
cd ..
```

## 15. Dataset Preparation and Model Training

Download the HAM10000 dataset from the dataset source
provided above.

Place the extracted dataset images and metadata CSV
inside the dataset directory, following the directory
configuration in config.py and prepare_dataset.py.

From the project root, execute:

```powershell
python prepare_dataset.py
python verify_dataset.py
python test_preprocessing.py
python train.py
python evaluate.py
python gradcam.py
python generate_preview.py
python generate_gallery_metadata.py
```

The trained model, evaluation results and generated
visualization assets must be available before running
the complete application.

If restoring from an existing complete local backup,
retraining is not necessary when the required model
and generated assets are already present.

The first training run may require internet access
to download pretrained ImageNet weights.

## 16. Running the Application

### Terminal 1 - Backend

From the project root:

```powershell
.\.venv\Scripts\Activate.ps1
.\start_backend.ps1
```

Alternatively:

```powershell
python -m uvicorn api:app --host 127.0.0.1 --port 8001
```

### Terminal 2 - Frontend

```powershell
cd frontend
npm run dev
```

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://127.0.0.1:8001 |
| API Documentation | http://127.0.0.1:8001/docs |
| Backend Health | http://127.0.0.1:8001/health |
| Model Status | http://127.0.0.1:8001/model-status |

Once dependencies, trained models and required assets
are installed locally, the application can perform
inference without an active internet connection.

## 17. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Backend health check |
| GET | /model-status | Model availability |
| POST | /predict | Image classification and Grad-CAM generation |
| GET | /metrics | Experimental evaluation metrics |
| GET | /training-history | Model training history |
| GET | /gallery | Research explainability gallery |

The prediction endpoint accepts supported JPG and PNG
images with a maximum upload size of 10 MB.

## 18. PDF Analysis Reports

The product interface supports downloadable PDF summaries
containing:

- Case reference information
- Optional demographic information
- Lesion localization
- Predicted lesion category
- Model confidence
- Class-wise prediction scores
- Original dermoscopic image
- Grad-CAM heatmap
- Grad-CAM overlay
- Heatmap activation scale
- Additional observations
- Research and medical disclaimers

The exported overlay reflects the selected heatmap
visibility setting.

Reports are generated locally within the frontend.

## 19. Application Testing

The following functionality was verified during
Review 1 development:

- [x] Dataset integrity verification
- [x] Image preprocessing
- [x] Model inference
- [x] Backend connectivity
- [x] Model readiness checks
- [x] Example image analysis
- [x] Manual image upload
- [x] Case information entry
- [x] Grad-CAM generation
- [x] Heatmap visibility adjustment
- [x] Heatmap visibility reset
- [x] Overlay download
- [x] PDF report generation
- [x] Metadata change protection
- [x] New analysis reset
- [x] Route redirection
- [x] ESLint checks for modified application files
- [x] Production build
- [x] Offline functionality

### Frontend Build

```powershell
cd frontend
npm run build
```

The production build completes successfully.

A non-blocking JavaScript bundle-size warning remains
and may be addressed through future optimization.

## 20. Research Limitations

- The current model supports only four lesion categories.
- Training uses a balanced subset of 2,000 images.
- The experimental dataset does not represent real-world
  disease prevalence.
- The model is trained for only five epochs.
- The pretrained backbone remains frozen.
- The model can produce incorrect predictions.
- Softmax confidence scores are not clinically calibrated
  disease probabilities.
- Grad-CAM does not guarantee prediction correctness.
- Grad-CAM visualizations are not clinical segmentation maps.
- Patient-level independence has not been established.
- External clinical validation has not been performed.
- The model is not intended for general smartphone
  photographs or arbitrary skin conditions.

The low-confidence warning threshold is an experimental
interface feature and is not clinically validated.

## 21. Current Development Status

### Review 1 - Completed Implementation

- [x] Dataset acquisition
- [x] Exploratory data analysis
- [x] Balanced dataset preparation
- [x] Lesion-level dataset splitting
- [x] Dataset integrity verification
- [x] Image preprocessing
- [x] ResNet-50 transfer learning
- [x] Model training
- [x] Model evaluation
- [x] Grad-CAM implementation
- [x] Research interface
- [x] FastAPI backend
- [x] Live prediction integration
- [x] Product interface
- [x] Case information integration
- [x] PDF reporting
- [x] Offline demonstration testing

### Review 2 - Planned Development

- [ ] Expanded dataset experimentation
- [ ] ResNet-50 fine-tuning
- [ ] Hyperparameter optimization
- [ ] Improved classification performance
- [ ] SHAP implementation
- [ ] Comparative explainability analysis
- [ ] Systematic investigation of misclassifications
- [ ] Further robustness evaluation

SHAP has not been implemented in the current version.

## 22. Repository and Reproducibility Notes

The following resources are intentionally excluded
from version control:

- Raw HAM10000 dataset
- Trained model weights
- Python virtual environment
- Node.js dependencies
- Selected dataset-derived visualization assets
- Generated Grad-CAM image files
- Frontend production build files

A fresh repository clone is not a complete standalone
application until the required dataset, trained models
and generated assets are restored or recreated.

Python dependencies are listed in requirements.txt.
Frontend dependency versions are maintained through
package-lock.json.

Exact reproduction of experimental results may depend
on software versions, hardware and training conditions.

## 23. References

1. Tschandl, P., Rosendahl, C., and Kittler, H. (2018).
   The HAM10000 dataset, a large collection of
   multi-source dermatoscopic images of common
   pigmented skin lesions. Scientific Data.

   https://doi.org/10.1038/sdata.2018.161

2. He, K., Zhang, X., Ren, S., and Sun, J. (2016).
   Deep Residual Learning for Image Recognition.
   IEEE Conference on Computer Vision and Pattern Recognition.

   https://arxiv.org/abs/1512.03385

3. Selvaraju, R. R., et al. (2017).
   Grad-CAM: Visual Explanations from Deep Networks
   via Gradient-Based Localization.
   IEEE International Conference on Computer Vision.

   https://arxiv.org/abs/1610.02391

## 24. Academic Information

Project: DermaXAI

Program: Bachelor of Technology

Department: Computer Science and Engineering

Institution: GITAM School of Technology, Hyderabad

Development Phase: Capstone Project - Review 1

## 25. Disclaimer

DermaXAI is an academic research prototype developed
to investigate deep learning and explainable artificial
intelligence for dermoscopic image classification.

It is not a clinically validated medical device,
diagnostic system or substitute for professional
medical evaluation.

Predictions, confidence scores and visual explanations
must not be used independently to make medical
decisions.

Users should avoid entering personally identifiable
patient information into the research application.

---

DermaXAI | Explainable Artificial Intelligence for
Skin Lesion Classification | Academic Research Project
