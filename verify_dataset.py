
import pandas as pd
from PIL import Image

from config import DATASET_DIR, CLASSES

SPLITS = ["train", "val", "test"]

datasets = {}
errors = []

required_columns = {
    "image_id",
    "lesion_id",
    "dx",
    "image_path"
}

print("=" * 60)
print("DermaXAI - Dataset Verification")
print("=" * 60)

# Verify CSV files
for split in SPLITS:

    csv_path = DATASET_DIR / f"{split}.csv"

    if not csv_path.exists():
        errors.append(f"Missing file: {csv_path}")
        continue

    df = pd.read_csv(csv_path)

    missing_columns = required_columns - set(df.columns)

    if missing_columns:
        errors.append(
            f"{split}: Missing columns {missing_columns}"
        )
        continue

    datasets[split] = df

    print(f"\n{split.upper()} DATASET")
    print("-" * 40)
    print(f"Total images: {len(df)}")
    print(f"Unique lesions: {df['lesion_id'].nunique()}")

    print("\nClass distribution:")
    print(df["dx"].value_counts().reindex(CLASSES, fill_value=0))

    if df[list(required_columns)].isnull().any().any():
        errors.append(f"{split}: Missing metadata values")

    invalid_classes = set(df["dx"].dropna()) - set(CLASSES)

    if invalid_classes:
        errors.append(
            f"{split}: Invalid classes {invalid_classes}"
        )

    for label in CLASSES:
        if label not in df["dx"].values:
            errors.append(f"{split}: Missing class {label}")

    if df["image_id"].duplicated().any():
        errors.append(f"{split}: Duplicate image IDs")

    # Verify image paths and image integrity
    missing_images = []
    corrupted_images = []

    for path in df["image_path"].dropna():

        image_path = DATASET_DIR / str(path)

        if not image_path.is_file():
            missing_images.append(str(image_path))
            continue

        try:
            with Image.open(image_path) as image:
                image.verify()

        except Exception:
            corrupted_images.append(str(image_path))

    print(f"\nMissing images: {len(missing_images)}")
    print(f"Corrupted images: {len(corrupted_images)}")

    if missing_images:
        errors.append(
            f"{split}: {len(missing_images)} missing images"
        )
        print("Examples:", missing_images[:3])

    if corrupted_images:
        errors.append(
            f"{split}: {len(corrupted_images)} corrupted images"
        )


# Check for data leakage
print("\n" + "=" * 60)
print("DATA LEAKAGE VERIFICATION")
print("=" * 60)

pairs = [
    ("train", "val"),
    ("train", "test"),
    ("val", "test")
]

for first, second in pairs:

    if first not in datasets or second not in datasets:
        continue

    for column in ["image_id", "lesion_id"]:

        overlap = (
            set(datasets[first][column].dropna())
            & set(datasets[second][column].dropna())
        )

        print(
            f"{first} vs {second} - "
            f"{column} overlap: {len(overlap)}"
        )

        if overlap:
            errors.append(
                f"Data leakage: {first}/{second}, "
                f"{column}: {len(overlap)} overlaps"
            )


# Overall distribution
if len(datasets) == 3:

    combined = pd.concat(
        datasets.values(),
        ignore_index=True
    )

    total = len(combined)

    print("\n" + "=" * 60)
    print("OVERALL DATASET SUMMARY")
    print("=" * 60)

    print(f"Total images: {total}")

    print("\nOverall class distribution:")
    print(combined["dx"].value_counts())

    for split, df in datasets.items():

        percentage = (
            len(df) / total * 100 if total else 0
        )

        print(
            f"{split}: {len(df)} images "
            f"({percentage:.2f}%)"
        )

    if total != 2000:
        errors.append(
            f"Expected 2000 images, found {total}"
        )

    for label in CLASSES:

        count = (combined["dx"] == label).sum()

        if count != 500:
            errors.append(
                f"{label}: Expected 500 images, found {count}"
            )


# Final result
print("\n" + "=" * 60)

if errors:

    print("DATASET VERIFICATION FAILED")

    for error in errors:
        print(f"- {error}")

    print("\nResolve these issues before training.")
    raise SystemExit(1)

else:

    print("DATASET VERIFICATION PASSED")
    print("Dataset is ready for preprocessing checks.")

print("=" * 60)
