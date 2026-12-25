/* Medição: só no site publicado, com o código do portfólio e sem dado pessoal */
import { deveMedir, GOATCOUNTER_URL, iniciarMedicao, registrarEvento, registrarRota } from '../utils/medicao';

const publicado = { producao: true, hostname: 'coin-wallet-app.netlify.app', automatizado: false };

afterEach(() => {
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
