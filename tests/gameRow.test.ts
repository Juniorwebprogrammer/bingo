import { expect, it } from 'vitest';
import { toGame, toRow } from '../src/lib/gameRow';
import { gameWith } from './helpers';

it('la partida no cambia al guardarla y leerla', () => {
  const game = gameWith({ drawnNumbers: [7], claim: { type: 'line', confirmed: true }, maxLines: 2, linesAwarded: 1 });
  const row = toRow(game, 3);

  expect(row.version).toBe(3);
  expect(toGame({ id: 'main', ...row })).toEqual(game);
});
