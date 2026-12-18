# Spec Delta

## ADDED Requirements

### Requirement: Demo shows its source
Each demo session SHALL offer two tabs: **Read**, the animated rendering, selected when the page loads, and **Raw**, the agentermynal definition that produced the session, shown as text exactly as written in the page. Selecting a tab SHALL show its panel and hide the other, and the selected tab SHALL be exposed to assistive technology. The Raw text SHALL come from the page itself, not from a separately maintained copy.

#### Scenario: Read is selected on load
- **WHEN** a reader opens an example page
- **THEN** each session's Read tab is selected, its rendering is visible and its Raw panel is hidden

#### Scenario: Raw shows the markup definition
- **WHEN** a reader selects Raw on the HTML example's main session
- **THEN** the panel shows that session element's `data-aterm-*` markup and the `<script>` tag with `data-aterm-sessions`, as text, and the rendering is hidden

#### Scenario: Raw shows the line data definition
- **WHEN** a reader selects Raw on the line data example
- **THEN** the panel shows the script that calls `new Agentermynal` with its `lineData`, as text

#### Scenario: Switching back
- **WHEN** a reader selects Read after Raw
- **THEN** the rendering is visible again and the Raw panel is hidden

#### Scenario: Raw is text, not markup
- **WHEN** the Raw panel shows a definition
- **THEN** it contains no rendered elements from that definition, only text
