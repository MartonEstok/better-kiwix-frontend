## ADDED Requirements

### Requirement: Search across libraries
The app SHALL search all books together by default, label each result with its book, and let the reader narrow a query to one book.

#### Scenario: Narrow a query
- **WHEN** the reader taps a book chip on a results page
- **THEN** the same query is shown for that book only and the URL records the choice

### Requirement: Define a selected word
When a dictionary book (for example Wiktionary) is available, selecting a single word in an article SHALL offer a Define action that shows its definitions grouped by language and part of speech, from every dictionary book that has an entry.

#### Scenario: Tap to define
- **WHEN** the reader selects the word "garden" and taps Define
- **THEN** a sheet shows the definitions from each dictionary with a link to the full entry

#### Scenario: No dictionary installed
- **WHEN** no dictionary book is in the library
- **THEN** no Define action is offered

### Requirement: Definition on single-word searches
A results page for a single word SHALL show its dictionary definitions above the other results.

#### Scenario: Word without entry
- **WHEN** no dictionary has an entry for the word
- **THEN** the page says so and still lists the other results
