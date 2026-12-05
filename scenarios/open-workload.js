import { check } from 'k6';
import { consultarProdutos } from '../helpers/catalog.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  scenarios: {
    open_workload: {
      executor: 'ramping-arrival-rate',
      startRate: 2,
      timeUnit: '1s',
      preAllocatedVUs: 5,
      maxVUs: 15,
      stages: [
        { duration: '10s', target: 5 },
        { duration: '20s', target: 10 },
        { duration: '10s', target: 0 },
      ],
    },
  },

  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const response = consultarProdutos(BASE_URL);

  check(response, {
    'consulta de produtos retorna HTTP 200': (r) => r.status === 200,
    'consulta retorna produtos': (r) => r.json('items') !== undefined,
  });
}
