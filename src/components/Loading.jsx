import '../styles/Home.css'

function Loading({ message = 'Loading products...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}

export default Loading
