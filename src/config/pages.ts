/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "aufnahmeantrag": {
    "slug": "aufnahmeantrag",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [],
    "creates": [
      {
        "role": "main",
        "entity": "aufnahmeantrag",
        "fields": [
          {
            "key": "anrede",
            "required": true
          },
          {
            "key": "titel",
            "required": false
          },
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "geburtsname",
            "required": false
          },
          {
            "key": "geburtsdatum",
            "required": true
          },
          {
            "key": "geburtsort",
            "required": false
          },
          {
            "key": "staatsangehoerigkeit",
            "required": false
          },
          {
            "key": "beruf",
            "required": false
          },
          {
            "key": "strasse",
            "required": true
          },
          {
            "key": "hausnummer",
            "required": true
          },
          {
            "key": "adresszusatz",
            "required": false
          },
          {
            "key": "plz",
            "required": true
          },
          {
            "key": "ort",
            "required": true
          },
          {
            "key": "ortsteil",
            "required": false
          },
          {
            "key": "telefon_privat",
            "required": false
          },
          {
            "key": "telefon_mobil",
            "required": false
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "mitgliedsart",
            "required": true
          },
          {
            "key": "eintrittsdatum",
            "required": true
          },
          {
            "key": "abteilungen",
            "required": false
          },
          {
            "key": "fruehere_mitgliedschaften",
            "required": false
          },
          {
            "key": "beitragszahlung",
            "required": true
          },
          {
            "key": "kontoinhaber",
            "required": true
          },
          {
            "key": "iban",
            "required": true
          },
          {
            "key": "bic",
            "required": false
          },
          {
            "key": "bankname",
            "required": false
          },
          {
            "key": "sepa_mandat",
            "required": true
          },
          {
            "key": "erziehungsberechtigter_name",
            "required": false,
            "when": {
              "field": "mitgliedsart",
              "values": [
                "jugendlicher"
              ],
              "op": "in"
            }
          },
          {
            "key": "erziehungsberechtigter_telefon",
            "required": false,
            "when": {
              "field": "mitgliedsart",
              "values": [
                "jugendlicher"
              ],
              "op": "in"
            }
          },
          {
            "key": "spielerpass_vorhanden",
            "required": false
          },
          {
            "key": "passnummer",
            "required": false,
            "when": {
              "field": "spielerpass_vorhanden",
              "values": [
                "true"
              ],
              "op": "in"
            }
          },
          {
            "key": "aerztliche_bedenken",
            "required": false
          },
          {
            "key": "kleidergroesse",
            "required": false
          },
          {
            "key": "notfall_name",
            "required": true
          },
          {
            "key": "notfall_telefon",
            "required": true
          },
          {
            "key": "einverstaendnis_fotos",
            "required": false
          },
          {
            "key": "einverstaendnis_datenschutz",
            "required": true
          },
          {
            "key": "einverstaendnis_satzung",
            "required": true
          },
          {
            "key": "erfahren_ueber",
            "required": false
          },
          {
            "key": "bemerkungen",
            "required": false
          },
          {
            "key": "unterschrift",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": null,
        "customBlocks": [
          {
            "id": "unterschrift_feld",
            "kind": "input",
            "binds": "aufnahmeantrag.unterschrift",
            "fields": [],
            "uses": [],
            "place": "after"
          }
        ]
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {},
    "choices": []
  }
};
