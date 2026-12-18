import React from 'react';
import './unsavedChangesModal.css';

const COPY_BY_REASON = {
  leave: {
    title: 'Save your changes?',
    description:
      'You changed your weekly hours. If you leave now, these changes won’t be saved.',
    saveLabel: 'Save and leave',
    stayLabel: 'Keep editing',
  },
  tab: {
    title: 'Save changes to availability?',
    description:
      'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.',
    saveLabel: 'Save availability',
    stayLabel: 'Stay on Availability',
  },
};

const UnsavedChangesModal = ({
  open,
  reason = 'leave', // 'leave' | 'tab'
  onDiscard,
  onSaveAndContinue,
  onStay,
}) => {
  if (!open) return null;

  const copy = COPY_BY_REASON[reason] || COPY_BY_REASON.leave;

  return (
    <div
      className="av-unsaved-scrim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="av-unsaved-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onStay?.();
      }}
    >
      <div className="av-unsaved-modal">
        <h2 id="av-unsaved-title" className="av-unsaved-title">
          {copy.title}
        </h2>

        <p className="av-unsaved-desc">{copy.description}</p>

        <div className="av-unsaved-footer">
          <button
            type="button"
            className="av-unsaved-discard"
            onClick={onDiscard}
          >
            Discard
          </button>

          <button
            type="button"
            className="av-unsaved-save"
            onClick={onSaveAndContinue}
          >
            {copy.saveLabel}
          </button>
        </div>

        <button
          type="button"
          className="av-unsaved-stay"
          onClick={onStay}
        >
          {copy.stayLabel}
        </button>
      </div>
    </div>
  );
};

export default UnsavedChangesModal;