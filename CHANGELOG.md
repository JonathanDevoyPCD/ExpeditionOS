# Changelog

All notable changes to ExpeditionOS are documented here.

## Unreleased

### Changed

- Request NGI aerial tiles at native zooms up to 20 for clearer close-up imagery. Image dates still depend on local NGI coverage.

## [0.2.0] - 2026-12-15

### Added

- Use South African NGI 1:50 000 topographic sheets across their available zoom range, with aerial imagery blended using the map slider.
- Trace route sections manually and combine them with automatically routed sections in one adventure.
- Save and reopen adventures with their routing modes and traced segment geometry intact.

### For contributors

- Route-build requests reject malformed anchors and segments before calling providers.
