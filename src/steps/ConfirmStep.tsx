import React, { useState, useRef, useEffect } from 'react';
import { BvnRecord, DetailsData } from '../types';

interface ConfirmStepProps {
  resetKey: number;
  record: BvnRecord;
  details: DetailsData;
  onChangeDetails: (next: DetailsData) => void;
  onBack: () => void;
  onContinue: () => void;
}

function sanitizeNameInput(value: string): string {
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    const ch = value[i];
    if (code < 32 || code === 127 || ch === '<' || ch === '>') {
      continue;
    }
    cleaned += ch;
    if (cleaned.length >= 60) {
      break;
    }
  }
  return cleaned;
}

function sanitizeDateInput(value: string): string {
  return value.replace(/[^0-9-]/g, '').slice(0, 10);
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export default function ConfirmStep({
  resetKey,
  record,
  details,
  onChangeDetails,
  onBack,
  onContinue,
}: ConfirmStepProps) {
  const [validationErrors, setValidationErrors] = useState<{
    firstName?: string;
    lastName?: string;
    dob?: string;
  }>({});
  const [showMismatchCard, setShowMismatchCard] = useState<boolean>(false);

  const mismatchCardRef = useRef<HTMLDivElement | null>(null);
  const firstNameRef = useRef<HTMLInputElement | null>(null);
  const lastNameRef = useRef<HTMLInputElement | null>(null);
  const dobRef = useRef<HTMLInputElement | null>(null);
  const stashedMiddleNameRef = useRef<string>('');

  const todayIso = getTodayDateString();

  useEffect(() => {
    setValidationErrors({});
    setShowMismatchCard(false);
    stashedMiddleNameRef.current = '';
  }, [resetKey]);

  const firstDiffers =
    details.firstName.trim().toLowerCase() !==
    record.firstName.trim().toLowerCase();
  const lastDiffers =
    details.lastName.trim().toLowerCase() !==
    record.lastName.trim().toLowerCase();
  const dobDiffers = details.dob !== record.dob;

  const normalizedEnteredMiddle = details.noMiddleName
    ? ''
    : details.middleName.trim().toLowerCase();
  const normalizedRecordMiddle = record.middleName.trim().toLowerCase();
  const middleDiffers = normalizedEnteredMiddle !== normalizedRecordMiddle;

  const isRecordMissingMiddleWithUserInput =
    normalizedRecordMiddle === '' &&
    !details.noMiddleName &&
    details.middleName.trim().length > 0 &&
    !details.pendingDocCheck;

  useEffect(() => {
    if (showMismatchCard && mismatchCardRef.current) {
      mismatchCardRef.current.focus();
    }
  }, [showMismatchCard]);

  const handleToggleNoMiddle = (checked: boolean) => {
    setShowMismatchCard(false);
    if (checked) {
      stashedMiddleNameRef.current = details.middleName;
      onChangeDetails({
        ...details,
        noMiddleName: true,
        middleName: '',
        pendingDocCheck: false,
      });
    } else {
      onChangeDetails({
        ...details,
        noMiddleName: false,
        middleName: stashedMiddleNameRef.current,
        pendingDocCheck: false,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { firstName?: string; lastName?: string; dob?: string } = {};

    if (!details.firstName.trim()) {
      errors.firstName = 'First name is required.';
    }
    if (!details.lastName.trim()) {
      errors.lastName = 'Last name is required.';
    }
    if (!details.dob.trim()) {
      errors.dob = 'Date of birth is required.';
    } else if (details.dob < '1900-01-01' || details.dob > todayIso) {
      errors.dob = 'Date of birth must be between 1900-01-01 and today.';
    }

    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) {
      if (errors.firstName) {
        firstNameRef.current?.focus();
      } else if (errors.lastName) {
        lastNameRef.current?.focus();
      } else if (errors.dob) {
        dobRef.current?.focus();
      }
      return;
    }

    if (isRecordMissingMiddleWithUserInput) {
      setShowMismatchCard(true);
      return;
    }

    onContinue();
  };

  const handleRemoveMiddleAndContinue = () => {
    stashedMiddleNameRef.current = details.middleName;
    onChangeDetails({
      ...details,
      middleName: '',
      noMiddleName: true,
      pendingDocCheck: false,
    });
    setShowMismatchCard(false);
    onContinue();
  };

  const handleKeepMiddleWithDoc = () => {
    onChangeDetails({
      ...details,
      pendingDocCheck: true,
    });
    setShowMismatchCard(false);
    onContinue();
  };

  const errorSummaryList = Object.values(validationErrors).filter(Boolean);

  return (
    <div className="step-container">
      <h2 tabIndex={-1} className="step-heading">
        Confirm your details
      </h2>
      <p className="step-body">
        We pulled these from your BVN. Edit anything that looks off, and we will
        tell you what needs fixing.
      </p>

      <div aria-live="polite">
        {errorSummaryList.length > 0 && (
          <div className="inline-alert-card alert-error">
            <p className="alert-body">{errorSummaryList.join(' ')}</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label htmlFor="first-name-input" className="field-label">
            First name
          </label>
          <input
            ref={firstNameRef}
            id="first-name-input"
            type="text"
            className={
              validationErrors.firstName
                ? 'text-input input-error'
                : 'text-input'
            }
            value={details.firstName}
            onChange={(e) => {
              onChangeDetails({
                ...details,
                firstName: sanitizeNameInput(e.target.value),
              });
              if (validationErrors.firstName) {
                setValidationErrors((prev) => ({
                  ...prev,
                  firstName: undefined,
                }));
              }
            }}
            aria-invalid={Boolean(validationErrors.firstName)}
            aria-describedby={
              validationErrors.firstName
                ? 'first-name-error'
                : firstDiffers
                  ? 'first-name-diff'
                  : undefined
            }
          />
          {validationErrors.firstName && (
            <p id="first-name-error" className="field-error">
              <span className="error-marker" aria-hidden="true">
                !
              </span>
              {validationErrors.firstName}
            </p>
          )}
          {!validationErrors.firstName && firstDiffers && (
            <p id="first-name-diff" className="field-amber-note">
              Differs from your BVN record
            </p>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="middle-name-input" className="field-label">
            Middle name (optional)
          </label>
          <input
            id="middle-name-input"
            type="text"
            disabled={details.noMiddleName}
            className={
              showMismatchCard ? 'text-input input-error' : 'text-input'
            }
            value={details.middleName}
            onChange={(e) => {
              setShowMismatchCard(false);
              onChangeDetails({
                ...details,
                middleName: sanitizeNameInput(e.target.value),
                pendingDocCheck: false,
              });
            }}
            aria-invalid={showMismatchCard}
            aria-describedby={
              showMismatchCard
                ? 'middle-mismatch-msg'
                : details.noMiddleName
                  ? 'middle-skipped-note'
                  : middleDiffers
                    ? 'middle-name-diff'
                    : undefined
            }
          />

          <label className="checkbox-row" htmlFor="no-middle-checkbox">
            <input
              id="no-middle-checkbox"
              type="checkbox"
              checked={details.noMiddleName}
              onChange={(e) => handleToggleNoMiddle(e.target.checked)}
            />
            <span>My BVN record has no middle name</span>
          </label>

          {details.noMiddleName ? (
            <p id="middle-skipped-note" className="field-helper-note">
              Skipped because your BVN record has no middle name.
            </p>
          ) : (
            middleDiffers &&
            !showMismatchCard && (
              <p id="middle-name-diff" className="field-amber-note">
                Differs from your BVN record
              </p>
            )
          )}

          <div aria-live="polite">
            {showMismatchCard && (
              <div
                ref={mismatchCardRef}
                tabIndex={-1}
                className="inline-alert-card alert-warn attached-card"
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
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </span>
                  <h3 className="alert-title">
                    Middle name does not match your BVN record
                  </h3>
                </div>
                <p id="middle-mismatch-msg" className="alert-body">
                  Your BVN record has no middle name. Choose how to continue:
                </p>
                <div className="button-stack">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleRemoveMiddleAndContinue}
                  >
                    Remove middle name and continue
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleKeepMiddleWithDoc}
                  >
                    Keep it and verify with an ID document
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="last-name-input" className="field-label">
            Last name
          </label>
          <input
            ref={lastNameRef}
            id="last-name-input"
            type="text"
            className={
              validationErrors.lastName
                ? 'text-input input-error'
                : 'text-input'
            }
            value={details.lastName}
            onChange={(e) => {
              onChangeDetails({
                ...details,
                lastName: sanitizeNameInput(e.target.value),
              });
              if (validationErrors.lastName) {
                setValidationErrors((prev) => ({
                  ...prev,
                  lastName: undefined,
                }));
              }
            }}
            aria-invalid={Boolean(validationErrors.lastName)}
            aria-describedby={
              validationErrors.lastName
                ? 'last-name-error'
                : lastDiffers
                  ? 'last-name-diff'
                  : undefined
            }
          />
          {validationErrors.lastName && (
            <p id="last-name-error" className="field-error">
              <span className="error-marker" aria-hidden="true">
                !
              </span>
              {validationErrors.lastName}
            </p>
          )}
          {!validationErrors.lastName && lastDiffers && (
            <p id="last-name-diff" className="field-amber-note">
              Differs from your BVN record
            </p>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="dob-input" className="field-label">
            Date of birth
          </label>
          <input
            ref={dobRef}
            id="dob-input"
            type="date"
            min="1900-01-01"
            max={todayIso}
            className={
              validationErrors.dob ? 'text-input input-error' : 'text-input'
            }
            value={details.dob}
            onChange={(e) => {
              onChangeDetails({
                ...details,
                dob: sanitizeDateInput(e.target.value),
              });
              if (validationErrors.dob) {
                setValidationErrors((prev) => ({ ...prev, dob: undefined }));
              }
            }}
            aria-invalid={Boolean(validationErrors.dob)}
            aria-describedby={
              validationErrors.dob
                ? 'dob-error'
                : dobDiffers
                  ? 'dob-diff'
                  : undefined
            }
          />
          {validationErrors.dob && (
            <p id="dob-error" className="field-error">
              <span className="error-marker" aria-hidden="true">
                !
              </span>
              {validationErrors.dob}
            </p>
          )}
          {!validationErrors.dob && dobDiffers && (
            <p id="dob-diff" className="field-amber-note">
              Differs from your BVN record
            </p>
          )}
        </div>

        <div className="button-row">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="btn btn-primary">
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
