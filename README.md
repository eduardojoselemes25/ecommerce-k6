# Testes de Performance — eCommerce Performance Lab

Projeto desenvolvido com **Grafana k6** como parte da pós-graduação em Automação de Testes de Software.

Os testes são executados contra a API eCommerce Performance Lab fornecida pelo professor. Os scripts de performance ficam separados do código-fonte da API.

## 1. Tecnologias utilizadas

- Grafana k6
- JavaScript
- Node.js
- API eCommerce Performance Lab

## 2. Pré-requisitos

- Node.js e npm instalados
- Grafana k6 instalado
- Repositório da API disponibilizado pelo professor

## 3. Preparação do ambiente

### 3.1 Iniciar a API

Em um primeiro terminal, acesse a pasta da API:

```bash
cd ecommerce_performance_lab_api
npm install
npm start
```

A API deverá estar disponível em `http://localhost:3000`.

### 3.2 Executar os testes

Em outro terminal, acesse a pasta deste projeto:

```bash
cd ecommerce-k6
```

Utilize a variável `BASE_URL` para informar o endereço da API.

## 4. Estrutura do projeto

```text
ecommerce-k6/
├── data/
│   └── usuarios.json
├── helpers/
│   └── catalog.js
├── scenarios/
│   ├── closed-workload.js
│   ├── open-workload.js
│   ├── orders-investigation.js
│   └── search-investigation.js
├── tests/
│   ├── auth-flow.js
│   └── smoke.js
└── README.md
```

## 5. Requisitos implementados

| Requisito | Implementação |
|---|---|
| Ramp-up e ramp-down | Cenários de carga |
| Think time | `sleep()` nos testes |
| Checks | Validação das respostas HTTP |
| Thresholds | Limites de desempenho e falhas |
| SLO de latência | P95 inferior a 400 ms |
| Dados dinâmicos | E-mails únicos no cadastro |
| Reutilização de dados | Token retornado pelo login |
| Variáveis de ambiente | `BASE_URL` |
| Dados externos | `data/usuarios.json` |
| SharedArray | `tests/auth-flow.js` |
| setup() | Fluxos de autenticação e consulta de pedidos |
| Métricas customizadas | Métricas Trend e Counter |
| Carga fechada | `scenarios/closed-workload.js` |
| Carga aberta | `scenarios/open-workload.js` |
| Modularização | `helpers/catalog.js` e cenários separados |

## 6. Execução dos testes

Todos os comandos abaixo devem ser executados dentro da pasta `ecommerce-k6`, mantendo a API em execução no outro terminal.

### Teste básico

```bash
k6 run -e BASE_URL=http://localhost:3000 tests/smoke.js
```

### Fluxo de autenticação

```bash
k6 run -e BASE_URL=http://localhost:3000 tests/auth-flow.js
```

### Modelo de carga fechada

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/closed-workload.js
```

### Modelo de carga aberta

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/open-workload.js
```

### Investigação de busca de produtos

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/search-investigation.js
```

### Investigação de consulta de pedidos

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/orders-investigation.js
```

## 7. Critérios de desempenho

Foi definido como objetivo de nível de serviço (SLO):

- Percentil 95 (P95) inferior a 400 ms.
- Taxa de falhas HTTP inferior a 1%.

Os thresholds foram configurados nos cenários para identificar quando esses limites são ultrapassados.

## 8. Resultados das investigações de performance

### 8.1 Busca de produtos — GET /search/products

Durante o teste de carga aberta, foi identificada degradação no tempo de resposta.

| Indicador | Resultado |
|---|---:|
| Requisições concluídas | 987 |
| Taxa média alcançada | 49,89 req/s |
| Tempo médio de resposta | 1.429 ms |
| P95 | Aproximadamente 2.000 ms |
| Falhas HTTP | 0% |

**Resultado:** o endpoint apresentou latência acima do SLO definido de 400 ms, fazendo com que o threshold de latência fosse ultrapassado.

### 8.2 Consulta de pedidos — GET /orders

Durante o teste de carga aberta, foram identificadas falhas nas requisições.

| Indicador | Resultado |
|---|---:|
| Requisições totais | 538 |
| Taxa média alcançada | 27,32 req/s |
| Respostas HTTP 200 | 477 |
| Requisições com falha | 60 |
| Taxa de falhas HTTP | 11,15% |
| Tempo médio de resposta | 54,35 ms |
| P95 | 55,65 ms |

**Resultado:** a taxa de falhas ultrapassou o limite de 1% definido no threshold.

## 9. Considerações finais

Os testes permitiram avaliar os modelos de carga fechada e aberta, validar fluxos de autenticação e analisar o comportamento dos endpoints da API sob diferentes níveis de carga.

As investigações identificaram dois comportamentos relevantes:

- Degradação de latência no endpoint de busca de produtos.
- Aumento da taxa de falhas no endpoint de consulta de pedidos.

Os resultados demonstram a importância de utilizar métricas, checks e thresholds para identificar problemas de desempenho e avaliar o atendimento aos objetivos de serviço.

**Observação:** os testes foram realizados localmente, utilizando a API fornecida pelo professor, sem necessidade de modificar seu código-fonte.