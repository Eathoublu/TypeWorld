## ADDED Requirements

### Requirement: Cartoon visual style
The interface SHALL use a playful cartoon visual style with a pastel palette, rounded thick-outlined cards, large readable type, and a mascot, consistently across the start, typing, and settlement screens.

#### Scenario: Consistent cartoon styling
- **WHEN** the user moves from the start screen to typing and then to settlement
- **THEN** all screens share the same palette, rounded card treatment, mascot, and typography

### Requirement: Responsive phone-first layout
The layout SHALL adapt to viewport widths from 320px to desktop sizes and SHALL keep the active word, typing slots, and live statistics visible while the soft keyboard is open.

#### Scenario: Narrow phone viewport
- **WHEN** the app is viewed at 320px width
- **THEN** the word, slots, and stats fit without horizontal scrolling or clipped controls

#### Scenario: Soft keyboard does not hide the active line
- **WHEN** the typing input is focused and the mobile soft keyboard opens
- **THEN** the active word and slots remain visible using dynamic viewport sizing and scroll-into-view

### Requirement: Accessible interaction
The interface MUST maintain text contrast, visible focus states, and keyboard operability for all controls, and SHALL respect reduced-motion preferences.

#### Scenario: Keyboard-only operation
- **WHEN** a user navigates controls with Tab and activates them with Enter or Space
- **THEN** every control is reachable and operable without a pointer

#### Scenario: Reduced motion
- **WHEN** the user has enabled reduced motion at the OS level
- **THEN** decorative animations are disabled while state changes remain visible
