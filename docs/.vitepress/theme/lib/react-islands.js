/**
 * One React root, many Astryx surfaces.
 *
 * Astryx is React; this theme is Vue. Mounting a root per code block or per FAQ
 * answer would mean dozens of roots on a single page, so each enhancer mounts one
 * root into a detached container and portals every Astryx element into the place
 * the Vue page already renders. The Vue markup stays the server-rendered truth;
 * React only paints the surfaces that replaced it.
 */
import { Fragment, createElement } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";

export function createIslandRoot() {
  const container = document.createElement("div");
  let root = null;

  return {
    /** @param {Array<{node: Element, element: any}>} entries */
    render(entries) {
      root ??= createRoot(container);
      root.render(
        createElement(
          Fragment,
          null,
          entries.map((entry, index) => createPortal(entry.element, entry.node, `astryx-${index}`))
        )
      );
    },
    unmount() {
      root?.unmount();
      root = null;
    }
  };
}

/** Small helper for the SVG icons Astryx expects as React nodes. */
export function svgIcon(paths, { size = 16, strokeWidth = 1.75 } = {}) {
  return createElement(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      stroke: "currentColor",
      strokeWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    paths.map((d, index) => createElement("path", { key: index, d }))
  );
}
