function BrandMark({ compact = false }) {
  return (
    <a className="brand" href="#home" aria-label="HomeEase home">
      <img className="brand__mark" src="/homeease-mark.svg" alt="" />
      {!compact && <span className="brand__name">homeease</span>}
    </a>
  )
}

export default BrandMark
