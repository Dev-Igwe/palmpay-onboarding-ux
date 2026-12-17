export type Step = 'bvn' | 'confirm' | 'face' | 'done';

export type Scenario = 'happy' | 'linked' | 'mismatch' | 'faceFail' | 'lowLight';

export interface DetailsData {
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  noMiddleName: boolean;
  pendingDocCheck: boolean;
}

export interface BvnRecord {
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
}

export interface VerificationState {
  attempts: number;
  lowLightToggle: boolean;
  failTwiceMode: boolean;
}
