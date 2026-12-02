import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Notificacao } from './notificacao.model';

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly http = inject(HttpClient);
  private readonly url = 'http://localhost:8081/notificacoes';

  listar(): Observable<Notificacao[]> {
    return this.http.get<Notificacao[]>(this.url);
  }
}