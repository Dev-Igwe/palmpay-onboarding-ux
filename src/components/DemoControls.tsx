```react
import React, { useState } from 'react';
import { Scenario } from '../types';

interface DemoControlsProps {
  activeScenario: Scenario;
  onSelectScenario: (scenario: Scenario) => void;
}

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: 'happy', label: 'Happy path' },
  { id: 'linked', label: 'BVN already linked' },
  { id: 'mismatch', label: 'Name mismatch' },
  { id: 'faceFail', label: 'Face fails twice' },
  { id: 'lowLight', label: 'Low light' },
];

export default function DemoControls({
  activeScenario,
  onSelectScenario,
}: DemoControlsProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 520;
  });

  const barClass = collapsed
    ? 'demo-bar'
    : 'demo-bar demo-bar-expanded';

  return (
    <aside className={barClass} aria-label="Prototype demo controls">
      <div className="demo-bar-header">
        <div className="demo-bar-label">
          <span className="demo-badge">Prototype demo controls</span>
          <span className="demo-hint">Pick a scenario to test</span>
        </div>
        <button
          type="button"
          className="demo-collapse-btn"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          aria-controls="demo-scenario-list"
        >
          {collapsed ? 'Show' : 'Hide'}
        </button>
      </div>

      {!collapsed && (
        <div
          id="demo-scenario-list"
          className="demo-scenarios"
          role="group"
          aria-label="Test scenarios"
        >
          {SCENARIOS.map((item) => {
            const isActive = activeScenario === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={
                  isActive ? 'demo-chip demo-chip-active' : 'demo-chip'
                }
                onClick={() => onSelectScenario(item.id)}
                aria-pressed={isActive}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
```
