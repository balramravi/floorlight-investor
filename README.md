# Floorlight

A casino you can explore in the browser. Open the building to see two floors, where slots, tables, tickets and guests share one live 3D map, so a floor manager can see what needs attention, send someone, and follow the job until it is done.

**Private project for the investor pitch.** This is the one source: change it here, not in separate copies.

![The Juniper casino and hotel at night, seen from the street](images/floor-night.jpg)

![The building opened up to show both floors](images/floor-day.jpg)

This is an independent design concept. The casino, guests, staff, games and figures are all invented, and nothing connects to a real system.

## Run it yourself

Download the project, then open `index.html` for the landing page, or `demo.html` for the live floor. Add `?tour` to `demo.html` for a guided tour. There is nothing to install, but you need to be online because Three.js and the fonts load from the web.

If a page does not load when you double-click it, open a terminal in this folder, run `python3 -m http.server 8000`, and go to http://localhost:8000.

## Working on it together

1. Get the latest version before you start
2. Work on your own branch, one topic at a time, with a name such as `alerts-on-imported-floor`
3. Open a pull request and let the other person look before it goes into `main`
4. `main` should always run, because it is what gets shown to investors
5. Keep open tasks in the Issues tab and decisions in the list below, so nothing lives only in a chat

Do not put real casino data, customer floor plans, passwords or anything from an employer in this project.

## Where things stand

| Part | Status |
|---|---|
| Two-floor demo with alerts, staff and elevator | Works, with simulated data |
| Floor plan import from SVG | Works, tested on three drawing styles |
| Floor plan import from PNG and JPG | Works, tested on three drawings |
| Alerts, staff and jobs on an imported floor | Works, with simulated data |
| Reading machine numbers from pictures | Not started |
| Investor landing page | Works |
| Pitch deck | Not started |

## Decisions and open questions

- All casino data shown is simulated, and the pitch must say so
- Open: who owns the idea, given that team members work in the industry. Needs a lawyer
- Open: is the name Floorlight free to use?

## Try this

- Send Megan to the hand-paid jackpot at S-058, then follow each next job until the floor is clear
- Start outside, then click the building to open it up
- See both floors in the building view, then send Megan by elevator to the jackpot on floor 2
- Click any machine, table or kiosk to see it on its own in 3D
- Follow one ticket from print to payment under Tickets and cash
- See one guest's evening under Guests
- Switch to night lighting

## What is inside

| File | What it does |
|---|---|
| `js/data.js` | The simulated casino |
| `js/models.js` | Machines, tables and materials, drawn in code |
| `js/people.js` | Draws and animates the crowd |
| `js/people-data.js` | The 23 people and their movements |
| `js/outside.js` | The building from the street |
| `js/scene.js` | Building, lighting, camera and routes |
| `js/ui.js` | Panels, search, alerts and tour |

## Credits

- [Three.js](https://threejs.org), MIT licence
- People and animations from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), MIT licence. The notice is in `js/people-data-notice.txt` and covers only those files
- Fonts: Bodoni Moda and Instrument Sans, from Google Fonts

## Floor plan import

For the pitch: upload a plan, publish it, click any machine and press **Start a jackpot here**, then send Megan.

Open `import.html`. Four steps: upload a plan, match what is on it, review what was found, then explore the 3D floor.

- **SVG:** shapes, numbers and scale are read from the file
- **PNG, JPG and WebP:** the customer boxes one machine and the rest are found in the browser. Walls are traced by clicking, areas are boxed and named, and the size is set from one known distance

| File | What it does |
|---|---|
| `js/plan.js` | Reads any SVG plan, suggests matches, works out the scale, runs the checks, compares versions |
| `js/picture.js` | Finds lookalikes in pictures, on several cores |
| `js/floor3d.js` | Draws any floor file in 3D |
| `js/live.js` | Guests, staff, alerts and jobs on any imported floor |
| `js/import.js` | The four screens |
| `js/sample-plan.js` | The sample plan, as used by the import page |
| `samples/juniper-floor-1.svg` | The same plan as a file, to try the upload with |

What it does not do yet:

- PDF, DWG and DXF files are refused with an explanation
- Pictures are not read for machine numbers. Numbers are assigned and can be changed one by one
- Picture search has been tested on three drawings only. Photos taken at an angle are not straightened
- Everything that happens on an imported floor is simulated. No casino system is connected
- Imported floors have one level. The elevator, ticket tracking and guest journeys are only in `demo.html`
- Each browser remembers one floor. There are no customer accounts and no server

The sample plan is an original drawing of a fictional casino, made for this project.
