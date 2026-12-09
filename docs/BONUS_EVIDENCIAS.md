# Evidências do bônus — investigação de performance com k6

## 1. Objetivo

Registrar evidências de dois endpoints da API E-commerce Performance Lab que apresentaram comportamentos acima dos limites esperados durante os testes de carga.

**SLO de latência adotado no trabalho:** até 400 ms.

Os resultados abaixo correspondem às execuções realizadas e registradas durante o desenvolvimento do projeto. A API utilizada é a API didática fornecida para a pós-graduação, executada localmente em `http://localhost:3000`.

## 2. Endpoint 1 — busca de produtos

**Request executada**

```http
GET http://localhost:3000/search/products?q=phone
```

A chamada é realizada pelo cenário `scenarios/search-investigation.js`, por meio do helper de busca de produtos. O teste utiliza o modelo de carga aberta (`ramping-arrival-rate`), configurado para aumentar progressivamente a taxa de chegada até 65 iterações por segundo.

### 2.1 Primeira execução

| Métrica | Resultado |
|---|---:|
| Requisições executadas | 987 |
| Taxa média observada | 49,85 req/s |
| Latência média (`http_req_duration`) | aproximadamente 1.429 ms |
| Mediana | aproximadamente 2.000 ms |
| P95 (`http_req_duration`) | aproximadamente 2.000 ms |
| P95 (métrica customizada) | 2.005,67 ms |
| Máximo | aproximadamente 2.010 ms |
| Falhas HTTP | 0% |
| Checks aprovados | 100% |

### 2.2 Segunda execução — confirmação do comportamento

Em 09/12/2026, foi realizada uma nova execução do mesmo cenário, mantendo o código e os parâmetros do teste, com o objetivo de verificar a repetibilidade do comportamento identificado.

| Métrica | Resultado |
|---|---:|
| Requisições executadas | 987 |
| Taxa média observada | 49,89 req/s |
| Latência média (`http_req_duration`) | aproximadamente 1.429 ms |
| Latência média (métrica customizada) | 1.429,08 ms |
| Mediana (métrica customizada) | 2.002,95 ms |
| P95 (`http_req_duration`) | aproximadamente 2.000 ms |
| P95 (métrica customizada) | 2.005,89 ms |
| Máximo (métrica customizada) | 2.009,01 ms |
| Falhas HTTP | 0% |
| Checks aprovados | 100% |

### 2.3 Comparação e evidência do problema

As duas execuções apresentaram resultados muito próximos. Ambas concluíram 987 requisições, com taxa média observada próxima de 49,9 req/s e latência média em torno de 1.429 ms.

O P95 da métrica customizada foi de 2.005,67 ms na primeira execução e 2.005,89 ms na segunda.

A repetição do comportamento reforça que a degradação de latência foi observada de forma consistente nas execuções realizadas, e não apenas em uma execução isolada.

O cenário foi configurado para atingir até 65 iterações por segundo. Entretanto, a taxa média efetivamente observada ficou próxima de 49,9 req/s. Portanto, o resultado não deve ser interpretado como 65 req/s sustentados.

**Trecho da API que explica o comportamento**

No arquivo `src/app.js` da API didática, a rota de busca chama o perfil de latência abrupta:

```javascript
app.get('/search/products', async (req, res, next) => {
  try {
    await applyProfile('abrupt-latency');
    res.json(pageResult(filterProducts(req.query), req.query));
  } catch (e) {
    next(e);
  }
});
```

No perfil `abrupt-latency`, a API aplica aproximadamente 50 ms até 60 requisições por segundo e passa a aplicar aproximadamente 2.000 ms quando a taxa ultrapassa esse patamar. Os resultados observados são compatíveis com esse comportamento simulado.

**Conclusão:** o endpoint de busca apresentou degradação de latência nas duas execuções. O P95 ficou próximo de 2.000 ms, aproximadamente cinco vezes acima do SLO de 400 ms, embora não tenham sido observadas falhas HTTP ou checks reprovados.

## 3. Endpoint 2 — consulta de pedidos

**Request executada**

```http
GET http://localhost:3000/orders
Authorization: Bearer <token obtido no login>
```

O cenário `scenarios/orders-investigation.js` realiza o login no `setup()`, reutiliza o JWT retornado e envia a consulta autenticada de pedidos. A carga foi configurada no modelo aberto, com taxa de chegada subindo até 35 iterações por segundo.

### 3.1 Primeira execução

| Métrica | Resultado |
|---|---:|
| Iterações de consulta concluídas | 537 |
| Consultas aprovadas | 496 |
| Consultas reprovadas | 41 |
| Taxa de falha nas consultas (41/537) | aproximadamente 7,64% |
| `http_req_failed` global do teste | 7,62% (41/538, incluindo login) |
| Latência média (`http_req_duration`) | 53,87 ms |
| P95 (`http_req_duration`) | 55,17 ms |
| P95 (métrica customizada) | 55,17 ms |
| Máximo (métrica customizada) | 60,02 ms |

### 3.2 Segunda execução — confirmação do comportamento

Foi realizada uma segunda execução do mesmo cenário, mantendo o código e os parâmetros do teste, para verificar a repetibilidade do comportamento identificado.

| Métrica | Resultado |
|---|---:|
| Iterações de consulta concluídas | 537 |
| Consultas aprovadas | 492 |
| Consultas reprovadas | 45 |
| Taxa de falha nas consultas (45/537) | aproximadamente 8,38% |
| `http_req_failed` global do teste | 8,36% (45/538, incluindo login) |
| Latência média (`http_req_duration`) | 53,78 ms |
| P95 (`http_req_duration`) | 55,06 ms |
| P95 (métrica customizada) | 55,07 ms |
| Máximo (métrica customizada) | 56,24 ms |

### 3.3 Comparação e evidência do problema

As duas execuções apresentaram falhas nas consultas autenticadas de pedidos. Na primeira, foram 41 falhas entre 537 consultas; na segunda, 45 falhas entre 537 consultas.

A taxa de falha calculada apenas sobre as consultas foi de aproximadamente 7,64% na primeira execução e 8,38% na segunda. Já a métrica global `http_req_failed` do k6 registrou 7,62% e 8,36%, respectivamente, considerando as 538 requisições HTTP do teste, incluindo a requisição de login realizada no `setup()`.

O limite de falhas definido no teste era inferior a 1%. Portanto, as duas execuções ultrapassaram esse limite.

Apesar das falhas, a latência permaneceu abaixo do SLO de 400 ms. O P95 da métrica customizada foi de 55,17 ms na primeira execução e 55,07 ms na segunda.

O cenário foi configurado para subir até 35 iterações por segundo, mas a taxa média observada ficou próxima de 27,3 iterações por segundo. Assim, o resultado deve ser interpretado como falhas observadas durante um cenário com pico configurado de 35 iterações por segundo, e não como 35 iterações por segundo sustentadas.

**Trecho da API que explica o comportamento**

No arquivo `src/app.js` da API didática, a rota de pedidos utiliza o perfil de erros gradual:

```javascript
app.get('/orders', auth, async (req, res, next) => {
  try {
    await applyProfile('gradual-errors');
    let items = db.orders.filter(o => o.userId === req.user.id);
    if (req.query.status) items = items.filter(o => o.status === req.query.status);
    res.json({ items });
  } catch (e) {
    next(e);
  }
});
```

O perfil `gradual-errors` aumenta a probabilidade de erro conforme a taxa de requisições cresce: 0% até 30 req/s, 15% acima de 30, 30% acima de 60 e 80% acima de 100 req/s.

As falhas observadas são compatíveis com o comportamento simulado pelo perfil. Entretanto, a taxa média de aproximadamente 27,3 iterações por segundo, isoladamente, não permite determinar em quais momentos os patamares de requisições foram ultrapassados.

**Conclusão:** o endpoint de consulta de pedidos apresentou taxa de falhas superior ao limite de 1% nas duas execuções, embora a latência tenha permanecido abaixo de 400 ms. O resultado demonstra que latência e confiabilidade precisam ser avaliadas separadamente em testes de performance.

## 4. Como reproduzir as evidências

Com a API didática em execução na porta 3000 e o k6 instalado, acesse a raiz do repositório `ecommerce-k6` e execute:

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/search-investigation.js

k6 run -e BASE_URL=http://localhost:3000 scenarios/orders-investigation.js
```

Para gerar o dashboard HTML do cenário de busca, utilize o script:

```bash
./scripts/gerar-dashboard.sh
```

O dashboard HTML gerado está disponível em:

`reports/search-investigation-dashboard.html`

## 5. Considerações finais

- A API utilizada é um laboratório didático que simula perfis de latência e falhas conforme a taxa de requisições. Os resultados demonstram a identificação desses comportamentos no ambiente de estudo e não representam medições de um ambiente de produção.
- Os valores apresentados correspondem às execuções registradas durante o desenvolvimento. Novas execuções podem apresentar resultados diferentes.
- As duas execuções do cenário de busca apresentaram resultados muito próximos, fortalecendo a evidência de degradação de latência.
- As duas execuções do cenário de consulta de pedidos também apresentaram falhas acima do limite de 1%, embora com quantidades diferentes de respostas reprovadas.
- As investigações identificaram dois comportamentos distintos: degradação de latência no endpoint de busca de produtos e aumento da taxa de falhas no endpoint de consulta de pedidos.
- Os resultados demonstram a importância de avaliar tanto o tempo de resposta quanto a confiabilidade das requisições durante os testes de performance.
- Para comprovação visual adicional, podem ser anexadas capturas de tela do resumo final do k6 e do dashboard HTML gerado, preservando os valores efetivamente medidos.