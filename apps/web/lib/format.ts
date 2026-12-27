export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatMinutes(value: number) {
  return `${value.toFixed(value % 1 === 0 ? 0 : 1)} min`;
}
