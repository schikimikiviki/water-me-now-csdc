import { useState, useEffect, useMemo } from 'react';
import {
  getRequest,
  getTaskOccurrences,
  completeTaskOccurrence,
} from '../../helpers/functions';
import {
  getTodayViennaISO,
  formatDateVienna,
  getDueStatus,
  validateCompletionDate,
  formatRepetitionCycle,
} from '../../helpers/dateUtils';
import TaskDetailModal from '../TaskDetailModal/TaskDetailModal';
import PlantDetailModal from '../PlantDetailModal/PlantDetailModal';
import './DueWork.css';

function DueWork() {
  const [occurrences, setOccurrences] = useState([]);
  const [plants, setPlants] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('PENDING'); // PENDING | OVERDUE | DUE_TODAY | UPCOMING | COMPLETED
  const [completionDates, setCompletionDates] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [usingFallback, setUsingFallback] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const [detailPlant, setDetailPlant] = useState(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [plantsRes, tasksRes] = await Promise.all([
        getRequest('plants'),
        getRequest('tasks'),
      ]);

      const safePlants = Array.isArray(plantsRes) ? plantsRes : [];
      const safeTasks = Array.isArray(tasksRes) ? tasksRes : [];
      setPlants(safePlants);
      setTasks(safeTasks);

      // Try dedicated occurrences endpoint first (to be aligned with backend in Issue #5)
      try {
        const occRes = await getTaskOccurrences();
        if (Array.isArray(occRes)) {
          setOccurrences(occRes);
          setUsingFallback(false);
          return;
        }
      } catch {
        // Fallback: build display list from tasks until occurrences endpoint is wired in Issue #5
      }

      const derived = [];
      safeTasks.forEach((task) => {
        if (Array.isArray(task.plantTasks) && task.plantTasks.length > 0) {
          task.plantTasks.forEach((pt, index) => {
            derived.push({
              occurrenceId: pt.occurrenceId ?? `${task.id}-${pt.plantId}-${index}`,
              taskId: task.id,
              plantId: pt.plantId,
              taskName: task.name,
              taskType: task.taskType || '',
              todo: pt.todo || task.todo || '',
              dueOn: pt.dueOn || task.date || null,
              createdOn: pt.createdOn || task.createdOn || null,
              state: pt.state || task.state || 'PENDING',
              isRepeated: Boolean(task.isRepeated || task.repeatedTaskFlag),
              repetition: task.repetition || task.repetitionCycle || null,
              isFallback: !pt.occurrenceId,
            });
          });
        } else {
          derived.push({
            occurrenceId: task.occurrenceId ?? `task-${task.id}`,
            taskId: task.id,
            plantId: null,
            taskName: task.name,
            taskType: task.taskType || '',
            todo: task.todo || '',
            dueOn: task.date || null,
            createdOn: task.createdOn || null,
            state: task.state || 'PENDING',
            isRepeated: Boolean(task.isRepeated || task.repeatedTaskFlag),
            repetition: task.repetition || task.repetitionCycle || null,
            isFallback: !task.occurrenceId,
          });
        }
      });

      setOccurrences(derived);
      setUsingFallback(true);
    } catch (error) {
      console.error('Error loading due work:', error);
      setFeedback({
        type: 'error',
        text: 'Could not load due work. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const enrichedOccurrences = useMemo(() => {
    const plantById = new Map(plants.map((p) => [String(p.id), p]));
    const taskById = new Map(tasks.map((t) => [String(t.id), t]));

    return occurrences
      .map((occ) => {
        const task = taskById.get(String(occ.taskId));
        const plant =
          occ.plantId !== null && occ.plantId !== undefined
            ? plantById.get(String(occ.plantId))
            : null;
        const normalizedState =
          String(occ.state || 'PENDING').toUpperCase() === 'COMPLETED'
            ? 'COMPLETED'
            : 'PENDING';
        const dueOn = occ.dueOn || occ.dueDate || task?.date || null;
        const dueStatus =
          normalizedState === 'COMPLETED' ? 'Completed' : getDueStatus(dueOn);

        return {
          ...occ,
          id: occ.occurrenceId ?? occ.id,
          taskName: occ.taskName || task?.name || 'Unnamed task',
          taskType: occ.taskType || task?.taskType || '',
          plantName: plant?.name || occ.plantName || null,
          dueOn,
          createdOn: occ.createdOn || task?.createdOn || null,
          state: normalizedState,
          dueStatus,
          isRepeated: Boolean(
            occ.isRepeated ?? task?.isRepeated ?? task?.repeatedTaskFlag
          ),
          repetition:
            occ.repetition || task?.repetition || task?.repetitionCycle || null,
        };
      })
      .sort((a, b) => {
        const dateA = a.dueOn ? String(a.dueOn).slice(0, 10) : '9999-12-31';
        const dateB = b.dueOn ? String(b.dueOn).slice(0, 10) : '9999-12-31';
        return dateA.localeCompare(dateB);
      });
  }, [occurrences, plants, tasks]);

  const counts = useMemo(() => {
    const result = {
      PENDING: 0,
      OVERDUE: 0,
      DUE_TODAY: 0,
      UPCOMING: 0,
      COMPLETED: 0,
    };

    enrichedOccurrences.forEach((occ) => {
      if (occ.state === 'COMPLETED') {
        result.COMPLETED += 1;
      } else {
        result.PENDING += 1;
        if (occ.dueStatus === 'Overdue') result.OVERDUE += 1;
        if (occ.dueStatus === 'Due today') result.DUE_TODAY += 1;
        if (occ.dueStatus === 'Upcoming') result.UPCOMING += 1;
      }
    });

    return result;
  }, [enrichedOccurrences]);

  const visibleOccurrences = useMemo(() => {
    return enrichedOccurrences.filter((occ) => {
      if (statusFilter === 'COMPLETED') return occ.state === 'COMPLETED';
      if (occ.state === 'COMPLETED') return false;
      if (statusFilter === 'OVERDUE') return occ.dueStatus === 'Overdue';
      if (statusFilter === 'DUE_TODAY') return occ.dueStatus === 'Due today';
      if (statusFilter === 'UPCOMING') return occ.dueStatus === 'Upcoming';
      return true; // PENDING
    });
  }, [enrichedOccurrences, statusFilter]);

  const todayISO = getTodayViennaISO();

  const handleComplete = async (occ) => {
    const selectedDate = completionDates[occ.id] || todayISO;
    const validationError = validateCompletionDate(selectedDate, occ.createdOn);

    if (validationError) {
      setFeedback({ type: 'error', text: validationError });
      return;
    }

    setSubmittingId(occ.id);
    setFeedback({ type: '', text: '' });

    try {
      await completeTaskOccurrence(occ.id, selectedDate);
      setFeedback({
        type: 'success',
        text: occ.isRepeated
          ? `"${occ.taskName}" marked completed (${formatDateVienna(
              selectedDate
            )}). Next pending occurrence scheduled!`
          : `"${occ.taskName}" marked completed (${formatDateVienna(
              selectedDate
            )}).`,
      });
      await loadData();
    } catch (error) {
      console.error('Failed to complete occurrence:', error);
      const serverMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null);
      setFeedback({
        type: 'error',
        text:
          serverMessage ||
          'Could not complete this task occurrence. No changes were saved.',
      });
    } finally {
      setSubmittingId(null);
    }
  };

  const getBadgeClass = (dueStatus) => {
    if (dueStatus === 'Overdue') return 'due-badge due-badge-overdue';
    if (dueStatus === 'Due today') return 'due-badge due-badge-today';
    if (dueStatus === 'Completed') return 'due-badge due-badge-completed';
    return 'due-badge due-badge-upcoming';
  };

  const getCardClass = (dueStatus) => {
    if (dueStatus === 'Overdue') return 'due-card due-card-overdue';
    if (dueStatus === 'Due today') return 'due-card due-card-today';
    if (dueStatus === 'Completed') return 'due-card due-card-completed';
    return 'due-card due-card-upcoming';
  };

  return (
    <div className='page-div due-work-page'>
      <div className='due-work-header'>
        <h1>Due Work & Status</h1>
        <p className='due-work-date'>
          Today (Europe/Vienna): <strong>{formatDateVienna(todayISO)}</strong>
        </p>
      </div>

      {feedback.text && (
        <div
          className={`due-work-feedback ${
            feedback.type === 'success'
              ? 'due-work-feedback-success'
              : 'due-work-feedback-error'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.text}
        </div>
      )}

      <div className='due-filter-bar' role='tablist' aria-label='Filter tasks'>
        <button
          type='button'
          className={`due-filter-btn ${
            statusFilter === 'PENDING' ? 'active' : ''
          }`}
          onClick={() => setStatusFilter('PENDING')}
        >
          Open ({counts.PENDING})
        </button>
        <button
          type='button'
          className={`due-filter-btn ${
            statusFilter === 'OVERDUE' ? 'active' : ''
          }`}
          onClick={() => setStatusFilter('OVERDUE')}
        >
          Overdue ({counts.OVERDUE})
        </button>
        <button
          type='button'
          className={`due-filter-btn ${
            statusFilter === 'DUE_TODAY' ? 'active' : ''
          }`}
          onClick={() => setStatusFilter('DUE_TODAY')}
        >
          Due today ({counts.DUE_TODAY})
        </button>
        <button
          type='button'
          className={`due-filter-btn ${
            statusFilter === 'UPCOMING' ? 'active' : ''
          }`}
          onClick={() => setStatusFilter('UPCOMING')}
        >
          Upcoming ({counts.UPCOMING})
        </button>
        <button
          type='button'
          className={`due-filter-btn ${
            statusFilter === 'COMPLETED' ? 'active' : ''
          }`}
          onClick={() => setStatusFilter('COMPLETED')}
        >
          Completed ({counts.COMPLETED})
        </button>
      </div>

      {isLoading ? (
        <p>Loading due work...</p>
      ) : visibleOccurrences.length === 0 ? (
        <div className='due-empty-state'>
          <p>
            {statusFilter === 'COMPLETED'
              ? 'No completed tasks yet.'
              : 'No planned care tasks'}
          </p>
        </div>
      ) : (
        <div className='due-list'>
          {visibleOccurrences.map((occ) => (
            <div key={occ.id} className={getCardClass(occ.dueStatus)}>
              <div className='due-card-main'>
                <div className='due-card-top'>
                  <div className='due-title-group'>
                    <h2 className='due-card-title'>
                      <button
                        type='button'
                        className='due-inline-link'
                        onClick={() => {
                          const found = tasks.find((t) => String(t.id) === String(occ.taskId));
                          if (found) setDetailTask(found);
                        }}
                      >
                        {occ.taskName}
                      </button>
                    </h2>
                    <span className={getBadgeClass(occ.dueStatus)}>
                      {occ.dueStatus}
                    </span>
                    {occ.isRepeated && (
                      <span className='due-meta-chip'>
                        {occ.repetition
                          ? formatRepetitionCycle(occ.repetition)
                          : 'Repeating'}
                      </span>
                    )}
                    {occ.taskType && (
                      <span className='due-meta-chip'>{occ.taskType}</span>
                    )}
                  </div>
                </div>

                <div className='due-card-body'>
                  {occ.plantId && occ.plantName ? (
                    <button
                      type='button'
                      className='due-plant-tag'
                      onClick={() => {
                        const found = plants.find(
                          (p) => String(p.id) === String(occ.plantId)
                        );
                        if (found) setDetailPlant(found);
                      }}
                    >
                      {occ.plantName}
                    </button>
                  ) : (
                    <span className='due-plant-tag due-plant-tag-generic'>
                      Generic task
                    </span>
                  )}
                  <span>
                    <strong>Due:</strong> {formatDateVienna(occ.dueOn)}
                  </span>
                </div>
                {occ.todo && <div className='due-card-todo'>{occ.todo}</div>}
              </div>

              {occ.state === 'PENDING' ? (
                <div className='due-card-actions'>
                  <button
                    type='button'
                    className='due-details-btn retro-btn-outline'
                    onClick={() => {
                      const found = tasks.find(
                        (t) => String(t.id) === String(occ.taskId)
                      );
                      if (found) setDetailTask(found);
                    }}
                  >
                    Details
                  </button>
                  <div className='due-complete-group'>
                    <label
                      htmlFor={`complete-date-${occ.id}`}
                      className='due-date-label'
                    >
                      Done on
                    </label>
                    <input
                      id={`complete-date-${occ.id}`}
                      type='date'
                      max={todayISO}
                      min={
                        occ.createdOn
                          ? String(occ.createdOn).slice(0, 10)
                          : undefined
                      }
                      value={completionDates[occ.id] || todayISO}
                      onChange={(e) =>
                        setCompletionDates((prev) => ({
                          ...prev,
                          [occ.id]: e.target.value,
                        }))
                      }
                      disabled={submittingId === occ.id}
                    />
                  </div>
                  <button
                    type='button'
                    className='due-complete-btn'
                    onClick={() => handleComplete(occ)}
                    disabled={submittingId === occ.id}
                  >
                    {submittingId === occ.id
                      ? 'Saving...'
                      : 'Mark completed'}
                  </button>
                </div>
              ) : (
                <div className='due-card-actions'>
                  <button
                    type='button'
                    className='due-details-btn retro-btn-outline'
                    onClick={() => {
                      const found = tasks.find(
                        (t) => String(t.id) === String(occ.taskId)
                      );
                      if (found) setDetailTask(found);
                    }}
                  >
                    Details
                  </button>
                  <span className='due-state-pill'>Completed</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {detailTask && (
        <TaskDetailModal
          task={detailTask}
          plants={plants}
          onClose={() => setDetailTask(null)}
        />
      )}

      {detailPlant && (
        <PlantDetailModal
          plant={detailPlant}
          allPlants={plants}
          allPests={[]}
          relevantTasks={tasks.filter((t) =>
            t.plantTasks?.some((pt) => String(pt.plantId) === String(detailPlant.id))
          )}
          onClose={() => setDetailPlant(null)}
        />
      )}
    </div>
  );
}

export default DueWork;
