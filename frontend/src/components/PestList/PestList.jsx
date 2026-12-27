import './PestList.css';
import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import PestPopup from '../PestPopup/PestPopup';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import { Link } from 'react-router-dom';
import { pathToUploads } from '../../helpers/constants';

function PestList() {
  const [pests, setPests] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenPest, setChosenPest] = useState();
  const [plants, setPlants] = useState([]);
  const [pestToDelete, setPestToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    let pestsRes = await getRequest('pests');
    setPests(Array.isArray(pestsRes) ? pestsRes : []);

    let plantsRes = await getRequest('plants');
    setPlants(Array.isArray(plantsRes) ? plantsRes : []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const requestPestDelete = (pest) => {
    setDeleteError('');
    setPestToDelete(pest);
  };

  const confirmPestDelete = async () => {
    if (!pestToDelete) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const response = await deleteSomethingWithId('pests', pestToDelete.id);

      if (response && response.success !== false) {
        setPestToDelete(null);
        await fetchData();
      } else {
        setDeleteError(
          `Failed to delete pest "${pestToDelete.name}". Please try again.`
        );
        setPestToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting pest:', error);
      setDeleteError(
        `Error deleting pest "${pestToDelete.name}". No changes were confirmed.`
      );
      setPestToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const openPopup = () => {
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    fetchData();
  };

  const handlePestEdit = (id) => {
    console.log('Editing pest with id', id);
    setChosenPest(pests.find((pest) => pest.id === id));
    openPopup();
  };

  const getLinkedPlantNames = (pest) => {
    if (!pest?.plantList || !Array.isArray(plants)) return [];
    return pest.plantList
      .map((id) => plants.find((p) => p.id == id)?.name)
      .filter(Boolean);
  };

  const generateSusceptiblePlants = (plantIds) => {
    if (!plants || plants.length === 0) return null;

    return plantIds.map((id) => {
      const plant = plants.find((plant) => plant.id == id);
      if (!plant) return null;

      return (
        <div className='plant-div' key={id}>
          <div className='inner-plant'>
            <div className='plant-name'>
              <ul>
                <Link to={`/plants/${plant.id}`}>
                  <li>{plant.name}</li>
                </Link>
              </ul>
            </div>
          </div>
        </div>
      );
    });
  };

  const linkedNamesForDelete = pestToDelete
    ? getLinkedPlantNames(pestToDelete)
    : [];

  return (
    <div className='page-div'>
      <h1>Pests</h1>

      {deleteError && (
        <div className='list-error-banner' role='alert'>
          {deleteError}
        </div>
      )}

      {pests === null ? (
        <p>Loading pests...</p>
      ) : pests.length === 0 ? (
        <div className='list-empty-state'>
          <p>No pests recorded yet.</p>
        </div>
      ) : (
        <ul>
          {pests.map((pest) => (
            <div className='container-pest' key={pest.id}>
              <p className='pest-id'>{pest.id}</p>
              <div>
                <img
                  src={pathToUploads + pest.imageFile}
                  alt={pest.name}
                  width={250}
                  height={350}
                  className='img-pest'
                />
                {isLoggedIn ? (
                  <div className='admin-functions'>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Edit ${pest.name}`}
                      onClick={() => {
                        handlePestEdit(pest.id);
                      }}
                    >
                      🖊️
                    </div>
                    <div
                      role='button'
                      tabIndex={0}
                      aria-label={`Delete ${pest.name}`}
                      onClick={() => {
                        requestPestDelete(pest);
                      }}
                    >
                      🗑️
                    </div>
                  </div>
                ) : (
                  <div></div>
                )}
              </div>

              <div className='pest-details'>
                <div className='pest-shortinfo'>
                  <Link to={`/pests/${pest.id}`}>
                    <h2>{pest.name}</h2>
                  </Link>
                </div>

                <hr />
                <div>
                  <p>
                    <u>Todo when this pest occurs</u>: {pest.todo}
                  </p>
                </div>
                <div>
                  <p>
                    <u>Susceptible plants: </u>
                  </p>
                  <div>
                    {pest.plantList && pest.plantList.length > 0 ? (
                      generateSusceptiblePlants(pest.plantList)
                    ) : (
                      <div>No susceptible plants</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {isPopupOpen && (
            <PestPopup
              pestData={chosenPest}
              onClose={closePopup}
              allPestsData={pests}
              allPlantsData={plants}
            />
          )}
        </ul>
      )}

      <ConfirmModal
        isOpen={Boolean(pestToDelete)}
        title='Delete pest?'
        message={
          pestToDelete
            ? `Are you sure you want to delete pest "${pestToDelete.name}" (ID: ${pestToDelete.id})?`
            : ''
        }
        details={[
          linkedNamesForDelete.length > 0
            ? `Linked susceptible plants: ${linkedNamesForDelete.join(', ')}.`
            : 'No susceptible plants are currently linked to this pest.',
          'This removes the pest record and its links from affected plants.',
          'The plants themselves will NOT be deleted.',
        ]}
        confirmLabel='Delete pest'
        isProcessing={isDeleting}
        onConfirm={confirmPestDelete}
        onCancel={() => setPestToDelete(null)}
      />
    </div>
  );
}

export default PestList;
