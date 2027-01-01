import formatCurrency from '../src/utils/formatCurrency';
import { brl } from './helpers';

describe('formatCurrency', () => {
  it('shows the value in reais in the Brazilian format', () => {
    expect(formatCurrency(1234.5)).toBe(brl('R$ 1.234,50'));
  });

  it('accepts the value as text, the way the backend returns it', () => {
    expect(formatCurrency('80.5')).toBe(brl('R$ 80,50'));
  });
});
