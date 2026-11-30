import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Doacao } from './doacao.model';

@Injectable({ providedIn: 'root' })
export class DoacaoService {
  private readonly http = inject(HttpClient);
  private readonly url = 'http://localhost:8080/doacoes';

  listar(): Observable<Doacao[]> {
    return this.http.get<Doacao[]>(this.url);
  }

  cadastrar(doacao: Doacao): Observable<Doacao> {
    return this.http.post<Doacao>(this.url, doacao);
  }

  atualizar(id: number, doacao: Doacao): Observable<Doacao> {
    return this.http.put<Doacao>(`${this.url}/${id}`, doacao);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  reservar(id: number): Observable<Doacao> {
    return this.http.post<Doacao>(`${this.url}/${id}/reservar`, null);
  }

  entregar(id: number): Observable<Doacao> {
    return this.http.post<Doacao>(`${this.url}/${id}/entregar`, null);
  }
}