## ADDED Requirements

### Requirement: Theme
The app SHALL support light, dark and follow-system themes, applying the chosen theme to article content as well as the interface.

#### Scenario: Dark mode article
- **WHEN** dark theme is active and an article opens
- **THEN** the article background and text are dark and images stay legible

### Requirement: Text size
The reader SHALL be able to change the article text size, and the setting SHALL persist.

#### Scenario: Larger text
- **WHEN** the reader increases the text size and reopens the app
- **THEN** articles use the larger size

### Requirement: Recent reads
The app SHALL keep the most recently opened articles (at least 50) on the device and show them on the home page.

#### Scenario: Revisit
- **WHEN** the reader opens the home page after reading three articles
- **THEN** those articles are listed newest first

### Requirement: Bookmarks
The reader SHALL be able to bookmark and remove bookmarks for articles, and view them as a list.

#### Scenario: Add bookmark
- **WHEN** the reader bookmarks an article
- **THEN** it appears in the bookmarks list until removed

### Requirement: Local-only data
Preferences, history and bookmarks SHALL be stored only in the browser on the device, with no accounts, and SHALL be clearable from settings.

#### Scenario: Clear data
- **WHEN** the reader clears data in settings
- **THEN** history, bookmarks and preferences are removed from the device
