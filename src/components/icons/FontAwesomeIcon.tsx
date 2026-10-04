import { memo } from "react";
import arrowLeftSvg from "../../assets/icons/fontawesome/light/arrow-left.svg?raw";
import arrowRightSvg from "../../assets/icons/fontawesome/light/arrow-right.svg?raw";
import arrowUpRightFromSquareSvg from "../../assets/icons/fontawesome/light/arrow-up-right-from-square.svg?raw";
import arrowsRotateSvg from "../../assets/icons/fontawesome/light/arrows-rotate.svg?raw";
import barsFilterSvg from "../../assets/icons/fontawesome/light/bars-filter.svg?raw";
import bellSvg from "../../assets/icons/fontawesome/light/bell.svg?raw";
import bookOpenSvg from "../../assets/icons/fontawesome/light/book-open.svg?raw";
import buildingSvg from "../../assets/icons/fontawesome/light/building.svg?raw";
import chartLineSvg from "../../assets/icons/fontawesome/light/chart-line.svg?raw";
import checkSvg from "../../assets/icons/fontawesome/light/check.svg?raw";
import chevronDownSvg from "../../assets/icons/fontawesome/light/chevron-down.svg?raw";
import circleCheckSvg from "../../assets/icons/fontawesome/light/circle-check.svg?raw";
import circleExclamationSvg from "../../assets/icons/fontawesome/light/circle-exclamation.svg?raw";
import circleHalfStrokeSvg from "../../assets/icons/fontawesome/light/circle-half-stroke.svg?raw";
import circleInfoSvg from "../../assets/icons/fontawesome/light/circle-info.svg?raw";
import clockRotateLeftSvg from "../../assets/icons/fontawesome/light/clock-rotate-left.svg?raw";
import codeBranchSvg from "../../assets/icons/fontawesome/light/code-branch.svg?raw";
import compassSvg from "../../assets/icons/fontawesome/light/compass.svg?raw";
import cubeSvg from "../../assets/icons/fontawesome/light/cube.svg?raw";
import databaseSvg from "../../assets/icons/fontawesome/light/database.svg?raw";
import diagramProjectSvg from "../../assets/icons/fontawesome/light/diagram-project.svg?raw";
import downloadSvg from "../../assets/icons/fontawesome/light/download.svg?raw";
import eyeSvg from "../../assets/icons/fontawesome/light/eye.svg?raw";
import fileLinesSvg from "../../assets/icons/fontawesome/light/file-lines.svg?raw";
import flaskSvg from "../../assets/icons/fontawesome/light/flask.svg?raw";
import gearSvg from "../../assets/icons/fontawesome/light/gear.svg?raw";
import heartSvg from "../../assets/icons/fontawesome/light/heart.svg?raw";
import hourglassHalfSvg from "../../assets/icons/fontawesome/light/hourglass-half.svg?raw";
import layerGroupSvg from "../../assets/icons/fontawesome/light/layer-group.svg?raw";
import linkSvg from "../../assets/icons/fontawesome/light/link.svg?raw";
import listCheckSvg from "../../assets/icons/fontawesome/light/list-check.svg?raw";
import magnifyingGlassSvg from "../../assets/icons/fontawesome/light/magnifying-glass.svg?raw";
import magnifyingGlassChartSvg from "../../assets/icons/fontawesome/light/magnifying-glass-chart.svg?raw";
import minusSvg from "../../assets/icons/fontawesome/light/minus.svg?raw";
import penLineSvg from "../../assets/icons/fontawesome/light/pen-line.svg?raw";
import plusSvg from "../../assets/icons/fontawesome/light/plus.svg?raw";
import quoteLeftSvg from "../../assets/icons/fontawesome/light/quote-left.svg?raw";
import rocketSvg from "../../assets/icons/fontawesome/light/rocket.svg?raw";
import routeSvg from "../../assets/icons/fontawesome/light/route.svg?raw";
import scaleBalancedSvg from "../../assets/icons/fontawesome/light/scale-balanced.svg?raw";
import serverSvg from "../../assets/icons/fontawesome/light/server.svg?raw";
import shieldSvg from "../../assets/icons/fontawesome/light/shield.svg?raw";
import slidersSvg from "../../assets/icons/fontawesome/light/sliders.svg?raw";
import sparklesSvg from "../../assets/icons/fontawesome/light/sparkles.svg?raw";
import squarePlusSvg from "../../assets/icons/fontawesome/light/square-plus.svg?raw";
import tableColumnsSvg from "../../assets/icons/fontawesome/light/table-columns.svg?raw";
import timelineSvg from "../../assets/icons/fontawesome/light/timeline.svg?raw";
import triangleExclamationSvg from "../../assets/icons/fontawesome/light/triangle-exclamation.svg?raw";
import userSvg from "../../assets/icons/fontawesome/light/user.svg?raw";
import usersSvg from "../../assets/icons/fontawesome/light/users.svg?raw";
import xmarkSvg from "../../assets/icons/fontawesome/light/xmark.svg?raw";

const fontAwesomeIcons = {
  "arrow-left": arrowLeftSvg,
  "arrow-right": arrowRightSvg,
  "arrow-up-right-from-square": arrowUpRightFromSquareSvg,
  "arrows-rotate": arrowsRotateSvg,
  "bars-filter": barsFilterSvg,
  bell: bellSvg,
  "book-open": bookOpenSvg,
  building: buildingSvg,
  "chart-line": chartLineSvg,
  check: checkSvg,
  "chevron-down": chevronDownSvg,
  "circle-check": circleCheckSvg,
  "circle-exclamation": circleExclamationSvg,
  "circle-half-stroke": circleHalfStrokeSvg,
  "circle-info": circleInfoSvg,
  "clock-rotate-left": clockRotateLeftSvg,
  "code-branch": codeBranchSvg,
  compass: compassSvg,
  cube: cubeSvg,
  database: databaseSvg,
  "diagram-project": diagramProjectSvg,
  download: downloadSvg,
  eye: eyeSvg,
  "file-lines": fileLinesSvg,
  flask: flaskSvg,
  gear: gearSvg,
  heart: heartSvg,
  "hourglass-half": hourglassHalfSvg,
  "layer-group": layerGroupSvg,
  link: linkSvg,
  "list-check": listCheckSvg,
  "magnifying-glass": magnifyingGlassSvg,
  "magnifying-glass-chart": magnifyingGlassChartSvg,
  minus: minusSvg,
  "pen-line": penLineSvg,
  plus: plusSvg,
  "quote-left": quoteLeftSvg,
  rocket: rocketSvg,
  route: routeSvg,
  "scale-balanced": scaleBalancedSvg,
  server: serverSvg,
  shield: shieldSvg,
  sliders: slidersSvg,
  sparkles: sparklesSvg,
  "square-plus": squarePlusSvg,
  "table-columns": tableColumnsSvg,
  timeline: timelineSvg,
  "triangle-exclamation": triangleExclamationSvg,
  user: userSvg,
  users: usersSvg,
  xmark: xmarkSvg,
} as const;

export type FontAwesomeIconName = keyof typeof fontAwesomeIcons;

type FontAwesomeIconProps = {
  className?: string;
  name: FontAwesomeIconName;
  size?: number;
};

const injectedSvgAttrs = ' width="100%" height="100%" focusable="false" aria-hidden="true"';

// One markup object per icon: React keeps the existing svg node across re-renders,
// so a click that lands on an icon is never lost to a node swap.
const markupByName = new Map<FontAwesomeIconName, { __html: string }>();

function getMarkup(name: FontAwesomeIconName) {
  let markup = markupByName.get(name);

  if (!markup) {
    markup = { __html: fontAwesomeIcons[name].replace("<svg", `<svg${injectedSvgAttrs}`) };
    markupByName.set(name, markup);
  }

  return markup;
}

export const FontAwesomeIcon = memo(function FontAwesomeIcon({ className, name, size = 16 }: FontAwesomeIconProps) {
  return (
    <span
      aria-hidden="true"
      className={className ? `fa-icon ${className}` : "fa-icon"}
      dangerouslySetInnerHTML={getMarkup(name)}
      style={{ height: size, width: size }}
    />
  );
});
