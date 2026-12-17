```react
import React, { useState, useEffect, useRef } from 'react';
import { WHATSAPP_SUPPORT_URL_BVN } from '../constants';

interface BvnStepProps {
  resetKey: number;
  bvn: string;
  onChangeBvn: (value: string) => void;
  showLinkedPanel: boolean;
  onContinue: () => void;
  onUseDifferentBvn: () => void;
  onResetToStart: () => void;
}

function sanitizeDigits(raw: string, maxLen: number): string {
  return raw.replace(/\D/g, '').slice(0, maxLen);
}

export default function BvnStep({
  resetKey,
  bvn,
  onChangeBvn,
  showLinkedPanel,
  onContinue,
  onUseDifferentBvn,
  onResetToStart,
}: BvnStepProps) {
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [touched, setTouched] = useState<boolean>(false);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>('');
  const [otpError, setOtpError] = useState<string>('');
  const [recovered, setRecovered] = useState<boolean>(false);

  const bvnHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const recoveryHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const prevRecoveryModeRef = useRef<boolean>(false);

  useEffect(() => {
    prevRecoveryModeRef.current = false;
    setRecoveryMode(false);
    setOtpCode('');
    setOtpError('');
    setRecovered(false);
    setTouched(false);
    setInfoOpen(false);
  }, [resetKey]);

  useEffect(() => {
    if (prevRecoveryModeRef.current === recoveryMode) {
      return;
    }
    prevRecoveryModeRef.current = recoveryMode;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });

    if (recoveryMode && recoveryHeadingRef.current) {
      recoveryHeadingRef.current.focus({ preventScroll: true });
    } else if (!recoveryMode && bvnHeadingRef.current) {
      bvnHeadingRef.current.focus({ preventScroll: true });
    }
  }, [recoveryMode]);

  const digits = sanitizeDigits(bvn, 11);
  const isComplete = digits.length === 11;
  const showLengthError = touched && digits.length < 11;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = sanitizeDigits(e.target.value, 11);
    onChangeBvn(clean);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const clean = sanitizeDigits(pasted, 11);
    onChangeBvn(clean);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isComplete) return;
    onContinue();
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = sanitizeDigits(e.target.value, 6);
    setOtpCode(val);
    if (otpError) setOtpError('');
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const clean = sanitizeDigits(pasted, 6);
    setOtpCode(clean);
    if (otpError) setOtpError('');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = sanitizeDigits(otpCode, 6);
    if (cleanOtp.length !== 6) {
      setOtpError(
        'Verification code must be 6 digits. You entered ' +
          cleanOtp.length +
          '.'
      );
      return;
    }
    setOtpError('');
    setRecovered(true);
  };

  const handleBackFromRecovery = () => {
    setRecoveryMode(false);
    setOtpCode('');
    setOtpError('');
    setRecovered(false);
  };

  const handleCancelRecovery = () => {
    setRecoveryMode(false);
    setOtpCode('');
    setOtpError('');
    setRecovered(false);
    onUseDifferentBvn();
    setTouched(false);
  };

  if (showLinkedPanel && recoveryMode) {
    return (
      <div className="step-container">
        <div className="recovery-subscreen">
          <div className="status-badge status-info">Account recovery</div>
          <h2
            ref={recoveryHeadingRef}
            tabIndex={-1}
            className="step-heading"
          >
            Verify your phone number
          </h2>
          <p className="step-body">
            We sent a 6-digit code to the phone number ending 4821 linked to
            this BVN.
          </p>

          {!recovered ? (
            <form onSubmit={handleVerifyOtp} noValidate>
              <div className="field-group">
                <label htmlFor="otp-input" className="field-label">
                  6-digit verification code
                </label>
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className={
                    otpError
                      ? 'text-input mono-input input-error'
                      : 'text-input mono-input'
                  }
                  placeholder="6 digit code"
                  value={otpCode}
                  onChange={handleOtpChange}
                  onPaste={handleOtpPaste}
                  aria-invalid={Boolean(otpError)}
                  aria-describedby={otpError ? 'otp-error-msg' : undefined}
                />
                <div aria-live="polite">
                  {otpError && (
                    <p id="otp-error-msg" className="field-error">
                      <span className="error-marker" aria-hidden="true">
                        !
                      </span>
                      {otpError}
                    </p>
                  )}
                </div>
              </div>

              <div className="button-stack">
                <button type="submit" className="btn btn-primary">
                  Verify code
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleBackFromRecovery}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelRecovery}
                >
                  Use a different BVN
                </button>
              </div>
            </form>
          ) : (
            <div className="recovery-success-card" aria-live="polite">
              <div className="inline-icon-row">
                <span className="circle-check" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <strong>Recovered. Continue to login</strong>
              </div>
              <p className="card-body-text">
                You are back in. Sign in with the phone number ending 4821.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setRecoveryMode(false);
                  setRecovered(false);
                  setOtpCode('');
                  onResetToStart();
                }}
              >
                Back to start
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="step-container">
      <h2 ref={bvnHeadingRef} tabIndex={-1} className="step-heading">
        Enter your BVN
      </h2>
      <p className="step-body">
        We use your BVN to confirm your identity. CBN requires it for every
        account.
      </p>

      <div className="info-accordion">
        <button
          type="button"
          className="info-toggle-btn"
          onClick={() => setInfoOpen((prev) => !prev)}
          aria-expanded={infoOpen}
          aria-controls="bvn-why-panel"
        >
          <span>Why we ask for your BVN</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={infoOpen ? 'chevron-up' : 'chevron-down'}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {infoOpen && (
          <div id="bvn-why-panel" className="info-drawer">
            <ul className="info-list">
              <li>Confirms your identity under Central Bank of Nigeria rules.</li>
              <li>
                We cannot see your balances or touch money in your other bank
                accounts.
              </li>
              <li>
                We match the name on your BVN with what you enter on the next
                screen.
              </li>
            </ul>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <div className="label-row">
            <label htmlFor="bvn-input" className="field-label">
              11-digit Bank Verification Number
            </label>
            <span className="char-counter">{digits.length}/11</span>
          </div>

          <input
            id="bvn-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="11 digit BVN"
            className={
              showLengthError
                ? 'text-input mono-input input-error'
                : 'text-input mono-input'
            }
            value={digits}
            onChange={handleInputChange}
            onPaste={handlePaste}
            onBlur={() => setTouched(true)}
            aria-invalid={showLengthError}
            aria-describedby={showLengthError ? 'bvn-error-msg' : undefined}
          />

          <div aria-live="polite">
            {showLengthError && (
              <p id="bvn-error-msg" className="field-error">
                <span className="error-marker" aria-hidden="true">
                  !
                </span>
                BVN must be 11 digits. You entered {digits.length}.
              </p>
            )}
          </div>
        </div>

        {!showLinkedPanel && (
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isComplete}
          >
            Continue
          </button>
        )}
      </form>

      <div aria-live="polite">
        {showLinkedPanel && (
          <section
            className="inline-alert-card alert-warn"
            aria-label="BVN already linked recovery options"
          >
            <div className="alert-header">
              <span className="alert-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </span>
              <h3 className="alert-title">
                This BVN is already linked to another account
              </h3>
            </div>

            <p className="alert-body">
              That usually means you opened an account before. You can recover
              the old account, use a different BVN, or talk to support.
            </p>

            <div className="button-stack">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setRecoveryMode(true);
                  setRecovered(false);
                  setOtpCode('');
                  setOtpError('');
                }}
              >
                Recover the existing account
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onUseDifferentBvn();
                  setTouched(false);
                }}
              >
                Use a different BVN
              </button>

              <a
                href={WHATSAPP_SUPPORT_URL_BVN}
                target="_blank"
                rel="noopener noreferrer"
                className="support-link"
                aria-label="Talk to support on WhatsApp about linked BVN (opens in new tab)"
              >
                Talk to support on WhatsApp
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
```ribedby={showLengthError ? 'bvn-error-msg' : undefined}
          />

          <div aria-live="polite">
            {showLengthError && (
              <p id="bvn-error-msg" className="field-error">
                <span className="error-marker" aria-hidden="true">
                  !
                </span>
                BVN must be 11 digits. You entered {digits.length}.
              </p>
            )}
          </div>
        </div>

        {!showLinkedPanel && (
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isComplete}
          >
            Continue
          </button>
        )}
      </form>

      <div aria-live="polite">
        {showLinkedPanel && (
          <section
            className="inline-alert-card alert-warn"
            aria-label="BVN already linked recovery options"
          >
            <div className="alert-header">
              <span className="alert-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </span>
              <h3 className="alert-title">
                This BVN is already linked to another account
              </h3>
            </div>

            <p className="alert-body">
              That usually means you opened an account before. You can recover
              the old account, use a different BVN, or talk to support.
            </p>

            <div className="button-stack">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setRecoveryMode(true);
                  setRecovered(false);
                  setOtpCode('');
                  setOtpError('');
                }}
              >
                Recover the existing account
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onUseDifferentBvn();
                  setTouched(false);
                }}
              >
                Use a different BVN
              </button>

              <a
                href={WHATSAPP_SUPPORT_URL_BVN}
                target="_blank"
                rel="noopener noreferrer"
                className="support-link"
                aria-label="Talk to support on WhatsApp about linked BVN (opens in new tab)"
              >
                Talk to support on WhatsApp
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
```
