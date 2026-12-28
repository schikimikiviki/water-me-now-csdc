import './Menu.css';
import { useNavigate, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  ['plants', 'Plants'],
  ['duework', 'Due Work'],
  ['tasks', 'Tasks'],
  ['pests', 'Pests'],
  ['admin', 'Add New'],
];

function Menu({ activeItem, setMenuItem }) {
  const navigate = useNavigate();
  const location = useLocation();

  const clickOnMenu = (value) => {
    if (location.pathname !== '/') {
      navigate('/');
    }
    setMenuItem(value);
  };

  return (
    <nav className='pipe-nav' aria-label='Main navigation'>
      {NAV_ITEMS.map(([key, label], index) => (
        <span key={key} className='pipe-nav-item'>
          {index > 0 && (
            <span className='pipe-sep' aria-hidden='true'>
              |
            </span>
          )}
          <button
            type='button'
            className={`pipe-nav-btn ${activeItem === key ? 'active' : ''}`}
            onClick={() => clickOnMenu(key)}
          >
            {label}
          </button>
        </span>
      ))}
    </nav>
  );
}

export default Menu;
