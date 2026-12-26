import api from '../api/axiosConfig';

/**
 * Extracts a specific, human-readable error message from an Axios error response.
 */
export const extractErrorMessage = (error, fallback = 'Request failed. Please try again.') => {
  if (!error) return fallback;

  const status = error.response?.status;
  const data = error.response?.data;

  if (data) {
    if (typeof data === 'string' && data.trim()) {
      return status ? `${data.trim()} (HTTP ${status})` : data.trim();
    }
    if (typeof data === 'object') {
      const msg = data.error || data.message || data.detail;
      if (msg && typeof msg === 'string') {
        return status ? `${msg} (HTTP ${status})` : msg;
      }
      if (data.errors && typeof data.errors === 'object') {
        const firstErrors = Object.entries(data.errors)
          .map(([field, text]) => `${field}: ${text}`)
          .join(', ');
        if (firstErrors) {
          return status ? `${firstErrors} (HTTP ${status})` : firstErrors;
        }
      }
    }
  }

  if (status === 401) {
    return 'Unauthorized (401): Please log in again to perform this action.';
  }
  if (status === 403) {
    return 'Forbidden (403): You do not have permission to access this resource.';
  }
  if (status === 400) {
    return 'Bad Request (400): Please check that all required fields are valid.';
  }
  if (status === 404) {
    return 'Not Found (404): The requested endpoint or record was not found.';
  }
  if (status && status >= 500) {
    return `Server error (${status}): Something went wrong on the backend.`;
  }

  if (error.message === 'Network Error') {
    return 'Network Error: Could not reach the backend server.';
  }

  return error.message || fallback;
};

export const getRequest = async (path) => {
  try {
    const response = await api.get(`/${path}/all`, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.message || error);
    return null;
  }
};

export const getRequestSimple = async (url, options = {}) => {
  const response = await api.get(`/${url}`, {
    method: 'GET',
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  return response;
};

export const deleteSomethingWithId = async (url, id) => {
  try {
    const response = await api.delete(`/${url}/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.message || error);
    throw error;
  }
};

export const patchSomethingWithId = async (url, id, body) => {
  for (var pair of body.entries()) {
    console.log(pair[0] + ', ' + pair[1]);
  }

  try {
    const response = await api.patch(`/${url}/${id}`, body, {
      withCredentials: true,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.message || error);
    throw error;
  }
};

// Auth helpers (note: /auth/logout is not yet implemented in backend AuthenticationController.java)
export const registerUser = async ({ fullName, email, password }) => {
  const response = await api.post(
    '/auth/signup',
    { fullName, email, password },
    {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    }
  );
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post(
    '/auth/logout',
    {},
    { withCredentials: true }
  );
  return response.data;
};

// Occurrence / completion helpers (note: not yet implemented in backend controllers)
export const getTaskOccurrences = async () => {
  const response = await api.get('/occurrences/all', {
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const completeTaskOccurrence = async (occurrenceId, completedOn) => {
  const response = await api.post(
    `/occurrences/${occurrenceId}/complete`,
    { completedOn },
    {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    }
  );
  return response.data;
};

export default {
  extractErrorMessage,
  getRequest,
  getRequestSimple,
  deleteSomethingWithId,
  patchSomethingWithId,
  registerUser,
  logoutUser,
  getTaskOccurrences,
  completeTaskOccurrence,
};
