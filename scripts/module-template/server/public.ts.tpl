// What other modules may use from this one. Everything else in server/ is private.
import { __camel__Repository } from './repository';

export { __Pascals__Table, type TSelect__Pascal__ } from './schema';

export const find__Pascal__ = (id: string) => __camel__Repository.findById(id);
