export function urlDoBanco(ambiente: NodeJS.ProcessEnv = process.env): string {
  const url = ambiente.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('A variável DATABASE_URL não está definida. Veja o .env.example da catalogo-api.');
  }
  return url;
}
