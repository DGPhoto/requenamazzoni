# requenamazzoni

**Per actualitzar el blog o l'equip: [obre les instruccions](contingut/README.md).**

## Per a desenvolupadors

- Les pàgines són els `.html` de l'arrel. `scripts/build.js` hi insereix l'equip i el blog (marques `<!-- EQUIP -->`, `<!-- COLLABORADORS -->`, `<!-- BLOG -->`) a partir de `contingut/` i ho deixa tot a `dist/`.
- Prova local: `npm install`, `npm run build` i obre `dist/index.html`.
- Vercel fa el mateix a cada push a `main`. El repositori ha de continuar sent públic perquè es publiquin els canvis d'altres comptes de GitHub.
- `api/form.js` rep els formularis d'alta (variables `RESEND_API_KEY`, `FORM_FROM`, `FORM_TO`).
