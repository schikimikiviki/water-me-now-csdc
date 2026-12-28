import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import './PlantList.css';
import Popup from '../Popup/Popup';
import PlantDetailModal from '../PlantDetailModal/PlantDetailModal';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import MediaImage from '../MediaImage/MediaImage';

function formatEnum(value) {
  if (!value) return '—';
  const str = String(value).replaceAll('_', ' ').toLowerCase();
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function PlantList() {
  const [plants, setPlants] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenPlant, setChosenPlant] = useState(null);
  const [detailPlant, setDetailPlant] = useState(null);
  const [pests, setPests] = useState(null);
  const [tasks, setTasks] = useState(null);
  const [relevantTaskObject, setRelevantTaskObject] = useState({});
  const [showAliveOnly, setShowAliveOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [plantToDelete, setPlantToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    const tasksRes = await getRequest('tasks');
    const safeTasks = Array.isArray(tasksRes) ? tasksRes : [];
    setTasks(safeTasks);

    const plantsRes = await getRequest('plants');
    const safePlants = Array.isArray(plantsRes) ? plantsRes : [];
    setPlants(safePlants);

    const pestsRes = await getRequest('pests');
    const safePests = Array.isArray(pestsRes) ? pestsRes : [];
    setPests(safePests);

    const taskMap = {};
    safePlants.forEach((plant) => {
      const relevantTasks = safeTasks.filter((task) =>
        task.plantTasks.some((pt) => pt.plantId === plant.id)
      );
      taskMap[plant.id] = { relevantTasks };
    });

    setRelevantTaskObject(taskMap);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const closePopup = () => {
    setIsPopupOpen(false);
    fetchData();
  };

  const requestPlantDelete = (plant) => {
    setDeleteError('');
    setPlantToDelete(plant);
  };

  const confirmPlantDelete = async () => {
    if (!plantToDelete) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const response = await deleteSomethingWithId('plants', plantToDelete.id);

      if (response && response.success !== false) {
        setPlantToDelete(null);
        await fetchData();
      } else {
        setDeleteError(
          `Failed to delete plant "${plantToDelete.name}". Please try again.`
        );
        setPlantToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting plant:', error);
      setDeleteError(
        `Error deleting plant "${plantToDelete.name}". No changes were confirmed.`
      );
      setPlantToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePlantEdit = (id) => {
    setChosenPlant(plants.find((plant) => plant.id === id));
    setIsPopupOpen(true);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setShowAliveOnly(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sortedPlants = plants
    ? [...plants].sort((a, b) => {
        const nameCompare = (a.name || '').localeCompare(
          b.name || '',
          undefined,
          { sensitivity: 'base' }
        );
        if (nameCompare !== 0) return nameCompare;
        return Number(a.id) - Number(b.id);
      })
    : null;

  const filteredPlants = sortedPlants
    ? sortedPlants.filter((plant) => {
        if (showAliveOnly && !plant.isAlive) return false;
        if (!normalizedQuery) return true;
        const nameMatch = (plant.name || '')
          .toLowerCase()
          .includes(normalizedQuery);
        const originMatch = (plant.origin || '')
          .toLowerCase()
          .includes(normalizedQuery);
        return nameMatch || originMatch;
      })
    : null;

  const getTaskSummary = (plant) => {
    if (!plant.isAlive) return 'Not alive';
    const count = plant.plantTasks?.length || 0;
    if (count === 0) return 'No tasks';
    return `${count} ${count === 1 ? 'task' : 'tasks'}`;
  };

  return (
    <div className='page-div'>
      <div className='plant-list-header'>
        <h1>Plants</h1>
        <span className='plant-count-label'>
          {filteredPlants ? filteredPlants.length : 0} plants
        </span>
      </div>

      <div className='plant-search-bar'>
        <div className='plant-search-input-wrap'>
          <input
            type='text'
            className='plant-search-input'
            placeholder='Search name or origin'
            aria-label='Search by plant name or origin'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type='button'
              className='plant-search-x-btn'
              aria-label='Clear search text'
              onClick={() => setSearchQuery('')}
            >
              ×
            </button>
          )}
        </div>

        <label className='alive-filter-box'>
          <input
            type='checkbox'
            checked={showAliveOnly}
            onChange={() => setShowAliveOnly((prev) => !prev)}
          />
          <span>Alive only</span>
        </label>

        <button
          type='button'
          className='plant-clear-search-btn'
          onClick={handleClearSearch}
          disabled={!searchQuery && !showAliveOnly}
        >
          Reset filters
        </button>
      </div>

      {deleteError && (
        <div className='list-error-banner' role='alert'>
          {deleteError}
        </div>
      )}

      {plants === null ? (
        <p>Loading plants...</p>
      ) : plants.length === 0 ? (
        <div className='list-empty-state'>
          <p>No plants yet!</p>
        </div>
      ) : filteredPlants.length === 0 ? (
        <div className='list-empty-state'>
          <p>No matching plants</p>
        </div>
      ) : (
        <div className='plants-grid'>
          {filteredPlants.map((plant) => (
            <article className='plant-grid-card' key={plant.id}>
              <button
                type='button'
                className='plant-card-media-link plant-card-media-btn'
                onClick={() => setDetailPlant(plant)}
                aria-label={`View details for ${plant.name}`}
              >
                <MediaImage
                  imageFile={plant.imageFile}
                  alt={plant.name}
                  width={320}
                  height={200}
                  label='No plant photo'
                  className='plant-card-img'
                />
              </button>

              <div className='plant-card-heading'>
                <span className='plant-card-id'>#{plant.id}</span>
                <button
                  type='button'
                  className='plant-card-title-btn'
                  onClick={() => setDetailPlant(plant)}
                >
                  <h2 className='plant-card-title'>{plant.name}</h2>
                </button>
                <div className='plant-card-origin'>{plant.origin}</div>
              </div>

              <div className='plant-card-meta'>
                <div className='plant-card-meta-row'>
                  <span>Light</span>
                  <strong>{formatEnum(plant.ideal_location)}</strong>
                </div>
                <div className='plant-card-meta-row'>
                  <span>Soil</span>
                  <strong>{formatEnum(plant.soil_type)}</strong>
                </div>
                <div className='plant-card-meta-row'>
                  <span>Tasks</span>
                  <strong>{getTaskSummary(plant)}</strong>
                </div>
              </div>

              <button
                type='button'
                className='plant-card-details-link'
                onClick={() => setDetailPlant(plant)}
              >
                View details →
              </button>

              {isLoggedIn && (
                <div className='admin-functions plant-card-actions'>
                  <button
                    type='button'
                    className='card-action-btn retro-btn-outline'
                    aria-label={`Edit ${plant.name}`}
                    onClick={() => handlePlantEdit(plant.id)}
                  >
                    Edit
                  </button>
                  <button
                    type='button'
                    className='card-action-btn'
                    aria-label={`Delete ${plant.name}`}
                    onClick={() => requestPlantDelete(plant)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {detailPlant && (
        <PlantDetailModal
          plant={detailPlant}
          allPlants={plants}
          allPests={pests}
          relevantTasks={relevantTaskObject[detailPlant.id]?.relevantTasks}
          onClose={() => setDetailPlant(null)}
          onEdit={isLoggedIn ? handlePlantEdit : null}
        />
      )}

      {isPopupOpen && (
        <Popup
          plantData={chosenPlant}
          onClose={closePopup}
          allPlantsData={plants}
          allPestsData={pests}
          plantRelevantTasks={relevantTaskObject[chosenPlant.id]}
          allTasksData={tasks}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(plantToDelete)}
        title='Delete plant?'
        message={
          plantToDelete
            ? `Are you sure you want to delete "${plantToDelete.name}" (ID: ${plantToDelete.id})?`
            : ''
        }
        details={[
          'This will also delete all PlantTasks (plant-task links) belonging to this plant.',
          'Its pending task occurrences and completion records will be removed.',
          'Its pest links and companion references on other plants will be removed.',
          'Generic care-task definitions, pest records, and other plants remain unchanged.',
        ]}
        confirmLabel='Delete plant'
        isProcessing={isDeleting}
        onConfirm={confirmPlantDelete}
        onCancel={() => setPlantToDelete(null)}
      />
    </div>
  );
}

export default PlantList;
