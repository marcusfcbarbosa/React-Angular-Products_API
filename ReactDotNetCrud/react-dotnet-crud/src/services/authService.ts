
const API_URL = 'https://localhost:7014';

export async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email,
      password
    })
  });

  if (!response.ok) {
    throw new Error('Invalid email or password.');
  }

  return await response.json();
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name,
      email,
      password
    })
  });

  if (!response.ok) {
    throw new Error('Unable to register user.');
  }

  const text = await response.text();

  return text ? JSON.parse(text) : null;
}
