import { Link } from 'react-router-dom'
import '../styles/NotFound.css'

function NotFound() {
  return (
    <main className="page">
      <div className="container">
        <section className="not-found">
          <p className="not-found-code">404</p>
          <h1 className="section-title">Page not found</h1>
          <p className="section-subtitle not-found-text">
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
          <Link to="/" className="btn btn-primary">
            Go Back Home
          </Link>
        </section>
      </div>
    </main>
  )
}

export default NotFound
