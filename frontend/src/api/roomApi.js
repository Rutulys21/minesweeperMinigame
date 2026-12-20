const BASE_URL = "http://localhost:8080/api/rooms";

export async function createRoom(token) {
  const result = await fetch(BASE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!result.ok) throw new Error("Nepavyko sukurti kambario");
  return result.json();
}

export async function joinRoom(code, token) {
  const result = await fetch(`${BASE_URL}/${code}/join`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!result.ok) {
    const err = await result.text();
    throw new Error(err || "Nepavyko prisijungti");
  }

  return result.json();
}

export async function getRoom(code, token) {
  const res = await fetch(`${BASE_URL}/${code}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}
