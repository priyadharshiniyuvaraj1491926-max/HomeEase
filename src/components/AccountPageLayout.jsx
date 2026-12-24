import { useId } from 'react'
import { Link } from 'react-router-dom'
import '../styles/account-page.css'

function AccountPageLayout({ eyebrow, title, introduction, children }) {
  const titleId = useId()

  return (
    <main className="account-page">
      <header className="account-page__header">
        <Link className="account-page__brand" to="/">
          <img src="/homeease-mark.svg" alt="" />
          <span>HomeEase</span>
        </Link>
      </header>

      <section className="account-card" aria-labelledby={titleId}>
        <p className="account-card__eyebrow">{eyebrow}</p>
        <h1 id={titleId}>{title}</h1>
        <p className="account-card__intro">{introduction}</p>
        {children}
      </section>
    </main>
  )
}

export default AccountPageLayout
