
import tensorflow as tf
import numpy as np
import pandas as pd
import cv2

from tensorflow.keras.applications.resnet50 import preprocess_input

from config import DATASET_DIR, MODEL_DIR, BASE_DIR, IMG_SIZE
from gradcam import generate_heatmap

# Load the trained model
model = tf.keras.models.load_model(
    MODEL_DIR / "best_model.keras"
)

# Select an existing held-out test image
df = pd.read_csv(DATASET_DIR / "test.csv")

sample = df[df["image_id"] == "ISIC_0024709"].iloc[0]

image_path = DATASET_DIR / sample["image_path"]

# Load the original image
image = tf.keras.utils.load_img(
    image_path,
    target_size=IMG_SIZE
)

original = tf.keras.utils.img_to_array(image).astype("uint8")

# Generate Grad-CAM
image_array = preprocess_input(
    np.expand_dims(original.astype("float32"), axis=0)
)

heatmap, predicted_class, probabilities = generate_heatmap(
    tf.convert_to_tensor(image_array),
    model
)

heatmap = cv2.resize(
    heatmap,
    (original.shape[1], original.shape[0])
)

heatmap = np.uint8(255 * heatmap)

colored_heatmap = cv2.applyColorMap(
    heatmap,
    cv2.COLORMAP_JET
)

colored_heatmap = cv2.cvtColor(
    colored_heatmap,
    cv2.COLOR_BGR2RGB
)

overlay = cv2.addWeighted(
    original,
    0.6,
    colored_heatmap,
    0.4,
    0
)

# Save frontend assets
assets = BASE_DIR / "frontend" / "src" / "assets"
assets.mkdir(parents=True, exist_ok=True)

cv2.imwrite(
    str(assets / "lesion-original.png"),
    cv2.cvtColor(original, cv2.COLOR_RGB2BGR)
)

cv2.imwrite(
    str(assets / "lesion-gradcam.png"),
    cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR)
)

print("Original image and Grad-CAM overlay saved successfully.")
