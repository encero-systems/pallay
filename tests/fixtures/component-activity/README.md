# Component observation contract fixtures

`summaries.json` and `encoding.json` are authored expectations, not output from the
implementation under test. Native and browser tests consume the same values.

`runtime-v1.js` is the exact component mechanism from Pallay commit
e08109c73307de30965063ddc5ee411b4838ec47. It preserves the previous, natively tested pre-serializer
runtime for the compatible-upgrade regression: existing document observers must
still be removable after the serializer capability is installed.
