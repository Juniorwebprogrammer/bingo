// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StatusOverlay } from '../src/components/StatusOverlay';
import { REJECTED_MILLISECONDS, rejectedMilliseconds } from '../src/hooks/useRejectedPrize';
import { confirmClaim, drawNumber, rejectClaim, startClaim } from '../src/lib/bingo';
import { BOWLING_SECONDS } from '../src/lib/timings';
import { gameWith } from './helpers';

const playing = gameWith({ drawnNumbers: [10] });
const checking = startClaim(playing, 'line');

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function showRejection() {
  const view = render(<StatusOverlay game={checking} />);
  view.rerender(<StatusOverlay game={rejectClaim(checking)} />);
  return view;
}

describe('cartel a pantalla completa', () => {
  it('al cantar cae la bola con el último número', () => {
    render(<StatusOverlay game={checking} />);
    expect(screen.getByTestId('dropping-ball').textContent).toBe('10');
  });

  it('celebra el premio con confeti', () => {
    render(<StatusOverlay game={confirmClaim(checking)} />);

    expect(screen.getByText('¡LÍNEA!')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Correcto' })).toBeTruthy();
    expect(screen.getByTestId('confetti').children.length).toBeGreaterThan(0);
  });

  it('muestra el rechazo y lo quita solo', () => {
    showRejection();
    expect(screen.getByText('NO VÁLIDA')).toBeTruthy();

    act(() => vi.advanceTimersByTime(REJECTED_MILLISECONDS));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('quita el rechazo en cuanto sale otra bola', () => {
    const view = showRejection();
    view.rerender(<StatusOverlay game={drawNumber(rejectClaim(checking))} />);

    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('bolos al resolver un bingo', () => {
  const singing = startClaim(playing, 'bingo');
  const roll = () => act(() => vi.advanceTimersByTime(BOWLING_SECONDS * 1000));

  it('si es correcto derriba los bolos y luego lo celebra', () => {
    render(<StatusOverlay game={confirmClaim(singing)} />);

    expect(screen.getByTestId('bowling').dataset.result).toBe('strike');
    expect(screen.getByTestId('bowling').textContent).toContain('10');
    expect(screen.queryByText('¡BINGO!')).toBeNull();

    roll();
    expect(screen.getByText('¡BINGO!')).toBeTruthy();
  });

  it('si no es correcto falla, avisa y se quita solo', () => {
    const view = render(<StatusOverlay game={singing} />);
    view.rerender(<StatusOverlay game={rejectClaim(singing)} />);

    expect(screen.getByTestId('bowling').dataset.result).toBe('miss');
    expect(screen.queryByText('NO VÁLIDO')).toBeNull();

    roll();
    expect(screen.getByText('NO VÁLIDO')).toBeTruthy();

    act(() => vi.advanceTimersByTime(rejectedMilliseconds('bingo') - BOWLING_SECONDS * 1000));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('la línea no usa los bolos', () => {
    render(<StatusOverlay game={confirmClaim(checking)} />);
    expect(screen.queryByTestId('bowling')).toBeNull();
  });
});
