
import tensorflow as tf
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import cv2
import time

from functools import lru_cache
from tensorflow.keras.applications.resnet50 import preprocess_input

from config import (
    MODEL_DIR,
    DATASET_DIR,
    GRADCAM_DIR,
    IMG_SIZE,
    CLASS_NAMES,
    CLASSES,
    SEED
)


LAST_CONV_LAYER = "conv5_block3_out"


# Build and cache Grad-CAM models
@lru_cache(maxsize=1)
def build_gradcam_models(model):

    feature_layer = model.get_layer(LAST_CONV_LAYER)

    feature_extractor = tf.keras.Model(
        inputs=model.inputs,
        outputs=feature_layer.output
    )

    classifier = tf.keras.Model(
        inputs=feature_layer.output,
        outputs=model.output
    )

    return feature_extractor, classifier


# Generate optimized Grad-CAM heatmap
def generate_heatmap(image_array, model):

    start = time.perf_counter()

    print(
        "[Grad-CAM] Starting inference",
        flush=True
    )

    image_array = tf.convert_to_tensor(
        image_array,
        dtype=tf.float32
    )

    feature_extractor, classifier = (
        build_gradcam_models(model)
    )

    print(
        "[Grad-CAM] Models ready",
        flush=True
    )

    # Extract ResNet-50 features outside GradientTape
    conv_outputs = feature_extractor(
        image_array,
        training=False
    )

    print(
        "[Grad-CAM] Feature extraction completed",
        flush=True
    )

    # Calculate gradients through classification head only
    with tf.GradientTape(
        watch_accessed_variables=False
    ) as tape:

        tape.watch(conv_outputs)

        predictions = classifier(
            conv_outputs,
            training=False
        )

        predicted_class = tf.argmax(
            predictions[0]
        )

        class_score = tf.gather(
            predictions,
            predicted_class,
            axis=1
        )

    gradients = tape.gradient(
        class_score,
        conv_outputs
    )

    if gradients is None:
        raise RuntimeError(
            "Grad-CAM gradient computation failed."
        )

    print(
        "[Grad-CAM] Gradients computed",
        flush=True
    )

    # Calculate average gradient weights
    pooled_gradients = tf.reduce_mean(
        gradients,
        axis=(0, 1, 2)
    )

    # Generate weighted activation map
    heatmap = tf.reduce_sum(
        conv_outputs[0] * pooled_gradients,
        axis=-1
    )

    # Apply ReLU
    heatmap = tf.maximum(
        heatmap,
        0
    )

    # Normalize heatmap
    heatmap = tf.math.divide_no_nan(
        heatmap,
        tf.reduce_max(heatmap)
    )

    result = (
        heatmap.numpy(),
        int(predicted_class.numpy()),
        predictions.numpy()[0]
    )

    elapsed = time.perf_counter() - start

    print(
        f"[Grad-CAM] Completed in {elapsed:.2f} seconds",
        flush=True
    )

    return result


# Generate and save Grad-CAM visualizations
def visualize_gradcam(image_path, model, actual_class):

    # Load original image
    original_image = tf.keras.utils.load_img(
        image_path,
        target_size=IMG_SIZE
    )

    original_image = np.array(original_image)

    # Prepare image for ResNet-50
    image_array = np.expand_dims(
        original_image.astype(np.float32),
        axis=0
    )

    image_array = tf.convert_to_tensor(
        preprocess_input(image_array)
    )

    # Generate heatmap
    heatmap, predicted_index, probabilities = (
        generate_heatmap(image_array, model)
    )

    predicted_class = CLASSES[predicted_index]

    confidence = probabilities[predicted_index] * 100

    # Resize heatmap
    heatmap = cv2.resize(
        heatmap,
        (IMG_SIZE[1], IMG_SIZE[0])
    )

    heatmap = np.uint8(
        255 * np.clip(heatmap, 0, 1)
    )

    # Apply colour map
    colored_heatmap = cv2.applyColorMap(
        heatmap,
        cv2.COLORMAP_JET
    )

    colored_heatmap = cv2.cvtColor(
        colored_heatmap,
        cv2.COLOR_BGR2RGB
    )

    # Overlay heatmap on original image
    overlay = cv2.addWeighted(
        original_image, 0.6,
        colored_heatmap, 0.4,
        0
    )

    # Display results
    fig, axes = plt.subplots(
        1, 3,
        figsize=(12, 4)
    )

    axes[0].imshow(original_image)
    axes[0].set_title("Original Image")

    axes[1].imshow(colored_heatmap)
    axes[1].set_title("Grad-CAM Heatmap")

    axes[2].imshow(overlay)
    axes[2].set_title("Grad-CAM Overlay")

    for ax in axes:
        ax.axis("off")

    fig.suptitle(
        f"Actual: {CLASS_NAMES[actual_class]}\n"
        f"Predicted: {CLASS_NAMES[predicted_class]}"
        f" ({confidence:.2f}%)"
    )

    plt.tight_layout()

    # Save visualization
    output_path = (
        GRADCAM_DIR / f"{image_path.stem}_gradcam.png"
    )

    plt.savefig(
        output_path,
        dpi=300
    )

    plt.close(fig)

    print(
        "Saved:",
        output_path.name,
        flush=True
    )


# Generate Grad-CAM gallery from held-out test images
def run_gradcam():

    print(
        "[Grad-CAM] Loading trained model...",
        flush=True
    )

    model = tf.keras.models.load_model(
        MODEL_DIR / "best_model.keras",
        compile=False
    )

    print(
        "[Grad-CAM] Model loaded successfully",
        flush=True
    )

    test_df = pd.read_csv(
        DATASET_DIR / "test.csv"
    )

    # Select three test images from each class
    for class_name in CLASSES:

        class_images = test_df[
            test_df["dx"] == class_name
        ]

        samples = class_images.sample(
            n=min(3, len(class_images)),
            random_state=SEED
        )

        for _, row in samples.iterrows():

            image_path = (
                DATASET_DIR / row["image_path"]
            )

            visualize_gradcam(
                image_path,
                model,
                row["dx"]
            )

    print("\nGrad-CAM completed successfully!")
    print("Results saved in:", GRADCAM_DIR)


if __name__ == "__main__":
    run_gradcam()
