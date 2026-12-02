/**
 * Tokens visuais oficiais do Legal Flow.
 * Fonte única da verdade para cores e tipografia — interface e blocos.
 */

export const ui = {
  header: '#101419',
  sidebar: '#211313',
  gold: '#D2AB66',
  teal: '#16616F',
  canvas: '#F7F7F5',
  grid: '#C9CBCF',
} as const;

/** Cores dos blocos, conforme o PDF de referência do escritório. */
export const palette = {
  green: { fill: '#D5E8D4', stroke: '#82B366' }, // Evento principal
  blue: { fill: '#DAE8FC', stroke: '#6C8EBF' }, // Tarefa do evento
  orange: { fill: '#FFE6CC', stroke: '#D79B00' }, // Proposta de novo evento
  white: { fill: '#FFFFFF', stroke: '#1A1A1A' }, // Andamentos
  gateway: { fill: '#DAE8FC', stroke: '#2B4C7E', mark: '#1E3A5F' },
  ink: '#1A1A1A',
} as const;

export const edgeStyle = {
  stroke: '#1A1A1A',
  strokeWidth: 1.25,
  selected: '#C29A52',
  arrowLength: 9,
  arrowHalfWidth: 4.5,
  borderRadius: 3,
  offset: 20,
} as const;

export type EdgeTone = 'neutral' | 'positive' | 'negative';

/** Rótulos de seta: azul para positivo (CONCLUÍDO, ACEITO), vermelho para negativo. */
export const edgeLabelColor: Record<EdgeTone, string> = {
  neutral: '#1A1A1A',
  positive: '#1F4E79',
  negative: '#B42318',
};

export const blockFont = {
  family: 'Arial, Helvetica, sans-serif',
  size: 11,
  smallSize: 9.5,
  lineHeight: 1.25,
  color: '#1A1A1A',
} as const;

/** Tamanho (px) dos pontos de conexão — usado para ancorar as setas exatamente na borda. */
export const HANDLE_SIZE = 10;
