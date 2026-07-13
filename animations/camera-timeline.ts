import gsap from "gsap";

/**
 * Module 4 ("cinematic camera") populates this with the actual GSAP
 * timeline driving dolly/drift/rotation against scroll progress. Empty
 * factory for now — establishes where that code will live.
 */
export function createCameraTimeline(): gsap.core.Timeline {
  return gsap.timeline();
}
