import { expect, test, type Page } from '@playwright/test';
import { primeiraPagina, simularApi } from './support/api-simulada';

interface ParadaDeFoco {
  readonly descricao: string;
  readonly contornoVisivel: boolean;
  readonly visivelNoTopo: boolean;
}

async function descreverFoco(pagina: Page): Promise<ParadaDeFoco> {
  return pagina.evaluate(() => {
    const elemento = document.activeElement as HTMLElement | null;
    if (!elemento || elemento === document.body) {
      return { descricao: 'body', contornoVisivel: false, visivelNoTopo: false };
    }
    const estilo = getComputedStyle(elemento);
    const caixa = elemento.getBoundingClientRect();
    const noPonto = document.elementFromPoint(
      caixa.left + caixa.width / 2,
      caixa.top + caixa.height / 2,
    );
    const rotulo = elemento.id
      ? `#${elemento.id}`
      : (elemento.textContent ?? '').replace(/\s+/g, ' ').trim();
    return {
      descricao: `${elemento.tagName.toLowerCase()} ${rotulo}`,
      contornoVisivel: estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0,
      visivelNoTopo: noPonto !== null && (noPonto === elemento || elemento.contains(noPonto)),
    };
  });
}

async function abrirLista(pagina: Page): Promise<void> {
  await simularApi(pagina);
  await pagina.goto('/');
  await expect(pagina.locator('h2#resultado')).toHaveText('15 recursos encontrados');
}

test.describe('Navegação por teclado', () => {
  test('o link de pular leva o foco ao conteúdo principal', async ({ page }) => {
    await abrirLista(page);

    await page.keyboard.press('Tab');
    const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(pular).toBeFocused();
    await expect(pular).toBeInViewport();
    expect((await descreverFoco(page)).contornoVisivel).toBe(true);

    await page.keyboard.press('Enter');
    await expect(page.locator('main#conteudo')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Buscar por palavra-chave')).toBeFocused();
  });

  test('Tab percorre a página na ordem visual, com foco visível e sem ficar escondido', async ({
    page,
  }) => {
    await abrirLista(page);

    const titulos = primeiraPagina.data.map((recurso) => `a ${recurso.titulo}`);
    const esperado = [
      'a Pular para o conteúdo',
      'input #busca',
      'select #tema',
      'select #formato',
      'button Aplicar filtros',
      ...titulos,
      'a Próxima',
      'body',
      'a Pular para o conteúdo',
    ];

    const paradas: ParadaDeFoco[] = [];
    while (paradas.length < esperado.length) {
      await page.keyboard.press('Tab');
      paradas.push(await descreverFoco(page));
    }
    expect(paradas.map((parada) => parada.descricao)).toEqual(esperado);

    for (const parada of paradas.filter((item) => item.descricao !== 'body')) {
      expect(parada.contornoVisivel, `contorno de foco em "${parada.descricao}"`).toBe(true);
      expect(parada.visivelNoTopo, `"${parada.descricao}" não pode ficar coberto`).toBe(true);
    }
  });

  test('filtrar só com teclado anuncia a contagem na região aria-live', async ({ page }) => {
    await abrirLista(page);

    await page.getByLabel('Tema').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByLabel('Tema')).toHaveValue('agua');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Aplicar filtros' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\?tema=agua$/);
    await expect(page.locator('h2#resultado')).toHaveText('2 recursos encontrados no tema Água');

    const regiao = page.locator('.cdk-live-announcer-element');
    await expect(regiao).toHaveAttribute('aria-live', 'polite');
    await expect(regiao).toHaveText('2 recursos encontrados no tema Água.');

    await page.getByRole('button', { name: 'Aplicar filtros' }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByLabel('Buscar por palavra-chave')).toBeFocused();
    await page.keyboard.type('vulcao');
    await page.keyboard.press('Enter');

    await expect(regiao).toHaveText('Nenhum recurso encontrado para “vulcao” no tema Água.');
  });

  test('abrir um recurso leva o foco ao título e voltar devolve o foco ao card', async ({
    page,
  }) => {
    await abrirLista(page);
    const recurso = primeiraPagina.data[1];
    const card = page.getByRole('link', { name: recurso.titulo });

    await card.focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(`/recursos/${recurso.slug}`);
    const titulo = page.getByRole('heading', { level: 1, name: recurso.titulo });
    await expect(titulo).toBeFocused();
    await expect(page).toHaveTitle(`${recurso.titulo} | Catálogo de Recursos`);

    await page.keyboard.press('Shift+Tab');
    const voltar = page.getByRole('link', { name: 'Voltar para a lista' });
    await expect(voltar).toBeFocused();
    expect((await descreverFoco(page)).contornoVisivel).toBe(true);
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/');
    await expect(card).toBeFocused();
    expect((await descreverFoco(page)).contornoVisivel).toBe(true);
  });
});
