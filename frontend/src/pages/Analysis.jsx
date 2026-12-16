
import { useState, useRef, useEffect } from 'react'

import {
  Upload,
  ArrowRight,
  Download,
  FileDown,
  RefreshCw,
  Loader2,
  X,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react'

import {
  predictImage,
  getApiError,
  checkHealth,
  getModelStatus,
} from '../services/api'

import { generateReport } from '../services/generateReport'
import demoImage from '../assets/lesion-original.png'

const classes = [
  { code: 'MEL', name: 'Melanoma' },
  { code: 'NV', name: 'Melanocytic Nevi' },
  { code: 'BCC', name: 'Basal Cell Carcinoma' },
  { code: 'BKL', name: 'Benign Keratosis-like Lesions' },
]

const LOW_CONFIDENCE_THRESHOLD = 0.60

const EMPTY_METADATA = {
  referenceId: '',
  age: '',
  sex: '',
  localization: '',
  observations: '',
}

const DEMO_SAMPLE = {
  id: 'ISIC_0024709',
  filename: 'ISIC_0024709.png',
  image: demoImage,
  metadata: {
    referenceId: 'ISIC_0024709',
    age: '65',
    sex: 'Female',
    localization: 'Hand',
    observations: '',
  },
}

const locations = [
  'Abdomen',
  'Back',
  'Chest',
  'Ear',
  'Face',
  'Foot',
  'Genital',
  'Hand',
  'Lower extremity',
  'Neck',
  'Scalp',
  'Trunk',
  'Upper extremity',
  'Other',
  'Unknown',
]

const primaryButton =
  'inline-flex items-center justify-center gap-3 rounded-md bg-[#142D4E] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#29496D] disabled:cursor-not-allowed disabled:bg-[#A9BBCB]'

const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md border border-[#A9BBCB] bg-white px-5 py-3 text-sm font-medium text-[#142D4E] transition-colors hover:bg-[#EAF0F5] disabled:cursor-not-allowed disabled:opacity-40'

const fieldClass =
  'mt-2 w-full rounded-md border border-[#DCE5ED] bg-white px-4 py-3 text-sm text-[#142D4E] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#526D82] focus:ring-1 focus:ring-[#526D82] disabled:opacity-50'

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

function MetadataForm({
  metadata,
  onChange,
  onClear,
  disabled,
}) {
  return (
    <section className="research-panel mt-10">

      <div className="flex flex-wrap items-start justify-between gap-5">

        <SectionHeading
          label="01 / Case information"
          title="Case information"
          description="Add relevant case details if available. All fields are optional."
        />

        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#526D82] hover:text-[#142D4E] disabled:opacity-40"
        >
          <RefreshCw size={14} />
          Clear details
        </button>

      </div>

      <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

        <div>
          <label
            htmlFor="referenceId"
            className="text-sm font-medium"
          >
            Case reference ID
          </label>

          <input
            id="referenceId"
            type="text"
            maxLength={60}
            value={metadata.referenceId}
            disabled={disabled}
            placeholder="e.g. CASE-001"
            onChange={(event) =>
              onChange('referenceId', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="patientAge"
            className="text-sm font-medium"
          >
            Age (years)
          </label>

          <input
            id="patientAge"
            type="number"
            min="0"
            max="120"
            step="1"
            value={metadata.age}
            disabled={disabled}
            placeholder="Enter age"
            onChange={(event) =>
              onChange('age', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="patientSex"
            className="text-sm font-medium"
          >
            Sex
          </label>

          <select
            id="patientSex"
            value={metadata.sex}
            disabled={disabled}
            onChange={(event) =>
              onChange('sex', event.target.value)
            }
            className={fieldClass}
          >
            <option value="">Select sex</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Unknown">Unknown</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="lesionLocation"
            className="text-sm font-medium"
          >
            Lesion location
          </label>

          <select
            id="lesionLocation"
            value={metadata.localization}
            disabled={disabled}
            onChange={(event) =>
              onChange('localization', event.target.value)
            }
            className={fieldClass}
          >
            <option value="">Select location</option>

            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

      </div>

      <div className="mt-6">

        <label
          htmlFor="observations"
          className="text-sm font-medium"
        >
          Additional observations

          <span className="ml-2 text-xs font-normal text-[#64748B]">
            Optional
          </span>
        </label>

        <textarea
          id="observations"
          rows={3}
          maxLength={500}
          value={metadata.observations}
          disabled={disabled}
          placeholder="Enter relevant observations about the lesion..."
          onChange={(event) =>
            onChange('observations', event.target.value)
          }
          className={`${fieldClass} resize-y`}
        />

        <p className="mt-2 text-right text-xs text-[#64748B]">
          {metadata.observations.length}/500
        </p>

      </div>

      <div className="mt-6 border-t border-[#DCE5ED] pt-4">

        <p className="text-xs leading-6 text-[#64748B]">
          Case information is optional and is not used by the
          AI model to generate predictions. These details
          remain in this page's memory and are not sent to
          the analysis service or stored in a database.
          They are included in downloaded PDF summaries.
        </p>

        <p className="mt-1 text-xs leading-6 text-[#64748B]">
          Avoid entering personally identifying information
          and handle downloaded summaries privately.
        </p>

      </div>

    </section>
  )
}

function MetadataSummary({ metadata }) {
  if (!metadata) return null

  const entries = [
    ['Case reference', metadata.referenceId],
    [
      'Age',
      metadata.age !== ''
        ? `${metadata.age} years`
        : '',
    ],
    ['Sex', metadata.sex],
    ['Lesion location', metadata.localization],
  ]

  return (
    <div className="mt-7 rounded-md border border-[#DCE5ED] bg-[#F7F6F2] p-5">

      <p className="section-label">
        Case information
      </p>

      <dl className="mt-4 grid gap-5 sm:grid-cols-2">

        {entries.map(([label, value]) => (
          <div key={label} className="min-w-0">

            <dt className="text-xs text-[#526D82]">
              {label}
            </dt>

            <dd className="mt-1 break-words text-sm font-medium">
              {value || 'Not provided'}
            </dd>

          </div>
        ))}

      </dl>

      {metadata.observations && (
        <div className="mt-5 border-t border-[#DCE5ED] pt-4">

          <p className="text-xs text-[#526D82]">
            Additional observations
          </p>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">
            {metadata.observations}
          </p>

        </div>
      )}

      <p className="mt-5 border-t border-[#DCE5ED] pt-3 text-xs leading-6 text-[#64748B]">
        Case information provides context only and was
        not used to generate the AI prediction.
      </p>

    </div>
  )
}

function PredictionScores({ result }) {
  return (
    <div>

      <h3 className="font-serif text-xl">
        Prediction scores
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
                    ? `${percentage.toFixed(2)}%`
                    : '—'}
                </span>

              </div>

              <div
                className="h-[7px] overflow-hidden rounded-sm bg-[#E5EBF0]"
                role={result ? 'meter' : undefined}
                aria-label={
                  result
                    ? `${item.name} model score`
                    : undefined
                }
                aria-valuemin={result ? 0 : undefined}
                aria-valuemax={result ? 100 : undefined}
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
        Model scores are not medically validated
        probabilities of disease.
      </p>

    </div>
  )
}

function VisualisationFigure({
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

        <h3 className="font-serif text-xl">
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

  const [metadata, setMetadata] = useState({
    ...EMPTY_METADATA,
  })

  const [resultMetadata, setResultMetadata] = useState(null)

  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [opacity, setOpacity] = useState(40)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sampleLoading, setSampleLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [imageDownloading, setImageDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  const [backendStatus, setBackendStatus] =
    useState('checking')

  const [modelAvailable, setModelAvailable] =
    useState(false)

  const inputRef = useRef(null)
  const analysisInProgress = useRef(false)

  const busy =
    loading ||
    sampleLoading ||
    reportLoading ||
    imageDownloading

  const serviceReady =
    backendStatus === 'online' && modelAvailable

  const canAnalyse =
    Boolean(file) && !busy && serviceReady

  const lowConfidence =
    result &&
    result.confidence < LOW_CONFIDENCE_THRESHOLD

  const metadataChanged =
    resultMetadata !== null &&
    Object.keys(EMPTY_METADATA).some(
      (key) => metadata[key] !== resultMetadata[key]
    )

  function updateMetadata(field, value) {
    setMetadata((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function clearMetadata() {
    setMetadata({ ...EMPTY_METADATA })
  }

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
    if (
      !selectedFile ||
      loading ||
      reportLoading ||
      imageDownloading
    ) {
      return
    }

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
    setResultMetadata(null)
    setOpacity(40)
    setSelectedSample(sample)
    setFile(selectedFile)

    setPreview(
      URL.createObjectURL(selectedFile)
    )

    if (sample) {
      setMetadata({
        ...EMPTY_METADATA,
        ...sample.metadata,
      })
    } else if (selectedSample || file) {
      setMetadata({ ...EMPTY_METADATA })
    }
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
        'Example image loaded. Run analysis to view the results.'
      )
    } catch {
      setError(
        'Unable to load the example image. Please upload an image manually.'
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
    setResultMetadata(null)
    setMetadata({ ...EMPTY_METADATA })
    setOpacity(40)
    setDragging(false)

    clearMessages()

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  async function runAnalysis() {
    if (!canAnalyse || analysisInProgress.current) {
      return
    }

    if (
      metadata.age !== '' &&
      (
        !Number.isInteger(Number(metadata.age)) ||
        Number(metadata.age) < 0 ||
        Number(metadata.age) > 120
      )
    ) {
      setError(
        'Please enter a valid age between 0 and 120 years.'
      )
      return
    }

    analysisInProgress.current = true

    const caseDetails = { ...metadata }

    setLoading(true)
    clearMessages()
    setResult(null)
    setResultMetadata(null)

    try {
      const data = await predictImage(file)

      setResult(data)
      setResultMetadata(caseDetails)
      setBackendStatus('online')
      setModelAvailable(true)

      setStatus('Analysis completed successfully.')
    } catch (requestError) {
      const isTimeout =
        requestError.code === 'ECONNABORTED' ||
        requestError.code === 'ETIMEDOUT'

      if (isTimeout) {
        setError(
          'The analysis is taking longer than expected. Please wait before trying again.'
        )
      } else {
        setError(getApiError(requestError))
      }

      if (requestError.response?.status === 503) {
        setBackendStatus('online')
        setModelAvailable(false)
      } else if (!requestError.response) {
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

  async function downloadPdfSummary() {
    if (!result || busy || metadataChanged) return

    setReportLoading(true)
    setDownloadError('')

    try {
      await generateReport({
        result,
        metadata: resultMetadata,
        opacity,
      })
    } catch {
      setDownloadError(
        'Unable to generate the PDF summary. Please try again.'
      )
    } finally {
      setReportLoading(false)
    }
  }

  async function downloadOverlay() {
    if (!result || busy) return

    setImageDownloading(true)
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

      link.href = canvas.toDataURL('image/png')

      link.download =
        `DermaXAI_${result.predicted_class}_GradCAM.png`

      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      setDownloadError(
        'Unable to download the Grad-CAM overlay. Please try again.'
      )
    } finally {
      setImageDownloading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#142D4E]">

      {/* PAGE INTRODUCTION */}

      <section className="border-b border-[#DCE5ED]">

        <div className="page-container py-14 lg:py-16">

          <p className="section-label">
            Dermoscopic image analysis
          </p>

          <h1 className="mt-5 font-serif text-[42px] leading-tight sm:text-[52px]">
            Skin lesion analysis
          </h1>

          <p className="mt-5 max-w-2xl text-[16px] leading-8 text-[#526D82]">
            Upload a dermoscopic image to explore AI-generated
            lesion classifications and visual explanations.
            Optional case information can be included
            alongside your analysis.
          </p>

        </div>

      </section>

      <div className="page-container pb-20">

        {/* ANALYSIS AVAILABILITY */}

        <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[#DCE5ED] py-5">

          <div
            className="flex items-center gap-3 text-sm"
            role="status"
          >

            <span
              className={`h-2 w-2 rounded-full ${
                serviceReady
                  ? 'bg-[#527B66]'
                  : backendStatus === 'checking'
                    ? 'bg-[#94A3B8]'
                    : 'bg-[#B45353]'
              }`}
            />

            <span className="font-medium text-[#526D82]">
              {serviceReady
                ? 'Ready for analysis'
                : backendStatus === 'checking'
                  ? 'Checking availability...'
                  : 'Analysis currently unavailable'}
            </span>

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

            Refresh

          </button>

        </div>

        {backendStatus !== 'checking' && !serviceReady && (
          <div className="mt-5">

            <Message type="warning">
              The analysis service is temporarily unavailable.
              Please refresh and try again.
            </Message>

          </div>
        )}

        {/* CASE INFORMATION */}

        <MetadataForm
          metadata={metadata}
          onChange={updateMetadata}
          onClear={clearMetadata}
          disabled={busy}
        />

        {/* IMAGE UPLOAD AND RESULTS */}

        <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-2">

          {/* IMAGE UPLOAD */}

          <section className="research-panel flex min-w-0 flex-col">

            <SectionHeading
              label="02 / Image upload"
              title="Upload dermoscopic image"
              description="Select a dermoscopic image from your device or try the example provided below."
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
                          Analysing image
                        </p>

                        <p className="mt-2 text-xs text-white/75">
                          Generating classification and visual explanation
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
                          ? ' · Example image'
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

                Replace image

              </button>
            )}

            {/* EXAMPLE IMAGE */}

            <div className="mt-7 border-t border-[#DCE5ED] pt-6">

              <p className="section-label">
                Try an example
              </p>

              <div className="mt-4 flex items-start gap-4">

                <img
                  src={DEMO_SAMPLE.image}
                  alt="Example dermoscopic image"
                  className="h-[78px] w-[78px] shrink-0 rounded-md border border-[#DCE5ED] object-cover"
                />

                <div className="min-w-0 flex-1">

                  <h3 className="font-serif text-xl">
                    Example image
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#526D82]">
                    Explore the analysis features using
                    a sample dermoscopic image with
                    pre-filled case information.
                  </p>

                </div>

              </div>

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
                    Loading example...
                  </>
                ) : selectedSample ? (
                  <>
                    <CheckCircle2 size={16} />
                    Example selected
                  </>
                ) : (
                  <>
                    <ImageIcon size={16} />
                    Load example image
                  </>
                )}

              </button>

            </div>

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

          {/* ANALYSIS RESULTS */}

          <section
            className="research-panel min-w-0"
            aria-busy={loading}
          >

            <SectionHeading
              label="03 / Results"
              title="Analysis results"
              description="AI-generated classification and prediction scores across four supported lesion categories."
            />

            <div className="mt-7 border-y border-[#DCE5ED] bg-[#F7F6F2] px-5 py-6">

              {result ? (
                <div className="flex flex-wrap items-start justify-between gap-5">

                  <div className="min-w-0 flex-1">

                    <p className="section-label">
                      Predicted lesion category
                    </p>

                    <h3 className="mt-3 break-words font-serif text-[27px] leading-tight">
                      {result.predicted_name}
                    </h3>

                    <p className="mt-3 text-xs text-[#526D82]">
                      {result.predicted_class?.toUpperCase()}
                    </p>

                  </div>

                  <div>

                    <p className="font-serif text-[36px] font-semibold leading-none">
                      {(result.confidence * 100).toFixed(2)}%
                    </p>

                    <p className="mt-3 text-xs text-[#526D82]">
                      Model confidence score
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
                      ? 'Analysing image'
                      : 'Awaiting analysis'}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#64748B]">
                    {loading
                      ? 'Analysis results are being generated.'
                      : 'Select an image and run analysis to view the results.'}
                  </p>

                </div>
              )}

            </div>

            {/* LOW CONFIDENCE WARNING */}

            {lowConfidence && (
              <div className="mt-5">

                <Message type="warning">

                  <p className="font-medium">
                    Low-confidence prediction
                  </p>

                  <p className="mt-2 text-xs leading-6">
                    The highest model score is below 60%.
                    This threshold is not a medically
                    validated measure of reliability.
                  </p>

                </Message>

              </div>
            )}

            {/* PREDICTION SCORES */}

            <div className="mt-7">
              <PredictionScores result={result} />
            </div>

            {/* CASE INFORMATION SUMMARY */}

            {result && (
              <MetadataSummary metadata={resultMetadata} />
            )}

            {result && metadataChanged && (
              <div className="mt-5">

                <Message type="information">
                  Case information has changed. Run analysis
                  again to include the updated details
                  in your PDF summary.
                </Message>

              </div>
            )}

          </section>

        </div>

        {/* VISUAL EXPLANATION */}

        <section className="mt-16 lg:mt-20">

          <div className="flex flex-wrap items-end justify-between gap-6">

            <div>

              <p className="section-label">
                04 / Visual explanation
              </p>

              <h2 className="mt-4 font-serif text-[36px] lg:text-[42px]">
                Visual explanation
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#526D82]">
                Explore the image regions that contributed
                positively to the predicted lesion category
                using Grad-CAM.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-3">

              <button
                type="button"
                onClick={downloadPdfSummary}
                disabled={!result || busy || metadataChanged}
                className={primaryButton}
              >

                {reportLoading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileDown size={17} />

                    Download PDF summary
                  </>
                )}

              </button>

              <button
                type="button"
                onClick={downloadOverlay}
                disabled={!result || busy}
                className={secondaryButton}
              >

                {imageDownloading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                    Preparing overlay...
                  </>
                ) : (
                  <>
                    <Download size={17} />

                    Download overlay
                  </>
                )}

              </button>

            </div>

          </div>

          {downloadError && (
            <div className="mt-5">
              <Message>{downloadError}</Message>
            </div>
          )}

          <div className="research-panel mt-8">

            <div className="grid gap-8 md:grid-cols-3">

              {/* ORIGINAL IMAGE */}

              <VisualisationFigure
                title="Original image"
                description="Dermoscopic image used for analysis."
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
                title="Grad-CAM heatmap"
                description="Relative activation of image regions contributing to the predicted category."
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

              {/* GRAD-CAM OVERLAY */}

              <VisualisationFigure
                title="Grad-CAM overlay"
                description="Original dermoscopic image combined with an adjustable Grad-CAM heatmap."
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

              {/* HEATMAP VISIBILITY */}

              <div>

                <div className="flex items-center justify-between gap-4">

                  <label
                    htmlFor="opacity"
                    className="text-sm font-medium"
                  >
                    Heatmap visibility
                  </label>

                  <div className="flex items-center gap-4">

                    <button
                      type="button"
                      onClick={() => setOpacity(40)}
                      disabled={!result || busy}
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
                  disabled={!result || busy}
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
                  The downloaded overlay and PDF summary
                  use your selected heatmap visibility.
                </p>

              </div>

              {/* HEATMAP COLOUR SCALE */}

              <div className="lg:border-l lg:border-[#DCE5ED] lg:pl-10">

                <p className="text-sm font-medium">
                  Model activation intensity
                </p>

                <div
                  className="mt-5 h-3 rounded-sm"
                  style={{
                    background:
                      'linear-gradient(to right, #000080 0%, #0000ff 12.5%, #00ffff 37.5%, #ffff00 62.5%, #ff0000 87.5%, #800000 100%)',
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
                  Warmer colours indicate higher relative
                  activation, while cooler colours indicate
                  lower relative activation. These colours
                  do not represent disease severity or
                  malignancy probability.
                </p>

              </div>

            </div>

            <div className="mt-7 border-t border-[#DCE5ED] pt-5">

              <p className="text-xs leading-6 text-[#64748B]">
                Highlighted regions may include surrounding
                skin or image artefacts. Grad-CAM does not
                establish confirmed lesion boundaries or
                whether a prediction is correct.
              </p>

            </div>

          </div>

        </section>

        {/* LIMITATIONS AND DISCLAIMER */}

        <section className="mt-12 border-l-2 border-[#526D82] bg-[#EAF0F5] px-6 py-6 lg:px-8">

          <p className="section-label">
            Limitations and disclaimer
          </p>

          <p className="mt-3 max-w-4xl text-sm leading-7 text-[#526D82]">
            DermaXAI provides experimental AI-generated
            image classifications and visual explanations
            across four supported skin lesion categories.
            The model cannot identify every possible skin
            condition.
          </p>

          <p className="mt-3 max-w-4xl text-sm leading-7 text-[#526D82]">
            Results are not clinically validated and must
            not be used for diagnosis, treatment decisions
            or as a substitute for professional medical
            evaluation.
          </p>

        </section>

        {/* START NEW ANALYSIS */}

        {result && (
          <div className="mt-8 flex justify-end">

            <button
              type="button"
              onClick={() => {
                removeImage()

                window.scrollTo({
                  top: 0,
                  behavior: 'smooth',
                })
              }}
              disabled={busy}
              className={secondaryButton}
            >

              <RefreshCw size={16} />

              Start new analysis

            </button>

          </div>
        )}

      </div>

    </div>
  )
}
