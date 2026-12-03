import type { DrizzleClient } from '@/infrastructure/repositories/BaseRepository';
import { RiskProfileRepository, UserRepository } from './CustomerRepository';
import type {
  CustomerRecord,
  CustomerSyncInput,
  CustomerSyncStore,
  CustomerSyncTransaction,
} from '../../application/ports/CustomerSyncStore';

export class DrizzleCustomerSyncStore implements CustomerSyncStore {
  constructor(private readonly db: DrizzleClient) {}

  inTransaction<T>(
    work: (transaction: CustomerSyncTransaction) => Promise<T>
  ): Promise<T> {
    return this.db.transaction(async (tx) => {
      const users = new UserRepository(tx as unknown as DrizzleClient);
      const riskProfiles = new RiskProfileRepository(
        tx as unknown as DrizzleClient
      );

      return work({
        findCustomer: async (externalCustomerId, tenantId) =>
          (await users.getUserByExternalIdAndTenant(
            externalCustomerId,
            tenantId
          )) as CustomerRecord | null,
        updateCustomer: async (externalCustomerId, tenantId, changes) =>
          (await users.updateUserForTenant(
            externalCustomerId,
            tenantId,
            changes
          )) as CustomerRecord,
        createCustomer: async (input) =>
          (await users.createUser(input)) as CustomerRecord,
        hasRiskProfile: async (customerId) =>
          (await riskProfiles.getRiskProfileByUserId(customerId)) !== null,
        createRiskProfile: async (customerId, riskScore) => {
          await riskProfiles.createRiskProfile({
            user_id: customerId,
            risk_score: riskScore,
          });
        },
      });
    });
  }
}
