export function formatarFaixaEtaria(idadeMinima: number, idadeMaxima: number | null): string {
  if (idadeMaxima === null) return `A partir de ${idadeMinima} anos`;
  if (idadeMaxima === idadeMinima) return `${idadeMinima} anos`;
  return `${idadeMinima} a ${idadeMaxima} anos`;
}
