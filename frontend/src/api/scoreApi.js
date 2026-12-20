const BASE_URL = "http://localhost:8080/api/scores";

export async function submitGameResult(token, difficulty, won, timeSeconds) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ difficulty, won, timeSeconds }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(Object.values(err).join(", "));
  }
  return res.json();
}

export async function fetchLeaderboard(difficulty) {
  const result = await fetch(`${BASE_URL}?difficulty=${difficulty}`);
  if (!result.ok) throw new Error("Nepavyko gauti duomenų");
  return result.json();
}

export async function fetchStats(token, difficulty) {
  const res = await fetch(`${BASE_URL}/stats?difficulty=${difficulty}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("Nepavyko gauti statistikos");

  return res.json();
}