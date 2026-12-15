
import numpy as np
import tensorflow as tf

from tensorflow.keras.applications.resnet50 import preprocess_input

from model import build_model
from gradcam import generate_heatmap
from config import IMG_SIZE, NUM_CLASSES

print("=" * 60)
print("DermaXAI - Pipeline Smoke Test")
print("=" * 60)

# Build model
print("\n1. Building ResNet-50...")
model = build_model()
print("Model built successfully.")

# Generate synthetic input
print("\n2. Creating synthetic test input...")

rng = np.random.default_rng(42)

dummy_image = rng.uniform(
    0, 255,
    size=(1, *IMG_SIZE, 3)
).astype(np.float32)

dummy_image = preprocess_input(dummy_image)

dummy_image = tf.convert_to_tensor(
    dummy_image,
    dtype=tf.float32
)

print("Input shape:", dummy_image.shape)

# Test prediction
print("\n3. Testing model prediction...")

prediction = model(
    dummy_image,
    training=False
).numpy()

print("Prediction shape:", prediction.shape)
print("Probability sum:", prediction.sum())

assert prediction.shape == (1, NUM_CLASSES)
assert np.isfinite(prediction).all()
assert np.isclose(prediction.sum(), 1.0)

print("Prediction test passed.")

# Test Grad-CAM
print("\n4. Testing Grad-CAM...")

heatmap, predicted_class, probabilities = (
    generate_heatmap(dummy_image, model)
)

print("Heatmap shape:", heatmap.shape)
print("Heatmap minimum:", heatmap.min())
print("Heatmap maximum:", heatmap.max())

assert heatmap.shape == (7, 7)
assert np.isfinite(heatmap).all()
assert heatmap.min() >= 0
assert heatmap.max() <= 1
assert 0 <= predicted_class < NUM_CLASSES

print("Grad-CAM test passed.")

print("\n" + "=" * 60)
print("PIPELINE SMOKE TEST PASSED")
print("ResNet-50 and Grad-CAM are compatible.")
print("=" * 60)

print("\nSynthetic input only.")
print("No trained model or research results saved.")
