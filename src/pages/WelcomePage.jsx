import BrandMark from '../components/BrandMark.jsx'
import '../styles/welcome.css'

function WelcomePage() {
  return (
    <div className="welcome-page" id="home">
      <header className="site-header">
        <div className="site-header__inner">
          <BrandMark />
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#approach">Our approach</a>
            <a className="site-nav__cta" href="#welcome">
              Discover HomeEase <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              A more considered way to care for home
            </p>
            <h1 id="hero-title">
              Make room for
              <br />
              <span>what feels like home.</span>
            </h1>
            <p className="hero__description">
              HomeEase is creating a thoughtful, simpler way to care for the
              place you call home—so everyday life can feel a little lighter.
            </p>
            <a className="button button--primary" href="#approach">
              Explore our approach
              <span className="button__arrow" aria-hidden="true">
                →
              </span>
            </a>
            <p className="hero__note">A new idea for the everyday, taking shape.</p>
          </div>

          <div className="hero-art" role="img" aria-label="Illustration of a calm, sunlit home">
            <div className="hero-art__sun" />
            <div className="hero-art__frame">
              <div className="hero-art__wall">
                <div className="hero-art__picture">
                  <span />
                </div>
                <div className="hero-art__shelf">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="hero-art__plant">
                  <i />
                  <i />
                  <i />
                  <i />
                  <b />
                </div>
                <div className="hero-art__sofa">
                  <span />
                  <span />
                </div>
                <div className="hero-art__table" />
                <div className="hero-art__rug" />
              </div>
            </div>
            <div className="hero-art__caption">
              <span className="hero-art__caption-mark" aria-hidden="true">
                ✳
              </span>
              <span>A little more ease, at home.</span>
            </div>
          </div>
        </section>

        <section className="approach" id="approach" aria-labelledby="approach-title">
          <div className="approach__heading">
            <p className="eyebrow">The HomeEase idea</p>
            <h2 id="approach-title">
              Home care should feel
              <br />
              <span>simple from the start.</span>
            </h2>
          </div>
          <p className="approach__description">
            We believe looking after home should leave more room for the moments
            that make it yours. We’re building toward an experience that feels
            clear, considerate, and easy to navigate.
          </p>
        </section>

        <section className="welcome-note" id="welcome" aria-label="HomeEase introduction">
          <div className="welcome-note__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 15.5 16 6l11 9.5V27H5V15.5Z" />
              <path d="M12.5 27v-8h7v8" />
            </svg>
          </div>
          <p>
            <strong>Welcome to HomeEase.</strong> We’re at the beginning of our
            journey. More of the experience will take shape as the project grows.
          </p>
          <span className="welcome-note__sparkle" aria-hidden="true">
            ✳
          </span>
        </section>
      </main>

      <footer className="site-footer">
        <BrandMark compact />
        <p>Thoughtfully made for the place you call home.</p>
        <span>© {new Date().getFullYear()} HomeEase</span>
      </footer>
    </div>
  )
}

export default WelcomePage
