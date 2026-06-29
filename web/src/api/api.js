const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

async function handleResponse(response) {
  if (!response.ok) {
    let message = `Error ${response.status}`;
    try {
      const body = await response.json();
      message = body.message || body.error || message;
      if (body.errors) {
        const fieldErrors = Object.entries(body.errors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join(", ");
        message = fieldErrors || message;
      }
    } catch {
      // respuesta sin JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function getProducts() {
  const response = await fetch(`${BASE_URL}/products`);
  return handleResponse(response);
}

export async function getProduct(id) {
  const response = await fetch(`${BASE_URL}/products/${id}`);
  return handleResponse(response);
}

export async function createProduct(data) {
  const response = await fetch(`${BASE_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateProduct(id, data) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteProduct(id) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}

export async function getOrders() {
  const response = await fetch(`${BASE_URL}/orders`);
  return handleResponse(response);
}

export async function getOrder(id) {
  const response = await fetch(`${BASE_URL}/orders/${id}`);
  return handleResponse(response);
}

export async function createOrder(data) {
  const response = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}
