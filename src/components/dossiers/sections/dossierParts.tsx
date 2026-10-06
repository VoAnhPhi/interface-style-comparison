import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  getClaimTypeAnchorId,
  type ClaimType,
  type ResearchStyle,
} from "../../../domain/research";
import { getMethodologyRoute } from "../../../routing/routes";

export function MethodologyLink({ anchorId, children }: { anchorId: string; children: ReactNode }) {
  return (
    <Link className="normalized-method-link" to={getMethodologyRoute(anchorId)}>
      {children}
    </Link>
  );
}

export function ClaimTypeLink({ claimType }: { claimType: ClaimType }) {
  return <MethodologyLink anchorId={getClaimTypeAnchorId(claimType)}>{CLAIM_TYPE_LABELS[claimType]}</MethodologyLink>;
}

export function ClaimNote({ claimId, researchStyle }: { claimId: string; researchStyle: ResearchStyle }) {
  const claim = researchStyle.claims.find(({ id }) => id === claimId);

  if (!claim) return null;

  return (
    <small className="normalized-claim-note">
      Claim type: <ClaimTypeLink claimType={claim.claimType} />
    </small>
  );
}

export function DetailList({ label, values }: { label: string; values: readonly string[] }) {
  if (values.length === 0) return null;

  return (
    <div className="dossier-detail-list">
      <strong>{label}</strong>
      <ul className="normalized-list">
        {values.map((value) => <li key={value}>{value}</li>)}
      </ul>
    </div>
  );
}

/** Allows a line break after "/" and "," so token values and paths never break inside a word. */
export function BreakableText({ value }: { value: string }) {
  return value.split(/(?<=[/,])/).map((part, index) => (
    <span key={index}>
      {part}
      <wbr />
    </span>
  ));
}

/** A name such as "E-commerce" never breaks at its hyphen; names still wrap between words. */
export function UnbrokenName({ name }: { name: string }) {
  return name.split(/(\s+)/).map((part, index) =>
    part.includes("-") ? <span className="nowrap" key={index}>{part}</span> : part,
  );
}
