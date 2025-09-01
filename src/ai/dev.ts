import { config } from 'dotenv';
config();

import '@/ai/flows/process-new-transcripts.ts';
import '@/ai/flows/generate-grounded-answers.ts';