import './Menu.css';
import { useNavigate, useLocation } from 'react-router-dom';

function Menu({ activeItem, setMenuItem }) {
  const navigate = useNavigate();
  const location = useLocation();

  const clickOnMenu = (value) => {
    // e.g. when we are on some subpage
    if (location.pathname !== '/') {
      navigate('/');
    }

    setMenuItem(value);
  };

  return (
    <div className='menu-div'>
      <button
        type='button'
        className={activeItem === 'plants' ? 'menu-btn-active' : ''}
        onClick={() => clickOnMenu('plants')}
      >
        Plants
      </button>
      <button
        type='button'
        className={activeItem === 'duework' ? 'menu-btn-active' : ''}
        onClick={() => clickOnMenu('duework')}
      >
        Due Work
      </button>
      <button
        type='button'
        className={activeItem === 'tasks' ? 'menu-btn-active' : ''}
        onClick={() => clickOnMenu('tasks')}
      >
        Tasks
      </button>
      <button
        type='button'
        className={activeItem === 'pests' ? 'menu-btn-active' : ''}
        onClick={() => clickOnMenu('pests')}
      >
        Common pests
      </button>
      <button
        type='button'
        className={activeItem === 'admin' ? 'menu-btn-active' : ''}
        onClick={() => clickOnMenu('admin')}
      >
        Admin area
      </button>
    </div>
  );
}

export default Menu;
