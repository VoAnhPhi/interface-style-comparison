import { Link } from "react-router";
import type { ResearchStyle } from "../../domain/research";
import { getStyleRoute } from "../../routing/routes";

/** Links to catalog dossiers; unknown ids are skipped rather than invented. */
export function StyleChips({
  emptyText,
  styleIds,
  stylesById,
}: {
  emptyText: string;
  styleIds: readonly string[];
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const styles = styleIds
    .map((id) => stylesById.get(id))
    .filter((style): style is ResearchStyle => style !== undefined);

  if (styles.length === 0) {
    return <p className="evo-chips-empty">{emptyText}</p>;
  }

  return (
    <ul className="evo-chips">
      {styles.map((style) => (
        <li key={style.id}>
          <Link className="evo-chip" to={getStyleRoute(style.slug)}>
            {style.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
