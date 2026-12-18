import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import {
  creatorsStorage,
  normalizeEmail,
  normalizePhone,
} from '../../storage/creatorsStorage';
import './authModal.css';

const DEMO_OTP_CODE = '123456';

const DeviceMobileIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    className="auth-toggle-icon"
    aria-hidden="true"
  >
    <rect
      x="4.5"
      y="1"
      width="7"
      height="14"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <line
      x1="7"
      y1="12.2"
      x2="9"
      y2="12.2"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

const EnvelopeIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    className="auth-toggle-icon"
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="3"
      width="13"
      height="10"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M2 3.5L8 8.5L14 3.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GoogleMark = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.54-5.15 3.54-8.87z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1C3.25 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.63H1.27A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.7 1.27 6.63l4 3.1c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

const AppleMark = () => (
  <svg
    width="16.85"
    height="20"
    viewBox="0 0 17 20"
    fill="#000000"
    aria-hidden="true"
  >
    <path d="M13.63 10.61c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.59-2.98-1.61-1.27-.13-2.48.75-3.12.75-.65 0-1.65-.73-2.71-.71-1.39.02-2.68.81-3.39 2.06-1.45 2.52-.37 6.24 1.04 8.28.69 1 1.51 2.12 2.6 2.08 1.05-.04 1.44-.68 2.71-.68 1.26 0 1.63.68 2.72.66 1.13-.02 1.84-1.02 2.52-2.02.8-1.17 1.13-2.3 1.15-2.36-.03-.01-2.21-.85-2.26-3.45zM11.51 4.19c.57-.7.96-1.67.85-2.64-.83.03-1.84.55-2.43 1.24-.53.61-.99 1.6-.87 2.55.93.07 1.88-.47 2.45-1.15z" />
  </svg>
);

const AuthModal = ({ isOpen, onClose, onAuthenticated }) => {
  const [channel, setChannel] = useState('email');
  const [step, setStep] = useState('entry');
  const [pendingProvider, setPendingProvider] = useState(null);

  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(30);

  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const otpRefs = useRef([]);

  useEffect(() => {
    if (!isOpen) return;
    setChannel('email');
    setStep('entry');
    setPendingProvider(null);
    setEmailInput('');
    setPhoneInput('');
    setPasswordInput('');
    setShowPassword(false);
    setOtpDigits(['', '', '', '', '', '']);
    setResendSeconds(30);
    setErrorMessage('');
    setStatusMessage('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || (step !== 'otp' && step !== 'reset-sent') || resendSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, step, resendSeconds]);

  if (!isOpen) return null;

  const finishAuth = (user) => {
    creatorsStorage.setSessionUserId(user.id);
    onAuthenticated(user);
    onClose();
  };

  const handleContinueEntry = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (channel === 'email') {
      const cleanEmail = normalizeEmail(emailInput);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!cleanEmail || !emailRegex.test(cleanEmail)) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
      setEmailInput(cleanEmail);

      const existingUser = creatorsStorage.findUserByEmail(cleanEmail);
      setPasswordInput('');
      setShowPassword(false);
      setStep(existingUser ? 'existing-password' : 'new-password');
      return;
    }

    const cleanPhone = normalizePhone(phoneInput);
    const digitCount = cleanPhone.replace(/\D/g, '').length;
    if (digitCount < 10) {
      setErrorMessage('Please enter a valid mobile number (at least 10 digits).');
      return;
    }
    setPhoneInput(cleanPhone);
    setOtpDigits(['', '', '', '', '', '']);
    setResendSeconds(30);
    setStep('otp');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 30);
  };

  const handleExistingPasswordLogin = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!passwordInput) {
      setErrorMessage('Please enter your password.');
      return;
    }

    const user = creatorsStorage.findUserByEmail(emailInput);
    if (!user || user.password !== passwordInput) {
      setErrorMessage('Incorrect email or password. Try Password@123 for aanya@example.com.');
      return;
    }

    finishAuth(user);
  };

  const handleSendResetLink = (e) => {
    e.preventDefault();
    setErrorMessage('');
    const targetEmail = normalizeEmail(emailInput);
    if (!targetEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    setEmailInput(targetEmail);
    setStatusMessage(`We've sent a password reset link to ${targetEmail}.`);
    setResendSeconds(30);
    setStep('reset-sent');
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const validLen = passwordInput.length >= 8;
    const hasLetter = /[A-Za-z]/.test(passwordInput);
    const hasNumOrSym = /[\d\W_]/.test(passwordInput);

    if (!validLen || !hasLetter || !hasNumOrSym) {
      setErrorMessage('Use 8+ characters with a mix of letters, numbers & symbols.');
      return;
    }

    const createdUser = creatorsStorage.createAccount({
      email: emailInput,
      password: passwordInput,
    });
    finishAuth(createdUser);
  };

  const handleOtpChange = (index, value) => {
    setErrorMessage('');
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['0', '1', '2', '3', '4', '5'].map((_, i) => pasted[i] || '');
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setErrorMessage('');
    const code = otpDigits.join('');

    if (code.length < 6) {
      setErrorMessage('Please enter all 6 digits.');
      return;
    }

    if (code !== DEMO_OTP_CODE) {
      setErrorMessage(`Invalid OTP. Enter ${DEMO_OTP_CODE} to continue.`);
      return;
    }

    const existingPhoneUser = creatorsStorage.findUserByPhone(phoneInput);
    if (existingPhoneUser) {
      finishAuth(existingPhoneUser);
      return;
    }

    const createdPhoneUser = creatorsStorage.createAccount({ phone: phoneInput });
    finishAuth(createdPhoneUser);
  };

  // Step 1: Open confirmation instead of mutating storage or starting a session on accidental clicks.
  const handleSocialClick = (provider) => {
    setErrorMessage('');
    setPendingProvider(provider);
    setStep('social-confirm');
  };

  // Step 2: Only complete provider sign-in when explicitly confirmed.
  const handleConfirmSocialAuth = () => {
    if (!pendingProvider) return;
    setErrorMessage('');
    const socialEmail =
      pendingProvider === 'Google'
        ? 'creator.google@example.com'
        : 'creator.apple@example.com';
    const existing = creatorsStorage.findUserByEmail(socialEmail);
    if (existing) {
      finishAuth(existing);
      return;
    }
    const created = creatorsStorage.createAccount({ email: socialEmail });
    finishAuth(created);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const entryHasInput =
    channel === 'email'
      ? emailInput.trim().length > 0
      : phoneInput.replace(/\D/g, '').length >= 10;

  const renderBackBar = () => (
    <div className="auth-top-bar">
      <button
        type="button"
        className="auth-back-btn"
        aria-label="Back"
        onClick={() => {
          setErrorMessage('');
          setPendingProvider(null);
          if (step === 'reset-request') {
            setStep('reset-sent');
          } else if (step === 'reset-sent') {
            setStep('existing-password');
          } else {
            setStep('entry');
          }
        }}
      >
        <ArrowLeft size={16} />
      </button>
    </div>
  );

  return (
    <div
      className="auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Authentication modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="auth-card">
        {step === 'entry' && (
          <>
            <div className="auth-section-a">
              <div className="auth-avatar-badge" aria-label="Checker brand mark" />

              <div className="auth-heading-group">
                <h2 className="auth-title">Welcome to Creators.app</h2>
                <p className="auth-subtitle">Please sign in or sign up below.</p>
              </div>

              <form className="auth-form-block" onSubmit={handleContinueEntry}>
                <div className="auth-email-row">
                  <label
                    htmlFor={channel === 'email' ? 'auth-email-input' : 'auth-phone-input'}
                    className="auth-email-label"
                  >
                    {channel === 'email' ? 'Email' : 'Mobile'}
                  </label>

                  <button
                    type="button"
                    className="auth-mobile-toggle"
                    onClick={() => {
                      setErrorMessage('');
                      setChannel((prev) => (prev === 'email' ? 'phone' : 'email'));
                    }}
                  >
                    {channel === 'email' ? <DeviceMobileIcon /> : <EnvelopeIcon />}
                    <span className="auth-mobile-label">
                      {channel === 'email' ? 'Use Mobile Number' : 'Use Email'}
                    </span>
                  </button>
                </div>

                {channel === 'email' ? (
                  <input
                    id="auth-email-input"
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={emailInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setEmailInput(e.target.value);
                    }}
                    autoFocus
                  />
                ) : (
                  <input
                    id="auth-phone-input"
                    type="tel"
                    className="auth-input"
                    placeholder="+91 98765 43210"
                    value={phoneInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setPhoneInput(e.target.value);
                    }}
                    autoFocus
                  />
                )}

                {errorMessage && <p className="auth-error">{errorMessage}</p>}

                <button
                  type="submit"
                  className={`auth-continue-btn ${entryHasInput ? 'is-active' : ''}`}
                >
                  {channel === 'email' ? 'Continue with Email' : 'Send Code'}
                </button>
              </form>
            </div>

            {channel === 'email' && (
              <div className="auth-section-b">
                <button
                  type="button"
                  className="auth-social-btn"
                  onClick={() => handleSocialClick('Google')}
                >
                  <GoogleMark />
                  <span className="auth-social-label-google">Sign in with Google</span>
                </button>
                <button
                  type="button"
                  className="auth-social-btn"
                  onClick={() => handleSocialClick('Apple')}
                >
                  <AppleMark />
                  <span className="auth-social-label-apple">Sign in with Apple</span>
                </button>
              </div>
            )}
          </>
        )}

        {step === 'social-confirm' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div>
              <h2 className="auth-title">Continue with {pendingProvider}?</h2>
              <p className="auth-subtitle">
                This will sign you in with a demo {pendingProvider} account (
                {pendingProvider === 'Google'
                  ? 'creator.google@example.com'
                  : 'creator.apple@example.com'}
                ).
              </p>
            </div>

            <button
              type="button"
              className="auth-continue-btn is-active"
              style={{ marginTop: 0 }}
              onClick={handleConfirmSocialAuth}
            >
              Confirm &amp; Continue with {pendingProvider}
            </button>

            <button
              type="button"
              className="auth-social-btn"
              onClick={() => {
                setPendingProvider(null);
                setStep('entry');
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {step === 'existing-password' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div className="auth-identifier-box">
              <span>{emailInput}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => {
                  setErrorMessage('');
                  setStep('entry');
                }}
              >
                Edit
              </button>
            </div>

            <div>
              <h2 className="auth-title">Enter your password</h2>
              <p className="auth-subtitle">Welcome back! Enter your password to continue.</p>
            </div>

            <form className="auth-form-block" onSubmit={handleExistingPasswordLogin}>
              <div className="auth-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input has-eye"
                  placeholder="Enter your password"
                  value={passwordInput}
                  onChange={(e) => {
                    setErrorMessage('');
                    setPasswordInput(e.target.value);
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="auth-forgot-row">
                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={() => {
                    setErrorMessage('');
                    setStatusMessage(`We've sent a password reset link to ${emailInput}.`);
                    setResendSeconds(30);
                    setStep('reset-sent');
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {errorMessage && <p className="auth-error">{errorMessage}</p>}

              <button
                type="submit"
                className={`auth-continue-btn ${passwordInput.length > 0 ? 'is-active' : ''}`}
              >
                Log in
              </button>
            </form>
          </div>
        )}

        {step === 'reset-sent' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div className="auth-identifier-box">
              <span>{emailInput}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => {
                  setErrorMessage('');
                  setStep('entry');
                }}
              >
                Edit
              </button>
            </div>

            <div>
              <h2 className="auth-title">Check your inbox</h2>
              <p className="auth-subtitle">
                {statusMessage || `We've sent a password reset link to ${emailInput}.`}
              </p>
            </div>

            <button
              type="button"
              className="auth-continue-btn is-active"
              style={{ marginTop: 0 }}
              onClick={() => {
                setErrorMessage('');
                setPasswordInput('');
                setStep('existing-password');
              }}
            >
              Back to Log In
            </button>

            <div className="auth-recovery-footer">
              <span>Didn&apos;t get it? </span>
              <button
                type="button"
                className="auth-otp-resend-btn"
                onClick={() => {
                  setErrorMessage('');
                  setStep('reset-request');
                }}
              >
                Resend link
              </button>
            </div>
          </div>
        )}

        {step === 'reset-request' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div className="auth-identifier-box">
              <span>{emailInput}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => {
                  setErrorMessage('');
                  setStep('entry');
                }}
              >
                Edit
              </button>
            </div>

            <div>
              <h2 className="auth-title">Reset your password</h2>
              <p className="auth-subtitle">
                We&apos;ll send a reset link to the email above.
              </p>
            </div>

            <form className="auth-form-block" onSubmit={handleSendResetLink}>
              {errorMessage && <p className="auth-error">{errorMessage}</p>}
              <button type="submit" className="auth-continue-btn is-active" style={{ marginTop: 0 }}>
                Send Reset Link
              </button>
            </form>
          </div>
        )}

        {step === 'new-password' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div className="auth-identifier-box">
              <span>{emailInput}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => {
                  setErrorMessage('');
                  setStep('entry');
                }}
              >
                Edit
              </button>
            </div>

            <div>
              <h2 className="auth-title">Create a password</h2>
              <p className="auth-subtitle">
                You&apos;re creating a new Creators.app account.
              </p>
            </div>

            <form className="auth-form-block" onSubmit={handleCreateAccount}>
              <div className="auth-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input has-eye"
                  placeholder="Create a password"
                  value={passwordInput}
                  onChange={(e) => {
                    setErrorMessage('');
                    setPasswordInput(e.target.value);
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <p className="auth-helper-text">
                Use 8+ characters with a mix of letters, numbers &amp; symbols.
              </p>

              {errorMessage && <p className="auth-error">{errorMessage}</p>}

              <button
                type="submit"
                className={`auth-continue-btn ${passwordInput.length >= 8 ? 'is-active' : ''}`}
              >
                Create Account
              </button>
            </form>
          </div>
        )}

        {step === 'otp' && (
          <div className="auth-stack">
            {renderBackBar()}

            <div className="auth-otp-heading-group">
              <h2 className="auth-otp-title">Enter verification code</h2>
              <p className="auth-otp-subtitle">
                We sent a 6-digit code to {phoneInput}.
              </p>
            </div>

            <form
              className="auth-form-block"
              onSubmit={handleVerifyOtp}
              onPaste={handleOtpPaste}
            >
              <div className="auth-otp-row">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`OTP digit ${idx + 1}`}
                    className="auth-otp-box"
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  />
                ))}
              </div>

              {errorMessage && <p className="auth-error">{errorMessage}</p>}

              <div className="auth-otp-resend-line">
                <span>Didn&apos;t get a code? </span>
                <button
                  type="button"
                  className="auth-otp-resend-btn"
                  disabled={resendSeconds > 0}
                  onClick={() => {
                    setErrorMessage('');
                    setOtpDigits(['', '', '', '', '', '']);
                    setResendSeconds(30);
                    otpRefs.current[0]?.focus();
                  }}
                >
                  {resendSeconds > 0
                    ? `Resend in ${formatTimer(resendSeconds)}`
                    : 'Resend code'}
                </button>
              </div>

              <button
                type="submit"
                className={`auth-continue-btn ${
                  otpDigits.join('').length === 6 ? 'is-active' : ''
                }`}
              >
                Verify
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;