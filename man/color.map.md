# color.map(5) — portage output colour overrides

## NAME

`color.map` overrides the colours `emerge` and `mrg` print.

## SYNOPSIS

```
/etc/portage/color.map
```

One `KEY = VALUE` per line; `#` starts a comment. `KEY` must be a
known style or colour name; `VALUE` is a raw ANSI code or a
space-separated list of colour names. A malformed line is skipped
with a warning, never fatal.

## DESCRIPTION

`color.map` lives in the configuration root (`/etc/portage/` by
default, or `--config-root`). It overrides the default palette for
merge-list badges (`BAD`, `GOOD`, `WARN`), package states
(`PKG_MERGE`, `PKG_NOMERGE`, `PKG_BLOCKER` and their `_SYSTEM` /
`_WORLD` variants) and prompts (`PROMPT_CHOICE_DEFAULT`,
`PROMPT_CHOICE_OTHER`). Overriding the `codes` colour names
themselves (`red`, `bold`, `teal` and the rest) redefines them
everywhere.

## EXAMPLES

```
# /etc/portage/color.map
BAD = red
PKG_MERGE = green bold
PROMPT_CHOICE_DEFAULT = teal
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| file location and syntax | supported | same `KEY = VALUE` format under the config root, as in Portage (unverified) |
| known keys and colours | supported | same style and colour names, validated the same way (unverified) |

## SEE ALSO

emerge(1), mrg(1), make.conf(5).
