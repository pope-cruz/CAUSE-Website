"use client";

import { useEffect, useState } from "react";

export type CampusPhoto = { id: string; school: string; artist: string; license: string; url: string };

/**
 * A campus photograph behind the hero. Pointing at or focusing anything in the
 * hero with `data-campus` fades in that campus once its photo has loaded.
 */
export function CampusBackdrop({ photos }: { photos: CampusPhoto[] }) {
  const [layers, setLayers] = useState([photos[0].id]);
  const shown = photos.find((p) => p.id === layers[layers.length - 1])!;

  useEffect(() => {
    const hero = document.getElementById("hero")!;
    let wanted = photos[0].id;
    const pick = (event: Event) => {
      const id = (event.target as Element).closest<HTMLElement>("[data-campus]")?.dataset.campus;
      if (!id || id === wanted || !photos.some((p) => p.id === id)) return;
      wanted = id;
      const img = new Image();
      img.src = `/campuses/${id}-wide.jpg`;
      img
        .decode()
        .catch(() => {})
        .then(() => {
          if (wanted === id) setLayers((list) => [...list.filter((x) => x !== id).slice(-1), id]);
        });
    };
    hero.addEventListener("pointerover", pick);
    hero.addEventListener("focusin", pick);
    return () => {
      hero.removeEventListener("pointerover", pick);
      hero.removeEventListener("focusin", pick);
    };
  }, [photos]);

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        {layers.map((id, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={id} className="in" src={`/campuses/${id}-wide.jpg`} alt="" fetchPriority={i ? undefined : "high"} />
        ))}
      </div>
      <p className="credit mt-10 text-right">
        {shown.school}. Photo: <a href={shown.url}>{shown.artist}</a>, {shown.license}
      </p>
    </>
  );
}
