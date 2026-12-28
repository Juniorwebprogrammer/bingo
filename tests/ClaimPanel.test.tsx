// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ClaimPanel } from '../src/components/admin/ClaimPanel';
import { startClaim } from '../src/lib/bingo';
import { gameWith } from './helpers';

const game = startClaim(gameWith({ drawnNumbers: [1, 2, 3, 4, 5] }), 'line');

function typeCard(numbers: string) {
  const send = vi.fn();
  render(<ClaimPanel game={game} busy={false} send={send} />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: numbers } });
  return { send, button: screen.getByRole<HTMLButtonElement>('button', { name: 'Premio válido' }) };
}

it('no deja dar por válido un cartón con números que no han salido', () => {
  const { button } = typeCard('1 2 3 4 80');

  expect(screen.getByText('No han salido: 80')).toBeTruthy();
  expect(button.disabled).toBe(true);
});

it('confirma un cartón en el que han salido todos', () => {
  const { send, button } = typeCard('1, 2, 3, 4, 5');
  fireEvent.click(button);

  expect(send).toHaveBeenCalledWith({ type: 'confirm' });
});
