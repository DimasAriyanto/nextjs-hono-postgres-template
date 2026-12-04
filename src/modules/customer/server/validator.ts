import { idParamSchema } from '@/contracts/common';
import { createCustomerSchema, updateCustomerSchema } from '../contracts';
import { validateJson, validateParam } from '@/server/http/validators/helper';

export const createCustomerRequest = validateJson(createCustomerSchema);
export const updateCustomerRequest = validateJson(updateCustomerSchema);
export const customerIdParam = validateParam(idParamSchema);
