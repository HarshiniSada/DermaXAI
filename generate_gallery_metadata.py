import json
from pathlib import Path

import numpy as np
import pandas as pd
import tensorflow as tf

from tensorflow.keras.applications.resnet50 import preprocess_input

from config import (
    DATASET_DIR,
    MODEL_DIR,
    GRADCAM_DIR,
    CLASSES,
    CLASS_NAMES,
    IMG_SIZE
)


BASE_DIR = Path(__file__).resolve().parent

OUTPUT_FILE = (
    BASE_DIR
    / "frontend"
    / "src"
    / "assets"
    / "gallery_metadata.json"
)


def generate_gallery_metadata():

    print("\nLoading trained ResNet-50 model...")

    model = tf.keras.models.load_model(
        MODEL_DIR / "best_model.keras",
        compile=False
    )

    test_df = pd.read_csv(
        DATASET_DIR / "test.csv"
    )

    gallery_files = sorted(
        GRADCAM_DIR.glob("*_gradcam.png")
    )

    if not gallery_files:
        raise FileNotFoundError(
            "No Grad-CAM visualisations were found."
        )

    metadata = {}

    print(
        f"Found {len(gallery_files)} "
        "Grad-CAM visualisations.\n"
    )

    for gallery_file in gallery_files:

        image_id = gallery_file.stem.replace(
            "_gradcam", ""
        )

        matches = test_df[
            test_df["image_id"] == image_id
        ]

        if len(matches) != 1:

            print(
                f"Skipping {image_id}: "
                "No unique test-set record."
            )

            continue

        row = matches.iloc[0]

        image_path = (
            DATASET_DIR / row["image_path"]
        )

        if not image_path.exists():

            print(
                f"Skipping {image_id}: "
                "Original image not found."
            )

            continue

        actual_class = row["dx"]

        image = tf.keras.utils.load_img(
            image_path,
            target_size=IMG_SIZE
        )

        image_array = (
            tf.keras.utils.img_to_array(image)
        )

        image_array = np.expand_dims(
            image_array,
            axis=0
        ).astype(np.float32)

        image_array = preprocess_input(
            image_array
        )

        probabilities = model.predict(
            image_array,
            verbose=0
        )[0]

        predicted_index = int(
            np.argmax(probabilities)
        )

        predicted_class = CLASSES[
            predicted_index
        ]

        confidence = float(
            probabilities[predicted_index]
        )

        correct = bool(
            actual_class == predicted_class
        )

        metadata[gallery_file.name] = {

            "image_id": image_id,

            "actual_class": actual_class,

            "actual_name": CLASS_NAMES[
                actual_class
            ],

            "predicted_class": predicted_class,

            "predicted_name": CLASS_NAMES[
                predicted_class
            ],

            "confidence": confidence,

            "correct": correct,

            "split": "test",

            "probabilities": {
                class_name: float(
                    probabilities[index]
                )
                for index, class_name
                in enumerate(CLASSES)
            }
        }

        print(
            f"{image_id} | "
            f"Actual: {actual_class.upper()} | "
            f"Predicted: {predicted_class.upper()} | "
            f"Confidence: {confidence * 100:.2f}% | "
            f"{'Correct' if correct else 'Incorrect'}"
        )

    OUTPUT_FILE.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        OUTPUT_FILE,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            metadata,
            file,
            indent=4
        )

    correct_count = sum(
        item["correct"]
        for item in metadata.values()
    )

    incorrect_count = (
        len(metadata) - correct_count
    )

    print("\n" + "=" * 55)

    print("Gallery metadata generated successfully.")

    print(
        f"Verified test samples: {len(metadata)}"
    )

    print(
        f"Correct predictions: {correct_count}"
    )

    print(
        f"Incorrect predictions: {incorrect_count}"
    )

    print(f"Saved to: {OUTPUT_FILE}")

    print("=" * 55)


if __name__ == "__main__":

    generate_gallery_metadata()
