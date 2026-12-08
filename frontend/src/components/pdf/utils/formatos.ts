export function formatarDataPDF(data: Date = new Date()): string {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function formatarQuantidade(
  quantidade: number,
  unidadeMedida?: string | null,
): string {
  const valor = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 4,
  }).format(quantidade);
  return unidadeMedida ? `${valor} ${unidadeMedida}` : valor;
}

export function nomeArquivoSeguro(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    || 'Documento';
}
