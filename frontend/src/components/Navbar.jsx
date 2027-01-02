
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
      alert('Unable to logout. Please try again.')
    }
  }

  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        SCATCH
      </Link>

      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/products">Collections</Link></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>

      <div className="nav-actions">

        {user ? (
          <>
            <Link to="/profile" className="login-btn">
              My Profile
            </Link>

            <button
              onClick={handleLogout}
              className="login-btn"
              type="button"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="login-btn">
              Register
            </Link>
          </>
        )}

        <Link to="/cart" className="cart-btn">
          Cart ({cartCount})
        </Link>

      </div>

    </nav>
  )
}

export default Navbar
