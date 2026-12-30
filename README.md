# eyesup

what's worth looking up for tonight?

pick your city and eyesup will tell you what you can see in the sky: satellites passing over, planets that are up, and which ones are worth going outside for.

**live:** [eyesup.aidanlelliott.dev](https://eyesup.aidanlelliott.dev)

## built with

- **web:** Next.js, React, TypeScript, Tailwind
- **server:** Rust, axum
- **orbital math:** custom Rust crate using sgp4 for satellite orbits

## layout

```
apps/web         frontend
crates/server    api
crates/sky       passes, planets, visibility, ranking
```

## running it

Node and Rust are prerequisites for building and running.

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

## credits

- globe textures: NASA GIBS, VIIRS Black Marble
- city data: GeoNames

made by [aidan lelliott](https://aidanlelliott.dev)
