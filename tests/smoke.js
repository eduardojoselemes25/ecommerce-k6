import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const status = http.get(`${BASE_URL}/status`);

  check(status, {
    'status retorna HTTP 200': (r) => r.status === 200,
    'API está com status ok': (r) => r.json('status') === 'ok',
  });

  sleep(1);

  const products = http.get(`${BASE_URL}/products?page=1&limit=10`);

  check(products, {
    'produtos retorna HTTP 200': (r) => r.status === 200,
    'retorna lista de produtos': (r) => r.json('items') !== undefined,
  });

  sleep(1);

  const search = http.get(`${BASE_URL}/search/products?q=phone`);

  check(search, {
    'busca retorna HTTP 200': (r) => r.status === 200,
  });

  sleep(1);
}
