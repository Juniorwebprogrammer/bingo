import type { BingoGame, PrizeType } from '../types/bingo';
import type { Clip } from './speech';

/** Premio cuyo cartón se acaba de rechazar, o null. */
export function getRejectedPrize(before: BingoGame, now: BingoGame): PrizeType | null {
  const wasChecking = before.claim !== null && !before.claim.confirmed;
  // Se sigue jugando con las mismas bolas: no es una ronda nueva
  const isResumed =
    now.claim === null && now.status === 'playing' && now.drawnNumbers.length === before.drawnNumbers.length;

  return wasChecking && isResumed ? before.claim!.type : null;
}

/** Qué hay que cantar al pasar de un estado de la partida al siguiente. */
export function getClip(before: BingoGame, now: BingoGame): Clip | null {
  return getClaimClip(before, now) ?? getBallClip(before, now);
}

function getClaimClip(before: BingoGame, now: BingoGame): Clip | null {
  const rejected = getRejectedPrize(before, now);
  if (rejected) return `${rejected}-no`;

  const { claim } = now;
  if (!claim) return null;

  const isSame = before.claim?.type === claim.type && before.claim.confirmed === claim.confirmed;
  if (isSame) return null;

  return `${claim.type}-${claim.confirmed ? 'ok' : 'check'}`;
}

// Solo al añadirse una bola: ni al deshacer ni al recargar
function getBallClip(before: BingoGame, now: BingoGame): Clip | null {
  const isNewBall = now.drawnNumbers.length === before.drawnNumbers.length + 1;
  return isNewBall ? now.drawnNumbers.at(-1)! : null;
}
