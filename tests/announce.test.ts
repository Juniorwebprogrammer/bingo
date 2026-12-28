import { describe, expect, it } from 'vitest';
import { getClip, getRejectedPrize } from '../src/lib/announce';
import { getBanner } from '../src/lib/banner';
import { confirmClaim, createGame, rejectClaim, startClaim, undoLastDraw } from '../src/lib/bingo';
import { gameWith } from './helpers';

const playing = gameWith({ drawnNumbers: [10] });
const checking = startClaim(playing, 'line');

describe('qué se canta', () => {
  it('canta la bola nueva', () => {
    expect(getClip(playing, gameWith({ drawnNumbers: [10, 22] }))).toBe(22);
  });

  it('no canta al deshacer ni si no cambia nada', () => {
    expect(getClip(playing, undoLastDraw(playing))).toBeNull();
    expect(getClip(checking, { ...checking, playersCount: 8 })).toBeNull();
  });

  it('avisa de la comprobación, del premio y del rechazo', () => {
    expect(getClip(playing, checking)).toBe('line-check');
    expect(getClip(checking, confirmClaim(checking))).toBe('line-ok');
    expect(getClip(checking, rejectClaim(checking))).toBe('line-no');
  });

  it('una ronda nueva no cuenta como rechazo', () => {
    expect(getRejectedPrize(checking, createGame(4))).toBeNull();
  });
});

describe('qué cartel se muestra', () => {
  it.each([
    ['nada mientras se juega', getBanner(playing, null), null],
    ['comprobando', getBanner(checking, null), '¿LÍNEA?'],
    ['premio', getBanner(confirmClaim(checking), null), '¡LÍNEA!'],
    ['línea rechazada', getBanner(playing, 'line'), 'NO VÁLIDA'],
    ['bingo rechazado', getBanner(playing, 'bingo'), 'NO VÁLIDO'],
    ['pausa', getBanner(gameWith({ status: 'paused' }), null), 'PAUSA'],
  ])('%s', (_, banner, title) => {
    expect(banner?.title ?? null).toBe(title);
  });
});

it('dice qué premio es cuando hay varios', () => {
  const second = confirmClaim(startClaim(gameWith({ maxBingos: 3, bingosAwarded: 1 }), 'bingo'));
  expect(getBanner(second, null)?.subtitle).toBe('Bingo 2 de 3 confirmado');
});
