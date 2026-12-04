import { idParamSchema, productCategoryRequestSchema } from '@/contracts';
import { validateJson, validateParam } from './helper';

export const createProductCategoryRequest = validateJson(productCategoryRequestSchema);
export const updateProductCategoryRequest = validateJson(productCategoryRequestSchema);
export const productCategoryIdParam = validateParam(idParamSchema);
