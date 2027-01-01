# Pallay browser publication on Incan dev.13

This source distribution exposes the ordinary Incan browser authoring, validation, reduction, and publication API as `pallay` `0.1.0-dev.13`. The assembly uses Pallay's existing implementation of the web target and generated browser runtime. It is the Pallay dependency for Studio 0.0.1.

From the Pallay checkout, with the verified Incan `0.6.0-dev.13` `oven` on `PATH`:

```sh
tools/prepare-dev13-browser /path/to/new/pallay-dev13
cd /path/to/new/pallay-dev13
oven check src/lib.incn
```

Consumers add the generated Loaf as a path dependency. Use the full Pallay package for Markdown and documentation, catalogs, reference generation, and document targets.
