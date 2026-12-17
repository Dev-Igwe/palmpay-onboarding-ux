```react
import React from 'react';

interface FindingsPanelProps {
  onClose: () => void;
}

export default function FindingsPanel({ onClose }: FindingsPanelProps) {
  return (
    <section
      id="findings-panel"
      className="findings-panel"
      aria-label="Usability research findings"
    >
      <div className="findings-header">
        <h2 className="findings-title">What the 5 sessions found</h2>
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="Close research findings"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <ul className="findings-list">
        <li>
          BVN already linked: no recovery path. 1 gave up, 1 feared rejection.
        </li>
        <li>
          Face verification failed for 3 of 5, mostly from poor lighting and
          confusing prompts.
        </li>
        <li>
          Name mismatch: a generic &quot;validation failed&quot; error never
          said which field was wrong. 1 blocked.
        </li>
      </ul>

      <h3 className="findings-subtitle">What this redesign changes</h3>
      <ul className="findings-list">
        <li>
          When a BVN is already linked, users can recover the old account, try a
          different BVN, or message support on WhatsApp.
        </li>
        <li>
          Swaps unclear voice prompts for an on-screen checklist, plain retry
          tips, and backup options after 2 tries.
        </li>
        <li>
          Points straight to the middle name field when it disagrees with the
          BVN record, so users can drop it or continue with an ID check.
        </li>
      </ul>

      <p className="findings-method">
        Method: 5 pilot sessions, think-aloud, severity 1 to 3, mock data.
      </p>
    </section>
  );
}
```
