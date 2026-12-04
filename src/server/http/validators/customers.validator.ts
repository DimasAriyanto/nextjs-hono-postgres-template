import { idParamSchema, createCustomerSchema, updateCustomerSchema } from '@/contracts';
import { validateJson, validateParam } from './helper';

export const createCustomerRequest = validateJson(createCustomerSchema);
export const updateCustomerRequest = validateJson(updateCustomerSchema);
export const customerIdParam = validateParam(idParamSchema);
