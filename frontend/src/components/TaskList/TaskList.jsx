import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import './TaskList.css';
import TaskPopup from '../TaskPopup/TaskPopup';
import TaskDetailModal from '../TaskDetailModal/TaskDetailModal';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import MediaImage from '../MediaImage/MediaImage';
import { formatDateVienna, formatRepetitionCycle } from '../../helpers/dateUtils';

function TaskList() {
  const [tasks, setTasks] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenTask, setChosenTask] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [plants, setPlants] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    const tasksRes = await getRequest('tasks');
    setTasks(Array.isArray(tasksRes) ? tasksRes : []);

    const plantsRes = await getRequest('plants');
    setPlants(Array.isArray(plantsRes) ? plantsRes : []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTaskEdit = (id) => {
    setChosenTask(tasks.find((task) => task.id === id));
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    fetchData();
  };

  const requestTaskDelete = (task) => {
    setDeleteError('');
    setTaskToDelete(task);
  };

  const confirmTaskDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const response = await deleteSomethingWithId('tasks', taskToDelete.id);
      if (response && response.success !== false) {
        setTaskToDelete(null);
        await fetchData();
      } else {
        setDeleteError(
          `Failed to delete task "${taskToDelete.name}". Please try again.`
        );
        setTaskToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      setDeleteError(
        `Error deleting task "${taskToDelete.name}". No changes were confirmed.`
      );
      setTaskToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className='page-div'>
      <div className='plant-list-header' style={{ marginBottom: '24px' }}>
        <h1>Tasks</h1>
        <span className='plant-count-label'>
          {tasks ? tasks.length : 0} tasks
        </span>
      </div>

      {deleteError && (
        <div className='list-error-banner' role='alert'>
          {deleteError}
        </div>
      )}

      {tasks === null ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className='list-empty-state'>
          <p>No planned care tasks</p>
        </div>
      ) : (
        <div className='tasks-grid'>
          {tasks.map((task) => {
            const isRepeated = Boolean(
              task.isRepeated || task.repeatedTaskFlag
            );
            const cycle = formatRepetitionCycle(
              task.repetition || task.repetitionCycle
            );
            return (
              <article className='task-grid-card' key={task.id}>
                <div className='task-card-top-strip'>
                  <span className='plant-id'>#{task.id}</span>
                  <span className='task-cycle-tag'>
                    {isRepeated ? cycle || 'Repeating' : 'One-time'}
                  </span>
                </div>

                <button
                  type='button'
                  className='plant-card-media-link plant-card-media-btn'
                  onClick={() => setDetailTask(task)}
                  aria-label={`View details for ${task.name}`}
                >
                  <MediaImage
                    imageFile={task.imageFile}
                    alt={task.name}
                    width={320}
                    height={180}
                    label='No task photo'
                    className='plant-card-img'
                  />
                </button>

                <div className='plant-card-heading'>
                  <button
                    type='button'
                    className='plant-card-title-btn'
                    onClick={() => setDetailTask(task)}
                  >
                    <h2 className='plant-card-title'>{task.name}</h2>
                  </button>
                  <div className='task-card-todo'>{task.todo}</div>
                </div>

                <div className='plant-card-meta'>
                  <div className='plant-card-meta-row'>
                    <span>Due</span>
                    <strong>{formatDateVienna(task.date)}</strong>
                  </div>
                  <div className='plant-card-meta-row'>
                    <span>Plants</span>
                    <strong>
                      {task.plantTasks?.length > 0
                        ? `${task.plantTasks.length} linked`
                        : 'Generic'}
                    </strong>
                  </div>
                </div>

                <button
                  type='button'
                  className='plant-card-details-link'
                  onClick={() => setDetailTask(task)}
                >
                  View details →
                </button>

                {isLoggedIn && (
                  <div className='admin-functions plant-card-actions'>
                    <button
                      type='button'
                      className='card-action-btn retro-btn-outline'
                      aria-label={`Edit ${task.name}`}
                      onClick={() => handleTaskEdit(task.id)}
                    >
                      Edit
                    </button>
                    <button
                      type='button'
                      className='card-action-btn'
                      aria-label={`Delete ${task.name}`}
                      onClick={() => requestTaskDelete(task)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {detailTask && (
        <TaskDetailModal
          task={detailTask}
          plants={plants}
          onClose={() => setDetailTask(null)}
          onEdit={isLoggedIn ? handleTaskEdit : null}
        />
      )}

      {isPopupOpen && (
        <TaskPopup
          taskData={chosenTask}
          onClose={closePopup}
          allPlants={plants}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title='Delete task?'
        message={
          taskToDelete
            ? `Are you sure you want to delete task "${taskToDelete.name}" (ID: ${taskToDelete.id})?`
            : ''
        }
        details={[
          'This will remove the pending task, its PlantTask links, and any future pending occurrences.',
          'Completed historical records remain preserved where supported.',
          'Linked plants themselves will NOT be deleted.',
        ]}
        confirmLabel='Delete task'
        isProcessing={isDeleting}
        onConfirm={confirmTaskDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}

export default TaskList;
