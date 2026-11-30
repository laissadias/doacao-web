import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Doacao } from './doacao.model';
import { DoacaoService } from './doacao.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly servico = inject(DoacaoService);

  protected readonly doacoes = signal<Doacao[]>([]);
  protected readonly erro = signal('');

  protected readonly alimento = signal('');
  protected readonly nomeDoador = signal('');
  protected readonly quantidadeKg = signal<number | null>(null);
  protected readonly validadeEmDias = signal<number | null>(null);
  protected readonly errosFormulario = signal<string[]>([]);

  ngOnInit(): void {
    this.carregar();
  }

  private carregar(): void {
    this.servico.listar().subscribe({
      next: (lista) => this.doacoes.set(lista),
      error: () => this.erro.set('Não foi possível carregar as doações. A API está no ar?'),
    });
  }

  protected cadastrar(): void {
    this.errosFormulario.set([]);

    const quantidade = this.quantidadeKg();
    const validade = this.validadeEmDias();

    if (quantidade === null || validade === null) {
      this.errosFormulario.set(['Preencha a quantidade e a validade.']);
      return;
    }

    const nova: Doacao = {
      alimento: this.alimento(),
      nomeDoador: this.nomeDoador(),
      quantidadeKg: quantidade,
      validadeEmDias: validade,
    };

    this.servico.cadastrar(nova).subscribe({
      next: () => {
        this.limparFormulario();
        this.carregar();
      },
      error: (resposta: HttpErrorResponse) => {
        if (resposta.status === 400 && resposta.error) {
          this.errosFormulario.set(Object.values(resposta.error as Record<string, string>));
        } else {
          this.errosFormulario.set(['Não foi possível cadastrar. A API está no ar?']);
        }
      },
    });
  }

  private limparFormulario(): void {
    this.alimento.set('');
    this.nomeDoador.set('');
    this.quantidadeKg.set(null);
    this.validadeEmDias.set(null);
  }

  protected situacao(doacao: Doacao): string {
    if (doacao.validadeEmDias <= 0) {
      return 'Vencida';
    }
    if (doacao.validadeEmDias <= 2) {
      return 'Urgente';
    }
    return 'Ok';
  }
}