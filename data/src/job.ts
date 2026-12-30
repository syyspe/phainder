export type JobResult = { pharmacies: number; unknownHours: number }

export async function runJob(_outputPath: string): Promise<JobResult> {
  return { pharmacies: 0, unknownHours: 0 }
}
