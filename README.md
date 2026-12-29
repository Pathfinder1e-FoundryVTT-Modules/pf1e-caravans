# Pathfinder 1e - Caravans

[![Latest version](https://img.shields.io/github/v/release/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans?label=Version)](https://github.com/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans/releases/latest)
[![Supported Foundry versions](https://img.shields.io/endpoint?url=https://foundryshields.com/version?url=https://github.com/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans/releases/latest/download/module.json)](https://foundryvtt.com/packages/pf1e-caravans)
[![Forge installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fpf1e-caravans&colorB=4aa94a)](https://forge-vtt.com/bazaar#package=pf1e-caravans)
[![Foundry Hub endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Fpf1e-caravans%2Fshield%2Fendorsements)](https://www.foundryvtt-hub.com/package/pf1e-caravans/)
[![Downloads](https://img.shields.io/github/downloads/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans/module.zip?label=Downloads&displayAssetName=false)](https://github.com/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans/releases)
[![License](https://img.shields.io/github/license/Pathfinder1e-FoundryVTT-Modules/pf1e-caravans?label=License)](LICENSE)

An implementation of a caravan sheet following the rules found in the [Pathfinder Adventure Path: Jade Regent Player's Guide](https://paizo.com/products/btpy8mh3?Pathfinder-Adventure-Path-Jade-Regent-Players-Guide), including compendiums for all feats, wagons, traveler roles and equipment.

## Installation

On Foundry's setup screen, open the Add-on Modules tab, click Install Module and search for "Pathfinder 1e -
Caravans". You need:

- Foundry VTT 14.370 or newer
- Pathfinder 1e 12.0 or newer

Version 1.0.0 is the last one for Foundry VTT 11.

## Getting started

1. Create an actor of the type Caravan.
2. Open the Caravan Content compendium and drag wagons, travelers, feats and equipment onto the caravan's sheet.
3. Enter the caravan's primary statistics. The sheet calculates the derived ones from them and from everything the
   caravan contains.

A traveler can be linked to an actor, such as a player character. Linked actors rest together with the caravan.

## Features

- Travelers have a role, and some roles a task. Wages and the limits for certain roles are included.
- The sheet shows how many travelers, wagons, feats and cargo units the caravan has room for, and what the limits
  consist of.
- Attack, security and resolve can be rolled from the sheet.
- Resting consumes provisions. Without enough of them the caravan takes damage and can become fatigued. The result is posted
  to the chat.
- Treasure takes up cargo space by weight and can be converted to gold.
- Caravan items use the system's changes and context notes, so you can add your own wagons, roles and feats.

## Languages

This module currently supports the following languages:
- English
- German (Deutsch)

Should you wish to contribute further languages, please feel free to open a pull request or contact me directly.

## Credits

- The following images are included in this project:
    - [Cartwheel](https://game-icons.net/1x1/lorc/cartwheel.html), [Nailed Foot](https://game-icons.net/1x1/lorc/nailed-foot.html) by [Lorc](https://lorcblog.blogspot.com/) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
    - [Wooden Crate](https://game-icons.net/1x1/delapouite/wooden-crate.html), [Push](https://game-icons.net/1x1/delapouite/push.html) by [Delapouite](https://delapouite.com/) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
    - [Fist](https://game-icons.net/1x1/skoll/fist.html) by Skoll under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

## Development

Run `npm install` once. `npm run build` creates the release package in `dist`, with the scripts bundled and minified.

To release a version, publish a GitHub release with a tag such as `v1.2.3`. A workflow then builds the package with that
version number, attaches `module.json` and `module.zip` to the release and adds the version to foundryvtt.com.
Pre-releases aren't added there. Running the workflow by hand checks all of this for the version in `module.json` without
publishing anything.

The workflow needs the "Package Release Token" from the package's edit page on foundryvtt.com, stored as the repository
secret `FOUNDRY_RELEASE_TOKEN`.
