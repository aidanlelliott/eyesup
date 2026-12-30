# eyesup

what's worth looking up for tonight?

pick your city and eyesup will tell you what you can see in the sky: satellites passing over, planets that are up, and which ones are worth going outside for.

> still being built. the globe and city search work, the sky part doesn't yet.

<!-- TODO: screenshot or gif of the globe zooming into a city -->

## why i made this

<!-- TODO: a sentence or two on where the idea came from -->

## what works right now

- search for a city, or use your location to find the nearest one
- a spinning night globe that flies to the city you picked
- close-up city lights from NASA's Black Marble imagery
- a page for each city at `/tonight/[place]`

## built with

- **web:** Next.js, React, TypeScript, Tailwind, react-globe.gl
- **server:** Rust, axum
- **sky math:** its own Rust crate, using sgp4 for satellite orbits

## layout

```
apps/web         the site
crates/server    the api
crates/sky       passes, planets, visibility, ranking
```

## running it

you'll need Node and Rust installed.

```sh
# site, on localhost:3000
cd apps/web
npm install
npm run dev
```

```sh
# api, on localhost:8080 (from the repo root)
cargo run -p server
```

the site doesn't talk to the api yet, so you can run it by itself.

## todo

- [ ] work out satellite passes for a city
- [ ] work out which planets are up
- [ ] check if they're actually visible (darkness, height above the horizon)
- [ ] rank what's worth seeing
- [ ] add a `/tonight` endpoint to the api
- [ ] show the results on the city page
- [ ] write tests for the sky crate
- [ ] deploy it

## credits

- city lights: NASA GIBS, VIIRS Black Marble
- city data: GeoNames

made by [aidan lelliott](https://aidanlelliott.dev)
