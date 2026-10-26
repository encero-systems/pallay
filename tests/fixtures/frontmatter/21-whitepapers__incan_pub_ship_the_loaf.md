---
title: "Ship the loaf, not the recipe: why Incan and Rust need incan.pub"
status: "Draft positioning paper"
snapshot_date: "2026-09-09"
authors:
  - "Danny Meijer"
audience:
  - "Rust developers evaluating Incan, including those who think crates.io already solved this"
  - "Registry, packaging, and supply-chain practitioners"
  - "Incan contributors and prospective collaborators"
scope: "Product positioning for incan.pub as a compiled, attested distribution tier for Oven-built projects, and the measured cost of Rust's source-only model that motivates it."
normative: false
related_rfc:
  - "RFC 034 (superseded by RFC 125)"
  - "RFC 079"
  - "RFC 117"
  - "RFC 118"
  - "RFC 119"
  - "RFC 123"
  - "RFC 124"
  - "RFC 125"
research_context:
  - "Cargo's sparse index, lockfile, and feature-unification model"
  - "uv's registry client, content-addressed cache, and universal lockfile"
  - "npm's content-addressed cache, lockfile history, scopes, and Sigstore provenance"
  - "Maven Central, PyPI wheels, Nix binary caches, and Homebrew bottles as compiled-distribution precedents"
  - "Cold-build measurements of tokio, axum, DataFusion, and the Incan compiler on two hosts"
  - "Cargo issues #1139, #1997, #4436, #5931 and the 2026 Cargo cross-workspace cache project goal"
  - "Rust internals threads on precompiled dependencies (2021) and precompiled artifact support (2025)"
  - "The serde_derive precompiled-binary episode (July to August 2023) and the watt project"
  - "Conan's package_id binary model, crate2nix, sccache, cargo-binstall, and the warg registry"
  - "crABI, the rlib-stabilisation pre-RFC, and the rustc reproducible-builds tracking issue"
related_whitepapers:
  - "A Cargo-free toolchain for Incan and Rust"
  - "Incan ecosystem north star"
review_after: "When a compiled-artifact tier ships in any Rust-ecosystem registry, or when Cargo's cross-workspace cache gains a remote tier"
---
# Fixture
