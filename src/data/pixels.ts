/* Pixel art shown on the inner pages, shared with the town so everything matches. */
import libraryArt from "../town/sprites/library.png";
import workshopArt from "../town/sprites/workshop.png";
import musicArt from "../town/sprites/music.png";
import meFront from "../town/sprites/me-front.png";

export const buildingArt: Record<"library" | "workshop" | "music", string> = {
  library: libraryArt,
  workshop: workshopArt,
  music: musicArt
};

/** Jonathan facing the front, for the Music Hall stage */
export const meOnStage = meFront;
