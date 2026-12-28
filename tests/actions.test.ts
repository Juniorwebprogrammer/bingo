import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendCommand } from '../src/app/actions';

// Base de datos falsa: los tests nunca tocan Supabase
const db = vi.hoisted(() => ({ read: vi.fn(), update: vi.fn(), filters: [] as unknown[][] }));

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ single: db.read }) }),
      update: (row: unknown) => {
        db.update(row);
        const query = {
          eq: (...filter: unknown[]) => {
            db.filters.push(filter);
            return query;
          },
          error: null,
        };
        return query;
      },
    }),
  }),
}));

const ROW = {
  id: 'main', players_count: 4, drawn_numbers: [], status: 'waiting', claim: null, version: 7,
  max_lines: 1, max_bingos: 1, lines_awarded: 0, bingos_awarded: 0,
};

beforeEach(() => {
  vi.stubEnv('ADMIN_PIN', '1234');
  db.read.mockReset().mockResolvedValue({ data: ROW, error: null });
  db.update.mockReset();
  db.filters.length = 0;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('sendCommand', () => {
  it('rechaza un PIN incorrecto sin tocar la base de datos', async () => {
    expect(await sendCommand('0000', { type: 'draw' })).toEqual({ error: 'PIN incorrecto' });
    expect(db.read).not.toHaveBeenCalled();
  });

  it('rechaza todo si no hay PIN configurado', async () => {
    vi.stubEnv('ADMIN_PIN', '');
    expect(await sendCommand('', { type: 'draw' })).toEqual({ error: 'PIN incorrecto' });
  });

  it('guarda solo si la versión no ha cambiado desde que la leyó', async () => {
    expect(await sendCommand('1234', { type: 'draw' })).toEqual({});
    expect(db.update).toHaveBeenCalledWith(expect.objectContaining({ version: 8, status: 'playing' }));
    expect(db.filters).toContainEqual(['version', 7]);
  });

  it('guarda cuántas líneas y bingos hay', async () => {
    await sendCommand('1234', { type: 'setLimits', maxLines: 3, maxBingos: 2 });
    expect(db.update).toHaveBeenCalledWith(expect.objectContaining({ max_lines: 3, max_bingos: 2 }));
  });

  it('avisa si falta la migración, sin escribir nada', async () => {
    db.read.mockResolvedValue({ data: { id: 'main', version: 7 }, error: null });

    const result = await sendCommand('1234', { type: 'draw' });
    expect(result.error).toContain('001_limites_de_premios.sql');
    expect(db.update).not.toHaveBeenCalled();
  });

  it('devuelve un mensaje si falla la lectura', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db.read.mockResolvedValue({ data: null, error: { message: 'sin red' } });

    const result = await sendCommand('1234', { type: 'draw' });
    expect(result.error).toContain('No se pudo guardar');
  });
});
