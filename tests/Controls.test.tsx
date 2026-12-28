// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { sendCommand } from '../src/app/actions';
import { Controls } from '../src/components/admin/Controls';
import { useGame } from '../src/hooks/useGame';
import { requestPreview } from '../src/lib/preview';
import { startClaim } from '../src/lib/bingo';
import { gameWith } from './helpers';

vi.mock('../src/app/actions', () => ({ sendCommand: vi.fn(async () => ({})) }));
vi.mock('../src/hooks/useGame', () => ({ useGame: vi.fn() }));
vi.mock('../src/lib/preview', () => ({ requestPreview: vi.fn(async () => true) }));

beforeEach(() => {
  vi.mocked(sendCommand).mockClear();
  vi.mocked(useGame).mockReturnValue(gameWith({ maxLines: 2, linesAwarded: 2, maxBingos: 3 }));
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

it('muestra los premios que quedan y desactiva los agotados', () => {
  render(<Controls pin="1234" />);

  expect(button('Línea · quedan 0').disabled).toBe(true);
  expect(button('Bingo · quedan 3').disabled).toBe(false);
  expect(button('Menos: Líneas por partida').disabled).toBe(true);
});

it('cambia el número de bingos', () => {
  render(<Controls pin="1234" />);
  fireEvent.click(button('Más: Bingos por partida'));

  expect(sendCommand).toHaveBeenCalledWith('1234', { type: 'setLimits', maxLines: 2, maxBingos: 4 });
});

it('pide la prueba a la pantalla sin mandar nada a la partida', async () => {
  render(<Controls pin="1234" />);
  fireEvent.click(button('Probar animación'));

  expect(await screen.findByText('Mira la pantalla del televisor')).toBeTruthy();
  expect(requestPreview).toHaveBeenCalledOnce();
  expect(sendCommand).not.toHaveBeenCalled();
});

it('no deja probar mientras hay un canto', () => {
  vi.mocked(useGame).mockReturnValue(startClaim(gameWith(), 'bingo'));
  render(<Controls pin="1234" />);

  expect(button('Probar animación').disabled).toBe(true);
});
