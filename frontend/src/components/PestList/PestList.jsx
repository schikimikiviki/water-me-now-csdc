import './PestList.css';
import { useState, useEffect } from 'react';
import { getRequest, deleteSomethingWithId } from '../../helpers/functions';
import { useAuth } from '../../AuthContext.jsx';
import PestPopup from '../PestPopup/PestPopup';
import PestDetailModal from '../PestDetailModal/PestDetailModal';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import MediaImage from '../MediaImage/MediaImage';

function PestList() {
  const [pests, setPests] = useState(null);
  const { isLoggedIn } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [chosenPest, setChosenPest] = useState();
  const [detailPest, setDetailPest] = useState(null);
  const [plants, setPlants] = useState([]);
  const [pestToDelete, setPestToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchData = async () => {
    const pestsRes = await getRequest('pests');
    setPests(Array.isArray(pestsRes) ? pestsRes : []);

    const plantsRes = await getRequest('plants');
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

  const closePopup = () => {
    setIsPopupOpen(false);
    fetchData();
  };

  const handlePestEdit = (id) => {
    setChosenPest(pests.find((pest) => pest.id === id));
    setIsPopupOpen(true);
  };

  const getLinkedPlantNames = (pest) => {
    if (!pest?.plantList || !Array.isArray(plants)) return [];
    return pest.plantList
      .map((id) => plants.find((p) => p.id == id)?.name)
      .filter(Boolean);
  };

  const linkedNamesForDelete = pestToDelete
    ? getLinkedPlantNames(pestToDelete)
    : [];

  return (
    <div className='page-div'>
      <div className='plant-list-header' style={{ marginBottom: '24px' }}>
        <h1>Common Pests</h1>
        <span className='plant-count-label'>
          {pests ? pests.length : 0} pests
        </span>
      </div>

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
        <div className='pests-grid'>
          {pests.map((pest) => {
            const linkedCount = getLinkedPlantNames(pest).length;
            return (
              <article className='pest-grid-card' key={pest.id}>
                <div className='pest-card-top-strip'>
                  <span className='plant-id'>#{pest.id}</span>
                  <span className='pest-count-tag'>
                    {linkedCount > 0
                      ? `${linkedCount} ${
                          linkedCount === 1 ? 'plant' : 'plants'
                        }`
                      : 'No links'}
                  </span>
                </div>

                <button
                  type='button'
                  className='plant-card-media-link plant-card-media-btn'
                  onClick={() => setDetailPest(pest)}
                  aria-label={`View details for ${pest.name}`}
                >
                  <MediaImage
                    imageFile={pest.imageFile}
                    alt={pest.name}
                    width={320}
                    height={180}
                    label='No pest photo'
                    className='plant-card-img'
                  />
                </button>

                <div className='plant-card-heading'>
                  <button
                    type='button'
                    className='plant-card-title-btn'
                    onClick={() => setDetailPest(pest)}
                  >
                    <h2 className='plant-card-title'>{pest.name}</h2>
                  </button>
                  <div className='task-card-todo'>{pest.todo}</div>
                </div>

                <button
                  type='button'
                  className='plant-card-details-link'
                  onClick={() => setDetailPest(pest)}
                >
                  View details →
                </button>

                {isLoggedIn && (
                  <div className='admin-functions plant-card-actions'>
                    <button
                      type='button'
                      className='card-action-btn retro-btn-outline'
                      aria-label={`Edit ${pest.name}`}
                      onClick={() => handlePestEdit(pest.id)}
                    >
                      Edit
                    </button>
                    <button
                      type='button'
                      className='card-action-btn'
                      aria-label={`Delete ${pest.name}`}
                      onClick={() => requestPestDelete(pest)}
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

      {detailPest && (
        <PestDetailModal
          pest={detailPest}
          plants={plants}
          onClose={() => setDetailPest(null)}
          onEdit={isLoggedIn ? handlePestEdit : null}
        />
      )}

      {isPopupOpen && (
        <PestPopup
          pestData={chosenPest}
          onClose={closePopup}
          allPestsData={pests}
          allPlantsData={plants}
        />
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
