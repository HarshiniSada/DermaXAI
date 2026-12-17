import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

import ImageComparison from '../components/ImageComparison'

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

export default function Home() {
  return (
    <div className="bg-[#F7F6F2] text-[#142D4E]">

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="page-container py-16 lg:py-20">

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.08fr] lg:gap-16">

          {/* Product introduction */}

          <div>

            <p className="section-label">
              AI-Powered Clinical Decision Support System
            </p>

            <h1 className="mt-6 font-serif text-[32px] font-semibold leading-[1.15] tracking-[-0.035em] text-[#142D4E] sm:text-[40px] xl:text-[46px]">
              Explainable Multimodal Deep Learning for
              Skin Cancer Diagnosis in Healthcare
            </h1>

            <p className="mt-7 max-w-xl text-[16px] leading-[1.85] text-[#526D82]">
              DermaXAI is an AI-powered clinical decision support application that combines deep learning and explainable artificial intelligence for dermoscopic skin lesion classification and visual interpretation.
            </p>

            
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">

              <Link
                to="/analysis"
                className="inline-flex items-center gap-3 rounded-md bg-[#142D4E] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#29496D]"
              >
                Start analysis
                <ArrowRight size={18} />
              </Link>

            </div>

            <p className="mt-7 text-xs leading-6 text-[#64748B]">
              Experimental prototype. 
              not a substitute for professional medical evaluation.
            </p>

          </div>

          {/* Interactive image comparison */}

          <figure className="w-full">

            <ImageComparison />

            <figcaption className="mt-4 text-[13px] italic leading-6 text-[#526D82]">
              Compare the original dermoscopic image
              with the AI-generated Grad-CAM overlay
              to explore which regions influenced
              the prediction.
            </figcaption>

            <p className="mt-2 text-xs leading-6 text-[#64748B]">
              Drag the divider to compare the two views.
              Highlighted regions do not represent
              confirmed lesion boundaries.
            </p>

          </figure>

        </div>

      </section>

      {/* ======================================
          CLASSIFICATION SCOPE
      ====================================== */}

      <section className="border-t border-[#DCE5ED]">

        <div className="page-container section-spacing">

          <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">

            <div>

              <p className="section-label">
                Classification scope
              </p>

              <h2 className="mt-4 text-4xl text-[#142D4E]">
                Four lesion categories
              </h2>

              <p className="mt-6 max-w-md leading-8 text-[#526D82]">
                DermaXAI generates image-based predictions
                across four supported skin lesion categories.
              </p>

              <p className="mt-4 max-w-md text-sm leading-7 text-[#526D82]">
                Predictions are limited to these categories
                and do not provide a comprehensive assessment
                of skin conditions.
              </p>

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

        </div>

      </section>

    </div>
  )
}