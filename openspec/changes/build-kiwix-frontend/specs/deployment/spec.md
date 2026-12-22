## ADDED Requirements

### Requirement: Single container
The app SHALL run as one Docker container that serves the UI and forwards Kiwix requests to the existing kiwix-serve, so the browser only talks to one origin.

#### Scenario: Start
- **WHEN** the container starts with the kiwix-serve address configured
- **THEN** the home page loads and lists the library

### Requirement: Private access
The app SHALL be reachable at home and over Tailscale and SHALL NOT be exposed through the public Funnel address.

#### Scenario: Funnel address
- **WHEN** the app is requested through the public Funnel address
- **THEN** it is not served there

### Requirement: Read-only toward Kiwix
The app SHALL only issue read requests to kiwix-serve and SHALL NOT modify books or the NAS.

#### Scenario: Only reads
- **WHEN** the app runs normally
- **THEN** it sends only GET requests to kiwix-serve

### Requirement: Responsive and installable
The layout SHALL work from a 360 px phone to a desktop, SHALL meet WCAG AA contrast in both themes, and SHALL be installable to the home screen as a PWA.

#### Scenario: iPad
- **WHEN** the app is opened on an iPad in landscape
- **THEN** it shows the reading view with the table of contents side panel

### Requirement: Configurable
The kiwix-serve address and the port SHALL be settable through environment variables.

#### Scenario: Custom port
- **WHEN** the port variable is set to 8095
- **THEN** the app listens on 8095
