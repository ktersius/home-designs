# Home designs

[Browse the site](https://ktersius.github.io/home-designs/) · [Open the interactive patio](https://ktersius.github.io/home-designs/patio/)

## Projects

- [Patio pavers](projects/patio-pavers/) · Interactive model, Blender source, garden concepts and site levels

## Adding a project

Create a folder under `projects/` with a short, lowercase, hyphenated name. Link it here and give it a README that identifies the current design, explains how to open it and records outstanding decisions.

Use folders as needed for models, drawings, renders, site photos and notes. Keep older references separate when they help explain a decision. Use Git history for routine revisions. Put material used across multiple projects under `shared/` and link to it from each relevant project.

## GitHub Pages

Pushes to main and manual runs on main publish the landing page, the current patio model at `/patio/` and every frozen version at `/patio/vNN/`. The workflow fails if a project's generated `index.html` is out of date or its tests fail; pull requests run the same checks without deploying. `node site/build.mjs` assembles the site locally in `_site/`. Review models for embedded survey information before merging, because every version is public.
