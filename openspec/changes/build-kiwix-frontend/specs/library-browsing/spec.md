## ADDED Requirements

### Requirement: List available books
The app SHALL show every book served by kiwix-serve with its title, description, language, article count, size and icon where available.

#### Scenario: Library with one book
- **WHEN** the reader opens the home page and only English Wikipedia is served
- **THEN** that book is shown and is selected as the search scope by default

#### Scenario: Book added later
- **WHEN** a new ZIM file is added to kiwix-serve and the library is reloaded
- **THEN** the new book appears without any change to the app

### Requirement: Choose search scope
The reader SHALL be able to search one book or all books, and the choice SHALL be remembered on the device.

#### Scenario: Scope persists
- **WHEN** the reader selects a single book and reloads the app
- **THEN** the same scope is still selected

### Requirement: Backend unavailable
The app SHALL show a clear message when kiwix-serve cannot be reached instead of a blank page.

#### Scenario: Kiwix is down
- **WHEN** the catalog request fails
- **THEN** the home page shows an error with a retry action
