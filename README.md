# 3D Rooms

Two rooms to look around, one for each of my degrees: a dark one for computer science and a light one for business. The things in them open the parts of the page.

**Live site:** https://3dimensional-rooms.vercel.app

![The engineering room: a dark 3D room with labels on its desk, shelves, wall and sofa, beside the heading "Two degrees, two rooms."](docs/engineering-room.jpg)

- **Pick a thing, go to it.** Each label hangs from its object by a thin line. Opening one takes the view to that desk, shelf, wall or sofa, and the part opens beside the room.
- **The monitor shows the project.** In Projects, the project being read about is the one on the room's monitor.
- **One switch between the rooms.** Going next door slides the view to the other room while the page changes from dark to light.

The rooms are 3D models by Andrew Woan, from his open-source [Daniel's Home Office Portfolio](https://github.com/andrewwoan/daniels-home-office-portfolio) (MIT licence). His project is what started this one. Everything around the rooms is this site: the page, the labels, the camera, and the code that loads and draws them.

Built with React, three.js, React Three Fiber and Vite.

## A look at it

**The business room.** Experience is on the desk, awards on the bookshelf.

![The business room: a light 3D room with labels on its desk, bookshelf, wall and sofa](docs/business-room.jpg)

**Projects, on the desk.** The list is beside the room, and the open project is on the monitor. Here it is Connect 4.

![The Projects part: seven projects listed on the left, with Connect 4 open, and the room's desk on the right with Connect 4 on its monitor](docs/projects.jpg)

**On a phone,** the room sits above the words, and the labels still work.

![Three phone screens: the engineering room, its Projects part with Optima open, and the business room](docs/phone.jpg)

## Where the rooms come from

The two rooms are the models from Andrew Woan's Daniel's Home Office Portfolio, which he published under the MIT licence along with the site they were made for. They are in `public/models` exactly as he published them, and `LICENSE.md` is his, kept as it came.

This site began in 2025 as a copy of that project with my own pages in it, kept as two copies, one for each degree. In December 2026 it was rebuilt around the rooms: the two copies became this one site, and the page, the labels, the camera and the loading and drawing were written again. None of the first version's page code is left.

The models inside the rooms that his project credits are listed on the page under Credits. The licences of everything the site is built with are in `public/licenses.txt` (`npm run licences` writes it again).

## What is on the page

- **Engineering room:** About on the wall, Projects on the desk, Skills on the shelves, Contact on the sofa.
- **Business room:** About on the wall, Experience on the desk, Awards on the bookshelf, Contact on the sofa.
- **Credits:** who made the rooms and the models in them.
- **A plain list beside each room.** The same choices as the labels, for a keyboard, a screen reader or a small phone.
- **Turning.** The room can be dragged a little way round, or turned a step at a time with two buttons.

What is said about me (projects, skills, experience, awards) is copied from my main site, [rahul-jindal.vercel.app](https://rahul-jindal.vercel.app/), into `src/content.data.js`.

## How it is put together

- **One view, three things placed from it.** How a room is looked at is a small description: a point, a zoom, a turn (`src/lib/view.js`). The 3D camera, the labels and a still picture of the room are all placed from it, so they cannot drift apart.
- **A still picture first.** Each room has a picture of itself, taken from the 3D room (`public/posters`). It is on screen at once, and the 3D room fades in over it when it has arrived. Where 3D cannot run, the picture stays and everything else still works.
- **Drawn only when something changes.** A room that is not being moved is not drawn again.
- **Nothing asked of anyone else.** The unpackers for the models (Draco, Basis) are served from this site, and so is the typeface.
- **A colour correction.** The darker room was lit with a blue-violet light that is baked into its textures. It is taken out as the room is drawn (`src/scene/grade.js`).
- **Phones.** A phone is given only the room it is looking at, and smaller textures for the business room, which would otherwise take about 250 MB of graphics memory.
- **Old addresses.** `/about`, `/projects` and `/contact` from the first version still open the right part. On an address with "business" in it, the page opens in the business room.

## Run it

Needs Node 20 or newer.

```
npm install
npm run dev        # the page, at http://localhost:5173
npm test           # the view's arithmetic, the rooms' labels, the content
npm run lint
npm run build      # the site, in dist/
```

## Put it on Vercel

Vercel sees a Vite project, runs `npm run build` and serves `dist/`. `vercel.json` sends every address to the page and lets browsers keep the models for a week.

## Where things are

```
public/models/    the two rooms, four files each (Andrew Woan's, unchanged)
public/draco/     the unpacker for their shapes
public/basis/     the unpacker for their textures
public/posters/   a still picture of each room
public/screens/   what is on the rooms' screens
src/lib/          the view, the way from one view to the next, the rooms' labels, the address
src/scene/        the 3D: loading a room, the colour correction, the camera
src/components/   the page: the stage with its labels, the list, the parts
src/content.js    the page's own words and the credits
tests/            the view's arithmetic, the labels' places, the content
docs/             the pictures in this README
licences/         licences passed on with the site
```

## Built with

[React](https://react.dev), [three.js](https://threejs.org), [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [Vite](https://vite.dev). The typeface is [Jost](https://indestructibletype.com/Jost.html).

## Author

**Rahul Jindal**, Computer Science and Business Administration at Wilfrid Laurier University. More of my work is at [rahul-jindal.vercel.app](https://rahul-jindal.vercel.app).
