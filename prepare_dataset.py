
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import GroupShuffleSplit

from config import (
    DATASET_DIR,
    OUTPUT_DIR,
    CLASSES,
    CLASS_NAMES,
    IMAGES_PER_CLASS,
    SEED
)

EDA_DIR = OUTPUT_DIR / "eda"
EDA_DIR.mkdir(parents=True, exist_ok=True)

sns.set_theme(style="whitegrid")

print("=" * 60)
print("DermaXAI - Dataset Preparation")
print("=" * 60)


# 1. Load metadata

print("\nSTEP 1: Loading metadata...")

metadata_path = DATASET_DIR / "HAM10000_metadata.csv"

if not metadata_path.exists():
    raise FileNotFoundError(
        "HAM10000_metadata.csv not found in dataset folder."
    )

df = pd.read_csv(metadata_path)

print("Total records:", len(df))
print("Columns:", df.columns.tolist())
print("\nFirst five records:")
print(df.head())

print("\nMissing values:")
print(df.isnull().sum())

print("\nOriginal class distribution:")
print(df["dx"].value_counts())


# 2. Locate image files

print("\nSTEP 2: Locating images...")

image_paths = {}

for path in DATASET_DIR.rglob("*"):

    if path.is_file() and path.suffix.lower() in [
        ".jpg", ".jpeg"
    ]:

        if path.stem in image_paths:
            raise ValueError(
                f"Duplicate image filename: {path.stem}"
            )

        image_paths[path.stem] = (
            path.relative_to(DATASET_DIR).as_posix()
        )

df["image_path"] = df["image_id"].map(image_paths)

missing = df["image_path"].isna().sum()

print("Images located:", len(image_paths))
print("Missing images:", missing)

if missing > 0:
    raise ValueError(
        f"{missing} images are missing. "
        "Check both downloaded image folders."
    )


# 3. Exploratory Data Analysis

print("\nSTEP 3: Performing EDA...")

plt.figure(figsize=(10, 6))

sns.countplot(
    data=df,
    x="dx",
    order=df["dx"].value_counts().index,
    color="#0F766E"
)

plt.title("Original HAM10000 Class Distribution")
plt.xlabel("Lesion Class")
plt.ylabel("Number of Images")
plt.tight_layout()

plt.savefig(
    EDA_DIR / "original_class_distribution.png",
    dpi=300
)

plt.close()


# Age distribution

plt.figure(figsize=(10, 6))

sns.histplot(
    data=df,
    x="age",
    bins=20,
    kde=True,
    color="#0F766E"
)

plt.title("Patient Age Distribution")
plt.xlabel("Age")
plt.ylabel("Number of Images")
plt.tight_layout()

plt.savefig(
    EDA_DIR / "age_distribution.png",
    dpi=300
)

plt.close()


# Sex distribution

plt.figure(figsize=(8, 6))

sns.countplot(
    data=df,
    x="sex",
    color="#0F766E"
)

plt.title("Sex Distribution in Dataset")
plt.xlabel("Sex")
plt.ylabel("Number of Images")
plt.tight_layout()

plt.savefig(
    EDA_DIR / "sex_distribution.png",
    dpi=300
)

plt.close()


# Lesion localisation

plt.figure(figsize=(12, 7))

sns.countplot(
    data=df,
    y="localization",
    order=df["localization"].value_counts().index,
    color="#0F766E"
)

plt.title("Lesion Localisation Distribution")
plt.xlabel("Number of Images")
plt.ylabel("Body Location")
plt.tight_layout()

plt.savefig(
    EDA_DIR / "lesion_localisation.png",
    dpi=300
)

plt.close()


# 4. Filter selected classes

print("\nSTEP 4: Filtering selected classes...")

filtered = df[df["dx"].isin(CLASSES)].copy()

print("Images after filtering:", len(filtered))
print(filtered["dx"].value_counts())

required = [
    "image_id",
    "lesion_id",
    "dx",
    "image_path"
]

if filtered[required].isnull().any().any():
    raise ValueError("Missing required metadata values.")

if filtered["image_id"].duplicated().any():
    raise ValueError("Duplicate image IDs found.")

if filtered.groupby("lesion_id")["dx"].nunique().max() > 1:
    raise ValueError("Inconsistent labels for the same lesion.")

filtered.to_csv(
    DATASET_DIR / "filtered_metadata.csv",
    index=False
)


# 5. Balance the dataset

print("\nSTEP 5: Balancing dataset...")

balanced_parts = []

for label in CLASSES:

    class_data = filtered[
        filtered["dx"] == label
    ]

    if len(class_data) < IMAGES_PER_CLASS:
        raise ValueError(
            f"Not enough images for {label}"
        )

    selected = class_data.sample(
        n=IMAGES_PER_CLASS,
        random_state=SEED
    )

    balanced_parts.append(selected)

balanced = pd.concat(
    balanced_parts,
    ignore_index=True
)

balanced = balanced.sample(
    frac=1,
    random_state=SEED
).reset_index(drop=True)

balanced.to_csv(
    DATASET_DIR / "balanced_metadata.csv",
    index=False
)

print("Balanced dataset size:", len(balanced))
print(balanced["dx"].value_counts())


# Balanced class distribution

plt.figure(figsize=(10, 6))

sns.countplot(
    data=balanced,
    x="dx",
    order=CLASSES,
    color="#0F766E"
)

plt.title("Balanced Four-Class Dataset")
plt.xlabel("Lesion Class")
plt.ylabel("Number of Images")
plt.tight_layout()

plt.savefig(
    EDA_DIR / "balanced_class_distribution.png",
    dpi=300
)

plt.close()


# 6. Lesion-level dataset splitting

print("\nSTEP 6: Splitting dataset...")

train_parts = []
val_parts = []
test_parts = []

for label in CLASSES:

    class_data = balanced[
        balanced["dx"] == label
    ].reset_index(drop=True)

    best_score = float("inf")
    best_split = None

    # Search for a grouped split close to 70:15:15
    for attempt in range(100):

        first_split = GroupShuffleSplit(
            n_splits=1,
            test_size=0.30,
            random_state=SEED + attempt
        )

        train_idx, temp_idx = next(
            first_split.split(
                class_data,
                groups=class_data["lesion_id"]
            )
        )

        train_class = class_data.iloc[train_idx]
        temp_class = class_data.iloc[temp_idx]

        second_split = GroupShuffleSplit(
            n_splits=1,
            test_size=0.50,
            random_state=SEED + attempt
        )

        val_idx, test_idx = next(
            second_split.split(
                temp_class,
                groups=temp_class["lesion_id"]
            )
        )

        val_class = temp_class.iloc[val_idx]
        test_class = temp_class.iloc[test_idx]

        total = len(class_data)

        score = (
            abs(len(train_class) - total * 0.70)
            + abs(len(val_class) - total * 0.15)
            + abs(len(test_class) - total * 0.15)
        )

        if score < best_score:

            best_score = score

            best_split = (
                train_class,
                val_class,
                test_class
            )

        if score == 0:
            break

    train_class, val_class, test_class = best_split

    train_parts.append(train_class)
    val_parts.append(val_class)
    test_parts.append(test_class)


train_df = pd.concat(
    train_parts,
    ignore_index=True
)

val_df = pd.concat(
    val_parts,
    ignore_index=True
)

test_df = pd.concat(
    test_parts,
    ignore_index=True
)


# Shuffle each split

train_df = train_df.sample(
    frac=1,
    random_state=SEED
).reset_index(drop=True)

val_df = val_df.sample(
    frac=1,
    random_state=SEED
).reset_index(drop=True)

test_df = test_df.sample(
    frac=1,
    random_state=SEED
).reset_index(drop=True)


# 7. Prevent data leakage

print("\nSTEP 7: Checking data leakage...")

train_lesions = set(train_df["lesion_id"])
val_lesions = set(val_df["lesion_id"])
test_lesions = set(test_df["lesion_id"])

assert not train_lesions.intersection(val_lesions)
assert not train_lesions.intersection(test_lesions)
assert not val_lesions.intersection(test_lesions)

assert (
    len(train_df) + len(val_df) + len(test_df)
    == len(balanced)
)

print("No lesion-level data leakage detected.")


# 8. Save final datasets

print("\nSTEP 8: Saving dataset splits...")

train_df.to_csv(
    DATASET_DIR / "train.csv",
    index=False
)

val_df.to_csv(
    DATASET_DIR / "val.csv",
    index=False
)

test_df.to_csv(
    DATASET_DIR / "test.csv",
    index=False
)

print("Training images:", len(train_df))
print("Validation images:", len(val_df))
print("Testing images:", len(test_df))


# 9. Generate split distribution graph

distribution = pd.DataFrame({

    "Training":
        train_df["dx"].value_counts(),

    "Validation":
        val_df["dx"].value_counts(),

    "Testing":
        test_df["dx"].value_counts()

}).reindex(CLASSES).fillna(0).astype(int)

distribution.to_csv(
    EDA_DIR / "split_distribution.csv"
)

distribution.plot(
    kind="bar",
    figsize=(11, 6),
    color=["#0F766E", "#2DD4BF", "#818CF8"]
)

plt.title("Train, Validation and Test Distribution")
plt.xlabel("Lesion Class")
plt.ylabel("Number of Images")
plt.xticks(rotation=0)
plt.legend()
plt.tight_layout()

plt.savefig(
    EDA_DIR / "dataset_split_distribution.png",
    dpi=300
)

plt.close()


# 10. Final summary

print("\n" + "=" * 60)
print("DATASET PREPARATION COMPLETED")
print("=" * 60)

print("\nSelected classes:")

for label in CLASSES:
    print(label, "-", CLASS_NAMES[label])

print("\nTotal selected images:", len(balanced))

print("\nFinal class-wise distribution:")
print(distribution)

print("\nEDA graphs saved in:", EDA_DIR)

print("\nGenerated CSV files:")

print("1. filtered_metadata.csv")
print("2. balanced_metadata.csv")
print("3. train.csv")
print("4. val.csv")
print("5. test.csv")

print("\nNext step: python verify_dataset.py")
print("=" * 60)
