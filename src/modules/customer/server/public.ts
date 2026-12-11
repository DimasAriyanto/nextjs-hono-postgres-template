// What other modules may use from this one. Everything else in server/ is private.
import { customerRepository } from './repository';

export { CustomersTable, type TSelectCustomer } from './schema';

export const findCustomer = (id: string) => customerRepository.findById(id);

/** The newest customers */
export const listCustomers = (limit: number) => customerRepository.findAll({ limit });
