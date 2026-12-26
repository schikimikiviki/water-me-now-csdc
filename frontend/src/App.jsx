import { useState } from 'react';
import './App.css';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Menu from './components/Menu/Menu';
import PlantList from './components/PlantList/PlantList';
import PestList from './components/PestList/PestList';
import TaskList from './components/TaskList/TaskList';
import DueWork from './components/DueWork/DueWork';
import Admin from './components/Admin/Admin';
import Header from './components/Header/Header';
import PlantPage from './components/PlantPage/PlantPage';
import PestPage from './components/PestPage/PestPage';
import TaskPage from './components/TaskPage/TaskPage';
import StartPage from './components/StartPage/StartPage';
import Register from './components/Register/Register';

function App() {
  const [activeItemMenu, setActiveItemMenu] = useState('plants');
  const { isLoggedIn, isAuthLoading } = useAuth();

  const handleChangeMenuItem = (value) => {
    setActiveItemMenu(value);
  };

  if (isAuthLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontSize: '1.2em' }}>
        Loading Water Me Now...
      </div>
    );
  }

  return (
    <div>
      <Router>
        <Header />
        <div className='main-div'>
          {isLoggedIn && (
            <Menu
              activeItem={activeItemMenu}
              setMenuItem={handleChangeMenuItem}
            />
          )}
          <Routes>
            <Route
              path='/'
              element={
                !isLoggedIn ? (
                  <StartPage />
                ) : activeItemMenu === 'pests' ? (
                  <PestList />
                ) : activeItemMenu === 'tasks' ? (
                  <TaskList />
                ) : activeItemMenu === 'duework' ? (
                  <DueWork />
                ) : activeItemMenu === 'admin' ? (
                  <Admin />
                ) : (
                  <PlantList />
                )
              }
            />

            <Route
              path='/login'
              element={isLoggedIn ? <Navigate to='/' replace /> : <Admin />}
            />
            <Route
              path='/register'
              element={isLoggedIn ? <Navigate to='/' replace /> : <Register />}
            />

            <Route
              path='/plants/:id'
              element={isLoggedIn ? <PlantPage /> : <Navigate to='/' replace />}
            />
            <Route
              path='/pests/:id'
              element={isLoggedIn ? <PestPage /> : <Navigate to='/' replace />}
            />
            <Route
              path='/tasks/:id'
              element={isLoggedIn ? <TaskPage /> : <Navigate to='/' replace />}
            />
            <Route path='*' element={<Navigate to='/' replace />} />
          </Routes>
        </div>
      </Router>
    </div>
  );
}

export default App;
