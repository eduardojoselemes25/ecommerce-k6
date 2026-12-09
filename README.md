# Testes de Performance — eCommerce Performance Lab

Projeto desenvolvido com **Grafana k6** como parte da pós-graduação em Automação de Testes de Software.

O objetivo é aplicar conceitos de testes de performance utilizando a API eCommerce Performance Lab disponibilizada pelo professor.

Os scripts de performance ficam em um repositório separado do código-fonte da API, sem necessidade de modificar a implementação original.

## 1. Tecnologias utilizadas

- Grafana k6
- JavaScript
- Node.js
- API eCommerce Performance Lab
- Git e GitHub

## 2. Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

- Node.js e npm
- Grafana k6
- Git

Também é necessário baixar os dois repositórios.

## 3. Preparação do ambiente

### 3.1 Clonar os repositórios

Crie uma pasta para organizar os projetos:

```bash
mkdir pos-performance
cd pos-performance
```

Clone a API disponibilizada pelo professor:

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
```

Clone o projeto de testes de performance:

```bash
git clone https://github.com/eduardojoselemes25/ecommerce-k6.git
```

A estrutura ficará organizada da seguinte forma:

```text
pos-performance/
├── ecommerce_performance_lab_api/
└── ecommerce-k6/
```

### 3.2 Iniciar a API

Abra um primeiro terminal e acesse a pasta da API:

```bash
cd ecommerce_performance_lab_api
npm install
npm start
```

A API deverá estar disponível em:

`http://localhost:3000`

Mantenha esse terminal aberto durante a execução dos testes.

### 3.3 Executar os testes

Abra um segundo terminal e acesse a pasta do projeto:

```bash
cd ecommerce-k6
```

Os comandos utilizam a variável de ambiente `BASE_URL` para informar o endereço da API.

## 4. Estrutura do projeto

```text
ecommerce-k6/
├── data/
│   └── usuarios.json
├── docs/
│   └── BONUS_EVIDENCIAS.md
├── helpers/
│   └── catalog.js
├── reports/
│   └── search-investigation-dashboard.html
├── scenarios/
│   ├── closed-workload.js
│   ├── open-workload.js
│   ├── orders-investigation.js
│   └── search-investigation.js
├── scripts/
│   └── gerar-dashboard.sh
├── tests/
│   ├── auth-flow.js
│   └── smoke.js
├── .gitignore
└── README.md
```

## 5. Requisitos implementados

A tabela abaixo apresenta onde cada conceito solicitado no trabalho foi aplicado no código.

| Conceito | Arquivo / implementação |
|---|---|
| Ramp-up e ramp-down (stages) | `scenarios/closed-workload.js`, `open-workload.js`, `orders-investigation.js` e `search-investigation.js` |
| Think Time (sleep) | `tests/auth-flow.js` e `scenarios/closed-workload.js` |
| Checks | `tests/smoke.js`, `tests/auth-flow.js` e cenários de performance |
| Thresholds | `options.thresholds` nos testes e cenários |
| Geração dinâmica de dados | `tests/auth-flow.js`, com geração de e-mails únicos |
| Reaproveitamento de dados de outra request | `tests/auth-flow.js` e `scenarios/orders-investigation.js`, com utilização do token JWT |
| Variáveis de ambiente | `BASE_URL`, utilizada nos scripts |
| Massa de dados externa | `data/usuarios.json` |
| SharedArray | `tests/auth-flow.js`, para leitura compartilhada dos usuários |
| Função setup() | `tests/auth-flow.js` e `scenarios/orders-investigation.js` |
| Métricas customizadas | Métricas `Trend` e `Counter` nos testes e cenários |
| Modelo de carga fechado | `scenarios/closed-workload.js`, utilizando usuários virtuais (VUs) |
| Modelo de carga aberto | `scenarios/open-workload.js`, utilizando `ramping-arrival-rate` |
| Modularização | `helpers/catalog.js`, com funções reutilizadas pelos cenários |

### 5.1 Detalhamento de alguns conceitos

**Dados dinâmicos:** no fluxo de autenticação, os e-mails são gerados dinamicamente utilizando informações de identificação da execução, evitando cadastros repetidos.

**Reaproveitamento de dados:** após realizar o login, o token JWT retornado pela API é utilizado em uma requisição autenticada. No cenário de consulta de pedidos, o token é obtido no `setup()` e reutilizado durante o teste.

**SharedArray:** a massa de usuários é carregada do arquivo externo `data/usuarios.json`, permitindo compartilhar os dados entre os usuários virtuais.

**Métricas customizadas:** foram utilizadas métricas para acompanhar os cadastros realizados e os tempos de resposta dos endpoints investigados.

**Modelo fechado:** a quantidade de usuários virtuais é controlada durante a execução.

**Modelo aberto:** a taxa de chegada das requisições é controlada por meio do executor `ramping-arrival-rate`.

## 6. Execução dos testes

Todos os comandos devem ser executados dentro da pasta `ecommerce-k6`, mantendo a API em execução no primeiro terminal.

### 6.1 Teste básico

```bash
k6 run -e BASE_URL=http://localhost:3000 tests/smoke.js
```

### 6.2 Fluxo de autenticação

```bash
k6 run -e BASE_URL=http://localhost:3000 tests/auth-flow.js
```

### 6.3 Modelo de carga fechada

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/closed-workload.js
```

### 6.4 Modelo de carga aberta

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/open-workload.js
```

### 6.5 Investigaçãoß