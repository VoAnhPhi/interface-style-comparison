import { useState, type ReactNode } from "react";
import type { DossierRendererProps } from "../types";

/*
 * Liquid Glass over rich backgrounds, where the material is meant to be seen.
 *
 * - An iPhone shows a Control Center-style screen: clear glass circles, a
 *   connectivity platter, a media tile, two tall sliders, and a Focus capsule,
 *   over a detailed wallpaper.
 * - The same glass menu sits over a pale photo-like scene and a vivid one, so
 *   the reader sees the glass take its color from what is behind it.
 * - A widget card floats over a flowing wallpaper.
 * - A control bar switches the look (Clear or Tinted), Reduce Transparency,
 *   and Increase Contrast for the whole scene.
 *
 * One key light sits at the upper left of the scene: every rim, sheen, inner
 * highlight, lit disc, and cast shadow in apple-hig.css follows it.
 *
 * It is a web approximation. In Chromium an SVG displacement filter bends the
 * backdrop at the glass edges; other browsers get blur, a gradient rim, and
 * inner highlights only. Glyphs, wallpapers, and marks are drawn for this
 * project; no Apple imagery, SF Symbols, or third-party logos are used.
 */

type IconName =
  | "rotation-lock" | "bell" | "sun" | "speaker-slash" | "flashlight" | "timer" | "camera" | "record"
  | "moon" | "airplane" | "antenna" | "wifi" | "bluetooth" | "play" | "pause" | "forward" | "backward"
  | "person-circle" | "star" | "check-circle" | "arrow-right";

const ICONS: Record<IconName, ReactNode> = {
  "rotation-lock": (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      <path d="M19.8 3.8v3.6h-3.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <rect height="5" rx="1" width="6.4" x="8.8" y="11.2" />
      <path d="M10.2 11.4V10a1.8 1.8 0 0 1 3.6 0v1.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  bell: (
    <>
      <path d="M5.6 16.6 7 14.8V10.6a5 5 0 0 1 10 0v4.2l1.4 1.8a.6.6 0 0 1-.48.96H6.08a.6.6 0 0 1-.48-.96Z" />
      <path d="M10 19.4a2.1 2.1 0 0 0 4 0Z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </>
  ),
  "speaker-slash": (
    <>
      <path d="M4.4 9.2h2.8l4.4-3.7a.6.6 0 0 1 1 .46v12.08a.6.6 0 0 1-1 .46l-4.4-3.7H4.4a.8.8 0 0 1-.8-.8V10a.8.8 0 0 1 .8-.8Z" />
      <path d="m15.4 9.4 5 5m0-5-5 5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </>
  ),
  flashlight: <path d="M8.2 2.8h7.6a.6.6 0 0 1 .6.6v2.4l-2 3.6v10.4a1.4 1.4 0 0 1-1.4 1.4h-2a1.4 1.4 0 0 1-1.4-1.4V9.4l-2-3.6V3.4a.6.6 0 0 1 .6-.6Zm3.8 9a1 1 0 0 0-1 1v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-1-1Z" fillRule="evenodd" />,
  timer: (
    <>
      <circle cx="12" cy="13" fill="none" r="7.6" stroke="currentColor" strokeWidth="2" />
      <path d="M12 13V8.8M9.6 2.8h4.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </>
  ),
  camera: <path d="M8.6 5.2h6.8l1.4 2H19a2 2 0 0 1 2 2v8.6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.2a2 2 0 0 1 2-2h2.2Zm3.4 4.6a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z" fillRule="evenodd" />,
  record: (
    <>
      <circle cx="12" cy="12" fill="none" r="8.4" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.6" />
    </>
  ),
  moon: <path d="M19.6 14.6A8 8 0 1 1 9.4 4.4a6.6 6.6 0 0 0 10.2 10.2Z" />,
  airplane: <path d="M10.6 3.6a1.4 1.4 0 0 1 2.8 0v5.2l7.2 4.4a.8.8 0 0 1 .4.7v1.3l-7.6-2.3v4.6l2 1.5v1.4L12 19.4l-3.4 1v-1.4l2-1.5v-4.6L3 15.2v-1.3a.8.8 0 0 1 .4-.7l7.2-4.4Z" />,
  antenna: (
    <>
      <rect height="5" rx="1" width="3" x="3" y="15" />
      <rect height="8.5" rx="1" width="3" x="8" y="11.5" />
      <rect height="12" rx="1" width="3" x="13" y="8" />
      <rect height="16" rx="1" width="3" x="18" y="4" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.8 9.2a13.2 13.2 0 0 1 18.4 0M5.9 12.5a8.8 8.8 0 0 1 12.2 0M9 15.8a4.4 4.4 0 0 1 6 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" />
      <circle cx="12" cy="19" r="1.6" />
    </>
  ),
  bluetooth: <path d="m6.8 7.4 10 9.4-4.8 4.2V3l4.8 4.2-10 9.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />,
  play: <path d="M7.4 4.3a1.2 1.2 0 0 1 1.22.03l10.5 6.64a1.2 1.2 0 0 1 0 2.06L8.62 19.67A1.2 1.2 0 0 1 6.8 18.65V5.35a1.2 1.2 0 0 1 .6-1.05Z" />,
  pause: <path d="M7 4h2.6A1.4 1.4 0 0 1 11 5.4v13.2a1.4 1.4 0 0 1-1.4 1.4H7a1.4 1.4 0 0 1-1.4-1.4V5.4A1.4 1.4 0 0 1 7 4Zm7.4 0H17a1.4 1.4 0 0 1 1.4 1.4v13.2A1.4 1.4 0 0 1 17 20h-2.6a1.4 1.4 0 0 1-1.4-1.4V5.4A1.4 1.4 0 0 1 14.4 4Z" />,
  forward: <path d="M2.6 6.5a1 1 0 0 1 1.52-.85l7.4 4.65V6.5a1 1 0 0 1 1.52-.85l8.33 5.23a1.33 1.33 0 0 1 0 2.24l-8.33 5.23a1 1 0 0 1-1.52-.85v-3.8l-7.4 4.65a1 1 0 0 1-1.52-.85Z" />,
  backward: <path d="M21.4 6.5a1 1 0 0 0-1.52-.85l-7.4 4.65V6.5a1 1 0 0 0-1.52-.85l-8.33 5.23a1.33 1.33 0 0 0 0 2.24l8.33 5.23a1 1 0 0 0 1.52-.85v-3.8l7.4 4.65a1 1 0 0 0 1.52-.85Z" />,
  "person-circle": (
    <>
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="10" r="3.1" />
      <path d="M6.6 18a6.4 6.4 0 0 1 10.8 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </>
  ),
  star: <path d="m12 3.4 2.55 5.3 5.8.75-4.25 4.02 1.08 5.75L12 16.4l-5.18 2.82 1.08-5.75-4.25-4.02 5.8-.75Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="m8 12.2 2.8 2.8L16.2 9.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </>
  ),
  "arrow-right": <path d="M4.5 12h14m-5.5-6 6 6-6 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />,
};

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" className="hig-icon" fill="currentColor" focusable="false" height={size} viewBox="0 0 24 24" width={size}>
      {ICONS[name]}
    </svg>
  );
}

/* The displacement map: red rises to the left edge and green to the top edge, and a blurred
   neutral (50% gray) rounded rectangle keeps the middle still, so only the rim bends the
   backdrop, the way a thick lens does at its edge. */
const REFRACTION_MAP =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
      `<defs><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<filter id="b"><feGaussianBlur stdDeviation="5"/></filter></defs>` +
      `<rect width="100" height="100" fill="url(#r)"/>` +
      `<rect width="100" height="100" fill="url(#g)" style="mix-blend-mode:screen"/>` +
      `<rect x="14" y="14" width="72" height="72" rx="22" fill="rgb(128,128,128)" filter="url(#b)"/>` +
      `</svg>`,
  );

function RefractionFilter() {
  return (
    <svg aria-hidden="true" className="hig-filter-defs" focusable="false" height="0" width="0">
      <filter colorInterpolationFilters="sRGB" height="1" id="hig-refraction" width="1" x="0" y="0">
        <feImage height="100%" href={REFRACTION_MAP} preserveAspectRatio="none" result="map" width="100%" x="0" y="0" />
        <feGaussianBlur in="SourceGraphic" result="soft" stdDeviation="1.5" />
        <feDisplacementMap in="soft" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/* backdrop-filter: url() only renders in Chromium-based browsers; elsewhere the scene keeps
   blur without bending. */
function supportsBackdropRefraction() {
  return typeof navigator !== "undefined" && "userAgentData" in navigator;
}

function Wallpaper() {
  return (
    <svg aria-hidden="true" className="hig-wallpaper" focusable="false" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="hig-wall-base" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#2a7477" />
          <stop offset="0.5" stopColor="#0f5357" />
          <stop offset="1" stopColor="#05262a" />
        </linearGradient>
        <linearGradient id="hig-wall-wave" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0b4146" />
          <stop offset="0.45" stopColor="#5fb3ae" />
          <stop offset="0.7" stopColor="#c9ece6" />
          <stop offset="1" stopColor="#1d6a6c" />
        </linearGradient>
        <linearGradient id="hig-wall-wave2" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#083236" />
          <stop offset="0.5" stopColor="#2e8a88" />
          <stop offset="1" stopColor="#08292c" />
        </linearGradient>
        <filter filterUnits="userSpaceOnUse" height="1200" id="hig-wall-soft" width="1600" x="-200" y="-200"><feGaussianBlur stdDeviation="10" /></filter>
        <filter filterUnits="userSpaceOnUse" height="1200" id="hig-wall-glow" width="1600" x="-200" y="-200"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      <rect fill="url(#hig-wall-base)" height="800" width="1200" />
      <path d="M-100 140C180 40 360 320 640 250S1050 20 1300 90V-60H-100Z" fill="url(#hig-wall-wave2)" />
      <path d="M-100 560C150 380 420 700 720 520S1080 230 1300 330V900H-100Z" fill="url(#hig-wall-wave)" opacity="0.9" />
      <path d="M-100 700C220 560 470 820 780 660S1100 480 1300 560V900H-100Z" fill="url(#hig-wall-wave2)" />
      <path d="M-60 420C240 260 520 560 800 400S1120 160 1280 230" fill="none" filter="url(#hig-wall-soft)" opacity="0.75" stroke="#e8fbf7" strokeWidth="16" />
      <path d="M-60 610C260 470 520 760 820 590S1120 380 1280 450" fill="none" filter="url(#hig-wall-soft)" opacity="0.45" stroke="#ffffff" strokeWidth="10" />
      <path d="M760 860C860 620 1020 560 1260 610" fill="none" filter="url(#hig-wall-glow)" opacity="0.55" stroke="#ff9a7a" strokeWidth="120" />
      <path d="M-40 300C120 220 220 330 360 250" fill="none" filter="url(#hig-wall-soft)" opacity="0.6" stroke="#9fe0d8" strokeWidth="26" />
    </svg>
  );
}

type Look = "clear" | "tinted";

const TILES: readonly { id: string; label: string; icon: IconName; area: string }[] = [
  { id: "rotation", label: "Orientation Lock", icon: "rotation-lock", area: "rot" },
  { id: "silent", label: "Silent Mode", icon: "bell", area: "bell" },
  { id: "flashlight", label: "Flashlight", icon: "flashlight", area: "torch" },
  { id: "timer", label: "Timer", icon: "timer", area: "timer" },
  { id: "camera", label: "Camera", icon: "camera", area: "cam" },
  { id: "record", label: "Screen Recording", icon: "record", area: "rec" },
];

const RADIOS: readonly { id: string; label: string; icon: IconName; tone: string }[] = [
  { id: "airplane", label: "Airplane Mode", icon: "airplane", tone: "orange" },
  { id: "cellular", label: "Cellular Data", icon: "antenna", tone: "green" },
  { id: "wifi", label: "Wi-Fi", icon: "wifi", tone: "blue" },
  { id: "bluetooth", label: "Bluetooth", icon: "bluetooth", tone: "blue" },
];

const MENU: readonly { label: string; icon: IconName }[] = [
  { label: "New Liquid Glass Design", icon: "person-circle" },
  { label: "UI Designer", icon: "star" },
  { label: "Studio", icon: "check-circle" },
];

const PEOPLE = [
  { initials: "AL", tone: "a" },
  { initials: "MK", tone: "b" },
  { initials: "JS", tone: "c" },
  { initials: "RV", tone: "d" },
] as const;

function GlassMenu({ variant }: { variant: "light" | "dark" }) {
  return (
    <ul aria-label={`Glass menu over a ${variant === "light" ? "pale" : "vivid"} background`} className={`hig-glass hig-menu is-${variant}`}>
      {MENU.map(({ label, icon }) => (
        <li key={label}>
          <Icon name={icon} size={20} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) {
  return (
    <label className="hig-toggle">
      <span>{label}</span>
      <button aria-checked={checked} aria-label={label} className="hig-switch" onClick={onChange} role="switch" type="button">
        <span aria-hidden="true" />
      </button>
    </label>
  );
}

export function AppleHigDossier({ renderTab }: DossierRendererProps) {
  const [look, setLook] = useState<Look>("clear");
  const [reduced, setReduced] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [refraction] = useState(supportsBackdropRefraction);
  const [on, setOn] = useState<Record<string, boolean>>({ rotation: true, cellular: true, wifi: true, bluetooth: true });
  const [focus, setFocus] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [brightness, setBrightness] = useState(62);
  const [volume, setVolume] = useState(38);

  const flip = (id: string) => setOn((current) => ({ ...current, [id]: !current[id] }));

  return (
    <div className="hig-dossier-layout" data-mode={look} data-theme="apple-hig">
      <RefractionFilter />
      <section
        aria-label="Liquid Glass reference scene"
        className="hig-scene hig-stage"
        data-contrast={contrast || undefined}
        data-reduced-transparency={reduced || undefined}
        data-refraction={(refraction && !reduced) || undefined}
      >
        <Wallpaper />

        <figure className="hig-device">
          <div className="hig-phone">
            <div className="hig-screen">
              <div aria-hidden="true" className="hig-status">
                <span className="hig-status-time">9:41</span>
                <span className="hig-island" />
                <span className="hig-status-icons">
                  <Icon name="antenna" size={15} />
                  <Icon name="wifi" size={15} />
                  <svg height="12" viewBox="0 0 27 12" width="25"><rect fill="none" height="11" rx="3.4" stroke="currentColor" strokeOpacity=".5" width="23" x=".5" y=".5" /><rect fill="currentColor" height="8" rx="2" width="17" x="2" y="2" /><path d="M25 4v4a2 2 0 0 0 0-4Z" fill="currentColor" opacity=".5" /></svg>
                </span>
              </div>

              <div className="hig-control-grid">
                <div aria-label="Connectivity" className="hig-glass hig-platter hig-radios" role="group">
                  {RADIOS.map(({ id, label, icon, tone }) => (
                    <button aria-label={label} aria-pressed={Boolean(on[id])} className={`hig-round is-${tone}`} key={id} onClick={() => flip(id)} type="button">
                      <Icon name={icon} size={22} />
                    </button>
                  ))}
                </div>

                <div aria-label="Now playing" className="hig-glass hig-platter hig-media" role="group">
                  <span aria-hidden="true" className="hig-cover" />
                  <span className="hig-media-text"><strong>Low Tide</strong><span>Marlow Sands</span></span>
                  <span className="hig-media-controls">
                    <button aria-label="Previous track" type="button"><Icon name="backward" size={20} /></button>
                    <button aria-label={playing ? "Pause" : "Play"} aria-pressed={playing} onClick={() => setPlaying((value) => !value)} type="button">
                      <Icon name={playing ? "pause" : "play"} size={22} />
                    </button>
                    <button aria-label="Next track" type="button"><Icon name="forward" size={20} /></button>
                  </span>
                </div>

                {TILES.slice(0, 2).map(({ id, label, icon, area }) => (
                  <button aria-label={label} aria-pressed={Boolean(on[id])} className="hig-glass hig-round hig-tile" key={id} onClick={() => flip(id)} style={{ gridArea: area }} type="button">
                    <Icon name={icon} />
                  </button>
                ))}

                <label className="hig-glass hig-slider" style={{ gridArea: "light" }}>
                  <span aria-hidden="true" className="hig-slider-fill" style={{ height: `${brightness}%` }} />
                  <Icon name="sun" size={26} />
                  <input aria-label="Brightness" max={100} min={0} onChange={(event) => setBrightness(Number(event.target.value))} type="range" value={brightness} />
                </label>
                <label className="hig-glass hig-slider" style={{ gridArea: "sound" }}>
                  <span aria-hidden="true" className="hig-slider-fill" style={{ height: `${volume}%` }} />
                  <Icon name="speaker-slash" size={26} />
                  <input aria-label="Volume" max={100} min={0} onChange={(event) => setVolume(Number(event.target.value))} type="range" value={volume} />
                </label>

                <button aria-label="Focus" aria-pressed={focus} className="hig-glass hig-focus" onClick={() => setFocus((value) => !value)} type="button">
                  <span aria-hidden="true" className="hig-focus-moon"><Icon name="moon" size={20} /></span>
                  <span>Focus</span>
                </button>

                {TILES.slice(2).map(({ id, label, icon, area }) => (
                  <button aria-label={label} aria-pressed={Boolean(on[id])} className="hig-glass hig-round hig-tile" key={id} onClick={() => flip(id)} style={{ gridArea: area }} type="button">
                    <Icon name={icon} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <figcaption>Clear glass controls over a detailed wallpaper. Try the toggles and the two sliders.</figcaption>
        </figure>

        <div className="hig-side">
          <figure className="hig-pair">
            <div className="hig-backdrop is-pale">
              <GlassMenu variant="light" />
            </div>
            <div className="hig-backdrop is-vivid">
              <GlassMenu variant="dark" />
            </div>
            <figcaption>The same menu over two backgrounds: the glass takes its color from what is behind it.</figcaption>
          </figure>

          <article aria-label="Project progress widget" className="hig-glass hig-widget">
            <div className="hig-widget-head">
              <span aria-hidden="true" className="hig-glass hig-app-mark">
                <svg height="30" viewBox="0 0 30 30" width="30"><circle cx="10" cy="10" fill="none" r="6" stroke="currentColor" strokeWidth="2.4" /><rect fill="none" height="12" rx="3" stroke="currentColor" strokeWidth="2.4" width="12" x="14" y="14" /><path d="M14 6h12M6 20v6" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" /></svg>
              </span>
              <div className="hig-widget-progress">
                <p><strong>75%</strong> Project progress</p>
                <span aria-hidden="true" className="hig-track"><span style={{ width: "75%" }} /></span>
              </div>
            </div>
            <div className="hig-widget-foot">
              <div>
                <p>Collaborators: 4</p>
                <ul aria-label="Collaborators" className="hig-people">
                  {PEOPLE.map(({ initials, tone }) => (
                    <li className={`is-${tone}`} key={initials}>{initials}</li>
                  ))}
                </ul>
              </div>
              <button className="hig-link" type="button">More details <Icon name="arrow-right" size={18} /></button>
            </div>
          </article>

          <div aria-label="Liquid Glass settings" className="hig-glass hig-settings" role="group">
            <div aria-label="Look" className="hig-segmented" role="group">
              {(["clear", "tinted"] as const).map((value) => (
                <button aria-pressed={look === value} key={value} onClick={() => setLook(value)} type="button">
                  {value === "clear" ? "Clear" : "Tinted"}
                </button>
              ))}
            </div>
            <Toggle checked={reduced} label="Reduce Transparency" onChange={() => setReduced((value) => !value)} />
            <Toggle checked={contrast} label="Increase Contrast" onChange={() => setContrast((value) => !value)} />
          </div>
        </div>
      </section>

      {renderTab("dossier-content-hig")}
    </div>
  );
}
