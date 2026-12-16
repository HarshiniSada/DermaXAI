import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  RefreshCw,
  Download,
  Loader2,
  X,
  Maximize2,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

import {
  getGallery,
  getImageUrl,
  getApiError
} from '../services/api'

import galleryMetadata from '../assets/gallery_metadata.json'

const INITIAL_VISIBLE_COUNT = 6

const configuration = [
  ['Architecture', 'ResNet-50'],
  ['Target layer', 'conv5_block3_out'],
  ['Feature maps', '7 × 7 × 2048'],
  ['Visualisation size', '224 × 224'],
  ['Explanation type', 'Class-specific']
]

const steps = [
  {
    title: 'Image preparation',
    description:
      'The input image is resized to 224 × 224 pixels and preprocessed for ResNet-50.'
  },
  {
    title: 'Feature extraction',
    description:
      'The trained network extracts visual features from the dermoscopic image.'
  },
  {
    title: 'Gradient computation',
    description:
      'Gradients of the predicted class score are computed with respect to the final residual block activations.'
  },
  {
    title: 'Activation mapping',
    description:
      'Spatially averaged gradients weight the feature maps. ReLU retains positive contributions.'
  },
  {
    title: 'Visual explanation',
    description:
      'The normalised heatmap is resized and overlaid on the original image.'
  }
]

const limitations = [
  {
    title: 'Spatial resolution',
    description:
      'The original 7 × 7 activation map is resized for display. Grad-CAM provides a coarse explanation, not precise lesion segmentation.'
  },
  {
    title: 'Background contributions',
    description:
      'Hair, surrounding skin, image artefacts and acquisition conditions may influence the prediction.'
  },
  {
    title: 'Prediction reliability',
    description:
      'A concentrated activation map does not establish that a prediction is correct or clinically meaningful.'
  },
  {
    title: 'Clinical interpretation',
    description:
      'Activation intensity does not represent malignancy, disease severity or diagnostic certainty.'
  }
]

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md bg-[#142D4E] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#29496D] disabled:opacity-50'

const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md border border-[#A9BBCB] bg-white px-5 py-3 text-sm font-medium transition-colors hover:bg-[#EAF0F5] disabled:opacity-50'

function getSampleId(image) {
  return (
    image.metadata?.image_id ||
    image.filename.replace('_gradcam.png', '')
  )
}

function formatConfidence(confidence) {
  return `${(confidence * 100).toFixed(2)}%`
}

function SectionHeading({
  label,
  title,
  description
}) {
  return (
    <div>
      <p className="section-label">
        {label}
      </p>

      <h2 className="mt-4 text-[32px] leading-tight lg:text-[40px]">
        {title}
      </h2>

      {description && (
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#526D82]">
          {description}
        </p>
      )}
    </div>
  )
}

function PredictionStatus({ metadata }) {
  const verified =
    typeof metadata?.correct === 'boolean'

  const colour = !verified
    ? 'text-[#64748B]'
    : metadata.correct
      ? 'text-[#527B66]'
      : 'text-[#B45353]'

  const label = !verified
    ? 'Unverified metadata'
    : metadata.correct
      ? 'Correct prediction'
      : 'Incorrect prediction'

  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-medium ${colour}`}
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-current" />

      {label}
    </span>
  )
}

function GalleryCard({
  image,
  onExpand,
  onDownload
}) {
  const metadata = image.metadata
  const sampleId = getSampleId(image)

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#DCE5ED] bg-white">

      {/* Sample header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5ED] px-5 py-4">

        <div>
          <p className="section-label">
            {metadata
              ? 'Held-out test sample'
              : 'Experimental visualisation'}
          </p>

          <h3 className="mt-2 text-xl">
            {sampleId}
          </h3>
        </div>

        <PredictionStatus metadata={metadata} />

      </div>

      {/* Grad-CAM figure */}

      <button
        type="button"
        onClick={() => onExpand(image)}
        aria-label={`Expand ${sampleId}`}
        className="group relative block w-full border-b border-[#DCE5ED] bg-[#F0F2F4] p-3"
      >

        <img
          src={getImageUrl(image.url)}
          alt={`Original image, Grad-CAM heatmap and activation overlay for ${sampleId}`}
          loading="lazy"
          className="w-full object-contain"
        />

        <span className="absolute right-4 top-4 rounded-md border border-[#DCE5ED] bg-white p-2 text-[#142D4E] group-hover:bg-[#EAF0F5]">
          <Maximize2 size={15} />
        </span>

      </button>

      {/* Classification metadata */}

      <div className="flex flex-1 flex-col p-5">

        {metadata ? (
          <>
            <dl className="space-y-3 text-sm">

              <div className="grid grid-cols-[100px_1fr] gap-3">
                <dt className="text-[#526D82]">
                  Ground truth
                </dt>

                <dd className="text-right font-medium">
                  {metadata.actual_name}
                </dd>
              </div>

              <div className="grid grid-cols-[100px_1fr] gap-3">
                <dt className="text-[#526D82]">
                  Predicted class
                </dt>

                <dd className="text-right font-medium">
                  {metadata.predicted_name}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#DCE5ED] pt-3">
                <dt className="text-[#526D82]">
                  Model confidence
                </dt>

                <dd className="font-serif text-[25px] font-semibold tabular-nums">
                  {formatConfidence(metadata.confidence)}
                </dd>
              </div>

            </dl>

            <div className="mt-3 h-[5px] overflow-hidden rounded-sm bg-[#E5EBF0]">

              <div
                className="h-full bg-[#3B6287]"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      metadata.confidence * 100
                    )
                  )}%`
                }}
              />

            </div>

            {metadata.confidence < 0.60 && (
              <p className="mt-3 text-xs leading-5 text-[#80612F]">
                Below the experimental 60% confidence
                display threshold.
              </p>
            )}

          </>
        ) : (
          <p className="text-sm leading-7 text-[#64748B]">
            Classification metadata is unavailable.
            No correctness assessment has been assigned.
          </p>
        )}

        {/* Figure actions */}

        <div className="mt-auto pt-5">

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5ED] pt-4">

            <button
              type="button"
              onClick={() => onExpand(image)}
              className="inline-flex items-center gap-2 text-xs font-medium hover:underline"
            >
              <Maximize2 size={14} />
              Expand figure
            </button>

            <button
              type="button"
              onClick={() => onDownload(image)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#526D82] hover:text-[#142D4E]"
            >
              <Download size={15} />
              Download
            </button>

          </div>

        </div>

      </div>

    </article>
  )
}

function CaseStudy({
  image,
  title,
  description,
  onExpand
}) {
  if (!image?.metadata) return null

  const metadata = image.metadata

  return (
    <article className="overflow-hidden rounded-lg border border-[#DCE5ED] bg-white">

      <div className="p-5">

        <PredictionStatus metadata={metadata} />

        <h3 className="mt-3 text-2xl">
          {title}
        </h3>

        <p className="mt-2 text-xs text-[#64748B]">
          {getSampleId(image)}
        </p>

      </div>

      <button
        type="button"
        onClick={() => onExpand(image)}
        className="block w-full border-y border-[#DCE5ED] bg-[#F0F2F4] p-3"
        aria-label={`Expand case study ${getSampleId(image)}`}
      >

        <img
          src={getImageUrl(image.url)}
          alt={`Grad-CAM case study for ${getSampleId(image)}`}
          loading="lazy"
          className="w-full object-contain"
        />

      </button>

      <div className="p-5">

        <dl className="space-y-3 text-sm">

          <div className="grid grid-cols-[100px_1fr] gap-3">
            <dt className="text-[#526D82]">
              Ground truth
            </dt>

            <dd className="text-right font-medium">
              {metadata.actual_name}
            </dd>
          </div>

          <div className="grid grid-cols-[100px_1fr] gap-3">
            <dt className="text-[#526D82]">
              Prediction
            </dt>

            <dd className="text-right font-medium">
              {metadata.predicted_name}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#526D82]">
              Confidence
            </dt>

            <dd className="font-serif text-2xl font-semibold">
              {formatConfidence(metadata.confidence)}
            </dd>
          </div>

        </dl>

        <div className="mt-5 border-t border-[#DCE5ED] pt-4">

          <p className="section-label">
            Research interpretation
          </p>

          <p className="mt-3 text-sm leading-7 text-[#526D82]">
            {description}
          </p>

        </div>

        <button
          type="button"
          onClick={() => onExpand(image)}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          Examine visualisation
          <ArrowRight size={15} />
        </button>

      </div>

    </article>
  )
}

export default function Explainability() {

  const [gallery, setGallery] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadError, setDownloadError] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [filter, setFilter] = useState('all')
  const [showAll, setShowAll] = useState(false)

  // ==========================================
  // MANUAL GALLERY REFRESH
  // ==========================================

  async function loadGallery() {

    setLoading(true)
    setError('')
    setDownloadError('')

    try {

      const data = await getGallery()

      const images = (data.images || []).map(
        (image) => ({
          ...image,
          metadata:
            galleryMetadata[image.filename] || null
        })
      )

      setGallery(images)

    } catch (requestError) {

      setError(getApiError(requestError))

    } finally {

      setLoading(false)

    }

  }

  // ==========================================
  // INITIAL GALLERY LOAD
  // ESLINT-CORRECTED ASYNCHRONOUS EFFECT
  // ==========================================

  useEffect(() => {

    let active = true

    async function loadInitialGallery() {

      try {

        const data = await getGallery()

        if (!active) return

        const images = (data.images || []).map(
          (image) => ({
            ...image,
            metadata:
              galleryMetadata[image.filename] || null
          })
        )

        setGallery(images)

      } catch (requestError) {

        if (active) {
          setError(getApiError(requestError))
        }

      } finally {

        if (active) {
          setLoading(false)
        }

      }

    }

    loadInitialGallery()

    return () => {
      active = false
    }

  }, [])

  // ==========================================
  // EXPANDED IMAGE VIEWER
  // ==========================================

  useEffect(() => {

    if (!selectedImage) return

    const previousOverflow =
      document.body.style.overflow

    const previousFocus =
      document.activeElement

    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {

      if (event.key === 'Escape') {
        setSelectedImage(null)
      }

      if (event.key === 'Tab') {

        const dialog = document.getElementById(
          'gradcam-image-viewer'
        )

        const focusable = dialog?.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex="0"]'
        )

        if (!focusable?.length) return

        const first = focusable[0]

        const last =
          focusable[focusable.length - 1]

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {

          event.preventDefault()
          last.focus()

        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {

          event.preventDefault()
          first.focus()

        }

      }

    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    document
      .getElementById('close-gradcam-viewer')
      ?.focus()

    return () => {

      document.body.style.overflow =
        previousOverflow

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )

      previousFocus?.focus()

    }

  }, [selectedImage])

  function expandImage(image) {

    setDownloadError('')
    setSelectedImage(image)

  }

  // ==========================================
  // DOWNLOAD SCIENTIFIC FIGURE
  // ==========================================

  async function downloadImage(image) {

    setDownloadError('')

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

      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 1000)

    } catch {

      setDownloadError(
        'Unable to download the visualisation. Please try again.'
      )

    }

  }

  // ==========================================
  // GALLERY STATISTICS AND FILTERS
  // ==========================================

  const verifiedCount = gallery.filter(
    (image) => image.metadata !== null
  ).length

  const correctCount = gallery.filter(
    (image) => image.metadata?.correct === true
  ).length

  const incorrectCount = gallery.filter(
    (image) => image.metadata?.correct === false
  ).length

  const filteredGallery = gallery.filter(
    (image) => {

      if (filter === 'correct') {
        return image.metadata?.correct === true
      }

      if (filter === 'incorrect') {
        return image.metadata?.correct === false
      }

      return true

    }
  )

  const visibleGallery = showAll
    ? filteredGallery
    : filteredGallery.slice(
        0,
        INITIAL_VISIBLE_COUNT
      )

  const filters = [
    {
      value: 'all',
      label: 'All samples',
      count: gallery.length
    },
    {
      value: 'correct',
      label: 'Correct predictions',
      count: correctCount
    },
    {
      value: 'incorrect',
      label: 'Incorrect predictions',
      count: incorrectCount
    }
  ]

  function changeFilter(value) {

    setFilter(value)
    setShowAll(false)

  }

  function scrollToGallery(value) {

    changeFilter(value)

    document
      .getElementById('gallery')
      ?.scrollIntoView({
        behavior: 'smooth'
      })

  }

  // ==========================================
  // SELECT VERIFIED COMPARATIVE CASES
  // ==========================================

  const correctCase =
    gallery.find(
      (image) =>
        getSampleId(image) === 'ISIC_0024709' &&
        image.metadata?.correct === true
    ) ||
    gallery.find(
      (image) => image.metadata?.correct === true
    )

  const incorrectCase =
    gallery.find(
      (image) =>
        getSampleId(image) === 'ISIC_0025975' &&
        image.metadata?.correct === false
    ) ||
    gallery.find(
      (image) => image.metadata?.correct === false
    )

  return (

    <div className="min-h-screen bg-[#F7F6F2]">

      {/* ====================================== */}
      {/* PAGE INTRODUCTION */}
      {/* ====================================== */}

      <section className="border-b border-[#DCE5ED]">

        <div className="page-container py-14 lg:py-16">

          <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-20">

            <div>

              <p className="section-label">
                Explainable artificial intelligence
              </p>

              <h1 className="mt-5 text-[42px] leading-[1.12] sm:text-[52px]">
                Interpreting model predictions
              </h1>

              <p className="mt-5 max-w-xl text-[16px] leading-8 text-[#526D82]">
                Investigating the spatial contributions
                associated with skin lesion classification
                through Gradient-weighted Class Activation
                Mapping.
              </p>

              <a
                href="#gallery"
                className="mt-7 inline-flex items-center gap-3 border-b border-[#142D4E] pb-1 text-sm font-medium"
              >
                Explore experimental visualisations
                <ArrowRight size={16} />
              </a>

            </div>

            <div className="border-l border-[#DCE5ED] pl-6 lg:pl-8">

              <p className="section-label">
                Technical configuration
              </p>

              <dl className="mt-5 space-y-3">

                {configuration.map(
                  ([label, value]) => (

                    <div
                      key={label}
                      className="flex flex-wrap justify-between gap-3 text-sm"
                    >

                      <dt className="text-[#526D82]">
                        {label}
                      </dt>

                      <dd className="font-medium text-[#142D4E]">
                        {value}
                      </dd>

                    </div>

                  )
                )}

              </dl>

            </div>

          </div>

        </div>

      </section>

      <div className="page-container pb-16">

        {/* ====================================== */}
        {/* RESEARCH FINDINGS */}
        {/* ====================================== */}

        <section className="border-b border-[#DCE5ED] py-9">

          <div className="grid grid-cols-2 gap-y-7 lg:grid-cols-4">

            {[
              ['Gallery visualisations', gallery.length],
              ['Verified test samples', verifiedCount],
              ['Correct predictions', correctCount],
              ['Incorrect predictions', incorrectCount]
            ].map(([label, value], index) => (

              <div
                key={label}
                className={`px-4 lg:px-8 ${
                  index === 0
                    ? 'pl-0 lg:pl-0'
                    : index % 2 === 1
                      ? 'border-l border-[#DCE5ED]'
                      : 'lg:border-l lg:border-[#DCE5ED]'
                }`}
              >

                <p className="font-serif text-[38px] font-semibold leading-none tabular-nums">
                  {loading || error ? '—' : value}
                </p>

                <p className="mt-3 text-xs leading-5 text-[#526D82] sm:text-sm">
                  {label}
                </p>

              </div>

            ))}

          </div>

          <p className="mt-7 max-w-4xl text-xs leading-6 text-[#64748B]">
            These selected test samples support qualitative
            examination of model behaviour. Their correctness
            distribution is not a representative estimate
            of overall test accuracy.
          </p>

        </section>

        {/* ====================================== */}
        {/* INTERACTIVE GRAD-CAM GALLERY */}
        {/* ====================================== */}

        <section
          id="gallery"
          className="scroll-mt-28 pt-12 lg:pt-16"
        >

          <div className="flex flex-wrap items-end justify-between gap-6">

            <SectionHeading
              label="01 / Experimental results"
              title="Grad-CAM gallery"
              description="Explore original dermoscopic images, class-specific activation maps and overlays alongside verified classification metadata."
            />

            <button
              type="button"
              onClick={loadGallery}
              disabled={loading}
              className={secondaryButton}
            >

              <RefreshCw
                size={16}
                className={
                  loading ? 'animate-spin' : ''
                }
              />

              Refresh gallery

            </button>

          </div>

          {/* Filters */}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#DCE5ED] py-4">

            <div
              className="flex flex-wrap gap-2"
              aria-label="Filter gallery"
            >

              {filters.map((item) => (

                <button
                  type="button"
                  key={item.value}
                  onClick={() =>
                    changeFilter(item.value)
                  }
                  aria-pressed={
                    filter === item.value
                  }
                  className={`rounded-md border px-4 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                    filter === item.value
                      ? 'border-[#142D4E] bg-[#142D4E] text-white'
                      : 'border-[#DCE5ED] bg-white text-[#526D82] hover:border-[#A9BBCB]'
                  }`}
                >

                  {item.label}

                  <span className="ml-2 opacity-70">
                    {loading || error
                      ? '—'
                      : item.count}
                  </span>

                </button>

              ))}

            </div>

            {!loading && !error && (

              <p
                className="text-xs text-[#64748B]"
                aria-live="polite"
              >
                Showing {visibleGallery.length} of{' '}
                {filteredGallery.length} matching samples
              </p>

            )}

          </div>

          {/* Error messages */}

          {error && (

            <div
              role="alert"
              className="mt-6 border-l-2 border-[#B45353] bg-[#FAF0EE] p-5 text-sm leading-7 text-[#854343]"
            >

              <p>{error}</p>

              <button
                type="button"
                onClick={loadGallery}
                className="mt-3 font-medium underline underline-offset-4"
              >
                Try again
              </button>

            </div>

          )}

          {downloadError && (

            <p
              role="alert"
              className="mt-4 text-sm text-[#854343]"
            >
              {downloadError}
            </p>

          )}

          {/* Loading state */}

          {loading ? (

            <div className="flex min-h-[260px] flex-col items-center justify-center">

              <Loader2
                size={30}
                className="animate-spin text-[#526D82]"
              />

              <p className="mt-4 text-sm text-[#526D82]">
                Loading experimental visualisations...
              </p>

            </div>

          ) : error ? null : visibleGallery.length > 0 ? (

            <>

              <div className="mt-7 grid items-stretch gap-6 lg:grid-cols-2">

                {visibleGallery.map((image) => (

                  <GalleryCard
                    key={image.filename}
                    image={image}
                    onExpand={expandImage}
                    onDownload={downloadImage}
                  />

                ))}

              </div>

              {/* Expand or collapse gallery */}

              {filteredGallery.length >
                INITIAL_VISIBLE_COUNT && (

                <div className="mt-8 flex flex-col items-center gap-3">

                  <button
                    type="button"
                    aria-expanded={showAll}
                    onClick={() => {

                      if (showAll) {

                        setShowAll(false)

                        document
                          .getElementById('gallery')
                          ?.scrollIntoView({
                            behavior: 'smooth'
                          })

                      } else {

                        setShowAll(true)

                      }

                    }}
                    className={secondaryButton}
                  >

                    {showAll ? (

                      <>
                        Show fewer samples
                        <ChevronUp size={17} />
                      </>

                    ) : (

                      <>
                        Show all {filteredGallery.length} samples
                        <ChevronDown size={17} />
                      </>

                    )}

                  </button>

                  <p className="text-xs text-[#64748B]">
                    {visibleGallery.length} of{' '}
                    {filteredGallery.length}{' '}
                    visualisations displayed
                  </p>

                </div>

              )}

            </>

          ) : (

            <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-[#A9BBCB] p-8 text-center">

              <h3 className="text-2xl">
                No matching visualisations
              </h3>

              <p className="mt-3 max-w-md text-sm leading-7 text-[#526D82]">

                {gallery.length === 0
                  ? 'Generated Grad-CAM figures will appear here when they are available from the backend.'
                  : 'Select another filter to explore the available samples.'}

              </p>

              {gallery.length > 0 && (

                <button
                  type="button"
                  onClick={() => changeFilter('all')}
                  className="mt-5 text-sm font-medium underline underline-offset-4"
                >
                  View all samples
                </button>

              )}

            </div>

          )}

          <p className="mt-6 text-xs leading-6 text-[#64748B]">
            Confidence scores are uncalibrated model outputs.
            The 60% display threshold is experimental and
            has not been clinically validated.
          </p>

        </section>

        {/* ====================================== */}
        {/* COMPARATIVE CASE STUDIES */}
        {/* ====================================== */}

        <section className="mt-14 border-t border-[#DCE5ED] pt-10 lg:mt-16">

          <SectionHeading
            label="02 / Comparative interpretation"
            title="Beyond prediction accuracy"
            description="Comparing correct and incorrect classifications demonstrates why visual explanations must be interpreted independently of prediction correctness."
          />

          {!loading && !error && (
            correctCase || incorrectCase
          ) ? (

            <div className="mt-7 grid gap-6 lg:grid-cols-2">

              {correctCase && (

                <CaseStudy
                  image={correctCase}
                  title="Agreement with ground truth"
                  description="The predicted class agrees with the recorded dataset label. However, classification correctness alone does not establish that the model relied on clinically meaningful features. The spatial explanation must be examined separately."
                  onExpand={expandImage}
                />

              )}

              {incorrectCase && (

                <CaseStudy
                  image={incorrectCase}
                  title="Misclassification analysis"
                  description="The predicted class differs from the recorded dataset label. This illustrates that a Grad-CAM explanation can describe the model's decision even when that decision is incorrect. Visual plausibility is not proof of classification reliability."
                  onExpand={expandImage}
                />

              )}

            </div>

          ) : (

            <p className="mt-6 text-sm leading-7 text-[#526D82]">
              Comparative case studies will be available
              when verified gallery samples are loaded.
            </p>

          )}

          <div className="mt-6 flex flex-wrap gap-4">

            <button
              type="button"
              onClick={() =>
                scrollToGallery('correct')
              }
              className={secondaryButton}
            >
              Explore correct predictions
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToGallery('incorrect')
              }
              className={secondaryButton}
            >
              Explore incorrect predictions
              <ArrowRight size={15} />
            </button>

          </div>

        </section>

        {/* ====================================== */}
        {/* GRAD-CAM METHODOLOGY */}
        {/* ====================================== */}

        <section className="mt-14 border-t border-[#DCE5ED] pt-10 lg:mt-16">

          <SectionHeading
            label="03 / Explainability methodology"
            title="How Grad-CAM works"
            description="Grad-CAM derives a class-specific visual explanation directly from the trained classification network without requiring a separate explanation model."
          />

          <div className="mt-7 rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-6 lg:p-8">

            <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-5 xl:gap-0">

              {steps.map((step, index) => (

                <article
                  key={step.title}
                  className={`${
                    index > 0
                      ? 'xl:border-l xl:border-[#C6D3DF] xl:pl-5'
                      : ''
                  } xl:pr-5`}
                >

                  <div className="flex items-center justify-between">

                    <span className="font-serif text-[30px] text-[#526D82]">
                      0{index + 1}
                    </span>

                    {index < steps.length - 1 && (

                      <ArrowRight
                        size={17}
                        className="hidden text-[#526D82] xl:block"
                      />

                    )}

                  </div>

                  <h3 className="mt-3 text-xl">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#526D82]">
                    {step.description}
                  </p>

                </article>

              ))}

            </div>

          </div>

          {/* Mathematical formulation */}

          <div className="mt-10">

            <p className="section-label">
              Mathematical formulation
            </p>

            <h3 className="mt-3 text-[28px]">
              Gradient-weighted activation mapping
            </h3>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">

              <article className="research-panel">

                <p className="section-label">
                  Equation 01
                </p>

                <h4 className="mt-3 font-serif text-2xl">
                  Gradient importance weights
                </h4>

                <div className="my-6 overflow-x-auto border-y border-[#DCE5ED] bg-[#F7F6F2] px-4 py-6 text-center font-serif text-[22px]">

                  <span className="whitespace-nowrap">

                    α<sub>k</sub><sup>c</sup>

                    {' = (1 / Z) Σᵢ Σⱼ '}

                    ∂y<sup>c</sup>

                    {' / ∂A'}

                    <sub>ij</sub><sup>k</sup>

                  </span>

                </div>

                <p className="text-sm leading-7 text-[#526D82]">

                  Gradients of class score y<sup>c</sup>{' '}
                  are averaged across Z spatial positions
                  to calculate the importance weight
                  of each feature map k.

                </p>

              </article>

              <article className="research-panel">

                <p className="section-label">
                  Equation 02
                </p>

                <h4 className="mt-3 font-serif text-2xl">
                  Class activation heatmap
                </h4>

                <div className="my-6 overflow-x-auto border-y border-[#DCE5ED] bg-[#F7F6F2] px-4 py-6 text-center font-serif text-[22px]">

                  <span className="whitespace-nowrap">

                    L<sup>c</sup>

                    {' = ReLU(Σₖ α'}

                    <sub>k</sub><sup>c</sup>

                    {' A'}

                    <sup>k</sup>

                    {')'}

                  </span>

                </div>

                <p className="text-sm leading-7 text-[#526D82]">
                  Weighted feature maps are combined.
                  ReLU retains positive contributions
                  associated with the selected class score.
                </p>

              </article>

            </div>

            <p className="mt-5 text-xs leading-6 text-[#64748B]">

              In the current implementation, gradients
              are computed using the predicted softmax
              class score. The target layer is
              conv5_block3_out, with spatial dimensions
              of 7 × 7 and 2048 feature channels.
              The resulting heatmap is normalised
              before colour mapping.

            </p>

            <a
              href="https://doi.org/10.1109/ICCV.2017.74"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
            >

              Original Grad-CAM paper — Selvaraju et al., 2017

              <ArrowRight size={15} />

            </a>

          </div>

        </section>

        {/* ====================================== */}
        {/* SCIENTIFIC INTERPRETATION */}
        {/* ====================================== */}

        <section className="mt-14 border-t border-[#DCE5ED] pt-10 lg:mt-16">

          <SectionHeading
            label="04 / Scientific interpretation"
            title="Reading the activation map"
            description="The colour scale represents relative positive activation intensity associated with the predicted class."
          />

          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-14">

            {/* Colour scale */}

            <div className="research-panel">

              <h3 className="text-2xl">
                Relative activation intensity
              </h3>

              <div
                className="mt-7 h-4 rounded-sm"
                style={{
                  background:
                    'linear-gradient(to right, #000080, #0000ff, #00ffff, #ffff00, #ff0000, #800000)'
                }}
                role="img"
                aria-label="Colour scale from lower blue activation to higher red activation"
              />

              <div className="mt-3 flex justify-between gap-2 text-xs text-[#64748B]">

                <span>Lower</span>

                <span>Moderate</span>

                <span>Higher</span>

              </div>

              <div className="mt-7 space-y-4">

                <div className="flex items-start gap-3">

                  <span className="mt-1 h-3 w-3 shrink-0 rounded-sm bg-[#0000FF]" />

                  <div>

                    <p className="text-sm font-medium">
                      Blue regions
                    </p>

                    <p className="mt-1 text-xs leading-6 text-[#526D82]">
                      Relatively lower positive activation.
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <span className="mt-1 h-3 w-3 shrink-0 rounded-sm bg-[#D5D900]" />

                  <div>

                    <p className="text-sm font-medium">
                      Green and yellow regions
                    </p>

                    <p className="mt-1 text-xs leading-6 text-[#526D82]">
                      Intermediate relative activation.
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <span className="mt-1 h-3 w-3 shrink-0 rounded-sm bg-[#D00000]" />

                  <div>

                    <p className="text-sm font-medium">
                      Red regions
                    </p>

                    <p className="mt-1 text-xs leading-6 text-[#526D82]">
                      Relatively higher positive activation
                      for the selected class.
                    </p>

                  </div>

                </div>

              </div>

              <p className="mt-6 border-t border-[#DCE5ED] pt-5 text-xs leading-6 text-[#64748B]">

                Each heatmap is normalised independently.
                Colour intensity is not an absolute
                quantity that can be directly compared
                across different images.

              </p>

            </div>

            {/* Research limitations */}

            <div>

              <h3 className="text-2xl">
                Interpretation boundaries
              </h3>

              <div className="mt-5 space-y-5">

                {limitations.map((item) => (

                  <article
                    key={item.title}
                    className="border-b border-[#DCE5ED] pb-5 last:border-0 last:pb-0"
                  >

                    <h4 className="font-serif text-xl">
                      {item.title}
                    </h4>

                    <p className="mt-2 text-sm leading-7 text-[#526D82]">
                      {item.description}
                    </p>

                  </article>

                ))}

              </div>

            </div>

          </div>

        </section>

        {/* ====================================== */}
        {/* FUTURE RESEARCH — SHAP */}
        {/* ====================================== */}

        <section className="mt-14 rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-7 lg:mt-16 lg:p-9">

          <div className="grid items-start gap-7 lg:grid-cols-[1fr_1.5fr] lg:gap-14">

            <div>

              <p className="section-label">
                05 / Future research
              </p>

              <h2 className="mt-4 text-[34px]">
                Beyond Grad-CAM
              </h2>

              <p className="mt-4 text-xs font-medium uppercase tracking-wider text-[#526D82]">
                Planned — Review 2
              </p>

            </div>

            <div>

              <h3 className="text-2xl">
                SHAP-based feature attribution
              </h3>

              <p className="mt-4 text-sm leading-7 text-[#526D82]">

                The next research phase will investigate
                SHAP as a complementary explainability
                technique and compare feature-attribution
                explanations with gradient-based
                visualisations.

              </p>

              <div className="mt-5 space-y-3 text-sm leading-6 text-[#526D82]">

                {[
                  'Implement SHAP-based image attribution.',
                  'Compare spatial explanation patterns.',
                  'Evaluate computational requirements.',
                  'Investigate explanation consistency.'
                ].map((item) => (

                  <div
                    key={item}
                    className="flex items-start gap-3"
                  >

                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#526D82]" />

                    <span>{item}</span>

                  </div>

                ))}

              </div>

              <p className="mt-6 border-t border-[#C6D3DF] pt-4 text-xs font-medium leading-6 text-[#526D82]">

                Current implementation: Grad-CAM.
                SHAP has not yet been implemented
                or experimentally evaluated.

              </p>

            </div>

          </div>

        </section>

        {/* ====================================== */}
        {/* RESEARCH DISCLAIMER */}
        {/* ====================================== */}

        <section className="mt-8 border-l-2 border-[#526D82] bg-[#EAF0F5] p-5">

          <p className="section-label">
            Research use only
          </p>

          <p className="mt-3 text-xs leading-6 text-[#526D82]">

            DermaXAI is an academic research prototype.
            Predictions and visual explanations are
            intended for experimental evaluation and
            educational purposes only. They must not
            be used for clinical diagnosis, treatment
            decisions or as a substitute for
            professional medical assessment.

          </p>

        </section>

        {/* ====================================== */}
        {/* RELATED RESEARCH PAGES */}
        {/* ====================================== */}

        <section className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-[#DCE5ED] pt-8">

          <div>

            <h3 className="text-2xl">
              Explore model behaviour
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#526D82]">

              Generate a new explanation or examine
              quantitative evaluation results.

            </p>

          </div>

          <div className="flex flex-wrap gap-4">

            <Link
              to="/performance"
              className={secondaryButton}
            >

              Model performance

              <ArrowRight size={16} />

            </Link>

            <Link
              to="/analysis"
              className={primaryButton}
            >

              Run image analysis

              <ArrowRight size={16} />

            </Link>

          </div>

        </section>

      </div>

      {/* ====================================== */}
      {/* EXPANDED IMAGE VIEWER */}
      {/* ====================================== */}

      {selectedImage && (

        <div
          id="gradcam-image-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Grad-CAM visualisation"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#142D4E]/95 p-4 sm:p-8"
          onClick={() => setSelectedImage(null)}
        >

          <div
            className="max-h-[95vh] w-full max-w-6xl overflow-y-auto rounded-lg bg-white p-5 sm:p-7"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* Modal header */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

              <div>

                <p className="section-label">
                  Experimental visualisation
                </p>

                <h3 className="mt-2 break-all text-xl">
                  {getSampleId(selectedImage)}
                </h3>

                <div className="mt-2">

                  <PredictionStatus
                    metadata={selectedImage.metadata}
                  />

                </div>

              </div>

              <div className="flex items-center gap-3">

                <button
                  type="button"
                  onClick={() =>
                    downloadImage(selectedImage)
                  }
                  aria-label="Download visualisation"
                  className="rounded-md border border-[#DCE5ED] p-3 hover:bg-[#EAF0F5]"
                >

                  <Download size={19} />

                </button>

                <button
                  id="close-gradcam-viewer"
                  type="button"
                  onClick={() =>
                    setSelectedImage(null)
                  }
                  aria-label="Close image viewer"
                  className="rounded-md border border-[#DCE5ED] p-3 hover:bg-[#EAF0F5]"
                >

                  <X size={20} />

                </button>

              </div>

            </div>

            {downloadError && (

              <p
                role="alert"
                className="mb-4 text-sm text-[#854343]"
              >
                {downloadError}
              </p>

            )}

            {/* Full resolution scientific figure */}

            <img
              src={getImageUrl(selectedImage.url)}
              alt={`Expanded original image, Grad-CAM heatmap and overlay for ${getSampleId(selectedImage)}`}
              className="max-h-[65vh] w-full border border-[#DCE5ED] object-contain"
            />

            {/* Classification metadata */}

            {selectedImage.metadata && (

              <div className="mt-6 grid gap-5 border-t border-[#DCE5ED] pt-5 sm:grid-cols-3">

                <div>

                  <p className="section-label">
                    Ground truth
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {selectedImage.metadata.actual_name}
                  </p>

                </div>

                <div>

                  <p className="section-label">
                    Predicted class
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {selectedImage.metadata.predicted_name}
                  </p>

                </div>

                <div>

                  <p className="section-label">
                    Model confidence
                  </p>

                  <p className="mt-2 font-serif text-2xl font-semibold">

                    {formatConfidence(
                      selectedImage.metadata.confidence
                    )}

                  </p>

                </div>

              </div>

            )}

            <p className="mt-5 text-xs leading-6 text-[#64748B]">

              Grad-CAM is a coarse visual explanation
              of model behaviour, not a clinical
              diagnosis or confirmed lesion boundary.

            </p>

          </div>

        </div>

      )}

    </div>

  )

}