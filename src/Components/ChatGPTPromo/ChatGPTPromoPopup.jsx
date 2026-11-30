import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import './ChatGPTPromoPopup.scss'

const POPUP_SEEN_KEY = 'chatgpt-promo-side-popup-seen'

const ChatGPTPromoPopup = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { pathname } = useLocation()
  const offerUrl =
    pathname === '/chatgpt-promo-30off'
      ? '#cp-pricing'
      : '/chatgpt-promo-30off#cp-pricing'

  useEffect(() => {
    if (localStorage.getItem(POPUP_SEEN_KEY)) return undefined

    const timer = window.setTimeout(() => {
      localStorage.setItem(POPUP_SEEN_KEY, 'true')
      setIsOpen(true)
    }, 1100)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <aside
      className="chatgpt-promo-popup"
      role="dialog"
      aria-modal="false"
      aria-labelledby="chatgpt-promo-popup-title"
      aria-describedby="chatgpt-promo-popup-description"
    >
      <button
        className="chatgpt-promo-popup__close"
        type="button"
        onClick={() => setIsOpen(false)}
        aria-label="Close ChatGPT Business offer"
      >
        <span aria-hidden="true">×</span>
      </button>
      <p className="chatgpt-promo-popup__eyebrow">ITCS · LIMITED-TIME OFFER</p>
      <h2 id="chatgpt-promo-popup-title">ChatGPT Business for your team.</h2>
      <p className="chatgpt-promo-popup__description" id="chatgpt-promo-popup-description">
        Save 30% in year one. Standard from <strong>$168</strong> or Premium from{' '}
        <strong>$840</strong> per seat / year.
      </p>
      <a
        className="chatgpt-promo-popup__link"
        href={offerUrl}
        onClick={() => setIsOpen(false)}
      >
        Explore the offer <span aria-hidden="true">→</span>
      </a>
      <p className="chatgpt-promo-popup__terms">Annual commitment · 1–200 seats · First year only</p>
    </aside>
  )
}

export default ChatGPTPromoPopup
