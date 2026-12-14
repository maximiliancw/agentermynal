# Changelog

## [0.4.0](https://github.com/maximiliancw/agentermynal/compare/v0.3.0...v0.4.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* line attributes are now data-aterm and data-aterm-* instead of data-aty*, the session marker is data-aterm-session, the script attribute is data-aterm-sessions, CSS classes are aterm-* and CSS variables are --aterm-*. The prefix option is removed; agentermynal.css only ever styled one prefix.

### Features

* use data-aterm attributes and drop the prefix option ([2d431ae](https://github.com/maximiliancw/agentermynal/commit/2d431aee5d05a812ed906f5424ba900bec39e716))


### Bug Fixes

* name the selector when it matches no element ([1a21937](https://github.com/maximiliancw/agentermynal/commit/1a21937fdc27462127aacaa46cfbeb44415ae034))
* render the session at once when the user prefers reduced motion ([3f8ab30](https://github.com/maximiliancw/agentermynal/commit/3f8ab30df95c97c41bdbe9579cd27150aaf3805b))

## [0.3.0](https://github.com/maximiliancw/agentermynal/compare/v0.2.0...v0.3.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* the package, class and files are now agentermynal / Agentermynal / agentermynal.js and agentermynal.css. Line attributes use data-aty and data-aty-* instead of data-ty*. The session marker data-atermynal is now data-aty-session, the script attribute data-atermynal-container is now data-aty-sessions, CSS variables are --aty-* instead of --atermynal-*, and the default selector is #session.

### Features

* rename to agentermynal and use data-aty attributes ([240d173](https://github.com/maximiliancw/agentermynal/commit/240d173d9e00bf36328ea958313c2215ae6fbdc2))


### Bug Fixes

* tag releases as vX.Y.Z without the package name ([bbdd521](https://github.com/maximiliancw/agentermynal/commit/bbdd5212cf3950a171569c17de321d47f356144c))

## [0.2.0](https://github.com/maximiliancw/atermynal/compare/atermynal-v0.1.0...atermynal-v0.2.0) (2026-12-13)


### ⚠ BREAKING CHANGES

* class Termynal is now Atermynal, data-termynal and data-termynal-container are now data-atermynal and data-atermynal-container, lineData values containing HTML render as literal text, and termynal.min.js, example2.html and example3.html are removed.

### Features

* publish to npm with CI, releases and a docs site ([302c517](https://github.com/maximiliancw/atermynal/commit/302c517186aed7138f79bce72796d35ceeae3d6f))
* publish to npm with CI, releases and a docs site ([921123e](https://github.com/maximiliancw/atermynal/commit/921123e3bc2b36a2590c4b940a211321e3401071))
* render agent TUI sessions ([62edc9a](https://github.com/maximiliancw/atermynal/commit/62edc9a03b6989614f272969f6ca03c3a01292ac))

## Changelog
