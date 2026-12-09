# Evidências do bônus — investigação de performance com k6

## 1. Objetivo

Registrar evidências de dois endpoints da API E-commerce Performance Lab que apresentaram comportamento acima dos valores esperados durante os testes de carga.

**SLO de latência adotado no trabalho:** até 400 ms.

Os resultados abaixo são das execuções já realizadas e registradas no projeto. A API utilizada é a API didática fornecida para a pós-graduação, executada localmente em `http://localhost:3000`.

## 2. Endpoint 1 — busca de produtos

**Request executada**

```http
GET http://localhost:3000/search/products?q=phone
```

A chamada é feita pelo cenário `scenarios/search-investigation.js`, por meio do helper de busca de produtos. O teste utiliza o modelo de carga aberto (`ramping-arrival-rate`), configurado para aumentar a taxa de chegada até 65 iterações por segundo.

**Resultado observado**

| Métrica | Resultado |
|---|---:|
| Requisições executadas | 987 |
| Taxa média observada | 49,89 req/s |
| Latência média (`http_req_duration`) | aproximadamente 1.429 ms |
| Mediana | aproximadamente 2.003 ms |
| P95 (`http_req_duration`) | aproximadamente 2.000 ms (2.006 ms na métrica customizada) |
| Máximo | aproximadamente 2.015 ms |
| Falhas HTTP | 0% |
| SLO de latência | 400 ms |

**Evidência do problema**

O P95 ficou aproximadamente cinco vezes acima do SLO de 400 ms. O teste foi configurado para atingir 65 req/s, mas a taxa média efetivamente observada foi de 49,89 req/s; portanto, o resultado não deve ser descrito como 65 req/s sustentados.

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

No perfil `abrupt-latency`, a API aplica aproximadamente 50 ms até 60 requisições por segundo e passa a aplicar aproximadamente 2.000 ms quando a taxa ultrapassa esse patamar. O resultado observado é compatível com essa regra de simulação.

**Conclusão:** endpoint identificado com degradação de latência. O P95 excedeu o SLO de 400 ms, embora não tenham sido observadas falhas HTTP nessa execução.

## 3. Endpoint 2 — consulta de pedidos

**Request executada**

```http
GET http://localhost:3000/orders
Authorization: Bearer <token obtido no login>
```

O cenário `scenarios/orders-investigation.js` realiza o login no `setup()`, reaproveita o JWT retornado e envia a consulta autenticada de pedidos. A carga foi configurada no modelo aberto, com taxa de chegada subindo até 35 iterações por segundo.

**Resultado observado**

| Métrica | Resultado |
|---|---:|
| Iterações de consulta concluídas | 537 |
| Checks da consulta aprovados | 477 |
| Checks da consulta reprovados | 60 |
| Taxa de falha da consulta (60/537) | aproximadamente 11,17% |
| `http_req_failed` global do teste | 11,15% (60/538, incluindo a request de login) |
| Latência média | aproximadamente 54,35 ms |
| P95 | aproximadamente 55,65 ms |
| Máximo | aproximadamente 76,28 ms |
| Limite esperado de falhas no teste | inferior a 1% |

**Evidência do problema**

Foram observadas 60 respostas que não atenderam ao check de status 200 entre 537 consultas de pedidos. A taxa de falha calculada apenas sobre as consultas foi de aproximadamente 11,17%, acima do limite de 1% definido no teste. A métrica global do k6 registra 11,15%, pois também contabiliza a request de login bem-sucedida.

O cenário foi configurado para subir até 35 req/s; a taxa média observada foi de aproximadamente 27,32 req/s. Assim, o resultado deve ser apresentado como falhas observadas durante a execução com pico configurado de 35 req/s, e não como 35 req/s sustentados.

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

O perfil `gradual-errors` aumenta a probabilidade de erro conforme a taxa de requisições cresce: 0% até 30 req/s, 15% acima de 30, 30% acima de 60 e 80% acima de 100 req/s. A taxa média de 27,32 req/s não representa os picos instantâneos da execução; a presença de falhas é compatível com períodos em que a taxa ultrapassou o primeiro patamar.

**Conclusão:** endpoint identificado com taxa de falhas acima do limite definido, mesmo com latência abaixo de 400 ms. Isso demonstra que latência e confiabilidade precisam ser avaliadas separadamente.

## 4. Como reproduzir as evidências

Com a API didática em execução na porta 3000 e o k6 instalado, na raiz do repositório `ecommerce-k6`:

```bash
k6 run -e BASE_URL=http://localhost:3000 scenarios/search-investigation.js
k6 run -e BASE_URL=http://localhost:3000 scenarios/orders-investigation.js
```

Para gerar o dashboard HTML da execução de busca, use o script `scripts/gerar-dashboard.sh`.

## 5. Considerações

- A API é um laboratório didático que simula perfis de latência e falhas conforme a taxa de requisições. Os resultados demonstram a detecção desses comportamentos no ambiente de estudo; não representam uma medição de produção.
- Os valores apresentados são os resultados das execuções já realizadas e registradas durante o desenvolvimento. Uma nova execução pode apresentar números diferentes.
- Para comprovação visual adicional, anexar a este documento capturas de tela do resumo final do k6 e do dashboard HTML gerado, sem alterar os valores medidos.
