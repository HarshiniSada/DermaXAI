
import tensorflow as tf
import pandas as pd

from tensorflow.keras.applications.resnet50 import preprocess_input
from tensorflow.keras import layers

from config import (
    DATASET_DIR,
    IMG_SIZE,
    BATCH_SIZE,
    CLASS_MAPPING,
    SEED
)

AUTOTUNE = tf.data.AUTOTUNE

# Data augmentation for training images only
augmentation = tf.keras.Sequential([
    layers.RandomFlip("horizontal_and_vertical", seed=SEED),
    layers.RandomRotation(0.1, seed=SEED),
    layers.RandomZoom(0.1, seed=SEED)
])


def load_image(image_path, label):

    image = tf.io.read_file(image_path)
    image = tf.image.decode_jpeg(image, channels=3)
    image = tf.image.resize(image, IMG_SIZE)
    image = tf.cast(image, tf.float32)

    return image, label


def prepare_dataset(csv_file, training=False):

    df = pd.read_csv(DATASET_DIR / csv_file)

    paths = [
        str(DATASET_DIR / path)
        for path in df["image_path"]
    ]

    labels = df["dx"].map(CLASS_MAPPING)

    if labels.isna().any():
        raise ValueError("Unknown class found in dataset")

    labels = labels.astype("int32").tolist()

    dataset = tf.data.Dataset.from_tensor_slices(
        (paths, labels)
    )

    if training:
        dataset = dataset.shuffle(
            len(df),
            seed=SEED
        )

    dataset = dataset.map(
        load_image,
        num_parallel_calls=AUTOTUNE
    )

    dataset = dataset.batch(BATCH_SIZE)

    if training:
        dataset = dataset.map(
            lambda x, y: (
                augmentation(x, training=True), y
            ),
            num_parallel_calls=AUTOTUNE
        )

    dataset = dataset.map(
        lambda x, y: (preprocess_input(x), y),
        num_parallel_calls=AUTOTUNE
    )

    return dataset.prefetch(AUTOTUNE)


if __name__ == "__main__":
    print("Preprocessing module loaded successfully!")
    print("Image dimensions:", IMG_SIZE)
    print("Batch size:", BATCH_SIZE)
    print("Class mapping:", CLASS_MAPPING)
