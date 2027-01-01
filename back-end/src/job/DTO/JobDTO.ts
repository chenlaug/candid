import { Prisma } from '../../generated/prisma/client.js';

interface createJobDTO extends Prisma.JobApplicationCreateInput {}
interface updateJobDTO extends Prisma.JobApplicationUpdateInput {}
export type { createJobDTO, updateJobDTO };
