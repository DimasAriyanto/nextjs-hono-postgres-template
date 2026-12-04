import { idParamSchema, createProductSchema, updateProductSchema } from '@/contracts';
import { validateJson, validateParam } from './helper';

export const createProductRequest = validateJson(createProductSchema);
export const updateProductRequest = validateJson(updateProductSchema);
export const productIdParam = validateParam(idParamSchema);
