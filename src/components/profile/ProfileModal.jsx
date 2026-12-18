import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { creatorsStorage, normalizeUsername } from '../../storage/creatorsStorage';
import '../auth/authModal.css';

const ProfileModal = ({ isOpen, user, onClose, onSignOut, onSaved }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen || !user) return;
    setFirstName(user.firstName || '');
    setLastName(user.lastName || '');
    setUsername(user.username || '');
    setAvatarUrl(user.avatarUrl || '');
    setErrorMessage('');
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const cleanHandle = normalizeUsername(username);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Image must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(String(reader.result || ''));
      setErrorMessage('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();

    if (!trimmedFirst || !trimmedLast) {
      setErrorMessage('Please enter both first name and last name.');
      return;
    }

    if (!cleanHandle || cleanHandle.length < 3) {
      setErrorMessage('Username must be at least 3 characters.');
      return;
    }

    if (creatorsStorage.isUsernameTaken(cleanHandle, user.id)) {
      setErrorMessage(`creators.app/${cleanHandle} is already taken.`);
      return;
    }

    const updated = creatorsStorage.updateUser(user.id, {
      firstName: trimmedFirst,
      lastName: trimmedLast,
      username: cleanHandle,
      avatarUrl,
      profileCompleted: true,
    });

    if (!updated) {
      setErrorMessage('Could not save your profile. Please try again.');
      return;
    }

    onSaved(updated);
  };

  const handleCancelOnboarding = () => {
    if (user.profileCompleted && onClose) {
      onClose();
      return;
    }
    if (onSignOut) {
      onSignOut();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <div
      className="auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Complete your profile"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCancelOnboarding();
      }}
    >
      <div className="auth-card">
        <div className="auth-stack">
          <div className="auth-top-bar">
            <span className="auth-email-label">Step 3f · Profile</span>
            <button
              type="button"
              className="auth-back-btn"
              aria-label="Close profile modal"
              onClick={handleCancelOnboarding}
            >
              <X size={16} />
            </button>
          </div>

          <div>
            <h2 className="auth-title">Complete your profile</h2>
            <p className="auth-subtitle">
              Claim your creators.app handle before entering your workspace.
            </p>
          </div>

          <form className="auth-form-block" onSubmit={handleSubmit}>
            <div className="field-group">
              <label htmlFor="profile-avatar" className="field-label">
                Profile photo (optional)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar preview"
                    className="auth-avatar-badge"
                    style={{ objectFit: 'cover', backgroundImage: 'none' }}
                  />
                ) : (
                  <div className="auth-avatar-badge" aria-hidden="true" />
                )}
                <input
                  id="profile-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="profile-first-name" className="field-label">
                First name
              </label>
              <input
                id="profile-first-name"
                type="text"
                className="auth-input"
                placeholder="Tejas"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="field-group">
              <label htmlFor="profile-last-name" className="field-label">
                Last name
              </label>
              <input
                id="profile-last-name"
                type="text"
                className="auth-input"
                placeholder="Pulli"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="profile-username" className="field-label">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                className="auth-input"
                placeholder="tejascreator"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <p className="auth-helper-text">
                Preview: <strong>creators.app/{cleanHandle || 'your-handle'}</strong>
              </p>
            </div>

            {errorMessage && <p className="auth-error">{errorMessage}</p>}

            <button type="submit" className="auth-continue-btn is-active">
              Save &amp; Continue
            </button>

            <button
              type="button"
              className="auth-social-btn"
              style={{ marginTop: 10 }}
              onClick={handleCancelOnboarding}
            >
              {user.profileCompleted ? 'Cancel' : 'Cancel & Sign Out'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;