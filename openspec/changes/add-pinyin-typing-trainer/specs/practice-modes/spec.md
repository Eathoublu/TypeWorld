## ADDED Requirements

### Requirement: Mode selection
The system SHALL offer exactly two practice modes before a session starts: Cicada mode and Classic mode, and SHALL clearly describe each mode's end condition and metrics.

#### Scenario: User selects a mode
- **WHEN** the user is on the start screen
- **THEN** both Cicada mode and Classic mode are selectable with a short description and a start control

### Requirement: Cicada mode fixed-duration run
Cicada mode SHALL run for a fixed duration of 1 minute 50 seconds (110 seconds) of nonstop typing, SHALL continue after errors, and SHALL end automatically when the timer reaches zero.

#### Scenario: Cicada timer ends the session
- **WHEN** a Cicada session has been running for 110 seconds
- **THEN** the session stops immediately and the settlement screen is shown

#### Scenario: Cicada continues after an error
- **WHEN** the user makes an error during a Cicada session
- **THEN** the error is recorded and the session keeps running until the timer expires

#### Scenario: Cicada timer is visible
- **WHEN** a Cicada session is running
- **THEN** a countdown from 1:50 is displayed and updates at least once per second

### Requirement: Classic mode three-error run
Classic mode SHALL run without a time limit, SHALL record each error, and SHALL end immediately when the third error event occurs.

#### Scenario: Third error ends the session
- **WHEN** the user has made two errors and makes a third error
- **THEN** the session stops immediately and the settlement screen is shown

#### Scenario: Errors below the limit do not end the session
- **WHEN** the user has made fewer than three errors and deletes them correctly
- **THEN** the session continues and remaining errors are displayed as lives or a counter

### Requirement: Live session statistics
While a session is running, the system SHALL display the current elapsed or remaining time, completed words, typed letters, and error count, updating as the user types.

#### Scenario: Stats update on input
- **WHEN** the user types a correct letter
- **THEN** the displayed letter count increases by one without a full page reload

#### Scenario: Error count updates live
- **WHEN** the user types a wrong letter
- **THEN** the displayed error count increases by one immediately

### Requirement: Session control and restart
The system SHALL let the user restart the current mode and return to mode selection, and MUST discard in-progress session state when restarting.

#### Scenario: Restart clears progress
- **WHEN** the user restarts during a running session
- **THEN** a new session of the same mode begins with counters, timer, and caret reset

#### Scenario: Return to mode selection
- **WHEN** the user chooses to exit the session
- **THEN** the app returns to the start screen without recording a result
