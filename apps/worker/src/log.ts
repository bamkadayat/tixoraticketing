/* One JSON line per event, with the job's name; never buyer details (R-SEC). */
export function log(level: "info" | "error", job: string, message: string, fields: object = {}): void {
  const line = JSON.stringify({ level, job, message, ...fields });
  if (level === "error") console.error(line);
  else console.log(line);
}
