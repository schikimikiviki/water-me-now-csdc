import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import './PlantList.css';
import SunIcon from '../../assets/images/sun.svg';
import SunCloudIcon from '../../assets/images/suncloud.svg';
import CloudIcon from '../../assets/images/cloudy.svg';
import SnowflakeIcon from '../../assets/images/snowflake.svg';
import NoSlowFlakeIcon from '../../assets/images/no-snowflake.svg';
import PerennialIcon from '../../assets/images/perennial.svg';
import NotPerennialIcon from '../../assets/images/not-perennial.svg';
import GraveIcon from '../../assets/images/grave.png';
import Popup from '../Popup/Popup';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import { Link } from 'react-router-dom';
import { pathToUploads } from '../../helpers/constants';

function PlantList() {
  const [plants, setPlants] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenPlant, setChosenPlant] = useState(null);
  const [pests, setPests] = useState(null);
  const [tasks, setTasks] = useState(null);
  const [relevantTaskObject, setRelevantTaskObject] = useState({});
  const [showAliveOnly, setShowAliveOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [plantToDelete, setPlantToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    let tasksRes = await getRequest('tasks');
    const safeTasks = Array.isArray(tasksRes) ? tasksRes : [];
    setTasks(safeTasks);

    let plantsRes = await getRequest('plants');
    const safePlants = Array.isArray(plantsRes) ? plantsRes : [];
    setPlants(safePlants);

    let pestsRes = await getRequest('pests');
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

  const openPopup = () => {
    setIsPopupOpen(true);
  };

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
    console.log('Editing plant with id', id);
    setChosenPlant(plants.find((plant) => plant.id === id));
    console.log(
      'this is the data we work with: ',
      plants.find((plant) => plant.id === id)
    );

    openPopup();
  };

  const getCompanionList = (idList) => {
    const companions = plants.filter((plant) => idList.includes(plant.id));

    return (
      <ul className='companion-list'>
        {companions.map((plant) => (
          <Link key={plant.id} to={`/plants/${plant.id}`}>
            <li>{plant.name}</li>
          </Link>
        ))}
      </ul>
    );
  };

  const generateCommonPestList = (idList) => {
    if (pests?.length > 0) {
      const pestsFiltered = pests.filter((pest) => idList.includes(pest.id));

      return (
        <ul>
          {pestsFiltered.map((pest) => (
            <Link key={pest.id} to={`/pests/${pest.id}`}>
              <li>{pest.name}</li>
            </Link>
          ))}
        </ul>
      );
    }
  };

  const handleShowAliveOnly = () => {
    setShowAliveOnly((prev) => !prev);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setShowAliveOnly(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sortedPlants = plants
    ? [...plants].sort((a, b) => {
        const nameCompare = (a.name || '').localeCompare(b.name || '', undefined, {
          sensitivity: 'base',
        });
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

  return (
    <div className='page-div'>
      <div className='plant-list-header'>
        <h1>Plants</h1>

        <div className='plant-list-controls'>
          <h3 style={{ margin: 0 }}>Show only alive plants?</h3>

          <label className='switch' style={{ marginTop: 0 }}>
            <input
              type='checkbox'
              checked={showAliveOnly}
              onChange={handleShowAliveOnly}
            />
            <span className='slider'>
              <svg
                className='slider-icon'
                viewBox='0 0 32 32'
                xmlns='http://www.w3.org/2000/svg'
                aria-hidden='true'
                role='presentation'
              >
                <path fill='none' d='m4 16.5 8 8 16-16'></path>
              </svg>
            </span>
          </label>

          <div>
            Num of plants: {filteredPlants ? filteredPlants.length : 0}
          </div>
        </div>
      </div>

      <div className='plant-search-bar'>
        <input
          type='text'
          className='plant-search-input'
          placeholder='Search by plant name or origin...'
          aria-label='Search by plant name or origin'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button
          type='button'
          className='plant-clear-search-btn'
          onClick={handleClearSearch}
          disabled={!searchQuery && !showAliveOnly}
        >
          Clear search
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
        <ul>
          {filteredPlants.map((plant) => (
            <div className='container-plant' key={plant.id}>
              <div>
                <p className='plant-id'>{plant.id}</p>
                <img
                  src={pathToUploads + plant.imageFile}
                  alt={plant.name}
                  width={250}
                  height={350}
                  className='img-plant'
                />
                {isLoggedIn ? (
                  <div className='admin-functions'>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Edit ${plant.name}`}
                      onClick={() => {
                        handlePlantEdit(plant.id);
                      }}
                    >
                      🖊️
                    </div>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Delete ${plant.name}`}
                      onClick={() => {
                        requestPlantDelete(plant);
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
                  <Link to={`/plants/${plant.id}`}>
                    <h2>{plant.name}</h2>
                  </Link>
                  <div className='plant-emojis'>
                    {plant.hardiness == 'HARDY' ||
                    plant.hardiness == 'PARTIALLY_HARDY' ? (
                      <img
                        src={SnowflakeIcon}
                        alt='Snowflake'
                        width={40}
                        height={40}
                        className='snowflake'
                      />
                    ) : (
                      <img
                        src={NoSlowFlakeIcon}
                        alt='Snowflake'
                        width={40}
                        height={40}
                        className='snowflake'
                      />
                    )}
                    {plant.ideal_location == 'FULL_SUN' ? (
                      <img src={SunIcon} alt='Sun' width={50} height={50} />
                    ) : plant.ideal_location == 'INDIRECT_SUN' ? (
                      <img
                        src={SunCloudIcon}
                        alt='Clouds'
                        width={50}
                        height={50}
                      />
                    ) : (
                      <img
                        src={CloudIcon}
                        alt='Clouds'
                        width={50}
                        height={50}
                      />
                    )}
                    {plant.perennial ? (
                      <img
                        src={PerennialIcon}
                        alt='Clouds'
                        width={35}
                        height={35}
                        className='perennial-icon'
                      />
                    ) : (
                      <img
                        src={NotPerennialIcon}
                        alt='Clouds'
                        width={35}
                        height={35}
                        className='perennial-icon'
                      />
                    )}
                    {plant.isAlive ? (
                      <></>
                    ) : (
                      <img
                        src={GraveIcon}
                        alt='grave'
                        width={35}
                        height={38}
                        className='perennial-icon'
                        style={{ paddingLeft: '5px' }}
                      />
                    )}
                  </div>
                </div>

                <hr />
                <div>
                  🌿 <u className='space'>Origin:</u> {plant.origin}
                </div>
                <div>
                  🌿 <u className='space'>Hardiness:</u>{' '}
                  {plant.hardiness.replace('_', ' ').toLowerCase()} -{' '}
                  {plant.hardiness_info}
                </div>
                <div>
                  🌿 <u className='space'>Ideal location:</u>{' '}
                  {plant.ideal_location.replace('_', ' ').toLowerCase()}
                </div>
                <div>
                  🌿 <u className='space'>Soil type:</u>{' '}
                  {plant.soil_type.replace('_', ' ').toLowerCase()}
                </div>
                <div>
                  🌿 <u className='space'>Perennial:</u>{' '}
                  {plant.perennial ? 'Yes' : 'No'}
                </div>
                {plant.featureList.length > 0 && (
                  <div>
                    🌿 <u className='space'>Features:</u>{' '}
                    {plant.featureList
                      .join(', ')
                      .replaceAll('_', ' ')
                      .toLowerCase()}
                  </div>
                )}
                <div>
                  🌿 <u className='space'>Ideal placement:</u>{' '}
                  {plant.ideal_placement.replace('_', ' ').toLowerCase()}
                </div>
                <div>
                  🌿 <u className='space'>Propagation:</u> {plant.propagation}
                </div>
                {plant.companionPlants && plant.companionPlants.length > 0 && (
                  <div>
                    🌿 <u className='space'>Companion plants:</u>{' '}
                    {getCompanionList(plant.companionPlants)}
                  </div>
                )}
                {plant.uses.length > 0 && (
                  <div>
                    🌿 <u className='space'>Uses:</u>
                    <ul>
                      {plant.uses.map((use, index) => (
                        <li key={index}>{use}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {plant.commonPests.length > 0 && (
                  <div>
                    🌿 <u className='space'>Common pests:</u>
                    {generateCommonPestList(plant.commonPests)}
                  </div>
                )}

                {plant.plantTasks.length > 0 && (
                  <div>
                    🌿 <u className='space'>Plant tasks:</u>
                    <ul>
                      {relevantTaskObject[plant.id]?.relevantTasks.map((task) =>
                        task.plantTasks
                          ?.filter((pt) => pt.plantId === plant.id)
                          .map((pt, index) => (
                            <Link to={`/tasks/${task.id}`}>
                              <li key={`${task.id}-${index}`}>
                                {task.name}: {pt.todo}
                              </li>
                            </Link>
                          ))
                      )}
                    </ul>
                  </div>
                )}

                {plant.extraInfo?.length > 0 && (
                  <div>
                    🌿 <u className='space'>Extra info:</u>
                    {plant.extraInfo}
                  </div>
                )}
              </div>
            </div>
          ))}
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
        </ul>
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
