import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  Upload,
  ArrowRight,
  ArrowUpRight,
  Download,
  RefreshCw,
  Loader2,
  X,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import {
  predictImage,
  getApiError,
  checkHealth,
  getModelStatus,
} from '../services/api'

import demoImage from '../assets/lesion-original.png'

const classes = [
  { code: 'MEL', name: 'Melanoma' },
  { code: 'NV', name: 'Melanocytic Nevi' },
  { code: 'BCC', name: 'Basal Cell Carcinoma' },
  { code: 'BKL', name: 'Benign Keratosis-like Lesions' },
]

const LOW_CONFIDENCE_THRESHOLD = 0.60

const DEMO_SAMPLE = {
  id: 'ISIC_0024709',
  filename: 'ISIC_0024709.png',
  actualClass: 'bkl',
  actualName: 'Benign Keratosis-like Lesions',
  source: 'HAM10000',
  partition: 'Held-out test set',
  image: demoImage,
}

const primaryButton =
  'inline-flex items-center justify-center gap-3 rounded-md bg-[#142D4E] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#29496D] disabled:cursor-not-allowed disabled:bg-[#A9BBCB]'

const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md border border-[#A9BBCB] bg-white px-5 py-3 text-sm font-medium text-[#142D4E] transition-colors hover:bg-[#EAF0F5] disabled:cursor-not-allowed disabled:opacity-40'

function SectionHeading({ label, title, description }) {
  return (
    <div>
      <p className="section-label">{label}</p>
      <h2 className="mt-3 font-serif text-[30px] leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm leading-7 text-[#526D82]">
          {description}
        </p>
      )}
    </div>
  )
}

function Message({ children, type = 'error' }) {
  const styles = {
    error: 'border-[#B45353] bg-[#FAF0EE] text-[#854343]',
    warning: 'border-[#B58B4D] bg-[#FAF5EA] text-[#80612F]',
    success: 'border-[#527B66] bg-[#EDF4EF] text-[#416650]',
    information: 'border-[#526D82] bg-[#EAF0F5] text-[#526D82]',
  }

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`border-l-2 p-4 text-sm leading-7 ${styles[type]}`}
    >
      {children}
    </div>
  )
}

function StatusIndicator({ label, value, state }) {
  const colors = {
    online: 'bg-[#527B66]',
    offline: 'bg-[#B45353]',
    neutral: 'bg-[#94A3B8]',
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-[#526D82]">{label}</span>
      <span className="inline-flex items-center gap-2 font-medium">
        <span className={`h-2 w-2 rounded-full ${colors[state]}`} />
        {value}
      </span>
    </div>
  )
}

function PredictionScores({ result }) {
  return (
    <div>
      <h3 className="font-serif text-xl">
        Class prediction scores
      </h3>

      <div className="mt-6 space-y-5">
        {classes.map((item) => {
          const code = item.code.toLowerCase()

          const probability =
            result?.probabilities?.[code] ?? 0

          const isPredicted =
            result?.predicted_class?.toLowerCase() === code

          const percentage = Math.max(
            0,
            Math.min(100, probability * 100)
          )

          return (
            <div key={item.code}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-9 shrink-0 text-xs font-semibold tracking-wide text-[#526D82]">
                    {item.code}
                  </span>

                  <span
                    className={`text-sm ${
                      isPredicted
                        ? 'font-semibold text-[#142D4E]'
                        : 'text-[#526D82]'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>

                <span className="shrink-0 text-sm font-medium tabular-nums">
                  {result
                    ? `${(probability * 100).toFixed(2)}%`
                    : '—'}
                </span>
              </div>

              <div
                className="h-[7px] overflow-hidden rounded-sm bg-[#E5EBF0]"
                role={result ? 'meter' : undefined}
                aria-label={`${item.name} model score`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={result ? percentage : undefined}
              >
                <div
                  className={`h-full rounded-sm transition-all duration-300 ${
                    isPredicted
                      ? 'bg-[#142D4E]'
                      : 'bg-[#91A8BC]'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-7 border-t border-[#DCE5ED] pt-4 text-xs leading-6 text-[#64748B]">
        These are uncalibrated model scores, not medically
        validated probabilities of disease.
      </p>
    </div>
  )
}

function GroundTruthComparison({ sample, result }) {
  if (!sample || !result) return null

  const correct =
    result.predicted_class?.toLowerCase() === sample.actualClass

  return (
    <div className="mt-6 rounded-md border border-[#DCE5ED] bg-white p-5">
      <p className="section-label">
        Ground-truth comparison
      </p>

      <div className="mt-4 divide-y divide-[#DCE5ED]">
        <div className="flex flex-wrap justify-between gap-3 pb-4">
          <span className="text-sm text-[#526D82]">
            Recorded dataset label
          </span>

          <span className="text-sm font-semibold">
            {sample.actualClass.toUpperCase()}
          </span>
        </div>

        <div className="flex flex-wrap justify-between gap-3 py-4">
          <span className="text-sm text-[#526D82]">
            Model prediction
          </span>

          <span className="text-sm font-semibold">
            {result.predicted_class?.toUpperCase()}
          </span>
        </div>

        <div className="pt-4">
          <div
            className={`flex items-center gap-2 text-sm font-medium ${
              correct
                ? 'text-[#416650]'
                : 'text-[#854343]'
            }`}
          >
            {correct ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertCircle size={17} />
            )}

            {correct
              ? 'Correct classification'
              : 'Incorrect classification'}
          </div>

          <p className="mt-3 text-xs leading-6 text-[#526D82]">
            {correct
              ? 'The live model prediction matches the recorded dataset label.'
              : 'The live model prediction differs from the recorded dataset label.'}

            {' '}This comparison applies only to the
            selected verified research sample.
          </p>
        </div>
      </div>
    </div>
  )
}

function VisualisationFigure({
  number,
  title,
  description,
  children,
}) {
  return (
    <figure className="min-w-0">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-md border border-[#DCE5ED] bg-[#F0F2F4]">
        {children}
      </div>

      <figcaption className="mt-5">
        <p className="section-label">
          Figure {number}
        </p>

        <h3 className="mt-2 font-serif text-xl">
          {title}
        </h3>

        <p className="mt-2 text-xs leading-6 text-[#526D82]">
          {description}
        </p>
      </figcaption>
    </figure>
  )
}

function ImagePlaceholder({ children }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 text-center">
      <ImageIcon
        size={27}
        strokeWidth={1.2}
        className="text-[#A9BBCB]"
      />

      <p className="text-xs text-[#64748B]">
        {children}
      </p>
    </div>
  )
}

export default function Analysis() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [selectedSample, setSelectedSample] = useState(null)

  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [opacity, setOpacity] = useState(40)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sampleLoading, setSampleLoading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  const [backendStatus, setBackendStatus] =
    useState('checking')

  const [modelAvailable, setModelAvailable] =
    useState(false)

  const inputRef = useRef(null)
  const analysisInProgress = useRef(false)

  const busy = loading || sampleLoading

  const canAnalyse =
    file &&
    !busy &&
    backendStatus === 'online' &&
    modelAvailable

  const lowConfidence =
    result &&
    result.confidence < LOW_CONFIDENCE_THRESHOLD

  // Manual backend status refresh.

  async function refreshStatus() {
    setBackendStatus('checking')
    setModelAvailable(false)

    try {
      await checkHealth()
      setBackendStatus('online')
    } catch {
      setBackendStatus('offline')
      setModelAvailable(false)
      return
    }

    try {
      const modelData = await getModelStatus()

      setModelAvailable(
        Boolean(modelData.model_available)
      )
    } catch {
      setModelAvailable(false)
    }
  }

  // Initial asynchronous backend connectivity check.
  // State is updated only after the asynchronous request.

  useEffect(() => {
    let active = true

    async function checkInitialStatus() {
      try {
        await checkHealth()

        if (!active) return

        setBackendStatus('online')
      } catch {
        if (active) {
          setBackendStatus('offline')
          setModelAvailable(false)
        }

        return
      }

      try {
        const modelData = await getModelStatus()

        if (active) {
          setModelAvailable(
            Boolean(modelData.model_available)
          )
        }
      } catch {
        if (active) {
          setModelAvailable(false)
        }
      }
    }

    checkInitialStatus()

    return () => {
      active = false
    }
  }, [])

  // Release the previous image URL when it changes
  // or when the component is unmounted.

  useEffect(() => {
    if (!preview) return

    return () => {
      URL.revokeObjectURL(preview)
    }
  }, [preview])

  function clearMessages() {
    setError('')
    setStatus('')
    setDownloadError('')
  }

  function handleFile(selectedFile, sample = null) {
    if (!selectedFile || loading) return

    clearMessages()

    const allowedTypes = [
      'image/jpeg',
      'image/png',
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(
        'Please upload a JPG, JPEG or PNG image.'
      )
      return
    }

    if (selectedFile.size === 0) {
      setError('The selected image file is empty.')
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Image size must not exceed 10 MB.')
      return
    }

    setResult(null)
    setOpacity(40)
    setSelectedSample(sample)
    setFile(selectedFile)

    // Create the preview during the file selection event.

    setPreview(URL.createObjectURL(selectedFile))
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)

    if (busy) return

    handleFile(event.dataTransfer.files[0])
  }

  async function loadDemoSample() {
    if (busy) return

    setSampleLoading(true)
    clearMessages()

    try {
      const response = await fetch(DEMO_SAMPLE.image)

      if (!response.ok) {
        throw new Error('Sample could not be loaded.')
      }

      const blob = await response.blob()

      const sampleFile = new File(
        [blob],
        DEMO_SAMPLE.filename,
        { type: 'image/png' }
      )

      handleFile(sampleFile, DEMO_SAMPLE)

      setStatus(
        'Research sample loaded. Run analysis to generate a live prediction.'
      )
    } catch {
      setError(
        'Unable to load the demonstration sample. Please upload an image manually.'
      )
    } finally {
      setSampleLoading(false)
    }
  }

  function removeImage() {
    if (busy) return

    setFile(null)
    setPreview(null)
    setSelectedSample(null)
    setResult(null)
    setOpacity(40)
    setDragging(false)

    clearMessages()

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  // Live ResNet-50 classification and Grad-CAM.

  async function runAnalysis() {
    if (!canAnalyse || analysisInProgress.current) return

    analysisInProgress.current = true

    setLoading(true)
    clearMessages()
    setResult(null)

    try {
      const data = await predictImage(file)

      setResult(data)
      setBackendStatus('online')
      setModelAvailable(true)

      setStatus('Analysis completed successfully.')
    } catch (requestError) {
      const isTimeout =
        requestError.code === 'ECONNABORTED' ||
        requestError.code === 'ETIMEDOUT'

      if (isTimeout) {
        setError(
          'The analysis request timed out. The backend may still be processing the image. Please wait before trying again.'
        )
      } else {
        setError(getApiError(requestError))
      }

      if (requestError.response?.status === 503) {
        setBackendStatus('online')
        setModelAvailable(false)
      } else if (!requestError.response) {
        // A timeout does not necessarily mean
        // that the backend has disconnected.

        try {
          const healthResponse = await fetch(
            'http://127.0.0.1:8001/health',
            {
              signal: AbortSignal.timeout(5000),
              cache: 'no-store',
            }
          )

          if (!healthResponse.ok) {
            throw new Error(
              'Health check failed.',
              { cause: requestError }
            )
          }

          setBackendStatus('online')

          try {
            const modelData = await getModelStatus()

            setModelAvailable(
              Boolean(modelData.model_available)
            )
          } catch {
            // Preserve the last known model status.
          }
        } catch {
          setBackendStatus('offline')
          setModelAvailable(false)
        }
      } else {
        setBackendStatus('online')
      }
    } finally {
      setLoading(false)
      analysisInProgress.current = false
    }
  }

  // Download the overlay using the selected opacity.

  async function downloadOverlay() {
    if (!result) return

    setDownloadError('')

    try {
      const loadImage = (src) =>
        new Promise((resolve, reject) => {
          const image = new window.Image()

          image.onload = () => resolve(image)
          image.onerror = reject
          image.src = src
        })

      const [original, heatmap] = await Promise.all([
        loadImage(result.original_image),
        loadImage(result.heatmap),
      ])

      const canvas = document.createElement('canvas')

      canvas.width = original.naturalWidth
      canvas.height = original.naturalHeight

      const context = canvas.getContext('2d')

      if (!context) {
        throw new Error('Canvas unavailable.')
      }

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

      const imageName =
        file?.name.replace(/\.[^.]+$/, '') || 'image'

      link.href = canvas.toDataURL('image/png')

      link.download =
        `DermaXAI_${imageName}_${result.predicted_class}_GradCAM.png`

      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      setDownloadError(
        'Unable to download the visualisation.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#142D4E]">

      {/* PAGE INTRODUCTION */}

      <section className="border-b border-[#DCE5ED]">
        <div className="page-container py-14 lg:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
            <div>
              <p className="section-label">
                Interactive research workspace
              </p>

              <h1 className="mt-5 font-serif text-[42px] leading-tight sm:text-[52px]">
                Skin lesion analysis
              </h1>

              <p className="mt-5 max-w-2xl text-[16px] leading-8 text-[#526D82]">
                Generate a live classification and examine
                the corresponding Grad-CAM visualisation
                using the implemented research model.
              </p>
            </div>

            <div className="border-l border-[#DCE5ED] pl-6 lg:pl-8">
              <p className="section-label">
                Experimental configuration
              </p>

              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ['Model', 'ResNet-50'],
                  ['Dataset', 'HAM10000'],
                  ['Interpretation', 'Grad-CAM'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4"
                  >
                    <dt className="text-[#526D82]">
                      {label}
                    </dt>

                    <dd className="font-medium">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <Link
                to="/research"
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium hover:underline"
              >
                Research methodology
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="page-container pb-20">

        {/* SYSTEM STATUS */}

        <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[#DCE5ED] py-5">
          <div
            className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm"
            role="status"
          >
            <StatusIndicator
              label="Backend"
              value={
                backendStatus === 'online'
                  ? 'Connected'
                  : backendStatus === 'checking'
                    ? 'Checking'
                    : 'Disconnected'
              }
              state={
                backendStatus === 'checking'
                  ? 'neutral'
                  : backendStatus
              }
            />

            <StatusIndicator
              label="Model"
              value={
                modelAvailable
                  ? 'Available'
                  : backendStatus === 'checking'
                    ? 'Checking'
                    : backendStatus === 'offline'
                      ? 'Unknown'
                      : 'Unavailable'
              }
              state={
                modelAvailable
                  ? 'online'
                  : 'neutral'
              }
            />
          </div>

          <button
            type="button"
            onClick={refreshStatus}
            disabled={
              backendStatus === 'checking' || busy
            }
            className="inline-flex items-center gap-2 text-xs font-medium text-[#526D82] hover:text-[#142D4E] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={
                backendStatus === 'checking'
                  ? 'animate-spin'
                  : ''
              }
            />

            Refresh status
          </button>
        </div>

        {backendStatus === 'offline' && (
          <div className="mt-5">
            <Message>
              The analysis service is not responding.
              Verify that the FastAPI backend is running
              and refresh the system status.
            </Message>
          </div>
        )}

        {backendStatus === 'online' && !modelAvailable && (
          <div className="mt-5">
            <Message type="warning">
              The backend is connected, but trained model
              availability could not be confirmed.
              Verify the model file and refresh the
              system status.
            </Message>
          </div>
        )}

        {/* IMAGE ACQUISITION AND PREDICTION */}

        <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-2">

          {/* IMAGE ACQUISITION */}

          <section className="research-panel flex min-w-0 flex-col">
            <SectionHeading
              label="01 / Image acquisition"
              title="Input image"
              description="Upload a dermoscopic image or select the verified research sample below."
            />

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png"
              disabled={busy}
              className="hidden"
              onChange={(event) => {
                handleFile(event.target.files[0])
                event.target.value = ''
              }}
            />

            <div className="mt-7">
              {!preview ? (
                <div
                  onDragOver={(event) => {
                    event.preventDefault()

                    if (!busy) {
                      setDragging(true)
                    }
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={`flex min-h-[300px] flex-col items-center justify-center rounded-md border border-dashed p-7 text-center transition-colors ${
                    dragging
                      ? 'border-[#3B6287] bg-[#EAF0F5]'
                      : 'border-[#A9BBCB] bg-[#F7F6F2]'
                  }`}
                >
                  <Upload
                    size={30}
                    strokeWidth={1.4}
                    className="text-[#526D82]"
                  />

                  <h3 className="mt-5 font-serif text-2xl">
                    Drop an image here
                  </h3>

                  <p className="mt-3 text-sm text-[#526D82]">
                    Or select a file from your device.
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={busy}
                    className={`mt-6 ${secondaryButton}`}
                  >
                    Browse files
                  </button>

                  <p className="mt-5 text-xs text-[#64748B]">
                    JPG, JPEG or PNG · Maximum 10 MB
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-md border border-[#DCE5ED]">
                  <div className="relative flex h-[280px] items-center justify-center bg-[#EEF1F4] p-4">
                    <img
                      src={preview}
                      alt="Selected dermoscopic image"
                      className="max-h-full max-w-full object-contain"
                    />

                    {loading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#142D4E]/85 px-4 text-center text-white">
                        <Loader2
                          size={32}
                          className="animate-spin"
                        />

                        <p className="mt-5 text-lg font-medium">
                          Processing image
                        </p>

                        <p className="mt-2 text-xs text-white/75">
                          Running ResNet-50 and Grad-CAM
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#DCE5ED] p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {file?.name}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {((file?.size || 0) / 1024).toFixed(1)} KB

                        {selectedSample
                          ? ' · Research sample'
                          : ' · Uploaded image'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={busy}
                      aria-label="Remove selected image"
                      className="rounded-md p-2 text-[#526D82] hover:bg-[#F7F6F2] disabled:opacity-40"
                    >
                      <X size={19} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {preview && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#526D82] hover:text-[#142D4E] disabled:opacity-40"
              >
                <Upload size={15} />

                Replace with another image
              </button>
            )}

            {/* BUILT-IN RESEARCH SAMPLE */}

            <div className="mt-7 border-t border-[#DCE5ED] pt-6">
              <p className="section-label">
                Demonstration sample
              </p>

              <div className="mt-4 flex items-start gap-4">
                <img
                  src={DEMO_SAMPLE.image}
                  alt="HAM10000 demonstration sample"
                  className="h-[78px] w-[78px] shrink-0 rounded-md border border-[#DCE5ED] object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-xl">
                    Verified test sample
                  </h3>

                  <p className="mt-1 text-xs text-[#526D82]">
                    {DEMO_SAMPLE.id}
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#526D82]">
                    HAM10000 · Held-out test set
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-6 text-[#526D82]">
                Use a prepared image from the experimental
                test set to demonstrate live inference
                and compare the result with its recorded
                dataset label.
              </p>

              <button
                type="button"
                onClick={loadDemoSample}
                disabled={
                  busy ||
                  selectedSample?.id === DEMO_SAMPLE.id
                }
                className={`mt-4 w-full ${secondaryButton}`}
              >
                {sampleLoading ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Loading sample...
                  </>
                ) : selectedSample ? (
                  <>
                    <CheckCircle2 size={16} />
                    Research sample selected
                  </>
                ) : (
                  <>
                    <ImageIcon size={16} />
                    Load research sample
                  </>
                )}
              </button>
            </div>

            {/* SAMPLE INFORMATION */}

            {selectedSample && (
              <div className="mt-5 bg-[#EAF0F5] p-4">
                <p className="section-label">
                  Sample metadata
                </p>

                <dl className="mt-3 space-y-3 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#526D82]">
                      Image identifier
                    </dt>

                    <dd className="font-medium">
                      {selectedSample.id}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-4">
                    <dt className="text-[#526D82]">
                      Recorded class
                    </dt>

                    <dd className="font-medium">
                      {selectedSample.actualClass.toUpperCase()}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-4">
                    <dt className="text-[#526D82]">
                      Dataset partition
                    </dt>

                    <dd className="text-right font-medium">
                      {selectedSample.partition}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 border-t border-[#C6D4DE] pt-3 text-xs leading-6 text-[#526D82]">
                  This prepared sample is a resized PNG
                  representation of the original test image.
                  Its recorded label is not supplied to
                  the classification model.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-5">
                <Message>{error}</Message>
              </div>
            )}

            {/* RUN ANALYSIS */}

            <div className="mt-auto pt-7">
              <button
                type="button"
                onClick={runAnalysis}
                disabled={!canAnalyse}
                className={`w-full ${primaryButton}`}
              >
                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Analysing image...
                  </>
                ) : (
                  <>
                    Run analysis
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              {status && (
                <p
                  role="status"
                  className="mt-4 text-sm leading-6 text-[#527B66]"
                >
                  {status}
                </p>
              )}
            </div>
          </section>

          {/* CLASSIFICATION RESULTS */}

          <section
            className="research-panel min-w-0"
            aria-busy={loading}
          >
            <SectionHeading
              label="02 / Model prediction"
              title="Classification results"
              description="Live model output across the four experimental lesion categories."
            />

            <div className="mt-7 border-y border-[#DCE5ED] bg-[#F7F6F2] px-5 py-6">
              {result ? (
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div className="min-w-0 flex-1">
                    <p className="section-label">
                      Predicted class
                    </p>

                    <h3 className="mt-3 break-words font-serif text-[27px] leading-tight">
                      {result.predicted_name}
                    </h3>

                    <p className="mt-3 text-xs text-[#526D82]">
                      {result.predicted_class?.toUpperCase()}
                      {' · '}ResNet-50 output
                    </p>
                  </div>

                  <div>
                    <p className="font-serif text-[36px] font-semibold leading-none">
                      {(result.confidence * 100).toFixed(2)}%
                    </p>

                    <p className="mt-3 text-xs text-[#526D82]">
                      Model confidence
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[110px] flex-col justify-center">
                  <p className="section-label">
                    Prediction output
                  </p>

                  <h3 className="mt-3 font-serif text-2xl text-[#526D82]">
                    {loading
                      ? 'Processing image'
                      : 'Awaiting analysis'}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#64748B]">
                    {loading
                      ? 'Classification results are being generated.'
                      : 'Select an image and run analysis to view the model prediction.'}
                  </p>
                </div>
              )}
            </div>

            {/* LOW-CONFIDENCE NOTICE */}

            {lowConfidence && (
              <div className="mt-5">
                <Message type="warning">
                  <p className="font-medium">
                    Low-confidence prediction
                  </p>

                  <p className="mt-2 text-xs leading-6">
                    The highest model score is below 60%.
                    This is an experimental display threshold,
                    not a validated measure of diagnostic
                    reliability.
                  </p>
                </Message>
              </div>
            )}

            {/* CLASS SCORES */}

            <div className="mt-7">
              <PredictionScores result={result} />
            </div>

            {/* VERIFIED GROUND TRUTH */}

            <GroundTruthComparison
              sample={selectedSample}
              result={result}
            />

            {/* MANUAL UPLOAD NOTICE */}

            {result && !selectedSample && (
              <div className="mt-6 border-t border-[#DCE5ED] pt-5">
                <p className="section-label">
                  Ground-truth availability
                </p>

                <p className="mt-3 text-xs leading-6 text-[#526D82]">
                  No verified dataset label is available
                  for this uploaded image. Prediction
                  correctness cannot be established from
                  the model output alone.
                </p>
              </div>
            )}

            {result && (
              <Link
                to="/performance"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
              >
                View experimental model performance
                <ArrowRight size={15} />
              </Link>
            )}
          </section>
        </div>

        {/* VISUAL EXPLAINABILITY */}

        <section className="mt-16 lg:mt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="section-label">
                03 / Visual interpretation
              </p>

              <h2 className="mt-4 font-serif text-[36px] lg:text-[42px]">
                Visual explainability
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#526D82]">
                Examine the original model input,
                class-specific activation map and
                adjustable Grad-CAM overlay.
              </p>
            </div>

            <button
              type="button"
              onClick={downloadOverlay}
              disabled={!result || busy}
              className={secondaryButton}
            >
              <Download size={17} />

              Download overlay
            </button>
          </div>

          {downloadError && (
            <p
              role="alert"
              className="mt-4 text-sm text-[#854343]"
            >
              {downloadError}
            </p>
          )}

          <div className="research-panel mt-8">
            <div className="grid gap-8 md:grid-cols-3">

              {/* ORIGINAL IMAGE */}

              <VisualisationFigure
                number="A"
                title="Original image"
                description="Dermoscopic input used for classification."
              >
                {preview || result ? (
                  <img
                    src={result?.original_image || preview}
                    alt="Original dermoscopic input"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImagePlaceholder>
                    No image selected
                  </ImagePlaceholder>
                )}
              </VisualisationFigure>

              {/* GRAD-CAM HEATMAP */}

              <VisualisationFigure
                number="B"
                title="Grad-CAM heatmap"
                description="Relative positive class activation."
              >
                {result ? (
                  <img
                    src={result.heatmap}
                    alt="Grad-CAM activation heatmap"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImagePlaceholder>
                    {loading
                      ? 'Generating heatmap...'
                      : 'Awaiting analysis'}
                  </ImagePlaceholder>
                )}
              </VisualisationFigure>

              {/* INTERACTIVE OVERLAY */}

              <VisualisationFigure
                number="C"
                title="Activation overlay"
                description="Combined image and heatmap with adjustable opacity."
              >
                {result ? (
                  <>
                    <img
                      src={result.original_image}
                      alt="Original image beneath heatmap"
                      className="absolute inset-0 h-full w-full object-contain"
                    />

                    <img
                      src={result.heatmap}
                      alt="Adjustable Grad-CAM overlay"
                      style={{ opacity: opacity / 100 }}
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  </>
                ) : (
                  <ImagePlaceholder>
                    Awaiting analysis
                  </ImagePlaceholder>
                )}
              </VisualisationFigure>
            </div>

            {/* VISUALISATION CONTROLS */}

            <div className="mt-9 grid gap-8 border-t border-[#DCE5ED] pt-8 lg:grid-cols-2 lg:gap-12">

              {/* OPACITY CONTROL */}

              <div>
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="opacity"
                    className="text-sm font-medium"
                  >
                    Overlay opacity
                  </label>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setOpacity(40)}
                      disabled={!result}
                      className="text-xs text-[#526D82] hover:underline disabled:opacity-40"
                    >
                      Reset
                    </button>

                    <span className="font-serif text-xl font-semibold tabular-nums">
                      {opacity}%
                    </span>
                  </div>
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
                  className="mt-5 w-full accent-[#142D4E] disabled:opacity-40"
                />

                <div className="mt-3 flex justify-between text-xs text-[#64748B]">
                  <span>Original image</span>
                  <span>Full heatmap</span>
                </div>

                <p className="mt-4 text-xs leading-6 text-[#526D82]">
                  The downloaded overlay uses the currently
                  selected opacity.
                </p>
              </div>

              {/* ACTIVATION COLOUR SCALE */}

              <div className="lg:border-l lg:border-[#DCE5ED] lg:pl-10">
                <p className="text-sm font-medium">
                  Relative activation intensity
                </p>

                <div
                  className="mt-5 h-3 rounded-sm"
                  style={{
                    background:
                      'linear-gradient(to right, #000080, #0000ff, #00ffff, #ffff00, #ff0000, #800000)',
                  }}
                  role="img"
                  aria-label="Colour scale from lower blue activation to higher red activation"
                />

                <div className="mt-3 flex justify-between text-xs text-[#64748B]">
                  <span>Lower</span>
                  <span>Moderate</span>
                  <span>Higher</span>
                </div>

                <p className="mt-4 text-xs leading-6 text-[#526D82]">
                  Colours indicate relative activation,
                  not disease severity or malignancy probability.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* INTERPRETING THE OUTPUT */}

        <section className="mt-16 grid gap-8 border-t border-[#DCE5ED] pt-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <p className="section-label">
              Scientific interpretation
            </p>

            <h2 className="mt-4 font-serif text-[30px]">
              Understanding the output
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#526D82]">
              Classification and visual attribution
              provide complementary perspectives
              on model behaviour.
            </p>
          </div>

          <div>
            <p className="text-sm leading-8 text-[#526D82]">
              Grad-CAM highlights spatial regions that
              positively contribute to the predicted
              class. These regions may include lesion
              features, surrounding skin or image artefacts.
              Activation maps do not establish prediction
              correctness or precise lesion boundaries.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#526D82]">
              A high classification score or concentrated
              activation map does not guarantee that the
              model prediction is correct.
            </p>

            <Link
              to="/explainability"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              Explore Grad-CAM methodology and case studies
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* RESEARCH DISCLAIMER */}

        <section className="mt-12 border-l-2 border-[#526D82] bg-[#EAF0F5] px-6 py-6 lg:px-8">
          <p className="section-label">
            Research use only
          </p>

          <p className="mt-3 max-w-4xl text-sm leading-7 text-[#526D82]">
            DermaXAI is an academic research prototype
            restricted to four experimental lesion categories.
            Predictions and visual explanations are intended
            for research and educational purposes only.
            They must not be used for clinical diagnosis,
            treatment decisions or as a substitute for
            professional medical assessment.
          </p>
        </section>

        {/* FINAL PAGE NAVIGATION */}

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Link
            to="/explainability"
            className="group rounded-md border border-[#DCE5ED] bg-white p-6 transition-colors hover:border-[#7894AA]"
          >
            <p className="section-label">
              Qualitative investigation
            </p>

            <h3 className="mt-3 font-serif text-2xl">
              Explore visual explanations
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#526D82]">
              Examine individual test-sample visualisations
              and the interpretation of correct and
              incorrect predictions.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium group-hover:underline">
              Explainability
              <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/performance"
            className="group rounded-md border border-[#DCE5ED] bg-white p-6 transition-colors hover:border-[#7894AA]"
          >
            <p className="section-label">
              Quantitative investigation
            </p>

            <h3 className="mt-3 font-serif text-2xl">
              Examine model performance
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#526D82]">
              Review held-out evaluation results,
              training behaviour and class-wise
              classification errors.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium group-hover:underline">
              Performance
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  )
}