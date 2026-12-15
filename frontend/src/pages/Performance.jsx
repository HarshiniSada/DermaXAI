import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

import {
  Activity,
  Target,
  Crosshair,
  TrendingUp,
  BarChart3,
  Grid3X3,
  Cpu,
  Database,
  Clock,
  Info,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Download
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
  { code: 'bkl', name: 'Benign Keratosis-like Lesions' },
]

const configuration = [
  ['Architecture', 'ResNet-50'],
  ['Pretrained weights', 'ImageNet'],
  ['Dataset', 'HAM10000'],
  ['Planned dataset size', '2,000 images'],
  ['Classification categories', '4'],
  ['Input dimensions', '224 × 224 × 3'],
  ['Batch size', '16'],
  ['Initial epochs', '5'],
  ['Optimizer', 'Adam'],
  ['Learning rate', '0.001'],
  ['Loss function', 'Sparse Categorical Crossentropy'],
  ['Training strategy', 'Transfer Learning'],
]

function formatPercentage(value) {

  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const number = Number(value)

  return Number.isFinite(number)
    ? `${(number * 100).toFixed(2)}%`
    : '—'
}

function formatNumber(value) {

  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const number = Number(value)

  return Number.isFinite(number)
    ? number.toFixed(4)
    : '—'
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

    return String(rowLabel).toLowerCase() ===
      label.toLowerCase()

  })
}

function TrainingChart({
  title,
  description,
  data,
  trainingKey,
  validationKey,
  percentage = false
}) {

  return (

    <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
          <BarChart3 size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

      </div>

      {data.length > 0 ? (

        <div className="mt-8 h-72 w-full">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10
              }}
            >

              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="epoch"
                tick={{ fontSize: 12 }}
                label={{
                  value: 'Epoch',
                  position: 'insideBottom',
                  offset: -5
                }}
              />

              <YAxis
                tick={{ fontSize: 12 }}
                domain={percentage ? [0, 1] : [0, 'auto']}
                tickFormatter={(value) =>
                  percentage
                    ? `${Math.round(value * 100)}%`
                    : value.toFixed(2)
                }
              />

              <Tooltip
                formatter={(value) =>
                  percentage
                    ? formatPercentage(value)
                    : formatNumber(value)
                }
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0'
                }}
              />

              <Legend verticalAlign="top" />

              <Line
                type="monotone"
                dataKey={trainingKey}
                name="Training"
                stroke="#0F766E"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 7 }}
              />

              <Line
                type="monotone"
                dataKey={validationKey}
                name="Validation"
                stroke="#818CF8"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 7 }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      ) : (

        <div className="relative mt-8 flex h-64 items-center justify-center rounded-xl border border-slate-100 bg-slate-50">

          <div className="absolute inset-5 flex flex-col justify-between">

            {[1, 2, 3, 4, 5].map((item) => (

              <div
                key={item}
                className="border-t border-dashed border-slate-200"
              />

            ))}

          </div>

          <div className="relative rounded-xl border border-slate-200 bg-white px-6 py-5 text-center shadow-sm">

            <BarChart3
              size={30}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="text-sm font-semibold text-slate-600">
              Training data pending
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Graph available after model training
            </p>

          </div>

        </div>

      )}

    </section>

  )
}

export default function Performance() {

  const [evaluation, setEvaluation] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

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

            accuracy: Number(row.accuracy),

            val_accuracy: Number(row.val_accuracy),

            loss: Number(row.loss),

            val_loss: Number(row.val_loss)

          })
        )

      setHistory(formattedHistory)

      setLastUpdated(new Date())

    } catch (error) {

      setError(getApiError(error))

    } finally {

      setLoading(false)

    }

  }

  useEffect(() => {
    loadPerformance()
  }, [])

  const report =
    evaluation?.classification_report || []

  const testMetrics =
    evaluation?.metrics || []

  const macroAverage =
    getReportRow(report, 'macro avg')

  const accuracyMetric = testMetrics.find(
    (row) =>
      String(row.metric ?? row.Metric ?? '')
        .toLowerCase()
        .includes('accuracy')
  )

  const accuracy =
    testMetrics[0]?.test_accuracy ??
    testMetrics[0]?.accuracy ??
    accuracyMetric?.value ??
    accuracyMetric?.Value ??
    getReportRow(report, 'accuracy')?.precision

  const metrics = [

    {
      title: 'Test Accuracy',
      icon: Target,
      value: accuracy,
      description: 'Overall correct classifications'
    },

    {
      title: 'Precision',
      icon: Crosshair,
      value: macroAverage?.precision,
      description: 'Macro-averaged precision'
    },

    {
      title: 'Recall',
      icon: Activity,
      value: macroAverage?.recall,
      description: 'Macro-averaged recall'
    },

    {
      title: 'F1-Score',
      icon: TrendingUp,
      value: macroAverage?.['f1-score'],
      description: 'Macro-averaged F1-score'
    }

  ]

  return (

    <main className="min-h-screen bg-[#F8FAFC]">

      {/* Page Header */}

      <section className="border-b border-teal-100 bg-[#F0F9F8]">

        <div className="mx-auto max-w-7xl px-6 py-14">

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-widest text-teal-700">

              <Activity size={19} />

              MODEL EVALUATION & ANALYTICS

            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#102C3C] md:text-5xl">

              Model Performance

            </h1>

            <p className="mt-4 max-w-2xl leading-7 text-slate-600">

              Explore classification performance,
              training behaviour and evaluation metrics
              on the held-out test dataset.

            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">

              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                  error
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : evaluation?.available
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}
              >

                {loading ? (

                  <Loader2
                    size={15}
                    className="animate-spin"
                  />

                ) : error ? (

                  <AlertCircle size={15} />

                ) : evaluation?.available ? (

                  <CheckCircle2 size={15} />

                ) : (

                  <Clock size={15} />

                )}

                {loading
                  ? 'Loading Results'
                  : error
                  ? 'Unable to Retrieve Results'
                  : evaluation?.available
                  ? 'Evaluation Results Available'
                  : 'Awaiting Model Evaluation'}

              </span>

              <button
                onClick={loadPerformance}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-teal-200 bg-white px-4 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50"
              >

                <RefreshCw
                  size={15}
                  className={loading ? 'animate-spin' : ''}
                />

                Refresh Results

              </button>

            </div>

            {lastUpdated && (

              <p className="mt-4 text-xs text-slate-500">

                Last refreshed: {lastUpdated.toLocaleTimeString()}

              </p>

            )}

          </motion.div>

        </div>

      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">

        {/* API Error */}

        {error && (

          <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">

            <AlertCircle size={22} className="shrink-0" />

            {error}

          </div>

        )}

        {/* Metric Cards */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {metrics.map((metric, index) => (

            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >

              <div className="flex items-center justify-between">

                <div className="rounded-xl bg-teal-50 p-3 text-teal-700">

                  <metric.icon size={23} />

                </div>

                <span className="text-xs text-slate-400">

                  {metric.value != null
                    ? 'Evaluated'
                    : 'Pending'}

                </span>

              </div>

              <p className="mt-6 text-sm font-semibold text-slate-500">

                {metric.title}

              </p>

              <h2 className="mt-2 text-4xl font-extrabold text-[#102C3C]">

                {formatPercentage(metric.value)}

              </h2>

              <p className="mt-3 text-xs leading-5 text-slate-400">

                {metric.description}

              </p>

            </motion.div>

          ))}

        </div>

        {/* Training Summary */}

        {history.length > 0 && (

          <section className="grid gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-6 sm:grid-cols-3">

            <div>

              <p className="text-xs font-semibold text-teal-700">
                COMPLETED EPOCHS
              </p>

              <h3 className="mt-2 text-2xl font-extrabold">
                {history.length}
              </h3>

            </div>

            <div>

              <p className="text-xs font-semibold text-teal-700">
                FINAL TRAINING ACCURACY
              </p>

              <h3 className="mt-2 text-2xl font-extrabold">

                {formatPercentage(
                  history[history.length - 1].accuracy
                )}

              </h3>

            </div>

            <div>

              <p className="text-xs font-semibold text-teal-700">
                BEST VALIDATION ACCURACY
              </p>

              <h3 className="mt-2 text-2xl font-extrabold">

                {formatPercentage(
                  Math.max(
                    ...history.map(
                      (row) => row.val_accuracy
                    )
                  )
                )}

              </h3>

            </div>

          </section>

        )}

        {/* Interactive Training Charts */}

        <div className="grid gap-6 lg:grid-cols-2">

          <TrainingChart
            title="Training & Validation Accuracy"
            description="Classification accuracy across epochs"
            data={history}
            trainingKey="accuracy"
            validationKey="val_accuracy"
            percentage={true}
          />

          <TrainingChart
            title="Training & Validation Loss"
            description="Model optimisation across epochs"
            data={history}
            trainingKey="loss"
            validationKey="val_loss"
          />

        </div>

        {/* Confusion Matrix */}

        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-4">

              <div className="rounded-xl bg-teal-50 p-3 text-teal-700">

                <Grid3X3 size={25} />

              </div>

              <div>

                <h2 className="text-xl font-bold">
                  Confusion Matrix
                </h2>

                <p className="mt-1 text-sm text-slate-500">

                  Actual versus predicted lesion categories

                </p>

              </div>

            </div>

            {evaluation?.confusion_matrix && (

              <a
                href={getImageUrl(
                  evaluation.confusion_matrix
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-700"
              >

                <Download size={18} />

                Open Full Image

              </a>

            )}

          </div>

          {evaluation?.confusion_matrix ? (

            <div className="mt-8 flex justify-center">

              <img
                src={getImageUrl(
                  evaluation.confusion_matrix
                )}
                alt="Model evaluation confusion matrix"
                className="w-full max-w-2xl rounded-2xl object-contain"
              />

            </div>

          ) : (

            <div className="mx-auto mt-10 max-w-lg">

              <p className="mb-4 text-center text-sm font-semibold text-slate-500">

                Predicted Class

              </p>

              <div className="grid grid-cols-5 gap-2">

                <div />

                {classes.map((item) => (

                  <div
                    key={item.code}
                    className="py-2 text-center text-xs font-bold text-slate-600"
                  >

                    {item.code.toUpperCase()}

                  </div>

                ))}

                {classes.map((row, rowIndex) => (

                  <div key={row.code} className="contents">

                    <div className="flex items-center justify-center text-xs font-bold text-slate-600">

                      {row.code.toUpperCase()}

                    </div>

                    {classes.map((column, columnIndex) => (

                      <div
                        key={column.code}
                        className={`flex aspect-square items-center justify-center rounded-lg border text-lg font-semibold text-slate-400 ${
                          rowIndex === columnIndex
                            ? 'border-teal-100 bg-teal-50'
                            : 'border-slate-100 bg-slate-50'
                        }`}
                      >

                        —

                      </div>

                    ))}

                  </div>

                ))}

              </div>

              <p className="mt-5 text-center text-xs text-slate-400">

                Confusion matrix available after evaluation.

              </p>

            </div>

          )}

          <p className="mt-5 text-center text-xs text-slate-500">

            Rows represent actual classes.
            Columns represent predicted classes.

          </p>

        </section>

        {/* Classification Report */}

        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

          <h2 className="text-xl font-bold">

            Class-wise Classification Report

          </h2>

          <p className="mt-2 text-sm text-slate-500">

            Detailed evaluation for each lesion category.

          </p>

          <div className="mt-6 overflow-x-auto">

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                <tr>

                  {[
                    'Class',
                    'Precision',
                    'Recall',
                    'F1-Score',
                    'Support'
                  ].map((heading) => (

                    <th key={heading} className="p-4">

                      {heading}

                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {classes.map((item) => {

                  const row =
                    getReportRow(report, item.code)

                  return (

                    <tr
                      key={item.code}
                      className="border-b border-slate-100"
                    >

                      <td className="p-4">

                        <span className="mr-3 rounded-md bg-teal-50 px-2 py-1 text-xs font-bold text-teal-700">

                          {item.code.toUpperCase()}

                        </span>

                        <span className="font-medium">

                          {item.name}

                        </span>

                      </td>

                      <td className="p-4">

                        {formatPercentage(row?.precision)}

                      </td>

                      <td className="p-4">

                        {formatPercentage(row?.recall)}

                      </td>

                      <td className="p-4">

                        {formatPercentage(row?.['f1-score'])}

                      </td>

                      <td className="p-4">

                        {row?.support != null
                          ? Math.round(Number(row.support))
                          : '—'}

                      </td>

                    </tr>

                  )

                })}

                {macroAverage && (

                  <tr className="bg-teal-50 font-semibold text-teal-900">

                    <td className="p-4">
                      Macro Average
                    </td>

                    <td className="p-4">

                      {formatPercentage(
                        macroAverage.precision
                      )}

                    </td>

                    <td className="p-4">

                      {formatPercentage(
                        macroAverage.recall
                      )}

                    </td>

                    <td className="p-4">

                      {formatPercentage(
                        macroAverage['f1-score']
                      )}

                    </td>

                    <td className="p-4">

                      {macroAverage.support != null
                        ? Math.round(Number(macroAverage.support))
                        : '—'}

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* Model Configuration */}

        <section className="rounded-3xl bg-[#102C3C] p-8 text-white">

          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-white/10 p-3 text-teal-300">

              <Cpu size={26} />

            </div>

            <div>

              <h2 className="text-xl font-bold">

                Model Configuration

              </h2>

              <p className="mt-1 text-sm text-slate-300">

                Initial experimental settings

              </p>

            </div>

          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {configuration.map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/5 p-5"
              >

                <p className="text-xs text-slate-400">

                  {label}

                </p>

                <h3 className="mt-2 font-semibold text-teal-100">

                  {value}

                </h3>

              </div>

            ))}

          </div>

        </section>

        {/* Dataset Distribution */}

        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="flex items-center gap-3">

            <Database className="text-teal-700" />

            <h2 className="text-xl font-bold">

              Planned Dataset Distribution

            </h2>

          </div>

          <p className="mt-3 text-sm text-slate-500">

            Target split of the balanced 2,000-image
            subset. Actual counts may vary due to
            lesion-level grouping.

          </p>

          <div className="mt-8 flex h-5 overflow-hidden rounded-full">

            <div className="w-[70%] bg-teal-700" />

            <div className="w-[15%] bg-teal-400" />

            <div className="w-[15%] bg-indigo-400" />

          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">

            {[
              ['Training', '1,400', '70%', 'bg-teal-700'],
              ['Validation', '300', '15%', 'bg-teal-400'],
              ['Testing', '300', '15%', 'bg-indigo-400']
            ].map(([name, count, percentage, color]) => (

              <div
                key={name}
                className="rounded-xl bg-slate-50 p-5"
              >

                <div className="flex items-center gap-2">

                  <span className={`h-3 w-3 rounded-full ${color}`} />

                  <p className="text-sm font-medium text-slate-600">

                    {name}

                  </p>

                </div>

                <h3 className="mt-3 text-2xl font-extrabold">

                  {count}

                </h3>

                <p className="mt-1 text-xs text-slate-500">

                  {percentage} of planned dataset

                </p>

              </div>

            ))}

          </div>

        </section>

        {/* Disclaimer */}

        <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-5 text-sm leading-7 text-teal-800">

          <Info size={22} className="shrink-0" />

          Evaluation metrics are retrieved from actual
          experimental results. Performance on the
          selected test dataset does not establish
          clinical reliability.

        </div>

      </div>

    </main>

  )

}

