import { idParamSchema } from '@/contracts/common';
import { createPageSchema, publicPageQuerySchema, savePageDocumentSchema, updatePageSchema } from '../contracts';
import { validateJson, validateParam, validateQuery } from '@/server/http/validators/helper';

export const createPageRequest = validateJson(createPageSchema);
export const updatePageRequest = validateJson(updatePageSchema);
export const savePageDocumentRequest = validateJson(savePageDocumentSchema);
export const publicPageQuery = validateQuery(publicPageQuerySchema);
export const pageIdParam = validateParam(idParamSchema);
