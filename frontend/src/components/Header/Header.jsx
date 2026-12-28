import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext.jsx';
import '../Menu/Menu.css';

function Header({ nav }) {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className='retro-header'>
      <div className='retro-header-top'>
        <Link to='/' className='retro-brand'>
          {/* Future Vicy asset: 64×64 px square logo mark */}
          <span className='retro-logo-mark' aria-hidden='true' title='64×64 px logo placeholder for Vicy'>
            <span className='retro-logo-size'>64×64</span>
            <span className='retro-logo-label'>LOGO</span>
          </span>
          <span className='retro-brand-text'>WaterMeNow</span>
        </Link>

        {nav && <div className='retro-nav-desktop'>{nav}</div>}

        <div className='retro-header-actions'>
          {isLoggedIn ? (
            <button
              type='button'
              className='retro-header-btn'
              onClick={handleLogout}
            >
              Log out
            </button>
          ) : (
            <Link to='/login'>
              <button type='button' className='retro-header-btn'>
                Log in
              </button>
            </Link>
          )}
        </div>
      </div>

      {nav && <div className='retro-nav-mobile'>{nav}</div>}
    </header>
  );
}

export default Header;
