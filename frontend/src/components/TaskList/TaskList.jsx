import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import './TaskList.css';
import TaskPopup from '../TaskPopup/TaskPopup';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import { Link } from 'react-router-dom';
import { pathToUploads } from '../../helpers/constants';
import { formatDateVienna, formatRepetitionCycle } from '../../helpers/dateUtils';

function TaskList() {
  const [tasks, setTasks] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenTask, setChosenTask] = useState(null);
  const [plants, setPlants] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    let tasksRes = await getRequest('tasks');
    setTasks(Array.isArray(tasksRes) ? tasksRes : []);

    let plantsRes = await getRequest('plants');
    setPlants(Array.isArray(plantsRes) ? plantsRes : []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTaskEdit = (id) => {
    console.log('Editing task with id', id);
    setChosenTask(tasks.find((task) => task.id === id));
    openPopup();
  };

  const openPopup = () => {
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

  const generatePlantForPlantId = (plantID, todo) => {
    if (plants?.length > 0) {
      let chosenPlant = plants.find((plant) => plant.id == plantID);
      if (!chosenPlant) return null;

      return (
        <p>
          <Link to={`/plants/${chosenPlant.id}`}>
            {chosenPlant.name} : {todo}
          </Link>
        </p>
      );
    }
    return null;
  };

  return (
    <div className='page-div'>
      <h1>Tasks</h1>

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
        <ul>
          {tasks.map((task) => (
            <div key={task.id} className='container-plant'>
              <div>
                <p className='plant-id'>{task.id}</p>
                <img
                  src={pathToUploads + task.imageFile}
                  alt={task.name}
                  width={250}
                  height={350}
                  className='img-plant'
                />
                {isLoggedIn ? (
                  <div className='admin-functions'>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Edit ${task.name}`}
                      onClick={() => {
                        handleTaskEdit(task.id);
                      }}
                    >
                      🖊️
                    </div>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Delete ${task.name}`}
                      onClick={() => {
                        requestTaskDelete(task);
                      }}
                    >
                      🗑️
                    </div>
                  </div>
                ) : (
                  <div></div>
                )}
              </div>
              <div className='plant-details'>
                <div className='plant-shortinfo'>
                  <Link to={`/tasks/${task.id}`}>
                    <h2>{task.name}</h2>
                  </Link>
                </div>

                <hr />
                <div>
                  🌿 <u className='space'>Todo:</u> {task.todo}
                </div>
                <div className='flex'>
                  🌿 <u className='space'>Due date:</u>{' '}
                  <div>{formatDateVienna(task.date)}</div>
                </div>
                {(task.isRepeated || task.repeatedTaskFlag) && (
                  <div>
                    🔁 <u className='space'>Repeats:</u>{' '}
                    {formatRepetitionCycle(
                      task.repetition || task.repetitionCycle
                    ) || 'Yes'}
                  </div>
                )}

                {task.plantTasks && task.plantTasks.length > 0 && (
                  <div>
                    🌿 <u className='space'>Plants for task:</u>
                    <ul>
                      {task.plantTasks.map((pt, index) => (
                        <li key={index}>
                          {generatePlantForPlantId(pt.plantId, pt.todo)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isPopupOpen && (
            <TaskPopup
              taskData={chosenTask}
              onClose={closePopup}
              allPlants={plants}
            />
          )}
        </ul>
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
