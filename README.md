# DM Collections for Unbound

This repository folder contains the first Unbound-native port of the earlier Kettu/Vencord-inspired DM Collections project.

## Build

From `unbound/dm-collections`:

```sh
bun install
bunx @unbound-app/cli build
```

The build should create `dist/manifest.json` and `dist/index.js`.

## Install from URL

After the GitHub Pages workflow succeeds, install this manifest in Unbound:

`https://vanillashakeowo.github.io/kettu-pin-dm/unbound/dm-collections/manifest.json`

In Unbound: Plugins → `+` → Install from URL → paste the manifest URL.

The manifest URL is not live until the built files have been deployed to GitHub Pages.
