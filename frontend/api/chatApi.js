export async function sendMessageToBackend(msg) {
  const res = await fetch("http://localhost:8800/api/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg }),
  });

  const data = await res.json();
  return data;
}
