export function makeRegistrationCode(id: string, batchNumber: number) {
  const clean = id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const part = (clean.slice(0, 4) + clean.slice(-4)).padEnd(8, "X");
  return `MDZ-B${batchNumber}-${part.slice(0, 4)}-${part.slice(4, 8)}`;
}
