/* Testes do ciclo de 16/11/2026: desfazer a exclusão de uma despesa (#27) */
import React from 'react';
import { act, fireEvent, screen } from '@testing-library/react';
import Wallet from '../pages/Wallet';
import { UNDO_MS } from '../components/Table';
import wallet from '../reducers/wallet';
import { restoreExpense } from '../actions';
import { renderWithRouterAndStore } from './testConfig';

const rates = { USD: { ask: '5', name: 'Dólar/Real' }, EUR: { ask: '6', name: 'Euro/Real' } };
const expenses = [
  { id: 0, value: '1', description: 'Café', currency: 'USD', method: 'Dinheiro', tag: 'Lazer', exchangeRates: rates },
  { id: 1, value: '10', description: 'Hotel', currency: 'EUR', method: 'Cartão de crédito', tag: 'Trabalho', exchangeRates: rates },
  { id: 2, value: '3', description: 'Cinema', currency: 'USD', method: 'Dinheiro', tag: 'Lazer', exchangeRates: rates },
];
const state = (list) => ({ user: { email: 'teste@exemplo.com' }, wallet: { currencies: [], expenses: list, editor: false, idToEdit: 0 } });
const aviso = () => screen.getAllByRole('status').find((el) => el.classList.contains('undo-notice'));

afterEach(() => vi.useRealTimers());

describe('desfazer a exclusão', () => {
  test('mostra "Despesa excluída" num status e leva o foco para "Desfazer"', () => {
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    expect(aviso().textContent).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    expect(aviso().textContent).toContain('Despesa excluída: Hotel.');
    expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
  });

  test('"Desfazer" devolve a despesa com o mesmo id, na mesma posição, e o total volta', () => {
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    expect(screen.getByTestId('total-field').textContent).toBe('20.00');
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(store.getState().wallet.expenses).toStrictEqual(expenses);
    expect(screen.getByTestId('total-field').textContent).toBe('80.00');
    expect(aviso().textContent).toBe('');
    expect(screen.getByRole('button', { name: 'Excluir despesa Hotel' })).toHaveFocus();
  });

  test('desfazer também funciona quando a lista ficou vazia', () => {
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state([expenses[0]]));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Café' }));
    expect(screen.getByText(/Nenhuma despesa cadastrada/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(store.getState().wallet.expenses).toStrictEqual([expenses[0]]);
  });

  test('o aviso some sozinho, mas o tempo pausa enquanto o foco está nele', () => {
    vi.useFakeTimers();
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    // O foco está em "Desfazer": o tempo não corre.
    act(() => { vi.advanceTimersByTime(UNDO_MS * 2); });
    expect(screen.getByRole('button', { name: 'Desfazer' })).toBeInTheDocument();
    // O foco sai do aviso: o tempo volta a correr do zero.
    act(() => { screen.getByRole('button', { name: 'Desfazer' }).blur(); });
    act(() => { vi.advanceTimersByTime(UNDO_MS - 1); });
    expect(screen.getByRole('button', { name: 'Desfazer' })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(screen.queryByRole('cell', { name: 'Hotel' })).toBeNull();
  });

  test('se uma despesa nova reaproveitou o id, "Desfazer" devolve com id novo e não perde nada', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => rates });
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    fireEvent.change(screen.getByLabelText('Valor:'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Descrição:'), { target: { value: 'Táxi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
    await screen.findByRole('cell', { name: 'Táxi' });
    expect(store.getState().wallet.expenses.map((e) => [e.id, e.description])).toEqual([[0, 'Café'], [1, 'Hotel'], [2, 'Táxi']]);
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(store.getState().wallet.expenses.map((e) => [e.id, e.description])).toEqual([[0, 'Café'], [1, 'Hotel'], [2, 'Táxi'], [3, 'Cinema']]);
    expect(screen.getByRole('button', { name: 'Excluir despesa Cinema' })).toHaveFocus();
    vi.restoreAllMocks();
  });

  test('o mouse saindo do aviso não religa o tempo com o foco em "Desfazer"', () => {
    vi.useFakeTimers();
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.mouseEnter(aviso());
    fireEvent.mouseLeave(aviso());
    act(() => { vi.advanceTimersByTime(UNDO_MS * 2); });
    expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
  });

  test('a action não duplica uma despesa que já voltou, e avisa no console', () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const atual = { ...state(expenses).wallet };
    expect(wallet(atual, restoreExpense(expenses[1]))).toBe(atual);
    expect(aviso).toHaveBeenCalledWith('RESTORE_EXPENSE ignorado: o id 1 já está na lista.');
    aviso.mockRestore();
    const semHotel = { ...atual, expenses: [expenses[0], expenses[2]] };
    expect(wallet(semHotel, restoreExpense(expenses[1])).expenses.map((e) => e.id)).toEqual([0, 1, 2]);
  });
});
/* #42: duas ou mais exclusões seguidas; o "Desfazer" devolve da mais recente para a mais antiga */
describe('desfazer várias exclusões seguidas (#42)', () => {
  const ids = (store) => store.getState().wallet.expenses.map((e) => [e.id, e.description]);

  test('com uma exclusão só, o aviso não fala em várias', () => {
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    expect(aviso().textContent).toBe('Despesa excluída: Hotel.Desfazer');
  });

  test('duas exclusões: o aviso diz quantas, e "Desfazer" devolve as duas, a mais recente primeiro', () => {
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    expect(aviso().textContent).toContain('Despesa excluída: Cinema. Dá para desfazer 2 exclusões, da mais recente para a mais antiga.');
    expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(ids(store)).toEqual([[0, 'Café'], [2, 'Cinema']]);
    // O status diz o que voltou e qual é a próxima, e não parece uma exclusão nova
    expect(aviso().textContent).toBe('Despesa devolvida: Cinema. Dá para desfazer mais 1: Hotel.Desfazer');
    // Ainda há o que desfazer: o foco fica em "Desfazer"
    expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(store.getState().wallet.expenses).toStrictEqual(expenses);
    expect(aviso().textContent).toBe('');
    expect(screen.getByRole('button', { name: 'Excluir despesa Hotel' })).toHaveFocus();
  });

  test('três exclusões, até a lista ficar vazia, voltam todas', () => {
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    ['Café', 'Hotel', 'Cinema'].forEach((nome) => fireEvent.click(screen.getByRole('button', { name: `Excluir despesa ${nome}` })));
    expect(screen.getByText(/Nenhuma despesa cadastrada/)).toBeInTheDocument();
    expect(aviso().textContent).toContain('Dá para desfazer 3 exclusões');
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(aviso().textContent).toBe('Despesa devolvida: Cinema. Dá para desfazer mais 2; a próxima: Hotel.Desfazer');
    [1, 2].forEach(() => fireEvent.click(screen.getByRole('button', { name: 'Desfazer' })));
    expect(store.getState().wallet.expenses).toStrictEqual(expenses);
    expect(screen.getByRole('button', { name: 'Excluir despesa Café' })).toHaveFocus();
  });

  test('quando o tempo acaba, a pilha inteira some', () => {
    vi.useFakeTimers();
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    act(() => { screen.getByRole('button', { name: 'Desfazer' }).blur(); });
    act(() => { vi.advanceTimersByTime(UNDO_MS); });
    expect(aviso().textContent).toBe('');
    expect(ids(store)).toEqual([[0, 'Café']]);
    // Uma exclusão nova depois disso começa uma pilha nova, sem as antigas
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Café' }));
    expect(aviso().textContent).toBe('Despesa excluída: Café.Desfazer');
  });

  test('uma exclusão nova depois de um desfazer volta a dizer "excluída", com a contagem', () => {
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Café' }));
    expect(aviso().textContent).toBe('Despesa excluída: Café. Dá para desfazer 2 exclusões, da mais recente para a mais antiga.Desfazer');
  });

  test('depois de um desfazer no meio, com o foco em "Desfazer", o tempo segue parado', () => {
    vi.useFakeTimers();
    renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    const desfazer = screen.getByRole('button', { name: 'Desfazer' });
    fireEvent.click(desfazer);
    expect(desfazer).toHaveFocus();
    act(() => { vi.advanceTimersByTime(UNDO_MS * 2); });
    expect(aviso().textContent).toBe('Despesa devolvida: Cinema. Dá para desfazer mais 1: Hotel.Desfazer');
    expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
  });

  test('com um buraco nos ids, a devolvida ganha o maior id + 1, e não o tamanho da lista', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => rates });
    // O Café (id 0) já saiu antes: sobram os ids 1 e 2
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state([expenses[1], expenses[2]]));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    fireEvent.change(screen.getByLabelText('Valor:'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Descrição:'), { target: { value: 'Táxi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
    await screen.findByRole('cell', { name: 'Táxi' });
    expect(ids(store)).toEqual([[1, 'Hotel'], [2, 'Táxi']]);
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(ids(store)).toEqual([[1, 'Hotel'], [2, 'Táxi'], [3, 'Cinema']]);
    vi.restoreAllMocks();
  });

  test('se uma despesa nova reaproveitou os ids, cada devolvida ganha um id livre', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => rates });
    const { store } = renderWithRouterAndStore(<Wallet />, '/carteira', state(expenses));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Cinema' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir despesa Hotel' }));
    fireEvent.change(screen.getByLabelText('Valor:'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Descrição:'), { target: { value: 'Táxi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
    await screen.findByRole('cell', { name: 'Táxi' });
    expect(ids(store)).toEqual([[0, 'Café'], [1, 'Táxi']]);
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(ids(store)).toEqual([[0, 'Café'], [1, 'Táxi'], [2, 'Hotel'], [3, 'Cinema']]);
    vi.restoreAllMocks();
  });
});
/* Fim de desfazer.test.jsx */
