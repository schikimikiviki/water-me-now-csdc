import { Link } from 'react-router-dom';
import MediaImage from '../MediaImage/MediaImage';

function PestDetailModal({ pest, plants, onClose, onEdit }) {
  if (!pest) return null;

  const linkedPlants = (pest.plantList || [])
    .map((id) => (plants || []).find((p) => p.id == id))
    .filter(Boolean);

  return (
    <div
      className='popup-overlay'
      role='dialog'
      aria-modal='true'
      aria-labelledby='pest-detail-title'
      onClick={onClose}
    >
      <div
        className='popup plant-detail-modal'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Deep navy Vintage 70s header band */}
        <div className='pdm-header pdm-header-pest'>
          <div className='pdm-header-left'>
            <h2 id='pest-detail-title' className='pdm-title pdm-title-light'>
              {pest.name}
            </h2>
            <span className='plant-id'>#{pest.id}</span>
          </div>

          <div className='pdm-header-right'>
            <span className='pdm-tag pdm-tag-cream'>
              {linkedPlants.length}{' '}
              {linkedPlants.length === 1 ? 'plant' : 'plants'}
            </span>
            <button
              type='button'
              className='close-button pdm-close'
              onClick={onClose}
            >
              X
            </button>
          </div>
        </div>

        <div className='pdm-body'>
          <div className='pdm-left'>
            <MediaImage
              imageFile={pest.imageFile}
              alt={pest.name}
              width={280}
              height={240}
              label='No pest photo'
              className='pdm-photo'
            />
          </div>

          <div className='pdm-right'>
            <div className='pdm-section'>
              <h3>Todo when this pest occurs</h3>
              <p>{pest.todo || '—'}</p>
            </div>

            <div className='pdm-section'>
              <h3>Susceptible plants</h3>
              {linkedPlants.length > 0 ? (
                <div className='pdm-tags'>
                  {linkedPlants.map((plant) => (
                    <Link
                      key={plant.id}
                      to={`/plants/${plant.id}`}
                      onClick={onClose}
                      className='pdm-tag pdm-tag-pink'
                    >
                      {plant.name}
                    </Link>
                  ))}
                </div>
              ) : (
                <p>No susceptible plants</p>
              )}
            </div>
          </div>
        </div>

        <div className='pdm-footer'>
          {onEdit && (
            <button
              type='button'
              className='retro-btn-outline'
              onClick={() => {
                onClose();
                onEdit(pest.id);
              }}
            >
              Edit pest
            </button>
          )}
          <button type='button' onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default PestDetailModal;
