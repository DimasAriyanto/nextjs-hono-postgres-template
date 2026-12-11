import { idParamSchema } from '@/contracts/common';
import { validateJson, validateParam } from '@/server/http/validators/helper';
import { create__Pascal__Schema, update__Pascal__Schema } from '../contracts';

export const create__Pascal__Request = validateJson(create__Pascal__Schema);
export const update__Pascal__Request = validateJson(update__Pascal__Schema);
export const __camel__IdParam = validateParam(idParamSchema);
