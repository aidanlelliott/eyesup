// Trims the raw GeoNames dump (eyesup/data/geonames.json) into public/cities.json.
// Run from anywhere: node apps/web/scripts/build-cities.mjs
import { readFileSync, writeFileSync } from "node:fs";

const MIN_POPULATION = 15_000;
// city districts, plus historical, destroyed and abandoned places
const SKIP = new Set(["PPLX", "PPLH", "PPLCH", "PPLW", "PPLQ"]);

const raw = JSON.parse(readFileSync(new URL("../../../data/geonames.json", import.meta.url), "utf8"));
const countries = new Intl.DisplayNames(["en"], { type: "region" });
const used = new Set();

const cities = raw
  .filter((c) => !SKIP.has(c.feature_code) && (c.population >= MIN_POPULATION || c.feature_code === "PPLC"))
  .sort((a, b) => b.population - a.population)
  .map((c) => {
    const name = c.ascii_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let slug = `${name}-${c.country_code.toLowerCase()}`;
    // the biggest city keeps the clean slug; namesakes get their GeoNames id
    if (used.has(slug)) slug += `-${c.geoname_id}`;
    used.add(slug);
    return {
      slug,
      name: c.name,
      country: countries.of(c.country_code),
      lat: c.coordinates.lat,
      lon: c.coordinates.lon,
    };
  });

writeFileSync(new URL("../public/cities.json", import.meta.url), JSON.stringify(cities));
console.log(`wrote ${cities.length} cities`);
