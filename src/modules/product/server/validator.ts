import { idParamSchema } from '@/contracts/common';
import { createProductSchema, updateProductSchema } from '../contracts';
import { validateJson, validateParam } from '@/server/http/validators/helper';

export const createProductRequest = validateJson(createProductSchema);
export const updateProductRequest = validateJson(updateProductSchema);
export const productIdParam = validateParam(idParamSchema);
