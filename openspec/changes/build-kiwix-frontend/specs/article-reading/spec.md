## ADDED Requirements

### Requirement: Readable article view
The app SHALL display an article with comfortable line length, typography and spacing, and keep images, tables and infoboxes within the screen width without horizontal page scroll.

#### Scenario: Article on phone
- **WHEN** an article with a wide table is opened on a phone
- **THEN** the table scrolls inside its own container and the page does not scroll sideways

### Requirement: In-app navigation
Links between articles SHALL open inside the app with working back and forward, and every article SHALL have a stable URL that can be bookmarked or shared on the Tailscale network.

#### Scenario: Follow a link
- **WHEN** the reader taps a link to another article
- **THEN** that article opens in the reading view and Back returns to the previous one at the same scroll position

#### Scenario: External link
- **WHEN** the reader taps a link to a site outside the book
- **THEN** it opens in a new tab and the app does not leave the reading view

### Requirement: Table of contents
The app SHALL offer a table of contents built from article headings, as a side panel on wide screens and a sheet on small screens.

#### Scenario: Jump to section
- **WHEN** the reader picks a heading in the table of contents
- **THEN** the article scrolls to that section

### Requirement: Random article
The app SHALL offer a random article action for the selected scope.

#### Scenario: Random
- **WHEN** the reader taps Random
- **THEN** a random article from the selected book opens

### Requirement: Missing article
The app SHALL show a not-found state with search suggestions when an article path does not exist.

#### Scenario: Unknown path
- **WHEN** the reader opens an article path that does not exist
- **THEN** a not-found page with a search box is shown
