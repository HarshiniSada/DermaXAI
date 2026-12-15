
import tensorflow as tf
import matplotlib.pyplot as plt
import pandas as pd

from model import build_model
from preprocessing import prepare_dataset
from config import MODEL_DIR, OUTPUT_DIR, EPOCHS, SEED

tf.keras.utils.set_random_seed(SEED)


def train_model():

    # Load training and validation datasets
    train_dataset = prepare_dataset(
        "train.csv", training=True
    )

    val_dataset = prepare_dataset(
        "val.csv", training=False
    )

    # Build ResNet-50 model
    model = build_model()

    # Training callbacks
    callbacks = [

        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(MODEL_DIR / "best_model.keras"),
            monitor="val_loss",
            save_best_only=True,
            verbose=1
        ),

        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=3,
            restore_best_weights=True
        ),

        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=2,
            min_lr=1e-6,
            verbose=1
        ),

        tf.keras.callbacks.CSVLogger(
            str(OUTPUT_DIR / "training_log.csv")
        )
    ]

    # Train the model
    print("Starting ResNet-50 training...")

    history = model.fit(
        train_dataset,
        validation_data=val_dataset,
        epochs=EPOCHS,
        callbacks=callbacks
    )

    # Save final model
    model.save(MODEL_DIR / "final_model.keras")

    # Save training history
    pd.DataFrame(history.history).to_csv(
        OUTPUT_DIR / "training_history.csv",
        index=False
    )

    # Generate accuracy graph
    plt.figure(figsize=(8, 5))
    plt.plot(history.history["accuracy"], label="Training")
    plt.plot(history.history["val_accuracy"], label="Validation")
    plt.title("ResNet-50 Model Accuracy")
    plt.xlabel("Epoch")
    plt.ylabel("Accuracy")
    plt.legend()
    plt.grid()
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "accuracy.png")
    plt.close()

    # Generate loss graph
    plt.figure(figsize=(8, 5))
    plt.plot(history.history["loss"], label="Training")
    plt.plot(history.history["val_loss"], label="Validation")
    plt.title("ResNet-50 Model Loss")
    plt.xlabel("Epoch")
    plt.ylabel("Loss")
    plt.legend()
    plt.grid()
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "loss.png")
    plt.close()

    print("Training completed successfully!")
    print("Model saved in:", MODEL_DIR)
    print("Results saved in:", OUTPUT_DIR)


if __name__ == "__main__":
    train_model()
