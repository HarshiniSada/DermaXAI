import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

import {
  Layers3,
  BrainCircuit,
  ScanLine,
  Image as ImageIcon,
  ArrowRight,
  ArrowDown,
  RefreshCw,
  Download,
  Loader2,
  AlertCircle,
  Info,
  ShieldCheck,
  Clock,
  CheckCircle2,
  X,
  Maximize2
} from 'lucide-react'

import {
  getGallery,
  getImageUrl,
  getApiError
} from '../services/api'

const steps = [
  {
    icon: ImageIcon,
    title: 'Input Image',
    description:
      'The dermoscopic image is resized to 224 × 224 and preprocessed for ResNet-50.'
  },
  {
    icon: BrainCircuit,
    title: 'Feature Extraction',
    description:
      'ResNet-50 extracts hierarchical visual features from the input image.'
  },
  {
    icon: ScanLine,
    title: 'Gradient Computation',
    description:
      'Gradients of the predicted class score are computed with respect to the final convolutional feature maps.'
  },
  {
    icon: Layers3,
    title: 'Activation Mapping',
    description:
      'Gradient-weighted feature maps are combined to generate a spatial activation heatmap.'
  },
  {
    icon: ImageIcon,
    title: 'Visual Explanation',
    description:
      'The heatmap is resized and overlaid on the original image to highlight influential regions.'
  }
]

export default function Explainability() {

  const [gallery, setGallery] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  async function loadGallery() {

    setLoading(true)
    setError('')

    try {

      const data = await getGallery()

      setGallery(data.images || [])
      setLastUpdated(new Date())

    } catch (error) {

      setError(getApiError(error))

    } finally {

      setLoading(false)

    }

  }

  useEffect(() => {
    loadGallery()
  }, [])

  useEffect(() => {

    function handleKeyDown(event) {

      if (event.key === 'Escape') {
        setSelectedImage(null)
      }

    }

    window.addEventListener('keydown', handleKeyDown)

    return () =>
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )

  }, [])

  async function downloadImage(image) {

    try {

      const response = await fetch(
        getImageUrl(image.url)
      )

      if (!response.ok) {
        throw new Error('Download failed')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = url
      link.download = image.filename

      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(url), 1000)

    } catch {

      setError('Unable to download the visualisation.')

    }

  }

  return (

    <main className="min-h-screen bg-[#F8FAFC]">

      {/* Hero Section */}

      <section className="bg-[#102C3C] text-white">

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="mb-5 flex items-center gap-2 text-xs font-bold tracking-widest text-teal-300">

              <Layers3 size={20} />

              EXPLAINABLE ARTIFICIAL INTELLIGENCE

            </div>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">

              Understanding

              <span className="block text-teal-300">
                model decisions.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">

              Explore how Gradient-weighted Class
              Activation Mapping reveals the image
              regions that influence ResNet-50
              classification predictions.

            </p>

            <a
              href="#gallery"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-teal-600 px-6 py-4 font-semibold text-white transition hover:bg-teal-500"
            >

              Explore Grad-CAM Gallery

              <ArrowDown size={18} />

            </a>

          </motion.div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">

            <Layers3
              size={48}
              className="mb-6 text-teal-300"
            />

            <p className="text-xs font-bold tracking-widest text-teal-300">

              EXPLAINABILITY METHOD

            </p>

            <h2 className="mt-3 text-3xl font-extrabold">

              Grad-CAM

            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-300">

              Gradient-weighted Class Activation Mapping

            </p>

            <div className="mt-7 space-y-4 border-t border-white/10 pt-6">

              {[
                ['Architecture', 'ResNet-50'],
                ['Target layer', 'conv5_block3_out'],
                ['Feature map', '7 × 7 × 2048'],
                ['Visualisation size', '224 × 224'],
                ['Explanation type', 'Class-specific'],
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-3 text-sm"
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

      <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">

        {/* Method Explanation */}

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-extrabold">

            Why Explainable AI?

          </h2>

          <p className="mt-5 max-w-4xl leading-8 text-slate-600">

            Deep learning models can produce predictions
            without explicitly explaining the visual
            evidence behind them. Grad-CAM provides a
            spatial representation of image regions
            that positively influence a selected
            prediction.

          </p>

          <div className="mt-7 grid gap-5 md:grid-cols-3">

            {[
              [
                'Model Interpretability',
                'Explore which image regions influence a classification.'
              ],
              [
                'Visual Transparency',
                'Represent model activations using colour-coded heatmaps.'
              ],
              [
                'Research Analysis',
                'Investigate prediction behaviour and potential model limitations.'
              ]
            ].map(([title, description]) => (

              <div
                key={title}
                className="rounded-2xl bg-teal-50 p-6"
              >

                <CheckCircle2
                  size={25}
                  className="text-teal-700"
                />

                <h3 className="mt-4 font-bold">

                  {title}

                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">

                  {description}

                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Grad-CAM Pipeline */}

        <section>

          <p className="text-xs font-bold tracking-widest text-teal-700">

            EXPLAINABILITY PIPELINE

          </p>

          <h2 className="mt-3 text-3xl font-extrabold">

            How Grad-CAM Works

          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">

            {steps.map((step, index) => (

              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div className="flex items-center justify-between">

                  <div className="rounded-xl bg-teal-50 p-3 text-teal-700">

                    <step.icon size={25} />

                  </div>

                  <span className="text-xs font-bold text-teal-600">

                    0{index + 1}

                  </span>

                </div>

                <h3 className="mt-5 font-bold">

                  {step.title}

                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">

                  {step.description}

                </p>

              </motion.div>

            ))}

          </div>

        </section>

        {/* Mathematical Formulation */}

        <section className="rounded-3xl bg-[#102C3C] p-8 text-white">

          <h2 className="text-2xl font-extrabold">

            Mathematical Foundation

          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-300">

            Grad-CAM computes the importance of each
            feature map using spatially averaged gradients.

          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">

            <div className="rounded-2xl border border-white/10 bg-white/5 p-7">

              <p className="text-xs font-bold tracking-widest text-teal-300">

                EQUATION 01

              </p>

              <h3 className="mt-3 font-bold">

                Gradient Importance Weights

              </h3>

              <div className="my-7 overflow-x-auto text-center font-serif text-2xl text-teal-100">

                αₖᶜ = (1 / Z) Σᵢ Σⱼ ∂yᶜ / ∂Aᵢⱼᵏ

              </div>

              <p className="text-sm leading-7 text-slate-300">

                The gradients of class score yᶜ are
                averaged across spatial locations to
                obtain the importance weight of each
                feature map.

              </p>

            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-7">

              <p className="text-xs font-bold tracking-widest text-teal-300">

                EQUATION 02

              </p>

              <h3 className="mt-3 font-bold">

                Class Activation Heatmap

              </h3>

              <div className="my-7 overflow-x-auto text-center font-serif text-2xl text-teal-100">

                Lᶜ = ReLU(Σₖ αₖᶜ Aᵏ)

              </div>

              <p className="text-sm leading-7 text-slate-300">

                The weighted feature maps are combined
                and passed through ReLU to retain
                positive contributions to the selected
                class score.

              </p>

            </div>

          </div>

        </section>

        {/* Heatmap Interpretation */}

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-extrabold">

            Interpreting the Heatmap

          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">

            Colours represent relative activation
            intensity within an individual Grad-CAM map.

          </p>

          <div
            className="mt-8 h-7 rounded-full"
            style={{
              background:
                'linear-gradient(to right, #000080, #0000ff, #00ffff, #ffff00, #ff0000, #800000)'
            }}
          />

          <div className="mt-4 flex justify-between text-xs font-semibold text-slate-500">

            <span>Lower activation</span>
            <span>Moderate activation</span>
            <span>Higher activation</span>

          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">

            {[
              [
                'bg-blue-600',
                'Blue regions',
                'Relatively low positive activation.'
              ],
              [
                'bg-yellow-400',
                'Yellow regions',
                'Intermediate activation intensity.'
              ],
              [
                'bg-red-600',
                'Red regions',
                'Relatively high positive activation.'
              ]
            ].map(([colour, title, description]) => (

              <div
                key={title}
                className="rounded-xl bg-slate-50 p-5"
              >

                <div className="flex items-center gap-3">

                  <span className={`h-4 w-4 rounded-full ${colour}`} />

                  <h3 className="font-semibold">

                    {title}

                  </h3>

                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">

                  {description}

                </p>

              </div>

            ))}

          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-teal-50 p-5 text-sm leading-7 text-teal-800">

            <Info size={22} className="shrink-0" />

            Heatmap intensity does not indicate cancer
            severity, disease probability or confirmed
            lesion boundaries.

          </div>

        </section>

        {/* Dynamic Grad-CAM Gallery */}

        <section
          id="gallery"
          className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
        >

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div>

              <p className="text-xs font-bold tracking-widest text-teal-700">

                EXPERIMENTAL RESULTS

              </p>

              <h2 className="mt-3 text-3xl font-extrabold">

                Grad-CAM Gallery

              </h2>

              <p className="mt-3 text-sm text-slate-500">

                Visual explanations generated from
                selected test dataset images.

              </p>

            </div>

            <button
              onClick={loadGallery}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-teal-50 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-50"
            >

              <RefreshCw
                size={18}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh Gallery

            </button>

          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">

            <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">

              {gallery.length} Visualisations

            </span>

            <span className="rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700">

              ResNet-50 + Grad-CAM

            </span>

            {lastUpdated && (

              <span className="text-xs text-slate-400">

                Last refreshed: {lastUpdated.toLocaleTimeString()}

              </span>

            )}

          </div>

          {error && (

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-red-50 p-5 text-sm text-red-700">

              <AlertCircle size={21} className="shrink-0" />

              {error}

            </div>

          )}

          {loading ? (

            <div className="flex min-h-72 flex-col items-center justify-center">

              <Loader2
                size={42}
                className="animate-spin text-teal-600"
              />

              <p className="mt-4 text-sm text-slate-500">

                Loading visualisations...

              </p>

            </div>

          ) : gallery.length > 0 ? (

            <div className="mt-8 grid gap-6 lg:grid-cols-2">

              {gallery.map((image, index) => (

                <motion.div
                  key={image.filename}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >

                  <button
                    onClick={() => setSelectedImage(image)}
                    className="relative block w-full bg-slate-50 p-3"
                  >

                    <img
                      src={getImageUrl(image.url)}
                      alt={`Grad-CAM visualisation ${index + 1}`}
                      loading="lazy"
                      className="w-full rounded-xl object-contain"
                    />

                    <span className="absolute right-5 top-5 rounded-lg bg-[#102C3C]/80 p-2 text-white">

                      <Maximize2 size={17} />

                    </span>

                  </button>

                  <div className="flex items-center justify-between gap-4 p-5">

                    <div className="min-w-0">

                      <h3 className="font-bold">

                        Test Sample {index + 1}

                      </h3>

                      <p className="mt-1 truncate text-xs text-slate-500">

                        {image.filename}

                      </p>

                    </div>

                    <button
                      onClick={() => downloadImage(image)}
                      aria-label="Download visualisation"
                      className="rounded-lg bg-teal-50 p-3 text-teal-700 hover:bg-teal-100"
                    >

                      <Download size={19} />

                    </button>

                  </div>

                </motion.div>

              ))}

            </div>

          ) : !error ? (

            <div className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-teal-200 bg-teal-50/40 p-8 text-center">

              <div className="rounded-2xl bg-white p-6 shadow-sm">

                <Layers3
                  size={48}
                  className="text-teal-600"
                />

              </div>

              <h3 className="mt-6 text-xl font-bold">

                Awaiting Grad-CAM Generation

              </h3>

              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">

                Generated visualisations will automatically
                appear here after model training,
                evaluation and Grad-CAM generation,
                when you refresh the gallery.

              </p>

              <div className="mt-6 flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700">

                <Clock size={15} />

                Experimental results pending

              </div>

            </div>

          ) : null}

        </section>

        {/* Future Scope */}

        <section className="rounded-3xl bg-[#102C3C] p-8 text-white">

          <div className="flex items-center gap-3 text-teal-300">

            <Clock size={22} />

            <p className="text-xs font-bold tracking-widest">

              FUTURE RESEARCH

            </p>

          </div>

          <h2 className="mt-4 text-3xl font-extrabold">

            Beyond Grad-CAM

          </h2>

          <p className="mt-4 max-w-3xl leading-8 text-slate-300">

            The next research phase will explore SHAP
            as a complementary explainability technique
            and investigate comparisons between
            gradient-based and feature-attribution
            explanations.

          </p>

          <div className="mt-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-teal-200">

            SHAP — Planned for next research phase

          </div>

        </section>

        {/* Disclaimer */}

        <div className="flex items-start gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-6">

          <ShieldCheck
            size={25}
            className="shrink-0 text-teal-700"
          />

          <p className="text-sm leading-7 text-teal-800">

            Grad-CAM provides a coarse explanation of
            model behaviour. It does not establish
            clinical correctness, causality or
            diagnostic reliability. This application
            is intended for academic research only.

          </p>

        </div>

        <div className="text-center">

          <Link
            to="/analysis"
            className="inline-flex items-center gap-3 rounded-xl bg-teal-700 px-8 py-4 font-semibold text-white hover:bg-teal-800"
          >

            Analyse Your Own Image

            <ArrowRight size={19} />

          </Link>

        </div>

      </div>

      {/* Fullscreen Image Viewer */}

      {selectedImage && (

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Grad-CAM image viewer"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102C3C]/95 p-6"
          onClick={() => setSelectedImage(null)}
        >

          <div
            className="relative w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="mb-4 flex justify-end gap-3">

              <button
                onClick={() => downloadImage(selectedImage)}
                aria-label="Download image"
                className="rounded-xl bg-white/10 p-3 text-white hover:bg-white/20"
              >

                <Download size={23} />

              </button>

              <button
                onClick={() => setSelectedImage(null)}
                aria-label="Close image viewer"
                className="rounded-xl bg-white/10 p-3 text-white hover:bg-white/20"
              >

                <X size={23} />

              </button>

            </div>

            <img
              src={getImageUrl(selectedImage.url)}
              alt="Expanded Grad-CAM visualisation"
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />

            <p className="mt-4 text-center text-sm text-slate-300">

              {selectedImage.filename}

            </p>

          </div>

        </div>

      )}

    </main>

  )

}

