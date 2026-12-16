
import { jsPDF } from 'jspdf'

const COLORS = {
  navy: '#142D4E',
  slate: '#526D82',
  muted: '#64748B',
  border: '#DCE5ED',
  ivory: '#F7F6F2',
  white: '#FFFFFF',
  warning: '#80612F',
  warningBackground: '#FAF5EA',
  bar: '#91A8BC',
  barBackground: '#E5EBF0',
}

const CLASSES = [
  { code: 'mel', name: 'Melanoma' },
  { code: 'nv', name: 'Melanocytic Nevi' },
  { code: 'bcc', name: 'Basal Cell Carcinoma' },
  { code: 'bkl', name: 'Benign Keratosis-like Lesions' },
]

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new window.Image()

    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

async function createOverlay(result, opacity) {
  const [original, heatmap] = await Promise.all([
    loadImage(result.original_image),
    loadImage(result.heatmap),
  ])

  const canvas = document.createElement('canvas')

  canvas.width = original.naturalWidth
  canvas.height = original.naturalHeight

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Canvas context unavailable.')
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

  return canvas.toDataURL('image/png')
}

function createColourScale() {
  const canvas = document.createElement('canvas')

  canvas.width = 1000
  canvas.height = 30

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Canvas context unavailable.')
  }

  const gradient = context.createLinearGradient(
    0,
    0,
    canvas.width,
    0
  )

  gradient.addColorStop(0, '#000080')
  gradient.addColorStop(0.125, '#0000FF')
  gradient.addColorStop(0.375, '#00FFFF')
  gradient.addColorStop(0.625, '#FFFF00')
  gradient.addColorStop(0.875, '#FF0000')
  gradient.addColorStop(1, '#800000')

  context.fillStyle = gradient

  context.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  )

  return canvas.toDataURL('image/png')
}

function sectionHeading(doc, title, y) {
  doc.setFont('times', 'bold')
  doc.setFontSize(17)
  doc.setTextColor(COLORS.navy)

  doc.text(title, 16, y)

  doc.setDrawColor(COLORS.border)
  doc.setLineWidth(0.3)
  doc.line(16, y + 4, 194, y + 4)

  return y + 12
}

function writeParagraph(
  doc,
  text,
  x,
  y,
  width,
  fontSize = 9,
  colour = COLORS.slate
) {
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(fontSize)
  doc.setTextColor(colour)

  const lines = doc.splitTextToSize(text, width)

  doc.text(lines, x, y)

  return y + lines.length * fontSize * 0.42
}

function writeDetail(doc, label, value, x, y) {
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(COLORS.muted)

  doc.text(label, x, y)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(COLORS.navy)

  const lines = doc.splitTextToSize(
    String(value || 'Not provided'),
    82
  )

  doc.text(lines, x, y + 5)

  return y + 5 + lines.length * 4.2
}

function drawFooter(doc, pageNumber, totalPages) {
  doc.setDrawColor(COLORS.border)
  doc.setLineWidth(0.3)

  doc.line(16, 277, 194, 277)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(COLORS.muted)

  doc.text(
    'DermaXAI | Not for clinical diagnosis',
    16,
    283
  )

  doc.text(
    `${pageNumber} / ${totalPages}`,
    194,
    283,
    { align: 'right' }
  )
}

export async function generateReport({
  result,
  metadata,
  opacity = 40,
}) {
  if (!result) {
    throw new Error('No analysis result available.')
  }

  const visibility = Math.max(
    0,
    Math.min(100, Number(opacity) || 0)
  )

  const caseDetails = metadata || {}

  const overlay = await createOverlay(
    result,
    visibility
  )

  const colourScale = createColourScale()

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  doc.setProperties({
    title: 'DermaXAI - Skin Lesion Analysis Summary',
    subject: 'AI-generated skin lesion classification and Grad-CAM',
    author: 'DermaXAI',
    creator: 'DermaXAI',
  })

  const margin = 16
  const contentWidth = 178

  // ==========================================
  // PAGE 1 — CASE INFORMATION AND PREDICTION
  // ==========================================

  doc.setFillColor(COLORS.navy)
  doc.rect(0, 0, 210, 40, 'F')

  doc.setTextColor(COLORS.white)
  doc.setFont('times', 'bold')
  doc.setFontSize(25)

  doc.text('DermaXAI', margin, 15)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  doc.text(
    'AI-Powered Skin Lesion Analysis',
    margin,
    22
  )

  doc.setFontSize(11)

  doc.text(
    'Skin Lesion Analysis Summary',
    margin,
    32
  )

  let y = 49

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(COLORS.slate)

  doc.text(
    `Report generated: ${new Date().toLocaleString('en-IN')}`,
    margin,
    y
  )

  y += 6

  doc.text(
    'Classification model: ResNet-50',
    margin,
    y
  )

  y += 5

  doc.text(
    'Explainability method: Grad-CAM',
    margin,
    y
  )

  y += 12

  // CASE INFORMATION

  y = sectionHeading(doc, 'Case information', y)

  const referenceEnd = writeDetail(
    doc,
    'Case reference',
    caseDetails.referenceId,
    margin,
    y
  )

  const ageEnd = writeDetail(
    doc,
    'Age',
    caseDetails.age !== undefined &&
      caseDetails.age !== null &&
      caseDetails.age !== ''
      ? `${caseDetails.age} years`
      : 'Not provided',
    110,
    y
  )

  y = Math.max(referenceEnd, ageEnd) + 7

  const sexEnd = writeDetail(
    doc,
    'Sex',
    caseDetails.sex,
    margin,
    y
  )

  const locationEnd = writeDetail(
    doc,
    'Lesion location',
    caseDetails.localization,
    110,
    y
  )

  y = Math.max(sexEnd, locationEnd) + 7

  y = writeParagraph(
    doc,
    'Case information provides context only and does not influence AI predictions.',
    margin,
    y,
    contentWidth,
    8
  )

  y += 10

  // AI PREDICTION

  y = sectionHeading(doc, 'Analysis results', y)

  const confidence = Math.max(
    0,
    Math.min(100, Number(result.confidence) * 100 || 0)
  )

  const predictedCode = String(
    result.predicted_class || ''
  ).toLowerCase()

  const predictedName =
    result.predicted_name ||
    CLASSES.find(
      (item) => item.code === predictedCode
    )?.name ||
    'Unknown category'

  doc.setFillColor(COLORS.ivory)
  doc.setDrawColor(COLORS.border)

  doc.roundedRect(
    margin,
    y,
    contentWidth,
    29,
    2,
    2,
    'FD'
  )

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(COLORS.slate)

  doc.text(
    'Predicted lesion category',
    margin + 5,
    y + 7
  )

  doc.setFont('times', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(COLORS.navy)

  const predictionLines = doc.splitTextToSize(
    predictedName,
    110
  )

  doc.text(
    predictionLines,
    margin + 5,
    y + 16
  )

  doc.setFont('times', 'bold')
  doc.setFontSize(22)

  doc.text(
    `${confidence.toFixed(2)}%`,
    189,
    y + 14,
    { align: 'right' }
  )

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(COLORS.slate)

  doc.text(
    'Model confidence score',
    189,
    y + 22,
    { align: 'right' }
  )

  y += 36

  // LOW-CONFIDENCE WARNING

  if (confidence < 60) {
    doc.setFillColor(COLORS.warningBackground)

    doc.roundedRect(
      margin,
      y,
      contentWidth,
      15,
      1,
      1,
      'F'
    )

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(COLORS.warning)

    doc.text(
      'Low-confidence prediction: highest model score below 60%.',
      margin + 4,
      y + 5
    )

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)

    doc.text(
      'This threshold is not a medically validated reliability measure.',
      margin + 4,
      y + 10
    )

    y += 22
  }

  // PREDICTION SCORES

  if (y + 62 > 270) {
    doc.addPage()
    y = 20
  }

  y = sectionHeading(doc, 'Prediction scores', y)

  CLASSES.forEach((item) => {
    const probability = Number(
      result.probabilities?.[item.code] || 0
    )

    const percentage = Math.max(
      0,
      Math.min(100, probability * 100)
    )

    const isPredicted =
      predictedCode === item.code

    doc.setFont(
      'helvetica',
      isPredicted ? 'bold' : 'normal'
    )

    doc.setFontSize(9)
    doc.setTextColor(COLORS.navy)

    doc.text(item.name, margin, y)

    doc.text(
      `${percentage.toFixed(2)}%`,
      194,
      y,
      { align: 'right' }
    )

    doc.setFillColor(COLORS.barBackground)

    doc.roundedRect(
      margin,
      y + 3,
      contentWidth,
      2,
      0.5,
      0.5,
      'F'
    )

    if (percentage > 0) {
      doc.setFillColor(
        isPredicted
          ? COLORS.navy
          : COLORS.bar
      )

      doc.rect(
        margin,
        y + 3,
        contentWidth * percentage / 100,
        2,
        'F'
      )
    }

    y += 11
  })

  writeParagraph(
    doc,
    'Model scores are not medically validated probabilities of disease.',
    margin,
    y + 2,
    contentWidth,
    8
  )

  // ==========================================
  // VISUAL EXPLANATION PAGE
  // ==========================================

  doc.addPage()

  y = 20

  y = sectionHeading(
    doc,
    'Visual explanation',
    y
  )

  y = writeParagraph(
    doc,
    'Grad-CAM highlights image regions that contributed positively to the predicted lesion category.',
    margin,
    y,
    contentWidth
  )

  y += 8

  const imageSize = 54
  const gap = 8

  const images = [
    {
      source: result.original_image,
      title: 'Original image',
    },
    {
      source: result.heatmap,
      title: 'Grad-CAM heatmap',
    },
    {
      source: overlay,
      title: 'Grad-CAM overlay',
    },
  ]

  images.forEach((image, index) => {
    const x =
      margin + index * (imageSize + gap)

    doc.addImage(
      image.source,
      'PNG',
      x,
      y,
      imageSize,
      imageSize
    )

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(COLORS.navy)

    doc.text(
      image.title,
      x + imageSize / 2,
      y + imageSize + 7,
      { align: 'center' }
    )
  })

  y += imageSize + 17

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(COLORS.slate)

  doc.text(
    `Heatmap visibility: ${visibility}%`,
    margin,
    y
  )

  y += 12

  // MODEL ACTIVATION COLOUR SCALE

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(COLORS.navy)

  doc.text(
    'Model activation intensity',
    margin,
    y
  )

  y += 5

  doc.addImage(
    colourScale,
    'PNG',
    margin,
    y,
    contentWidth,
    4
  )

  y += 9

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(COLORS.slate)

  doc.text('Lower', margin, y)

  doc.text(
    'Moderate',
    105,
    y,
    { align: 'center' }
  )

  doc.text(
    'Higher',
    194,
    y,
    { align: 'right' }
  )

  y += 8

  y = writeParagraph(
    doc,
    'Warmer colours indicate higher relative activation, while cooler colours indicate lower relative activation. These colours do not represent disease severity or malignancy probability.',
    margin,
    y,
    contentWidth
  )

  y += 5

  y = writeParagraph(
    doc,
    'Highlighted regions may include surrounding skin or image artefacts. Grad-CAM does not establish confirmed lesion boundaries or whether a prediction is correct.',
    margin,
    y,
    contentWidth
  )

  y += 12

  // OPTIONAL CASE OBSERVATIONS

  if (caseDetails.observations?.trim()) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)

    const observationLines = doc.splitTextToSize(
      caseDetails.observations,
      contentWidth
    )

    const requiredHeight =
      observationLines.length * 4 + 20

    if (y + requiredHeight > 265) {
      doc.addPage()
      y = 20
    }

    y = sectionHeading(
      doc,
      'Additional observations',
      y
    )

    y = writeParagraph(
      doc,
      caseDetails.observations,
      margin,
      y,
      contentWidth
    )

    y += 10
  }

  // LIMITATIONS AND DISCLAIMER

  if (y + 50 > 270) {
    doc.addPage()
    y = 20
  }

  y = sectionHeading(
    doc,
    'Limitations and disclaimer',
    y
  )

  y = writeParagraph(
    doc,
    'DermaXAI provides experimental AI-generated image classifications and visual explanations across four supported skin lesion categories.',
    margin,
    y,
    contentWidth
  )

  y += 4

  y = writeParagraph(
    doc,
    'Results are not clinically validated and must not be used for diagnosis, treatment decisions or as a substitute for professional medical evaluation.',
    margin,
    y,
    contentWidth
  )

  y += 5

  writeParagraph(
    doc,
    'Privacy notice: This summary may contain case information. Store and share it responsibly.',
    margin,
    y,
    contentWidth,
    8
  )

  // PAGE NUMBERS

  const totalPages = doc.getNumberOfPages()

  for (
    let page = 1;
    page <= totalPages;
    page += 1
  ) {
    doc.setPage(page)

    drawFooter(
      doc,
      page,
      totalPages
    )
  }

  // DOWNLOAD FILE

  const safeReference = String(
    caseDetails.referenceId ||
    result.predicted_class ||
    'Analysis'
  )
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60)

  doc.save(
    `DermaXAI_${safeReference}_Summary.pdf`
  )
}
