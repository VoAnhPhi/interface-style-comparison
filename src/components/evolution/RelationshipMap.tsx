import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  CLASSIFICATION_LABELS,
  EVOLUTION_SECTION_IDS,
  getClaimTypeAnchorId,
  STYLE_RELATIONSHIP_TYPES,
  type EvolutionDataset,
  type ResearchStyle,
  type StyleRelationshipEdge,
} from "../../domain/research";
import { getMethodologyRoute, getStyleRoute } from "../../routing/routes";
import {
  RELATIONSHIP_FAMILIES,
  RELATIONSHIP_FAMILY_BY_TYPE,
  RELATIONSHIP_FAMILY_DETAILS,
  RELATIONSHIP_PHRASES,
  type RelationshipFamily,
} from "./labels";
import {
  getMapNodes,
  isSameGeometry,
  layoutArcs,
  type MapGeometry,
} from "./relationshipMapLayout";
import { requestScrollTriggerRefresh, whenScrolledInto } from "./motion";
import { YearText } from "./YearText";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Box of `element` in `ancestor`'s padding box, which is where the arc SVG
 * sits. Layout offsets ignore transforms, so rows that are still sliding in
 * from the entrance reveal measure where they will come to rest.
 */
function getLayoutBox(element: HTMLElement, ancestor: HTMLElement) {
  let top = 0;
  let left = 0;
  let current = element;

  while (current !== ancestor) {
    const parent = current.offsetParent;

    if (!(parent instanceof HTMLElement)) {
      return null;
    }

    top += current.offsetTop;
    left += current.offsetLeft;

    // Offsets start inside the parent's border; only the ancestor's own border is excluded.
    if (parent !== ancestor) {
      top += parent.clientTop;
      left += parent.clientLeft;
    }

    current = parent;
  }

  return { height: element.offsetHeight, left, top, width: element.offsetWidth };
}

function LineSample({ family }: { family: RelationshipFamily }) {
  return (
    <svg aria-hidden="true" className="evo-line-sample" focusable="false" viewBox="0 0 40 10">
      <line className={`evo-map-arc is-${family}`} x1="2" x2="31" y1="5" y2="5" />
      <path className={`evo-arrowhead is-${family}`} d="M30 1.5 L38 5 L30 8.5 Z" />
    </svg>
  );
}

function RelationshipSentence({
  edge,
  stylesById,
}: {
  edge: StyleRelationshipEdge;
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const source = stylesById.get(edge.sourceStyleId);
  const target = stylesById.get(edge.targetStyleId);

  if (!source || !target) {
    return null;
  }

  return (
    <>
      <Link to={getStyleRoute(source.slug)}>{source.name}</Link>{" "}
      <span className="evo-relation-type">{RELATIONSHIP_PHRASES[edge.type]}</span>{" "}
      <Link to={getStyleRoute(target.slug)}>{target.name}</Link>
    </>
  );
}

function EdgeSources({
  edge,
  stylesById,
}: {
  edge: StyleRelationshipEdge;
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const record = stylesById.get(edge.recordStyleId);
  const sources = (record?.sources ?? []).filter(({ id }) => edge.sourceIds.includes(id));

  if (sources.length === 0) {
    return null;
  }

  return (
    <span className="evo-relation-sources">
      Sources:{" "}
      {sources.map((source, index) => (
        <span key={source.id}>
          {index > 0 ? "; " : null}
          {source.url ? (
            <a href={source.url} rel="noreferrer" target="_blank">
              {source.title}
              <span className="evo-visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : (
            <span>{source.title}</span>
          )}
        </span>
      ))}
    </span>
  );
}

export function RelationshipMap({
  dataset,
  edges,
  styles,
  stylesById,
}: {
  dataset: EvolutionDataset;
  edges: readonly StyleRelationshipEdge[];
  styles: readonly ResearchStyle[];
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const nodes = useMemo(() => getMapNodes(styles, dataset), [styles, dataset]);
  const mapRef = useRef<HTMLDivElement>(null);
  /** Set while focus is returned to a dot, so that focus does not preview it again. */
  const suppressFocusPreviewRef = useRef(false);
  const [geometry, setGeometry] = useState<MapGeometry | null>(null);
  const [hiddenFamilies, setHiddenFamilies] = useState<ReadonlySet<RelationshipFamily>>(
    () => new Set(),
  );
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const activeId = previewId ?? pinnedId;

  const familyCounts = useMemo(() => {
    const counts = new Map<RelationshipFamily, number>();
    edges.forEach(({ type }) => {
      const family = RELATIONSHIP_FAMILY_BY_TYPE[type];
      counts.set(family, (counts.get(family) ?? 0) + 1);
    });
    return counts;
  }, [edges]);

  const degreeById = useMemo(() => {
    const degree = new Map<string, number>();
    edges.forEach(({ sourceStyleId, targetStyleId }) => {
      degree.set(sourceStyleId, (degree.get(sourceStyleId) ?? 0) + 1);
      degree.set(targetStyleId, (degree.get(targetStyleId) ?? 0) + 1);
    });
    return degree;
  }, [edges]);

  const visibleEdges = useMemo(
    () => edges.filter(({ type }) => !hiddenFamilies.has(RELATIONSHIP_FAMILY_BY_TYPE[type])),
    [edges, hiddenFamilies],
  );

  const arcPaths = useMemo(
    () => (geometry ? layoutArcs(visibleEdges, geometry) : new Map<string, string>()),
    [geometry, visibleEdges],
  );

  const connectedIds = useMemo(() => {
    const ids = new Set<string>();

    if (activeId) {
      visibleEdges.forEach(({ sourceStyleId, targetStyleId }) => {
        if (sourceStyleId === activeId || targetStyleId === activeId) {
          ids.add(sourceStyleId);
          ids.add(targetStyleId);
        }
      });
    }

    return ids;
  }, [activeId, visibleEdges]);

  // Active arcs paint last so they sit above the dimmed ones.
  const orderedEdges = useMemo(() => {
    if (!activeId) {
      return visibleEdges;
    }

    const isActive = ({ sourceStyleId, targetStyleId }: StyleRelationshipEdge) => (
      sourceStyleId === activeId || targetStyleId === activeId
    );

    return [
      ...visibleEdges.filter((edge) => !isActive(edge)),
      ...visibleEdges.filter(isActive),
    ];
  }, [activeId, visibleEdges]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return undefined;
    }

    // Coordinates are relative to the padding box, where the SVG is positioned.
    const measure = () => {
      const centers = new Map<string, number>();
      let nodeX = 0;

      map.querySelectorAll<HTMLElement>("[data-map-node]").forEach((node) => {
        const box = getLayoutBox(node, map);

        if (box) {
          centers.set(node.dataset.mapNode ?? "", Math.round(box.top + box.height / 2));
          nodeX = Math.round(box.left + box.width / 2);
        }
      });

      const next: MapGeometry = {
        centers,
        height: map.clientHeight,
        nodeX,
        width: map.clientWidth,
      };

      setGeometry((previous) => (isSameGeometry(previous, next) ? previous : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(map);
    return () => observer.disconnect();
  }, []);

  const hasLayout = geometry !== null;

  useGSAP(() => {
    const map = mapRef.current;

    if (!hasLayout || !map) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (map.getBoundingClientRect().top < window.innerHeight * 0.85) {
        return;
      }

      const rows = map.querySelectorAll(".evo-map-row");
      const arcs = Array.from(map.querySelectorAll(".evo-map-arcs .evo-map-arc"));
      // Arc families rest at different opacities; fade each back to its own.
      const restingOpacity = arcs.map((arc) => Number(getComputedStyle(arc).opacity));
      gsap.set(rows, { opacity: 0, y: 10 });
      gsap.set(arcs, { opacity: 0 });
      map.setAttribute("data-entering", "");

      whenScrolledInto(map, "top 85%", () => {
        gsap.timeline({ onComplete: () => map.removeAttribute("data-entering") })
          .to(rows, {
            clearProps: "opacity,transform",
            duration: 0.5,
            ease: "power2.out",
            opacity: 1,
            stagger: 0.035,
            y: 0,
          })
          .fromTo(arcs, { opacity: 0, scaleX: 0 }, {
            clearProps: "opacity,transform",
            duration: 0.8,
            ease: "power3.out",
            opacity: (index: number) => restingOpacity[index] ?? 1,
            scaleX: 1,
            stagger: { amount: 0.7 },
            transformOrigin: "left center",
          }, "<0.15");
      });

      return () => map.removeAttribute("data-entering");
    });

    return () => mm.revert();
  }, { dependencies: [hasLayout], scope: mapRef });

  const togglePin = (id: string) => {
    if (pinnedId === id) {
      // A tap or a key press leaves no hover to end the preview, so unpinning ends it.
      setPinnedId(null);
      setPreviewId(null);
    } else {
      setPinnedId(id);
    }
  };

  const clearSelection = () => {
    const pinnedNode = pinnedId === null
      ? null
      : mapRef.current?.querySelector<HTMLButtonElement>(`[data-map-node="${CSS.escape(pinnedId)}"]`);

    setPinnedId(null);
    setPreviewId(null);
    // The button is about to disappear: return focus to the dot that was
    // selected instead of letting it fall to the page, without a new preview.
    suppressFocusPreviewRef.current = true;
    pinnedNode?.focus();
    suppressFocusPreviewRef.current = false;
  };

  const toggleFamily = (family: RelationshipFamily) => {
    setHiddenFamilies((previous) => {
      const next = new Set(previous);

      if (next.has(family)) {
        next.delete(family);
      } else {
        next.add(family);
      }

      return next;
    });
  };

  const pinnedStyle = pinnedId ? stylesById.get(pinnedId) : undefined;
  const pinnedEdges = pinnedId
    ? [
        ...edges.filter(({ sourceStyleId }) => sourceStyleId === pinnedId),
        ...edges.filter(({ targetStyleId }) => targetStyleId === pinnedId),
      ]
    : [];
  const typesInUse = STYLE_RELATIONSHIP_TYPES.filter((type) => (
    edges.some((edge) => edge.type === type)
  ));
  const summary = edges.length === 0
    ? "No relationships are recorded on the style records yet."
    : `${edges.length} directed relationships among ${nodes.length} catalog styles: ${typesInUse
        .map((type) => `${edges.filter((edge) => edge.type === type).length} ${RELATIONSHIP_PHRASES[type]}`)
        .join(", ")}.`;

  return (
    <section
      aria-labelledby="evo-map-title"
      className="evo-section evo-anchor-target"
      id={EVOLUTION_SECTION_IDS.relationshipMap}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">03 · What influenced it</p>
        <h2 id="evo-map-title">Relationship map</h2>
        <p>
          Every relationship stored on a catalog style, drawn as an arrow that reads like a
          sentence from its start to its tip. Styles run from oldest at the top to newest at the
          bottom. A "related to" link never implies cause; only influence, reaction, and revival
          describe change over time.
        </p>
      </header>

      <div className="evo-map-layout">
        <div className="evo-map-legend" role="group" aria-labelledby="evo-map-legend-title">
          <h3 className="evo-map-legend-title" id="evo-map-legend-title">Relationship types</h3>
          <p className="evo-map-legend-hint">Turn a type off to thin out the map.</p>
          <ul>
            {RELATIONSHIP_FAMILIES.map((family) => {
              const count = familyCounts.get(family) ?? 0;
              const isShown = !hiddenFamilies.has(family);
              const types = STYLE_RELATIONSHIP_TYPES.filter((type) => (
                RELATIONSHIP_FAMILY_BY_TYPE[type] === family
                  && edges.some((edge) => edge.type === type)
              ));

              return (
                <li key={family}>
                  <button
                    aria-pressed={isShown}
                    className="evo-legend-toggle"
                    disabled={count === 0}
                    onClick={() => toggleFamily(family)}
                    type="button"
                  >
                    <LineSample family={family} />
                    <span className="evo-legend-text">
                      <span className="evo-legend-label">
                        {RELATIONSHIP_FAMILY_DETAILS[family].label}
                        <span className="evo-legend-count">{count}</span>
                      </span>
                      <span className="evo-legend-types">
                        {RELATIONSHIP_FAMILY_DETAILS[family].description}
                        {types.length > 0
                          ? `: ${types.map((type) => RELATIONSHIP_PHRASES[type]).join(", ")}`
                          : ": none recorded"}
                      </span>
                    </span>
                    <span className="evo-legend-state" aria-hidden="true">
                      {isShown ? "Shown" : "Hidden"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className={activeId ? "evo-map has-focus" : "evo-map"}
          onPointerLeave={() => setPreviewId(null)}
          ref={mapRef}
        >
          <p className="evo-visually-hidden" id="evo-map-summary">{summary}</p>
          {geometry ? (
            <svg
              aria-labelledby="evo-map-summary"
              className="evo-map-arcs"
              focusable="false"
              height={geometry.height}
              role="img"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              width={geometry.width}
            >
              <defs>
                {RELATIONSHIP_FAMILIES.map((family) => (
                  <marker
                    id={`evo-map-arrow-${family}`}
                    key={family}
                    markerHeight="8"
                    markerUnits="userSpaceOnUse"
                    markerWidth="9"
                    orient="auto"
                    refX="8"
                    refY="4"
                    viewBox="0 0 9 8"
                  >
                    <path className={`evo-arrowhead is-${family}`} d="M0 0 L9 4 L0 8 Z" />
                  </marker>
                ))}
              </defs>
              {orderedEdges.map((edge) => {
                const d = arcPaths.get(edge.key);
                const family = RELATIONSHIP_FAMILY_BY_TYPE[edge.type];
                const isActive = activeId !== null
                  && (edge.sourceStyleId === activeId || edge.targetStyleId === activeId);

                return d ? (
                  <path
                    className={`evo-map-arc is-${family}${isActive ? " is-active" : ""}`}
                    d={d}
                    key={edge.key}
                    markerEnd={`url(#evo-map-arrow-${family})`}
                  />
                ) : null;
              })}
            </svg>
          ) : null}
          <ol className="evo-map-rows">
            {nodes.map(({ style, year, yearSource }) => {
              const degree = degreeById.get(style.id) ?? 0;
              const isPinned = pinnedId === style.id;
              const rowState = activeId === null
                ? ""
                : style.id === activeId
                  ? " is-active"
                  : connectedIds.has(style.id)
                    ? " is-connected"
                    : " is-dimmed";

              return (
                <li
                  className={`evo-map-row${rowState}`}
                  key={style.id}
                  onPointerEnter={(event) => {
                    // Touch also fires pointer and compatibility mouse events; only a real hover previews.
                    if (event.pointerType === "mouse") {
                      setPreviewId(style.id);
                    }
                  }}
                >
                  <div className="evo-map-label">
                    <Link className="evo-map-name" to={getStyleRoute(style.slug)}>
                      {style.name}
                    </Link>
                    <span className="evo-map-meta">
                      <span className="evo-map-meta-class">
                        {style.classifications.map((value) => CLASSIFICATION_LABELS[value]).join(", ")}
                        {year !== null ? " · " : ""}
                      </span>
                      {year !== null ? (yearSource === "era" ? `${year}s` : String(year)) : null}
                    </span>
                  </div>
                  <button
                    aria-label={`Show only the relationships of ${style.name} (${degree === 1 ? "1 relationship" : `${degree} relationships`})`}
                    aria-pressed={isPinned}
                    className="evo-map-node"
                    data-map-node={style.id}
                    onBlur={() => setPreviewId((current) => (current === style.id ? null : current))}
                    onClick={() => togglePin(style.id)}
                    onFocus={(event) => {
                      // Keyboard focus previews; the focus a tap or click gives the button does not.
                      if (!suppressFocusPreviewRef.current && event.currentTarget.matches(":focus-visible")) {
                        setPreviewId(style.id);
                      }
                    }}
                    type="button"
                  >
                    <span className="evo-map-dot" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="evo-map-detail">
          {pinnedStyle ? (
            <>
              <h3>Relationships of {pinnedStyle.name}</h3>
              {pinnedEdges.length > 0 ? (
                <ul className="evo-relation-list">
                  {pinnedEdges.map((edge) => (
                    <li key={edge.key}>
                      <RelationshipSentence edge={edge} stylesById={stylesById} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No relationships are recorded for this style yet.</p>
              )}
              <button className="evo-text-button" onClick={clearSelection} type="button">
                Clear selection
              </button>
            </>
          ) : (
            <p className="evo-map-hint">
              Select a style's dot to isolate its relationships. On a pointer device, hovering a
              row previews them.
            </p>
          )}
        </div>
      </div>

      <details
        className="evo-map-text"
        onToggle={requestScrollTriggerRefresh}
      >
        <summary>
          Text version of the map: all {edges.length} relationships grouped by type
        </summary>
        {typesInUse.length === 0 ? (
          <p>No relationships are recorded on the style records yet.</p>
        ) : (
          <div className="evo-map-text-groups">
            {typesInUse.map((type) => {
              const typeEdges = edges.filter((edge) => edge.type === type);

              return (
                <div className="evo-map-text-group" key={type}>
                  <h3>
                    {capitalize(RELATIONSHIP_PHRASES[type])}
                    <span className="evo-legend-count">{typeEdges.length}</span>
                  </h3>
                  <ul className="evo-relation-list">
                    {typeEdges.map((edge) => (
                      <li key={edge.key}>
                        <p className="evo-relation-line">
                          <RelationshipSentence edge={edge} stylesById={stylesById} />
                        </p>
                        <p className="evo-relation-explanation"><YearText text={edge.explanation} /></p>
                        <p className="evo-relation-meta">
                          <Link to={getMethodologyRoute(getClaimTypeAnchorId(edge.claimType))}>
                            {CLAIM_TYPE_LABELS[edge.claimType]}
                          </Link>
                          <EdgeSources edge={edge} stylesById={stylesById} />
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </details>
    </section>
  );
}
