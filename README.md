# cv-tool

A small browser based editor for a one page CV (Lebenslauf). Edit on the left, see the A4 page on the right, print it to PDF.

![cv-tool](docs/screenshot.png)

## Features

- Live A4 preview with a hint when the content no longer fits on one page
- Sections for experience, projects, education, skills and languages, freely sortable into a main and a side column
- Skill levels shown as colored tags, plus a check that lists skills not mentioned anywhere in the main text
- Optional progress bar, for example for an apprenticeship or a degree
- Photo upload, JSON import and export, print to PDF
- No build step, no dependencies besides Node for the optional local server

## Usage

Open `index.html` directly in a browser. Changes are kept in the browser's local storage.

To save to a file instead, start the local server:

```
node server.js
```

or double click `start.cmd` on Windows, then open http://127.0.0.1:4321. Every change is saved to `lebenslauf.json` in the project folder, with the previous state kept in `lebenslauf.backup.json`. Both files are ignored by git.

The interface is in German.
