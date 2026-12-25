import { beforeEach, describe, expect, it } from 'vitest';
import { addEntry, getState, importData, setReachedDay, setState } from '../src/data/store';
import { normalizeData } from '../src/data/migrate';
import { emptyData } from '../src/data/types';
import { insights } from '../src/logic/stats';
import { activeTotals } from '../src/logic/xp';
import { derive } from '../src/logic/useProgress';

// Now = Thu 26 Nov 2026, 18:00. Tracking since Mon 23.
const at = (d: number, h = 12) => new Date(2026, 10, d, h).getTime();
const NOW = at(26, 18);
const rowOn = (key: string) => derive(getState(), NOW).ledger.rows.find((r) => r.info.key === key)!;

beforeEach(() => setState(() => ({ ...emptyData('2026-11-23'), holidays: [{ id: 'h', name: 'Hols', start: '2026-11-25', end: '2026-11-25' }] })));

describe('days reached without remembering what was done', () => {
  it('counts as exactly that day’s target: 1h on a school day, 2h on a holiday', () => {
    expect(rowOn('2026-11-24')).toMatchObject({ hit: false, xp: -60 });
    expect(setReachedDay('2026-11-24', true, NOW)).toBe(true);
    expect(setReachedDay('2026-11-25', true, NOW)).toBe(true);
    expect(rowOn('2026-11-24')).toMatchObject({ hit: true, reached: true, minutes: 60, streak: 1, xp: 0 });
    expect(rowOn('2026-11-25')).toMatchObject({ hit: true, reached: true, minutes: 120, streak: 2, xp: 0 });
  });

  it('neither wins nor loses XP, even with some time logged, and never completes a challenge', () => {
    // Every day of two weeks marked as reached, with a holiday so challenges are open the whole time
    const days = Array.from({ length: 13 }, (_, i) => `2026-11-${13 + i}`);
    setState((s) => ({ ...s, trackingSince: '2026-11-13', holidays: [{ id: 'h', name: 'Hols', start: '2026-11-13', end: '2026-11-26' }] }));
    addEntry({ start: at(24), minutes: 40, source: 'quick' });
    for (const d of days) setReachedDay(d, true, NOW);
    const { ledger, wins } = derive(getState(), NOW);
    expect(ledger.total).toBe(0);
    expect(ledger.rows.every((r) => r.xp === 0)).toBe(true);
    expect(wins).toEqual([]);
    expect(ledger.streak.current).toBe(13);
  });

  it('gives normal XP again once real logs reach the goal', () => {
    setReachedDay('2026-11-24', true, NOW);
    addEntry({ start: at(24), minutes: 70, source: 'quick' });
    expect(rowOn('2026-11-24')).toMatchObject({ hit: true, reached: false, minutes: 70, xp: 40 });
  });

  it('uses the goals you picked for each day type, and follows the day if it becomes a holiday', () => {
    setState((s) => ({ ...s, targetHistory: [{ from: '2026-11-23', weekday: 45, weekend: 100, holiday: 150 }] }));
    setReachedDay('2026-11-24', true, NOW);
    setReachedDay('2026-11-25', true, NOW);
    expect(rowOn('2026-11-24')).toMatchObject({ hit: true, minutes: 45 });
    expect(rowOn('2026-11-25')).toMatchObject({ hit: true, minutes: 150 });
    setState((s) => ({ ...s, holidays: [{ id: 'h', name: 'Hols', start: '2026-11-24', end: '2026-11-25' }] }));
    expect(rowOn('2026-11-24')).toMatchObject({ hit: true, minutes: 150 });
    expect(activeTotals({ ...getState(), reachedDays: ['2026-11-22'] }).get('2026-11-22')).toBe(100); // a Sunday
  });

  it('works on past days only', () => {
    expect(setReachedDay('2026-11-26', true, NOW)).toBe(false);
    expect(setReachedDay('2026-11-27', true, NOW)).toBe(false);
    expect(getState().reachedDays).toEqual([]);
  });

  it('can be undone', () => {
    setReachedDay('2026-11-24', true, NOW);
    setReachedDay('2026-11-24', false, NOW);
    expect(rowOn('2026-11-24')).toMatchObject({ hit: false, xp: -60 });
  });

  it('never counts twice with real logs', () => {
    addEntry({ start: at(24), minutes: 40, source: 'quick' });
    setReachedDay('2026-11-24', true, NOW);
    expect(activeTotals(getState()).get('2026-11-24')).toBe(60);
    addEntry({ start: at(24, 15), minutes: 50, source: 'quick' });
    expect(activeTotals(getState()).get('2026-11-24')).toBe(90);
  });

  it('adds no made-up session or time of day', () => {
    setReachedDay('2026-11-24', true, NOW);
    const { map, ledger, badges } = derive(getState(), NOW);
    const ins = insights(getState().entries, map, ledger, null, NOW);
    expect(ins).toMatchObject({ totalMinutes: 60, days: 3, longest: null, partOfDay: { morning: 0, afternoon: 0, evening: 0 } });
    expect(badges.find((b) => b.family.id === 'logger')!.value).toBe(0);
    expect(badges.find((b) => b.family.id === 'targets')!.value).toBe(1);
  });

  it('survives saving, loading and backups, and drops junk', () => {
    setReachedDay('2026-11-24', true, NOW);
    expect(normalizeData(JSON.parse(JSON.stringify(getState())), NOW).reachedDays).toEqual(['2026-11-24']);
    expect(normalizeData({ entries: [] }, NOW).reachedDays).toEqual([]); // data from before this existed
    expect(normalizeData({ reachedDays: ['junk', 5, '2026-11-26', '2026-11-23', '2026-11-23'] }, NOW).reachedDays).toEqual(['2026-11-23']);
    importData({ ...emptyData('2026-11-23'), reachedDays: ['2026-11-25'] }, 'merge');
    expect(getState().reachedDays).toEqual(['2026-11-24', '2026-11-25']);
  });
});
