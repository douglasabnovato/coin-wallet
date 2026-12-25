/* O que vai junto com a publicação: cartão do link compartilhado, cache e cabeçalhos do netlify.toml */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const SITE = 'https://coin-wallet-app.netlify.app';

/* Regras [[headers]] do netlify.toml: caminho e pares "Nome = valor". Só o formato usado aqui, com * no fim do caminho. */
const regras = readFileSync('netlify.toml', 'utf8').split('[[headers]]').slice(1).map((bloco) => ({
  para: bloco.match(/^\s*for = "(.+)"/m)[1],
  valores: Object.fromEntries([...bloco.split('[headers.values]')[1].matchAll(/^\s*([\w-]+) = "(.+)"/gm)].map((m) => [m[1], m[2]])),
}));
const cabecalhos = (caminho) => Object.assign({}, ...regras
  .filter((r) => (r.para.endsWith('*') ? caminho.startsWith(r.para.slice(0, -1)) : caminho === r.para))
  .map((r) => r.valores));

test('o link compartilhado tem título, descrição e imagem no tamanho declarado', async ({ page }) => {
  await page.goto('./');
  const meta = (p) => page.locator(`meta[property="og:${p}"]`).getAttribute('content');
  expect(await meta('title')).toContain('Coin Wallet');
  expect(await meta('description')).toContain('reais');
  expect(await meta('url')).toBe(`${SITE}/`);
  const imagem = await meta('image');
  expect(imagem.startsWith(`${SITE}/`)).toBe(true);

  const caminho = new URL(imagem).pathname;
  const resposta = await page.request.get(caminho);
  expect(resposta.headers()['content-type']).toBe('image/jpeg');
  expect((await resposta.body()).length).toBeLessThan(300_000);
  const tamanho = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [String(img.naturalWidth), String(img.naturalHeight)];
  }, caminho);
  expect(tamanho).toEqual([await meta('image:width'), await meta('image:height')]);
});

test('só os arquivos com hash no nome ficam guardados no navegador', async ({ page }) => {
  await page.goto('./');
  const arquivos = await page.evaluate(() => [...document.querySelectorAll('script[src], link[rel="stylesheet"]')]
    .map((el) => new URL(el.src || el.href).pathname));
  expect(arquivos.length).toBeGreaterThanOrEqual(2);
  for (const caminho of arquivos) {
    expect(caminho).toMatch(/^\/assets\/.+-[\w-]{8}\.(js|css)$/);
    expect(cabecalhos(caminho)['Cache-Control']).toBe('public, max-age=31536000, immutable');
  }
  for (const caminho of ['/', '/index.html', '/carteira', '/favicon.ico', '/cartao.jpg']) {
    expect(cabecalhos(caminho)['Cache-Control']).toBeUndefined();
  }
});

test('página e arquivos saem com os cabeçalhos básicos de segurança', () => {
  for (const caminho of ['/', '/carteira', '/assets/index-abc12345.js']) {
    expect(cabecalhos(caminho)).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    });
  }
});
/* Fim de publicacao.pw.js */
