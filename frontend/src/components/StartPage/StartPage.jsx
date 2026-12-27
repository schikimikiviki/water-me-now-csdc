import { Link } from 'react-router-dom';
import './StartPage.css';

function StartPage() {
  return (
    <div className='start-page'>
      <div className='start-card'>
        <h1>Welcome to Water Me Now 🪴</h1>
        <p className='start-subtitle'>
          Keep track of your personal indoor and outdoor plants, plan watering
          and fertilization, manage recurring care tasks, and consult common
          pest information—all in one place.
        </p>

        <div className='start-features'>
          <div className='start-feature-item'>
            <span>🌿</span>
            <div>
              <strong>Personal Plant Collection</strong>
              <p>Store care details, images, companion plants, and search easily.</p>
            </div>
          </div>
          <div className='start-feature-item'>
            <span>💧</span>
            <div>
              <strong>Due Work & Recurring Tasks</strong>
              <p>See overdue, due today, and upcoming tasks and record completions.</p>
            </div>
          </div>
          <div className='start-feature-item'>
            <span>🐛</span>
            <div>
              <strong>Common Pest Information</strong>
              <p>Document pests, treatment todos, and susceptible plants.</p>
            </div>
          </div>
        </div>

        <div className='start-actions'>
          <Link to='/login'>
            <button type='button' className='start-btn-primary'>
              Log in
            </button>
          </Link>
          <Link to='/register'>
            <button type='button' className='start-btn-secondary'>
              Create an account
            </button>
          </Link>
        </div>

        <p className='start-note'>
          Please log in or register to access your personal plants, tasks, and
          pest records.
        </p>
      </div>
    </div>
  );
}

export default StartPage;
