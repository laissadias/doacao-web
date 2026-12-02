import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Doacao, StatusDoacao } from './doacao.model';
import { DoacaoService } from './doacao.service';
import { Notificacao } from './notificacao.model';
import { NotificacaoService } from './notificacao.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit, OnDestroy {
  private readonly servico = inject(DoacaoService);
  private readonly servicoNotificacoes = inject(NotificacaoService);

  protected readonly doacoes = signal<Doacao[]>([]);
  protected readonly erro = signal('');
  protected readonly aviso = signal('');

  protected readonly notificacoes = signal<Notificacao[]>([]);
  protected readonly notificacoesIndisponiveis = signal(false);
  private temporizador: ReturnType<typeof setInterval> | undefined;

  protected readonly alimento = signal('');
  protected readonly nomeDoador = signal('');
  protected readonly quantidadeKg = signal<number | null>(null);
  protected readonly validadeEmDias = signal<number | null>(null);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly errosFormulario = signal<string[]>([]);

  ngOnInit(): void {
    this.carregar();
    this.carregarNotificacoes();
    this.temporizador = setInterval(() => this.carregarNotificacoes(), 3000);
  }

  ngOnDestroy(): void {
    if (this.temporizador !== undefined) {
      clearInterval(this.temporizador);
    }
  }

  private carregar(): void {
    this.servico.listar().subscribe({
      next: (lista) => this.doacoes.set(lista),
      error: () => this.erro.set('Não foi possível carregar as doações. A API está no ar?'),
    });
  }

  private carregarNotificacoes(): void {
    this.servicoNotificacoes.listar().subscribe({
      next: (lista) => {
        this.notificacoes.set(lista);
        this.notificacoesIndisponiveis.set(false);
      },
      error: () => this.notificacoesIndisponiveis.set(true),
    });
  }

  protected salvar(): void {
    this.errosFormulario.set([]);

    const quantidade = this.quantidadeKg();
    const validade = this.validadeEmDias();

    if (quantidade === null || validade === null) {
      this.errosFormulario.set(['Preencha a quantidade e a validade.']);
      return;
    }

    const dados: Doacao = {
      alimento: this.alimento(),
      nomeDoador: this.nomeDoador(),
      quantidadeKg: quantidade,
      validadeEmDias: validade,
    };

    const id = this.editandoId();
    const chamada = id === null ? this.servico.cadastrar(dados) : this.servico.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.limparFormulario();
        this.carregar();
      },
      error: (resposta: HttpErrorResponse) => this.tratarErroFormulario(resposta),
    });
  }

  protected editar(doacao: Doacao): void {
    this.errosFormulario.set([]);
    this.alimento.set(doacao.alimento);
    this.nomeDoador.set(doacao.nomeDoador);
    this.quantidadeKg.set(doacao.quantidadeKg);
    this.validadeEmDias.set(doacao.validadeEmDias);
    this.editandoId.set(doacao.id ?? null);
  }

  protected cancelarEdicao(): void {
    this.limparFormulario();
  }

  protected remover(doacao: Doacao): void {
    if (doacao.id === undefined) {
      return;
    }
    if (!confirm(`Remover a doação de ${doacao.alimento}?`)) {
      return;
    }

    this.aviso.set('');
    this.servico.remover(doacao.id).subscribe({
      next: () => {
        if (this.editandoId() === doacao.id) {
          this.limparFormulario();
        }
        this.carregar();
      },
      error: (resposta: HttpErrorResponse) => this.aviso.set(this.mensagemDeErro(resposta)),
    });
  }

  protected reservar(doacao: Doacao): void {
    this.executarAcao(doacao, (id) => this.servico.reservar(id));
  }

  protected entregar(doacao: Doacao): void {
    this.executarAcao(doacao, (id) => this.servico.entregar(id));
  }

  private executarAcao(doacao: Doacao, acao: (id: number) => Observable<Doacao>): void {
    if (doacao.id === undefined) {
      return;
    }

    this.aviso.set('');
    acao(doacao.id).subscribe({
      next: () => this.carregar(),
      error: (resposta: HttpErrorResponse) => {
        this.aviso.set(this.mensagemDeErro(resposta));
        this.carregar();
      },
    });
  }

  private mensagemDeErro(resposta: HttpErrorResponse): string {
    const corpo = resposta.error as { erro?: string } | null;

    if (resposta.status === 409 && corpo?.erro) {
      return corpo.erro;
    }
    if (resposta.status === 404) {
      return 'Doação não encontrada. Ela pode ter sido removida.';
    }
    return 'Não foi possível concluir a ação. A API está no ar?';
  }

  private tratarErroFormulario(resposta: HttpErrorResponse): void {
    if (resposta.status === 400 && resposta.error) {
      this.errosFormulario.set(Object.values(resposta.error as Record<string, string>));
    } else {
      this.errosFormulario.set([this.mensagemDeErro(resposta)]);
    }
  }

  private limparFormulario(): void {
    this.alimento.set('');
    this.nomeDoador.set('');
    this.quantidadeKg.set(null);
    this.validadeEmDias.set(null);
    this.editandoId.set(null);
    this.errosFormulario.set([]);
  }

  protected rotulo(status?: StatusDoacao): string {
    switch (status) {
      case 'RESERVADA':
        return 'Reservada';
      case 'ENTREGUE':
        return 'Entregue';
      default:
        return 'Disponível';
    }
  }

  protected classeStatus(status?: StatusDoacao): string {
    return `status status-${(status ?? 'DISPONIVEL').toLowerCase()}`;
  }

  protected classeNotificacao(tipo: string): string {
    switch (tipo) {
      case 'RESERVADA':
        return 'status status-reservada';
      case 'ENTREGUE':
        return 'status status-entregue';
      default:
        return 'status status-disponivel';
    }
  }

  protected horario(valor: string | number): string {
    const data = typeof valor === 'number' ? new Date(valor < 1e12 ? valor * 1000 : valor) : new Date(valor);
    return data.toLocaleString('pt-BR');
  }

  protected situacao(doacao: Doacao): string {
    if (doacao.status === 'RESERVADA' || doacao.status === 'ENTREGUE') {
      return '—';
    }
    if (doacao.validadeEmDias <= 0) {
      return 'Vencida';
    }
    if (doacao.validadeEmDias <= 2) {
      return 'Urgente';
    }
    return 'Ok';
  }
}