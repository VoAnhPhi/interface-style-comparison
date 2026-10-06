import { getVersionFieldAnchorId, type ResearchStyle } from "../../../domain/research";
import { Disclosure } from "../../research/Disclosure";
import { countLabel } from "../dossierSections";
import { ClaimNote, MethodologyLink } from "./dossierParts";

/** The definition answers "what is it"; principles and signals wait one press away. */
export function DossierOverview({ researchStyle }: { researchStyle: ResearchStyle }) {
  const summary = `${countLabel(researchStyle.principles.length, "principle")}, ${countLabel(
    researchStyle.distinguishingSignals.length,
    "signal",
  )}`;

  return (
    <article className="normalized-card normalized-card-featured">
      <p className="dossier-lede">{researchStyle.definition.text}</p>
      <ClaimNote claimId={researchStyle.definition.claimId} researchStyle={researchStyle} />
      <Disclosure
        className="dossier-row dossier-row-inline"
        memoryKey={`${researchStyle.id}:overview:principles`}
        summary={<span className="dossier-row-label">{summary}</span>}
      >
        <div className="dossier-overview-lists">
          <div>
            <span className="normalized-card-kicker">Core philosophy</span>
            <ul className="normalized-list">
              {researchStyle.principles.map((principle) => (
                <li key={principle.id}>{principle.text}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="normalized-card-kicker">What makes it distinct</span>
            <ul className="normalized-list">
              {researchStyle.distinguishingSignals.map((signal) => (
                <li key={signal.id}>{signal.text}</li>
              ))}
            </ul>
          </div>
        </div>
        <small className="dossier-updated">
          <MethodologyLink anchorId={getVersionFieldAnchorId("updatedAt")}>Updated</MethodologyLink>{" "}
          {researchStyle.version.updatedAt}
        </small>
      </Disclosure>
    </article>
  );
}
