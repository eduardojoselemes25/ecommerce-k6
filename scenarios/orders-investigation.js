import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

const tempoConsultaPedidos = new Trend('tempo_consulta_pedidos');

export const options = {
  scenarios: {
    consulta_pedidos: {
      executor: 'ramping-arrival-rate',
      startRate: 5,
      timeUnit: '1s',
      preAllocatedVUs: 10,
      maxVUs: 20,
      stages: [
        { duration: '5s', target: 35 },
        { duration: '10s', target: 35 },
        { duration: '5s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
    tempo_consulta_pedidos: ['p(95)<400'],
  },
};

export function setup() {
  const login = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: 'admin@ecommerce.local',
      password: '123456',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(login, {
    'login realizado com sucesso': (r) => r.status === 200,
  });

  return { token: login.json('token') };
}

export default function (data) {
  const response = http.get(`${BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
    tags: { endpoint: 'orders' },
  });

  tempoConsultaPedidos.add(response.timings.duration);

  check(response, {
    'consulta de pedidos respondeu HTTP 200': (r) => r.status === 200,
  });
}
