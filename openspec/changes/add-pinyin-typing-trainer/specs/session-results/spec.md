## ADDED Requirements

### Requirement: Settlement screen
When a session ends for any reason, the system SHALL show a settlement screen containing the completed words, correct letters, error count, error rate, elapsed time, and the mode that was played.

#### Scenario: Cicada settlement
- **WHEN** a Cicada session ends at the time limit
- **THEN** the settlement screen shows final typed letters, completed words, errors, error rate, and elapsed time of 1:50

#### Scenario: Classic settlement
- **WHEN** a Classic session ends on the third error
- **THEN** the settlement screen shows final typed letters, completed words, error count of 3, error rate, and elapsed time

#### Scenario: Error rate formula
- **WHEN** the session has 90 correct letters and 10 errors
- **THEN** the displayed error rate is 10%

### Requirement: Result card screenshot export
The settlement screen SHALL provide a control to export the result as a PNG image, generated entirely in the browser, and SHALL offer a share action when the browser supports sharing files.

#### Scenario: Download result image
- **WHEN** the user activates the save-image control
- **THEN** a PNG containing the result card is downloaded to the device

#### Scenario: Share result image on mobile
- **WHEN** the user activates the share control and the browser supports file sharing
- **THEN** the system invokes the native share sheet with the result PNG attached

#### Scenario: Share unsupported
- **WHEN** the user activates the share control and file sharing is unsupported
- **THEN** the system falls back to downloading the PNG and informs the user

### Requirement: Result actions
The settlement screen SHALL let the user play the same mode again or return to mode selection.

#### Scenario: Play again
- **WHEN** the user chooses to play again
- **THEN** a fresh session of the same mode starts with all counters reset

#### Scenario: Back to home
- **WHEN** the user returns to mode selection from the settlement screen
- **THEN** the start screen is shown and no prior result remains displayed
