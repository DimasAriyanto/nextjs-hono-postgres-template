import { idParamSchema } from '@/contracts/common';
import { validateJson, validateParam } from '@/server/http/validators/helper';
import { rentalActionSchema, rentalRequestSchema, unitRequestSchema } from '../contracts';

export const rentalRequest = validateJson(rentalRequestSchema);
export const rentalActionRequest = validateJson(rentalActionSchema);
export const unitRequest = validateJson(unitRequestSchema);
export const rentalIdParam = validateParam(idParamSchema);
