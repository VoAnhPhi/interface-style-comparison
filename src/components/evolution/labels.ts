import type {
  EvolutionTransitionKind,
  StyleClassification,
  StyleRelationshipType,
} from "../../domain/research";
import type { FontAwesomeIconName } from "../icons/FontAwesomeIcon";

export const TRANSITION_KIND_DETAILS: Record<EvolutionTransitionKind, {
  label: string;
  description: string;
  icon: FontAwesomeIconName;
}> = {
  reaction: {
    label: "Reaction",
    description: "A movement defined itself against an earlier one.",
    icon: "arrows-rotate",
  },
  influence: {
    label: "Influence",
    description: "An earlier movement shaped a later one without being rejected.",
    icon: "arrow-right",
  },
  revival: {
    label: "Revival",
    description: "An older idea returned in a new context.",
    icon: "clock-rotate-left",
  },
  parallel: {
    label: "Parallel",
    description: "Two movements developed side by side.",
    icon: "table-columns",
  },
  convergence: {
    label: "Convergence",
    description: "Several movements combined into a new default.",
    icon: "code-branch",
  },
};

/** Reads as a sentence: "<source> influenced by <target>". */
export const RELATIONSHIP_PHRASES: Record<StyleRelationshipType, string> = {
  "influenced-by": "influenced by",
  influenced: "influenced",
  "reacted-against": "reacted against",
  "related-to": "related to",
  "shares-principles-with": "shares principles with",
  "often-combined-with": "often combined with",
  revives: "revives",
  "revived-by": "revived by",
  "evolved-alongside": "evolved alongside",
};

export type RelationshipFamily = "influence" | "reaction" | "revival" | "affinity";

export const RELATIONSHIP_FAMILY_BY_TYPE: Record<StyleRelationshipType, RelationshipFamily> = {
  "influenced-by": "influence",
  influenced: "influence",
  "reacted-against": "reaction",
  revives: "revival",
  "revived-by": "revival",
  "related-to": "affinity",
  "shares-principles-with": "affinity",
  "often-combined-with": "affinity",
  "evolved-alongside": "affinity",
};

export const RELATIONSHIP_FAMILY_DETAILS: Record<RelationshipFamily, {
  label: string;
  description: string;
}> = {
  influence: {
    label: "Influence",
    description: "Solid line",
  },
  reaction: {
    label: "Reaction",
    description: "Long dashes",
  },
  revival: {
    label: "Revival",
    description: "Dash and dot",
  },
  affinity: {
    label: "Affinity",
    description: "Dotted line, not causal",
  },
};

export const RELATIONSHIP_FAMILIES = [
  "influence",
  "reaction",
  "revival",
  "affinity",
] as const satisfies readonly RelationshipFamily[];

/** Meanings from Spec 3 Domain Vocabulary, section 1. */
export const CLASSIFICATION_GUIDE: Record<StyleClassification, {
  meaning: string;
  examples: string;
  icon: FontAwesomeIconName;
}> = {
  "interface-direction": {
    meaning: "A relatively complete direction for organizing an interface.",
    examples: "Modern SaaS, Enterprise/Admin, Minimal, Editorial/Portfolio",
    icon: "compass",
  },
  "visual-aesthetic": {
    meaning: "A visual treatment that can be layered onto more than one interface type.",
    examples: "Glassmorphism, Neumorphism, Claymorphism, Neo-brutalism, Dark Futuristic",
    icon: "sparkles",
  },
  "design-language": {
    meaning: "A structured system of principles, components, and interaction behavior.",
    examples: "Material, Fluent",
    icon: "layer-group",
  },
  "historical-movement": {
    meaning: "A historically meaningful movement or period in interface design.",
    examples: "Skeuomorphism, Flat Design, Web 2.0, Frutiger Aero",
    icon: "clock-rotate-left",
  },
  "interface-pattern": {
    meaning: "A reusable layout or composition pattern that is not a complete style.",
    examples: "Bento Grid, Split Hero, Dashboard Card Grid, Aurora Gradient, Sidebar Workspace",
    icon: "table-columns",
  },
};
