import http from 'k6/http';

export function consultarProdutos(baseUrl) {
  return http.get(`${baseUrl}/products?page=1&limit=10`, {
    tags: { endpoint: 'products' },
  });
}

export function buscarProdutos(baseUrl) {
  return http.get(`${baseUrl}/search/products?q=phone`, {
    tags: { endpoint: 'search-products' },
  });
}
