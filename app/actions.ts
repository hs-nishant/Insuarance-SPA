'use server';

import { revalidatePath } from 'next/cache';
import { updateClaimStatus } from '@/lib/db';

export async function updateStatus(id: string, status: string) {
  await updateClaimStatus(id, status);
  revalidatePath('/');
}
