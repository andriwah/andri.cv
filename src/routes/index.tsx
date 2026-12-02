import { createFileRoute, Link } from '@tanstack/react-router'

const Home = () => (
  <main className="site-shell home-entry">
    <p className="section-kicker">Andri · Software Engineer</p>
    <h1>
      Selected work
      <br />
      &amp; engineering
    </h1>
    <p>Software projects and the work behind them.</p>
    <Link className="button-link" to="/projects">
      Explore projects <span aria-hidden="true">↗</span>
    </Link>
  </main>
)

export const Route = createFileRoute('/')({ component: Home })
