import { idParamSchema } from '@/contracts/common';
import { validateJson, validateParam } from '@/server/http/validators/helper';
import { invoiceActionSchema, invoiceRequestSchema } from '../contracts';

export const invoiceRequest = validateJson(invoiceRequestSchema);
export const invoiceActionRequest = validateJson(invoiceActionSchema);
export const invoiceIdParam = validateParam(idParamSchema);
