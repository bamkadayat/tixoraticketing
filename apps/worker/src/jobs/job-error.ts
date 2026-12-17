/* A failure the job describes itself, in words safe to store and show in Operations (no buyer details). */
export class JobError extends Error {
  override name = "JobError";
}
