import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const CRITERIOS_WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function esperarSemViolacoes(pagina: Page): Promise<void> {
  const resultado = await new AxeBuilder({ page: pagina }).withTags(CRITERIOS_WCAG).analyze();
  const violacoes = resultado.violations.map((violacao) => ({
    regra: violacao.id,
    impacto: violacao.impact,
    descricao: violacao.help,
    elementos: violacao.nodes.map((no) => no.target.join(' ')),
  }));
  expect(violacoes, JSON.stringify(violacoes, null, 2)).toEqual([]);
}
