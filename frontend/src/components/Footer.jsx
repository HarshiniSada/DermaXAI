
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-[#DCE5ED] bg-[#F7F6F2]">

      <div className="page-container py-14">

        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">

          {/* Project identity */}
          <div>
            <div className="font-serif text-3xl font-semibold tracking-tight text-[#142D4E]">
              DermaXAI
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#526D82]">
              Explainable deep learning for dermoscopic
              image classification and visual model
              interpretation.
            </p>

            <div className="mt-5 text-sm leading-relaxed text-[#526D82]">
              <p>Department of Computer Science and Engineering</p>
              <p>GITAM University, Hyderabad</p>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#142D4E]">
              Explore
            </p>

            <div className="flex flex-col items-start gap-3 text-sm text-[#526D82]">
              <Link to="/analysis" className="hover:text-[#142D4E]">
                Image Analysis
              </Link>

              <Link to="/explainability" className="hover:text-[#142D4E]">
                Explainability
              </Link>

              <Link to="/performance" className="hover:text-[#142D4E]">
                Model Performance
              </Link>

              <Link to="/research" className="hover:text-[#142D4E]">
                Research Methodology
              </Link>
            </div>
          </div>

          {/* Research information */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#142D4E]">
              Research Framework
            </p>

            <div className="space-y-3 text-sm text-[#526D82]">
              <p>HAM10000 Dataset</p>
              <p>ResNet-50</p>
              <p>Grad-CAM</p>
              <p>Capstone Project · 2026–2027</p>
            </div>
          </div>

        </div>

        {/* Bottom section */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#DCE5ED] pt-6 md:flex-row md:items-center md:justify-between">

          <p className="text-xs text-[#526D82]">
            © 2026 DermaXAI · Academic Research Project
          </p>

          <p className="max-w-lg text-xs leading-relaxed text-[#526D82]">
            For research and educational purposes only.
            Not intended for clinical diagnosis or medical
            decision-making.
          </p>

        </div>

      </div>

    </footer>
  )
}
