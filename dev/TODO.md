![duplistatus](../documentation/static/img/duplistatus_banner.png)

# TODO List

**Table of Contents**

- [Fix](#fix)
- [Changes needed](#changes-needed)
- [New Features (planned or under analysis)](#new-features-planned-or-under-analysis)
- [Nice to have](#nice-to-have)

## Fix

none

## Changes needed

- Remove `packages/domutils-compat` after Cheerio, html-to-text, SVGO, css-select, htmlparser2, and Docusaurus no longer need the restored `domutils` helpers. `source ./scripts/upgrade-dependencies.sh` runs `pnpm check:domutils-compat`; you can also run that command yourself.

## New Features (planned or under analysis)

none

## Nice to have

none



