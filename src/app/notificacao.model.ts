export interface Notificacao {
  id: number;
  tipo: string;
  doacaoId: number;
  mensagem: string;
  criadaEm: string | number;
}