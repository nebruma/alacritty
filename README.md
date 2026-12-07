<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

# Nebruma for Alacritty

An [Alacritty](https://alacritty.org) colour scheme in TOML format, generated from [`@nebruma/palette`](https://github.com/nebruma/palette). Covers primary colours, normal and vi-mode cursors, search matches, hints, footer bar, selection and all 16 ANSI colours (plus dim variants).

## Flavours

| Flavour | Appearance | File |
| --- | --- | --- |
| **Nebruma Dark** | Dark | [`themes/nebruma-dark.toml`](themes/nebruma-dark.toml) |
| **Nebruma Light** | Light | [`themes/nebruma-light.toml`](themes/nebruma-light.toml) |

## Install

Copy the flavour file (or both) into your Alacritty themes directory:

```sh
mkdir -p ~/.config/alacritty/themes
cp themes/nebruma-dark.toml ~/.config/alacritty/themes/
cp themes/nebruma-light.toml ~/.config/alacritty/themes/
```

Import it in `~/.config/alacritty/alacritty.toml`:

```toml
[general]
import = ["~/.config/alacritty/themes/nebruma-dark.toml"]
# or
# import = ["~/.config/alacritty/themes/nebruma-light.toml"]
```

## Develop

```sh
npm install
npm run build   # regenerate themes/*.toml
npm test        # verify generated themes
```

## Licence

MIT
