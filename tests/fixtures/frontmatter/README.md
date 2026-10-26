# Corpus header fixtures

These 21 headers retain the exact observed metadata from the Incan documentation corpus. Each file replaces only the document body with `# Fixture`. `cases.json` records its original path, the SHA256 of the header between delimiters, and explicit expected typed values.

The native tests call the public `parse_markdown` API with `incan-book`; they do not run a second YAML implementation. Fixture metadata covers nested fractional/integer search boosts, block lists, page sidebar flags, design records, and whitepaper strings/lists/booleans. Separate tests cover generic defaults, CRLF, quoted commas/apostrophes, zero/large finite boosts, profile isolation, malformed and duplicate keys, and page membership under sidebar hiding.

These are metadata fixtures. The full reader corpus still requires native parsing, strict link/diagram validation and real publication acceptance.
