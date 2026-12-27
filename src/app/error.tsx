'use client'

const ErrorPage = ({ reset }: any) => {
  return (
    <div className="empty">
      <h1 className="title mb-3">Something went wrong</h1>
      <button onClick={reset} className="btn">Try again</button>
    </div>
  )
}

export default ErrorPage