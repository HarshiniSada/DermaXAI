export default function Footer() {
  return (
    <footer className="border-t border-[#DCE5ED] bg-[#F7F6F2]">

      <div className="page-container py-8">

        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

          {/* Product identity */}
          <div>
            <div className="font-serif text-2xl font-semibold tracking-tight text-[#142D4E]">
              DermaXAI
            </div>

            <p className="mt-2 max-w-[600px] text-xs leading-relaxed text-[#526D82]">
              Explainable Multimodal Deep Learning for Skin Cancer Diagnosis in Healthcare
            </p>
          </div>

          {/* Copyright */}
          <p className="shrink-0 text-xs text-[#526D82]">
            &copy; 2026 DermaXAI
          </p>

        </div>

        {/* Medical disclaimer */}
        <div className="mt-6 border-t border-[#DCE5ED] pt-5">

          <p className="text-xs leading-relaxed text-[#526D82]">
            DermaXAI provides AI-generated image classifications
            and visual explanations. Results are not a substitute
            for professional medical evaluation.
          </p>

          

        </div>

      </div>

    </footer>
  )
}