# Vici, copied into this tool

These files come unchanged from Vici, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>), from its main branch at commit **`bc5a0e6`**
(`bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235`, 7 December 2026), Vici 2.0.0 before its release was tagged.
`dist/` and `assets/` are Vici's two folders whole, as its prototype brief copies them; `LICENSE` is Vici's
licence. The tool loads these files from here rather than from a CDN, so every page is served from this
site alone.

| File here | What it is |
|---|---|
| `dist/*` | Vici's stylesheet (`vici.css`, `vici.min.css`, `vici-tokens.css`), its scripts (`vici.js`, `vici-theme.js`), its icon sprite and its token values (`tokens.json`, which the colour checks read) |
| `assets/fonts/*` | Source Serif 4, Source Sans 3 and Source Code Pro, as the stylesheet expects them, with the SIL Open Font License of each family |
| `assets/brand/**` | Victor's portrait, which the byline shows, and Vici's brand icons |
| `assets/marks/*` | LinkedIn's [in] logo and GitHub's mark, as their owners publish them, with where they come from |
| `assets/logo/**` | Vici's logo files |
| `assets/docs/*` | Files of Vici's documentation site, copied with the folder and not loaded by the tool |
| `LICENSE` | Vici's licence |

Keep the folder structure: the stylesheet finds the fonts at `../assets/fonts/`. Never edit these
files; a fix belongs in Vici and comes here with its next commit.

**Licence.** `LICENSE` covers all of it: Vici's code is MIT-licensed; Source Serif 4, Source Sans 3 and
Source Code Pro are under the SIL Open Font License; Victor Pflüger's name, portrait and logo are reserved
for his own use; LinkedIn's and GitHub's marks belong to their owners.

**Updating.** Copy `dist/` and `assets/` whole from a newer Vici (`rm -rf vici/dist vici/assets && cp -R
../ViciDesign/dist ../ViciDesign/assets vici/`) and its `LICENSE`, and change the commit above and the
one the tests workflow checks out. `tests/vici-files.mjs` then compares every file with that commit, both
ways. Run the tests and look at the tool in light and dark: a new commit may rename a class or change a
token.
