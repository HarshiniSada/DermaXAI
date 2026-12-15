
import tensorflow as tf
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import cv2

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


def generate_heatmap(image_array, model):

    grad_model = tf.keras.models.Model(
        inputs=model.inputs,
        outputs=[
            model.get_layer(LAST_CONV_LAYER).output,
            model.output
        ]
    )

    with tf.GradientTape() as tape:

        tape.watch(image_array)

        conv_outputs, predictions = grad_model(
            image_array, training=False
        )

        predicted_class = tf.argmax(predictions[0])

        class_score = predictions[:, predicted_class]

    gradients = tape.gradient(
        class_score, conv_outputs
    )

    pooled_gradients = tf.reduce_mean(
        gradients, axis=(0, 1, 2)
    )

    conv_outputs = conv_outputs[0]

    heatmap = tf.reduce_sum(
        conv_outputs * pooled_gradients,
        axis=-1
    )

    heatmap = tf.maximum(heatmap, 0)

    heatmap = tf.math.divide_no_nan(
        heatmap, tf.reduce_max(heatmap)
    )

    return (
        heatmap.numpy(),
        int(predicted_class.numpy()),
        predictions.numpy()[0]
    )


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

    # Resize and colour the heatmap
    heatmap = cv2.resize(
        heatmap,
        (IMG_SIZE[1], IMG_SIZE[0])
    )

    heatmap = np.uint8(255 * heatmap)

    colored_heatmap = cv2.applyColorMap(
        heatmap, cv2.COLORMAP_JET
    )

    colored_heatmap = cv2.cvtColor(
        colored_heatmap, cv2.COLOR_BGR2RGB
    )

    # Overlay heatmap on original image
    overlay = cv2.addWeighted(
        original_image, 0.6,
        colored_heatmap, 0.4,
        0
    )

    # Display results
    fig, axes = plt.subplots(1, 3, figsize=(12, 4))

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

    output_path = (
        GRADCAM_DIR / f"{image_path.stem}_gradcam.png"
    )

    plt.savefig(output_path, dpi=300)
    plt.close()

    print("Saved:", output_path.name)


def run_gradcam():

    model = tf.keras.models.load_model(
        MODEL_DIR / "best_model.keras"
    )

    test_df = pd.read_csv(DATASET_DIR / "test.csv")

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
