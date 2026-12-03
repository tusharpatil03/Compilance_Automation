export interface CustomerRecord {
  id: number;
  tenant_id: number;
  external_customer_id: string;
  name: string;
  email: string;
  phone: string;
  risk_profile_id: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerSyncInput {
  tenant_id: number;
  external_customer_id: string;
  name: string;
  email: string;
  phone: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerSyncTransaction {
  findCustomer(
    externalCustomerId: string,
    tenantId: number
  ): Promise<CustomerRecord | null>;
  updateCustomer(
    externalCustomerId: string,
    tenantId: number,
    changes: Partial<CustomerSyncInput>
  ): Promise<CustomerRecord>;
  createCustomer(input: CustomerSyncInput): Promise<CustomerRecord>;
  hasRiskProfile(customerId: number): Promise<boolean>;
  createRiskProfile(customerId: number, riskScore: number): Promise<void>;
}

export interface CustomerSyncStore {
  inTransaction<T>(
    work: (transaction: CustomerSyncTransaction) => Promise<T>
  ): Promise<T>;
}
