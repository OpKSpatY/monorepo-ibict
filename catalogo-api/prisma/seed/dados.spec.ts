import { FORMATOS, LICENCAS, ODS, RECURSOS, TEMAS } from './dados.js';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function repetidos(valores: string[]): string[] {
  return valores.filter((valor, indice) => valores.indexOf(valor) !== indice);
}

describe('Dados do seed', () => {
  it('traz os 17 ODS, numerados de 1 a 17', () => {
    expect(ODS.map((ods) => ods.numero)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });

  it('tem entre 15 e 30 recursos', () => {
    expect(RECURSOS.length).toBeGreaterThanOrEqual(15);
    expect(RECURSOS.length).toBeLessThanOrEqual(30);
  });

  it.each([
    ['temas', TEMAS.map((t) => t.slug)],
    ['formatos', FORMATOS.map((f) => f.slug)],
    ['licenças', LICENCAS.map((l) => l.codigo)],
    ['recursos', RECURSOS.map((r) => r.slug)],
    ['links dos recursos', RECURSOS.map((r) => r.link)],
  ])('não repete chave em %s', (_, chaves) => {
    expect(repetidos(chaves)).toEqual([]);
  });

  it('usa slugs em minúsculas, sem acento e separados por hífen', () => {
    const slugs = [...TEMAS, ...FORMATOS, ...RECURSOS].map((item) => item.slug);
    expect(slugs.filter((slug) => !SLUG.test(slug))).toEqual([]);
  });

  it('liga cada tema a ODS existentes', () => {
    const numeros = new Set(ODS.map((ods) => ods.numero));
    for (const tema of TEMAS) {
      expect(tema.ods.length).toBeGreaterThan(0);
      expect(tema.ods.every((numero) => numeros.has(numero))).toBe(true);
    }
  });

  it('referencia só formatos, licenças e temas cadastrados', () => {
    const formatos = new Set(FORMATOS.map((f) => f.slug));
    const licencas = new Set(LICENCAS.map((l) => l.codigo));
    const temas = new Set(TEMAS.map((t) => t.slug));
    for (const recurso of RECURSOS) {
      expect(formatos.has(recurso.formato), recurso.slug).toBe(true);
      expect(licencas.has(recurso.licenca), recurso.slug).toBe(true);
      expect(recurso.temas.length, recurso.slug).toBeGreaterThan(0);
      expect(recurso.temas.every((tema) => temas.has(tema)), recurso.slug).toBe(true);
      expect(repetidos(recurso.temas), recurso.slug).toEqual([]);
    }
  });

  it('cobre todos os temas, formatos e licenças com pelo menos um recurso', () => {
    const usados = (campo: (r: (typeof RECURSOS)[number]) => string[]) => new Set(RECURSOS.flatMap(campo));
    expect(TEMAS.map((t) => t.slug).filter((slug) => !usados((r) => r.temas).has(slug))).toEqual([]);
    expect(FORMATOS.map((f) => f.slug).filter((slug) => !usados((r) => [r.formato]).has(slug))).toEqual([]);
    expect(LICENCAS.map((l) => l.codigo).filter((codigo) => !usados((r) => [r.licenca]).has(codigo))).toEqual([]);
  });

  it('informa o idioma de cada recurso em código BCP 47', () => {
    expect(RECURSOS.filter((r) => !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(r.idioma)).map((r) => r.slug)).toEqual([]);
  });

  it('traz apenas recursos em português', () => {
    expect(RECURSOS.filter((r) => !/^pt(-[A-Z]{2})?$/.test(r.idioma)).map((r) => r.slug)).toEqual([]);
  });

  it('usa links https e faixa etária válida', () => {
    for (const recurso of RECURSOS) {
      expect(recurso.link, recurso.slug).toMatch(/^https:\/\//);
      expect(recurso.idadeMinima, recurso.slug).toBeGreaterThanOrEqual(0);
      if (recurso.idadeMaxima !== null) {
        expect(recurso.idadeMaxima, recurso.slug).toBeGreaterThanOrEqual(recurso.idadeMinima);
      }
    }
  });

  it('respeita os tamanhos das colunas do banco', () => {
    for (const recurso of RECURSOS) {
      expect(recurso.slug.length, recurso.slug).toBeLessThanOrEqual(160);
      expect(recurso.titulo.length, recurso.slug).toBeLessThanOrEqual(200);
      expect(recurso.link.length, recurso.slug).toBeLessThanOrEqual(500);
    }
    for (const licenca of LICENCAS) {
      expect(licenca.codigo.length).toBeLessThanOrEqual(40);
      expect(licenca.nome.length).toBeLessThanOrEqual(120);
    }
  });
});
