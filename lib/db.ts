import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

export const sql = neon(process.env.DATABASE_URL);

export interface Claim {
  id: string;
  claim_number: string;
  source: string;
  received_at: string;
  status: string;
  email_to: string | null;
  email_subject: string | null;
  email_body: string | null;
}

export async function getClaims(): Promise<Claim[]> {
  const claims = await sql`SELECT id, claim_number, source, received_at, status, email_to, email_subject, email_body FROM claims ORDER BY received_at DESC`;
  return claims as Claim[];
}

export async function updateClaimStatus(id: string, status: string): Promise<void> {
  await sql`UPDATE claims SET status = ${status} WHERE id = ${id}`;
}
