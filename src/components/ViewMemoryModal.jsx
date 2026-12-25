import { useState } from 'react'
import Modal from '../ui/Modal.jsx'
import PaperCard from '../ui/PaperCard.jsx'
import Button from '../ui/Button.jsx'
import PhotoViewer from './PhotoViewer.jsx'

function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}
function isReady(dateISO) {
  return dateISO <= new Date().toISOString().slice(0, 10)
}

export default function ViewMemoryModal({ firefly, onClose }) {
  const ready = isReady(firefly.memory_date)
  const [photoIndex, setPhotoIndex] = useState(null)

  return (
    <Modal onClose={onClose} labelledBy="viewMemoryTitle">
      <PaperCard
        titleId="viewMemoryTitle"
        title={ready ? (firefly.opened ? 'a familiar glow' : 'a firefly lights up') : 'still dark'}
        subtitle={ready ? `written ${fmtDate(firefly.created_on)} · lit ${fmtDate(firefly.memory_date)}` : ''}
      >
        {/* focusable so the arrow keys can scroll a long letter */}
        <p className="memory-text" tabIndex={0}>
          {ready
            ? firefly.memory_text
            : `this one hasn't lit up yet. it's waiting for ${fmtDate(firefly.memory_date)}.`}
        </p>
        {ready && firefly.photos?.length > 0 && (
          <div className="photo-thumbs">
            {firefly.photos.map((url, i) => (
              <button
                key={url}
                type="button"
                className="photo-thumb photo-thumb-open"
                aria-label={`view photo ${i + 1} full size`}
                onClick={() => setPhotoIndex(i)}
              >
                <div className="photo-thumb-img" style={{ backgroundImage: `url(${url})` }} />
              </button>
            ))}
          </div>
        )}
        <div className="card-actions">
          <Button variant="primary" onClick={onClose}>
            keep it in the jar
          </Button>
        </div>
      </PaperCard>
      {photoIndex !== null && (
        <PhotoViewer photos={firefly.photos} startIndex={photoIndex} onClose={() => setPhotoIndex(null)} />
      )}
    </Modal>
  )
}
