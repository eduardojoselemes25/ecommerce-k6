import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { buscarProdutos } from '../helpers/catalog.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

const tempoBusca = new Trend('tempo_busca_produtos');

export const options = {
  scenarios: {
    busca_produtos: {
      executor: 'ramping-arrival-rate',
      startRate: 5,
      timeUnit: '1s',
      preAllocatedVUs: 140,
      maxVUs: 180,
      stages: [
        { duration: '5s', target: 65 },
        { duration: '10s', target: 65 },
        { duration: '5s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
    tempo_busca_produtos: ['p(95)<400'],
  },
};

export default function () {
  const response = buscarProdutos(BASE_URL);

  tempoBusca.add(response.timings.duration);

  check(response, {
    'busca de produtos retorna HTTP 200': (r) => r.status === 200,
  });
}
