/* Carteira de exemplo (#62): despesas e cotações inventadas, para mostrar o projeto antes de pedir e-mail e senha */
const cotacao = (code, name, ask) => ({ [code]: { code, codein: 'BRL', name: `${name}/Real Brasileiro`, ask, create_date: '2026-12-01 10:00:00' } });

export const DESPESAS_EXEMPLO = [
  { id: 0, value: '18.5', description: 'Almoço em Lisboa', currency: 'EUR', method: 'Cartão de crédito', tag: 'Alimentação', exchangeRates: cotacao('EUR', 'Euro', '6.00') },
  { id: 1, value: '64', description: 'Hotel em Londres', currency: 'GBP', method: 'Cartão de débito', tag: 'Trabalho', exchangeRates: cotacao('GBP', 'Libra Esterlina', '7.00') },
  { id: 2, value: '9.99', description: 'Assinatura de música', currency: 'USD', method: 'Cartão de crédito', tag: 'Lazer', exchangeRates: cotacao('USD', 'Dólar Americano', '5.00') },
];
/* Fim de exemplo.js */
