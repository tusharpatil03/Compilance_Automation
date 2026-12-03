import { ApplicationError } from '@/shared/application/ApplicationError';
import { ErrorCode } from '@/shared/contracts/ErrorCode';
import type {
  CustomerRecord,
  CustomerSyncInput,
  CustomerSyncStore,
} from '../ports/CustomerSyncStore';

export class SyncCustomer {
  constructor(private readonly store: CustomerSyncStore) {}

  async execute(input: CustomerSyncInput): Promise<CustomerRecord> {
    if (!input.tenant_id) {
      throw new ApplicationError(
        'Missing required field: tenant_id',
        ErrorCode.MISSING_REQUIRED_FIELD,
        400,
        'tenant_id'
      );
    }
    if (!input.external_customer_id) {
      throw new ApplicationError(
        'Missing required field: external_customer_id',
        ErrorCode.MISSING_REQUIRED_FIELD,
        400,
        'external_customer_id'
      );
    }

    return this.store.inTransaction(async (transaction) => {
      const now = new Date().toISOString();
      const existing = await transaction.findCustomer(
        input.external_customer_id,
        input.tenant_id
      );

      let customer: CustomerRecord;
      if (existing) {
        customer = await transaction.updateCustomer(
          input.external_customer_id,
          input.tenant_id,
          {
            name: input.name,
            email: input.email,
            phone: input.phone,
            status: input.status ?? existing.status,
            updated_at: now,
          }
        );
      } else {
        customer = await transaction.createCustomer({
          ...input,
          status: input.status ?? 'active',
          created_at: input.created_at ?? now,
          updated_at: now,
        });
      }

      if (!(await transaction.hasRiskProfile(customer.id))) {
        await transaction.createRiskProfile(customer.id, 0);
      }

      return customer;
    });
  }
}
