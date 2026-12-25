import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Spinner from '../ui/Spinner.jsx'
import './PhotoViewer.css'

function Icon({ d }) {
  return (
    <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export default function PhotoViewer({ photos, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex)
  const [status, setStatus] = useState('loading')
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const count = photos.length

  function move(step) {
    if (count < 2) return
    setStatus('loading')
    setIndex((i) => (i + step + count) % count)
  }
  const moveRef = useRef(move)
  moveRef.current = move

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()

    // Captured on window so the letter's dialog underneath doesn't also react:
    // Escape should close only the photo, not the letter with it.
    function handleKeyDown(e) {
      if (e.key === 'Escape') onCloseRef.current()
      else if (e.key === 'ArrowLeft') moveRef.current(-1)
      else if (e.key === 'ArrowRight') moveRef.current(1)
      else if (e.key === 'Tab') {
        const buttons = [...rootRef.current.querySelectorAll('button')]
        const at = buttons.indexOf(document.activeElement)
        const next = at === -1 ? 0 : (at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
        buttons[next].focus()
      } else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      opener?.focus?.()
    }
  }, [])

  // Rendered on the body: the letter card is animated with a transform, which
  // would otherwise trap a fixed, full-screen element inside it.
  return createPortal(
    <div
      ref={rootRef}
      className="photo-viewer"
      role="dialog"
      aria-modal="true"
      aria-label="photo viewer"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {status === 'loading' && (
        <div className="photo-viewer-status">
          <Spinner />
        </div>
      )}
      {status === 'error' ? (
        <p className="photo-viewer-status">this photo couldn't be loaded.</p>
      ) : (
        <img
          key={index}
          className="photo-viewer-img"
          src={photos[index]}
          alt={`photo ${index + 1} of ${count}`}
          style={{ opacity: status === 'loaded' ? 1 : 0 }}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}

      <button ref={closeRef} type="button" className="photo-viewer-btn photo-viewer-close" aria-label="close photo" onClick={onClose}>
        <Icon d="M5 5l10 10M15 5 5 15" />
      </button>
      {count > 1 && (
        <>
          <button type="button" className="photo-viewer-btn photo-viewer-prev" aria-label="previous photo" onClick={() => move(-1)}>
            <Icon d="M12 4 6 10l6 6" />
          </button>
          <button type="button" className="photo-viewer-btn photo-viewer-next" aria-label="next photo" onClick={() => move(1)}>
            <Icon d="M8 4l6 6-6 6" />
          </button>
          <p className="photo-viewer-count" aria-live="polite">{index + 1} / {count}</p>
        </>
      )}
    </div>,
    document.body
  )
}
