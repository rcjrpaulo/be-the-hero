const formatter = Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function formatCurrency(value) {
  return formatter.format(value);
}
