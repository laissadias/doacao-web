# Doação Web

![CI](https://github.com/laissadias/doacao-web/actions/workflows/ci.yml/badge.svg)

Front-end em Angular da plataforma de doações de alimentos. Lista as doações cadastradas e permite cadastrar novas, consumindo a API do [doacao-service](https://github.com/laissadias/doacao-service).

## Tecnologias

- Angular (componentes standalone e signals)
- TypeScript
- HTML5 e CSS3

## Como executar

Pré-requisitos: Node.js (versão LTS) e a API do `doacao-service` rodando em `http://localhost:8080`.

```bash
npm install
ng serve
```

A aplicação abre em `http://localhost:4200`.

## Funcionalidades

- Listagem de doações com a situação de validade (Ok, Urgente ou Vencida)
- Cadastro de doação, com exibição das mensagens de validação devolvidas pela API
- Edição e remoção de doações

## Próximos passos

- Edição e remoção de doações
- Testes automatizados do front-end
- Pipeline de CI com GitHub Actions
- Autenticação com Keycloak

[def]: https://github.com/laissadias/doacao-web/actions/workflows/ci.yml/badge.svg