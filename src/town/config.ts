/*
 * Town settings you can flip by hand. Change a value, save, and the dev server reloads.
 */
export const townConfig = {
  /**
   * Which time of day to show: "auto" follows the visitor's clock (sunrise, day, sunset, night).
   * Set "sunrise", "day", "sunset" or "night" to force one while you work on it.
   * Without editing this file you can also add ?time=sunset to the address.
   */
  scene: "auto" as "auto" | "sunrise" | "day" | "sunset" | "night",
  /**
   * Which season to show: "auto" is winter from December through February, and the regular
   * art otherwise. Set "winter" or "regular" to force one, or add ?season=winter to the address.
   */
  season: "auto" as "auto" | "winter" | "regular",
  /** Move the scenery: swaying trees, water, steam, the dog, the duck and so on. */
  animateScenery: true,
  /** Play a building's animation while the mouse is over it, or while you stand at its door. */
  animateOnHover: true,
  /** Play every building's animation all the time, on a loop, hovered or not. */
  loopAnimations: false
};
