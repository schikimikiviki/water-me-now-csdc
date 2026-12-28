import { Link } from 'react-router-dom';
import MediaImage from '../MediaImage/MediaImage';
import { formatDateVienna, formatRepetitionCycle } from '../../helpers/dateUtils';

function TaskDetailModal({ task, plants, onClose, onEdit }) {
  if (!task) return null;

  const isRepeated = Boolean(task.isRepeated || task.repeatedTaskFlag);
  const cycle = formatRepetitionCycle(task.repetition || task.repetitionCycle);

  return (
    <div
      className='popup-overlay'
      role='dialog'
      aria-modal='true'
      aria-labelledby='task-detail-title'
      onClick={onClose}
    >
      <div
        className='popup plant-detail-modal'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Orange Vintage 70s header band */}
        <div className='pdm-header pdm-header-task'>
          <div className='pdm-header-left'>
            <h2 id='task-detail-title' className='pdm-title pdm-title-light'>
              {task.name}
            </h2>
            <span className='plant-id'>#{task.id}</span>
          </div>

          <div className='pdm-header-right'>
            <span className='pdm-tag pdm-tag-cream'>
              {isRepeated ? cycle || 'Repeating' : 'One-time'}
            </span>
            <button
              type='button'
              className='close-button pdm-close pdm-close-navy'
              onClick={onClose}
            >
              X
            </button>
          </div>
        </div>

        <div className='pdm-body'>
          <div className='pdm-left'>
            <MediaImage
              imageFile={task.imageFile}
              alt={task.name}
              width={280}
              height={240}
              label='No task photo'
              className='pdm-photo'
            />

            <div className='pdm-quick-facts'>
              <div className='pdm-fact-row'>
                <span>Due date</span>
                <strong>{formatDateVienna(task.date)}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Repeats</span>
                <strong>{isRepeated ? cycle || 'Yes' : 'One-time'}</strong>
              </div>
              <div className='pdm-fact-row'>
                <span>Linked plants</span>
                <strong>{task.plantTasks?.length || 0}</strong>
              </div>
            </div>
          </div>

          <div className='pdm-right'>
            <div className='pdm-section'>
              <h3>Todo</h3>
              <p>{task.todo || '—'}</p>
            </div>

            <div className='pdm-section'>
              <h3>Plants for task</h3>
              {task.plantTasks && task.plantTasks.length > 0 ? (
                <ul className='pdm-task-list'>
                  {task.plantTasks.map((pt, idx) => {
                    const plant = (plants || []).find(
                      (p) => p.id == pt.plantId
                    );
                    return (
                      <li key={idx}>
                        {plant ? (
                          <Link to={`/plants/${plant.id}`} onClick={onClose}>
                            <strong>{plant.name}:</strong> {pt.todo || task.todo}
                          </Link>
                        ) : (
                          <span>{pt.todo || task.todo}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>Generic task (not linked to a specific plant).</p>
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
                onEdit(task.id);
              }}
            >
              Edit task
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

export default TaskDetailModal;
