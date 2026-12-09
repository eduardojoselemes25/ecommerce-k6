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

A tabela abaixo apresenta onde cada conceito solicitado foi aplicado no código.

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

### 6.5 Investigação de busca de produtos

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/search-investigation.js
```

### 6.6 Investigação de consulta de pedidos

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/orders-investigation.js
```

## 7. SLO e critérios de desempenho

Para avaliar o comportamento da API, foram considerados os valores esperados definidos no enunciado do trabalho:

- **Duração média das requisições:** até 400 ms.
- **Taxa de erros:** até 1%.

Além da duração média, também foi acompanhado o percentil P95, que permite observar o tempo de resposta de 95% das requisições.

Nos cenários de teste, os thresholds foram configurados para verificar se o P95 da duração das requisições permanece abaixo de 400 ms e se a taxa de falhas HTTP respeita o limite estabelecido.

Dessa forma, a análise considera tanto os critérios do trabalho quanto os indicadores adicionais acompanhados durante os testes.

## 8. Resultados das investigações de performance

Durante os testes realizados na API eCommerce Performance Lab, foram identificados dois endpoints com comportamento acima dos limites esperados.

### 8.1 Busca de produtos — GET /search/products

Durante o teste de carga aberta, foi identificada degradação no tempo de resposta. O mesmo cenário foi executado duas vezes para verificar a repetibilidade dos resultados.

| Indicador | 1ª execução | 2ª execução |
|---|---:|---:|
| Requisições concluídas | 987 | 987 |
| Taxa média observada | 49,85 req/s | 49,89 req/s |
| Latência média | 1.429 ms | 1.429 ms |
| P95 (`http_req_duration`) | aproximadamente 2.000 ms | aproximadamente 2.000 ms |
| P95 (métrica customizada) | 2.005,67 ms | 2.005,89 ms |
| Falhas HTTP | 0% | 0% |
| Checks aprovados | 100% | 100% |

**Resultado:** as duas execuções apresentaram degradação de latência, com P95 aproximadamente cinco vezes acima do SLO de 400 ms. Não foram observadas falhas HTTP ou checks reprovados.

### 8.2 Consulta de pedidos — GET /orders

Durante o teste de carga aberta, foram identificadas falhas nas requisições autenticadas. O cenário também foi executado duas vezes para verificar a repetibilidade do comportamento.

| Indicador | 1ª execução | 2ª execução |
|---|---:|---:|
| Requisições HTTP totais | 538 | 538 |
| Consultas ao endpoint de pedidos | 537 | 537 |
| Consultas aprovadas | 496 | 492 |
| Consultas reprovadas | 41 | 45 |
| Taxa de falha nas consultas | 7,64% | 8,38% |
| `http_req_failed` global do teste | 7,62% | 8,36% |
| Latência média (`http_req_duration`) | 53,87 ms | 53,78 ms |
| P95 (`http_req_duration`) | 55,17 ms | 55,06 ms |
| P95 (métrica customizada) | 55,17 ms | 55,07 ms |

A contagem de 538 requisições HTTP inclui a chamada de login realizada no `setup()`. As outras 537 correspondem às consultas de pedidos.

A taxa de falha nas consultas considera somente as requisições ao endpoint `/orders`. Já a métrica global `http_req_failed` considera todas as requisições HTTP do teste, incluindo o login.

**Resultado:** nas duas execuções, a taxa global de falhas ultrapassou o limite de 1% definido no threshold. Apesar disso, o P95 de latência permaneceu abaixo do SLO de 400 ms.

### 8.3 Análise geral

As investigações identificaram dois comportamentos distintos:

- **Busca de produtos:** degradação significativa de latência, com P95 próximo de 2.000 ms e sem falhas HTTP.
- **Consulta de pedidos:** aumento da taxa de falhas acima de 1%, mesmo com latência abaixo do limite de 400 ms.

Os resultados demonstram que uma API pode apresentar tempo de resposta adequado e, ainda assim, ter problemas de confiabilidade. Por isso, latência e taxa de sucesso devem ser avaliadas separadamente.

As execuções e os detalhes técnicos estão documentados em `docs/BONUS_EVIDENCIAS.md`.

## 9. Considerações finais

O desenvolvimento permitiu aplicar os principais conceitos de testes de performance com Grafana k6, incluindo diferentes modelos de carga, geração e reutilização de dados, métricas customizadas, checks e thresholds.

As investigações realizadas identificaram dois comportamentos relevantes na API:

- Degradação de latência no endpoint de busca de produtos.
- Aumento da taxa de falhas no endpoint de consulta de pedidos.

A repetição dos cenários permitiu observar a consistência desses comportamentos em mais de uma execução.

**Observação:** os testes foram realizados localmente, utilizando a API disponibilizada pelo professor, sem modificar seu código-fonte. Os projetos permanecem em repositórios separados. Os resultados apresentados correspondem às execuções registradas durante o desenvolvimento e podem variar em novas execuções.