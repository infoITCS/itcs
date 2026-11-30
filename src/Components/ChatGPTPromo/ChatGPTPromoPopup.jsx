import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import './ChatGPTPromoPopup.scss'

const PROMO_PATH = '/chatgpt-promo-30off'
const SESSION_KEY = 'itcs-chatgpt-promo-seen'
const OFFER_LINK =
  'mailto:info@itcs.com.pk?subject=ChatGPT%20Business%2030%25%20Offer&body=Hello%20ITCS%2C%0A%0AI%27d%20like%20to%20request%20a%20quote%20for%20ChatGPT%20Business.%0A%0ANumber%20of%20seats%3A%20'

const ChatGPTPromoPopup = () => {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (pathname === PROMO_PATH || sessionStorage.getItem(SESSION_KEY)) return undefined

    const timer = window.setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, 'true')
      setIsOpen(true)
    }, 3500)

    return () => window.clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleDialogKeys = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusable = dialogRef.current?.querySelectorAll('a[href], button:not([disabled])')
      if (!focusable?.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.addEventListener('keydown', handleDialogKeys)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleDialogKeys)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="chatgpt-promo-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false)
      }}
    >
      <div
        className="chatgpt-promo-popup"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-popup-title"
        aria-describedby="promo-popup-description"
      >
        <button
          className="chatgpt-promo-popup__close"
          type="button"
          aria-label="Close offer"
          autoFocus
          onClick={() => setIsOpen(false)}
        >
          ×
        </button>
        <p className="chatgpt-promo-popup__eyebrow">A first-year offer from ITCS</p>
        <p className="chatgpt-promo-popup__discount">30<span>%</span> <b>OFF</b></p>
        <h2 id="promo-popup-title">ChatGPT Business for your team.</h2>
        <p id="promo-popup-description" className="chatgpt-promo-popup__copy">
          Save on Standard or Premium seats. Start with <strong>just 1 seat</strong> with an annual
          commitment.
        </p>
        <a className="chatgpt-promo-popup__cta" href={OFFER_LINK}>
          Request your offer <span aria-hidden="true">→</span>
        </a>
        <a
          className="chatgpt-promo-popup__details"
          href={PROMO_PATH}
          onClick={() => setIsOpen(false)}
        >
          View pricing and offer details
        </a>
        <p className="chatgpt-promo-popup__note">1–200 seats · 30% off in year one only</p>
      </div>
    </div>
  )
}

export default ChatGPTPromoPopup
