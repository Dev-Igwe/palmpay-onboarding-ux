import React, { useState, useEffect, useRef } from 'react';
import { VerificationState } from '../types';
import { WHATSAPP_SUPPORT_URL_FACE } from '../constants';

interface FaceStepProps {
  resetKey: number;
  verification: VerificationState;
  onUpdateVerification: (next: VerificationState) => void;
  onBack: () => void;
  onComplete: () => void;
}

type ScanPhase =
  | 'idle'
  | 'lighting'
  | 'face'
  | 'failed'
  | 'altProcessing'
  | 'success';

type FailureKind = 'none' | 'lowLight' | 'face';

export default function FaceStep({
  resetKey,
  verification,
  onUpdateVerification,
  onBack,
  onComplete,
}: FaceStepProps) {
  const [phase, setPhase] = useState<ScanPhase>('idle');
  const [failureReason, setFailureReason] = useState<string>('');
  const [lastFailureKind, setLastFailureKind] = useState<FailureKind>('none');
  const [altMethodLabel, setAltMethodLabel] = useState<string>('');
  const [scanProgress, setScanProgress] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  useEffect(() => {
    clearTimers();
    setPhase('idle');
    setFailureReason('');
    setLastFailureKind('none');
    setAltMethodLabel('');
    setScanProgress(0);
  }, [resetKey]);

  const isScanning =
    phase === 'lighting' || phase === 'face' || phase === 'altProcessing';

  const handleBackClick = () => {
    clearTimers();
    onBack();
  };

  const handleStartScan = () => {
    if (isScanning || phase === 'success') return;
    clearTimers();
    setFailureReason('');
    setPhase('lighting');
    setScanProgress(0.25);

    const t0 = window.setTimeout(() => {
      setScanProgress(0.5);
    }, 380);

    const t1 = window.setTimeout(() => {
      setPhase('face');
      setScanProgress(0.78);
    }, 750);

    const t1b = window.setTimeout(() => {
      setScanProgress(0.95);
    }, 1150);

    const t2 = window.setTimeout(() => {
      const nextAttempts = verification.attempts + 1;

      if (verification.lowLightToggle) {
        onUpdateVerification({
          ...verification,
          attempts: nextAttempts,
        });
        setLastFailureKind('lowLight');
        setFailureReason(
          'Too dark to verify. Move to a brighter place or turn on a light, then try again.'
        );
        setScanProgress(0);
        setPhase('failed');
        return;
      }

      if (verification.failTwiceMode && nextAttempts <= 2) {
        onUpdateVerification({
          ...verification,
          attempts: nextAttempts,
        });
        setLastFailureKind('face');
        setFailureReason(
          'Face not detected. Keep your full face inside the oval and look straight ahead.'
        );
        setScanProgress(0);
        setPhase('failed');
        return;
      }

      setScanProgress(1);
      setPhase('success');
      const t3 = window.setTimeout(() => {
        onComplete();
      }, 650);
      timersRef.current.push(t3);
    }, 1550);

    timersRef.current.push(t0, t1, t1b, t2);
  };

  const handleVideoSelfieFallback = () => {
    if (isScanning || phase === 'success') return;
    clearTimers();
    setAltMethodLabel('Checking your video selfie (demo)...');
    setPhase('altProcessing');
    setScanProgress(0.4);

    const tMid = window.setTimeout(() => {
      setScanProgress(0.85);
    }, 450);

    const t = window.setTimeout(() => {
      setScanProgress(1);
      setPhase('success');
      const t2 = window.setTimeout(() => {
        onComplete();
      }, 500);
      timersRef.current.push(t2);
    }, 1000);
    timersRef.current.push(tMid, t);
  };

  const handlePhotoUploadFallback = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (isScanning || phase === 'success') {
      e.target.value = '';
      return;
    }
    const files = e.target.files;
    if (!files || files.length === 0) return;
    e.target.value = '';

    clearTimers();
    setAltMethodLabel('Checking uploaded photo...');
    setPhase('altProcessing');
    setScanProgress(0.45);

    const tMid = window.setTimeout(() => {
      setScanProgress(0.9);
    }, 380);

    const t = window.setTimeout(() => {
      setScanProgress(1);
      setPhase('success');
      const t2 = window.setTimeout(() => {
        onComplete();
      }, 500);
      timersRef.current.push(t2);
    }, 800);
    timersRef.current.push(tMid, t);
  };

  const showAlternatives = verification.attempts >= 2 && phase === 'failed';
  const showLowLightRetry =
    showAlternatives &&
    lastFailureKind === 'lowLight' &&
    !verification.lowLightToggle;
  const displayAttempt = Math.min(verification.attempts, 2);

  const fallbackPrompt =
    lastFailureKind === 'lowLight'
      ? 'Still too dark after 2 tries. Pick another way to verify:'
      : 'Still could not read your face after 2 tries. Pick another way to verify:';

  return (
    <div className="step-container">
      <h2 tabIndex={-1} className="step-heading">
        Face verification
      </h2>

      <ul className="checklist-box" aria-label="Preparation checklist">
        <li className="checklist-item">
          <span className="check-bullet" aria-hidden="true">
            <svg
              width="16"
              height="16"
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
          <span>Stand in a bright place or face a light</span>
        </li>
        <li className="checklist-item">
          <span className="check-bullet" aria-hidden="true">
            <svg
              width="16"
              height="16"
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
          <span>Remove glasses and hats</span>
        </li>
        <li className="checklist-item">
          <span className="check-bullet" aria-hidden="true">
            <svg
              width="16"
              height="16"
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
          <span>Keep your face inside the oval</span>
        </li>
      </ul>

      <div
        className={
          'face-oval-stage' +
          (verification.lowLightToggle ? ' stage-dark' : '') +
          (isScanning ? ' stage-scanning' : '') +
          (phase === 'success' ? ' stage-success' : '')
        }
      >
        <div className="face-oval-frame" aria-hidden="true">
          <svg
            width="132"
            height="164"
            viewBox="0 0 132 164"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <ellipse cx="66" cy="74" rx="42" ry="54" strokeDasharray="6 4" />
            <circle cx="51" cy="64" r="3.5" fill="currentColor" />
            <circle cx="81" cy="64" r="3.5" fill="currentColor" />
            <path d="M66 66v14l-4 3" />
            <path d="M53 96c4 5 22 5 26 0" />
            <path d="M24 154c6-20 24-28 42-28s36 8 42 28" />
          </svg>
        </div>

        {(isScanning || phase === 'success') && (
          <div className="scan-progress-track" aria-hidden="true">
            <div
              className={
                phase === 'success'
                  ? 'scan-progress-bar scan-progress-bar-success'
                  : 'scan-progress-bar'
              }
              style={{ transform: 'scaleX(' + scanProgress + ')' }}
            />
          </div>
        )}

        <div className="stage-status-pill" aria-live="polite">
          {phase === 'idle' && 'Ready to scan'}
          {phase === 'lighting' && 'Checking lighting...'}
          {phase === 'face' && 'Checking your face...'}
          {phase === 'altProcessing' && altMethodLabel}
          {phase === 'success' && 'Face verified'}
          {phase === 'failed' && 'Attempt ' + displayAttempt + ' of 2'}
        </div>
      </div>

      <label className="demo-inline-toggle" htmlFor="low-light-toggle">
        <input
          id="low-light-toggle"
          type="checkbox"
          checked={verification.lowLightToggle}
          disabled={isScanning}
          onChange={(e) =>
            onUpdateVerification({
              ...verification,
              lowLightToggle: e.target.checked,
            })
          }
        />
        <span>Demo: low light</span>
      </label>

      <div aria-live="polite">
        {phase === 'failed' && !showAlternatives && (
          <div className="inline-alert-card alert-error">
            <div className="alert-header">
              <span className="alert-icon" aria-hidden="true">
                !
              </span>
              <h3 className="alert-title">Attempt {displayAttempt} of 2</h3>
            </div>
            <p className="alert-body">{failureReason}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStartScan}
            >
              Try again
            </button>
          </div>
        )}

        {showAlternatives && (
          <section
            className="inline-alert-card alert-warn"
            aria-label="Alternative verification methods"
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
                Still not working? Verify another way
              </h3>
            </div>
            <p className="alert-body">{fallbackPrompt}</p>

            <div className="button-stack">
              {showLowLightRetry && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleStartScan}
                >
                  Try camera again
                </button>
              )}

              <button
                type="button"
                className={
                  showLowLightRetry ? 'btn btn-secondary' : 'btn btn-primary'
                }
                onClick={handleVideoSelfieFallback}
              >
                Record a short video selfie
              </button>

              <label
                htmlFor="photo-upload-input"
                className="btn btn-secondary file-upload-btn"
              >
                <span>Upload a recent photo</span>
                <input
                  id="photo-upload-input"
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={handlePhotoUploadFallback}
                />
              </label>

              <a
                href={WHATSAPP_SUPPORT_URL_FACE}
                target="_blank"
                rel="noopener noreferrer"
                className="support-link"
                aria-label="Talk to support on WhatsApp about face verification (opens in new tab)"
              >
                Talk to support on WhatsApp
              </a>
            </div>
          </section>
        )}
      </div>

      {phase !== 'failed' ? (
        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBackClick}
          >
            Back
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStartScan}
            disabled={isScanning || phase === 'success'}
          >
            {isScanning ? 'Scanning...' : 'Start scan'}
          </button>
        </div>
      ) : (
        <div className="button-stack">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBackClick}
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}
