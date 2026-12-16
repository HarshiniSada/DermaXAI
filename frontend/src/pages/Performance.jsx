
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Loader2
} from 'lucide-react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import {
  getMetrics,
  getTrainingHistory,
  getImageUrl,
  getApiError
} from '../services/api'

const classes = [
  { code: 'mel', name: 'Melanoma' },
  { code: 'nv', name: 'Melanocytic Nevi' },
  { code: 'bcc', name: 'Basal Cell Carcinoma' },
  { code: 'bkl', name: 'Benign Keratosis-like Lesions' }
]

const configuration = [
  ['Architecture', 'ResNet-50'],
  ['Pretrained weights', 'ImageNet'],
  ['Dataset', 'HAM10000'],
  ['Experimental subset', '2,000 images'],
  ['Training images', '1,400'],
  ['Validation images', '300'],
  ['Test images', '300'],
  ['Classification categories', '4'],
  ['Input dimensions', '224 × 224 × 3'],
  ['Batch size', '16'],
  ['Initial epochs', '5'],
  ['Optimizer', 'Adam'],
  ['Initial learning rate', '0.001'],
  ['Loss function', 'Sparse categorical crossentropy'],
  ['Training strategy', 'Frozen backbone transfer learning'],
  ['Checkpoint selection', 'Minimum validation loss'],
  ['Split strategy', 'Lesion-level grouping'],
  ['Random seed', '42']
]

const metricLabels = {
  precision: 'Precision',
  recall: 'Recall',
  'f1-score': 'F1-score'
}

function toNumber(value) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number)
    ? number
    : null
}

function formatPercentage(value) {
  const number = toNumber(value)

  return number === null
    ? '—'
    : `${(number * 100).toFixed(2)}%`
}

function formatNumber(value) {
  const number = toNumber(value)

  return number === null
    ? '—'
    : number.toFixed(4)
}

function formatCount(value) {
  const number = toNumber(value)

  return number === null
    ? '—'
    : Math.round(number).toLocaleString()
}

function getReportRow(report, label) {
  return report.find((row) => {
    const rowLabel =
      row['Unnamed: 0'] ??
      row.class ??
      row.Class ??
      row.label ??
      row.Label ??
      row.index ??
      ''

    return (
      String(rowLabel).trim().toLowerCase() ===
      label.toLowerCase()
    )
  })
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

      <h2 className="mt-4 text-[34px] leading-tight lg:text-[42px]">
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

function DetailList({ items }) {
  return (
    <dl className="divide-y divide-[#DCE5ED]">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="flex flex-wrap justify-between gap-3 py-3.5 text-sm"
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
  )
}

function Finding({
  number,
  title,
  children
}) {
  return (
    <article className="research-panel">

      <p className="section-label">
        Finding {number}
      </p>

      <h3 className="mt-4 text-[25px]">
        {title}
      </h3>

      <div className="mt-4 text-sm leading-7 text-[#526D82]">
        {children}
      </div>

    </article>
  )
}

function TrainingChart({
  figure,
  title,
  description,
  data,
  trainingKey,
  validationKey,
  percentage = false
}) {
  return (
    <article className="research-panel min-w-0">

      <p className="section-label">
        {figure}
      </p>

      <h3 className="mt-3 text-[26px]">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-[#526D82]">
        {description}
      </p>

      {data.length > 0 ? (

        <div className="mt-7 h-[310px] w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={data}
              margin={{
                top: 15,
                right: 15,
                left: 0,
                bottom: 20
              }}
            >

              <CartesianGrid
                vertical={false}
                strokeDasharray="3 4"
                stroke="#DCE5ED"
              />

              <XAxis
                dataKey="epoch"
                tick={{
                  fontSize: 12,
                  fill: '#526D82'
                }}
                axisLine={{
                  stroke: '#A9BBCB'
                }}
                tickLine={false}
                label={{
                  value: 'Epoch',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#526D82',
                  fontSize: 12
                }}
              />

              <YAxis
                width={48}
                tick={{
                  fontSize: 11,
                  fill: '#526D82'
                }}
                axisLine={false}
                tickLine={false}
                domain={
                  percentage
                    ? [0, 1]
                    : [0, 'auto']
                }
                tickFormatter={(value) =>
                  percentage
                    ? `${Math.round(value * 100)}%`
                    : Number(value).toFixed(2)
                }
              />

              <Tooltip
                labelFormatter={(value) =>
                  `Epoch ${value}`
                }
                formatter={(value) =>
                  percentage
                    ? formatPercentage(value)
                    : formatNumber(value)
                }
                contentStyle={{
                  borderRadius: '6px',
                  border: '1px solid #DCE5ED',
                  fontSize: '12px',
                  backgroundColor: '#FFFFFF'
                }}
              />

              <Legend
                verticalAlign="top"
                height={36}
                wrapperStyle={{
                  fontSize: '12px'
                }}
              />

              <Line
                type="linear"
                dataKey={trainingKey}
                name="Training"
                stroke="#142D4E"
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
                connectNulls={false}
              />

              <Line
                type="linear"
                dataKey={validationKey}
                name="Validation"
                stroke="#7896AD"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
                connectNulls={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      ) : (

        <div className="mt-7 flex h-[310px] items-center justify-center border border-dashed border-[#DCE5ED] bg-[#F7F6F2] p-6 text-center">

          <p className="text-sm text-[#526D82]">
            Training history is currently unavailable.
          </p>

        </div>

      )}

      <p className="mt-4 border-t border-[#DCE5ED] pt-4 text-xs leading-6 text-[#64748B]">
        Recorded epoch-level experimental measurements.
      </p>

    </article>
  )
}

export default function Performance() {

  const [evaluation, setEvaluation] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [metricView, setMetricView] = useState('f1-score')

  async function loadPerformance() {

    setLoading(true)
    setError('')

    try {

      const [metricsData, historyData] =
        await Promise.all([
          getMetrics(),
          getTrainingHistory()
        ])

      setEvaluation(metricsData)

      const formattedHistory =
        (historyData.history || []).map(
          (row, index) => ({
            epoch: index + 1,
            accuracy: toNumber(row.accuracy),
            val_accuracy: toNumber(row.val_accuracy),
            loss: toNumber(row.loss),
            val_loss: toNumber(row.val_loss)
          })
        )

      setHistory(formattedHistory)
      setLastUpdated(new Date())

    } catch (requestError) {

      setError(getApiError(requestError))

    } finally {

      setLoading(false)

    }
  }

  useEffect(() => {

    let active = true

    async function loadInitialPerformance() {

      try {

        const [metricsData, historyData] =
          await Promise.all([
            getMetrics(),
            getTrainingHistory()
          ])

        if (!active) return

        const formattedHistory =
          (historyData.history || []).map(
            (row, index) => ({
              epoch: index + 1,
              accuracy: toNumber(row.accuracy),
              val_accuracy: toNumber(row.val_accuracy),
              loss: toNumber(row.loss),
              val_loss: toNumber(row.val_loss)
            })
          )

        setEvaluation(metricsData)
        setHistory(formattedHistory)
        setLastUpdated(new Date())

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

    loadInitialPerformance()

    return () => {
      active = false
    }

  }, [])

  const report =
    evaluation?.classification_report || []

  const testMetrics =
    evaluation?.metrics || []

  const macroAverage =
    getReportRow(report, 'macro avg')

  const weightedAverage =
    getReportRow(report, 'weighted avg')

  const accuracyMetric = testMetrics.find(
    (row) =>
      String(row.metric ?? row.Metric ?? '')
        .toLowerCase()
        .includes('accuracy')
  )

  const lossMetric = testMetrics.find(
    (row) =>
      String(row.metric ?? row.Metric ?? '')
        .toLowerCase()
        .includes('loss')
  )

  const accuracy = toNumber(
    testMetrics[0]?.test_accuracy ??
    testMetrics[0]?.accuracy ??
    accuracyMetric?.value ??
    accuracyMetric?.Value ??
    getReportRow(report, 'accuracy')?.precision
  )

  const testLoss = toNumber(
    testMetrics[0]?.test_loss ??
    testMetrics[0]?.loss ??
    lossMetric?.value ??
    lossMetric?.Value
  )

  const classResults = classes.map((item) => ({
    ...item,
    result: getReportRow(report, item.code)
  }))

  const supports = classResults.map(
    (item) => toNumber(item.result?.support)
  )

  const testSupport =
    supports.every((value) => value !== null)
      ? supports.reduce((sum, value) => sum + value, 0)
      : null

  const balancedTestSet =
    testSupport !== null &&
    testSupport > 0 &&
    supports.every((value) => value === supports[0])

  const correctPredictions =
    accuracy !== null && testSupport !== null
      ? Math.round(accuracy * testSupport)
      : null

  const incorrectPredictions =
    correctPredictions !== null
      ? testSupport - correctPredictions
      : null

  const metrics = [
    {
      title: 'Test accuracy',
      value: accuracy,
      description: 'Overall correct classifications'
    },
    {
      title: 'Macro precision',
      value: macroAverage?.precision,
      description: 'Mean precision across classes'
    },
    {
      title: 'Macro recall',
      value: macroAverage?.recall,
      description: 'Mean recall across classes'
    },
    {
      title: 'Macro F1-score',
      value: macroAverage?.['f1-score'],
      description: 'Mean class-wise F1-score'
    }
  ]

  const finalEpoch =
    history.length > 0
      ? history[history.length - 1]
      : null

  const validAccuracyRows = history.filter(
    (row) => row.val_accuracy !== null
  )

  const validLossRows = history.filter(
    (row) => row.val_loss !== null
  )

  const bestValidationAccuracy =
    validAccuracyRows.length > 0
      ? validAccuracyRows.reduce(
          (best, row) =>
            row.val_accuracy > best.val_accuracy
              ? row
              : best
        )
      : null

  const bestValidationLoss =
    validLossRows.length > 0
      ? validLossRows.reduce(
          (best, row) =>
            row.val_loss < best.val_loss
              ? row
              : best
        )
      : null

  const finalAccuracyGap =
    finalEpoch?.accuracy != null &&
    finalEpoch?.val_accuracy != null
      ? finalEpoch.accuracy - finalEpoch.val_accuracy
      : null

  const validClassResults = classResults.filter(
    (item) =>
      toNumber(item.result?.['f1-score']) !== null
  )

  const strongestClass =
    validClassResults.length > 0
      ? validClassResults.reduce(
          (best, item) =>
            Number(item.result['f1-score']) >
            Number(best.result['f1-score'])
              ? item
              : best
        )
      : null

  const weakestClass =
    validClassResults.length > 0
      ? validClassResults.reduce(
          (worst, item) =>
            Number(item.result['f1-score']) <
            Number(worst.result['f1-score'])
              ? item
              : worst
        )
      : null

  const validRecallResults = classResults.filter(
    (item) =>
      toNumber(item.result?.recall) !== null
  )

  const lowestRecallClass =
    validRecallResults.length > 0
      ? validRecallResults.reduce(
          (worst, item) =>
            Number(item.result.recall) <
            Number(worst.result.recall)
              ? item
              : worst
        )
      : null

  const lowestRecallSupport = toNumber(
    lowestRecallClass?.result?.support
  )

  const lowestRecallCorrect =
    lowestRecallClass &&
    lowestRecallSupport !== null
      ? Math.round(
          Number(lowestRecallClass.result.recall) *
          lowestRecallSupport
        )
      : null

  const lowestRecallMissed =
    lowestRecallCorrect !== null
      ? lowestRecallSupport - lowestRecallCorrect
      : null

  const summaryRows = [
    ['Macro average', macroAverage],
    ['Weighted average', weightedAverage]
  ].filter(([, row]) => row)

  return (

    <div className="min-h-screen bg-[#F7F6F2]">

      {/* PAGE INTRODUCTION */}

      <section className="border-b border-[#DCE5ED]">

        <div className="page-container py-14 lg:py-16">

          <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-20">

            <div>

              <p className="section-label">
                Quantitative model evaluation
              </p>

              <h1 className="mt-5 text-[42px] leading-[1.12] sm:text-[52px]">
                Evaluating model performance
              </h1>

              <p className="mt-5 max-w-xl text-[16px] leading-8 text-[#526D82]">
                Experimental classification results,
                training dynamics and class-specific
                error analysis on the held-out test dataset.
              </p>

            </div>

            <div className="border-l border-[#DCE5ED] pl-6 lg:pl-8">

              <p className="section-label">
                Evaluation framework
              </p>

              <dl className="mt-5 space-y-3">

                {[
                  ['Model', 'ResNet-50'],
                  ['Experimental phase', 'Baseline / Review 1'],
                  ['Dataset', 'HAM10000'],
                  ['Test samples', formatCount(testSupport)],
                  ['Split strategy', 'Lesion-level grouping']
                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-3 text-sm"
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

            </div>

          </div>

        </div>

      </section>

      <div className="page-container pb-20">

        {/* CONNECTION STATUS */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5ED] py-5">

          <div className="flex flex-wrap items-center gap-5">

            <div
              role="status"
              className="flex items-center gap-2 text-sm"
            >

              {loading ? (

                <Loader2
                  size={15}
                  className="animate-spin text-[#526D82]"
                />

              ) : (

                <span
                  className={`h-2 w-2 rounded-full ${
                    error
                      ? 'bg-[#B45353]'
                      : evaluation?.available
                      ? 'bg-[#527B66]'
                      : 'bg-[#A18A5C]'
                  }`}
                />

              )}

              {loading
                ? 'Retrieving experimental results'
                : error
                ? 'Unable to refresh results'
                : evaluation?.available
                ? 'Evaluation results available'
                : 'Evaluation results unavailable'}

            </div>

            {lastUpdated && (

              <p className="text-xs text-[#64748B]">
                Last retrieved: {lastUpdated.toLocaleTimeString()}
              </p>

            )}

          </div>

          <button
            type="button"
            onClick={loadPerformance}
            disabled={loading}
            className="inline-flex items-center gap-2 text-sm text-[#526D82] hover:text-[#142D4E] disabled:opacity-50"
          >

            <RefreshCw
              size={15}
              className={loading ? 'animate-spin' : ''}
            />

            Refresh results

          </button>

        </div>

        {error && (

          <div
            role="alert"
            className="mt-6 border-l-2 border-[#B45353] bg-[#FAF0EE] p-5 text-sm leading-7 text-[#854343]"
          >

            {error}

            {lastUpdated && (
              <p className="mt-2">
                Previously retrieved results remain
                displayed below.
              </p>
            )}

          </div>

        )}

        {/* PRIMARY METRICS */}

        <section className="grid grid-cols-2 gap-y-8 border-b border-[#DCE5ED] py-10 lg:grid-cols-4">

          {metrics.map((metric, index) => (

            <div
              key={metric.title}
              className={`px-4 lg:px-7 ${
                index === 0
                  ? 'pl-0 lg:pl-0'
                  : index % 2 === 1
                  ? 'border-l border-[#DCE5ED]'
                  : 'pl-0 lg:border-l lg:border-[#DCE5ED] lg:pl-7'
              }`}
            >

              <p className="section-label">
                {metric.title}
              </p>

              <p className="mt-4 font-serif text-[34px] font-semibold leading-none tabular-nums xl:text-[46px]">
                {formatPercentage(metric.value)}
              </p>

              <p className="mt-4 text-xs leading-6 text-[#526D82]">
                {metric.description}
              </p>

            </div>

          ))}

        </section>

        {/* CLASSIFICATION OUTCOMES */}

        <section className="pt-14 lg:pt-16">

          <SectionHeading
            label="01 / Held-out test evaluation"
            title="Classification outcomes"
            description="Performance of the selected checkpoint on images excluded from training and validation."
          />

          <div className="mt-8 grid gap-7 lg:grid-cols-[1.5fr_1fr]">

            <article className="research-panel">

              <p className="section-label">
                Prediction correctness
              </p>

              <div className="mt-6 grid grid-cols-2 gap-5">

                <div>

                  <p className="font-serif text-[42px] font-semibold leading-none tabular-nums">
                    {formatCount(correctPredictions)}
                  </p>

                  <p className="mt-3 text-sm text-[#526D82]">
                    Correct classifications
                  </p>

                </div>

                <div className="border-l border-[#DCE5ED] pl-5">

                  <p className="font-serif text-[42px] font-semibold leading-none text-[#526D82] tabular-nums">
                    {formatCount(incorrectPredictions)}
                  </p>

                  <p className="mt-3 text-sm text-[#526D82]">
                    Incorrect classifications
                  </p>

                </div>

              </div>

              <div
                className="mt-8 flex h-4 overflow-hidden rounded-sm bg-[#E5EBF0]"
                role="img"
                aria-label={`Correct classifications: ${formatPercentage(accuracy)}`}
              >

                {accuracy !== null && (

                  <>

                    <div
                      className="bg-[#142D4E]"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, accuracy * 100)
                        )}%`
                      }}
                    />

                    <div className="flex-1 bg-[#BCCBD6]" />

                  </>

                )}

              </div>

              <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs text-[#526D82]">

                <span>
                  {formatPercentage(accuracy)} correct
                </span>

                <span>
                  {formatPercentage(
                    accuracy !== null
                      ? 1 - accuracy
                      : null
                  )} incorrect
                </span>

              </div>

              <p className="mt-6 border-t border-[#DCE5ED] pt-5 text-xs leading-6 text-[#64748B]">
                Counts are derived from test accuracy
                and total class support, rounded to
                whole images.
              </p>

            </article>

            <article className="research-panel">

              <p className="section-label">
                Test set characteristics
              </p>

              <div className="mt-4">

                <DetailList
                  items={[
                    ['Total test images', formatCount(testSupport)],
                    ['Lesion categories', '4'],
                    ['Test loss', formatNumber(testLoss)],
                    [
                      'Class distribution',
                      testSupport === null
                        ? '—'
                        : balancedTestSet
                        ? 'Balanced'
                        : 'Unequal support'
                    ],
                    [
                      'Images per class',
                      balancedTestSet
                        ? formatCount(supports[0])
                        : '—'
                    ],
                    ['Evaluation scope', 'Internal held-out test']
                  ]}
                />

              </div>

            </article>

          </div>

        </section>

        {/* TRAINING DYNAMICS */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="02 / Training dynamics"
            title="Learning behaviour across epochs"
            description="Training and validation measurements from the initial transfer-learning experiment."
          />

          <div className="mt-8 grid grid-cols-2 gap-y-7 rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-6 lg:grid-cols-4 lg:p-8">

            {[
              [
                'Completed epochs',
                history.length || '—',
                'Recorded training history'
              ],
              [
                'Final training accuracy',
                formatPercentage(finalEpoch?.accuracy),
                'Last recorded epoch'
              ],
              [
                'Best validation accuracy',
                formatPercentage(
                  bestValidationAccuracy?.val_accuracy
                ),
                bestValidationAccuracy
                  ? `Epoch ${bestValidationAccuracy.epoch}`
                  : 'Unavailable'
              ],
              [
                'Minimum validation loss',
                formatNumber(
                  bestValidationLoss?.val_loss
                ),
                bestValidationLoss
                  ? `Epoch ${bestValidationLoss.epoch}`
                  : 'Unavailable'
              ]
            ].map(([label, value, note], index) => (

              <div
                key={label}
                className={`px-4 lg:px-5 ${
                  index === 0
                    ? 'pl-0 lg:pl-0'
                    : index % 2 === 1
                    ? 'border-l border-[#C6D3DF]'
                    : 'pl-0 lg:border-l lg:border-[#C6D3DF] lg:pl-5'
                }`}
              >

                <p className="text-xs font-medium leading-5 text-[#526D82]">
                  {label}
                </p>

                <p className="mt-3 font-serif text-[30px] font-semibold tabular-nums">
                  {value}
                </p>

                <p className="mt-2 text-xs text-[#526D82]">
                  {note}
                </p>

              </div>

            ))}

          </div>

          <div className="mt-7 grid gap-7 lg:grid-cols-2">

            <TrainingChart
              figure="Figure 01"
              title="Training and validation accuracy"
              description="Proportion of correctly classified images at each epoch."
              data={history}
              trainingKey="accuracy"
              validationKey="val_accuracy"
              percentage={true}
            />

            <TrainingChart
              figure="Figure 02"
              title="Training and validation loss"
              description="Sparse categorical crossentropy during optimisation."
              data={history}
              trainingKey="loss"
              validationKey="val_loss"
            />

          </div>

          <div className="mt-7 border-l-2 border-[#7896AD] bg-[#EAF0F5] p-6">

            <p className="section-label">
              Checkpoint selection
            </p>

            <p className="mt-3 text-sm leading-7 text-[#526D82]">

              {bestValidationLoss
                ? `Epoch ${bestValidationLoss.epoch} was selected for evaluation because it achieved the minimum recorded validation loss of ${formatNumber(bestValidationLoss.val_loss)}.`
                : 'The model checkpoint is selected using minimum validation loss.'}

              {' '}

              This selection criterion avoids choosing
              a model solely because it performs well
              on the training dataset.

            </p>

          </div>

        </section>

        {/* CONFUSION MATRIX */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="03 / Error distribution"
            title="Confusion matrix"
            description="Comparison of actual dataset labels and predicted lesion categories."
          />

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">

            <article className="research-panel">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <p className="section-label">
                  Figure 03 / Test predictions
                </p>

                {evaluation?.confusion_matrix && (

                  <a
                    href={getImageUrl(
                      evaluation.confusion_matrix
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium hover:underline"
                  >

                    Open full figure

                    <ArrowUpRight size={15} />

                  </a>

                )}

              </div>

              {evaluation?.confusion_matrix ? (

                <img
                  src={getImageUrl(
                    evaluation.confusion_matrix
                  )}
                  alt="Confusion matrix comparing actual and predicted skin lesion classes"
                  className="mx-auto mt-6 w-full max-w-[650px] object-contain"
                />

              ) : (

                <div className="mt-6 flex min-h-[300px] items-center justify-center border border-dashed border-[#DCE5ED] bg-[#F7F6F2] p-6 text-center">

                  <p className="text-sm text-[#526D82]">
                    Confusion matrix unavailable.
                  </p>

                </div>

              )}

              <p className="mt-5 border-t border-[#DCE5ED] pt-4 text-xs leading-6 text-[#64748B]">
                Rows represent actual labels and columns
                represent predicted classes. Diagonal
                entries indicate correct classifications.
              </p>

            </article>

            <div className="space-y-6">

              <article className="border-b border-[#DCE5ED] pb-6">

                <p className="section-label">
                  Correct classifications
                </p>

                <p className="mt-3 font-serif text-[36px] font-semibold tabular-nums">
                  {formatCount(correctPredictions)}
                  <span className="ml-2 text-xl font-normal text-[#526D82]">
                    / {formatCount(testSupport)}
                  </span>
                </p>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  The sum of diagonal entries represents
                  correctly classified test images.
                </p>

              </article>

              <article className="border-b border-[#DCE5ED] pb-6">

                <p className="section-label">
                  Priority for error analysis
                </p>

                <h3 className="mt-3 text-[25px]">
                  {lowestRecallClass?.name ?? 'Unavailable'}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">

                  {lowestRecallClass
                    ? `This category recorded the lowest recall (${formatPercentage(lowestRecallClass.result.recall)}).`
                    : 'Class-wise recall results are unavailable.'}

                  {lowestRecallMissed !== null && (
                    <>
                      {' '}
                      Approximately {lowestRecallMissed} of{' '}
                      {lowestRecallSupport} actual samples
                      were assigned to other categories.
                    </>
                  )}

                </p>

              </article>

              <article>

                <h3 className="text-[23px]">
                  Investigating misclassifications
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  Off-diagonal entries identify class
                  confusion. Grad-CAM provides an
                  additional way to investigate spatial
                  contributions to incorrect predictions.
                </p>

              </article>

              <Link
                to="/explainability"
                className="inline-flex items-center gap-2 text-sm font-medium"
              >

                Examine visual explanations of errors

                <ArrowRight size={16} />

              </Link>

            </div>

          </div>

        </section>

        {/* CLASS-WISE PERFORMANCE */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="04 / Class-wise evaluation"
            title="Performance across lesion categories"
            description="Compare precision, recall and F1-score across the four experimental classes."
          />

          <article className="research-panel mt-8">

            <div className="flex flex-wrap items-center justify-between gap-5">

              <div>

                <p className="section-label">
                  Figure 04 / Metric comparison
                </p>

                <h3 className="mt-3 text-[25px]">
                  {metricLabels[metricView]} by class
                </h3>

              </div>

              <div
                className="flex flex-wrap gap-2"
                aria-label="Select evaluation metric"
              >

                {Object.entries(metricLabels).map(
                  ([value, label]) => (

                    <button
                      type="button"
                      key={value}
                      onClick={() => setMetricView(value)}
                      aria-pressed={metricView === value}
                      className={`rounded-md border px-4 py-2.5 text-xs font-medium ${
                        metricView === value
                          ? 'border-[#142D4E] bg-[#142D4E] text-white'
                          : 'border-[#DCE5ED] bg-white text-[#526D82] hover:bg-[#EAF0F5]'
                      }`}
                    >

                      {label}

                    </button>

                  )
                )}

              </div>

            </div>

            <div className="mt-8 space-y-7">

              {classResults.map((item) => {

                const value = toNumber(
                  item.result?.[metricView]
                )

                return (

                  <div key={item.code}>

                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

                      <div className="flex items-center gap-4">

                        <span className="w-10 shrink-0 text-xs font-semibold text-[#526D82]">
                          {item.code.toUpperCase()}
                        </span>

                        <span className="text-sm font-medium">
                          {item.name}
                        </span>

                      </div>

                      <span className="font-serif text-xl font-semibold tabular-nums">
                        {formatPercentage(value)}
                      </span>

                    </div>

                    <div className="h-3 overflow-hidden rounded-sm bg-[#E5EBF0]">

                      <div
                        className="h-full bg-[#3B6287] transition-[width] duration-200"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, (value ?? 0) * 100)
                          )}%`
                        }}
                      />

                    </div>

                  </div>

                )
              })}

            </div>

            <div className="mt-3 flex justify-between text-xs text-[#64748B]">

              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>

            </div>

            <p className="mt-6 border-t border-[#DCE5ED] pt-4 text-xs leading-6 text-[#64748B]">

              {metricView === 'precision'
                ? 'Precision measures the proportion of predictions assigned to a class that are correct.'
                : metricView === 'recall'
                ? 'Recall measures the proportion of actual samples in a class that are correctly identified.'
                : 'F1-score combines precision and recall through their harmonic mean.'}

            </p>

          </article>

          {/* CLASSIFICATION REPORT */}

          <div className="mt-8">

            <p className="section-label">
              Table 01 / Classification report
            </p>

            <div className="mt-4 overflow-x-auto rounded-lg border border-[#DCE5ED] bg-white">

              <table className="w-full min-w-[680px] text-left text-sm">

                <thead className="border-b border-[#DCE5ED] bg-[#EAF0F5]">

                  <tr>

                    {[
                      'Lesion category',
                      'Precision',
                      'Recall',
                      'F1-score',
                      'Support'
                    ].map((heading, index) => (

                      <th
                        key={heading}
                        scope="col"
                        className={`px-6 py-5 text-xs font-semibold uppercase tracking-wider text-[#526D82] ${
                          index > 0 ? 'text-right' : ''
                        }`}
                      >

                        {heading}

                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody>

                  {classResults.map((item) => (

                    <tr
                      key={item.code}
                      className="border-b border-[#DCE5ED] hover:bg-[#F7F6F2]"
                    >

                      <th
                        scope="row"
                        className="px-6 py-5 font-medium"
                      >

                        <span className="mr-3 text-xs font-semibold text-[#526D82]">
                          {item.code.toUpperCase()}
                        </span>

                        {item.name}

                      </th>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatPercentage(item.result?.precision)}
                      </td>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatPercentage(item.result?.recall)}
                      </td>

                      <td className="px-6 py-5 text-right font-medium tabular-nums">
                        {formatPercentage(item.result?.['f1-score'])}
                      </td>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatCount(item.result?.support)}
                      </td>

                    </tr>

                  ))}

                  {summaryRows.map(([label, row]) => (

                    <tr
                      key={label}
                      className="border-b border-[#DCE5ED] bg-[#EAF0F5] font-medium last:border-0"
                    >

                      <th
                        scope="row"
                        className="px-6 py-5 text-left"
                      >
                        {label}
                      </th>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatPercentage(row.precision)}
                      </td>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatPercentage(row.recall)}
                      </td>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatPercentage(row['f1-score'])}
                      </td>

                      <td className="px-6 py-5 text-right tabular-nums">
                        {formatCount(row.support)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <p className="mt-4 text-xs leading-6 text-[#64748B]">

              Support is the number of actual test
              images per class. Macro averaging assigns
              equal weight to each class; weighted
              averaging accounts for class support.

              {balancedTestSet && (
                <>
                  {' '}
                  Both averages coincide when every
                  class has equal support.
                </>
              )}

            </p>

          </div>

        </section>

        {/* EXPERIMENTAL FINDINGS */}

        <section className="mt-16 border-t border-[#DCE5ED] pt-12 lg:mt-20">

          <SectionHeading
            label="05 / Experimental findings"
            title="Interpreting the baseline results"
            description="Key observations derived from the recorded classification report and training history."
          />

          <div className="mt-8 grid gap-7 lg:grid-cols-2">

            <Finding
              number="01"
              title="Baseline classification performance"
            >

              <p>

                {accuracy !== null
                  ? `The selected checkpoint achieved ${formatPercentage(accuracy)} test accuracy, correctly classifying approximately ${formatCount(correctPredictions)} of ${formatCount(testSupport)} held-out images.`
                  : 'Test accuracy is currently unavailable.'}

              </p>

              <p className="mt-3">

                {macroAverage
                  ? `The macro F1-score of ${formatPercentage(macroAverage['f1-score'])} provides a complementary measure of performance across all four categories.`
                  : 'Macro-averaged results are unavailable.'}

              </p>

            </Finding>

            <Finding
              number="02"
              title="Differences between lesion categories"
            >

              <p>

                {strongestClass && weakestClass
                  ? `${strongestClass.name} achieved the highest F1-score (${formatPercentage(strongestClass.result['f1-score'])}), while ${weakestClass.name} recorded the lowest (${formatPercentage(weakestClass.result['f1-score'])}).`
                  : 'Class-wise F1-scores are currently unavailable.'}

              </p>

              <p className="mt-3">
                Aggregate accuracy therefore does not
                fully represent the model's performance
                across individual lesion categories.
              </p>

            </Finding>

            <Finding
              number="03"
              title="Recall and classification errors"
            >

              <p>

                {lowestRecallClass
                  ? `${lowestRecallClass.name} recorded the lowest recall at ${formatPercentage(lowestRecallClass.result.recall)}.`
                  : 'Class-wise recall measurements are unavailable.'}

                {lowestRecallMissed !== null && (
                  <>
                    {' '}
                    Approximately {lowestRecallMissed} of{' '}
                    {lowestRecallSupport} actual samples
                    were incorrectly classified.
                  </>
                )}

              </p>

              <p className="mt-3">
                Improving class-specific recall is an
                important objective for subsequent
                experiments.
              </p>

            </Finding>

            <Finding
              number="04"
              title="Training and generalisation"
            >

              <p>

                {finalAccuracyGap !== null
                  ? `Final training accuracy reached ${formatPercentage(finalEpoch.accuracy)}, compared with ${formatPercentage(finalEpoch.val_accuracy)} validation accuracy. The training-minus-validation gap was ${(finalAccuracyGap * 100).toFixed(2)} percentage points.`
                  : 'Training and validation measurements are unavailable.'}

              </p>

              <p className="mt-3">

                {bestValidationAccuracy
                  ? `Peak validation accuracy occurred at epoch ${bestValidationAccuracy.epoch} (${formatPercentage(bestValidationAccuracy.val_accuracy)}).`
                  : ''}

                {' '}

                These observations motivate further
                investigation of generalisation and
                potential overfitting, rather than
                establishing its cause.

              </p>

            </Finding>

          </div>

          <div className="mt-7 border-l-2 border-[#7896AD] bg-[#EAF0F5] p-6 lg:p-7">

            <div className="grid items-center gap-6 lg:grid-cols-[1.5fr_1fr]">

              <div>

                <p className="section-label">
                  Quantitative and qualitative evaluation
                </p>

                <h3 className="mt-3 text-[25px]">
                  Accuracy alone is not sufficient
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  Grad-CAM complements numerical metrics
                  by revealing spatial contributions
                  associated with predictions. A focused
                  activation map does not establish
                  classification correctness or
                  clinically meaningful reasoning.
                </p>

              </div>

              <div className="lg:text-right">

                <Link
                  to="/explainability"
                  className="inline-flex items-center gap-2 rounded-md border border-[#A9BBCB] bg-white px-5 py-3 text-sm font-medium hover:bg-[#F7F6F2]"
                >

                  Explore comparative case studies

                  <ArrowRight size={16} />

                </Link>

              </div>

            </div>

          </div>

        </section>

        {/* METRIC DEFINITIONS */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="06 / Evaluation methodology"
            title="Understanding the evaluation metrics"
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {[
              [
                'Accuracy',
                'Correct / Total',
                'Overall proportion of correct classifications.'
              ],
              [
                'Precision',
                'TP / (TP + FP)',
                'Correct predictions among samples predicted as a class.'
              ],
              [
                'Recall',
                'TP / (TP + FN)',
                'Correctly identified samples among actual class members.'
              ],
              [
                'F1-score',
                '2PR / (P + R)',
                'Harmonic mean of precision and recall.'
              ]
            ].map(([title, formula, description]) => (

              <article
                key={title}
                className="research-panel"
              >

                <h3 className="text-[23px]">
                  {title}
                </h3>

                <div className="mt-4 border border-[#DCE5ED] bg-[#F7F6F2] px-3 py-4 text-center font-serif text-[17px]">

                  {formula}

                </div>

                <p className="mt-4 text-xs leading-6 text-[#526D82]">
                  {description}
                </p>

              </article>

            ))}

          </div>

          <p className="mt-5 text-xs leading-6 text-[#64748B]">
            TP: true positives. FP: false positives.
            FN: false negatives. P: precision.
            R: recall. Class-specific metrics use
            a one-versus-rest interpretation.
          </p>

        </section>

        {/* EXPERIMENTAL CONFIGURATION */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="07 / Experimental reproducibility"
            title="Model and training configuration"
            description="Documented settings used for the Review 1 baseline experiment."
          />

          <div className="mt-8 rounded-lg border border-[#DCE5ED] bg-white p-6 lg:p-8">

            <dl className="grid gap-x-12 lg:grid-cols-2">

              {configuration.map(([label, value]) => (

                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-3 border-b border-[#DCE5ED] py-4 text-sm"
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

          </div>

          <p className="mt-4 text-xs leading-6 text-[#64748B]">
            These values document the initial
            experimental configuration and are not
            obtained through live model introspection.
          </p>

          <Link
            to="/research"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
          >

            View dataset preparation and methodology

            <ArrowRight size={15} />

          </Link>

        </section>

        {/* LIMITATIONS */}

        <section className="mt-16 grid gap-10 border-t border-[#DCE5ED] pt-12 lg:mt-20 lg:grid-cols-[1fr_1.5fr] lg:gap-16">

          <div>

            <p className="section-label">
              08 / Evaluation limitations
            </p>

            <h2 className="mt-4 text-[34px]">
              Scope of the current findings
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#526D82]">
              The baseline establishes an experimental
              reference point, not a clinically validated
              diagnostic system.
            </p>

          </div>

          <div className="space-y-6">

            {[
              [
                'Restricted dataset scope',
                'The experiment uses 2,000 balanced images from four selected HAM10000 categories. Results do not establish performance across the complete dataset or real-world disease prevalence.'
              ],
              [
                'Internal evaluation',
                'Lesion-level grouping prevents shared lesion identifiers across partitions. Patient-level independence and external dataset generalisation have not been established.'
              ],
              [
                'Uncalibrated classification scores',
                'Model outputs have not undergone probability calibration and should not be interpreted as diagnostic probabilities.'
              ],
              [
                'Clinical and explainability limitations',
                'The model has not been clinically validated. Grad-CAM represents relative spatial contributions, not verified lesion boundaries or medical reasoning.'
              ]
            ].map(([title, description]) => (

              <article
                key={title}
                className="border-b border-[#DCE5ED] pb-6 last:border-0 last:pb-0"
              >

                <h3 className="text-[23px]">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#526D82]">
                  {description}
                </p>

              </article>

            ))}

          </div>

        </section>

        {/* RESEARCH PROGRESSION */}

        <section className="mt-16 lg:mt-20">

          <SectionHeading
            label="09 / Research progression"
            title="From baseline to extended evaluation"
            description="Implemented experimental work and proposed directions for the next research phase."
          />

          <div className="mt-8 grid gap-7 lg:grid-cols-2">

            <article className="research-panel">

              <p className="section-label">
                Review 1 / Implemented
              </p>

              <h3 className="mt-4 text-[27px]">
                Baseline and Grad-CAM
              </h3>

              <div className="mt-6 space-y-4">

                {[
                  'Balanced four-class dataset preparation and lesion-level partitioning.',
                  'ResNet-50 transfer-learning baseline with a frozen feature extraction backbone.',
                  'Held-out test evaluation and class-wise performance analysis.',
                  'Grad-CAM visual explanations and comparative error analysis.',
                  'Interactive research interface with live classification.'
                ].map((item, index) => (

                  <div
                    key={item}
                    className="flex items-start gap-4"
                  >

                    <span className="font-serif text-lg text-[#526D82]">
                      0{index + 1}
                    </span>

                    <p className="text-sm leading-7 text-[#526D82]">
                      {item}
                    </p>

                  </div>

                ))}

              </div>

            </article>

            <article className="rounded-lg border border-[#DCE5ED] bg-[#EAF0F5] p-6 lg:p-7">

              <p className="section-label">
                Review 2 / Proposed
              </p>

              <h3 className="mt-4 text-[27px]">
                Improving the baseline
              </h3>

              <div className="mt-6 space-y-4">

                {[
                  'Expand the four-class experimental dataset with appropriate class-imbalance handling.',
                  'Investigate controlled fine-tuning of the pretrained ResNet-50 backbone.',
                  'Compare model improvements using a fixed evaluation protocol without tuning on test results.',
                  'Investigate SHAP-based explanations alongside Grad-CAM.',
                  'Assess generalisation, calibration and class-specific error patterns.'
                ].map((item, index) => (

                  <div
                    key={item}
                    className="flex items-start gap-4"
                  >

                    <span className="font-serif text-lg text-[#526D82]">
                      0{index + 1}
                    </span>

                    <p className="text-sm leading-7 text-[#526D82]">
                      {item}
                    </p>

                  </div>

                ))}

              </div>

              <p className="mt-6 border-t border-[#C6D3DF] pt-4 text-xs leading-6 text-[#526D82]">
                Proposed experiments are not included
                in the current reported performance.
              </p>

            </article>

          </div>

        </section>

        {/* RESEARCH DISCLAIMER */}

        <section className="mt-10 border-l-2 border-[#7896AD] bg-[#EAF0F5] p-6">

          <p className="section-label">
            Research use only
          </p>

          <p className="mt-3 text-sm leading-7 text-[#526D82]">
            DermaXAI is an academic research prototype.
            Reported performance reflects the defined
            experimental dataset and evaluation protocol.
            The system is not intended for clinical
            diagnosis or treatment decisions.
          </p>

        </section>

        {/* PAGE NAVIGATION */}

        <section className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[#DCE5ED] pt-8">

          <div>

            <h3 className="text-2xl">
              From results to methodology
            </h3>

            <p className="mt-3 text-sm text-[#526D82]">
              Explore the experimental design and
              visual interpretation of predictions.
            </p>

          </div>

          <div className="flex flex-wrap gap-4">

            <Link
              to="/explainability"
              className="inline-flex items-center gap-2 rounded-md border border-[#A9BBCB] bg-white px-5 py-3 text-sm font-medium hover:bg-[#EAF0F5]"
            >

              Explainability

              <ArrowRight size={16} />

            </Link>

            <Link
              to="/research"
              className="inline-flex items-center gap-2 rounded-md bg-[#142D4E] px-5 py-3 text-sm font-medium text-white hover:bg-[#29496D]"
            >

              Research methodology

              <ArrowRight size={16} />

            </Link>

          </div>

        </section>

      </div>

    </div>
  )
}
