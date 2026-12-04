import { idParamSchema } from '@/contracts/common';
import { validateJson, validateParam } from '@/server/http/validators/helper';
import { paymentRequestSchema, voidPaymentSchema } from '../contracts';

export const paymentRequest = validateJson(paymentRequestSchema);
export const voidPaymentRequest = validateJson(voidPaymentSchema);
export const paymentIdParam = validateParam(idParamSchema);
