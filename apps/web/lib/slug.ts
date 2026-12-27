const alphabet = "abcdefghijkmnopqrstuvwxyz23456789";

export function createRoomSlug() {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}
