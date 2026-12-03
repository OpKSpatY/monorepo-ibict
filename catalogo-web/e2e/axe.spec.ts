import { expect, test, type Page } from '@playwright/test';
import { simularApi, type CenarioDaApi } from './support/api-simulada';
import { esperarSemViolacoes } from './support/axe';

interface Estado {
  readonly nome: string;
  readonly url: string;
  readonly cenario?: CenarioDaApi;
  readonly titulo: string;
  readonly pronto: (pagina: Page) => Promise<void>;
}

const SITE = 'Catálogo de Recursos';

const estados: Estado[] = [
  {
    nome: 'lista pronta',
    url: '/',
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.locator('h2#resultado')).toHaveText('15 recursos encontrados');
      await expect(
        pagina.getByRole('listitem').filter({ has: pagina.getByRole('heading', { level: 3 }) }),
      ).toHaveCount(3);
    },
  },
  {
    nome: 'lista filtrada',
    url: '/?tema=agua',
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.locator('h2#resultado')).toHaveText(
        '2 recursos encontrados no tema Água',
      );
      await expect(pagina.getByRole('button', { name: 'Limpar filtros' })).toBeVisible();
    },
  },
  {
    nome: 'lista vazia',
    url: '/?q=vulcao',
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.locator('h2#resultado')).toHaveText('Nenhum recurso encontrado');
      await expect(pagina.getByText('Não achamos recursos para “vulcao”.')).toBeVisible();
      await expect(pagina.getByRole('button', { name: 'Limpar busca e filtros' })).toBeVisible();
    },
  },
  {
    nome: 'lista carregando',
    url: '/',
    cenario: { recursos: 'sem-resposta' },
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.locator('h2#resultado')).toHaveText('Carregando recursos...');
      await expect(pagina.locator('section[aria-busy="true"]')).toBeAttached();
    },
  },
  {
    nome: 'lista com erro da API',
    url: '/',
    cenario: { recursos: 'erro-interno' },
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('alert')).toContainText(
        'Não foi possível carregar os recursos.',
      );
      await expect(pagina.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
    },
  },
  {
    nome: 'lista sem conexão',
    url: '/',
    cenario: { recursos: 'sem-conexao' },
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('alert')).toContainText('Verifique sua conexão com a internet');
    },
  },
  {
    nome: 'filtro inválido',
    url: '/?tema=oceano',
    titulo: `Encontre recursos | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.locator('h2#resultado')).toHaveText('Filtros inválidos');
      await expect(pagina.getByRole('alert')).toContainText('O tema "oceano" não existe.');
    },
  },
  {
    nome: 'detalhe',
    url: '/recursos/agua-de-onde-vem',
    titulo: `Água: de onde vem e para onde vai | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('heading', { level: 1 })).toHaveText(
        'Água: de onde vem e para onde vai',
      );
      await expect(pagina.getByRole('link', { name: 'Acessar recurso' })).toBeVisible();
    },
  },
  {
    nome: 'detalhe carregando',
    url: '/recursos/agua-de-onde-vem',
    cenario: { detalhe: 'sem-resposta' },
    titulo: `Carregando recurso | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('status')).toHaveText('Carregando recurso...');
    },
  },
  {
    nome: 'detalhe com erro da API',
    url: '/recursos/agua-de-onde-vem',
    cenario: { detalhe: 'erro-interno' },
    titulo: `Erro ao carregar o recurso | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('alert')).toContainText('Não foi possível carregar o recurso.');
    },
  },
  {
    nome: 'recurso inexistente',
    url: '/recursos/recurso-que-saiu',
    titulo: `Recurso não encontrado | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('heading', { level: 1 })).toHaveText('Recurso não encontrado');
    },
  },
  {
    nome: 'página não encontrada',
    url: '/pagina-que-nao-existe',
    titulo: `Página não encontrada | ${SITE}`,
    pronto: async (pagina) => {
      await expect(pagina.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    },
  },
];

test.describe('axe-core, WCAG 2.2 A e AA', () => {
  for (const estado of estados) {
    test(estado.nome, async ({ page }) => {
      await simularApi(page, estado.cenario);
      await page.goto(estado.url);
      await estado.pronto(page);
      await expect(page).toHaveTitle(estado.titulo);

      await esperarSemViolacoes(page);
    });
  }
});
