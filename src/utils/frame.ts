export type Paths = {
  name?: string;
  show?: boolean;
  style: {
    strokeWidth: string;
    stroke: string;
    fill: string;
  };
  path: (["M", string, string] | ["L", string, string])[];
}[];

/**
 * Evaluates a string expression containing percentages or calculations.
 *
 * @param expr - The string expression to evaluate.
 * @returns The numeric result of the evaluated expression, or 0 if invalid.
 */
function evalExpression({
  expr,
  width,
  height,
}: {
  expr: string;
  width: number;
  height: number;
}) {
  const replaced = expr
    .replace(/([\d.]+)%/g, (_, num) => {
      const val = parseFloat(num);
      return `(${val} / 100)`;
    })
    .replace(/width/g, width.toString())
    .replace(/height/g, height.toString())
    .replace(/100/g, "100");

  try {
    return Function(`"use strict"; return (${replaced});`)();
  } catch {
    return 0;
  }
}

/**
 * Generates SVG path data based on provided Paths definitions and dimensions.
 *
 * @param params - Object containing paths array, width, and height.
 * @returns An array of updated Paths with parsed coordinates.
 */
function createSvgPaths({
  paths,
  width,
  height,
}: {
  paths: Paths;
  width: number;
  height: number;
}) {
  return paths.map((path) => {
    return {
      ...path,
      path: path.path
        .map(([cmd, x, y]) => {
          const parsedX =
            x.includes("%") || x.match(/[+\-*/]/)
              ? evalExpression({
                expr: x.replace(/%/g, "* width / 100"),
                width,
                height,
              })
              : x;
          const parsedY =
            y.includes("%") || y.match(/[+\-*/]/)
              ? evalExpression({
                expr: y.replace(/%/g, "* height / 100"),
                width,
                height,
              })
              : y;

          const numX =
            typeof parsedX === "string" ? parseFloat(parsedX) : parsedX;
          const numY =
            typeof parsedY === "string" ? parseFloat(parsedY) : parsedY;

          return `${cmd} ${parseInt(numX)},${parseInt(numY)}`;
        })
        .join(" "),
    };
  });
}

/**
 * Recursively finds the closest parent element with an active transition or animation.
 *
 * @param element - The starting HTMLElement.
 * @returns The found parent HTMLElement or null if not found.
 */
function findRelativeParent(
  element: HTMLElement | SVGSVGElement | null
): HTMLElement | null {
  if (!element || !element.parentElement) return null;

  const parent = element.parentElement;
  const animationName = window.getComputedStyle(parent).animationName;
  const transitionProperty = window.getComputedStyle(parent).transitionProperty;

  if (
    animationName !== "none" ||
    (transitionProperty !== "all" && transitionProperty !== "none")
  ) {
    return parent;
  }

  return findRelativeParent(parent);
}

/**
 * Creates or updates SVG <path> elements inside the provided SVG element.
 *
 * FIX: Instead of nuking and recreating all <path> nodes every frame,
 * we reuse existing nodes and only update the `d` attribute (hot path).
 * Full DOM rebuild only happens on first render or when path count changes.
 *
 * @param params - Object containing target SVG element, Paths data, width, and height.
 */
function createSvgElement({
  el,
  paths,
  width,
  height,
  enableBackdropBlur,
  enableViewBox,
}: {
  el: SVGSVGElement;
  paths: Paths;
  width: number;
  height: number;
  enableBackdropBlur: boolean;
  enableViewBox: boolean;
}) {
  const prevWidth = el.getAttribute("data-width");
  const prevHeight = el.getAttribute("data-height");

  if (prevWidth === width.toString() && prevHeight === height.toString()) return;

  el.setAttribute("data-width", width.toString());
  el.setAttribute("data-height", height.toString());

  if (enableViewBox) {
    el.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  const computed = createSvgPaths({ paths, width, height });
  let existingPaths = Array.from(el.querySelectorAll<SVGPathElement>("path"));

  // Full rebuild only when the number of paths differs (first render or config change).
  // This avoids repeated DOM create/delete during every animation frame.
  if (existingPaths.length !== computed.length) {
    existingPaths.forEach((p) => p.remove());

    computed.forEach((p) => {
      const pathEl = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );
      pathEl.style.fill = p.style.fill;
      pathEl.style.stroke = p.style.stroke;
      pathEl.style.strokeWidth = p.style.strokeWidth;
      pathEl.style.vectorEffect = "non-scaling-stroke";
      pathEl.style.shapeRendering = "geometricPrecision";
      el.appendChild(pathEl);
    });

    existingPaths = Array.from(el.querySelectorAll<SVGPathElement>("path"));
  }

  // Hot path: only patch the `d` attribute — no DOM allocation at all.
  computed.forEach((p, i) => existingPaths[i].setAttribute("d", p.path));

  // Backdrop blur masking (only re-runs when dimensions actually changed, same as before)
  if (enableBackdropBlur) {
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(el);
    const encoded = encodeURIComponent(svgString);
    const dataUri = `data:image/svg+xml,${encoded}`;

    let divMask = document.createElement("div");

    if (
      el.nextElementSibling?.hasAttribute("data-backdrop") &&
      el.nextElementSibling instanceof HTMLDivElement
    ) {
      divMask = el.nextElementSibling;
    } else {
      divMask.style.opacity = "0";
    }

    divMask.style.willChange = "backdrop-blur";
    divMask.style.transition = "opacity 0.8s ease";
    divMask.style.maskImage = `url("${dataUri}")`;
    divMask.style.maskRepeat = "no-repeat";
    divMask.style.maskSize = "contain";
    divMask.style.zIndex = "-1";
    divMask.style.backdropFilter = "blur(10px)";
    divMask.setAttribute("data-backdrop", "true");
    divMask.setAttribute("class", el.getAttribute("class") ?? "");
    el.parentNode?.insertBefore(divMask, el.nextSibling);

    setTimeout(() => {
      divMask.style.opacity = "1";
    }, 0);
  }
}

/**
 * Sets up the SVG renderer: initializes ResizeObserver, transition & animation listeners,
 * and renders SVG paths based on parent size changes.
 *
 * FIX: Replaced per-event RAF loops (which stacked up on every transition/animation
 * start and leaked memory + CPU) with a single shared RAF handle that is started once
 * and cancelled cleanly. A guard (`rafId !== null`) prevents duplicate loops.
 *
 * @param params - Object containing the target SVG element and Paths data.
 * @returns An object with `destroy` function to clean up observers and listeners.
 */
function setupSvgRenderer({
  el,
  paths,
  enableBackdropBlur = false,
  enableViewBox = false,
}: {
  el: SVGSVGElement & { render?: () => void };
  paths: Paths;
  enableBackdropBlur?: boolean;
  enableViewBox?: boolean;
}) {
  const parentElement = findRelativeParent(el) ?? el;

  const render = () => {
    const width = el.getBoundingClientRect().width;
    const height = el.getBoundingClientRect().height;

    createSvgElement({
      el,
      paths,
      width,
      height,
      enableBackdropBlur,
      enableViewBox,
    });
  };

  el.render = render;

  let rafId: number | null = null;

  const startLoop = () => {
    if (rafId !== null) return;
    const loop = () => {
      render();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const observer = new ResizeObserver(() => render());
  observer.observe(el);

  parentElement.addEventListener("transitionstart", startLoop);
  parentElement.addEventListener("transitionend", stopLoop);
  parentElement.addEventListener("transitioncancel", stopLoop);
  parentElement.addEventListener("animationstart", startLoop);
  parentElement.addEventListener("animationend", stopLoop);
  parentElement.addEventListener("animationcancel", stopLoop);

  return {
    /**
     * Disconnects the ResizeObserver and removes all event listeners.
     */
    destroy: () => {
      observer.disconnect();
      stopLoop();
      parentElement.removeEventListener("transitionstart", startLoop);
      parentElement.removeEventListener("transitionend", stopLoop);
      parentElement.removeEventListener("transitioncancel", stopLoop);
      parentElement.removeEventListener("animationstart", startLoop);
      parentElement.removeEventListener("animationend", stopLoop);
      parentElement.removeEventListener("animationcancel", stopLoop);
    },
  };
}

export { setupSvgRenderer };