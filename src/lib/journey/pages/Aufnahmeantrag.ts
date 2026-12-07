/**
 * useAufnahmeantragPage — the workings of the public page „aufnahmeantrag“, generated from the plan.
 *
 * Neue Mitglieder füllen den Aufnahmeantrag online aus, mit allen Angaben des Papierformulars. Das SEPA-Feld trägt den vorgegebenen Wortlaut. Name und Telefon des Erziehungsberechtigten werden nur bei der Mitgliedsart Jugendlicher abgefragt, die Passnummer nur bei vorhandenem Spielerpass. Am Ende unterschreiben sie mit dem Finger.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useAufnahmeantragPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const AufnahmeantragSlug = 'aufnahmeantrag';

export type AufnahmeantragState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type AufnahmeantragFactKey = never;

export interface AufnahmeantragFact {
  key: AufnahmeantragFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface AufnahmeantragPage {
  state: AufnahmeantragState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: AufnahmeantragFact[];
  fact(key: AufnahmeantragFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: AufnahmeantragFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = true;

export function useAufnahmeantragPage(): AufnahmeantragPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(AufnahmeantragSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[AufnahmeantragSlug], linkedId: base.linkedId, draftKey: AufnahmeantragSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  const state: AufnahmeantragState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, null),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
