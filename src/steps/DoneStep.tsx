```react
import React, { useState, useEffect, useRef } from 'react';

interface DoneStepProps {
  pendingDocCheck: boolean;
  onResetToStart: () => void;
}

export default function DoneStep({
  pendingDocCheck,
  onResetToStart,
}: DoneStepProps) {
  const [showToast, setShowToast] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSendMock = () => {
    setShowToast(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setShowToast(false);
    }, 3500);
  };

  return (
    <div className="step-container done-container">
      <div className="done-badge" aria-hidden="true">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h2 tabIndex={-1} className="step-heading">
        You are verified
      </h2>
      <p className="step-body">
        Your account is ready. You can now send money.
      </p>

      {pendingDocCheck && (
        <div className="inline-alert-card alert-info">
          <p className="alert-body">
            We will check your ID for the middle name later. You can still send
            basic transfers right now.
          </p>
        </div>
      )}

      <div className="toast-slot" aria-live="polite">
        {showToast && (
          <div className="mock-toast" role="status">
            Transfer screen is mock in this prototype
          </div>
        )}
      </div>

      <div className="button-stack done-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSendMock}
        >
          Send N1,000
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onResetToStart}
        >
          Back to start
        </button>
      </div>
    </div>
  );
}
```
