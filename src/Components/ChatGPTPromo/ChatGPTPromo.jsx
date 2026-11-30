import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import PageSEO from '../Common/PageSEO'
import itcsLogo from '../../assets/logos/itcsLogo.webp'
import './ChatGPTPromo.scss'

const plans = [
  {
    name: 'Business Standard',
    shortName: 'Standard',
    price: 168,
    regularPrice: 240,
    description: 'A practical plan for bringing ChatGPT into your team’s everyday work.',
  },
  {
    name: 'Business Premium',
    shortName: 'Premium',
    price: 840,
    regularPrice: 1200,
    description: 'A higher-capacity option for teams with broader AI requirements.',
  },
]

const seatTiers = [1, 10, 50, 200]

const formatPrice = (amount) => `$${amount.toLocaleString('en-US')}`

const quoteLink = (plan, seats) => {
  const seatText = seats ? `${seats} ${seats === 1 ? 'seat' : 'seats'}` : ''
  const subject = `ChatGPT Business ${plan.shortName} - promotional quotation`
  const body = [
    'Hello ITCS,',
    '',
    `Please send me a promotional quotation for ChatGPT ${plan.name}.`,
    `Number of seats: ${seatText}`,
    'Company name:',
    '',
  ].join('\n')
  return `mailto:info@itcs.com.pk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const offerLink =
  'mailto:info@itcs.com.pk?subject=ChatGPT%20Business%2030%25%20Offer&body=Hello%20ITCS%2C%0A%0AI%27d%20like%20a%20promotional%20quotation%20for%20ChatGPT%20Business.%0A%0ANumber%20of%20seats%20%281-200%29%3A%0APlan%20%28Standard%20or%20Premium%29%3A%0ACompany%20name%3A%0A'

const benefits = [
  {
    number: '01',
    title: 'Research',
    description: 'Explore ideas and gather information to support your team’s work.',
  },
  {
    number: '02',
    title: 'Content drafting',
    description: 'Create a useful first draft for documents, messages and other work.',
  },
  {
    number: '03',
    title: 'Analysis',
    description: 'Work through information and develop clearer summaries and insights.',
  },
  {
    number: '04',
    title: 'Everyday workflows',
    description: 'Bring AI assistance into common tasks across your organization.',
  },
]

const faqs = [
  {
    question: 'What is the minimum number of seats?',
    answer: 'The offer starts at 1 seat and is available for purchases of up to 200 seats.',
  },
  {
    question: 'How long does the 30% discount apply?',
    answer:
      'The 30% promotional discount applies to the first year only. An annual commitment is required.',
  },
  {
    question: 'What are the discounted annual prices?',
    answer:
      'Business Standard is $168 per seat per year (regularly $240). Business Premium is $840 per seat per year (regularly $1,200). Prices are shown in USD.',
  },
  {
    question: 'How do I request a quotation?',
    answer:
      'Choose a plan and use any quote link on this page, or contact ITCS with your preferred plan and number of seats.',
  },
]

const ChatGPTPromo = () => (
  <div className="chatgpt-promo-page">
    <PageSEO
      title="ChatGPT Business Offer: Save 30% in Year One"
      description="Get 30% off ChatGPT Business Standard and Premium seats in the first year through ITCS. Annual commitment required; available for 1 to 200 seats."
      path="/chatgpt-promo-30off"
      breadcrumbName="ChatGPT Business Offer"
    />
    <Helmet>
      <meta name="theme-color" content="#130d24" />
    </Helmet>

    <a className="cp-skip-link" href="#cp-main">Skip to offer details</a>

    <header className="cp-header">
      <div className="cp-container cp-header__inner">
        <Link className="cp-brand" to="/" aria-label="ITCS home">
          <img src={itcsLogo} alt="ITCS" width="116" height="64" />
          <span>IT Consulting &amp; Services</span>
        </Link>
        <nav className="cp-nav" aria-label="Offer navigation">
          <a href="#cp-pricing">Plans &amp; pricing</a>
          <a href="#cp-how-it-works">How it works</a>
          <a href="#cp-faq">FAQs</a>
        </nav>
        <a className="cp-button cp-button--nav" href={offerLink}>
          Request a quote <span aria-hidden="true">→</span>
        </a>
      </div>
    </header>

    <main id="cp-main">
      <section className="cp-hero">
        <div className="cp-container cp-hero__grid">
          <div className="cp-hero__copy">
            <p className="cp-eyebrow"><span /> ChatGPT Business, through ITCS</p>
            <h1>Bring AI to your team. <span>Save 30% in year one.</span></h1>
            <p className="cp-hero__lead">
              Get ChatGPT Business Standard or Premium seats at a promotional first-year price.
              Start with one seat, with plans for up to 200.
            </p>
            <div className="cp-hero__actions">
              <a className="cp-button cp-button--primary" href={offerLink}>
                Request your offer <span aria-hidden="true">→</span>
              </a>
              <a className="cp-button cp-button--secondary" href="#cp-pricing">
                Compare plans
              </a>
            </div>
            <ul className="cp-hero__terms" aria-label="Offer highlights">
              <li>Annual commitment</li>
              <li>1–200 seats</li>
              <li>First year only</li>
            </ul>
          </div>

          <aside className="cp-offer-card" aria-label="ChatGPT Business first-year promotional prices">
            <div className="cp-offer-card__top">
              <span className="cp-offer-card__mark" aria-hidden="true">ITCS</span>
              <p>FIRST-YEAR OFFER</p>
            </div>
            <div className="cp-offer-card__discount">
              <strong>30<span>%</span></strong>
              <p>off ChatGPT Business seats</p>
            </div>
            <div className="cp-offer-card__prices">
              {plans.map((plan) => (
                <div key={plan.shortName}>
                  <span>{plan.shortName}</span>
                  <strong>{formatPrice(plan.price)}<small> / seat / year</small></strong>
                </div>
              ))}
            </div>
            <p className="cp-offer-card__note">Annual commitment required · USD pricing</p>
          </aside>
        </div>
      </section>

      <div className="cp-proof-strip">
        <div className="cp-container cp-proof-strip__inner">
          <p>Simple promotional pricing for your team</p>
          <span><strong>30%</strong> off in year one</span>
          <span><strong>1–200</strong> seats available</span>
          <span><strong>2 plans</strong> to choose from</span>
        </div>
      </div>

      <section className="cp-section cp-pricing" id="cp-pricing" aria-labelledby="cp-pricing-title">
        <div className="cp-container">
          <div className="cp-section-heading">
            <p className="cp-eyebrow">Plans &amp; pricing</p>
            <h2 id="cp-pricing-title">Choose the plan that fits your team.</h2>
            <p>Save 30% per seat in the first year with an annual commitment.</p>
          </div>

          <div className="cp-plan-grid">
            {plans.map((plan) => (
              <article className="cp-plan-card" key={plan.name}>
                <div className="cp-plan-card__heading">
                  <div>
                    <p>CHATGPT BUSINESS</p>
                    <h3>{plan.name}</h3>
                  </div>
                  <span>30% OFF</span>
                </div>
                <p className="cp-plan-card__description">{plan.description}</p>
                <div className="cp-plan-card__price">
                  <strong>{formatPrice(plan.price)}</strong>
                  <span>per seat / year</span>
                </div>
                <div className="cp-plan-card__comparison">
                  <span>Regularly <s>{formatPrice(plan.regularPrice)}</s> per seat / year</span>
                  <strong>Save {formatPrice(plan.regularPrice - plan.price)} per seat</strong>
                </div>
                <a className="cp-button cp-button--plan" href={quoteLink(plan)}>
                  Request {plan.shortName} pricing <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
          <p className="cp-pricing-note">
            Promotional prices are per seat, billed annually in USD. The discount applies to the
            first year only.
          </p>
        </div>
      </section>

      <section className="cp-section cp-seat-pricing" aria-labelledby="cp-seat-title">
        <div className="cp-container">
          <div className="cp-section-heading cp-section-heading--compact">
            <p className="cp-eyebrow">Estimate your annual investment</p>
            <h2 id="cp-seat-title">Compare totals by team size.</h2>
            <p>Choose a seat count to prepare a quotation request for ITCS.</p>
          </div>
          <div className="cp-table-wrap">
            <table className="cp-seat-table">
              <thead>
                <tr>
                  <th scope="col">Seats</th>
                  {plans.map((plan) => (
                    <th scope="col" key={plan.name}>
                      {plan.shortName}
                      <span>{formatPrice(plan.price)} / seat / year</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {seatTiers.map((seats) => (
                  <tr key={seats}>
                    <th scope="row">
                      {seats} {seats === 1 ? 'seat' : 'seats'}
                      {seats === 1 && <span className="cp-seat-boundary">Minimum</span>}
                      {seats === 200 && <span className="cp-seat-boundary">Maximum</span>}
                    </th>
                    {plans.map((plan) => (
                      <td key={plan.name}>
                        <a href={quoteLink(plan, seats)}>
                          <strong>{formatPrice(plan.price * seats)}</strong>
                          <span>Save {formatPrice((plan.regularPrice - plan.price) * seats)}</span>
                          <small>Get a quote <b aria-hidden="true">→</b></small>
                        </a>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cp-table-note">
            All figures show first-year annual totals at ITCS promotional prices. Available for 1 to
            200 seats with an annual commitment.
          </p>
        </div>
      </section>

      <section className="cp-section cp-benefits" aria-labelledby="cp-benefits-title">
        <div className="cp-container">
          <div className="cp-section-heading">
            <p className="cp-eyebrow">Everyday business value</p>
            <h2 id="cp-benefits-title">Support the way your team works.</h2>
            <p>Explore ways ChatGPT Business can fit into common team workflows.</p>
          </div>
          <ul className="cp-benefit-grid">
            {benefits.map((benefit) => (
              <li className="cp-benefit-card" key={benefit.number}>
                <span>{benefit.number}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cp-section cp-process" id="cp-how-it-works" aria-labelledby="cp-process-title">
        <div className="cp-container cp-process__inner">
          <div className="cp-section-heading">
            <p className="cp-eyebrow">Getting started</p>
            <h2 id="cp-process-title">A clear path to your offer.</h2>
            <p>ITCS can help you review the available plans and request promotional pricing.</p>
          </div>
          <ol className="cp-process-list">
            <li><span>01</span><div><h3>Choose a plan</h3><p>Compare Standard and Premium using the annual seat prices above.</p></div></li>
            <li><span>02</span><div><h3>Share your seat count</h3><p>Tell ITCS how many seats your team needs, from 1 to 200.</p></div></li>
            <li><span>03</span><div><h3>Request your quotation</h3><p>Contact ITCS to discuss the offer and your annual commitment.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="cp-section cp-faq" id="cp-faq" aria-labelledby="cp-faq-title">
        <div className="cp-container cp-faq__inner">
          <div className="cp-section-heading">
            <p className="cp-eyebrow">Offer details</p>
            <h2 id="cp-faq-title">Frequently asked questions.</h2>
          </div>
          <div className="cp-faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}<span aria-hidden="true">+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cp-final-cta" aria-labelledby="cp-final-title">
        <div className="cp-container cp-final-cta__inner">
          <div>
            <p className="cp-eyebrow">Talk to ITCS</p>
            <h2 id="cp-final-title">Ready to explore ChatGPT Business for your team?</h2>
            <p>Request a promotional quotation for 1 to 200 seats.</p>
          </div>
          <a className="cp-button cp-button--primary" href={offerLink}>
            Contact our team <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </main>

    <footer className="cp-footer">
      <div className="cp-container cp-footer__inner">
        <Link className="cp-brand cp-brand--footer" to="/" aria-label="ITCS home">
          <img src={itcsLogo} alt="ITCS" width="98" height="54" />
          <span>IT Consulting &amp; Services</span>
        </Link>
        <p>30% first-year discount with an annual commitment. Minimum 1 seat; maximum 200 seats.</p>
        <a href="mailto:info@itcs.com.pk">info@itcs.com.pk</a>
      </div>
    </footer>
  </div>
)

export default ChatGPTPromo
