import { DrizzleClient } from './BaseRepository';

export interface UnitOfWork {
  execute<T>(
    work: (transaction: UnitOfWorkTransaction) => Promise<T>
  ): Promise<T>;
}

export interface UnitOfWorkTransaction {
  getRepository<T>(Repo: new (tx: any) => T): T;
}

class DrizzleUnitOfWorkTransaction implements UnitOfWorkTransaction {
  constructor(private readonly tx: any) {}

  getRepository<T>(Repo: new (tx: any) => T): T {
    return new Repo(this.tx);
  }
}

export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(db: DrizzleClient) {
    this.db = db;
  }

  private readonly db: DrizzleClient;

  execute<T>(
    work: (transaction: UnitOfWorkTransaction) => Promise<T>
  ): Promise<T> {
    return this.db.transaction((tx) =>
      work(new DrizzleUnitOfWorkTransaction(tx))
    );
  }
}
