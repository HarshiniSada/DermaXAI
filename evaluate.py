
import tensorflow as tf
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score
)

from preprocessing import prepare_dataset
from config import MODEL_DIR, OUTPUT_DIR, CLASSES


def evaluate_model():

    # Load the best trained model
    model = tf.keras.models.load_model(
        MODEL_DIR / "best_model.keras"
    )

    # Load test dataset
    test_dataset = prepare_dataset(
        "test.csv", training=False
    )

    # Evaluate model
    test_loss, test_accuracy = model.evaluate(
        test_dataset
    )

    print(f"\nTest Loss: {test_loss:.4f}")
    print(f"Test Accuracy: {test_accuracy * 100:.2f}%")

    # Obtain actual labels
    y_true = np.concatenate([
        labels.numpy()
        for images, labels in test_dataset
    ])

    # Generate predictions
    probabilities = model.predict(test_dataset)
    y_pred = np.argmax(probabilities, axis=1)

    # Classification report
    report = classification_report(
        y_true,
        y_pred,
        labels=list(range(len(CLASSES))),
        target_names=CLASSES,
        zero_division=0
    )

    print("\nClassification Report:")
    print(report)

    # Save classification report
    report_dict = classification_report(
        y_true,
        y_pred,
        labels=list(range(len(CLASSES))),
        target_names=CLASSES,
        output_dict=True,
        zero_division=0
    )

    pd.DataFrame(report_dict).transpose().to_csv(
        OUTPUT_DIR / "classification_report.csv"
    )

    # Generate confusion matrix
    cm = confusion_matrix(
        y_true,
        y_pred,
        labels=list(range(len(CLASSES)))
    )

    plt.figure(figsize=(8, 6))

    sns.heatmap(
        cm,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=CLASSES,
        yticklabels=CLASSES
    )

    plt.title("ResNet-50 Confusion Matrix")
    plt.xlabel("Predicted Class")
    plt.ylabel("Actual Class")
    plt.tight_layout()

    plt.savefig(
        OUTPUT_DIR / "confusion_matrix.png",
        dpi=300
    )

    plt.close()

    # Save test metrics
    pd.DataFrame([{
        "test_loss": test_loss,
        "test_accuracy": test_accuracy
    }]).to_csv(
        OUTPUT_DIR / "test_metrics.csv",
        index=False
    )

    print("\nEvaluation completed successfully!")
    print("Results saved in:", OUTPUT_DIR)


if __name__ == "__main__":
    evaluate_model()
