
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ArrowRight,
  ScanLine,
  BrainCircuit,
  Activity,
  Layers3,
  Database,
  ShieldCheck,
  Microscope,
  Cpu
} from 'lucide-react'

const features = [
  {
    icon: ScanLine,
    title: 'Intelligent Classification',
    description:
      'Deep learning-powered classification of four distinct skin lesion categories using ResNet-50.',
  },
  {
    icon: BrainCircuit,
    title: 'Explainable Intelligence',
    description:
      'Understand the regions influencing model predictions through Grad-CAM visualisations.',
  },
  {
    icon: Activity,
    title: 'Transparent Performance',
    description:
      'Explore model evaluation, classification metrics and research insights.',
  },
]

const classes = [
  { code: 'MEL', name: 'Melanoma' },
  { code: 'NV', name: 'Melanocytic Nevi' },
  { code: 'BCC', name: 'Basal Cell Carcinoma' },
  { code: 'BKL', name: 'Benign Keratosis' },
]

export default function Home() {
  return (
    <main>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#F0F9F8]">

        <div className="absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-teal-200/30 blur-[120px]" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-semibold tracking-wide text-teal-700">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              EXPLAINABLE AI RESEARCH PLATFORM
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.12] tracking-tight text-[#102C3C] md:text-7xl">
              Beyond
              <br />
              prediction.
              <br />
              <span className="text-teal-700">
                Towards understanding.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              Bridging deep learning and interpretability
              through intelligent skin lesion classification
              and visual explanations of model decisions.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                to="/analysis"
                className="flex items-center gap-3 rounded-xl bg-teal-700 px-7 py-4 font-semibold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-1 hover:bg-teal-800"
              >
                Launch Analysis
                <ArrowUpRight size={20} />
              </Link>

              <Link
                to="/research"
                className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-teal-600"
              >
                Explore Research
                <ArrowRight size={18} />
              </Link>

            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
              <ShieldCheck size={18} className="text-teal-700" />
              Academic research prototype
            </div>

          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9 }}
            className="relative overflow-hidden rounded-[32px] bg-[#102C3C] p-8 text-white shadow-2xl"
          >

            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.2em] text-teal-200">
                DERMATOLOGICAL INTELLIGENCE
              </span>

              <Activity className="text-teal-300" />
            </div>

            <div className="relative my-10 flex h-64 items-center justify-center">

              <div className="absolute h-64 w-64 rounded-full border border-teal-400/20" />
              <div className="absolute h-52 w-52 rounded-full border border-teal-400/30" />
              <div className="absolute h-40 w-40 rounded-full border border-teal-400/40" />

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative flex h-32 w-32 items-center justify-center rounded-3xl border border-teal-300/40 bg-teal-400/10 shadow-2xl shadow-teal-400/20"
              >
                <Microscope size={65} className="text-teal-200" />
              </motion.div>

            </div>

            <div className="grid grid-cols-2 gap-4">

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Cpu size={22} className="mb-3 text-teal-300" />
                <p className="text-xs text-slate-300">
                  MODEL ARCHITECTURE
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  ResNet-50
                </h3>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <Layers3 size={22} className="mb-3 text-teal-300" />
                <p className="text-xs text-slate-300">
                  EXPLAINABILITY
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  Grad-CAM
                </h3>
              </div>

            </div>

          </motion.div>

        </div>
      </section>

      {/* Research Statistics */}
      <section className="border-y border-slate-200 bg-white">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 text-center md:grid-cols-4">

          {[
            ['2,000', 'Planned Image Subset'],
            ['4', 'Lesion Categories'],
            ['ResNet-50', 'Deep Learning Model'],
            ['Grad-CAM', 'Explainable AI'],
          ].map(([value, label]) => (
            <div key={label}>
              <h2 className="text-3xl font-extrabold text-teal-700">
                {value}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {label}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-24">

        <div className="mb-14 text-center">

          <p className="text-xs font-bold tracking-[0.25em] text-teal-700">
            OUR CAPABILITIES
          </p>

          <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Intelligence you can interpret.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            A research-driven approach to transparent
            and interpretable artificial intelligence.
          </p>

        </div>

        <div className="grid gap-6 md:grid-cols-3">

          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              whileHover={{ y: -6 }}
              className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-xl"
            >

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <feature.icon size={28} />
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {feature.title}
              </h3>

              <p className="mt-4 leading-7 text-slate-500">
                {feature.description}
              </p>

            </motion.div>
          ))}

        </div>
      </section>

      {/* Classification Categories */}
      <section className="bg-[#102C3C] px-6 py-20 text-white">

        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex items-center gap-4">
            <Database size={32} className="text-teal-300" />

            <div>
              <p className="text-sm text-teal-300">
                HAM10000 DATASET
              </p>
              <h2 className="mt-2 text-3xl font-bold">
                Classification categories
              </h2>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {classes.map((item) => (
              <div
                key={item.code}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10"
              >
                <p className="text-sm font-bold tracking-widest text-teal-300">
                  {item.code}
                </p>

                <h3 className="mt-3 text-lg font-semibold">
                  {item.name}
                </h3>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-10">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">

          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Derma<span className="text-teal-700">XAI</span>
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Explainable AI for Skin Lesion Classification
            </p>
          </div>

          <p className="max-w-sm text-xs leading-6 text-slate-500">
            Academic research prototype. Not intended for
            clinical diagnosis or medical decision-making.
          </p>

        </div>
      </footer>

    </main>
  )
}
