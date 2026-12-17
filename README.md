
# DermaXAI

### Explainable Multimodal Deep Learning for Skin Cancer Diagnosis in Healthcare

![Status](https://img.shields.io/badge/Status-Review%201%20Implementation%20Completed-blue)
![Python](https://img.shields.io/badge/Python-3.13-blue)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.22-orange)
![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![XAI](https://img.shields.io/badge/Explainability-Grad--CAM-purple)
![Deployment](https://img.shields.io/badge/Deployment-In%20Progress-yellow)

## 1. Overview

DermaXAI is an explainable artificial intelligence research
prototype developed for dermoscopic skin lesion classification
within the context of healthcare and clinical decision support.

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

### Clinical Decision Support System (CDSS)

DermaXAI is an experimental Clinical Decision Support
System research prototype designed to investigate the
potential of explainable deep learning in supporting
dermoscopic skin lesion assessment.

The application presents classification results,
model confidence scores, visual explanations and
structured case information through an interactive
research interface.

It is not a clinically validated diagnostic system.

### Implementation Scope

The project follows a phased research and implementation
approach.

#### Review I

- Image-based ResNet-50 classification.
- Grad-CAM visual explainability.
- Balanced dataset experimentation.
- Metadata-assisted case documentation.
- Interactive research and product interfaces.
- Structured PDF report generation.

#### Review II

- Clinical metadata preprocessing and encoding.
- Multimodal feature-level fusion.
- SHAP-based explainability.
- Model fine-tuning and further evaluation.
- Comparative analysis of image-only and multimodal models.

The official project title represents the intended scope
of the complete capstone project.

The current Review I classification model accepts
dermoscopic images only.

Clinical metadata currently supports case documentation
and reporting. It does not influence model predictions.

Multimodal feature fusion and SHAP are planned for
Review II and have not yet been implemented.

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
- Investigate multimodal learning using dermoscopic images and clinical metadata.
- Explore SHAP-based feature attribution.
- Compare image-only and multimodal classification performance.
- Investigate explainable AI within clinical decision support research.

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

### Metadata-Assisted Reporting

The current application supports optional case metadata:

- Case reference ID
- Age
- Sex
- Lesion localization
- Additional observations

These fields provide contextual information for structured
case documentation and PDF report generation.

Metadata-assisted reporting is distinct from multimodal
metadata fusion.

Changing the clinical metadata does not change the
classification model's prediction in the current version.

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

### Review I Experimental Subset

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

### Dataset Metadata

HAM10000 contains structured metadata fields including:

| Field | Description |
|---|---|
| image_id | Unique image identifier |
| lesion_id | Lesion identifier |
| dx | Ground-truth lesion category |
| dx_type | Diagnostic confirmation method |
| age | Patient age |
| sex | Recorded patient sex |
| localization | Anatomical lesion location |

Image identifiers, lesion identifiers and diagnostic labels
support dataset preparation and experimental organization.

Age, sex and lesion localization are proposed predictive
metadata features for future multimodal experimentation.

Image identifiers, lesion identifiers and diagnostic
confirmation methods are not proposed predictive inputs.

The diagnostic label remains the classification target.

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

### Proposed Metadata Preprocessing

For Review II, clinical metadata preprocessing will
investigate:

- Missing-value handling
- Age normalization
- Categorical encoding of sex
- Categorical encoding of lesion localization
- Consistent metadata feature representation
- Handling of unknown or unavailable metadata

Metadata preprocessing parameters will be fitted using
training data only and applied consistently to validation
and testing data.

This pipeline is proposed and has not yet been implemented
in the classification model.

## 7. Model Architecture

The classification model uses ResNet-50 pretrained on
ImageNet as a feature extraction backbone.

The original ImageNet classification head is removed
and replaced with a custom four-class classification head.

### Current Review I Architecture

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
| Backbone Status | Frozen |
| Random Seed | 42 |

Training callbacks include:

- ModelCheckpoint
- EarlyStopping
- ReduceLROnPlateau

The best model checkpoint is selected using validation loss.

### Proposed Review II Multimodal Architecture

The proposed multimodal architecture will investigate
feature-level fusion between dermoscopic images and
structured clinical metadata.

    Dermoscopic Image        Clinical Metadata
            |                       |
            v                       v
       ResNet-50             Metadata Preprocessing
            |                       |
            v                       v
     Image Features          Metadata Encoder
            |                       |
            +-----------+-----------+
                        |
                        v
               Feature Concatenation
                        |
                        v
               Classification Head
                        |
                        v
               Four-Class Prediction

The proposed architecture will combine visual features
with encoded age, sex and lesion localization information.

The fused representation will be processed through a
classification head to generate lesion category predictions.

This architecture represents planned Review II research.

Its effectiveness must be established through experimental
training and comparative evaluation.

## 8. Experimental Results

The following results represent the initial Review I
image-only experimental baseline.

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

### Proposed Comparative Experiments

| Experiment | Model Input | Status |
|---|---|---|
| Image-only baseline | Dermoscopic images | Completed |
| Metadata-only baseline | Clinical metadata | Planned |
| Multimodal classification | Images and clinical metadata | Planned |

The comparative experiments will investigate whether
clinical metadata contributes to classification performance.

No multimodal accuracy improvement is claimed before
experimental validation.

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

### Proposed SHAP Integration

SHapley Additive exPlanations (SHAP) will be investigated
during Review II to estimate feature contributions
towards model predictions.

The proposed research will investigate:

- Image-based feature attribution
- Clinical metadata feature attribution
- Comparative analysis of explanation methods
- Interpretation of correct and incorrect predictions
- Complementary use of Grad-CAM and SHAP

Grad-CAM provides spatial visual explanations, while
SHAP can estimate individual feature contributions
under a selected explanation configuration.

SHAP has not been implemented in the current version.

## 10. System Architecture

### Current Application Architecture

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

### Metadata-Assisted Reporting Architecture

    Optional Case Metadata
              |
              v
    Frontend Session State
              |
              v
    Classification Results + Case Information
              |
              v
    Client-Side PDF Report Generation

Clinical metadata is not transmitted as a predictive
input to the current classification model.

### Proposed Cloud Deployment Architecture

    User Browser
          |
          v
    Hosted React Frontend
          |
          | HTTPS / REST API
          v
    Cloud-Hosted FastAPI Backend
          |
          v
    TensorFlow + Trained ResNet-50
          |
          v
    Classification + Grad-CAM Response

The proposed deployment uses Vercel for frontend hosting
and a suitable cloud server for backend inference.

Docker-based backend containerization is planned.

The final hosting provider and deployment configuration
will be documented following successful integration
and public website testing.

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

### Proposed Deployment Technologies

- Docker
- Vercel
- Cloud virtual machine
- Environment-based application configuration
- HTTPS communication

### Planned Research Technologies

- SHAP
- Clinical metadata encoding
- Multimodal neural networks
- Feature-level fusion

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
    |   |-- index.html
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
| product-interface | Stable Review I product interface with case information and PDF reporting |
| deployment | Official project title updates and cloud deployment preparation |

The research and product interfaces are maintained
separately to support both experimental evaluation
and end-user demonstration.

Deployment changes are isolated from the stable
product-interface branch to preserve the working
local demonstration.

## 14. Installation

### Prerequisites

- Python 3.13
- Node.js and npm
- Git
- Visual Studio Code or another suitable IDE
- HAM10000 dataset for training and reproduction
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

Alternatively, with the virtual environment activated:

```powershell
python -m uvicorn api:app --host 127.0.0.1 --port 8001
```

### Terminal 2 - Frontend

From the project root:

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

### Cloud Deployment

Current status: In progress.

The cloud deployment process includes:

1. Preparing the frontend production build.
2. Configuring an environment-based backend API URL.
3. Configuring allowed frontend origins in FastAPI.
4. Preparing the backend Docker configuration.
5. Provisioning a suitable cloud inference server.
6. Transferring the trained model and required assets.
7. Configuring HTTPS communication.
8. Deploying the frontend.
9. Testing backend connectivity and model readiness.
10. Testing image classification and Grad-CAM generation.
11. Testing PDF report generation.
12. Reviewing upload restrictions, privacy and security.

The full training dataset is not required for
production inference when the trained model and
necessary application assets are available.

The public application URL will be documented after
successful deployment and end-to-end testing.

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

The current prediction endpoint performs image-based
classification and does not accept clinical metadata
as a predictive model input.

Future multimodal integration will require corresponding
changes to model inference and API input handling.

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

The generated PDF represents an experimental analysis
summary rather than a clinical diagnostic report.

Optional case metadata is included for documentation
and contextual reference only.

## 19. Application Testing

The following functionality was verified during
Review I development:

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
npm run lint
npm run build
```

The stable Review I product interface previously
completed its production build successfully.

A non-blocking JavaScript bundle-size warning was
observed and may be addressed through future optimization.

The deployment branch must be tested independently
following the latest project title and configuration changes.

### Cloud Deployment Testing

- [ ] Updated frontend lint checks
- [ ] Updated frontend production build
- [ ] Docker backend build
- [ ] Cloud backend health check
- [ ] Cloud model readiness verification
- [ ] Hosted frontend accessibility
- [ ] HTTPS communication
- [ ] Cross-origin request configuration
- [ ] Example image inference
- [ ] Manual image upload
- [ ] Grad-CAM visualization
- [ ] PDF report generation
- [ ] Public website end-to-end testing
- [ ] Deployment security and privacy review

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
- Clinical metadata does not influence current predictions.
- Multimodal feature fusion has not yet been implemented.
- SHAP-based explainability has not yet been implemented.
- The application has not been validated for clinical use.

The low-confidence warning threshold is an experimental
interface feature and is not clinically validated.

Cloud deployment does not establish clinical reliability,
regulatory compliance or suitability for patient care.

## 21. Current Development Status

### Review I - Completed Implementation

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
- [x] Metadata-assisted reporting
- [x] PDF reporting
- [x] Offline demonstration testing

### Deployment Phase - In Progress

- [x] Separate deployment branch
- [ ] Official project title update verification
- [ ] Environment-based API configuration
- [ ] Backend containerization
- [ ] Cloud infrastructure configuration
- [ ] Frontend hosting
- [ ] Public application integration
- [ ] End-to-end deployment testing

### Review II - Planned Development

- [ ] Expanded dataset experimentation
- [ ] ResNet-50 fine-tuning
- [ ] Hyperparameter optimization
- [ ] Investigation of improved classification performance
- [ ] Clinical metadata preprocessing
- [ ] Metadata feature encoding
- [ ] Metadata-only baseline experimentation
- [ ] Multimodal feature-level fusion
- [ ] Multimodal classification model training
- [ ] Image-only and multimodal model comparison
- [ ] SHAP implementation
- [ ] Metadata-based feature attribution
- [ ] Comparative explainability analysis
- [ ] Investigation of complementary XAI techniques
- [ ] Systematic investigation of misclassifications
- [ ] Further robustness evaluation

Multimodal metadata fusion and SHAP have not been
implemented in the current version.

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

### Trained Model Artifacts

The existing trained model artifacts include:

    models/best_model.keras
    models/final_model.keras

The best validation-loss checkpoint is used for
the experimental inference pipeline.

The trained model can be reused for deployment
without repeating the training process.

### Version Control Strategy

The stable product interface is preserved independently
from cloud deployment changes.

Deployment-specific configurations should be maintained
in the deployment branch until verified.

Sensitive credentials, private keys and cloud access
tokens must not be committed to the repository.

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

4. Lundberg, S. M., and Lee, S. I. (2017).
   A Unified Approach to Interpreting Model Predictions.
   Advances in Neural Information Processing Systems.

   https://arxiv.org/abs/1705.07874

   Reference for proposed Review II SHAP implementation.

## 24. Academic Information

**Project Name:** DermaXAI

**Official Project Title:**

Explainable Multimodal Deep Learning for Skin Cancer Diagnosis in Healthcare

**Research Domain:** Artificial Intelligence in Healthcare

**Application Domain:** Clinical Decision Support Systems (CDSS)

**Program:** Bachelor of Technology

**Department:** Computer Science and Engineering

**Institution:** GITAM School of Technology, Hyderabad

**Project Guide:** Giddaluru Lalitha, Assistant Professor

**Development Phase:** Capstone Project - Review I Implementation

**Current Model:** ResNet-50

**Implemented Explainability Method:** Grad-CAM

**Planned Explainability Method:** SHAP

**Planned Research Extension:** Multimodal Metadata Fusion

**Academic Year:** 2026-2027

## 25. Disclaimer

DermaXAI is an academic research prototype developed
to investigate deep learning and explainable artificial
intelligence for dermoscopic image classification within
the context of healthcare and clinical decision support.

It is not a clinically validated medical device,
diagnostic system or substitute for professional
medical evaluation.

Predictions, confidence scores and visual explanations
must not be used independently to make medical
decisions.

The current model performs image-based classification
across four supported lesion categories.

The official project title reflects the intended scope
of the complete capstone project, including proposed
multimodal learning and explainability extensions.

Clinical metadata currently supports case documentation
and reporting only.

Users should avoid entering personally identifiable
patient information into the research application.

Only authorized, appropriately de-identified research
images should be used for demonstration and evaluation.

Public deployment is intended exclusively for academic
research and demonstration purposes.

---

DermaXAI | Explainable Multimodal Deep Learning for
Skin Cancer Diagnosis in Healthcare | Academic CDSS
Research Project

GITAM School of Technology, Hyderabad

2026-2027
