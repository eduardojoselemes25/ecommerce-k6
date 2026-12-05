import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { consultarProdutos } from '../helpers/catalog.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

const tempoConsultaProdutos = new Trend('tempo_consulta_produtos');

export const options = {
  stages: [
    { duration: '10s', target: 2 },
    { duration: '20s', target: 5 },
    { duration: '10s', target: 0 },
  ],

  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
    tempo_consulta_produtos: ['p(95)<400'],
  },
};

export default function () {
  const response = consultarProdutos(BASE_URL);

  tempoConsultaProdutos.add(response.timings.duration);

  check(response, {
    'consulta de produtos retorna HTTP 200': (r) => r.status === 200,
    'consulta retorna produtos': (r) => r.json('items') !== undefined,
  });

  sleep(1);
}
