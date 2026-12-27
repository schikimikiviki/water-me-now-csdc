import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerUser } from '../../helpers/functions';
import './Register.css';

function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }

    if (!trimmedEmail) {
      setError('Please enter your e-mail address.');
      return;
    }

    if (trimmedEmail.length > 100) {
      setError('E-mail address must be at most 100 characters long.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid e-mail address.');
      return;
    }

    if (!password) {
      setError('Please enter a password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
      });

      setSuccessMessage(
        'Account created successfully! You can now log in with your e-mail address and password.'
      );
      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (typeof err.response?.data === 'string' ? err.response.data : null);

      if (err.response?.status === 409) {
        setError('This e-mail address is already registered.');
      } else {
        setError(
          serverMessage ||
            'Registration failed. Please check your details and try again.'
        );
      }
      console.error('Registration failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='auth-page'>
      <div className='auth-card'>
        <h1>Create an Account</h1>
        <p className='auth-subtitle'>
          Register to start managing your personal plant collection and care
          schedules.
        </p>

        {error && (
          <div className='auth-alert auth-alert-error' role='alert'>
            {error}
          </div>
        )}

        {successMessage && (
          <div className='auth-alert auth-alert-success' role='status'>
            {successMessage}
            <div style={{ marginTop: '12px' }}>
              <Link to='/login'>
                <button type='button' className='auth-submit-btn'>
                  Go to Login
                </button>
              </Link>
            </div>
          </div>
        )}

        <form className='auth-form' onSubmit={handleSubmit} noValidate>
          <div className='auth-field'>
            <label htmlFor='register-fullName'>Full name *</label>
            <input
              type='text'
              id='register-fullName'
              name='fullName'
              placeholder='Enter your full name'
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className='auth-field'>
            <label htmlFor='register-email'>E-mail address *</label>
            <input
              type='email'
              id='register-email'
              name='email'
              placeholder='Enter your e-mail address'
              maxLength={100}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className='auth-field'>
            <label htmlFor='register-password'>Password *</label>
            <input
              type='password'
              id='register-password'
              name='password'
              placeholder='Choose a password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className='auth-field'>
            <label htmlFor='register-confirmPassword'>Confirm password *</label>
            <input
              type='password'
              id='register-confirmPassword'
              name='confirmPassword'
              placeholder='Repeat your password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <button
            type='submit'
            className='auth-submit-btn'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className='auth-switch-link'>
          Already have an account? <Link to='/login'>Log in here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
