import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DoacaoService } from './doacao.service';

describe('DoacaoService', () => {
  let service: DoacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DoacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('listar() faz GET em /doacoes', () => {
    let resultado: unknown;
    service.listar().subscribe((dados) => (resultado = dados));

    const req = http.expectOne('http://localhost:8080/doacoes');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, alimento: 'Arroz' }]);

    expect(resultado).toEqual([{ id: 1, alimento: 'Arroz' }]);
  });

  it('reservar() faz POST em /doacoes/1/reservar', () => {
    service.reservar(1).subscribe();

    const req = http.expectOne('http://localhost:8080/doacoes/1/reservar');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('entregar() faz POST em /doacoes/1/entregar', () => {
    service.entregar(1).subscribe();

    const req = http.expectOne('http://localhost:8080/doacoes/1/entregar');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('remover() faz DELETE em /doacoes/1', () => {
    service.remover(1).subscribe();

    const req = http.expectOne('http://localhost:8080/doacoes/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});