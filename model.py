
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import ResNet50
from config import IMG_SIZE, NUM_CLASSES, LEARNING_RATE, SEED

tf.keras.utils.set_random_seed(SEED)


def build_model():

    # Load pretrained ResNet-50
    base_model = ResNet50(
        weights="imagenet",
        include_top=False,
        input_shape=(*IMG_SIZE, 3)
    )

    # Freeze pretrained layers
    base_model.trainable = False

    # Build classification model
    x = layers.GlobalAveragePooling2D(
        name="global_pooling"
    )(base_model.output)

    x = layers.Dense(
        256, activation="relu"
    )(x)

    x = layers.Dropout(0.5)(x)

    outputs = layers.Dense(
        NUM_CLASSES,
        activation="softmax",
        name="predictions"
    )(x)

    model = models.Model(
        inputs=base_model.input,
        outputs=outputs,
        name="Skin_Cancer_ResNet50"
    )

    # Compile model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(
            learning_rate=LEARNING_RATE
        ),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    return model


if __name__ == "__main__":
    model = build_model()
    model.summary()

    print("\nResNet-50 model built successfully!")
    print("Output shape:", model.output_shape)
