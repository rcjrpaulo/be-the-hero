import formatCurrency from '../src/utils/formatCurrency';
import { brl } from './helpers';

describe('formatCurrency', () => {
  it('mostra o valor em reais no formato brasileiro', () => {
    expect(formatCurrency(1234.5)).toBe(brl('R$ 1.234,50'));
  });

  it('aceita o valor em texto, como o backend devolve', () => {
    expect(formatCurrency('80.5')).toBe(brl('R$ 80,50'));
  });
});
