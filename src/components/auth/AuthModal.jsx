import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Mail, Phone, X } from 'lucide-react';
import {
  creatorsStorage,
  normalizeEmail,
  normalizePhone,
} from '../../storage/creatorsStorage';
import './auth.css';

// Demo OTP code accepted in client-side verification for Figma 3e.
const DEMO_OTP_CODE = '123456';

/**
 * Multi-step authentication modal supporting:
 * - Figma: 3a — Sign In / Sign Up entry (Email vs Mobile toggle; Google/Apple hidden in phone mode)
 * - Figma: 3b — Existing Account Password login + visibility toggle + error handling
 * - Figma: 3b-recovery-1 & 3b-recovery-2 — Forgot password request & inbox confirmation with resend
 * - Figma: 3c — New Account Password creation + strength validation
 * - Figma: 3e — 6-digit Mobile OTP verification + 00:30 resend countdown
 */
const AuthModal = ({ isOpen, onClose, onAuthenticated }) => {
  // Active identifier channel: 'email' or 'phone' (Figma: 3a).
  const [channel, setChannel] = useState('email');

  // Active sub-screen inside the auth modal:
  // 'entry' | 'existing-password' | 'reset-request' | 'reset-sent' | 'new-password' | 'otp'
  const [step, setStep] = useState('entry');

  // Form and validation state.
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP digits and 30-second resend timer (Figma: 3e).
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(30);

  // Feedback banners for validation, invalid credentials, or reset link dispatch.
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Stores DOM input refs for the 6 OTP boxes so typing and backspace move focus smoothly.
  const otpRefs = useRef([]);

  // Reset all fields to initial entry state whenever the modal opens.
  useEffect(() => {
    if (!isOpen) return;
    setChannel('email');
    setStep('entry');
    setEmailInput('');
    setPhoneInput('');
    setPasswordInput('');
    setConfirmPasswordInput('');
    setShowPassword(false);
    setOtpDigits(['', '', '', '', '', '']);
    setResendSeconds(30);
    setErrorMessage('');
    setStatusMessage('');
  }, [isOpen]);

  // Tick down the 00:30 OTP resend timer while on the OTP screen (Figma: 3e).
  useEffect(() => {
    if (!isOpen || step !== 'otp' || resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, step, resendSeconds]);

  if (!isOpen) return null;

  // Persists the session ID, notifies App.jsx, and closes the modal.
  function completeAuth(user) {
    creatorsStorage.setSessionUserId(user.id);
    onAuthenticated(user);
    onClose();
  }

  // Step 1 handler: routes existing email to password login (3b), new email to password setup (3c),
  // or mobile number to 6-digit OTP verification (3e).
  function handleContinueFromEntry(e) {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (channel === 'email') {
      const cleanEmail = normalizeEmail(emailInput);
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!cleanEmail || !emailPattern.test(cleanEmail)) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
      setEmailInput(cleanEmail);

      const existing = creatorsStorage.findUserByEmail(cleanEmail);
      if (existing) {
        setPasswordInput('');
        setShowPassword(false);
        setStep('existing-password');
      } else {
        setPasswordInput('');
        setConfirmPasswordInput('');
        setShowPassword(false);
        setStep('new-password');
      }
      return;
    }

    // Mobile number path (Figma: 3a -> 3e).
    const cleanPhone = normalizePhone(phoneInput);
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setErrorMessage('Please enter a valid mobile number (at least 10 digits).');
      return;
    }
    setPhoneInput(cleanPhone);
    setOtpDigits(['', '', '', '', '', '']);
    setResendSeconds(30);
    setStep('otp');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 30);
  }

  // Verifies password for an existing email account (Figma: 3b).
  function handleExistingPasswordSubmit(e) {
    e.preventDefault();
    setErrorMessage('');

    if (!passwordInput) {
      setErrorMessage('Please enter your password.');
      return;
    }

    const user = creatorsStorage.findUserByEmail(emailInput);
    if (!user || user.password !== passwordInput) {
      setErrorMessage('Incorrect email or password. Please try again.');
      return;
    }

    completeAuth(user);
  }

  // Submits password reset request and transitions to the check-inbox screen (Figma: 3b-recovery-1 -> 3b-recovery-2).
  function handleSendResetLink(e) {
    e.preventDefault();
    setErrorMessage('');
    const targetEmail = normalizeEmail(emailInput);
    if (!targetEmail) {
      setErrorMessage('Please enter your account email address.');
      return;
    }
    setEmailInput(targetEmail);
    setStatusMessage(`If an account exists for ${targetEmail}, a password reset link has been sent.`);
    setStep('reset-sent');
  }

  // Validates password rules and creates a new account with profileCompleted: false (Figma: 3c -> 3f).
  function handleCreateNewAccount(e) {
    e.preventDefault();
    setErrorMessage('');

    const hasMinLength = passwordInput.length >= 8;
    const hasLetter = /[A-Za-z]/.test(passwordInput);
    const hasNumberOrSymbol = /[\d\W_]/.test(passwordInput);

    if (!hasMinLength || !hasLetter || !hasNumberOrSymbol) {
      setErrorMessage('Use at least 8 characters with letters and a number or symbol.');
      return;
    }

    if (passwordInput !== confirmPasswordInput) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    const created = creatorsStorage.createAccount({
      email: emailInput,
      password: passwordInput,
    });
    completeAuth(created);
  }

  // Updates a single OTP box and advances focus to the next box (Figma: 3e).
  function handleOtpChange(index, value) {
    setErrorMessage('');
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  // Moves focus backward on Backspace when the current OTP box is empty (Figma: 3e).
  function handleOtpKeyDown(index, e) {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  // Supports pasting a 6-digit OTP code across all boxes at once (Figma: 3e).
  function handleOtpPaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['0', '1', '2', '3', '4', '5'].map((_, i) => pasted[i] || '');
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  }

  // Validates the 6-digit OTP code and logs in or creates a phone user (Figma: 3e).
  function handleVerifyOtp(e) {
    e.preventDefault();
    setErrorMessage('');
    const code = otpDigits.join('');

    if (code.length < 6) {
      setErrorMessage('Please enter all 6 digits of the verification code.');
      return;
    }

    if (code !== DEMO_OTP_CODE) {
      setErrorMessage(`Invalid code. Enter ${DEMO_OTP_CODE} to verify in this demo.`);
      return;
    }

    const existingPhoneUser = creatorsStorage.findUserByPhone(phoneInput);
    if (existingPhoneUser) {
      completeAuth(existingPhoneUser);
      return;
    }

    const createdPhoneUser = creatorsStorage.createAccount({ phone: phoneInput });
    completeAuth(createdPhoneUser);
  }

  // Handles Google/Apple sign-in when in email mode (Figma: 3a).
  function handleSocialSignIn(provider) {
    setErrorMessage('');
    const socialEmail =
      provider === 'Google' ? 'creator.google@example.com' : 'creator.apple@example.com';
    const existing = creatorsStorage.findUserByEmail(socialEmail);
    if (existing) {
      completeAuth(existing);
      return;
    }
    const created = creatorsStorage.createAccount({ email: socialEmail });
    completeAuth(created);
  }

  // Formats remaining seconds as MM:SS for the OTP resend timer (Figma: 3e — 00:30).
  function formatTimer(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  const canGoBack = step !== 'entry';

  return (
    <div
      className="auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or sign up"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-nav-group">
            {canGoBack && (
              <button
                type="button"
                className="icon-btn"
                aria-label="Back"
                onClick={() => {
                  setErrorMessage('');
                  if (step === 'reset-sent') {
                    setStep('reset-request');
                  } else if (step === 'reset-request') {
                    setStep('existing-password');
                  } else {
                    setStep('entry');
                  }
                }}
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <span className="brand-mark">
              <span className="brand-dot">C</span>
              Creators.app
            </span>
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* SCREEN: 3a — Sign In / Sign Up Entry (Email or Mobile toggle; social buttons hidden in phone mode) */}
        {step === 'entry' && (
          <>
            <h2 className="auth-title">Welcome to Creators.app</h2>
            <p className="auth-desc">
              Sign in or create your creator account to manage your page and 1:1 calls.
            </p>

            <form onSubmit={handleContinueFromEntry}>
              {channel === 'email' ? (
                <div className="field-group">
                  <label className="field-label" htmlFor="auth-email">
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    className="text-input"
                    placeholder="you@example.com"
                    value={emailInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setEmailInput(e.target.value);
                    }}
                    autoFocus
                  />
                </div>
              ) : (
                <div className="field-group">
                  <label className="field-label" htmlFor="auth-phone">
                    Mobile number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="text-input"
                    placeholder="+91 98765 43210"
                    value={phoneInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setPhoneInput(e.target.value);
                    }}
                    autoFocus
                  />
                </div>
              )}

              {errorMessage && <p className="field-error">{errorMessage}</p>}

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                {channel === 'email' ? 'Continue with email' : 'Send verification code'}
              </button>
            </form>

            <div className="auth-row-between" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setErrorMessage('');
                  setStatusMessage('');
                  setChannel((prev) => (prev === 'email' ? 'phone' : 'email'));
                }}
              >
                {channel === 'email' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={13} /> Use mobile number instead
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Mail size={13} /> Use email address instead
                  </span>
                )}
              </button>
            </div>

            {channel === 'email' && (
              <>
                <div className="auth-divider">or continue with</div>
                <div className="social-stack">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleSocialSignIn('Google')}
                  >
                    Continue with Google
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleSocialSignIn('Apple')}
                  >
                    Continue with Apple
                  </button>
                </div>
              </>
            )}

            <div className="demo-hint">
              <strong>Demo accounts:</strong> Existing user <code>aanya@example.com</code> (password:{' '}
              <code>Password@123</code>) or enter any new email to create a fresh account.
            </div>
          </>
        )}

        {/* SCREEN: 3b — Existing Account Password */}
        {step === 'existing-password' && (
          <>
            <h2 className="auth-title">Enter your password</h2>
            <p className="auth-desc">
              Signing in as <strong>{emailInput}</strong>
            </p>

            <form onSubmit={handleExistingPasswordSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="auth-password">
                  Password
                </label>
                <div className="input-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="text-input has-toggle"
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
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {errorMessage && <p className="field-error">{errorMessage}</p>}

              <div className="auth-row-between">
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    setErrorMessage('');
                    setStep('reset-request');
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Sign in
              </button>
            </form>
          </>
        )}

        {/* SCREEN: 3b-recovery-1 — Reset Password Request */}
        {step === 'reset-request' && (
          <>
            <h2 className="auth-title">Reset your password</h2>
            <p className="auth-desc">
              Enter your email address and we will send instructions to reset your password.
            </p>

            <form onSubmit={handleSendResetLink}>
              <div className="field-group">
                <label className="field-label" htmlFor="reset-email">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className="text-input"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  autoFocus
                />
              </div>

              {errorMessage && <p className="field-error">{errorMessage}</p>}

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Send reset link
              </button>
            </form>
          </>
        )}

        {/* SCREEN: 3b-recovery-2 — Check Inbox & Resend Link */}
        {step === 'reset-sent' && (
          <>
            <h2 className="auth-title">Check your inbox</h2>
            <p className="auth-desc">
              {statusMessage || `We sent a password reset link to ${emailInput}.`}
            </p>

            <div className="info-banner">
              Didn&apos;t receive the email? Check your spam folder or request another link below.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setStatusMessage(`Reset link resent to ${emailInput}.`);
                }}
              >
                Resend link
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setErrorMessage('');
                  setStep('existing-password');
                }}
              >
                Back to sign in
              </button>
            </div>
          </>
        )}

        {/* SCREEN: 3c — New Account Password Creation */}
        {step === 'new-password' && (
          <>
            <h2 className="auth-title">Create your password</h2>
            <p className="auth-desc">
              Setting up a new account for <strong>{emailInput}</strong>
            </p>

            <form onSubmit={handleCreateNewAccount}>
              <div className="field-group">
                <label className="field-label" htmlFor="new-password">
                  Password
                </label>
                <div className="input-wrap">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    className="text-input has-toggle"
                    placeholder="At least 8 chars, letter & number/symbol"
                    value={passwordInput}
                    onChange={(e) => {
                      setErrorMessage('');
                      setPasswordInput(e.target.value);
                    }}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="confirm-password">
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  className="text-input"
                  placeholder="Re-enter your password"
                  value={confirmPasswordInput}
                  onChange={(e) => {
                    setErrorMessage('');
                    setConfirmPasswordInput(e.target.value);
                  }}
                />
              </div>

              {errorMessage && <p className="field-error">{errorMessage}</p>}

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Create account
              </button>
            </form>
          </>
        )}

        {/* SCREEN: 3e — Mobile 6-Digit OTP Verification */}
        {step === 'otp' && (
          <>
            <h2 className="auth-title">Verify your mobile number</h2>
            <p className="auth-desc">
              Enter the 6-digit code sent to <strong>{phoneInput}</strong>
            </p>

            <form onSubmit={handleVerifyOtp} onPaste={handleOtpPaste}>
              <div className="otp-grid">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Digit ${idx + 1}`}
                    className="otp-box"
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  />
                ))}
              </div>

              {errorMessage && <p className="field-error">{errorMessage}</p>}

              <div className="auth-row-between">
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Resend available in {formatTimer(resendSeconds)}
                </span>
                <button
                  type="button"
                  className="btn-link"
                  disabled={resendSeconds > 0}
                  onClick={() => {
                    setErrorMessage('');
                    setOtpDigits(['', '', '', '', '', '']);
                    setResendSeconds(30);
                    otpRefs.current[0]?.focus();
                  }}
                >
                  Resend code
                </button>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Verify and continue
              </button>
            </form>

            <div className="demo-hint">
              <strong>Demo OTP code:</strong> Enter <code>{DEMO_OTP_CODE}</code> to complete verification.
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthModal;