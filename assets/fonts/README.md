# Pallay fonts

Pallay uses Source Sans 3 Regular and Semibold and Source Code Pro Regular. [Pinned sources and file digests](sources.json) identify the TTF inputs and WOFF2 subsets. The embedded families use the names Pallay Sans and Pallay Mono. See the [Source Sans notice](source-sans-LICENSE.txt) and [Source Code Pro notice](source-code-pro-LICENSE.txt). Include both notices when sharing the fonts or an export with the fonts embedded.

The [existing extraction tool](../../tools/diagram-fonts.py) writes into this directory and the two generated Incan modules in `src`. The runtime uses the checked-in assets. [Measurement and wrapping](../../src/typography.incn) require no network access or font tooling.
