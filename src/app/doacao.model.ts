export type StatusDoacao = 'DISPONIVEL' | 'RESERVADA' | 'ENTREGUE';

export interface Doacao {
  id?: number;
  alimento: string;
  nomeDoador: string;
  quantidadeKg: number;
  validadeEmDias: number;
  status?: StatusDoacao;
}