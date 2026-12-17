import React, { useEffect, useState } from 'react';
import { MOCK_BVN } from './constants';
import { BvnRecord, DetailsData, Scenario, Step, VerificationState } from './types';
import Stepper from './components/Stepper';
import FindingsPanel from './components/FindingsPanel';
import DemoControls from './components/DemoControls';
import BvnStep from './steps/BvnStep';
import ConfirmStep from './steps/ConfirmStep';
import FaceStep from './steps/FaceStep';
import DoneStep from './steps/DoneStep';

const HAPPY_RECORD: BvnRecord = {
  firstName: 'Chidi',
  middleName: 'Emeka',
  lastName: 'Okafor',
  dob: '1994-06-15',
};

const MISMATCH_RECORD: BvnRecord = {
  firstName: 'Chidi',
  middleName: '',
  lastName: 'Okafor',
  dob: '1994-06-15',
};

function makeDetails(record: BvnRecord, overrideMiddle?: string): DetailsData {
  return {
    firstName: record.firstName,
    middleName: overrideMiddle !== undefined ? overrideMiddle : record.middleName,
    lastName: record.lastName,
    dob: record.dob,
    noMiddleName: record.middleName === '',
    pendingDocCheck: false,
  };
}

export default function App() {
  const [step, setStep] = useState<Step>('bvn');
  const [scenario, setScenario] = useState<Scenario>('happy');
  const [findingsOpen, setFindingsOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const [bvn, setBvn] = useState<string>(MOCK_BVN);
  const [showLinkedPanel, setShowLinkedPanel] = useState<boolean>(false);

  const [record, setRecord] = useState<BvnRecord>(HAPPY_RECORD);
  const [details, setDetails] = useState<DetailsData>(() => makeDetails(HAPPY_RECORD));

  const [verification, setVerification] = useState<VerificationState>({
    attempts: 0,
    lowLightToggle: false,
    failTwiceMode: false,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const heading = document.querySelector('.step-heading') as HTMLElement | null;
    heading?.focus({ preventScroll: true });
  }, [step, resetKey]);

  const handleChangeBvn = (nextValue: string) => {
    setBvn(nextValue);
    if (showLinkedPanel && nextValue !== MOCK_BVN) {
      setShowLinkedPanel(false);
    }
  };

  const handleContinueFromBvn = () => {
    if (scenario === 'linked' && bvn === MOCK_BVN) {
      setShowLinkedPanel(true);
      return;
    }
    setStep('confirm');
  };

  const handleUseDifferentBvn = () => {
    setShowLinkedPanel(false);
    setBvn('');
  };

  const handleSelectScenario = (nextScenario: Scenario) => {
    setScenario(nextScenario);
    setResetKey((k) => k + 1);
    setFindingsOpen(false);

    if (nextScenario === 'happy') {
      setStep('bvn');
      setBvn(MOCK_BVN);
      setShowLinkedPanel(false);
      setRecord(HAPPY_RECORD);
      setDetails(makeDetails(HAPPY_RECORD));
      setVerification({ attempts: 0, lowLightToggle: false, failTwiceMode: false });
    } else if (nextScenario === 'linked') {
      setStep('bvn');
      setBvn(MOCK_BVN);
      setShowLinkedPanel(true);
      setRecord(HAPPY_RECORD);
      setDetails(makeDetails(HAPPY_RECORD));
      setVerification({ attempts: 0, lowLightToggle: false, failTwiceMode: false });
    } else if (nextScenario === 'mismatch') {
      setStep('confirm');
      setBvn(MOCK_BVN);
      setShowLinkedPanel(false);
      setRecord(MISMATCH_RECORD);
      setDetails(makeDetails(MISMATCH_RECORD, 'Emeka'));
      setVerification({ attempts: 0, lowLightToggle: false, failTwiceMode: false });
    } else if (nextScenario === 'faceFail') {
      setStep('face');
      setBvn(MOCK_BVN);
      setShowLinkedPanel(false);
      setRecord(HAPPY_RECORD);
      setDetails(makeDetails(HAPPY_RECORD));
      setVerification({ attempts: 0, lowLightToggle: false, failTwiceMode: true });
    } else if (nextScenario === 'lowLight') {
      setStep('face');
      setBvn(MOCK_BVN);
      setShowLinkedPanel(false);
      setRecord(HAPPY_RECORD);
      setDetails(makeDetails(HAPPY_RECORD));
      setVerification({ attempts: 0, lowLightToggle: true, failTwiceMode: false });
    }
  };

  const handleResetToStart = () => {
    setScenario('happy');
    setResetKey((k) => k + 1);
    setStep('bvn');
    setBvn(MOCK_BVN);
    setShowLinkedPanel(false);
    setRecord(HAPPY_RECORD);
    setDetails(makeDetails(HAPPY_RECORD));
    setVerification({ attempts: 0, lowLightToggle: false, failTwiceMode: false });
  };

  return (
    <div className="page-shell">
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
              aria-expanded={findingsOpen}
              aria-controls="findings-panel"
              onClick={() => setFindingsOpen((open) => !open)}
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

        <FindingsPanel open={findingsOpen} onClose={() => setFindingsOpen(false)} />

        <main className="app-main">
          {step === 'bvn' && (
            <BvnStep
              resetKey={resetKey}
              bvn={bvn}
              onChangeBvn={handleChangeBvn}
              showLinkedPanel={showLinkedPanel}
              onContinue={handleContinueFromBvn}
              onUseDifferentBvn={handleUseDifferentBvn}
              onResetToStart={handleResetToStart}
            />
          )}

          {step === 'confirm' && (
            <ConfirmStep
              resetKey={resetKey}
              record={record}
              details={details}
              onChangeDetails={setDetails}
              onBack={() => setStep('bvn')}
              onContinue={() => setStep('face')}
            />
          )}

          {step === 'face' && (
            <FaceStep
              resetKey={resetKey}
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
