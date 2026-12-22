## ADDED Requirements

### Requirement: Search as you type
The app SHALL show title suggestions while the reader types, within a time that feels immediate on the home network, and SHALL cancel outdated requests.

#### Scenario: Suggestions appear
- **WHEN** the reader types "alan tu" in the search box
- **THEN** matching article titles are listed and can be opened with a tap, click or keyboard

#### Scenario: Fast typing
- **WHEN** the reader keeps typing before a response arrives
- **THEN** only suggestions for the latest text are shown

### Requirement: Full-text results
The app SHALL provide a results page for a query, with title, snippet and book for each hit, paged.

#### Scenario: Open results page
- **WHEN** the reader presses Enter on a query
- **THEN** full-text results for the selected scope are shown and each opens in the reading view

#### Scenario: No results
- **WHEN** a query matches nothing
- **THEN** an empty state suggests checking spelling or widening the scope

### Requirement: Keyboard and shareable search
Search SHALL be focusable with "/" on desktop, and every results page SHALL have its own URL.

#### Scenario: Reload results
- **WHEN** the reader reloads a results page
- **THEN** the same query and scope are shown
