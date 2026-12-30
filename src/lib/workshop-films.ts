import { absoluteUrl } from "@/config/site";
import {
  type FilmId,
  type ViewId,
  type ProductId,
  filmPath,
  workshopAnchor,
  workshopImage,
  workshopFilm,
  assemblyFilm,
  chapters,
  tourOffset,
  filmFrames,
  filmFps,
  productIds,
  studyDuration,
  studyOffset,
} from "@/data/workshop";
import type { Workshop } from "./workshop";

export const filmDate = "2026-12-30";

export function filmDetails(w: Workshop, id: FilmId) {
  const tour = id === "workshop-tour";
  const duration = tour ? filmFrames / filmFps : studyDuration;
  function chapter(key: ViewId | ProductId, start: number) {
    const [title, description, alt] =
      key === "floor"
        ? [start === 0 ? w.floor : w.films.end, w.intro, w.floorAlt]
        : key in w.stations
          ? w.stations[key as keyof Workshop["stations"]]
          : w.products[key as ProductId];
    return {
      title,
      description,
      alt,
      start,
      image: workshopImage(key),
      anchor: workshopAnchor(key),
    };
  }
  return {
    title: tour ? w.films.tour : w.films.builds,
    description: tour ? w.tourAlt : w.reelAlt,
    src: tour ? workshopFilm : assemblyFilm,
    poster: workshopImage(tour ? "floor" : "drive"),
    alt: tour ? w.floorAlt : w.products.drive[2],
    width: tour ? 1440 : 1280,
    height: tour ? 810 : 720,
    duration,
    chapters: tour
      ? chapters.map(([frame, key]) => chapter(key, tourOffset(frame)))
      : productIds.map((key) => chapter(key, studyOffset(key))),
  };
}

export type WorkshopFilm = ReturnType<typeof filmDetails>;

export function videoSchema(w: Workshop, lang: string, id: FilmId) {
  const film = filmDetails(w, id);
  const url = absoluteUrl("/" + lang + filmPath(id));
  return {
    "@type": "VideoObject",
    "@id": url + "#video",
    url,
    name: film.title,
    description: film.description,
    thumbnailUrl: absoluteUrl(film.poster),
    uploadDate: filmDate,
    duration: "PT" + film.duration + "S",
    contentUrl: absoluteUrl(film.src),
    encodingFormat: "video/mp4",
    isFamilyFriendly: true,
    isAccessibleForFree: true,
    hasPart: film.chapters.map(({ title, start }, i) => ({
      "@type": "Clip",
      name: title,
      startOffset: start,
      endOffset: film.chapters[i + 1]?.start ?? film.duration,
      url: url + "?t=" + start,
    })),
  };
}
