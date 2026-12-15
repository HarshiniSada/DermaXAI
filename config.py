
from pathlib import Path

# Project directories
BASE_DIR = Path(__file__).resolve().parent

DATASET_DIR = BASE_DIR / "dataset"
MODEL_DIR = BASE_DIR / "models"
OUTPUT_DIR = BASE_DIR / "outputs"
GRADCAM_DIR = BASE_DIR / "gradcam"

# Selected classes
CLASSES = ["mel", "nv", "bcc", "bkl"]

CLASS_NAMES = {
    "mel": "Melanoma",
    "nv": "Melanocytic Nevi",
    "bcc": "Basal Cell Carcinoma",
    "bkl": "Benign Keratosis-like Lesions"
}

CLASS_MAPPING = {
    "mel": 0,
    "nv": 1,
    "bcc": 2,
    "bkl": 3
}

NUM_CLASSES = 4
IMAGES_PER_CLASS = 500

# Model configuration
IMG_SIZE = (224, 224)
BATCH_SIZE = 16
EPOCHS = 5
LEARNING_RATE = 0.001
SEED = 42

# Dataset split
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15

# Create output directories
for directory in [MODEL_DIR, OUTPUT_DIR, GRADCAM_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

if __name__ == "__main__":
    print("Configuration loaded successfully!")
    print("Selected classes:", CLASSES)
    print("Total target images:", NUM_CLASSES * IMAGES_PER_CLASS)
    print("Image size:", IMG_SIZE)
    print("Batch size:", BATCH_SIZE)

