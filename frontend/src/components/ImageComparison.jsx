import { useState } from 'react'
import { ChevronsLeftRight } from 'lucide-react'

import originalImage from '../assets/lesion-original.png'
import gradcamImage from '../assets/lesion-gradcam.png'

export default function ImageComparison() {
  const [position, setPosition] = useState(50)

  const top = position + 13
  const bottom = position - 13

  function updatePosition(event) {
    const bounds = event.currentTarget.getBoundingClientRect()

    const percentage =
      ((event.clientX - bounds.left) / bounds.width) * 100

    setPosition(Math.max(13, Math.min(87, percentage)))
  }

  function handlePointerDown(event) {
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    updatePosition(event)
  }

  function handlePointerMove(event) {
    if (
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      updatePosition(event)
    }
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault()
        setPosition((previous) => Math.max(13, previous - 2))
        break

      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault()
        setPosition((previous) => Math.min(87, previous + 2))
        break

      case 'Home':
        event.preventDefault()
        setPosition(13)
        break

      case 'End':
        event.preventDefault()
        setPosition(87)
        break

      default:
        break
    }
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Compare original dermoscopic image and Grad-CAM overlay"
      aria-valuemin={13}
      aria-valuemax={87}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      className="relative aspect-[3/2] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[14px] border border-[#DCE5ED] bg-[#EAF0F5] shadow-[0_4px_16px_rgba(20,45,78,0.06)]"
    >

      {/* Original dermoscopic image */}

      <img
        src={originalImage}
        alt="Original dermoscopic lesion"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Grad-CAM overlay */}

      <img
        src={gradcamImage}
        alt="Grad-CAM activation overlay of the same lesion"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{
          clipPath: `polygon(
            ${top}% 0%,
            100% 0%,
            100% 100%,
            ${bottom}% 100%
          )`,
        }}
      />

      {/* Diagonal dividing line */}

      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <line
          x1={top}
          y1="0"
          x2={bottom}
          y2="100"
          stroke="white"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Interactive comparison handle */}

      <div
        className="pointer-events-none absolute top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCE5ED] bg-white text-[#142D4E] shadow-md"
        style={{ left: `${position}%` }}
      >
        <ChevronsLeftRight size={23} strokeWidth={1.8} />
      </div>

      {/* Image labels */}

      <span className="pointer-events-none absolute bottom-4 left-4 rounded-md border border-white/20 bg-black/50 px-3 py-1.5 text-xs font-medium text-white">
        Original
      </span>

      <span className="pointer-events-none absolute bottom-4 right-4 rounded-md border border-white/20 bg-[#142D4E]/80 px-3 py-1.5 text-xs font-medium text-white">
        Grad-CAM
      </span>

    </div>
  )
}
