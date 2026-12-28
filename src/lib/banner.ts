import type { BingoGame, PrizeType } from '../types/bingo';

export interface Banner {
  kind: 'checking' | 'ok' | 'no' | 'pause';
  prize?: PrizeType;
  title: string;
  subtitle: string;
}

/** Cartel a pantalla completa que toca mostrar, o null si no hay ninguno. */
export function getBanner(game: BingoGame, rejected: PrizeType | null): Banner | null {
  const { claim, status } = game;
  if (claim) {
    const name = claim.type === 'line' ? 'LÍNEA' : 'BINGO';
    return claim.confirmed
      ? { kind: 'ok', prize: claim.type, title: `¡${name}!`, subtitle: getAwardedText(game, claim.type) }
      : { kind: 'checking', prize: claim.type, title: `¿${name}?`, subtitle: 'Comprobando el cartón…' };
  }
  if (rejected) return getRejectedBanner(rejected);
  return status === 'paused' ? { kind: 'pause', title: 'PAUSA', subtitle: 'Enseguida seguimos' } : null;
}

// Con un solo premio de cada tipo no hace falta decir cuál es
function getAwardedText(game: BingoGame, prize: PrizeType): string {
  const [number, total] = prize === 'line' ? [game.linesAwarded, game.maxLines] : [game.bingosAwarded, game.maxBingos];
  if (total <= 1) return 'Premio confirmado';
  return prize === 'line' ? `Línea ${number} de ${total} confirmada` : `Bingo ${number} de ${total} confirmado`;
}

function getRejectedBanner(prize: PrizeType): Banner {
  return {
    kind: 'no',
    prize,
    title: prize === 'line' ? 'NO VÁLIDA' : 'NO VÁLIDO',
    subtitle: prize === 'line' ? 'La línea no es correcta. Seguimos jugando' : 'El bingo no es correcto. Seguimos jugando',
  };
}
