import { describe, expect, it } from 'vitest';
import { makeBackup, parseBackup } from '../src/data/backup';
import { addEntry, getState, importData, setState } from '../src/data/store';
import { emptyData } from '../src/data/types';

describe('backup', () => {
  it('round-trips through JSON', () => {
    const data = emptyData('2023-11-14');
    data.entries.push({ id: 'a', start: 1_700_000_000_000, minutes: 45, category: 'sport', source: 'timer', createdAt: 1, updatedAt: 2 });
    data.holidays.push({ id: 'h', name: 'Summer', start: '2026-07-20', end: '2026-08-31' });
    data.settings.accent = '#ec4899';
    const parsed = parseBackup(JSON.stringify(makeBackup(data)));
    expect(parsed.entries).toBe(1);
    expect(parsed.data.entries[0]).toEqual(data.entries[0]);
    expect(parsed.data.settings.accent).toBe('#ec4899');
    expect(parsed.data.holidays).toEqual(data.holidays);
    expect(parsed.data.trackingSince).toBe('2023-11-14');
    expect(parsed.exportedAt).toBeTruthy();
  });

  it('accepts a raw AppData blob too', () => {
    const data = emptyData('2026-11-26');
    expect(parseBackup(JSON.stringify(data)).entries).toBe(0);
  });

  it('migrates an old v1 backup (inside logs dropped)', () => {
    const v1 = { app: 'touch-grass', version: '1.0.10', exportedAt: '2026-11-26T10:00:00Z', data: { schemaVersion: 1, settings: {}, entries: [
      { id: 'i', kind: 'inside', start: 1_700_000_000_000, minutes: 60 },
      { id: 'o', kind: 'outside', start: 1_700_000_000_000, minutes: 30 },
    ] } };
    const parsed = parseBackup(JSON.stringify(v1));
    expect(parsed.data.entries.map((e) => e.id)).toEqual(['o']);
  });

  it('Get Moving backups are tagged get-moving, and Touch Grass v2 backups still import', () => {
    const data = emptyData('2026-11-26');
    data.entries.push({ id: 'w', start: 1_700_000_000_000, minutes: 30, category: 'dancing', source: 'quick', createdAt: 1, updatedAt: 1 });
    const backup = makeBackup(data);
    expect(backup.app).toBe('get-moving');
    const old = { ...backup, app: 'touch-grass' };
    expect(parseBackup(JSON.stringify(old)).data.entries[0].category).toBe('dancing');
  });

  it('the old default green accent becomes the new default orange; picked colours stay', () => {
    const green = emptyData('2026-11-26');
    green.settings.accent = '#16a34a';
    expect(parseBackup(JSON.stringify(green)).data.settings.accent).toBe('#ea580c');
    const pink = emptyData('2026-11-26');
    pink.settings.accent = '#ec4899';
    expect(parseBackup(JSON.stringify(pink)).data.settings.accent).toBe('#ec4899');
  });

  it('rejects files that are not backups', () => {
    expect(() => parseBackup('not json')).toThrow(/not JSON/);
    expect(() => parseBackup('{"hello":1}')).toThrow(/isn’t a Get Moving backup/);
    expect(() => parseBackup('[1,2,3]')).toThrow();
  });
});

describe('importData', () => {
  it('merges by id (imported wins) and keeps local-only entries', () => {
    setState(() => emptyData('2026-11-26'));
    const local = addEntry({ start: 1000, minutes: 30, source: 'quick' });
    const incoming = emptyData('2026-11-20');
    incoming.entries.push({ id: local.id, start: 1000, minutes: 99, source: 'quick', createdAt: 1, updatedAt: 1 });
    incoming.entries.push({ id: 'new', start: 500, minutes: 20, source: 'quick', createdAt: 1, updatedAt: 1 });
    importData(incoming, 'merge');
    const s = getState();
    expect(s.entries.map((e) => [e.id, e.minutes])).toEqual([
      ['new', 20],
      [local.id, 99],
    ]);
    expect(s.trackingSince).toBe('2026-11-20');
  });

  it('replace swaps everything', () => {
    setState(() => emptyData('2026-11-26'));
    addEntry({ start: 1000, minutes: 30, source: 'quick' });
    const incoming = emptyData('2026-11-01');
    incoming.targetHistory[0].weekday = 45;
    importData(incoming, 'replace');
    expect(getState().entries).toHaveLength(0);
    expect(getState().targetHistory[0].weekday).toBe(45);
  });
});

describe('setRestDay', () => {
  it('allows two rest days per week, not three', async () => {
    const { setRestDay } = await import('../src/data/store');
    setState(() => emptyData('2026-11-23'));
    expect(setRestDay('2026-11-23', true)).toBe(true);
    expect(setRestDay('2026-11-24', true)).toBe(true);
    expect(setRestDay('2026-11-25', true)).toBe(false);
    expect(getState().restDays).toEqual(['2026-11-23', '2026-11-24']);
    expect(setRestDay('2026-11-30', true)).toBe(true); // next week
    setRestDay('2026-11-24', false);
    expect(setRestDay('2026-11-25', true)).toBe(true);
  });

  it('is unlimited on holidays, without using up the two normal ones', async () => {
    const { setRestDay } = await import('../src/data/store');
    // Holiday Mon–Wed, then normal days Thu–Sun in the same week
    setState(() => ({ ...emptyData('2026-11-23'), holidays: [{ id: 'h', name: 'Hols', start: '2026-11-20', end: '2026-11-25' }] }));
    for (const d of ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27']) expect(setRestDay(d, true)).toBe(true);
    expect(setRestDay('2026-11-28', true)).toBe(false);
  });
});
