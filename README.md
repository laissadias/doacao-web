# Doação Web

![CI](https://github.com/laissadias/doacao-web/actions/workflows/ci.yml/badge.svg)

Front-end da plataforma de **banco de alimentos**, feito em **Angular** (componentes standalone, signals e TypeScript). Ele consome a API de doações e acompanha, em tempo quase real, as notificações geradas por eventos de mensageria.

## Funcionalidades

- Cadastro, edição e exclusão de doações
- Ciclo de vida da doação: **Disponível → Reservada → Entregue**
- Tratamento de regras de negócio (por exemplo, não reservar uma doação já reservada), com mensagens claras na tela
- Painel de **notificações** atualizado automaticamente a cada 3 segundos
- Aviso amigável quando a API ou o serviço de notificações estão indisponíveis

## Arquitetura

```
Angular (4200) ──► doacao-service (8080) ──► PostgreSQL
                         │
                         └─► RabbitMQ ──► notificacao-service (8081) ──► PostgreSQL
                                                       ▲
Angular (4200) ────────────────────────────────────────┘ (lê as notificações)
```

Repositórios do sistema:

- [doacao-service](https://github.com/laissadias/doacao-service): API REST (Spring Boot) e publicação de eventos
- [notificacao-service](https://github.com/laissadias/notificacao-service): consumidor dos eventos (RabbitMQ) e API de notificações
- doacao-web (este repositório): interface em Angular

## Tecnologias

Angular, TypeScript, HttpClient, Signals, Vitest e GitHub Actions.

## Como rodar

1. Suba o back-end (a partir da pasta do `doacao-service`):

   ```
   docker compose up -d
   ```

2. Neste projeto, instale as dependências e inicie:

   ```
   npm install
   ng serve
   ```

3. Acesse `http://localhost:4200`.

## Testes

```
ng test --no-watch
```

Os testes validam as chamadas HTTP do serviço (`GET`, `POST` e `DELETE`) e a inicialização do componente principal. O pipeline roda os testes e o build de produção a cada push. 