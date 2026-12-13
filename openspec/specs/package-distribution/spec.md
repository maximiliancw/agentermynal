# package-distribution Specification

## Purpose

Defines how agentermynal reaches users as an installable npm package: what the package contains, how versions and releases are produced, and the attribution it carries.

## Requirements

### Requirement: Package contents
The published `agentermynal` npm package SHALL contain only `agentermynal.js`, `agentermynal.css`, `LICENSE`, `README.md`, `CHANGELOG.md` and `package.json`. It SHALL declare no runtime dependencies and need no build step.

#### Scenario: Packed tarball lists only shipped files
- **WHEN** the package is packed for publishing
- **THEN** the tarball holds exactly the listed files, and no tests, examples, docs, OpenSpec files or agent configuration

#### Scenario: No runtime dependencies
- **WHEN** a consumer installs `agentermynal`
- **THEN** npm installs no further packages

### Requirement: Versions follow Conventional Commits
Each release's version and `CHANGELOG.md` entry SHALL be derived from the Conventional Commits merged to `main` since the previous release. A fix SHALL bump the patch version and a feature the minor version. Before 1.0.0, a breaking change SHALL bump the minor version rather than the major.

#### Scenario: Fix commit
- **GIVEN** the current version is 0.1.0
- **WHEN** a `fix:` commit is released
- **THEN** the new version is 0.1.1 and the changelog lists the fix

#### Scenario: Feature commit
- **GIVEN** the current version is 0.1.0
- **WHEN** a `feat:` commit is released
- **THEN** the new version is 0.2.0 and the changelog lists the feature

#### Scenario: Breaking change before 1.0
- **GIVEN** the current version is 0.1.0
- **WHEN** a commit marked `!` or with a `BREAKING CHANGE` footer is released
- **THEN** the new version is 0.2.0

### Requirement: Releases are explicit
A release SHALL happen only when a maintainer merges a pending release pull request. Merging it SHALL create a `vX.Y.Z` git tag and a GitHub release whose notes match the changelog entry.

#### Scenario: Release PR merged
- **WHEN** a maintainer merges the release pull request
- **THEN** tag `vX.Y.Z` and a GitHub release for that version exist

#### Scenario: Ordinary merge to main
- **WHEN** a non-release pull request is merged to `main`
- **THEN** no tag, GitHub release or npm version is created

### Requirement: Publishing is tied to releases
Each GitHub release SHALL publish the same version to npm with a provenance attestation that links it to the source commit and workflow. Publishing SHALL NOT depend on a long-lived npm token stored in the repository.

#### Scenario: Release published to npm
- **WHEN** release `vX.Y.Z` is created
- **THEN** `npm view agentermynal@X.Y.Z` resolves and the version carries a provenance attestation

### Requirement: Upstream attribution is preserved
`LICENSE` SHALL keep the original copyright notice of Ines Montani alongside the current maintainer's. The README SHALL state that agentermynal was originally based on termynal.js by Ines Montani and link to it.

#### Scenario: Attribution in the package
- **WHEN** a consumer reads `LICENSE` and `README.md` in the installed package
- **THEN** both name Ines Montani and termynal.js as the origin
