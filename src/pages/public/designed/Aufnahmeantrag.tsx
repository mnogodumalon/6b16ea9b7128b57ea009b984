// Generated from the plan — the page „aufnahmeantrag“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useAufnahmeantragPage } from '@/lib/journey/pages/Aufnahmeantrag';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function Aufnahmeantrag() {
  return <DesignedPage slug="aufnahmeantrag" blocks={PAGE_BLOCKS['aufnahmeantrag']} page={useAufnahmeantragPage()} draw={DRAW} />;
}
