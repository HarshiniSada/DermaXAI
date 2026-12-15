
import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  ScanLine,
  UploadCloud,
  Image as ImageIcon,
  BrainCircuit,
  ShieldCheck,
  Trash2,
  Layers3,
  Info,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  SlidersHorizontal,
  Download,
  Loader2,
  Server,
  RefreshCw
} from 'lucide-react'

import {
  predictImage,
  getApiError,
  checkHealth,
  getModelStatus
} from '../services/api'

const classes = [
  { code: 'MEL', name: 'Melanoma' },
  { code: 'NV', name: 'Melanocytic Nevi' },
  { code: 'BCC', name: 'Basal Cell Carcinoma' },
  { code: 'BKL', name: 'Benign Keratosis-like Lesions' },
]

export default function Analysis() {

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [opacity, setOpacity] = useState(40)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const [backendStatus, setBackendStatus] =
    useState('checking')

  const [modelAvailable, setModelAvailable] =
    useState(false)

  const inputRef = useRef(null)

  // Check backend and model availability
  async function refreshStatus() {

    setBackendStatus('checking')

    try {

      await checkHealth()

      setBackendStatus('online')

      const modelData = await getModelStatus()

      setModelAvailable(modelData.model_available)

    } catch {

      setBackendStatus('offline')
      setModelAvailable(false)

    }

  }

  useEffect(() => {
    refreshStatus()
  }, [])

  // Generate image preview
  useEffect(() => {

    if (!file) {
      setPreview(null)
      return
    }

    const url = URL.createObjectURL(file)

    setPreview(url)

    return () => URL.revokeObjectURL(url)

  }, [file])

  // Validate uploaded image
  function handleFile(selectedFile) {

    if (!selectedFile || loading) return

    setError('')
    setStatus('')

    const allowedTypes = [
      'image/jpeg',
      'image/png'
    ]

    if (!allowedTypes.includes(selectedFile.type)) {

      setError(
        'Please upload a JPG, JPEG or PNG image.'
      )

      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {

      setError('Image size must be below 10 MB.')

      return
    }

    setResult(null)
    setOpacity(40)
    setFile(selectedFile)

  }

  // Drag and drop
  function handleDrop(event) {

    event.preventDefault()
    setDragging(false)

    if (loading) return

    handleFile(event.dataTransfer.files[0])

  }

  // Remove uploaded image
  function removeImage() {

    if (loading) return

    setFile(null)
    setError('')
    setStatus('')
    setResult(null)
    setOpacity(40)

    if (inputRef.current) {
      inputRef.current.value = ''
    }

  }

  // Run prediction through FastAPI
  async function runAnalysis() {

    if (!file || loading) return

    setLoading(true)
    setError('')
    setStatus('')
    setResult(null)

    try {

      const data = await predictImage(file)

      setResult(data)
      setBackendStatus('online')
      setModelAvailable(true)

      setStatus(
        'Analysis completed successfully.'
      )

    } catch (error) {

      setError(getApiError(error))

      if (error.response?.status === 503) {
        setModelAvailable(false)
      }

      if (!error.response) {
        setBackendStatus('offline')
      }

    } finally {

      setLoading(false)

    }

  }

  // Download overlay with current opacity
  async function downloadOverlay() {

    if (!result) return

    try {

      const loadImage = (src) =>
        new Promise((resolve, reject) => {

          const image = new window.Image()

          image.onload = () => resolve(image)
          image.onerror = reject
          image.src = src

        })

      const [original, heatmap] =
        await Promise.all([
          loadImage(result.original_image),
          loadImage(result.heatmap)
        ])

      const canvas = document.createElement('canvas')

      canvas.width = original.width
      canvas.height = original.height

      const context = canvas.getContext('2d')

      context.drawImage(
        original,
        0,
        0,
        canvas.width,
        canvas.height
      )

      context.globalAlpha = opacity / 100

      context.drawImage(
        heatmap,
        0,
        0,
        canvas.width,
        canvas.height
      )

      context.globalAlpha = 1

      const link = document.createElement('a')

      link.href = canvas.toDataURL('image/png')

      link.download =
        `DermaXAI_${result.predicted_class}_GradCAM.png`

      document.body.appendChild(link)
      link.click()
      link.remove()

    } catch {

      setError('Unable to download the visualisation.')

    }

  }

  return (

    <main className="min-h-screen bg-[#F8FAFC]">

      {/* Page Header */}

      <section className="border-b border-teal-100 bg-[#F0F9F8]">

        <div className="mx-auto max-w-7xl px-6 py-12">

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-widest text-teal-700">

              <ScanLine size={17} />

              AI ANALYSIS WORKSPACE

            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#102C3C] md:text-5xl">

              Skin Lesion Analysis

            </h1>

            <p className="mt-4 max-w-2xl leading-7 text-slate-600">

              Upload a dermoscopic image to explore deep
              learning-based classification and visual
              explanations of model predictions.

            </p>

            <div className="mt-6 flex flex-wrap gap-3">

              {['ResNet-50', 'HAM10000', 'Grad-CAM'].map(
                (item) => (

                  <span
                    key={item}
                    className="rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-semibold text-teal-700"
                  >

                    {item}

                  </span>

                )
              )}

            </div>

          </motion.div>

        </div>

      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">

        {/* Backend Status */}

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-wrap items-center gap-6">

            <div className="flex items-center gap-3">

              <Server
                size={21}
                className="text-teal-700"
              />

              <span className="text-sm font-semibold">
                Backend
              </span>

              <span
                className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                  backendStatus === 'online'
                    ? 'bg-emerald-50 text-emerald-700'
                    : backendStatus === 'checking'
                    ? 'bg-slate-100 text-slate-500'
                    : 'bg-red-50 text-red-600'
                }`}
              >

                <span className="h-2 w-2 rounded-full bg-current" />

                {backendStatus === 'online'
                  ? 'Connected'
                  : backendStatus === 'checking'
                  ? 'Checking'
                  : 'Disconnected'}

              </span>

            </div>

            <div className="flex items-center gap-3">

              <BrainCircuit
                size={21}
                className="text-teal-700"
              />

              <span className="text-sm font-semibold">
                Model
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  modelAvailable
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >

                {modelAvailable
                  ? 'Available'
                  : backendStatus === 'checking'
                  ? 'Checking'
                  : backendStatus === 'offline'
                  ? 'Unknown'
                  : 'Awaiting Training'}

              </span>

            </div>

          </div>

          <button
            onClick={refreshStatus}
            disabled={backendStatus === 'checking' || loading}
            className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 disabled:opacity-50"
          >

            <RefreshCw
              size={15}
              className={
                backendStatus === 'checking'
                  ? 'animate-spin'
                  : ''
              }
            />

            Refresh Status

          </button>

        </div>

        <div className="grid items-start gap-8 lg:grid-cols-2">

          {/* Image Upload */}

          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

            <div className="mb-6 flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">

                <UploadCloud size={25} />

              </div>

              <div>

                <p className="text-xs font-bold tracking-widest text-teal-700">

                  STEP 01

                </p>

                <h2 className="text-xl font-bold">

                  Image Acquisition

                </h2>

              </div>

            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png"
              disabled={loading}
              className="hidden"
              onChange={(event) =>
                handleFile(event.target.files[0])
              }
            />

            {!preview ? (

              <div
                onDragOver={(event) => {

                  event.preventDefault()

                  if (!loading) {
                    setDragging(true)
                  }

                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                  dragging
                    ? 'border-teal-600 bg-teal-100'
                    : 'border-teal-200 bg-teal-50/50'
                }`}
              >

                <div className="mb-5 rounded-2xl bg-white p-5 text-teal-700 shadow-sm">

                  <UploadCloud size={42} />

                </div>

                <h3 className="text-lg font-bold">

                  Drag and drop your image

                </h3>

                <p className="mt-2 text-sm text-slate-500">

                  or select an image from your device

                </p>

                <button
                  onClick={() => inputRef.current.click()}
                  className="mt-6 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-teal-700 shadow-sm transition hover:bg-teal-100"
                >

                  Browse Files

                </button>

                <p className="mt-5 text-xs text-slate-400">

                  JPG, JPEG, PNG · Maximum 10 MB

                </p>

              </div>

            ) : (

              <div className="overflow-hidden rounded-2xl border border-slate-200">

                <div className="relative flex h-72 items-center justify-center bg-slate-100 p-4">

                  <img
                    src={preview}
                    alt="Uploaded skin lesion"
                    className="max-h-full max-w-full rounded-xl object-contain"
                  />

                  {loading && (

                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#102C3C]/80 text-white">

                      <Loader2
                        size={42}
                        className="animate-spin text-teal-300"
                      />

                      <p className="mt-4 font-semibold">

                        Processing Image

                      </p>

                      <p className="mt-2 text-xs text-slate-300">

                        Running ResNet-50 and Grad-CAM

                      </p>

                    </div>

                  )}

                </div>

                <div className="flex items-center justify-between gap-3 p-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <CheckCircle2
                      className="shrink-0 text-teal-600"
                      size={22}
                    />

                    <div className="min-w-0">

                      <p className="truncate text-sm font-semibold">

                        {file.name}

                      </p>

                      <p className="text-xs text-slate-500">

                        {(file.size / 1024).toFixed(1)} KB

                      </p>

                    </div>

                  </div>

                  <button
                    onClick={removeImage}
                    disabled={loading}
                    aria-label="Remove uploaded image"
                    className="rounded-lg bg-red-50 p-3 text-red-500 hover:bg-red-100 disabled:opacity-50"
                  >

                    <Trash2 size={18} />

                  </button>

                </div>

              </div>

            )}

            {error && (

              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600"
              >

                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {error}

              </div>

            )}

            <button
              onClick={runAnalysis}
              disabled={!file || loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-teal-700 py-4 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >

              {loading ? (

                <Loader2
                  size={21}
                  className="animate-spin"
                />

              ) : (

                <ScanLine size={21} />

              )}

              {loading
                ? 'Analysing Image...'
                : 'Run AI Analysis'}

              {!loading && <ArrowRight size={18} />}

            </button>

            {status && (

              <div
                role="status"
                className="mt-4 flex items-start gap-3 rounded-xl border border-teal-100 bg-teal-50 p-4 text-sm leading-6 text-teal-800"
              >

                <CheckCircle2
                  size={20}
                  className="shrink-0"
                />

                {status}

              </div>

            )}

          </section>

          {/* Classification Results */}

          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

            <div className="mb-6 flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">

                <BrainCircuit size={25} />

              </div>

              <div>

                <p className="text-xs font-bold tracking-widest text-teal-700">

                  STEP 02

                </p>

                <h2 className="text-xl font-bold">

                  Classification Results

                </h2>

              </div>

            </div>

            {result ? (

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl bg-[#102C3C] px-6 py-8 text-center text-white"
              >

                <BrainCircuit
                  size={38}
                  className="mx-auto mb-4 text-teal-300"
                />

                <p className="text-xs font-bold tracking-widest text-teal-300">

                  PREDICTED CLASS

                </p>

                <h3 className="mt-3 text-2xl font-extrabold">

                  {result.predicted_name}

                </h3>

                <p className="mt-4 text-4xl font-extrabold text-teal-300">

                  {(result.confidence * 100).toFixed(2)}%

                </p>

                <p className="mt-2 text-xs text-slate-300">

                  Model confidence score

                </p>

              </motion.div>

            ) : (

              <div className="flex flex-col items-center rounded-2xl bg-slate-50 px-5 py-8 text-center">

                {loading ? (

                  <Loader2
                    size={46}
                    className="mb-4 animate-spin text-teal-600"
                  />

                ) : (

                  <BrainCircuit
                    size={46}
                    className="mb-4 text-slate-300"
                  />

                )}

                <h3 className="font-bold text-slate-600">

                  {loading
                    ? 'Analysing Image...'
                    : 'Awaiting Model Analysis'}

                </h3>

                <p className="mt-2 text-sm text-slate-400">

                  Prediction results will appear here.

                </p>

              </div>

            )}

            <h3 className="mb-5 mt-7 text-sm font-bold">

              Class Prediction Scores

            </h3>

            <div className="space-y-5">

              {classes.map((item) => {

                const probability = result
                  ? result.probabilities[
                      item.code.toLowerCase()
                    ] ?? 0
                  : 0

                const isPredicted =
                  result?.predicted_class ===
                  item.code.toLowerCase()

                return (

                  <div key={item.code}>

                    <div className="mb-2 flex items-center justify-between gap-3">

                      <div className="flex items-center gap-3">

                        <span
                          className={`rounded-md px-2 py-1 text-xs font-bold ${
                            isPredicted
                              ? 'bg-teal-100 text-teal-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >

                          {item.code}

                        </span>

                        <span className="text-sm font-medium text-slate-700">

                          {item.name}

                        </span>

                      </div>

                      <span className="text-sm font-semibold text-teal-700">

                        {result
                          ? `${(probability * 100).toFixed(2)}%`
                          : '—'}

                      </span>

                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">

                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${probability * 100}%`
                        }}
                        transition={{ duration: 0.8 }}
                        className={`h-full rounded-full ${
                          isPredicted
                            ? 'bg-teal-600'
                            : 'bg-slate-400'
                        }`}
                      />

                    </div>

                  </div>

                )

              })}

            </div>

            {result && (

              <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-xs leading-6 text-slate-500">

                <Info
                  size={17}
                  className="mt-1 shrink-0"
                />

                Model confidence represents the
                classification score, not a medically
                validated probability of disease.

              </div>

            )}

          </section>

        </div>

        {/* Grad-CAM Section */}

        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">

                <Layers3 size={25} />

              </div>

              <div>

                <p className="text-xs font-bold tracking-widest text-teal-700">

                  STEP 03

                </p>

                <h2 className="text-xl font-bold">

                  Visual Explainability

                </h2>

                <p className="mt-1 text-sm text-slate-500">

                  Gradient-weighted Class Activation Mapping

                </p>

              </div>

            </div>

            <button
              onClick={downloadOverlay}
              disabled={!result || loading}
              className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-40"
            >

              <Download size={18} />

              Download Overlay

            </button>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {/* Original Image */}

            <div>

              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">

                {preview ? (

                  <img
                    src={result?.original_image || preview}
                    alt="Original lesion image"
                    className="h-full w-full object-contain"
                  />

                ) : (

                  <div className="text-center">

                    <ImageIcon
                      size={44}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-xs text-slate-400">

                      No image uploaded

                    </p>

                  </div>

                )}

              </div>

              <h3 className="mt-4 text-center font-bold">

                Original Image

              </h3>

              <p className="mt-1 text-center text-xs text-slate-500">

                Input dermoscopic image

              </p>

            </div>

            {/* Grad-CAM Heatmap */}

            <div>

              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">

                {result ? (

                  <img
                    src={result.heatmap}
                    alt="Grad-CAM heatmap"
                    className="h-full w-full object-contain"
                  />

                ) : (

                  <div className="text-center">

                    <ScanLine
                      size={44}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-xs text-slate-400">

                      {loading
                        ? 'Generating heatmap...'
                        : 'Awaiting analysis'}

                    </p>

                  </div>

                )}

              </div>

              <h3 className="mt-4 text-center font-bold">

                Grad-CAM Heatmap

              </h3>

              <p className="mt-1 text-center text-xs text-slate-500">

                Model activation regions

              </p>

            </div>

            {/* Interactive Overlay */}

            <div>

              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">

                {result ? (

                  <>

                    <img
                      src={result.original_image}
                      alt="Original lesion"
                      className="absolute inset-0 h-full w-full object-contain"
                    />

                    <img
                      src={result.heatmap}
                      alt="Grad-CAM overlay"
                      style={{ opacity: opacity / 100 }}
                      className="absolute inset-0 h-full w-full object-contain transition-opacity duration-150"
                    />

                  </>

                ) : (

                  <div className="text-center">

                    <Layers3
                      size={44}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-xs text-slate-400">

                      Awaiting analysis

                    </p>

                  </div>

                )}

              </div>

              <h3 className="mt-4 text-center font-bold">

                Heatmap Overlay

              </h3>

              <p className="mt-1 text-center text-xs text-slate-500">

                Interactive visual explanation

              </p>

            </div>

          </div>

          {/* Opacity Slider */}

          <div className="mt-8 rounded-2xl bg-slate-50 p-5">

            <div className="mb-4 flex items-center justify-between">

              <div className="flex items-center gap-3">

                <SlidersHorizontal
                  size={20}
                  className="text-teal-700"
                />

                <label
                  htmlFor="opacity"
                  className="text-sm font-semibold"
                >

                  Heatmap Opacity

                </label>

              </div>

              <span className="font-bold text-teal-700">

                {opacity}%

              </span>

            </div>

            <input
              id="opacity"
              type="range"
              min="0"
              max="100"
              value={opacity}
              disabled={!result}
              onChange={(event) =>
                setOpacity(Number(event.target.value))
              }
              className="w-full accent-teal-700 disabled:opacity-50"
            />

            <div className="mt-2 flex justify-between text-xs text-slate-400">

              <span>Original image</span>

              <span>Full heatmap</span>

            </div>

          </div>

          {/* Heatmap Legend */}

          <div className="mt-8">

            <h3 className="mb-4 text-sm font-bold">

              Activation Intensity

            </h3>

            <div
              className="h-4 rounded-full"
              style={{
                background:
                  'linear-gradient(to right, #000080, #0000ff, #00ffff, #ffff00, #ff0000, #800000)'
              }}
            />

            <div className="mt-3 flex justify-between text-xs text-slate-500">

              <span>Lower activation</span>

              <span>Moderate</span>

              <span>Higher activation</span>

            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-teal-50 p-4 text-xs leading-6 text-teal-800">

              <Info
                size={19}
                className="shrink-0"
              />

              Grad-CAM highlights image regions that
              positively contribute to the selected
              model prediction. Heatmap colours do not
              indicate cancer severity or confirmed
              lesion boundaries.

            </div>

          </div>

        </section>

        {/* Research Disclaimer */}

        <div className="flex items-start gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-6">

          <ShieldCheck
            size={25}
            className="shrink-0 text-teal-700"
          />

          <div>

            <h3 className="font-bold text-teal-900">

              Research and Ethical Disclaimer

            </h3>

            <p className="mt-2 text-sm leading-7 text-teal-800">

              DermaXAI is an academic research prototype.
              Model predictions and Grad-CAM visualisations
              are intended for research and educational
              purposes only and must not be used as a
              substitute for professional medical diagnosis.

            </p>

          </div>

        </div>

      </div>

    </main>

  )

}
