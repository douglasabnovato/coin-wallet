/* Cálculos de valor convertido e total em reais (arredondamento em centavos) */

/* Cotação da moeda da despesa ou 0 quando ausente */
export const rateOf = (expense) => Number(expense.exchangeRates?.[expense.currency]?.ask) || 0;

/* Valor convertido em reais, em centavos inteiros */
export const convertedCents = (expense) => Math.round(Number(expense.value) * rateOf(expense) * 100);

/* Soma das despesas convertidas, com duas casas */
export const totalBRL = (expenses) => (expenses.reduce((acc, e) => acc + convertedCents(e), 0) / 100).toFixed(2);

/* Valor já convertido formatado com duas casas */
export const convertedBRL = (expense) => (convertedCents(expense) / 100).toFixed(2);

/* Número como se lê em português: 677.96 vira "677,96" e 1234.5 vira "1.234,50" */
export const numberBR = (n, places = 2) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: places, maximumFractionDigits: places });

/* Valor digitado pela pessoa: mantém as casas que ela usou */
export const valueBR = (n) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 20 });

/* Lê o que a pessoa digitou: "12,50", "1.234,56", "1.234" (milhar) ou "12.50". Devolve texto com ponto, ou '' se não for número */
export const parseBR = (text) => {
  let t = String(text).trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(t) ? t.replace(/\.$/, '') : '';
};

/* Cotação com 4 casas: com 2, a conta de quem confere (valor x câmbio) não fecha com o valor convertido */
export const RATE_PLACES = 4;

/* Data e hora da cotação, como a API informou (AAAA-MM-DD HH:MM:SS), em dd/mm/aaaa hh:mm */
export const rateDate = (expense) => {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(expense.exchangeRates?.[expense.currency]?.create_date || '');
  return match ? `${match[3]}/${match[2]}/${match[1]} ${match[4]}` : 'Não informada';
};
/* Fim de money.js */
