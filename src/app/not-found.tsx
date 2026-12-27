import Link from 'next/link'

const NotFound = () => {
  return (
    <div className="empty">
      <h1 className="title mb-3">404: page not found</h1>
      <Link href="/" className="link">Go to workspaces</Link>
    </div>
  )
}

export default NotFound