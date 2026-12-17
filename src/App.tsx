import React, { useState, useEffect, useRef } from 'react';
import {
  Step,
  Scenario,
  DetailsData,
  BvnRecord,
  VerificationState,
} from './types';
import { MOCK_BVN } from './constants';
import Stepper from './components/Stepper';
import FindingsPanel from './components/FindingsPanel';
import DemoControls from './components/DemoControls';
import BvnStep from './steps/BvnStep';
import ConfirmStep from './steps/ConfirmStep';
import FaceStep from './steps/FaceStep';
import DoneStep from './steps/DoneStep';

const DEFAULT_RECORD: BvnRecord = {
  firstName: 'Chidinma',
  middleName: 'Amaka',
  lastName: 'Okafor',
  dob: '1996-08-14',
};

const MISMATCH_RECORD: BvnRecord = {
  firstName: 'Chidinma',
  middleName: '',
  lastName: 'Okafor',
  dob: '1996-08-14',
};

const INITIAL_DETAILS: DetailsData = {
  firstName: DEFAULT_RECORD.firstName,
  middleName: DEFAULT_RECORD.middleName,
  lastName: DEFAULT_RECORD.lastName,
  dob: DEFAULT_RECORD.dob,
  noMiddleName: false,
  pendingDocCheck: false,
};

const INITIAL_VERIFICATION: VerificationState = {
  attempts: 0,
  lowLightToggle: false,
  failTwiceMode: false,
};

export default function App() {
  const [step, setStep] = useState<Step>('bvn');
  const [scenario, setScenario] = useState<Scenario>('happy');
  const [scenarioResetKey, setScenarioResetKey] = useState<number>(0);
  const [findingsOpen, setFindingsOpen] = useState<boolean>(false);

  const [bvn, setBvn] = useState<string>(MOCK_BVN);
  const [bvnLinkedFlag, setBvnLinkedFlag] = useState<boolean>(false);
  const [showLinkedPanel, setShowLinkedPanel] = useState<boolean>(false);

  const [bvnRecord, setBvnRecord] = useState<BvnRecord>(DEFAULT_RECORD);
  const [details, setDetails] = useState<DetailsData>(INITIAL_DETAILS);
  const [verification, setVerification] =
    useState<VerificationState>(INITIAL_VERIFICATION);

  const mainRef = useRef<HTMLElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });

    const heading =
      mainRef.current?.querySelector<HTMLHeadingElement>('h2[tabindex="-1"]');
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  }, [step, scenarioResetKey]);

  const handleSelectScenario = (nextScenario: Scenario) => {
    setScenario(nextScenario);
    setScenarioResetKey((prev) => prev + 1);
    setFindingsOpen(false);

    if (nextScenario === 'happy') {
      setBvn(MOCK_BVN);
      setBvnLinkedFlag(false);
      setShowLinkedPanel(false);
      setBvnRecord(DEFAULT_RECORD);
      setDetails(INITIAL_DETAILS);
      setVerification(INITIAL_VERIFICATION);
      setStep('bvn');
    } else if (nextScenario === 'linked') {
      setBvn(MOCK_BVN);
      setBvnLinkedFlag(true);
      setShowLinkedPanel(true);
      setBvnRecord(DEFAULT_RECORD);
      setDetails(INITIAL_DETAILS);
      setVerification(INITIAL_VERIFICATION);
      setStep('bvn');
    } else if (nextScenario === 'mismatch') {
      setBvn(MOCK_BVN);
      setBvnLinkedFlag(false);
      setShowLinkedPanel(false);
      setBvnRecord(MISMATCH_RECORD);
      setDetails({
        firstName: MISMATCH_RECORD.firstName,
        middleName: 'Amaka',
        lastName: MISMATCH_RECORD.lastName,
        dob: MISMATCH_RECORD.dob,
        noMiddleName: false,
        pendingDocCheck: false,
      });
      setVerification(INITIAL_VERIFICATION);
      setStep('confirm');
    } else if (nextScenario === 'faceFail') {
      setBvn(MOCK_BVN);
      setBvnLinkedFlag(false);
      setShowLinkedPanel(false);
      setBvnRecord(DEFAULT_RECORD);
      setDetails(INITIAL_DETAILS);
      setVerification({
        attempts: 0,
        lowLightToggle: false,
        failTwiceMode: true,
      });
      setStep('face');
    } else if (nextScenario === 'lowLight') {
      setBvn(MOCK_BVN);
      setBvnLinkedFlag(false);
      setShowLinkedPanel(false);
      setBvnRecord(DEFAULT_RECORD);
      setDetails(INITIAL_DETAILS);
      setVerification({
        attempts: 0,
        lowLightToggle: true,
        failTwiceMode: false,
      });
      setStep('face');
    }
  };

  const handleResetToStart = () => {
    setScenario('happy');
    setScenarioResetKey((prev) => prev + 1);
    setFindingsOpen(false);
    setBvn(MOCK_BVN);
    setBvnLinkedFlag(false);
    setShowLinkedPanel(false);
    setBvnRecord(DEFAULT_RECORD);
    setDetails(INITIAL_DETAILS);
    setVerification(INITIAL_VERIFICATION);
    setStep('bvn');
  };

  const handleBvnContinue = () => {
    const cleanDigits = bvn.replace(/\D/g, '');
    if (scenario === 'linked' && bvnLinkedFlag && cleanDigits === MOCK_BVN) {
      setShowLinkedPanel(true);
      return;
    }
    setStep('confirm');
  };

  const handleChangeBvn = (val: string) => {
    setBvn(val);
    setBvnLinkedFlag(false);
    if (showLinkedPanel) {
      setShowLinkedPanel(false);
    }
  };

  const handleUseDifferentBvn = () => {
    setBvn('');
    setBvnLinkedFlag(false);
    setShowLinkedPanel(false);
  };

  return (
    <div className="page-shell">
      <section className="case-intro" aria-label="Case study summary">
        <div className="case-intro-grid">
          <div className="case-intro-item">
            <span className="case-intro-label">Friction</span>
            <p className="case-intro-text">
              In 5 pilot sessions, linked BVNs had no recovery (1 gave up, 1
              feared rejection), face scan failed for 3 of 5, and name mismatch
              blocked 1.
            </p>
          </div>
          <div className="case-intro-item">
            <span className="case-intro-label">Decision</span>
            <p className="case-intro-text">
              Every error names the exact cause and offers a way forward: OTP
              recovery, middle name options, and selfie fallbacks after 2 tries.
            </p>
          </div>
          <div className="case-intro-item">
            <span className="case-intro-label">System</span>
            <p className="case-intro-text">
              React, TypeScript, plain CSS variables, inline SVGs, 48px targets,
              and mock data only.
            </p>
          </div>
        </div>
      </section>

      <div className="phone-frame">
        <header className="app-header">
          <div className="header-top">
            <div className="header-titles">
              <h1 className="app-title">PalmPay onboarding: concept redesign</h1>
              <p className="app-subline">
                Unofficial UX teardown. Not affiliated with PalmPay.
              </p>
            </div>
            <button
              type="button"
              className="findings-toggle-btn"
              onClick={() => setFindingsOpen((prev) => !prev)}
              aria-expanded={findingsOpen}
              aria-controls="findings-panel"
            >
              <span className="btn-label-full">
                {findingsOpen ? 'Close findings' : 'Read findings'}
              </span>
              <span className="btn-label-short">
                {findingsOpen ? 'Close' : 'Findings'}
              </span>
            </button>
          </div>
          <Stepper currentStep={step} />
        </header>

        {findingsOpen && (
          <FindingsPanel onClose={() => setFindingsOpen(false)} />
        )}

        <main ref={mainRef} className="app-main">
          {step === 'bvn' && (
            <BvnStep
              resetKey={scenarioResetKey}
              bvn={bvn}
              onChangeBvn={handleChangeBvn}
              showLinkedPanel={showLinkedPanel}
              onContinue={handleBvnContinue}
              onUseDifferentBvn={handleUseDifferentBvn}
              onResetToStart={handleResetToStart}
            />
          )}

          {step === 'confirm' && (
            <ConfirmStep
              resetKey={scenarioResetKey}
              record={bvnRecord}
              details={details}
              onChangeDetails={setDetails}
              onBack={() => setStep('bvn')}
              onContinue={() => setStep('face')}
            />
          )}

          {step === 'face' && (
            <FaceStep
              resetKey={scenarioResetKey}
              verification={verification}
              onUpdateVerification={setVerification}
              onBack={() => setStep('confirm')}
              onComplete={() => setStep('done')}
            />
          )}

          {step === 'done' && (
            <DoneStep
              pendingDocCheck={details.pendingDocCheck}
              onResetToStart={handleResetToStart}
            />
          )}
        </main>
      </div>

      <DemoControls
        activeScenario={scenario}
        onSelectScenario={handleSelectScenario}
      />
    </div>
  );
}
