const Loading = ({ error }: any) => {
  if (error) {
    return <p>{error}</p>
  }

  return <p className="animate-pulse text-neutral-500">Loading…</p>
}

export default Loading