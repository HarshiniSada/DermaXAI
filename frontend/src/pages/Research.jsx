import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Maximize2,
  X,
  Download,
} from 'lucide-react'

import ageDistribution from '../assets/eda/age_distribution.png'
import balancedDistribution from '../assets/eda/balanced_class_distribution.png'
import splitDistribution from '../assets/eda/dataset_split_distribution.png'
import lesionLocalisation from '../assets/eda/lesion_localisation.png'
import originalDistribution from '../assets/eda/original_class_distribution.png'
import sexDistribution from '../assets/eda/sex_distribution.png'

const objectives = [
  'Establish a four-class skin lesion classification baseline using transfer learning.',
  'Construct a balanced experimental dataset with lesion-level separation between training, validation and test partitions.',
  'Evaluate classification performance using accuracy, precision, recall, F1-score and confusion matrix analysis.',
  'Investigate spatial contributions to model predictions using Grad-CAM.',
  'Develop an interactive research interface for classification, visual interpretation and experimental evaluation.',
]

const categories = [
  ['MEL', 'Melanoma', 1113, 500],
  ['NV', 'Melanocytic Nevi', 6705, 500],
  ['BCC', 'Basal Cell Carcinoma', 514, 500],
  ['BKL', 'Benign Keratosis-like Lesions', 1099, 500],
]

const excludedCategories = [
  ['AKIEC', 'Actinic Keratoses and Intraepithelial Carcinoma', 327],
  ['VASC', 'Vascular Lesions', 142],
  ['DF', 'Dermatofibroma', 115],
]

const figures = [
  {
    id: '01',
    title: 'Original class distribution',
    image: originalDistribution,
    description:
      'Distribution of the seven diagnostic categories in HAM10000 before experimental class selection and balancing.',
    group: 'distribution',
  },
  {
    id: '02',
    title: 'Balanced experimental distribution',
    image: balancedDistribution,
    description:
      'The selected experimental subset contains 500 images from each of the four lesion categories.',
    group: 'distribution',
  },
  {
    id: '03',
    title: 'Dataset partition distribution',
    image: splitDistribution,
    description:
      'Class-wise allocation across training, validation and held-out test partitions.',
    group: 'distribution',
  },
  {
    id: '04',
    title: 'Age distribution',
    image: ageDistribution,
    description:
      'Distribution of recorded age values in the source dataset metadata.',
    group: 'metadata',
  },
  {
    id: '05',
    title: 'Sex distribution',
    image: sexDistribution,
    description:
      'Distribution of recorded sex categories in the source dataset metadata.',
    group: 'metadata',
  },
  {
    id: '06',
    title: 'Lesion localisation',
    image: lesionLocalisation,
    description:
      'Anatomical localisation categories recorded in the HAM10000 metadata.',
    group: 'metadata',
  },
]

const modelConfiguration = [
  ['Base architecture', 'ResNet-50'],
  ['Initial weights', 'ImageNet'],
  ['Input dimensions', '224 × 224 × 3'],
  ['Backbone configuration', 'Frozen'],
  ['Pooling layer', 'Global average pooling'],
  ['Dense layer', '256 units · ReLU'],
  ['Dropout rate', '0.5'],
  ['Output layer', '4 units · Softmax'],
  ['Optimiser', 'Adam'],
  ['Initial learning rate', '0.001'],
  ['Loss function', 'Sparse categorical crossentropy'],
  ['Batch size', '16'],
  ['Training epochs', '5'],
  ['Checkpoint criterion', 'Minimum validation loss'],
  ['Random seed', '42'],
]

const architectureLayers = [
  {
    title: 'Dermoscopic input',
    detail: '224 × 224 × 3',
    description: 'Resized RGB image with ResNet-50 preprocessing.',
  },
  {
    title: 'ResNet-50 backbone',
    detail: 'ImageNet pretrained · Frozen',
    description: 'Hierarchical convolutional feature extraction.',
  },
  {
    title: 'Final residual block',
    detail: '7 × 7 × 2048',
    description: 'conv5_block3_out — target activation layer for Grad-CAM.',
  },
  {
    title: 'Global average pooling',
    detail: '2048 features',
    description: 'Spatial aggregation of extracted feature maps.',
  },
  {
    title: 'Dense classification layer',
    detail: '256 units · ReLU',
    description: 'Trainable representation for the selected lesion categories.',
  },
  {
    title: 'Dropout',
    detail: 'Rate: 0.5',
    description: 'Regularisation during classifier training.',
  },
  {
    title: 'Softmax classification',
    detail: '4 output scores',
    description: 'MEL · NV · BCC · BKL',
  },
]

const explanationLayers = [
  {
    title: 'Model activations and predicted score',
    detail: 'Grad-CAM inputs',
    description:
      'Uses the final residual block feature maps and the predicted class softmax score.',
  },
  {
    title: 'Gradient computation',
    detail: 'TensorFlow GradientTape',
    description:
      'Computes gradients of the target score with respect to the selected feature maps.',
  },
  {
    title: 'Weighted activation map',
    detail: '7 × 7 spatial map',
    description:
      'Gradient averaging, weighted feature combination, ReLU and normalisation.',
  },
  {
    title: 'Grad-CAM visualisation',
    detail: 'Explanation output',
    description:
      'Resized activation heatmap and overlay for visual interpretation.',
  },
]

const preprocessingSteps = [
  [
    'Image decoding',
    'Dermoscopic images are decoded into three-channel RGB tensors.',
  ],
  [
    'Spatial resizing',
    'Images are resized to 224 × 224 pixels to match the model input dimensions.',
  ],
  [
    'Model-specific preprocessing',
    'TensorFlow ResNet-50 preprocessing is applied before feature extraction.',
  ],
  [
    'Training augmentation',
    'Random horizontal and vertical flipping, rotation and zoom are applied to training images only.',
  ],
]

const limitations = [
  [
    'Limited experimental dataset',
    'The baseline uses 2,000 images from four selected categories rather than the complete HAM10000 dataset.',
  ],
  [
    'Artificial class balance',
    'Equal class representation supports controlled evaluation but does not reproduce real-world disease prevalence.',
  ],
  [
    'Internal evaluation',
    'The model has been evaluated on an internal held-out test set. Independent external validation and patient-level independence have not been established.',
  ],
  [
    'Restricted training configuration',
    'The frozen backbone and five-epoch training experiment provide a baseline rather than an extensively optimised model.',
  ],
  [
    'Coarse spatial explanations',
    'Grad-CAM is derived from 7 × 7 feature maps and does not provide precise lesion segmentation or establish causal reasoning.',
  ],
  [
    'Uncalibrated prediction scores',
    'Softmax scores are not validated clinical risk estimates. High model confidence does not guarantee prediction correctness.',
  ],
]

const completedWork = [
  'Dataset exploration and metadata analysis',
  'Four-class selection and balanced sampling',
  'Lesion-level training, validation and test separation',
  'Image preprocessing and training augmentation',
  'ResNet-50 baseline training',
  'Held-out test evaluation',
  'Grad-CAM implementation',
  'Generation of 12 test-sample visualisations',
  'FastAPI inference integration',
  'Interactive React research interface',
]

const futureWork = [
  {
    title: 'Expanded dataset evaluation',
    description:
      'Investigate the larger four-class dataset with appropriate imbalance-handling strategies and a controlled evaluation protocol.',
  },
  {
    title: 'Model fine-tuning',
    description:
      'Evaluate selective unfreezing of pretrained layers, learning-rate adjustments and regularisation.',
  },
  {
    title: 'SHAP integration',
    description:
      'Investigate complementary feature-attribution explanations using SHAP.',
  },
  {
    title: 'Comparative explainability',
    description:
      'Compare explanation characteristics, consistency and computational requirements.',
  },
  {
    title: 'Robustness and generalisation',
    description:
      'Investigate model behaviour under distribution shifts and pursue independent validation where feasible.',
  },
]

const references = [
  {
    authors: 'Tschandl, P., Rosendahl, C., & Kittler, H.',
    year: '2018',
    title:
      'The HAM10000 dataset, a large collection of multi-source dermatoscopic images of common pigmented skin lesions.',
    publication: 'Scientific Data, 5, 180161.',
    url: 'https://doi.org/10.1038/sdata.2018.161',
    relevance: 'Dataset foundation',
  },
  {
    authors: 'He, K., Zhang, X., Ren, S., & Sun, J.',
    year: '2016',
    title: 'Deep Residual Learning for Image Recognition.',
    publication:
      'IEEE Conference on Computer Vision and Pattern Recognition.',
    url: 'https://arxiv.org/abs/1512.03385',
    relevance: 'Model architecture',
  },
  {
    authors: 'Selvaraju, R. R., et al.',
    year: '2017',
    title:
      'Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization.',
    publication:
      'IEEE International Conference on Computer Vision.',
    url: 'https://arxiv.org/abs/1610.02391',
    relevance: 'Implemented explainability method',
  },
  {
    authors: 'Lundberg, S. M., & Lee, S. I.',
    year: '2017',
    title: 'A Unified Approach to Interpreting Model Predictions.',
    publication:
      'Advances in Neural Information Processing Systems.',
    url: 'https://arxiv.org/abs/1705.07874',
    relevance: 'Proposed next-phase methodology',
  },
]

const sectionLinks = [
  ['background', 'Research background'],
  ['dataset', 'Dataset'],
  ['eda', 'Exploratory analysis'],
  ['methodology', 'Methodology'],
  ['architecture', 'Architecture'],
  ['findings', 'Findings'],
  ['limitations', 'Limitations'],
  ['progress', 'Research progress'],
  ['references', 'References'],
]

const technologyStack = [
  [
    'Machine learning',
    'Python, TensorFlow, Keras, ResNet-50',
  ],
  [
    'Data preparation',
    'Pandas, NumPy, Scikit-learn',
  ],
  [
    'Image processing and visualisation',
    'OpenCV, Pillow, Matplotlib, Seaborn',
  ],
  [
    'Backend integration',
    'FastAPI, Uvicorn',
  ],
  [
    'Frontend interface',
    'React, Tailwind CSS, Recharts, Vite',
  ],
  [
    'Development and version control',
    'Visual Studio Code, Git, GitHub',
  ],
]

const sectionClass =
  'section-spacing scroll-mt-28 border-b border-[#DCE5ED]'

const paragraphClass =
  'leading-8 text-[#526D82]'

const primaryButton =
  'inline-flex items-center justify-center gap-3 rounded-md bg-[#142D4E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#23466B]'


function SectionHeading({ label, title, description }) {
  return (
    <div className="mb-9">
      <p className="section-label">{label}</p>

      <h2 className="mt-4 font-serif text-[34px] leading-tight text-[#142D4E] md:text-[42px]">
        {title}
      </h2>

      {description && (
        <p className="mt-4 max-w-3xl leading-8 text-[#526D82]">
          {description}
        </p>
      )}
    </div>
  )
}

function TextBlock({ title, children }) {
  return (
    <div>
      <h3 className="font-serif text-2xl text-[#142D4E]">
        {title}
      </h3>

      <div className="mt-4 leading-8 text-[#526D82]">
        {children}
      </div>
    </div>
  )
}

function StatGrid({ items, columns = 4 }) {
  return (
    <div
      className={`grid grid-cols-2 gap-y-8 border-y border-[#DCE5ED] py-9 ${
        columns === 3
          ? 'lg:grid-cols-3'
          : 'lg:grid-cols-4'
      }`}
    >
      {items.map(([value, label], index) => (
        <div
          key={label}
          className={`px-5 first:pl-0 ${
            index > 0
              ? 'lg:border-l lg:border-[#DCE5ED]'
              : ''
          }`}
        >
          <p className="font-serif text-[34px] leading-tight md:text-[42px]">
            {value}
          </p>

          <p className="mt-3 text-sm leading-6 text-[#526D82]">
            {label}
          </p>
        </div>
      ))}
    </div>
  )
}

function DetailList({ items }) {
  return (
    <dl className="divide-y divide-[#DCE5ED]">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[1fr_1.1fr] gap-4 py-3 text-sm"
        >
          <dt className="text-[#526D82]">
            {label}
          </dt>

          <dd className="text-right font-medium">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function FigureCard({ figure, onExpand }) {
  return (
    <figure className="overflow-hidden rounded-lg border border-[#DCE5ED] bg-white">

      <div className="flex items-center justify-between gap-4 border-b border-[#DCE5ED] px-6 py-4">
        <span className="section-label">
          Figure {figure.id}
        </span>

        <button
          type="button"
          onClick={() => onExpand(figure)}
          className="rounded border border-[#DCE5ED] p-2 text-[#526D82] transition hover:bg-[#EAF0F5]"
          aria-label={`Expand ${figure.title}`}
        >
          <Maximize2 size={17} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onExpand(figure)}
        className="block w-full bg-white p-4"
        aria-label={`View ${figure.title}`}
      >
        <img
          src={figure.image}
          alt={figure.title}
          className="h-[280px] w-full object-contain md:h-[320px]"
        />
      </button>

      <figcaption className="border-t border-[#DCE5ED] p-6">

        <h3 className="font-serif text-2xl text-[#142D4E]">
          {figure.title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-[#526D82]">
          {figure.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

          <button
            type="button"
            onClick={() => onExpand(figure)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#142D4E] hover:underline"
          >
            <Maximize2 size={15} />
            Expand figure
          </button>

          <a
            href={figure.image}
            download
            className="inline-flex items-center gap-2 text-sm text-[#526D82] hover:text-[#142D4E]"
          >
            <Download size={15} />
            Download
          </a>

        </div>
      </figcaption>
    </figure>
  )
}

function ArchitectureFlow({ layers, highlightIndex }) {
  return (
    <div>
      {layers.map((layer, index) => {
        const isLast = index === layers.length - 1
        const isHighlighted = index === highlightIndex

        return (
          <div key={layer.title}>

            <div
              className={`rounded-md border p-5 ${
                isLast
                  ? 'border-[#142D4E] bg-[#142D4E] text-white'
                  : isHighlighted
                    ? 'border-[#7894AA] bg-[#EAF0F5]'
                    : 'border-[#DCE5ED] bg-[#F7F6F2]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="font-serif text-xl">
                  {layer.title}
                </h3>

                <span
                  className={`text-xs ${
                    isLast
                      ? 'text-white/80'
                      : 'text-[#526D82]'
                  }`}
                >
                  {layer.detail}
                </span>

              </div>

              <p
                className={`mt-2 text-sm leading-6 ${
                  isLast
                    ? 'text-white/80'
                    : 'text-[#526D82]'
                }`}
              >
                {layer.description}
              </p>
            </div>

            {!isLast && (
              <div className="flex justify-center py-2">
                <ArrowDown
                  size={19}
                  className="text-[#526D82]"
                />
              </div>
            )}

          </div>
        )
      })}
    </div>
  )
}

function ExpandedFigure({ figure, onClose }) {
  useEffect(() => {
    if (!figure) return

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [figure, onClose])

  if (!figure) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142D4E]/75 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={figure.title}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white"
      >

        <div className="flex items-start justify-between gap-5 border-b border-[#DCE5ED] p-6">

          <div>
            <p className="section-label">
              Figure {figure.id}
            </p>

            <h3 className="mt-2 font-serif text-[28px]">
              {figure.title}
            </h3>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="rounded border border-[#DCE5ED] p-2 hover:bg-[#EAF0F5]"
            aria-label="Close expanded figure"
          >
            <X size={22} />
          </button>

        </div>

        <div className="p-4 md:p-8">
          <img
            src={figure.image}
            alt={figure.title}
            className="max-h-[62vh] w-full object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#DCE5ED] p-6">

          <p className="max-w-2xl text-sm leading-7 text-[#526D82]">
            {figure.description}
          </p>

          <a
            href={figure.image}
            download
            className={primaryButton}
          >
            <Download size={17} />
            Download figure
          </a>

        </div>

      </div>
    </div>
  )
}

export default function Research() {
  const [figureFilter, setFigureFilter] = useState('all')
  const [expandedFigure, setExpandedFigure] = useState(null)

  const visibleFigures = figures.filter(
    (figure) =>
      figureFilter === 'all' ||
      figure.group === figureFilter
  )

  return (
    <div className="bg-[#F7F6F2] text-[#142D4E]">

      {/* =========================================
          RESEARCH HERO
      ========================================= */}

      <section className="border-b border-[#DCE5ED]">

        <div className="page-container grid items-center gap-12 py-16 lg:grid-cols-[1.25fr_0.85fr] lg:gap-20 lg:py-20">

          <div>

            <p className="section-label">
              Research and methodology
            </p>

            <h1 className="mt-6 font-serif text-[44px] leading-[1.08] tracking-tight sm:text-[54px] xl:text-[62px]">
              The research behind DermaXAI
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#526D82]">
              An experimental investigation of dermoscopic
              image classification, transfer learning and
              visual explainability using deep neural networks.
            </p>

            <a
              href="#architecture"
              className="mt-8 inline-flex items-center gap-3 border-b border-[#142D4E] pb-1 text-sm font-medium"
            >
              Explore system architecture
              <ArrowDown size={17} />
            </a>

          </div>

          <div className="border-l border-[#DCE5ED] pl-7 lg:pl-10">

            <p className="section-label">
              Research project
            </p>

            <h2 className="mt-4 font-serif text-[27px] leading-snug">
              Explainable AI for Skin Lesion Classification
              Using Deep Learning
            </h2>

            <div className="mt-7 border-t border-[#DCE5ED] pt-3">

              <DetailList
                items={[
                  ['Institution', 'GITAM University'],
                  ['Department', 'Computer Science and Engineering'],
                  ['Academic year', '2026–2027'],
                  ['Current phase', 'Baseline / Review 1'],
                ]}
              />

            </div>

          </div>

        </div>

      </section>

      {/* =========================================
          TABLE OF CONTENTS
      ========================================= */}

      <div className="border-b border-[#DCE5ED]">

        <nav
          className="page-container py-6"
          aria-label="Research sections"
        >

          <p className="section-label mb-4">
            On this page
          </p>

          <div className="flex flex-wrap gap-x-7 gap-y-3">

            {sectionLinks.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-sm text-[#526D82] transition hover:text-[#142D4E] hover:underline"
              >
                {label}
              </a>
            ))}

          </div>

        </nav>

      </div>

      <div className="page-container">

        {/* =========================================
            01. RESEARCH BACKGROUND
        ========================================= */}

        <section
          id="background"
          className={sectionClass}
        >

          <SectionHeading
            label="01 / Research context"
            title="Understanding the research problem"
          />

          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">

            <div className="space-y-8">

              <TextBlock title="Background">
                <p>
                  Convolutional neural networks can learn
                  complex visual representations from
                  dermoscopic images. Transfer learning
                  enables pretrained architectures to be
                  adapted to specialised classification
                  tasks using comparatively limited datasets.
                </p>
              </TextBlock>

              <TextBlock title="Problem statement">
                <p>
                  Classification scores alone provide
                  limited information about the spatial
                  image features associated with a model
                  prediction. This makes it difficult to
                  examine whether predictions are supported
                  by relevant lesion features or potentially
                  unrelated visual patterns.
                </p>
              </TextBlock>

              <TextBlock title="Research motivation">
                <p>
                  This project investigates classification
                  performance and visual explainability
                  within a controlled four-class experimental
                  framework, examining model behaviour beyond
                  aggregate accuracy.
                </p>
              </TextBlock>

            </div>

            <div className="research-panel">

              <p className="section-label">
                Research objectives
              </p>

              <h3 className="mt-4 font-serif text-[28px]">
                Experimental objectives
              </h3>

              <div className="mt-6">

                {objectives.map((objective, index) => (
                  <div
                    key={objective}
                    className="flex gap-5 border-b border-[#DCE5ED] py-5 last:border-b-0"
                  >

                    <span className="font-serif text-2xl text-[#526D82]">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <p className="leading-7 text-[#526D82]">
                      {objective}
                    </p>

                  </div>
                ))}

              </div>

            </div>

          </div>

          <div className="mt-12 border-l-2 border-[#526D82] bg-[#EAF0F5] p-7 md:p-9">

            <p className="section-label">
              Central research question
            </p>

            <p className="mt-4 max-w-4xl font-serif text-[25px] leading-relaxed">
              How can transfer learning and spatial
              explainability be combined to examine both
              predictive performance and the visual
              features associated with skin lesion predictions?
            </p>

          </div>

        </section>

        {/* =========================================
            02. DATASET
        ========================================= */}

        <section
          id="dataset"
          className={sectionClass}
        >

          <SectionHeading
            label="02 / Dataset foundation"
            title="The HAM10000 dataset"
            description="Human Against Machine with 10,000 training images — a multi-source collection of dermoscopic images of common pigmented skin lesions."
          />

          <StatGrid
            items={[
              ['10,015', 'Original dataset images'],
              ['7', 'Original diagnostic categories'],
              ['9,431', 'Images in selected categories'],
              ['2,000', 'Balanced experimental images'],
            ]}
          />

          <div className="mt-10 max-w-4xl">

            <h3 className="font-serif text-[28px]">
              Experimental class selection
            </h3>

            <p className={`mt-4 ${paragraphClass}`}>
              Four diagnostic categories were selected
              for the initial baseline experiment. A balanced
              subset of 500 images per category was constructed
              to establish equal class representation and
              manageable computational requirements.
            </p>

            <p className={`mt-4 ${paragraphClass}`}>
              This sampling strategy provides a controlled
              starting point for evaluation but does not
              represent the original dataset distribution
              or real-world disease prevalence.
            </p>

            <a
              href="https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 border-b border-[#142D4E] pb-1 text-sm font-medium"
            >
              Access HAM10000 dataset
              <ArrowUpRight size={16} />
            </a>

          </div>

          <div className="mt-10 overflow-hidden rounded-lg border border-[#DCE5ED] bg-white">

            <div className="border-b border-[#DCE5ED] p-6">

              <p className="section-label">
                Table 01
              </p>

              <h3 className="mt-3 font-serif text-2xl">
                Selected lesion categories
              </h3>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px] text-left text-sm">

                <thead className="bg-[#EAF0F5] text-[#526D82]">

                  <tr>
                    <th className="px-6 py-4 font-medium">
                      Class
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Diagnostic category
                    </th>

                    <th className="px-6 py-4 text-right font-medium">
                      Source images
                    </th>

                    <th className="px-6 py-4 text-right font-medium">
                      Selected images
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {categories.map(
                    ([code, name, original, selected]) => (
                      <tr
                        key={code}
                        className="border-b border-[#DCE5ED]"
                      >

                        <td className="px-6 py-5 font-semibold">
                          {code}
                        </td>

                        <td className="px-6 py-5">
                          {name}
                        </td>

                        <td className="px-6 py-5 text-right tabular-nums">
                          {original.toLocaleString()}
                        </td>

                        <td className="px-6 py-5 text-right tabular-nums">
                          {selected}
                        </td>

                      </tr>
                    )
                  )}

                  <tr className="bg-[#F7F6F2] font-semibold">

                    <td
                      className="px-6 py-5"
                      colSpan={2}
                    >
                      Total
                    </td>

                    <td className="px-6 py-5 text-right">
                      9,431
                    </td>

                    <td className="px-6 py-5 text-right">
                      2,000
                    </td>

                  </tr>

                </tbody>

              </table>

            </div>

          </div>

          <div className="mt-10">

            <h3 className="font-serif text-2xl">
              Categories outside the experimental scope
            </h3>

            <p className="mt-3 text-[#526D82]">
              The remaining three categories, comprising
              584 images, are not included in the
              current experiment.
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-3">

              {excludedCategories.map(
                ([code, name, count]) => (
                  <div
                    key={code}
                    className="border-t border-[#DCE5ED] pt-5"
                  >

                    <p className="section-label">
                      {code}
                    </p>

                    <h4 className="mt-3 font-serif text-xl">
                      {name}
                    </h4>

                    <p className="mt-3 text-sm text-[#526D82]">
                      {count} source images
                    </p>

                  </div>
                )
              )}

            </div>

          </div>

        </section>

        {/* =========================================
            03. EXPLORATORY DATA ANALYSIS
        ========================================= */}

        <section
          id="eda"
          className={sectionClass}
        >

          <SectionHeading
            label="03 / Exploratory data analysis"
            title="Examining the dataset"
            description="Exploratory analysis was conducted to examine class imbalance, experimental sampling and available image-associated metadata before model training."
          />

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5ED] pb-5">

            <div className="flex flex-wrap gap-2">

              {[
                ['all', 'All figures'],
                ['distribution', 'Class distributions'],
                ['metadata', 'Metadata analysis'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={figureFilter === value}
                  onClick={() => setFigureFilter(value)}
                  className={`rounded-md border px-4 py-3 text-sm font-medium transition ${
                    figureFilter === value
                      ? 'border-[#142D4E] bg-[#142D4E] text-white'
                      : 'border-[#DCE5ED] bg-white text-[#526D82] hover:bg-[#EAF0F5]'
                  }`}
                >
                  {label}
                </button>
              ))}

            </div>

            <p className="text-sm text-[#526D82]">
              Showing {visibleFigures.length} of{' '}
              {figures.length} figures
            </p>

          </div>

          <div className="grid gap-7 lg:grid-cols-2">

            {visibleFigures.map((figure) => (
              <FigureCard
                key={figure.id}
                figure={figure}
                onExpand={setExpandedFigure}
              />
            ))}

          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">

            <div>

              <p className="section-label">
                Interpretation
              </p>

              <h3 className="mt-3 font-serif text-[30px]">
                Implications for experimental design
              </h3>

            </div>

            <div className="space-y-6">

              <TextBlock title="Source class imbalance">
                <p>
                  Melanocytic nevi account for a substantially
                  larger number of source images than the
                  other selected categories. This imbalance
                  motivated the controlled sampling strategy.
                </p>
              </TextBlock>

              <div className="border-t border-[#DCE5ED] pt-6">

                <TextBlock title="Metadata interpretation">
                  <p>
                    Age, sex and anatomical localisation
                    provide descriptive context. These
                    variables are not used as input features
                    in the current image-only classifier.
                  </p>
                </TextBlock>

              </div>

              <div className="border-t border-[#DCE5ED] pt-6">

                <TextBlock title="Unit of analysis">
                  <p>
                    Metadata distributions describe
                    image-associated records rather than
                    unique patients or population-level
                    disease prevalence.
                  </p>
                </TextBlock>

              </div>

            </div>

          </div>

        </section>

        {/* =========================================
            04. EXPERIMENTAL METHODOLOGY
        ========================================= */}

        <section
          id="methodology"
          className={sectionClass}
        >

          <SectionHeading
            label="04 / Experimental methodology"
            title="Preparing the classification experiment"
            description="The baseline workflow combines controlled sampling, lesion-level partitioning, image preprocessing and transfer learning."
          />

          <div className="research-panel">

            <p className="section-label">
              Dataset partitioning
            </p>

            <h3 className="mt-3 font-serif text-[28px]">
              Training, validation and held-out testing
            </h3>

            <div
              className="mt-8 flex h-7 overflow-hidden rounded"
              role="img"
              aria-label="Dataset split: 70 percent training, 15 percent validation, 15 percent testing"
            >

              <div className="w-[70%] bg-[#142D4E]" />

              <div className="w-[15%] bg-[#7894AA]" />

              <div className="w-[15%] bg-[#C6D4DE]" />

            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">

              {[
                [
                  'Training',
                  '1,400',
                  '70%',
                  '350 per class',
                  '#142D4E',
                ],
                [
                  'Validation',
                  '300',
                  '15%',
                  '75 per class',
                  '#7894AA',
                ],
                [
                  'Testing',
                  '300',
                  '15%',
                  '75 per class',
                  '#C6D4DE',
                ],
              ].map(
                ([label, count, percent, detail, color]) => (
                  <div key={label}>

                    <div className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 rounded-sm"
                        style={{ backgroundColor: color }}
                      />

                      <span className="text-sm text-[#526D82]">
                        {label}
                      </span>

                    </div>

                    <p className="mt-3 font-serif text-4xl">
                      {count}
                    </p>

                    <p className="mt-2 text-sm text-[#526D82]">
                      {percent} of experiment · {detail}
                    </p>

                  </div>
                )
              )}

            </div>

            <div className="mt-8 border-t border-[#DCE5ED] pt-6">

              <h4 className="font-serif text-xl">
                Lesion-level separation
              </h4>

              <p className={`mt-3 ${paragraphClass}`}>
                Images were partitioned using lesion
                identifiers to prevent images of the
                same recorded lesion from appearing in
                different dataset partitions.
              </p>

              <p className={`mt-3 ${paragraphClass}`}>
                Verification confirmed no overlapping
                image identifiers or lesion identifiers
                between training, validation and test sets.
              </p>

              <p className="mt-3 text-sm leading-7 text-[#526D82]">
                Lesion-level separation does not establish
                patient-level independence.
              </p>

            </div>

          </div>

          <div className="mt-8">

            <StatGrid
              columns={3}
              items={[
                ['1,627', 'Unique recorded lesions'],
                ['0', 'Cross-partition lesion ID overlaps'],
                ['0', 'Missing or corrupt selected images'],
              ]}
            />

          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">

            <div>

              <p className="section-label">
                Input preparation
              </p>

              <h3 className="mt-4 font-serif text-[30px]">
                Image preprocessing
              </h3>

              <div className="mt-6 space-y-6">

                {preprocessingSteps.map(
                  ([title, description]) => (
                    <div
                      key={title}
                      className="border-b border-[#DCE5ED] pb-5 last:border-b-0"
                    >

                      <h4 className="font-serif text-xl">
                        {title}
                      </h4>

                      <p className="mt-2 leading-7 text-[#526D82]">
                        {description}
                      </p>

                    </div>
                  )
                )}

              </div>

            </div>

            <div className="research-panel">

              <p className="section-label">
                Table 02
              </p>

              <h3 className="mt-3 font-serif text-[27px]">
                Model configuration
              </h3>

              <div className="mt-5">
                <DetailList items={modelConfiguration} />
              </div>

            </div>

          </div>

          <div className="mt-10 border-l-2 border-[#526D82] bg-[#EAF0F5] p-7">

            <p className="section-label">
              Evaluation protocol
            </p>

            <p className={`mt-3 ${paragraphClass}`}>
              The model checkpoint is selected using
              validation loss. The held-out test partition
              is used for final evaluation rather than
              checkpoint selection. Performance is assessed
              using accuracy, precision, recall, F1-score
              and confusion matrix analysis.
            </p>

            <Link
              to="/performance"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              View experimental evaluation
              <ArrowRight size={16} />
            </Link>

          </div>

        </section>

        {/* =========================================
            05. SYSTEM ARCHITECTURE
        ========================================= */}

        <section
          id="architecture"
          className={sectionClass}
        >

          <SectionHeading
            label="05 / System architecture"
            title="From image to visual explanation"
            description="The implemented architecture combines a frozen pretrained feature extractor, a trainable classification head and a gradient-based explanation pipeline."
          />

          <div className="rounded-lg border border-[#DCE5ED] bg-white p-6 md:p-10">

            <p className="section-label">
              Figure 07 / Implemented model architecture
            </p>

            <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_0.75fr]">

              <div>

                <p className="mb-5 text-center text-sm font-semibold">
                  Classification pathway
                </p>

                <ArchitectureFlow
                  layers={architectureLayers}
                  highlightIndex={2}
                />

              </div>

              <div className="lg:border-l lg:border-dashed lg:border-[#B7C8D5] lg:pl-8">

                <p className="mb-5 text-center text-sm font-semibold">
                  Explainability pathway
                </p>

                <ArchitectureFlow
                  layers={explanationLayers}
                  highlightIndex={0}
                />

                <div className="mt-8 border-t border-[#DCE5ED] pt-6">

                  <p className="text-sm leading-7 text-[#526D82]">
                    Grad-CAM uses the trained classification
                    network directly and does not require
                    a separately trained explanation model.
                  </p>

                  <Link
                    to="/explainability"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium hover:underline"
                  >
                    Mathematical formulation and examples
                    <ArrowRight size={16} />
                  </Link>

                </div>

              </div>

            </div>

            <div className="mt-9 border-t border-[#DCE5ED] pt-6">

              <p className="text-sm leading-7 text-[#526D82]">
                The explanation pathway receives both
                final residual block activations and the
                predicted class score from the classification
                network.
              </p>

            </div>

          </div>

          <div className="mt-8 grid gap-7 rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-8 md:grid-cols-3">

            {[
              ['24,113,284', 'Total model parameters'],
              ['525,572', 'Trainable parameters'],
              ['23,587,712', 'Non-trainable parameters'],
            ].map(([value, label], index) => (
              <div
                key={label}
                className={
                  index > 0
                    ? 'md:border-l md:border-[#C6D4DE] md:pl-7'
                    : ''
                }
              >

                <p className="font-serif text-[32px]">
                  {value}
                </p>

                <p className="mt-3 text-sm text-[#526D82]">
                  {label}
                </p>

              </div>
            ))}

          </div>

          {/* Application architecture */}

          <div className="mt-14">

            <h3 className="font-serif text-[30px]">
              Application architecture
            </h3>

            <p className={`mt-4 max-w-3xl ${paragraphClass}`}>
              The trained model and explanation pipeline
              are integrated into a local research application
              through a Python API and a browser-based interface.
            </p>

            <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">

              <div className="research-panel">

                <p className="section-label">
                  Presentation layer
                </p>

                <h4 className="mt-4 font-serif text-2xl">
                  React interface
                </h4>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  Image acquisition, classification scores,
                  Grad-CAM visualisations and experimental
                  result exploration.
                </p>

              </div>

              <div className="flex items-center justify-center">

                <ArrowRight
                  size={22}
                  className="rotate-90 text-[#526D82] lg:rotate-0"
                />

              </div>

              <div className="research-panel">

                <p className="section-label">
                  Integration layer
                </p>

                <h4 className="mt-4 font-serif text-2xl">
                  FastAPI
                </h4>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  Image requests, model inference,
                  evaluation data and visualisation retrieval.
                </p>

              </div>

              <div className="flex items-center justify-center">

                <ArrowRight
                  size={22}
                  className="rotate-90 text-[#526D82] lg:rotate-0"
                />

              </div>

              <div className="research-panel">

                <p className="section-label">
                  Computation layer
                </p>

                <h4 className="mt-4 font-serif text-2xl">
                  TensorFlow
                </h4>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  ResNet-50 classification, gradient
                  computation and generation of
                  class-specific activation maps.
                </p>

              </div>

            </div>

            <p className="mt-5 text-sm leading-7 text-[#526D82]">
              Figure 08. Application request flow.
              Predictions, explanations and evaluation data
              are returned through the API to the frontend.
            </p>

          </div>

          {/* Implementation environment */}

          <div className="mt-14">

            <h3 className="font-serif text-[28px]">
              Implementation environment
            </h3>

            <div className="mt-6 divide-y divide-[#DCE5ED] border-y border-[#DCE5ED]">

              {technologyStack.map(([label, value]) => (
                <div
                  key={label}
                  className="grid gap-2 py-5 text-sm md:grid-cols-[0.8fr_1.2fr]"
                >

                  <span className="text-[#526D82]">
                    {label}
                  </span>

                  <span className="font-medium">
                    {value}
                  </span>

                </div>
              ))}

            </div>

          </div>

        </section>

        {/* =========================================
            06. RESEARCH FINDINGS
        ========================================= */}

        <section
          id="findings"
          className={sectionClass}
        >

          <SectionHeading
            label="06 / Research findings"
            title="Synthesis of the baseline experiment"
            description="The initial experiment establishes a foundation for subsequent model refinement and comparative explainability research."
          />

          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">

            <div className="self-start rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-8">

              <p className="section-label">
                Baseline evaluation
              </p>

              <p className="mt-5 font-serif text-[60px] leading-none">
                63.67%
              </p>

              <p className="mt-4 text-[#526D82]">
                Held-out test accuracy
              </p>

              <p className="mt-6 border-t border-[#C6D4DE] pt-6 text-sm leading-7 text-[#526D82]">
                Evaluated on 300 held-out images across
                four equally represented lesion categories.
              </p>

              <Link
                to="/performance"
                className="mt-6 inline-flex items-center gap-2 border-b border-[#142D4E] pb-1 text-sm font-medium"
              >
                Detailed evaluation
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="space-y-7">

              <TextBlock title="Predictive performance">
                <p>
                  The baseline demonstrates that pretrained
                  visual features can be adapted to the
                  selected dermoscopic classification task.
                  However, substantial classification errors
                  and differences between class-wise results
                  indicate that further optimisation is required.
                </p>
              </TextBlock>

              <div className="border-t border-[#DCE5ED] pt-6">

                <TextBlock title="Visual explainability">
                  <p>
                    Grad-CAM provides a complementary
                    perspective on model behaviour.
                    Correct and incorrect classifications
                    can both produce concentrated activation
                    maps, demonstrating why visual attribution
                    must be examined separately from prediction
                    correctness.
                  </p>
                </TextBlock>

              </div>

              <div className="border-t border-[#DCE5ED] pt-6">

                <TextBlock title="Research implications">
                  <p>
                    The combined quantitative and qualitative
                    findings motivate improved training
                    strategies, expanded dataset evaluation
                    and comparison with complementary
                    explanation methods.
                  </p>
                </TextBlock>

              </div>

            </div>

          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">

            <Link
              to="/performance"
              className="group rounded-lg border border-[#DCE5ED] bg-white p-7 transition hover:border-[#7894AA]"
            >

              <p className="section-label">
                Quantitative investigation
              </p>

              <h3 className="mt-4 font-serif text-[27px]">
                Model performance
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#526D82]">
                Explore training behaviour, evaluation metrics,
                class-wise results and classification errors.
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium group-hover:underline">
                Explore performance
                <ArrowRight size={16} />
              </span>

            </Link>

            <Link
              to="/explainability"
              className="group rounded-lg border border-[#DCE5ED] bg-white p-7 transition hover:border-[#7894AA]"
            >

              <p className="section-label">
                Qualitative investigation
              </p>

              <h3 className="mt-4 font-serif text-[27px]">
                Visual explanations
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#526D82]">
                Examine 12 verified test-sample visualisations
                and investigate the spatial contributions
                associated with individual predictions.
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium group-hover:underline">
                Explore explainability
                <ArrowRight size={16} />
              </span>

            </Link>

          </div>

        </section>

        {/* =========================================
            07. RESEARCH LIMITATIONS
        ========================================= */}

        <section
          id="limitations"
          className={sectionClass}
        >

          <SectionHeading
            label="07 / Research limitations"
            title="Defining the boundaries of the experiment"
            description="The current results represent an initial academic baseline rather than a clinically validated classification system."
          />

          <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">

            {limitations.map(([title, description]) => (
              <div
                key={title}
                className="border-t border-[#DCE5ED] pt-6"
              >

                <h3 className="font-serif text-2xl">
                  {title}
                </h3>

                <p className={`mt-3 ${paragraphClass}`}>
                  {description}
                </p>

              </div>
            ))}

          </div>

        </section>

        {/* =========================================
            08. RESEARCH PROGRESS
        ========================================= */}

        <section
          id="progress"
          className={sectionClass}
        >

          <SectionHeading
            label="08 / Research development"
            title="Current implementation and future directions"
            description="The research is organised into an implemented baseline phase and a proposed subsequent phase focused on model enhancement and comparative explainability."
          />

          <div className="grid gap-7 lg:grid-cols-2">

            <div className="research-panel">

              <p className="section-label">
                Review 1 / Implemented
              </p>

              <h3 className="mt-4 font-serif text-[30px]">
                Baseline implementation
              </h3>

              <div className="mt-6">

                {completedWork.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 border-b border-[#DCE5ED] py-4 last:border-b-0"
                  >

                    <span className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-[#527A68]" />

                    <p className="text-sm leading-7 text-[#526D82]">
                      {item}
                    </p>

                  </div>
                ))}

              </div>

            </div>

            <div className="rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-7">

              <p className="section-label">
                Review 2 / Proposed
              </p>

              <h3 className="mt-4 font-serif text-[30px]">
                Extended research
              </h3>

              <div className="mt-6 space-y-5">

                {futureWork.map((item) => (
                  <div
                    key={item.title}
                    className="border-b border-[#C6D4DE] pb-5 last:border-b-0"
                  >

                    <h4 className="font-serif text-xl">
                      {item.title}
                    </h4>

                    <p className="mt-2 text-sm leading-7 text-[#526D82]">
                      {item.description}
                    </p>

                  </div>
                ))}

              </div>

            </div>

          </div>

          <p className="mt-6 text-sm leading-7 text-[#526D82]">
            Future-phase methods are proposed research
            directions and are not presented as completed
            implementations or established experimental results.
          </p>

        </section>

        {/* =========================================
            09. ACADEMIC REFERENCES
        ========================================= */}

        <section
          id="references"
          className="section-spacing scroll-mt-28"
        >

          <SectionHeading
            label="09 / Academic references"
            title="Research foundations"
            description="Primary research publications supporting the dataset, classification architecture, implemented explainability method and proposed future work."
          />

          <div className="divide-y divide-[#DCE5ED] border-y border-[#DCE5ED]">

            {references.map((reference, index) => (
              <div
                key={reference.title}
                className="grid gap-4 py-7 md:grid-cols-[55px_1fr_auto]"
              >

                <span className="font-serif text-2xl text-[#526D82]">
                  [{index + 1}]
                </span>

                <div>

                  <p className="section-label">
                    {reference.relevance}
                  </p>

                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block font-serif text-[23px] leading-snug hover:underline"
                  >
                    {reference.title}
                  </a>

                  <p className="mt-3 text-sm leading-7 text-[#526D82]">
                    {reference.authors} ({reference.year}).
                  </p>

                  <p className="text-sm italic leading-7 text-[#526D82]">
                    {reference.publication}
                  </p>

                </div>

                <a
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-fit items-center gap-2 text-sm font-medium hover:underline"
                >
                  Read paper
                  <ArrowUpRight size={16} />
                </a>

              </div>
            ))}

          </div>

        </section>

        {/* =========================================
            RESEARCH DISCLAIMER
        ========================================= */}

        <div className="border-l-2 border-[#526D82] bg-[#EAF0F5] p-7 md:p-9">

          <p className="section-label">
            Research use only
          </p>

          <p className={`mt-4 max-w-5xl ${paragraphClass}`}>
            DermaXAI is an academic research prototype
            developed to investigate deep learning and
            explainable artificial intelligence.
            Its predictions, activation maps and experimental
            results are not intended for clinical diagnosis,
            treatment decisions or professional medical assessment.
          </p>

        </div>

        {/* =========================================
            FINAL NAVIGATION
        ========================================= */}

        <div className="flex flex-wrap items-center justify-between gap-6 py-14">

          <div>

            <h3 className="font-serif text-[28px]">
              Explore the implemented research
            </h3>

            <p className="mt-3 text-[#526D82]">
              Generate a new prediction using the
              implemented classification and explanation pipeline.
            </p>

          </div>

          <Link
            to="/analysis"
            className={primaryButton}
          >
            Run image analysis
            <ArrowRight size={17} />
          </Link>

        </div>

      </div>

      {/* =========================================
          EXPANDED EDA FIGURE
      ========================================= */}

      <ExpandedFigure
        figure={expandedFigure}
        onClose={() => setExpandedFigure(null)}
      />

    </div>
  )
}