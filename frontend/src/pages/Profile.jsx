
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Profile() {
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

  if (!user) {
    return <h2>Loading profile...</h2>
  }

  return (
    <>
      <Navbar />

      <main className="auth-page">
        <div className="auth-card">
          <h1>My Profile</h1>

          <p className="auth-subtitle">
            Welcome to your SCATCH account!
          </p>

          <div style={{ marginTop: '25px', textAlign: 'left' }}>
            <p><strong>Name:</strong> {user.fullname || 'Not available'}</p>
            <p><strong>Email:</strong> {user.email || 'Not available'}</p>
            <p><strong>Role:</strong> {user.role || 'User'}</p>
          </div>

          <button
            onClick={handleLogout}
            className="auth-btn"
            style={{ marginTop: '25px' }}
          >
            Logout
          </button>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Profile
