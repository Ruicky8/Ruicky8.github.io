// Initialize medium zoom (click image → centered preview; click backdrop / Esc to close).
const MEDIUM_ZOOM_SELECTORS = "[data-zoomable], .post-content #markdown-content img";

$(document).ready(function () {
  medium_zoom = mediumZoom(MEDIUM_ZOOM_SELECTORS, {
    background: "rgba(0, 0, 0, 0.88)",
    margin: 24,
    scrollOffset: 40,
  });
});
