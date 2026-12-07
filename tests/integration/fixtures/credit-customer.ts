import type { Database } from 'better-sqlite3';
import { CustomerService } from '../../../src/worker/customers/service';
import { CashService } from '../../../src/worker/operations/cash';

export function creditCustomer(db: Database) {
  const accounts = new CustomerService(db, new CashService(db));
  const customer = accounts.save({ name: 'Cliente del circuito comercial' });
  accounts.setCredit({
    customerId: customer.id,
    expectedRevision: customer.revision,
    creditEnabled: true,
    creditLimitCents: 100000000,
  });
  return customer.id;
}
