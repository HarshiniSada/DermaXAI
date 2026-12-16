import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

import ImageComparison from '../components/ImageComparison'

const statistics = [
  {
    value: '2,000',
    label: 'Experimental images',
  },
  {
    value: '4',
    label: 'Lesion categories',
  },
  {
    value: '63.67%',
    label: 'Baseline test accuracy',
  },
  {
    value: '12',
    label: 'Grad-CAM visualisations',
  },
]

const researchAreas = [
  {
    number: '01',
    title: 'Image classification',
    description:
      'Generate a model prediction from a dermoscopic image and examine the classification scores across four lesion categories.',
    link: '/analysis',
    action: 'Explore image analysis',
  },
  {
    number: '02',
    title: 'Visual explainability',
    description:
      'Investigate the spatial contributions associated with model predictions through Grad-CAM and individual test-sample visualisations.',
    link: '/explainability',
    action: 'Explore visual explanations',
  },
  {
    number: '03',
    title: 'Experimental evaluation',
    description:
      'Examine baseline performance, training behaviour and classification errors using the held-out experimental test set.',
    link: '/performance',
    action: 'View experimental results',
  },
]

const classes = [
  {
    code: 'MEL',
    name: 'Melanoma',
    type: 'Malignant',
  },
  {
    code: 'NV',
    name: 'Melanocytic Nevi',
    type: 'Benign',
  },
  {
    code: 'BCC',
    name: 'Basal Cell Carcinoma',
    type: 'Malignant',
  },
  {
    code: 'BKL',
    name: 'Benign Keratosis-like Lesions',
    type: 'Benign',
  },
]

const workflow = [
  {
    number: '01',
    title: 'Dataset',
    description: 'HAM10000',
  },
  {
    number: '02',
    title: 'Preparation',
    description: 'Sampling and preprocessing',
  },
  {
    number: '03',
    title: 'Classification',
    description: 'ResNet-50',
  },
  {
    number: '04',
    title: 'Interpretation',
    description: 'Grad-CAM',
  },
  {
    number: '05',
    title: 'Evaluation',
    description: 'Experimental assessment',
  },
]

export default function Home() {
  return (
    <div className="bg-[#F7F6F2] text-[#142D4E]">

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="page-container py-16 lg:py-20">

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.08fr] lg:gap-16">

          {/* Research introduction */}

          <div>

            <p className="section-label">
              Undergraduate Research · 2026–2027
            </p>

            <h1 className="mt-6 font-serif text-[42px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#142D4E] sm:text-[52px] xl:text-[64px]">
              Understanding
              <br className="hidden xl:block" />
              {' '}skin lesion
              <br className="hidden xl:block" />
              {' '}predictions.
            </h1>

            <p className="mt-7 max-w-xl text-[16px] leading-[1.85] text-[#526D82]">
              DermaXAI is an academic research platform
              investigating dermoscopic image classification
              and the visual features associated with
              deep learning predictions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">

              <Link
                to="/analysis"
                className="inline-flex items-center gap-3 rounded-md bg-[#142D4E] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#29496D]"
              >
                Explore analysis
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/research"
                className="inline-flex items-center gap-2 border-b border-[#526D82] py-2 text-sm font-medium text-[#142D4E] transition-colors hover:text-[#526D82]"
              >
                Research methodology
                <ArrowUpRight size={16} />
              </Link>

            </div>

            <p className="mt-7 text-xs leading-6 text-[#64748B]">
              Academic research prototype. Not intended
              for clinical diagnosis.
            </p>

          </div>

          {/* Interactive research visualisation */}

          <figure className="w-full">

            <ImageComparison />

            <figcaption className="mt-4 text-[13px] italic leading-6 text-[#526D82]">

              <span className="font-semibold text-[#142D4E]">
                Figure 01.
              </span>
              {' '}

              Dermoscopic image and its corresponding
              Grad-CAM activation overlay from the held-out
              experimental test set. Highlighted regions
              indicate positive contributions to the predicted
              class, not confirmed lesion boundaries.

            </figcaption>

            <p className="mt-2 text-xs text-[#64748B]">
              Drag the divider to compare the two views.
            </p>

          </figure>

        </div>

      </section>

      {/* ======================================
          EXPERIMENTAL STATISTICS
      ====================================== */}

      <section className="border-y border-[#DCE5ED]">

        <div className="page-container py-9 lg:py-10">

          <div className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">

            {statistics.map((stat, index) => (
              <div
                key={stat.label}
                className={`px-4 sm:px-7 ${
                  index === 0 ? 'lg:pl-0' : ''
                } ${
                  index % 2 !== 0
                    ? 'border-l border-[#DCE5ED]'
                    : ''
                } ${
                  index === 2
                    ? 'lg:border-l lg:border-[#DCE5ED]'
                    : ''
                }`}
              >

                <p className="font-serif text-[38px] font-semibold leading-none tracking-tight text-[#142D4E] lg:text-[46px]">
                  {stat.value}
                </p>

                <p className="mt-3 text-sm leading-6 text-[#526D82]">
                  {stat.label}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ======================================
          EXPLORE THE RESEARCH
      ====================================== */}

      <section className="page-container section-spacing">

        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-16">

          <div>

            <p className="section-label">
              Research focus
            </p>

            <h2 className="mt-4 text-4xl leading-tight text-[#142D4E] lg:text-[42px]">
              Classification beyond prediction
            </h2>

          </div>

          <p className="max-w-lg text-[15px] leading-7 text-[#526D82] lg:border-l lg:border-[#DCE5ED] lg:pl-8">
            Explore the implemented model through live
            classification, visual interpretation and
            experimental evaluation.
          </p>

        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3">

          {researchAreas.map((area) => (
            <article
              key={area.number}
              className="flex flex-col border-t border-[#DCE5ED] pt-7"
            >

              <span className="font-serif text-2xl text-[#526D82]">
                {area.number}
              </span>

              <h3 className="mt-5 text-2xl text-[#142D4E]">
                {area.title}
              </h3>

              <p className="mt-4 flex-1 text-sm leading-7 text-[#526D82]">
                {area.description}
              </p>

              <Link
                to={area.link}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#142D4E] hover:underline"
              >
                {area.action}
                <ArrowRight size={15} />
              </Link>

            </article>
          ))}

        </div>

      </section>

      {/* ======================================
          EXPERIMENTAL FRAMEWORK
      ====================================== */}

      <section className="border-y border-[#DCE5ED] bg-[#EAF0F5]">

        <div className="page-container section-spacing">

          <p className="section-label">
            Experimental framework
          </p>

          <h2 className="mt-4 text-4xl text-[#142D4E]">
            From data to interpretation
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-[#526D82]">
            Five stages connect the source dataset to
            the classification model, visual explanations
            and experimental findings.
          </p>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">

            {workflow.map((step, index) => (
              <div
                key={step.number}
                className="relative border-t border-[#A9BBCB] pt-6"
              >

                <div className="flex items-center justify-between gap-3">

                  <p className="text-xs font-semibold tracking-widest text-[#526D82]">
                    STEP {step.number}
                  </p>

                  {index < workflow.length - 1 && (
                    <ArrowRight
                      size={17}
                      className="hidden text-[#7894AA] lg:block"
                      aria-hidden="true"
                    />
                  )}

                </div>

                <h3 className="mt-4 text-xl text-[#142D4E]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#526D82]">
                  {step.description}
                </p>

              </div>
            ))}

          </div>

          <Link
            to="/research"
            className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-[#142D4E] hover:underline"
          >
            Explore the complete methodology
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

      {/* ======================================
          CLASSIFICATION SCOPE
      ====================================== */}

      <section className="page-container section-spacing">

        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">

          <div>

            <p className="section-label">
              Classification scope
            </p>

            <h2 className="mt-4 text-4xl text-[#142D4E]">
              Four lesion categories
            </h2>

            <p className="mt-6 max-w-md leading-8 text-[#526D82]">
              The current baseline investigates four
              selected diagnostic categories from the
              HAM10000 dermoscopic image dataset.
            </p>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#526D82]">
              Predictions are restricted to these categories
              and should not be interpreted as a comprehensive
              assessment of skin conditions.
            </p>

            <Link
              to="/research"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#142D4E] hover:underline"
            >
              View dataset and experimental scope
              <ArrowRight size={15} />
            </Link>

          </div>

          <div className="border-t border-[#DCE5ED]">

            {classes.map((item) => (
              <div
                key={item.code}
                className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#DCE5ED] py-6 sm:grid-cols-[55px_minmax(0,1fr)_auto] sm:gap-4"
              >

                <span className="text-xs font-semibold tracking-wider text-[#526D82]">
                  {item.code}
                </span>

                <h3 className="text-lg text-[#142D4E] sm:text-xl">
                  {item.name}
                </h3>

                <span className="text-xs text-[#526D82]">
                  {item.type}
                </span>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ======================================
          RESEARCH PROGRESS
      ====================================== */}

      <section className="border-t border-[#DCE5ED] bg-white">

        <div className="page-container py-16 lg:py-20">

          <div className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-16">

            <div>

              <p className="section-label">
                Research progress
              </p>

              <h2 className="mt-4 text-3xl leading-tight text-[#142D4E] lg:text-[38px]">
                From baseline to extended research
              </h2>

            </div>

            <p className="max-w-lg text-sm leading-7 text-[#526D82]">
              The project progresses through an implemented
              baseline phase and a proposed extended
              research phase.
            </p>

          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">

            {/* Review 1 */}

            <div className="border-t-2 border-[#142D4E] pt-7">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <p className="section-label">
                  Review 1
                </p>

                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#526D82]">

                  <span className="h-2 w-2 rounded-full bg-[#527A68]" />

                  Implemented

                </span>

              </div>

              <h3 className="mt-5 text-[27px] text-[#142D4E]">
                Baseline classification and Grad-CAM
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#526D82]">
                ResNet-50 training, held-out evaluation,
                Grad-CAM visualisations and integration
                into the interactive research interface.
              </p>

            </div>

            {/* Review 2 */}

            <div className="border-t-2 border-[#B7C8D5] pt-7">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <p className="section-label">
                  Review 2
                </p>

                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#526D82]">

                  <span className="h-2 w-2 rounded-full border border-[#7894AA]" />

                  Proposed

                </span>

              </div>

              <h3 className="mt-5 text-[27px] text-[#142D4E]">
                Model refinement and comparative explainability
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#526D82]">
                Further model optimisation, expanded dataset
                evaluation and investigation of complementary
                explanations using SHAP.
              </p>

            </div>

          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-[#DCE5ED] pt-7">

            <p className="max-w-2xl text-xs leading-6 text-[#64748B]">
              The current experimental results represent
              an academic baseline. Proposed research
              directions are not presented as completed
              implementations.
            </p>

            <Link
              to="/research"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#142D4E] hover:underline"
            >
              View research progress and limitations
              <ArrowRight size={16} />
            </Link>

          </div>

        </div>

      </section>

    </div>
  )
}