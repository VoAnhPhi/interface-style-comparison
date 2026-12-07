import { useState } from "react";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import type { DossierRendererProps } from "../types";

/*
 * A Carbon-like operations screen. It is a teaching specimen in plain CSS, not
 * Carbon's own components: a UI shell, gray layers instead of shadows, a data
 * table with the 40px default and 32px compact rows, an inline notification,
 * and a form tile. The theme switcher changes token values, never token names,
 * which is the point Carbon's Themes page makes.
 */

const THEMES = [
  { id: "white", label: "White" },
  { id: "g10", label: "Gray 10" },
  { id: "g90", label: "Gray 90" },
  { id: "g100", label: "Gray 100" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

/** The values each token takes per theme, as the layer board prints them. */
const LAYER_VALUES: Record<ThemeId, readonly [string, string, string]> = {
  white: ["#ffffff", "#f4f4f4", "#ffffff"],
  g10: ["#f4f4f4", "#ffffff", "#f4f4f4"],
  g90: ["#262626", "#393939", "#525252"],
  g100: ["#161616", "#262626", "#393939"],
};

const DENSITIES = [
  { id: "md", label: "40px", detail: "Default" },
  { id: "sm", label: "32px", detail: "Compact" },
] as const;

type DensityId = (typeof DENSITIES)[number]["id"];

const NAV_ITEMS = [
  { label: "Overview", icon: "chart-line" },
  { label: "Workloads", icon: "server" },
  { label: "Databases", icon: "database" },
  { label: "Access", icon: "shield" },
  { label: "Settings", icon: "gear" },
] as const;

const WORKLOADS = [
  { id: "wl-2041", name: "billing-api", region: "eu-de", status: "Running", tone: "green", cpu: "42%" },
  { id: "wl-2042", name: "ledger-sync", region: "us-south", status: "Degraded", tone: "red", cpu: "91%" },
  { id: "wl-2043", name: "report-batch", region: "eu-gb", status: "Scheduled", tone: "blue", cpu: "0%" },
  { id: "wl-2044", name: "audit-stream", region: "jp-tok", status: "Running", tone: "green", cpu: "37%" },
  { id: "wl-2045", name: "search-index", region: "us-east", status: "Stopped", tone: "gray", cpu: "0%" },
] as const;

const SPACING = [
  ["01", 2],
  ["03", 8],
  ["05", 16],
  ["06", 24],
  ["07", 32],
  ["09", 48],
] as const;

const TYPE_SCALE = [
  ["heading-04", "28px / 36px", "Workloads"],
  ["heading-03", "20px / 28px", "Region health"],
  ["body-01", "14px / 20px", "Scale a workload without downtime."],
  ["label-01", "12px / 16px", "Helper and label text"],
] as const;

export function IbmCarbonDossier({ renderTab }: DossierRendererProps) {
  const [theme, setTheme] = useState<ThemeId>("white");
  const [density, setDensity] = useState<DensityId>("md");
  const [activeNav, setActiveNav] = useState("Workloads");
  const [activeTab, setActiveTab] = useState("All");
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(["wl-2042"]));
  const [noticeOpen, setNoticeOpen] = useState(true);
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  const allSelected = selected.size === WORKLOADS.length;
  const toggleRow = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(WORKLOADS.map(({ id }) => id)));
  const nameInvalid = touched && name.trim().length === 0;
  const layers = LAYER_VALUES[theme];

  return (
    <div className="carbon-dossier-layout" data-carbon-theme={theme}>
      <div className="carbon-scene carbon-theme-bar">
        <span className="carbon-theme-bar-label" id="carbon-theme-label">Theme</span>
        <div aria-labelledby="carbon-theme-label" className="carbon-switcher" role="group">
          {THEMES.map(({ id, label }) => (
            <button aria-pressed={theme === id} key={id} onClick={() => setTheme(id)} type="button">
              {label}
            </button>
          ))}
        </div>
        <p>Token names stay the same in every theme; only their values change.</p>
      </div>

      <section aria-labelledby="carbon-shell-title" className="carbon-scene carbon-shell">
        <header className="carbon-header">
          <button aria-label="Open menu" className="carbon-header-menu" type="button">
            <FontAwesomeIcon name="table-columns" size={16} />
          </button>
          <strong className="carbon-header-name" id="carbon-shell-title">
            <span>Northwind</span> Fleet Console
          </strong>
          <nav aria-label="Product" className="carbon-header-nav">
            <a aria-current="page" href="#carbon-workloads">Workloads</a>
            <a href="#carbon-workloads">Catalog</a>
            <a href="#carbon-workloads">Docs</a>
          </nav>
          <div className="carbon-header-actions">
            <button aria-label="Search" type="button"><FontAwesomeIcon name="magnifying-glass" size={16} /></button>
            <button aria-label="Notifications" type="button"><FontAwesomeIcon name="bell" size={16} /></button>
            <button aria-label="Account" type="button"><FontAwesomeIcon name="user" size={16} /></button>
          </div>
        </header>

        <div className="carbon-body">
          <nav aria-label="Console sections" className="carbon-sidenav">
            {NAV_ITEMS.map(({ label, icon }) => (
              <button
                aria-current={activeNav === label ? "page" : undefined}
                key={label}
                onClick={() => setActiveNav(label)}
                type="button"
              >
                <FontAwesomeIcon name={icon} size={16} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="carbon-main" id="carbon-workloads">
            <ol aria-label="Breadcrumb" className="carbon-breadcrumb">
              <li><a href="#carbon-workloads">Fleet</a></li>
              <li><a href="#carbon-workloads">eu-de</a></li>
            </ol>
            <h3 className="carbon-page-title">{activeNav}</h3>

            <div className="carbon-tabs" role="group" aria-label="Workload filter">
              {["All", "Running", "Needs attention"].map((tab) => (
                <button aria-pressed={activeTab === tab} key={tab} onClick={() => setActiveTab(tab)} type="button">
                  {tab}
                </button>
              ))}
            </div>

            {noticeOpen ? (
              <div className="carbon-notification" role="status">
                <FontAwesomeIcon name="triangle-exclamation" size={18} />
                <p>
                  <strong>ledger-sync is degraded.</strong> CPU has stayed above 90% for 12 minutes. Scale it or move traffic to us-east.
                </p>
                <button aria-label="Dismiss notification" onClick={() => setNoticeOpen(false)} type="button">
                  <FontAwesomeIcon name="xmark" size={16} />
                </button>
              </div>
            ) : null}

            <div className="carbon-table-wrap" data-density={density}>
              {selected.size > 0 ? (
                <div className="carbon-batch-bar">
                  <span>{selected.size} {selected.size === 1 ? "item" : "items"} selected</span>
                  <button type="button">Restart</button>
                  <button type="button">Scale</button>
                  <button onClick={() => setSelected(new Set())} type="button">Cancel</button>
                </div>
              ) : (
                <div className="carbon-toolbar">
                  <label className="carbon-toolbar-search">
                    <FontAwesomeIcon name="magnifying-glass" size={14} />
                    <span className="sr-only">Search workloads</span>
                    <input placeholder="Search workloads" type="search" />
                  </label>
                  <button className="carbon-button is-primary" type="button">
                    Add workload <FontAwesomeIcon name="plus" size={14} />
                  </button>
                </div>
              )}

              <div className="carbon-table-scroll">
                <table className="carbon-table">
                  <caption className="sr-only">Workloads in eu-de</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="carbon-cell-check">
                        <input aria-label="Select all rows" checked={allSelected} onChange={toggleAll} type="checkbox" />
                      </th>
                      <th scope="col">Name</th>
                      <th scope="col">ID</th>
                      <th scope="col">Region</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="carbon-cell-num">CPU</th>
                    </tr>
                  </thead>
                  <tbody>
                    {WORKLOADS.map((row) => (
                      <tr data-selected={selected.has(row.id) || undefined} key={row.id}>
                        <td className="carbon-cell-check">
                          <input aria-label={`Select ${row.name}`} checked={selected.has(row.id)} onChange={() => toggleRow(row.id)} type="checkbox" />
                        </td>
                        <td>{row.name}</td>
                        <td className="carbon-cell-mono">{row.id}</td>
                        <td>{row.region}</td>
                        <td><span className={`carbon-tag is-${row.tone}`}>{row.status}</span></td>
                        <td className="carbon-cell-num carbon-cell-mono">{row.cpu}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="carbon-table-footer">
                <span id="carbon-density-label">Row height</span>
                <div aria-labelledby="carbon-density-label" className="carbon-switcher is-small" role="group">
                  {DENSITIES.map(({ id, label, detail }) => (
                    <button aria-pressed={density === id} key={id} onClick={() => setDensity(id)} type="button">
                      {label} <span>{detail}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="carbon-scene carbon-board">
        <section aria-labelledby="carbon-layers-title" className="carbon-tile carbon-layers">
          <h3 id="carbon-layers-title">Layers, not shadows</h3>
          <p>Each surface is one step from the one beneath it.</p>
          <div className="carbon-layer-stack">
            <div className="carbon-layer is-background">
              <code>$background</code><span>{layers[0]}</span>
              <div className="carbon-layer is-01">
                <code>$layer-01</code><span>{layers[1]}</span>
                <div className="carbon-layer is-02">
                  <code>$layer-02</code><span>{layers[2]}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <form
          aria-labelledby="carbon-form-title"
          className="carbon-tile carbon-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTouched(true);
          }}
        >
          <h3 id="carbon-form-title">Scale workload</h3>
          <div className={`carbon-field${nameInvalid ? " is-invalid" : ""}`}>
            <label htmlFor="carbon-field-name">Instance group name</label>
            <div className="carbon-field-control">
              <input
                aria-describedby="carbon-field-name-help"
                aria-invalid={nameInvalid || undefined}
                id="carbon-field-name"
                onBlur={() => setTouched(true)}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. ledger-sync-b"
                value={name}
              />
              {nameInvalid ? <FontAwesomeIcon name="circle-exclamation" size={16} /> : null}
            </div>
            <small id="carbon-field-name-help">{nameInvalid ? "Enter a name for the new group." : "Lowercase letters, numbers, and hyphens."}</small>
          </div>
          <div className="carbon-field">
            <label htmlFor="carbon-field-size">Instances</label>
            <div className="carbon-field-control is-select">
              <select defaultValue="4" id="carbon-field-size">
                <option value="2">2</option>
                <option value="4">4</option>
                <option value="8">8</option>
              </select>
              <FontAwesomeIcon name="chevron-down" size={14} />
            </div>
          </div>
          <div className="carbon-form-actions">
            <button className="carbon-button is-secondary" onClick={() => { setName(""); setTouched(false); }} type="button">Cancel</button>
            <button className="carbon-button is-primary" type="submit">Scale</button>
          </div>
        </form>

        <section aria-labelledby="carbon-scale-title" className="carbon-tile carbon-scales">
          <h3 id="carbon-scale-title">2x Grid and productive type</h3>
          <ul aria-label="Spacing tokens" className="carbon-spacing">
            {SPACING.map(([step, px]) => (
              <li key={step}>
                <code>$spacing-{step}</code>
                <i aria-hidden="true" style={{ width: `${px}px` }} />
                <span>{px}px</span>
              </li>
            ))}
          </ul>
          <ul aria-label="Productive type scale" className="carbon-type">
            {TYPE_SCALE.map(([token, size, sample]) => (
              <li className={`is-${token}`} key={token}>
                <span>{sample}</span>
                <code>{token} · {size}</code>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {renderTab("dossier-content-carbon")}
    </div>
  );
}
