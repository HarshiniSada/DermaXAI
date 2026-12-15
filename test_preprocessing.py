
import tensorflow as tf
import numpy as np

from preprocessing import prepare_dataset
from config import IMG_SIZE, BATCH_SIZE, NUM_CLASSES

print("=" * 60)
print("DermaXAI - Preprocessing Verification")
print("=" * 60)

for split in ["train", "val", "test"]:

    print(f"\nTesting {split.upper()} dataset...")

    dataset = prepare_dataset(
        f"{split}.csv",
        training=(split == "train")
    )

    images, labels = next(iter(dataset))

    print("Image batch shape:", images.shape)
    print("Label batch shape:", labels.shape)
    print("Image data type:", images.dtype)
    print("Label data type:", labels.dtype)

    print("Minimum pixel value:",
          tf.reduce_min(images).numpy())

    print("Maximum pixel value:",
          tf.reduce_max(images).numpy())

    print("Labels:", labels.numpy())

    assert tuple(images.shape[1:]) == (*IMG_SIZE, 3)
    assert images.shape[0] <= BATCH_SIZE
    assert images.shape[0] == labels.shape[0]

    assert np.isfinite(images.numpy()).all()
    assert np.all(labels.numpy() >= 0)
    assert np.all(labels.numpy() < NUM_CLASSES)

    print(f"{split.upper()} preprocessing passed.")

print("\n" + "=" * 60)
print("PREPROCESSING VERIFICATION PASSED")
print("Dataset batches are ready for model training.")
print("=" * 60)
