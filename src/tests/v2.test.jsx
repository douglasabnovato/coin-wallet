/* Testes da revisão v2: ids após exclusão, falha da API de cotações, persistência e arredondamento */
import React from 'react';
import { act, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { response as mockData } from './mockData';
import Wallet from '../pages/Wallet';
import walletReducer, { nextId } from '../reducers/wallet';
import { addExpense, deleteExpense, fetchCurrencies, leaveExample, openExample, saveEmail } from '../actions';
import { loadState, saveState } from '../store/persist';
import { RATE_PLACES, convertedBRL, numberBR, parseBR, rateDate, rateOf, totalBRL, valueBR } from '../utils/money';
import { renderWithRouterAndStore } from './testConfig';

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe('regras da carteira', () => {
  test('id não se repete depois de excluir (antes usava o tamanho da lista)', () => {
    let s = walletReducer(undefined, { type: '@@INIT' });
    s = walletReducer(s, addExpense({ value: '1' }, {}));
    s = walletReducer(s, addExpense({ value: '2' }, {}));
    s = walletReducer(s, deleteExpense(0));
    s = walletReducer(s, addExpense({ value: '3' }, {}));
    expect(s.expenses.map((e) => e.id)).toEqual([1, 2]);
    expect(nextId([])).toBe(0);
  });

  test('total em centavos evita erro de ponto flutuante', () => {
    const rates = { USD: { ask: '0.1' } };
    expect(totalBRL([{ value: '0.1', currency: 'USD', exchangeRates: rates }, { value: '0.2', currency: 'USD', exchangeRates: rates }])).toBe('0.03');
  });

  test('números na tela: vírgula, milhar e as casas que a pessoa digitou', () => {
    expect(numberBR('677.96')).toBe('677,96');
    expect(numberBR(1234.5)).toBe('1.234,50');
    expect(valueBR('12.5')).toBe('12,50');
    expect(valueBR('0.00012345')).toBe('0,00012345');
  });

  test('valor x câmbio mostrado dá o valor convertido (com 2 casas, 120 x 5,65 dava 678,00)', () => {
    const e = { value: '120', currency: 'USD', exchangeRates: { USD: { ask: '5.6497' } } };
    const shown = Number(rateOf(e).toFixed(RATE_PLACES));
    expect((120 * shown).toFixed(2)).toBe(convertedBRL(e));
    expect(numberBR(convertedBRL(e))).toBe('677,96');
  });

  test('persistência guarda e-mail e despesas e ignora dado corrompido', () => {
    saveState({ user: { email: 'a@b.com' }, wallet: { expenses: [{ id: 0, value: '1' }] } });
    expect(loadState().wallet.expenses).toHaveLength(1);
    localStorage.setItem('coin-wallet.v1', '{quebrado');
    expect(loadState()).toBeUndefined();
  });
});

describe('data da cotação', () => {
  test('mostra a data e a hora vindas da API', () => {
    const expense = { currency: 'USD', exchangeRates: { USD: { create_date: '2026-10-30 19:00:08' } } };
    expect(rateDate(expense)).toBe('30/10/2026 19:00');
  });

  test('sem data válida informa que não há', () => {
    expect(rateDate({ currency: 'USD', exchangeRates: { USD: {} } })).toBe('Não informada');
    expect(rateDate({ currency: 'USD' })).toBe('Não informada');
  });

  test('a tabela exibe a data da cotação da despesa', () => {
    const expenses = [{ id: 0, value: '1', description: 'Café', currency: 'USD', method: 'Dinheiro', tag: 'Lazer', exchangeRates: { USD: { ask: '5', name: 'Dólar/Real', create_date: '2026-10-30 19:00:08' } } }];
    renderWithRouterAndStore(<Wallet />, '/carteira', { wallet: { currencies: [], expenses, editor: false, idToEdit: 0 } });
    expect(screen.getByRole('columnheader', { name: 'Data da cotação' })).toBeTruthy();
    expect(screen.getByRole('cell', { name: '30/10/2026 19:00' })).toBeTruthy();
  });
});

describe('falhas de rede', () => {
  test('sem cotação a despesa não é salva e a mensagem aparece', async () => {
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce({ ok: true, json: async () => mockData })
      .mockRejectedValueOnce(new TypeError('offline'));
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira');
    await screen.findByRole('option', { name: 'CAD' });
    userEvent.type(screen.getByLabelText(/valor/i), '10');
    fireEvent.click(screen.getByRole('button', { name: /adicionar despesa/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/cotação/);
    expect(store.getState().wallet.expenses).toHaveLength(0);
    expect(screen.getByLabelText(/valor/i).value).toBe('10');
  });

  test('a lista de moedas que chega depois não apaga o aviso de cotação fora do ar', async () => {
    let entregarMoedas;
    vi.spyOn(global, 'fetch')
      .mockReturnValueOnce(new Promise((resolve) => { entregarMoedas = resolve; }))
      .mockRejectedValueOnce(new TypeError('offline'));
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira');
    userEvent.type(screen.getByLabelText(/valor/i), '10');
    fireEvent.click(screen.getByRole('button', { name: /adicionar despesa/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/cotação/);
    entregarMoedas({ ok: true, json: async () => mockData });
    await screen.findByRole('option', { name: 'CAD' });
    expect(screen.getByRole('alert').textContent).toMatch(/A despesa não foi salva/);
    expect(store.getState().wallet.expenses).toHaveLength(0);
  });

  describe('o aviso de despesa não salva sai quando a pessoa segue adiante', () => {
    const despesa = { id: 0, value: '1', description: 'Café', currency: 'USD', method: 'Dinheiro', tag: 'Lazer', exchangeRates: mockData };
    const comAviso = async () => {
      vi.spyOn(global, 'fetch')
        .mockResolvedValueOnce({ ok: true, json: async () => mockData })
        .mockRejectedValueOnce(new TypeError('offline'));
      const tela = renderWithRouterAndStore(<Wallet />, '/carteira', { user: { email: 'a@a.com' }, wallet: { currencies: [], expenses: [despesa], editor: false, idToEdit: 0 } });
      await screen.findByRole('option', { name: 'CAD' });
      userEvent.type(screen.getByLabelText(/valor/i), '10');
      fireEvent.click(screen.getByRole('button', { name: /adicionar despesa/i }));
      expect((await screen.findByRole('alert')).textContent).toMatch(/A despesa não foi salva/);
      return tela;
    };

    test('ao salvar uma edição', async () => {
      await comAviso();
      fireEvent.click(screen.getByRole('button', { name: /^editar/i }));
      /* Só abrir a edição ainda não resolve: o aviso continua */
      expect(screen.getByRole('alert')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Editar despesa' }));
      expect(screen.queryByRole('alert')).toBeNull();
    });

    test.each([
      ['ao abrir o exemplo', () => openExample([despesa])],
      ['ao sair do exemplo', () => leaveExample([despesa])],
      ['ao entrar com e-mail', () => saveEmail('b@b.com')],
    ])('%s', async (_, acao) => {
      const { store } = await comAviso();
      act(() => { store.dispatch(acao()); });
      expect(screen.queryByRole('alert')).toBeNull();
      expect(store.getState().wallet.currencies.length).toBeGreaterThan(0);
    });
  });

  test('sem a lista de moedas, avisa, e o aviso sai quando ela chega', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new TypeError('offline')).mockResolvedValue({ ok: true, json: async () => mockData });
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira');
    expect((await screen.findByRole('alert')).textContent).toMatch(/carregar as moedas/);
    await act(() => store.dispatch(fetchCurrencies()));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('o campo Valor lê vírgula, milhar e ponto, e recusa o que não é número', () => {
    const casos = { '12,50': '12.50', '12.50': '12.50', '1.234,56': '1234.56', '1.234': '1234', '0.123': '0.123', '0,00012345': '0.00012345', ' 10 ': '10', '10,': '10' };
    Object.entries(casos).forEach(([digitado, lido]) => expect(parseBR(digitado), digitado).toBe(lido));
    ['', 'abc', '-5', '1,2,3', '1e3', '12.50,1'].forEach((ruim) => expect(parseBR(ruim), ruim).toBe(''));
  });

  test('digitar "12,50" registra 12.50 e a tabela mostra "12,50"', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => mockData });
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira');
    await screen.findByRole('option', { name: 'CAD' });
    userEvent.type(screen.getByLabelText(/valor/i), '12,50');
    fireEvent.click(screen.getByRole('button', { name: /adicionar despesa/i }));
    expect(await screen.findByRole('cell', { name: '12,50' })).toBeInTheDocument();
    expect(store.getState().wallet.expenses[0].value).toBe('12.50');
  });

  test('valor vazio ou zero não chama a API', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => mockData });
    renderWithRouterAndStore(<Wallet />, '/carteira');
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: /adicionar despesa/i }));
    expect(screen.getByRole('alert').textContent).toBe('Informe um valor maior que zero.');
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
/* Fim de v2.test.js */
