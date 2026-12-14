# docs-site Specification

## Purpose

Defines the public documentation site for agentermynal: what it documents, the live demo it hosts, and when it is published.

## Requirements

### Requirement: Documentation content
The docs site SHALL document installation (npm and direct download), usage with data attributes and with line data, every line type, the settings, and theming with CSS. It SHALL credit termynal.js by Ines Montani.

#### Scenario: Reader looks up a line type
- **WHEN** a reader opens the docs site
- **THEN** they find each supported line type described with an example

#### Scenario: Credit on the site
- **WHEN** a reader opens the docs site's home or about page
- **THEN** it says agentermynal was originally based on termynal.js by Ines Montani, with a link

### Requirement: Live demo
The docs site SHALL include a working demo that animates sessions using the `agentermynal.js` and `agentermynal.css` from the same commit the site was built from. The demo SHALL use synthetic session data only.

#### Scenario: Demo animates in the browser
- **WHEN** a reader opens the demo page in a supported browser
- **THEN** the example sessions animate without console errors

#### Scenario: Demo matches the source
- **WHEN** the site is built from a commit
- **THEN** the demo loads that commit's `agentermynal.js` and `agentermynal.css`, not a separately maintained copy

### Requirement: Publication
The docs site SHALL be published to GitHub Pages on every push to `main`. A failed build SHALL leave the previously published site in place.

#### Scenario: Push to main
- **WHEN** a commit lands on `main`
- **THEN** the published site reflects that commit

#### Scenario: Broken docs build
- **WHEN** the docs build fails
- **THEN** the site stays on the last successful version and the workflow run is marked failed
