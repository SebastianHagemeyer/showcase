# Project Showcase

Small interactive projects. Plain HTML, CSS and JS, with no build step.

## Projects

- **Holy 1010 Digit Families** (`holy1010/`): two families of binary numbers
  (0101... and 1010...), the decimal digits each one favours, and why 4 2 1,
  3 6 9 and 8 behave so differently.
- **The 101010 Signal** (`signal/`): 42, 21 and 67 drawn as square waves. Why
  101010 is the busiest signal a wire can carry, where 3 and 6 hide in it, and
  why 67 is lopsided.

`tools/count_families.js` is the Node script that counted the Holy 1010 digit
totals for 20,000, 50,000 and 100,000 numbers. Those sizes are too slow to count
in a browser, so the results are stored in `holy1010/script.js`.

## Run it

Open `index.html` in a browser. That's all.

## Add a project

1. Make a folder with its own `index.html`, `style.css` and `script.js`.
2. Copy the `<a class="card">` block in the top-level `index.html` and point it
   at the new folder.

Keep links relative (`holy1010/`, `../`), so the site works from a subfolder
on GitHub Pages as well as from the file system.
