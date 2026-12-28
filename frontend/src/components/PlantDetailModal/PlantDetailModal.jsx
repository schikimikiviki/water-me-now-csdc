import { Link } from 'react-router-dom';
import MediaImage from '../MediaImage/MediaImage';
import GalleryView from '../GalleryView/GalleryView';

function formatEnum(value) {
  if (!value) return '—';
  const str = String(value).replaceAll('_', ' ').toLowerCase();
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function PlantDetailModal({
  plant,
  allPlants,
  allPests,
  relevantTasks,
  onClose,
  onEdit,
}) {
  if (!plant) return null;

  const companions = (plant.companionPlants || [])
    .map((id) => (allPlants || []).find((p) => p.id === id))
    .filter(Boolean);

  const pests = (plant.commonPests || [])
    .map((id) => (allPests || []).find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div
      className='popup-overlay'
      role='dialog'
      aria-modal='true'
      aria-labelledby='plant-detail-title'
      onClick={onClose}
    >
      <div
        className='popup plant-detail-modal'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Vintage 70s dusty pink header band */}
        <div className='pdm-header'>
          <div className='pdm-header-left'>
            <h2 id='plant-detail-title' className='pdm-title'>
              {plant.name}
            </h2>
            <span className='plant-id'>#{plant.id}</span>
          </div>

          <div className='pdm-header-right'>
            <span className='pdm-chip' title='Icon placeholder (64×64 px)'>
              {formatEnum(plant.hardiness)}
            </span>
            <span className='pdm-chip' title='Icon placeholder (64×64 px)'>
              {formatEnum(plant.ideal_location)}
            </span>
            <span className='pdm-chip' title='Icon placeholder (64×64 px)'>
              {plant.perennial ? 'Perennial' : 'Annual'}
            </span>
            {!plant.isAlive && (
              <span className='pdm-chip pdm-chip-dead'>Not alive</span>
            )}
            <button type='button' className='close-button pdm-close' onClick={onClose}>
              X
            </button>
          </div>
        </div>

        {/* Balanced 2-column body */}
        <div className='pdm-body'>
          <div className='pdm-left'>
            <MediaImage
              imageFile={plant.imageFile}
              alt={plant.name}
              width={280}
              height={280}
              label='No plant photo'
              className='pdm-photo'
            />

            <div className='pdm-quick-facts'>
              <div className='pdm-fact-row'>
                <span>Origin</span>
                <strong>{plant.origin || '—'}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Light</span>
                <strong>{formatEnum(plant.ideal_location)}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Soil</span>
                <strong>{formatEnum(plant.soil_type)}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Placement</span>
                <strong>{formatEnum(plant.ideal_placement)}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Perennial</span>
                <strong>{plant.perennial ? 'Yes' : 'No'}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Alive</span>
                <strong>{plant.isAlive ? 'Yes' : 'No'}</strong>
              </div>
            </div>

            {plant.galleryImages?.length > 0 && (
              <div className='pdm-gallery'>
                <GalleryView images={plant.galleryImages} />
              </div>
            )}
          </div>

          <div className='pdm-right'>
            <div className='pdm-section'>
              <h3>Hardiness</h3>
              <p>
                <strong>{formatEnum(plant.hardiness)}</strong>
                {plant.hardiness_info ? ` — ${plant.hardiness_info}` : ''}
              </p>
            </div>

            {plant.propagation && (
              <div className='pdm-section'>
                <h3>Propagation</h3>
                <p>{plant.propagation}</p>
              </div>
            )}

            {plant.featureList?.length > 0 && (
              <div className='pdm-section'>
                <h3>Features</h3>
                <div className='pdm-tags'>
                  {plant.featureList.map((f) => (
                    <span key={f} className='pdm-tag pdm-tag-cream'>
                      {formatEnum(f)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {plant.uses?.length > 0 && (
              <div className='pdm-section'>
                <h3>Uses</h3>
                <p>{plant.uses.join(' · ')}</p>
              </div>
            )}

            {plant.extraInfo && (
              <div className='pdm-section'>
                <h3>Extra info</h3>
                <p>{plant.extraInfo}</p>
              </div>
            )}

            {companions.length > 0 && (
              <div className='pdm-section'>
                <h3>Companion plants</h3>
                <div className='pdm-tags'>
                  {companions.map((c) => (
                    <Link
                      key={c.id}
                      to={`/plants/${c.id}`}
                      onClick={onClose}
                      className='pdm-tag pdm-tag-orange'
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {pests.length > 0 && (
              <div className='pdm-section'>
                <h3>Common pests</h3>
                <div className='pdm-tags'>
                  {pests.map((p) => (
                    <Link
                      key={p.id}
                      to={`/pests/${p.id}`}
                      onClick={onClose}
                      className='pdm-tag pdm-tag-pink'
                    >
                      {p.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relevantTasks?.length > 0 && (
              <div className='pdm-section'>
                <h3>Plant tasks</h3>
                <ul className='pdm-task-list'>
                  {relevantTasks.map((task) =>
                    task.plantTasks
                      ?.filter((pt) => pt.plantId === plant.id)
                      .map((pt, idx) => (
                        <li key={`${task.id}-${idx}`}>
                          <Link to={`/tasks/${task.id}`} onClick={onClose}>
                            <strong>{task.name}:</strong> {pt.todo || task.todo}
                          </Link>
                        </li>
                      ))
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer bar */}
        <div className='pdm-footer'>
          {onEdit && (
            <button
              type='button'
              className='retro-btn-outline'
              onClick={() => {
                onClose();
                onEdit(plant.id);
              }}
            >
              Edit plant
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

export default PlantDetailModal;
