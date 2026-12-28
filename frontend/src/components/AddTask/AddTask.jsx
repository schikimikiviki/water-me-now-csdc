import { useState } from 'react';
import api from '../../api/axiosConfig';
import { extractErrorMessage } from '../../helpers/functions';
import UploadImage from '../UploadImage/UploadImage';

// this is for adding a big boy task, eg. "Prepare for winter"
const AddTask = () => {
  const [name, setName] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [todo, setTodo] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [postCompleted, setIsPostCompleted] = useState(false);
  const [isRepeated, setIsRepeated] = useState('');
  const [repetition, setRepetition] = useState('');

  const handleTodoChange = (e) => {
    setTodo(e.target.value);
  };

  const handleIsRepeatedChange = (e) => {
    setIsRepeated(e.target.value);
  };

  const handleNameChange = (e) => {
    setName(e.target.value);
  };

  const handleDateChange = (e) => {
    //console.log(e.target.value);
    setDate(e.target.value);
  };

  const handleRepetitionChange = (e) => {
    setRepetition(e.target.value);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setMessage('Please enter a task name. ❌');
      return;
    }

    if (!date) {
      setMessage('Please select a due date for the task. ❌');
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    // Image is optional: only append when a real File was selected
    if (imageFile instanceof File) {
      formData.append('imageFile', imageFile);
    }
    formData.append('todo', todo.trim());
    formData.append('date', date);
    formData.append('isRepeated', isRepeated);
    formData.append('repetition', repetition);

    try {
      const response = await api.post('/tasks/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });
      console.log('Task added:', response.data);
      setMessage('Task added successfully! 🌷');

      setTimeout(() => {
        const el = document.querySelector('.message');
        if (el) el.classList.add('fade-out');
        setTimeout(() => setMessage(''), 500);
      }, 4500);

      // reset fields
      setName('');
      setImageFile('');
      setTodo('');
      setDate('');
      setIsPostCompleted(true);
    } catch (error) {
      console.error('Error adding task:', error);
      const specificError = extractErrorMessage(
        error,
        'Error creating task in the database.'
      );
      setMessage(`Error adding task: ${specificError} ❌`);
    }
  };

  const handleUpload = (e) => {
    setIsPostCompleted(false);
    setImageFile(e);
  };

  return (
    <div>
      {message.length > 0 && (
        <div className='message-container'>
          <div className='message fade-in'>{message}</div>
        </div>
      )}
      <form className='form-add form-add-grid' onSubmit={handleAddTask} role='form'>
        <div className='form-add-col'>
          <label htmlFor='task-name'>Task name *</label>
          <input
            type='text'
            id='task-name'
            name='name'
            placeholder='Enter a task name'
            value={name}
            onChange={handleNameChange}
            required
          />

          <label htmlFor='task-todo'>Todo *</label>
          <input
            type='text'
            id='task-todo'
            name='todo'
            placeholder='Enter a todo'
            value={todo}
            onChange={handleTodoChange}
            required
          />

          <hr className='hr-styled' />
          <p>Task image (optional)</p>
          <UploadImage
            id='upload2'
            onUploadImage={handleUpload}
            postCompleted={postCompleted}
          />
        </div>

        <div className='form-add-col'>
          <label htmlFor='task-date'>Due date *</label>
          <input
            type='date'
            id='task-date'
            value={date}
            onChange={handleDateChange}
            required
          />

          <hr className='hr-styled' />
          <label htmlFor='isRepeated'>Is this task a repeated task?</label>
          <select
            value={isRepeated}
            onChange={handleIsRepeatedChange}
            name='isRepeated'
            id='isRepeated'
            required
          >
            <option value=''>-- select --</option>
            <option value='true'>yes</option>
            <option value='false'>no</option>
          </select>

          <label htmlFor='repetition'>Choose repetition cycle:</label>
          <select
            value={repetition}
            onChange={handleRepetitionChange}
            name='repetition'
            id='repetition'
            required
          >
            <option value=''>-- select --</option>
            <option value='WEEKLY'>Weekly</option>
            <option value='DAILY'>Daily</option>
            <option value='MONTHLY'>Monthly</option>
            <option value='EVERY_QUARTER'>Every quarter</option>
          </select>
        </div>

        <div className='form-add-submit-row'>
          <button type='submit'>Save task</button>
        </div>
      </form>
    </div>
  );
};

export default AddTask;
