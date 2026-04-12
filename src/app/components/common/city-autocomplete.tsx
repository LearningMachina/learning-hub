"use client";

import { useState } from "react";

export default function CityAutocomplete({ id_country }) {
  const [cities, setCities] = useState([]);

  async function search(q) {
    const res = await fetch(`/api/query-cities?country=${id_country}&q=${q}`);
    const data = await res.json();
    setCities(data);
  }

  return (
    <div>
      <input onChange={(e) => search(e.target.value)} placeholder="City" />

      <ul>
        {cities.map((c, i) => (
          <li key={i}>{c.name}</li>
        ))}
      </ul>
    </div>
  );
}
