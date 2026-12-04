import { idParamSchema } from '@/contracts/common';
import { validateJson, validateParam } from '@/server/http/validators/helper';
import { appointmentActionSchema, appointmentRequestSchema, resourceRequestSchema } from '../contracts';

export const appointmentRequest = validateJson(appointmentRequestSchema);
export const appointmentActionRequest = validateJson(appointmentActionSchema);
export const resourceRequest = validateJson(resourceRequestSchema);
export const appointmentIdParam = validateParam(idParamSchema);
