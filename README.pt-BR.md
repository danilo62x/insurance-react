# Seguros / React

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de seguradora/corretora em React 19 + Tailwind: site público (produtos de seguro, cotação) e área do corretor com dashboard (apólices, prêmio, sinistros, renovações), apólices, cotações (pipeline), sinistros (claims), segurados e financeiro. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Apólices com status, prêmio e parcelas
- Cotações em pipeline + converter em apólice
- Sinistros (claims) com timeline de status
- Dashboard: prêmio, sinistralidade, renovações
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Produtos: Auto, vida, residencial…
- Cotações: Pipeline e conversão
- Sinistros: Timeline de status
- Dashboard: Prêmio e renovações

## Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Zustand
- React Router 7
- ApexCharts
- Formik

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `corretor@seguros.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, ins, layout, ui
├── data/
├── hooks/
├── i18n/  locales
├── lib/
├── pages/  app, public
├── stores/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- Vue 3: https://github.com/danilo62x/insurance-vue3
- Angular 19: https://github.com/danilo62x/insurance-angular
- Laravel 11: https://github.com/danilo62x/insurance-laravel
- HTML estático: https://github.com/danilo62x/insurance-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
