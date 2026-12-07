// Auto-generated. Per-entity form-enhancements config for "Aufnahmeantrag".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["anrede", {"row": ["titel", "vorname"], "cols": "1fr 2fr"}, {"row": ["nachname", "geburtsname"], "cols": "1fr 1fr"}, {"row": ["geburtsdatum", "geburtsort"], "cols": "1fr 1fr"}, {"row": ["staatsangehoerigkeit", "beruf"], "cols": "1fr 1fr"}, {"row": ["strasse", "hausnummer"], "cols": "2fr 1fr"}, "adresszusatz", {"row": ["plz", "ort"], "cols": "1fr 2fr"}, "ortsteil", {"row": ["telefon_privat", "telefon_mobil"], "cols": "1fr 1fr"}, "email", "mitgliedsart", "eintrittsdatum", "abteilungen", "beitragszahlung", "kontoinhaber", {"row": ["iban", "bic"], "cols": "2fr 1fr"}, "bankname", "sepa_mandat", {"row": ["notfall_name", "notfall_telefon"], "cols": "1fr 1fr"}, {"row": ["erziehungsberechtigter_name", "erziehungsberechtigter_telefon"], "cols": "1fr 1fr"}, {"row": ["spielerpass_vorhanden", "passnummer"], "cols": "1fr 1fr"}, "kleidergroesse", "erfahren_ueber", "einverstaendnis_datenschutz", "einverstaendnis_satzung", "einverstaendnis_fotos", "fruehere_mitgliedschaften", "aerztliche_bedenken", "bemerkungen"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
