import { motion } from 'framer-motion'
import './Firefly.css'

function isReady(dateISO) {
  return dateISO <= new Date().toISOString().slice(0, 10)
}

function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// Keep every firefly inside the jar's silhouette so it never drifts past the
// glass and gets clipped. These bounds sit within the roomy central body,
// clear of the narrow neck up top and the rounded base — and they also rein in
// older fireflies whose stored positions/drift predate this guard.
const SAFE = { xMin: 30, xMax: 70, yMin: 40, yMax: 82 }
const DRIFT = { xMax: 14, yMin: -16, yMax: 10 }

export default function Firefly({ firefly, onClick }) {
  const ready = isReady(firefly.memory_date)
  const stateClass = ready ? (firefly.opened ? 'opened' : 'ready') : ''
  const label = ready
    ? firefly.opened
      ? `memory from ${fmtDate(firefly.memory_date)}, already read`
      : `memory from ${fmtDate(firefly.memory_date)}, ready to read`
    : `memory sealed until ${fmtDate(firefly.memory_date)}, still dark`

  const posX = clamp(Number(firefly.pos_x) || 50, SAFE.xMin, SAFE.xMax)
  const posY = clamp(Number(firefly.pos_y) || 50, SAFE.yMin, SAFE.yMax)
  const driftX = clamp(Number(firefly.drift_x) || 10, -DRIFT.xMax, DRIFT.xMax)
  const driftY = clamp(Number(firefly.drift_y) || -14, DRIFT.yMin, DRIFT.yMax)

  return (
    <div className="firefly-pos" style={{ left: `${posX}%`, top: `${posY}%` }}>
      <motion.button
        type="button"
        className={`firefly ${stateClass}`}
        style={{ '--fc': firefly.color || '#e7bd6c' }}
        aria-label={label}
        animate={{
          x: [0, driftX, 0],
          y: [0, driftY, 0],
          opacity: ready ? [0.75, 1, 0.75] : [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: Number(firefly.duration) || 7,
          delay: Number(firefly.delay) || 0,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        onClick={onClick}
      />
    </div>
  )
}
