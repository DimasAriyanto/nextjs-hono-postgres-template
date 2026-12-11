// What other modules may use from this one. Everything else in server/ is private.
import { productRepository } from './repository';

export { ProductsTable, type TSelectProduct } from './schema';

export const findProduct = (id: string) => productRepository.findById(id);

/** The newest products */
export const listProducts = (limit: number) => productRepository.findAll({ limit });
