<div align="center">
  <img src="assets/atpl.svg" alt="Ab Toh Parh Le mark" width="56">

  <h1>ab toh parh le.</h1>

  <p>Finals aa gaye hain. Timetable hi acha bana lete hain.</p>

  <p>A little side project that makes exam schedules look a lot less depressing.</p>

  <p><strong><a href="https://ab-toh-parh-le.com/">Visit the website ↗</a></strong> &nbsp; · &nbsp; <a href="https://ab-toh-parh-le.com/studio/">Creative Studio</a></p>

  <sub>FAST-NUCES Islamabad · Fall 2026 · Free to use</sub>
</div>

<br>

## A few favourites

<table>
  <tr>
    <td width="50%"><a href="docs/showcase/editorial-brutalism.svg"><img src="docs/showcase/editorial-brutalism.svg" alt="Editorial Brutalism: ivory and vermilion exam calendar" width="100%"></a><br><strong>Editorial Brutalism</strong></td>
    <td width="50%"><a href="docs/showcase/playbill.svg"><img src="docs/showcase/playbill.svg" alt="Playbill: yellow and black theatrical exam schedule" width="100%"></a><br><strong>Playbill</strong></td>
  </tr>
  <tr>
    <td><a href="docs/showcase/negative-days.svg"><img src="docs/showcase/negative-days.svg" alt="Negative Days: halftone landscape in the free days of a calendar" width="100%"></a><br><strong>Negative Days</strong></td>
    <td><a href="docs/showcase/axon.svg"><img src="docs/showcase/axon.svg" alt="Axon: colourful three-dimensional exam date numerals" width="100%"></a><br><strong>Axon</strong></td>
  </tr>
</table>

<sub>Actual renderer-generated wallpapers using the BCS-3J example schedule. Your own wallpaper will reflect your selected subjects.</sub>

## What is this?

I wanted a nice exam timetable wallpaper. Then I got a little carried away.

Ab Toh Parh Le turns your exam schedule into a wallpaper for your desktop, tablet or phone. Pick one of the existing designs or bring your own background into Creative Studio and make something completely different.

- Select your program, batch and section, then confirm your subjects.
- Choose a design and customize the names, layout and resolution where supported.
- Make your own wallpaper in Creative Studio.
- Export a PNG or SVG, or use the print-friendly timetable.

No account needed. No AI inference at runtime. Just a browser and some graphics.

**[Make your own wallpaper →](https://ab-toh-parh-le.com/)**

## Behind the designs

The wallpapers are not fixed timetable screenshots. Each theme uses the same schedule data with its own layout, typography and artwork, rendered as SVG. The browser exports that composition as a PNG at the selected resolution.

The project is built with HTML, CSS and JavaScript modules, with a separate schedule domain, adaptive rendering engine and theme catalogue.

| Directory | What lives there |
| --- | --- |
| `src/data/` | Exam schedule data |
| `src/domain/` | Subject selection, dates and conflict logic |
| `src/engine/` | Layout, themes and export |
| `src/studio/` | Gallery, editor and Creative Studio |
| `tests/` | Rendering and schedule regression tests |

## Run locally

```sh
git clone https://github.com/ahmad-obj/Timetable-download.git
cd Timetable-download
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/). No build step or API key is required. Run the unit tests with `npm test` (Node.js 20+).

For more detail: [Architecture](docs/ARCHITECTURE.md) · [Design studies](docs/REFERENCE-DESIGN-STUDIES.md) · [Artwork credits](docs/ARTWORK-CREDITS.md).

## A small note

This is an independent student project, not an official FAST-NUCES service. The included schedule is based on the Islamabad Fall 2026 final timetable issued on 8 December 2026; always confirm your actual registered courses and exam timings against the official schedule.

Some themes use third-party illustrations. Their characters and artwork belong to their respective rights holders. See the [artwork credits and reuse limitations](docs/ARTWORK-CREDITS.md).

---

<div align="center">
  <strong>Khair, ab toh parh le.</strong>
</div>
