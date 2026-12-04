import { idParamSchema } from '@/contracts/common';
import { productCategoryRequestSchema } from '../contracts';
import { validateJson, validateParam } from '@/server/http/validators/helper';

export const createProductCategoryRequest = validateJson(productCategoryRequestSchema);
export const updateProductCategoryRequest = validateJson(productCategoryRequestSchema);
export const productCategoryIdParam = validateParam(idParamSchema);
