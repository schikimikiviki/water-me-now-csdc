import { useState, useEffect } from 'react';
import api from '../../api/axiosConfig';
import { extractErrorMessage } from '../../helpers/functions';
import UploadImage from '../UploadImage/UploadImage';
import './AddPest.css';

function AddPest({ plantListFromParent }) {
  const [pestName, setPestName] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [todo, setTodo] = useState('');
  const [allPlants, setAllPlants] = useState([]); // Available plants
  const [plantInput, setPlantInput] = useState('');
  const [relatedPlants, setRelatedPlants] = useState([]);
  const [message, setMessage] = useState('');
  const [postCompleted, setIsPostCompleted] = useState(false);

  useEffect(() => {
    console.log('Received plant list:', plantListFromParent);
    setAllPlants(plantListFromParent);
  }, [plantListFromParent]);

  const handlePestNameChange = (e) => {
    setPestName(e.target.value);
  };

  const handleTodoChange = (e) => {
    setTodo(e.target.value);
  };

  const addCompanionPlant = (e) => {
    e.preventDefault();
    const selectedPlant = allPlants.find((p) => p.name === plantInput);
    console.log('Selected plant : ', selectedPlant);
    console.log('plant input', plantInput);
    if (
      selectedPlant &&
      !relatedPlants.some((p) => p.id === selectedPlant.id)
    ) {
      setRelatedPlants([...relatedPlants, selectedPlant]);
      setPlantInput('');
    } else {
      setMessage('Invalid plant name or already added');
    }
  };

  const removeCompanionPlant = (index) => {
    setRelatedPlants(relatedPlants.filter((_, i) => i !== index));
  };

  const handleAddPest = async (e) => {
    e.preventDefault();

    if (!pestName.trim()) {
      setMessage('Please enter a pest name. ❌');
      return;
    }

    const pestData = {
      name: pestName.trim(),
      todo: todo.trim(),
      plantList: relatedPlants.map((p) => p.id),
    };

    const formData = new FormData();

    // Image is optional: only append when a real File was selected
    if (imageFile instanceof File) {
      formData.append('imageFile', imageFile);
    }
    formData.append(
      'pestData',
      new Blob([JSON.stringify(pestData)], { type: 'application/json' })
    );

    try {
      const response = await api.post('/pests/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });
      console.log('Pest added:', response.data);

      setMessage('Pest added successfully! 🌷');

      setTimeout(() => {
        const el = document.querySelector('.message');
        if (el) el.classList.add('fade-out');
        setTimeout(() => setMessage(''), 500);
      }, 4500);

      // clear fields
      setPestName('');
      setImageFile('');
      setTodo('');
      setPlantInput('');
      setRelatedPlants([]);
      setIsPostCompleted(true);
    } catch (error) {
      console.error('Error adding pest:', error);
      const specificError = extractErrorMessage(
        error,
        'Error creating pest in the database.'
      );
      setMessage(`Error adding pest: ${specificError} ❌`);
    }
  };

  const handleUpload = (e) => {
    setImageFile(e);
    setIsPostCompleted(false);
  };

  return (
    <div>
      {message.length > 0 && (
        <div className='message-container'>
          <div className='message fade-in'>{message}</div>
        </div>
      )}

      <form className='form-add form-add-grid' onSubmit={handleAddPest} role='form'>
        <div className='form-add-col'>
          <label htmlFor='pestName'>Pest name *</label>
          <input
            type='text'
            id='pestName'
            name='pestName'
            placeholder='Enter a pest name'
            value={pestName}
            onChange={handlePestNameChange}
            required
          />

          <label htmlFor='pest-todo'>Treatment / todo *</label>
          <input
            type='text'
            id='pest-todo'
            name='todo'
            placeholder='Enter a todo'
            value={todo}
            onChange={handleTodoChange}
            required
          />

          <hr className='hr-styled' />
          <p>Pest image (optional)</p>
          <UploadImage
            id='upload3'
            onUploadImage={handleUpload}
            postCompleted={postCompleted}
          />
        </div>

        <div className='form-add-col'>
          <label htmlFor='pest-susceptible'>Add susceptible plants:</label>
          <input
            type='text'
            id='pest-susceptible'
            list='plant-suggestions'
            value={plantInput}
            onChange={(e) => setPlantInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCompanionPlant(e)}
            placeholder='Type plant name...'
          />
          <p className='add-field-hint'>Press Enter to add a plant to the list.</p>
          <datalist id='plant-suggestions'>
            {allPlants?.length > 0 &&
              allPlants.map((plant) => (
                <option key={plant.id} value={plant.name} />
              ))}
          </datalist>
          {relatedPlants.length > 0 ? (
            <ul className='add-tag-list'>
              {relatedPlants.map((plant, index) => (
                <li key={index} className='add-tag-item'>
                  <span>{plant.name}</span>
                  <button
                    type='button'
                    className='remove-button'
                    onClick={() => removeCompanionPlant(index)}
                  >
                    x
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className='add-empty-list'>No susceptible plants added yet.</p>
          )}
        </div>

        <div className='form-add-submit-row'>
          <button type='submit'>Save pest</button>
        </div>
      </form>
    </div>
  );
}

export default AddPest;
