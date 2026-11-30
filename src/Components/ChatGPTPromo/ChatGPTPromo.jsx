import { useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import PageSEO from '../Common/PageSEO'
import itcsLogo from '../../assets/logos/itcsLogo.webp'
import './ChatGPTPromo.scss'

const plans = [
  { name: 'Standard', price: 168, regularPrice: 240 },
  { name: 'Premium', price: 840, regularPrice: 1200 },
]

const seatTiers = [1, 10, 50, 200]

const offerLink =
  'mailto:info@itcs.com.pk?subject=ChatGPT%20Business%2030%25%20OFF%20-%20quotation%20request&body=Hello%20ITCS%2C%0A%0AI%27d%20like%20a%20promotional%20quotation%20for%20ChatGPT%20Business.%0A%0ASeats%20needed%20%281-200%29%3A%0AStandard%20or%20Premium%3A%0ACompany%20name%3A%0A'

const campaigns = [
  {
    id: 'launch',
    tab: '1 · Launch',
    heroTag: 'ITCS PROMOTION',
    heroPrefix: 'GET',
    heroDiscount: true,
    heroTitle: '30% OFF',
    heroProduct: 'ChatGPT Business',
    heroSubtitle: 'Bring ChatGPT to your team for 30% less in year one.',
    introHeading: 'A ChatGPT Business seat for every person on your team.',
    introParagraphs: [
      'ITCS is offering 30% off ChatGPT Business Standard and Premium seats for the first year with an annual commitment.',
    ],
    pricingTitle: 'YOUR PROMOTIONAL PRICING',
    showMainCta: true,
    mainCta: 'REQUEST YOUR OFFER',
    benefitsPlacement: 'after',
    benefitsTitle: 'Where ChatGPT Business can support your team',
    benefits: ['Research', 'Content creation', 'Analysis', 'Everyday team workflows'],
    contactTitle: 'Ready to get started?',
    contactCopy: 'Contact ITCS to discuss your seat requirements and request a promotional quotation.',
    contactCta: 'REQUEST YOUR OFFER',
    contactHref: offerLink,
  },
  {
    id: 'business-value',
    tab: '2 · Business value',
    heroTag: '30% OFF FIRST-YEAR SEATS',
    heroTitle: 'Is Your Business Ready to Work Smarter with AI?',
    heroSubtitle: 'ChatGPT Business seats from $168 per annum with ITCS.',
    introParagraphs: [
      'AI is creating new possibilities for the way teams approach everyday work.',
      'With ChatGPT Business, your organization can explore AI-assisted research, content drafting, brainstorming, information analysis and other business workflows.',
      'ITCS is offering 30% off the first year of ChatGPT Business Standard and Premium seats with an annual commitment.',
    ],
    pricingTitle: 'YOUR ITCS PRICING',
    showMainCta: false,
    benefitsPlacement: 'before',
    benefitsTitle: 'What your organization can explore',
    benefits: ['AI-assisted research', 'Content drafting', 'Brainstorming', 'Information analysis'],
    contactTitle: 'Evaluating AI for your team?',
    contactCopy: 'Whether you are evaluating AI for a small team or planning adoption across a larger organization, ITCS can help you explore the available seat options.',
    contactCta: 'TALK TO ITCS',
    contactHref: 'mailto:info@itcs.com.pk?subject=ChatGPT%20Business%2030%25%20OFF%20-%20let%27s%20talk&body=Hello%20ITCS%2C%0A%0AI%27d%20like%20to%20talk%20about%20ChatGPT%20Business%20for%20my%20team.%0A%0ASeats%20needed%20%281-200%29%3A%0ACompany%20name%3A%0A',
  },
  {
    id: 'reminder',
    tab: '3 · Reminder',
    heroTag: 'REMINDER',
    heroPrefix: 'SAVE',
    heroDiscount: true,
    heroTitle: '30% OFF',
    heroProduct: 'ChatGPT Business',
    heroSubtitle: 'First-year pricing from ITCS, for 1 to 200 seats.',
    introParagraphs: [
      'If your organization has been considering ChatGPT Business, this is an opportunity to get started at 30% off the regular annual seat price for the first year.',
    ],
    pricingTitle: 'YOUR ITCS PRICING',
    pricingNote: 'The offer is available for purchases of 1 to 200 seats with an annual commitment.',
    showMainCta: true,
    mainCta: 'REQUEST A QUOTATION',
    benefitsPlacement: 'none',
    contactTitle: 'Interested in bringing ChatGPT Business to your team?',
    contactCopy: 'Contact ITCS to discuss your requirements and request a quotation.',
    contactCta: 'REQUEST A QUOTATION',
    contactHref: 'mailto:info@itcs.com.pk?subject=ChatGPT%20Business%2030%25%20OFF%20-%20quotation%20request&body=Hello%20ITCS%2C%0A%0APlease%20send%20me%20a%20quotation%20for%20ChatGPT%20Business.%0A%0ASeats%20needed%20%281-200%29%3A%0AStandard%20or%20Premium%3A%0ACompany%20name%3A%0A',
  },
]

const formatPrice = (amount) => `$${amount.toLocaleString('en-US')}`

const quoteLink = (plan, seats) => {
  const planLabel = `ChatGPT Business ${plan.name}`
  const subject = `${planLabel} - ${seats} ${seats === 1 ? 'seat' : 'seats'} quotation`
  const body = `Hello ITCS,\n\nPlease send me the promotional quotation for ${planLabel}, ${seats} ${seats === 1 ? 'seat' : 'seats'} (annual commitment).\n\nCompany name:\n`
  return `mailto:info@itcs.com.pk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const ChatGPTPromo = () => {
  const [activeCampaignIndex, setActiveCampaignIndex] = useState(0)
  const tabRefs = useRef([])
  const campaign = campaigns[activeCampaignIndex]
  const renderBenefits = () => (
    <section className="promo-benefits" aria-labelledby={`promo-benefits-title-${campaign.id}`}>
      <p className="promo-kicker">WHY CHATGPT BUSINESS</p>
      <h2 id={`promo-benefits-title-${campaign.id}`}>{campaign.benefitsTitle}</h2>
      <ol>
        {campaign.benefits.map((benefit, index) => (
          <li key={benefit}><span>{index + 1}</span><strong>{benefit}</strong></li>
        ))}
      </ol>
    </section>
  )

  const handleTabKeyDown = (event, index) => {
    let nextIndex
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % campaigns.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + campaigns.length) % campaigns.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = campaigns.length - 1
    else return

    event.preventDefault()
    setActiveCampaignIndex(nextIndex)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
  <div className="chatgpt-promo-page">
    <PageSEO
      title="30% OFF ChatGPT Business | ITCS Promotion"
      description="Get 30% off ChatGPT Business Standard and Premium seats in the first year. Annual commitment required; available for 1 to 200 seats."
      path="/chatgpt-promo-30off"
      breadcrumbName="ChatGPT Business Promotion"
    />
    <Helmet>
      <meta name="theme-color" content="#140a26" />
    </Helmet>

    <a className="promo-skip" href="#promo-main">Skip to offer</a>
    <nav className="promo-campaign-tabs" role="tablist" aria-label="Campaign versions">
      {campaigns.map((item, index) => (
        <button
          aria-controls="promo-campaign-panel"
          aria-selected={activeCampaignIndex === index}
          className={activeCampaignIndex === index ? 'is-active' : ''}
          id={`promo-campaign-tab-${item.id}`}
          key={item.id}
          onClick={() => setActiveCampaignIndex(index)}
          onKeyDown={(event) => handleTabKeyDown(event, index)}
          ref={(element) => { tabRefs.current[index] = element }}
          role="tab"
          tabIndex={activeCampaignIndex === index ? 0 : -1}
          type="button"
        >
          {item.tab}
        </button>
      ))}
    </nav>
    <main id="promo-main" className="promo-shell">
      <header className="promo-brand">
        <Link to="/" className="promo-brand__logo" aria-label="ITCS home">
          <img src={itcsLogo} alt="ITCS - IT Consulting and Services" width="130" height="72" />
        </Link>
        <p>IT CONSULTING<br />AND SERVICES</p>
      </header>

      <div
        aria-labelledby={`promo-campaign-tab-${campaign.id}`}
        className="promo-campaign-panel"
        id="promo-campaign-panel"
        role="tabpanel"
        tabIndex={0}
      >
        <section className="promo-hero" aria-labelledby="promo-title">
          <p className="promo-hero__tag">{campaign.heroTag}</p>
          {campaign.heroPrefix && <p className="promo-hero__get">{campaign.heroPrefix}</p>}
          <h1 className={campaign.heroDiscount ? '' : 'promo-hero__statement'} id="promo-title">
            {campaign.heroDiscount ? (
              <>
                <strong>30% <span>OFF</span></strong><br />{campaign.heroProduct}
              </>
            ) : campaign.heroTitle}
          </h1>
          <p className="promo-hero__subtitle">{campaign.heroSubtitle}</p>
        </section>

        <section className="promo-intro">
          {campaign.introHeading && <h2>{campaign.introHeading}</h2>}
          {campaign.introParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>

        {campaign.benefitsPlacement === 'before' && renderBenefits()}

        <section className="promo-pricing" id="promo-pricing" aria-labelledby="promo-pricing-title">
          <p className="promo-kicker" id="promo-pricing-title">{campaign.pricingTitle}</p>
          <div className="promo-plan-grid">
            {plans.map((plan) => (
              <article className={`promo-plan promo-plan--${plan.name.toLowerCase()}`} key={plan.name}>
                <a className="promo-plan__name" href="#promo-seat-pricing">
                  <span>ChatGPT Business</span>
                  <strong>{plan.name}</strong>
                </a>
                <a className="promo-plan__price" href="#promo-seat-pricing" aria-label={`${formatPrice(plan.price)} per seat per annum for ${plan.name}`}>
                  {formatPrice(plan.price)}
                </a>
                <p className="promo-plan__unit">PER SEAT PER ANNUM</p>
                <p className="promo-plan__regular">Regular price <s>{formatPrice(plan.regularPrice)}</s></p>
                <a className="promo-plan__saving" href="#promo-seat-pricing">
                  You save {formatPrice(plan.regularPrice - plan.price)} <span>·</span> 30%
                </a>
                <a className="promo-plan__offer" href="#promo-seat-pricing">
                  View this offer <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        {campaign.pricingNote && <p className="promo-pricing-note">{campaign.pricingNote}</p>}

        {campaign.showMainCta && (
          <div className="promo-main-cta">
            <a href={campaign.contactHref}>{campaign.mainCta} <span aria-hidden="true">→</span></a>
          </div>
        )}

        <section className="promo-seats" id="promo-seat-pricing" aria-labelledby="promo-seats-title">
          <div className="promo-seats__heading">
            <p className="promo-kicker">TAP YOUR TEAM SIZE</p>
            <h2 id="promo-seats-title">See your first-year total</h2>
            <p>Tap any price to open a pre-filled quote request to ITCS.</p>
          </div>

          <div className="promo-seat-table">
            <div className="promo-seat-table__labels" aria-hidden="true">
              <span />
              {plans.map((plan) => <strong key={plan.name}>{plan.name.toUpperCase()}</strong>)}
            </div>
            {seatTiers.map((seats) => (
              <div className="promo-seat-row" key={seats}>
                <div className="promo-seat-row__count">
                  <strong>{seats}</strong>
                  <span>{seats === 1 ? 'seat' : 'seats'}</span>
                  {seats === 1 && <small>MINIMUM</small>}
                  {seats === 200 && <small>MAXIMUM</small>}
                </div>
                {plans.map((plan) => {
                  const total = plan.price * seats
                  const saving = (plan.regularPrice - plan.price) * seats
                  return (
                    <a
                      className="promo-seat-quote"
                      href={quoteLink(plan, seats)}
                      aria-label={`Get a quote for ${seats} ${seats === 1 ? 'seat' : 'seats'} of ChatGPT Business ${plan.name}: ${formatPrice(total)}, save ${formatPrice(saving)}`}
                      key={plan.name}
                    >
                      <strong>{formatPrice(total)}</strong>
                      <span>save {formatPrice(saving)}</span>
                      <small>GET QUOTE <b aria-hidden="true">→</b></small>
                    </a>
                  )
                })}
              </div>
            ))}
          </div>
          <p className="promo-seats__note">
            First-year totals at ITCS discounted seat prices. Available for 1 to 200 seats with an
            annual commitment.
          </p>
        </section>

        {campaign.benefitsPlacement === 'after' && renderBenefits()}

        <section className="promo-contact">
          <h2>{campaign.contactTitle}</h2>
          <p>{campaign.contactCopy}</p>
          <a href={campaign.contactHref}>{campaign.contactCta} <span aria-hidden="true">→</span></a>
          <p className="promo-contact__email">
            Or write to us at <a href="mailto:info@itcs.com.pk">info@itcs.com.pk</a>
          </p>
        </section>

        <p className="promo-terms">
          <strong>OFFER TERMS:</strong> 30% discount on ChatGPT Business Standard and Premium seats
          with an annual commitment. Minimum 1 seat and maximum 200 seats. Discount valid for the
          first year only.
        </p>

        <footer className="promo-footer">
          <div className="promo-footer__rule" />
          <img src={itcsLogo} alt="ITCS" width="64" height="35" />
          <strong>IT CONSULTING AND SERVICES</strong>
          <p>
            <a href="https://www.itcs.com.pk">www.itcs.com.pk</a>
            <span aria-hidden="true"> | </span>
            <a href="mailto:info@itcs.com.pk">info@itcs.com.pk</a>
          </p>
        </footer>
      </div>
    </main>
  </div>
  )
}

export default ChatGPTPromo
