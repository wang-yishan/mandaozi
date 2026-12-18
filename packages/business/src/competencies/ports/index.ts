import type { CompetencyEvidence, CompetencyMastery } from "../types";

/**
 * Port: persistence boundary for competency mastery.
 * Infrastructure (Drizzle/Supabase/mobile SQLite) implements this.
 */
export interface CompetencyMasteryStore {
  get(userId: string, competencyId: string): Promise<CompetencyMastery | null>;
  listByUser(userId: string): Promise<CompetencyMastery[]>;
  save(mastery: CompetencyMastery): Promise<void>;
}

/**
 * Port: applies evidence and persists the result atomically.
 * Web DB repo implements this; mobile can provide its own.
 */
export interface CompetencyEvidenceApplier {
  applyAndPersist(evidence: CompetencyEvidence): Promise<CompetencyMastery>;
}
