import { Link } from 'react-router-dom';
import './StartPage.css';

function StartPage() {
  return (
    <div className='start-page'>
      <section className='start-hero'>
        <div className='start-hero-copy'>
          <h1>Plant management app</h1>
          <p className='start-subtitle'>
            WaterMeNow helps plant owners manage personal indoor and outdoor
            plants, plan watering and fertilization, track care tasks, and
            consult common pest information.
          </p>
          <div className='start-actions'>
            <Link to='/login'>
              <button type='button'>Log in</button>
            </Link>
            <Link to='/register'>
              <button type='button' className='retro-btn-outline'>
                Register
              </button>
            </Link>
          </div>
        </div>

        <div className='start-poster-frame' aria-hidden='true'>
          {/* Future Vicy asset: 420×520 px vertical 70s botanical poster */}
          <div className='start-poster-inner'>
            <span className='start-placeholder-title'>Hero Poster Artwork</span>
            <span className='start-placeholder-meta'>
              420 × 520 px · for Vicy to draw
            </span>
          </div>
        </div>
      </section>

      <section className='start-accent-band'>
        <div className='start-accent-copy'>
          <h2>Plants, care tasks, and common pests</h2>
          <p>
            All personal records are tied to your account. Due dates use
            Europe/Vienna calendar dates.
          </p>
        </div>
        {/* Future Vicy asset: 1000×160 px banner strip illustration */}
        <div className='start-banner-slot' aria-hidden='true'>
          <span className='start-placeholder-title'>Banner Strip Artwork</span>
          <span className='start-placeholder-meta'>
            1000 × 160 px · for Vicy to draw
          </span>
        </div>
      </section>

      <section className='start-index'>
        <div className='start-index-row'>
          <h3>Personal plants</h3>
          <p>Create, edit, delete, and search by name or origin.</p>
        </div>
        <div className='start-index-row'>
          <h3>Due work &amp; tasks</h3>
          <p>
            Overdue, Due today, and Upcoming statuses with one-time or recurring
            completion.
          </p>
        </div>
        <div className='start-index-row'>
          <h3>Common pests</h3>
          <p>Treatment notes linked directly to susceptible plants.</p>
        </div>
      </section>
    </div>
  );
}

export default StartPage;
