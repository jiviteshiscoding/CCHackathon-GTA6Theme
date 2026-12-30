# Code Heist: event showcase website

A GTA-inspired landing page for a Coding Club RSCOE event. Plain HTML, CSS and JavaScript, with nothing to install.

## Run it
Open `index.html` in a browser, or use the Live Server extension in VS Code.

The intro video and background song are not in this repository. Add your own as `assets/intro.mp4` and `assets/music.mp3`; without them the site opens straight away and hides those buttons.

## Files
| File | What it does |
| --- | --- |
| `js/event.js` | All event details: name, date, rounds, prizes, schedule, FAQs. Edit this first. |
| `js/intro.js` | Plays the intro video, then reveals the site through a star |
| `js/shared.js` | Helpers and event details used by both pages |
| `js/main.js` | Landing page: announcements, rounds and mini map, countdown |
| `js/rail.js` | Side rail and its liquid highlight |
| `js/scene.js` | Hero scene: waves, lights, birds and cars. Lowers its own quality on slow computers |
| `js/effects.js` | Entrance and scroll animations |
| `js/music.js` | Background music and the mute button |
| `js/vendor/motion.js` | Motion animation library, used by the files above |
| `register.html`, `js/register.js` | Registration page: form checks and live crew pass |
| `css/style.css` | All styling, in numbered sections |
| `assets/intro.mp4` | Intro video. Replace it with another file of the same name to change the intro. |
| `assets/music.mp3` | Background music. If the file is missing, the music button is hidden. |

## Credits
City, map and palm artwork made for this project. Fonts: Anybody and Instrument Sans (SIL Open Font License). Animation library: [Motion](https://motion.dev) (MIT License).
Practice project. Not affiliated with Rockstar Games or Take-Two Interactive. The intro clip and the background song belong to their owners.
