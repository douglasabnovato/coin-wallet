/* Medição: só no site publicado, com o código do portfólio e sem dado pessoal */
import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { renderWithRouterAndStore } from './testConfig';
import { deveMedir, GOATCOUNTER_URL, iniciarMedicao, registrarEvento, registrarRota } from '../utils/medicao';

const publicado = { producao: true, hostname: 'coin-wallet-app.netlify.app', automatizado: false };

afterEach(() => {
  vi.unstubAllGlobals();
  delete window.goatcounter;
  document.head.innerHTML = '';
});

describe('medição com GoatCounter', () => {
  it('aponta para o código único do portfólio', () => {
    expect(GOATCOUNTER_URL).toBe('https://douglasabnovato.goatcounter.com/count');
  });

  it('mede só no build de produção, fora de localhost e de teste automatizado', () => {
    expect(deveMedir(publicado)).toBe(true);
    expect(deveMedir({ ...publicado, producao: false })).toBe(false);
    expect(deveMedir({ ...publicado, automatizado: true })).toBe(false);
    expect(deveMedir({ ...publicado, hostname: 'localhost' })).toBe(false);
  });

  it('não carrega o script nos testes', () => {
    expect(iniciarMedicao()).toBe(false);
    expect(document.querySelector('script[data-goatcounter]')).toBeNull();
  });

  it('a rota leva o nome do projeto, para não somar com os outros sites da conta', () => {
    const count = vi.fn();
    window.goatcounter = { count };
    registrarRota('/');
    registrarRota('/carteira');
    expect(count.mock.calls).toEqual([[{ path: '/coin-wallet/' }], [{ path: '/coin-wallet/carteira' }]]);
  });

  it('o evento leva só o projeto e o nome e não quebra sem o contador', () => {
    expect(() => registrarEvento('despesa-registrada')).not.toThrow();
    const count = vi.fn();
    window.goatcounter = { count };
    registrarEvento('despesa-registrada');
    expect(count).toHaveBeenCalledWith({ path: 'coin-wallet/despesa-registrada', title: 'coin-wallet/despesa-registrada', event: true });
  });
});

describe('a carteira de exemplo fica fora da métrica da carteira de verdade', () => {
  const caminhos = (count) => count.mock.calls.map(([{ path }]) => path);
  const adicionar = async (descricao) => {
    fireEvent.change(screen.getByTestId('value-input'), { target: { value: '10' } });
    fireEvent.change(screen.getByTestId('description-input'), { target: { value: descricao } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
    expect(await screen.findByRole('cell', { name: descricao })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('description-input')).toHaveValue(''));
  };

  it('o exemplo conta como /exemplo e sem evento; ao entrar com e-mail, a carteira volta a contar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ USD: { code: 'USD', name: 'Dólar', ask: '5' } }) })));
    const count = vi.fn();
    window.goatcounter = { count };
    renderWithRouterAndStore(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Experimentar sem e-mail' }));
    await adicionar('Teste no exemplo');
    expect(caminhos(count)).toEqual(['/coin-wallet/', '/coin-wallet/exemplo']);

    fireEvent.click(screen.getByRole('link', { name: 'Abrir a minha carteira' }));
    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'teste@exemplo.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    await adicionar('Teste na carteira');
    expect(caminhos(count).slice(2)).toEqual(['/coin-wallet/', '/coin-wallet/carteira', 'coin-wallet/despesa-registrada']);
  });
});
/* Fim de medicao.test.jsx */
