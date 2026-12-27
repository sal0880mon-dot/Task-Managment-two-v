const IssueLabels = ({ issue, labels }: any) => {
  let labelList = []

  if (labels) {
    labelList = labels
  }

  const issueLabels = labelList.filter((label: any) => {
    return issue.labels?.some((item: any) => {
      return (item.label_id || item.label?.id || item.id) === label.id
    })
  })

  return (
    <div className="flex flex-wrap gap-1">
      {issueLabels.map((label: any) => {
        return (
          <span key={label.id} style={{ backgroundColor: label.color }} className="rounded-full px-2 py-0.5 text-xs text-white">
            {label.name}
          </span>
        )
      })}
    </div>
  )
}

export default IssueLabels