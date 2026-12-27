const Modal = ({ title, onClose, children }: any) => {
  return (
    <div className="panel">
      <button onClick={onClose} className="link self-end text-sm">Close</button>
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </div>
  )
}

export default Modal