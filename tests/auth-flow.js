import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

const usuarios = new SharedArray('usuarios', function () {
  return JSON.parse(open('../data/usuarios.json'));
});

const cadastrosSucesso = new Counter('cadastros_sucesso');

export const options = {
  vus: 1,
  iterations: 5,
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  const response = http.get(`${BASE_URL}/status`);

  check(response, {
    'API disponível antes do teste': (r) => r.status === 200,
  });

  return { baseUrl: BASE_URL };
}

export default function (data) {
  const usuario = usuarios[__ITER % usuarios.length];

  const emailBase = usuario.email.split('@')[0];
  const email = `${emailBase}-${Date.now()}-${__VU}-${__ITER}@example.com`;

  const cadastro = http.post(
    `${data.baseUrl}/auth/register`,
    JSON.stringify({
      name: usuario.nome,
      email: email,
      password: usuario.senha,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'register' },
    }
  );

  const cadastroOk = check(cadastro, {
    'cadastro retorna HTTP 201': (r) => r.status === 201,
  });

  if (!cadastroOk) {
    return;
  }

  cadastrosSucesso.add(1);

  sleep(1);

  const login = http.post(
    `${data.baseUrl}/auth/login`,
    JSON.stringify({
      email: email,
      password: usuario.senha,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'login' },
    }
  );

  const token = login.json('token');

  const loginOk = check(login, {
    'login retorna HTTP 200': (r) => r.status === 200,
    'login retorna token JWT': () => Boolean(token),
  });

  if (!loginOk || !token) {
    return;
  }

  sleep(1);

  const perfil = http.get(`${data.baseUrl}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    tags: { endpoint: 'me' },
  });

  check(perfil, {
    'consulta de perfil retorna HTTP 200': (r) => r.status === 200,
  });
}
