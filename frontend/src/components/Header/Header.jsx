import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext.jsx';

function Header() {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div
      style={{
        padding: '30px',
        top: '0px',
        border: '2px solid white',
        borderRadius: '20px',
        margin: '30px',
        backgroundColor: '#95b8d1',
        width: '90vw',
        boxSizing: 'border-box',
      }}
    >
      <h2 style={{ textAlign: 'right', fontSize: '16px', marginTop: '-15px' }}>
        Version 1.2
      </h2>
      <Link to='/' style={{ color: 'inherit' }}>
        <h1>🪴 water me now 🪴</h1>
      </Link>
      <hr style={{ maxWidth: '500px', width: '100%', marginLeft: '0' }}></hr>
      <p style={{ fontSize: '22px', marginLeft: '20px' }}>
        Plant management app
      </p>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <span>You are logged {isLoggedIn ? 'in' : 'out'}</span>
        {isLoggedIn ? (
          <button
            type='button'
            onClick={handleLogout}
            style={{
              fontSize: '1em',
              padding: '0.45em 1em',
              marginBottom: '0',
              backgroundColor: 'var(--color-red)',
              color: '#111',
            }}
          >
            Log out
          </button>
        ) : (
          <>
            <Link to='/login'>
              <button
                type='button'
                style={{
                  fontSize: '1em',
                  padding: '0.45em 1em',
                  marginBottom: '0',
                  backgroundColor: 'var(--color-green)',
                  color: '#111',
                }}
              >
                Log in
              </button>
            </Link>
            <Link to='/register'>
              <button
                type='button'
                style={{
                  fontSize: '1em',
                  padding: '0.45em 1em',
                  marginBottom: '0',
                  backgroundColor: 'var(--color-yellow)',
                  color: '#111',
                }}
              >
                Register
              </button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Header;
