
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  Database,
  BrainCircuit,
  ScanLine,
  Layers3,
  Cpu,
  ArrowDown,
  ArrowUpRight,
  Target,
  ShieldCheck,
  Code2,
  Image as ImageIcon,
  Network,
  FlaskConical,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react'

const objectives = [
  'Develop a deep learning model for four-class skin lesion classification.',
  'Apply transfer learning using pretrained ResNet-50.',
  'Generate visual explanations using Grad-CAM.',
  'Evaluate classification performance on a held-out test dataset.',
  'Develop an interactive interface for classification and explainability.',
]

const pipeline = [
  {
    icon: Database,
    title: 'HAM10000 Dataset',
    description: 'Balanced subset of 2,000 dermoscopic images.',
    detail: '500 images per selected class — target',
  },
  {
    icon: ImageIcon,
    title: 'Image Preprocessing',
    description: 'Image resizing, augmentation and ResNet-50 preprocessing.',
    detail: '224 × 224 × 3',
  },
  {
    icon: Network,
    title: 'ResNet-50',
    description: 'Pretrained convolutional feature extraction and transfer learning.',
    detail: 'ImageNet pretrained weights',
  },
  {
    icon: BrainCircuit,
    title: 'Classification',
    description: 'Global average pooling, dense layer, dropout and softmax.',
    detail: 'Four output classes',
  },
  {
    icon: Layers3,
    title: 'Grad-CAM',
    description: 'Gradient-based visual explanations of model predictions.',
    detail: 'conv5_block3_out',
  },
  {
    icon: ScanLine,
    title: 'DermaXAI Interface',
    description: 'Interactive classification, explainability and performance dashboard.',
    detail: 'React + FastAPI',
  },
]

const technologies = [
  ['Python', 'Machine learning implementation'],
  ['TensorFlow', 'Deep learning framework'],
  ['ResNet-50', 'Transfer learning architecture'],
  ['OpenCV', 'Image processing and heatmaps'],
  ['Scikit-learn', 'Model evaluation'],
  ['Pandas', 'Dataset management'],
  ['React.js', 'Frontend application'],
  ['Tailwind CSS', 'Responsive interface styling'],
  ['FastAPI', 'Backend API integration'],
  ['Recharts', 'Planned interactive visualisations'],
  ['Framer Motion', 'Interface animations'],
  ['Vite', 'Frontend development environment'],
]

export default function Research() {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">

      {/* Hero */}
      <section className="bg-[#102C3C] text-white">

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="mb-5 flex items-center gap-2 text-xs font-bold tracking-widest text-teal-300">
              <BookOpen size={19} />
              RESEARCH & METHODOLOGY
            </div>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
              The science
              <span className="block text-teal-300">
                behind DermaXAI.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Exploring the intersection of deep learning,
              dermatological image classification and
              explainable artificial intelligence.
            </p>

            <a
              href="#architecture"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-teal-600 px-6 py-4 font-semibold text-white transition hover:bg-teal-500"
            >
              Explore Architecture
              <ArrowDown size={18} />
            </a>

          </motion.div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">

            <FlaskConical
              size={48}
              className="mb-6 text-teal-300"
            />

            <p className="text-xs font-bold tracking-widest text-teal-300">
              CAPSTONE RESEARCH PROJECT
            </p>

            <h2 className="mt-4 text-2xl font-bold leading-relaxed">
              Explainable AI for Skin Lesion
              Classification Using Deep Learning
            </h2>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">

              {[
                ['Research domain', 'Artificial Intelligence'],
                ['Application', 'Dermoscopic Image Analysis'],
                ['Architecture', 'ResNet-50'],
                ['Explainability', 'Grad-CAM'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-2 text-sm"
                >
                  <span className="text-slate-400">
                    {label}
                  </span>

                  <span className="font-semibold text-teal-100">
                    {value}
                  </span>
                </div>
              ))}

            </div>

          </div>

        </div>

      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-6 py-14">

        {/* Problem Statement */}
        <div className="grid gap-6 lg:grid-cols-2">

          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

            <div className="mb-5 inline-flex rounded-xl bg-teal-50 p-4 text-teal-700">
              <BrainCircuit size={28} />
            </div>

            <h2 className="text-2xl font-extrabold">
              Problem Statement
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Deep learning models can learn complex
              visual patterns from dermoscopic images.
              However, their internal decision-making
              processes are often difficult to interpret.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              This research explores skin lesion
              classification using transfer learning
              and visual explainability to improve
              understanding of model predictions.
            </p>

          </section>

          {/* Objectives */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

            <div className="mb-5 inline-flex rounded-xl bg-teal-50 p-4 text-teal-700">
              <Target size={28} />
            </div>

            <h2 className="text-2xl font-extrabold">
              Research Objectives
            </h2>

            <div className="mt-6 space-y-5">

              {objectives.map((objective) => (
                <div
                  key={objective}
                  className="flex items-start gap-3"
                >

                  <CheckCircle2
                    size={20}
                    className="mt-1 shrink-0 text-teal-600"
                  />

                  <p className="text-sm leading-7 text-slate-600">
                    {objective}
                  </p>

                </div>
              ))}

            </div>

          </section>

        </div>

        {/* Dataset */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-teal-50 p-4 text-teal-700">
              <Database size={28} />
            </div>

            <div>
              <h2 className="text-2xl font-extrabold">
                Dataset Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Human Against Machine with 10,000 training images
              </p>
            </div>

          </div>

          <p className="mt-6 max-w-4xl leading-8 text-slate-600">
            HAM10000 is a publicly available collection
            of 10,015 dermoscopic images across seven
            diagnostic categories. This experiment
            focuses on a planned balanced subset of
            four selected categories.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {[
              ['10,015', 'Original dataset images'],
              ['7', 'Original categories'],
              ['2,000', 'Planned experimental images'],
              ['4', 'Selected categories'],
            ].map(([value, label]) => (

              <div
                key={label}
                className="rounded-2xl bg-teal-50 p-6"
              >

                <h3 className="text-3xl font-extrabold text-teal-700">
                  {value}
                </h3>

                <p className="mt-3 text-sm text-slate-600">
                  {label}
                </p>

              </div>

            ))}

          </div>

          <a
            href="https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:underline"
          >
            Explore Original Dataset
            <ArrowUpRight size={17} />
          </a>

        </section>

        {/* Architecture */}
        <section id="architecture" className="scroll-mt-28">

          <p className="text-xs font-bold tracking-widest text-teal-700">
            TECHNICAL IMPLEMENTATION
          </p>

          <h2 className="mt-3 text-3xl font-extrabold">
            System Architecture
          </h2>

          <p className="mt-3 text-slate-500">
            End-to-end workflow from dataset preparation
            to visual model interpretation.
          </p>

          <div className="mt-8 rounded-3xl bg-[#102C3C] p-6 text-white md:p-12">

            <div className="mx-auto max-w-3xl">

              {pipeline.map((step, index) => (

                <div key={step.title}>

                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="flex flex-wrap items-center gap-5 rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-teal-400/40"
                  >

                    <div className="rounded-xl bg-teal-400/10 p-4 text-teal-300">
                      <step.icon size={28} />
                    </div>

                    <div className="min-w-[180px] flex-1">

                      <p className="text-xs font-bold tracking-widest text-teal-300">
                        STAGE 0{index + 1}
                      </p>

                      <h3 className="mt-2 text-xl font-bold">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-300">
                        {step.description}
                      </p>

                    </div>

                    <span className="rounded-lg bg-white/5 px-4 py-3 text-xs font-medium text-teal-200">
                      {step.detail}
                    </span>

                  </motion.div>

                  {index !== pipeline.length - 1 && (
                    <div className="flex justify-center py-3">
                      <ArrowDown
                        size={23}
                        className="text-teal-400"
                      />
                    </div>
                  )}

                </div>

              ))}

            </div>

          </div>

        </section>

        {/* Technology Stack */}
        <section>

          <div className="flex items-center gap-3">
            <Code2 className="text-teal-700" />
            <h2 className="text-3xl font-extrabold">
              Technology Stack
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {technologies.map(([name, description]) => (

              <div
                key={name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md"
              >

                <Cpu size={23} className="text-teal-700" />

                <h3 className="mt-4 text-lg font-bold">
                  {name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {description}
                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Limitations */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8">

          <div className="flex items-center gap-3">

            <AlertTriangle className="text-amber-600" />

            <h2 className="text-2xl font-extrabold">
              Research Limitations
            </h2>

          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">

            {[
              'The initial experiment uses a limited subset of HAM10000.',
              'Only four of the seven diagnostic categories are included.',
              'Grad-CAM provides coarse visual explanations rather than precise lesion segmentation.',
              'Model generalisation requires independent external validation.',
              'Prediction scores are not calibrated clinical risk estimates.',
              'The prototype is not validated for clinical diagnosis.',
            ].map((item) => (

              <div
                key={item}
                className="flex items-start gap-3 rounded-xl bg-slate-50 p-5"
              >

                <AlertTriangle
                  size={17}
                  className="mt-1 shrink-0 text-amber-500"
                />

                <p className="text-sm leading-7 text-slate-600">
                  {item}
                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Future Scope */}
        <section className="rounded-3xl bg-[#102C3C] p-8 text-white md:p-12">

          <div className="flex items-center gap-3 text-teal-300">
            <Clock size={22} />
            <span className="text-xs font-bold tracking-widest">
              NEXT RESEARCH PHASE
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold">
            Future Scope
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-3">

            {[
              [
                'SHAP Integration',
                'Explore complementary feature attribution explanations.'
              ],
              [
                'Comparative Explainability',
                'Compare Grad-CAM and SHAP explanations.'
              ],
              [
                'Model Enhancement',
                'Explore fine-tuning and broader dataset evaluation.'
              ],
            ].map(([title, description]) => (

              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >

                <h3 className="font-bold text-teal-200">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-300">
                  {description}
                </p>

              </div>

            ))}

          </div>

        </section>

        {/* References */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8">

          <h2 className="text-2xl font-extrabold">
            Research References
          </h2>

          <div className="mt-6 space-y-5">

            {[
              {
                title: 'The HAM10000 Dataset',
                authors: 'Tschandl, Rosendahl and Kittler, 2018',
                url: 'https://doi.org/10.1038/sdata.2018.161',
              },
              {
                title: 'Deep Residual Learning for Image Recognition',
                authors: 'He et al., 2016',
                url: 'https://arxiv.org/abs/1512.03385',
              },
              {
                title: 'Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization',
                authors: 'Selvaraju et al., 2017',
                url: 'https://arxiv.org/abs/1610.02391',
              },
            ].map((reference) => (

              <a
                key={reference.title}
                href={reference.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-5 transition hover:border-teal-300"
              >

                <div>
                  <h3 className="font-semibold text-teal-800">
                    {reference.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {reference.authors}
                  </p>
                </div>

                <ArrowUpRight
                  size={20}
                  className="shrink-0 text-teal-700"
                />

              </a>

            ))}

          </div>

        </section>

        {/* Disclaimer */}
        <div className="flex items-start gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-6">

          <ShieldCheck
            size={25}
            className="shrink-0 text-teal-700"
          />

          <p className="text-sm leading-7 text-teal-800">
            DermaXAI is an academic research prototype.
            It is designed to investigate deep learning
            and explainable AI techniques, not to replace
            professional medical assessment.
          </p>

        </div>

        <div className="text-center">

          <Link
            to="/analysis"
            className="inline-flex items-center gap-3 rounded-xl bg-teal-700 px-8 py-4 font-semibold text-white transition hover:bg-teal-800"
          >
            Explore Analysis Workspace
            <ArrowUpRight size={19} />
          </Link>

        </div>

      </div>

    </main>
  )
}
