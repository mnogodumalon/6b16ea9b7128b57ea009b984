import { useMemo, useState } from 'react';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { IconSearch, IconStethoscope, IconUserHeart, IconInbox, IconAlertTriangle, IconChevronRight } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import type { Aufnahmeantrag } from '@/types/app';
import { formatDate, lookupKeys } from '@/lib/formatters';
import { tx, appLabel, dateFnsLocale } from '@/i18n';
import { useClock, gruss, namen } from '@/lib/polish';
import { countOf } from '@/config/plan';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { HeroBanner } from '@/components/HeroBanner';
import { Input } from '@/components/ui/input';
import { ChartWidget, type ChartRow, type ChartSegment } from '@/components/widgets/ChartWidget';
import { AufnahmeantragQr } from '@/components/widgets/JoinQr';

type Filter = 'all' | 'neu' | 'jugend' | 'bedenken' | 'sepa';

const fullName = (r: Aufnahmeantrag) => `${r.fields.vorname ?? ''} ${r.fields.nachname ?? ''}`.trim() || '—';
const hasConcern = (r: Aufnahmeantrag) => !!r.fields.aerztliche_bedenken?.trim();
const isYouth = (r: Aufnahmeantrag) => r.fields.mitgliedsart?.key === 'jugendlicher';
const noSepa = (r: Aufnahmeantrag) => !r.fields.sepa_mandat;

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { aufnahmeantrag } = data;
  const crud = useEntityCrud(data);
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<ChartSegment<Aufnahmeantrag> | null>(null);

  const sorted = useMemo(
    () => [...aufnahmeantrag].sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? '')),
    [aufnahmeantrag],
  );
  const isNew = (r: Aufnahmeantrag) => {
    if (!r.createdat) return false;
    return differenceInCalendarDays(clock, parseISO(r.createdat)) <= 7;
  };

  const neu = sorted.filter(isNew);
  const jugend = sorted.filter(isYouth);
  const bedenken = sorted.filter(hasConcern);
  const ohneSepa = sorted.filter(noSepa);

  const rows = useMemo<ChartRow<Aufnahmeantrag>[]>(
    () => aufnahmeantrag.map(r => ({ id: `aufnahmeantrag:${r.record_id}`, data: r })),
    [aufnahmeantrag],
  );

  const q = query.trim().toLowerCase();
  const visible = sorted.filter(r => {
    if (filter === 'neu' && !isNew(r)) return false;
    if (filter === 'jugend' && !isYouth(r)) return false;
    if (filter === 'bedenken' && !hasConcern(r)) return false;
    if (filter === 'sepa' && !noSepa(r)) return false;
    if (sel && !sel.test({ id: `aufnahmeantrag:${r.record_id}`, data: r })) return false;
    if (!q) return true;
    const hay = [fullName(r), r.fields.email, r.fields.ort, r.fields.plz, r.fields.nachname]
      .filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  });

  const toggle = (f: Filter) => setFilter(cur => (cur === f ? 'all' : f));
  const abtLabels = (r: Aufnahmeantrag) => (r.fields.abteilungen ?? []).map(v => v.label).join(', ');

  const total = aufnahmeantrag.length;
  const context = (() => {
    if (total === 0) return tx('Noch ist kein Aufnahmeantrag eingegangen — teile den Antragslink mit neuen Mitgliedern.');
    const latest = sorted.slice(0, 3).map(fullName);
    if (neu.length > 0) return tx`Neu eingegangen: ${namen(neu.slice(0, 3).map(fullName))} — bitte prüfen.`;
    return tx`Zuletzt eingegangen: ${namen(latest)}.`;
  })();

  const hero = bedenken.length > 0 && filter !== 'bedenken' ? (
    <HeroBanner
      icon={<IconAlertTriangle size={18} />}
      action={{ label: tx('Anträge ansehen'), onClick: () => setFilter('bedenken') }}
    >
      <b>{namen(bedenken.slice(0, 3).map(fullName))}</b> {tx('haben ärztliche Bedenken angegeben — bitte vor der Aufnahme prüfen.')}
    </HeroBanner>
  ) : undefined;

  const statusWords = (r: Aufnahmeantrag) => (
    <>
      {hasConcern(r) && <span className="font-medium text-destructive">{tx('Ärztliche Bedenken')}</span>}
      {hasConcern(r) && ' · '}
      {isYouth(r) && <span className="font-medium text-amber-600">{tx('Erziehungsberechtigte/r')}{r.fields.erziehungsberechtigter_name ? `: ${r.fields.erziehungsberechtigter_name}` : ''}</span>}
    </>
  );

  const table = (
    <div className="rounded-[27px] bg-card shadow-lg overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 pt-5 pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {tx('Eingegangene Anträge')} · {visible.length}
        </h2>
        <div className="relative ml-auto w-full sm:w-72 min-w-0">
          <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={tx('Name, E-Mail oder Ort suchen …')}
            className="pl-9"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="px-5 pb-8 pt-4 text-center text-sm text-muted-foreground">
          <IconInbox size={48} className="mx-auto mb-2" stroke={1.5} />
          {total === 0 ? tx('Noch keine Anträge — der Antragslink wartet auf neue Mitglieder.') : tx('Keine Anträge für diese Auswahl.')}
        </div>
      ) : (
        <>
          <div className="md:hidden divide-y divide-border">
            {visible.map(r => (
              <div
                key={r.record_id}
                role="button"
                tabIndex={0}
                onClick={() => crud.aufnahmeantrag.openDetail(r)}
                onKeyDown={e => { if (e.key === 'Enter') crud.aufnahmeantrag.openDetail(r); }}
                className="flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{fullName(r)}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {r.fields.mitgliedsart?.label} · {formatDate(r.createdat)}
                  </div>
                  <div className="truncate text-xs">{statusWords(r)}</div>
                </div>
                <IconChevronRight size={16} className="shrink-0 text-muted-foreground" />
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-2 font-medium">{tx('Eingang')}</th>
                  <th className="px-3 py-2 font-medium">{tx('Name')}</th>
                  <th className="px-3 py-2 font-medium">{tx('Mitgliedsart')}</th>
                  <th className="px-3 py-2 font-medium">{tx('Abteilungen')}</th>
                  <th className="px-3 py-2 font-medium">{tx('Ort')}</th>
                  <th className="px-3 py-2 font-medium">{tx('Hinweise')}</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {visible.map(r => (
                  <tr
                    key={r.record_id}
                    onClick={() => crud.aufnahmeantrag.openDetail(r)}
                    className="cursor-pointer border-b border-border/60 last:border-0 hover:bg-muted/50"
                  >
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{formatDate(r.createdat)}</td>
                    <td className="px-3 py-3 font-medium max-w-[14rem] truncate">{fullName(r)}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.fields.mitgliedsart?.label ?? '—'}</td>
                    <td className="px-3 py-3 max-w-[16rem] truncate text-muted-foreground">{abtLabels(r) || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{[r.fields.plz, r.fields.ort].filter(Boolean).join(' ') || '—'}</td>
                    <td className="px-3 py-3 max-w-[16rem] truncate">{statusWords(r) || '—'}</td>
                    <td className="px-3 py-3 text-right">
                      <IconChevronRight size={16} className="inline text-muted-foreground" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{gruss(clock)}</h1>
        <p className="text-sm text-muted-foreground">{context}</p>
        <p className="text-xs text-muted-foreground">
          {format(clock, 'EEEE, d. MMMM yyyy', { locale: dateFnsLocale() })} · {countOf('aufnahmeantrag', total, appLabel('aufnahmeantrag'))}
        </p>
      </div>

      <DashboardGrid
        variant="wide"
        hero={hero}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Neu (7 Tage)')}
              value={neu.length}
              icon={<IconInbox size={16} className="text-muted-foreground" />}
              tone={neu.length > 0 ? 'primary' : 'default'}
              onClick={() => toggle('neu')}
              active={filter === 'neu'}
            />
            <StatStripItem
              title={tx('Jugendliche')}
              value={jugend.length}
              icon={<IconUserHeart size={16} className="text-muted-foreground" />}
              onClick={() => toggle('jugend')}
              active={filter === 'jugend'}
            />
            <StatStripItem
              title={tx('Ärztliche Bedenken')}
              value={bedenken.length}
              icon={<IconStethoscope size={16} className="text-muted-foreground" />}
              tone={bedenken.length > 0 ? 'warning' : 'default'}
              onClick={() => toggle('bedenken')}
              active={filter === 'bedenken'}
            />
            <StatStripItem
              title={tx('Ohne SEPA-Mandat')}
              value={ohneSepa.length}
              tone={ohneSepa.length > 0 ? 'warning' : 'default'}
              onClick={() => toggle('sepa')}
              active={filter === 'sepa'}
            />
          </StatStrip>
        }
        primary={table}
        aside={
          <>
            <ChartWidget<Aufnahmeantrag>
              title={tx('Anträge nach Mitgliedsart')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.mitgliedsart, label: tx('Mitgliedsart') }}
              interaction={{ mode: 'filter', selectedKey: sel?.key ?? null, onSelect: setSel }}
            />
            <ChartWidget<Aufnahmeantrag>
              title={tx('Anträge nach Wunsch-Abteilung')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.abteilungen, label: tx('Abteilung') }}
            />
            <div className="rounded-[27px] bg-card p-5 shadow-lg overflow-hidden flex flex-col items-center gap-3 text-center">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{tx('Antragslink teilen')}</h3>
              <AufnahmeantragQr size={160} title={tx('QR-Code zum Aufnahmeantrag')} />
            </div>
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
