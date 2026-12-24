import { Link } from 'react-router-dom'

function BrandMark({ compact = false }) {
  return (
    <Link className="brand" to="/" aria-label="HomeEase home">
      <img className="brand__mark" src="/homeease-mark.svg" alt="" />
      {!compact && <span className="brand__name">homeease</span>}
    </Link>
  )
}

export default BrandMark
