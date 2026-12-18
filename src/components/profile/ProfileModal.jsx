import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Image as ImageIcon, Plus, User, X } from 'lucide-react';
import { creatorsStorage, normalizeUsername } from '../../storage/creatorsStorage';
import './profileModal.css';

const ProfileErrorRow = ({ message, alignLeft = false }) => {
  if (!message) return null;
  return (
    <p className={`profile-inline-error ${alignLeft ? 'is-left' : ''}`} role="alert">
      <AlertTriangle
        size={12}
        strokeWidth={2}
        className="profile-warning-icon"
        aria-hidden="true"
      />
      <span>{message}</span>
    </p>
  );
};

const ProfileModal = ({
  isOpen,
  user,
  allowClose = false,
  onClose,
  onSaved,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Crop + Upload failed states
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [zoom, setZoom] = useState(1.1);
  const [uploadFailed, setUploadFailed] = useState(false);

  // Validation states
  const [avatarError, setAvatarError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !user) return;
    setFirstName(user.firstName || '');
    setLastName(user.lastName || '');
    setUsername(user.username || '');
    setAvatarUrl(user.avatarUrl || '');
    setCropOpen(false);
    setCropSourceUrl('');
    setZoom(1.1);
    setUploadFailed(false);
    setAvatarError('');
    setUsernameError('');
    setUsernameSuggestions([]);
    setFormError('');
  }, [isOpen, user]);

  // Allow closing via Escape only when editing an existing completed profile
  // and not trapped inside the cropper or upload-failed fallback.
  useEffect(() => {
    if (!isOpen || !allowClose || cropOpen || uploadFailed) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, allowClose, cropOpen, uploadFailed, onClose]);

  if (!isOpen || !user) return null;

  const cleanHandle = normalizeUsername(username);
  const isFormReady =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    cleanHandle.length >= 3;

  const handlePickPhoto = () => {
    setAvatarError('');
    setFormError('');
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validType = file.type === 'image/png' || file.type === 'image/jpeg';
    if (!validType || file.size > 5 * 1024 * 1024) {
      setAvatarError('This file is too large. Please use a PNG or JPG under 5MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setUploadFailed(true);
    };
    reader.onload = () => {
      setCropSourceUrl(String(reader.result || ''));
      setZoom(1.1);
      setUploadFailed(false);
      setCropOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCrop = () => {
    if (!cropSourceUrl) return;
    const img = new Image();
    img.onerror = () => {
      setCropOpen(false);
      setUploadFailed(true);
    };
    img.onload = () => {
      try {
        const outputSize = 320;
        const canvas = document.createElement('canvas');
        canvas.width = outputSize;
        canvas.height = outputSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setAvatarUrl(cropSourceUrl);
          setCropOpen(false);
          return;
        }

        const stageSize = 400;
        const guideDiameter = stageSize * 0.74;
        const imgAspect = img.naturalWidth / img.naturalHeight;
        let baseW = stageSize;
        let baseH = stageSize;
        if (imgAspect > 1) baseW = stageSize * imgAspect;
        else if (imgAspect < 1) baseH = stageSize / imgAspect;

        const renderedW = baseW * zoom;
        const renderedH = baseH * zoom;
        const renderedLeft = (stageSize - renderedW) / 2;
        const renderedTop = (stageSize - renderedH) / 2;
        const cropLeft = (stageSize - guideDiameter) / 2;
        const cropTop = (stageSize - guideDiameter) / 2;

        const scaleX = img.naturalWidth / renderedW;
        const scaleY = img.naturalHeight / renderedH;
        const sx = (cropLeft - renderedLeft) * scaleX;
        const sy = (cropTop - renderedTop) * scaleY;
        const sWidth = guideDiameter * scaleX;
        const sHeight = guideDiameter * scaleY;

        ctx.save();
        ctx.beginPath();
        ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(
          img,
          sx,
          sy,
          sWidth,
          sHeight,
          0,
          0,
          outputSize,
          outputSize
        );
        ctx.restore();

        setAvatarUrl(canvas.toDataURL('image/png'));
        setAvatarError('');
        setCropOpen(false);
      } catch {
        setCropOpen(false);
        setUploadFailed(true);
      }
    };
    img.src = cropSourceUrl;
  };

  const buildSuggestions = (base) => {
    const root = base || 'creator';
    const lastPart = (lastName || 'k').trim().toLowerCase() || 'k';
    return [
      `${root}.${lastPart}`,
      `${root}_${lastPart[0]}`,
      `its${root}`,
    ].filter(
      (candidate) => !creatorsStorage.isUsernameTaken(candidate, user.id)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAvatarError('');
    setUsernameError('');
    setUsernameSuggestions([]);
    setFormError('');

    if (!avatarUrl) {
      setAvatarError('A profile photo is required');
      return;
    }

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    if (!trimmedFirst || !trimmedLast) {
      setFormError('Please enter both first name and last name.');
      return;
    }

    if (cleanHandle.length < 3) {
      setFormError('Username must be at least 3 characters.');
      return;
    }

    if (creatorsStorage.isUsernameTaken(cleanHandle, user.id)) {
      setUsernameError('This username is already taken.');
      setUsernameSuggestions(buildSuggestions(cleanHandle));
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
      setUploadFailed(true);
      return;
    }

    onSaved(updated);
  };

  return (
    <div
      className="profile-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={
        uploadFailed
          ? 'Upload failed'
          : cropOpen
          ? 'Crop your photo'
          : 'Complete your profile'
      }
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          allowClose &&
          !cropOpen &&
          !uploadFailed
        ) {
          onClose?.();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {uploadFailed ? (
        <div className="upload-failed-card">
          <div className="profile-header">
            <h2 className="profile-title">Upload failed</h2>
            <p className="profile-subtitle">Check your connection and try again.</p>
          </div>
          <div className="upload-failed-box">
            <AlertTriangle
              size={22}
              className="profile-warning-icon"
              aria-hidden="true"
            />
            <span>Upload failed</span>
          </div>
          <div className="crop-actions">
            <button
              type="button"
              className="crop-cancel-btn"
              onClick={() => {
                setUploadFailed(false);
                setCropSourceUrl('');
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="crop-save-btn"
              onClick={() => {
                setUploadFailed(false);
                fileInputRef.current?.click();
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      ) : cropOpen ? (
        <div className="crop-card">
          <div className="profile-header">
            <h2 className="profile-title">Crop your photo</h2>
            <p className="profile-subtitle">
              For best results, use a PNG or JPG image at least 300 × 300px.
            </p>
          </div>
          <div className="crop-stage">
            <img
              src={cropSourceUrl}
              alt="Crop preview"
              className="crop-img"
              style={{ transform: `scale(${zoom})` }}
            />
            <div className="crop-circle-guide" aria-hidden="true" />
          </div>
          <div className="crop-zoom-row">
            <ImageIcon size={14} aria-hidden="true" />
            <input
              type="range"
              aria-label="Zoom photo"
              min="1"
              max="2.2"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
            <ImageIcon size={20} aria-hidden="true" />
          </div>
          <div className="crop-actions">
            <button
              type="button"
              className="crop-cancel-btn"
              onClick={() => setCropOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="crop-save-btn"
              onClick={handleSaveCrop}
            >
              Save Photo
            </button>
          </div>
        </div>
      ) : (
        <div className="profile-card" style={{ position: 'relative' }}>
          {allowClose && (
            <button
              type="button"
              aria-label="Close profile editor"
              onClick={() => onClose?.()}
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                background: 'none',
                border: 'none',
                padding: 6,
                borderRadius: 8,
                color: '#5f5f69',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          )}

          <div className="profile-header">
            <h2 className="profile-title">
              {allowClose ? 'Edit your profile' : 'Complete your profile'}
            </h2>
            <p className="profile-subtitle">This is how fans will see you.</p>
          </div>

          <div className="profile-avatar-wrap">
            <button
              type="button"
              className={`profile-avatar-btn ${avatarError ? 'is-error' : ''}`}
              aria-label={
                avatarUrl ? 'Replace profile photo' : 'Upload profile photo'
              }
              onClick={handlePickPhoto}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Creator avatar"
                  className="profile-avatar-img"
                />
              ) : (
                <User size={38} strokeWidth={1.6} color="#73737d" />
              )}
              {!avatarUrl && (
                <span className="profile-avatar-plus" aria-hidden="true">
                  <Plus size={12} strokeWidth={2.5} />
                </span>
              )}
            </button>

            {avatarUrl && (
              <button
                type="button"
                className="profile-replace-btn"
                onClick={handlePickPhoto}
              >
                Replace Photo
              </button>
            )}
            <ProfileErrorRow message={avatarError} />
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-row-2">
              <div className="profile-field">
                <label htmlFor="profile-first-name" className="profile-label">
                  First Name
                </label>
                <input
                  id="profile-first-name"
                  type="text"
                  className="profile-input"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => {
                    setFormError('');
                    setFirstName(e.target.value);
                  }}
                  autoFocus
                />
              </div>
              <div className="profile-field">
                <label htmlFor="profile-last-name" className="profile-label">
                  Last Name
                </label>
                <input
                  id="profile-last-name"
                  type="text"
                  className="profile-input"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => {
                    setFormError('');
                    setLastName(e.target.value);
                  }}
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-username" className="profile-label">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                className={`profile-input ${usernameError ? 'is-error' : ''}`}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => {
                  setUsernameError('');
                  setUsernameSuggestions([]);
                  setFormError('');
                  setUsername(e.target.value);
                }}
              />
              <ProfileErrorRow message={usernameError} alignLeft />
              {usernameSuggestions.length > 0 && (
                <div className="username-suggestions-row">
                  <span>Try:</span>
                  {usernameSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="username-suggestion-chip"
                      onClick={() => {
                        setUsername(suggestion);
                        setUsernameError('');
                        setUsernameSuggestions([]);
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="profile-handle-preview">
              creators.app/{cleanHandle || 'username'}
            </div>

            <ProfileErrorRow message={formError} alignLeft />

            <button
              type="submit"
              disabled={!isFormReady}
              className={`profile-submit-btn ${isFormReady ? 'is-ready' : ''}`}
            >
              {allowClose ? 'Save Changes' : 'Continue'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProfileModal;