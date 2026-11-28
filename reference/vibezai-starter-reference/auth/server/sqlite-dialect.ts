import {
  SqliteAdapter,
  SqliteIntrospector,
  SqliteQueryCompiler,
  type CompiledQuery,
  type DatabaseConnection,
  type Dialect,
  type Driver,
  type QueryResult,
} from "kysely";
import type { Database, Row, SqlValue } from "../../shared/db";

const NO_TRANSACTIONS = "The app's SQLite runs one statement at a time and has no transactions.";

/** Lets the sign-in library store its tables in the app's own SQLite. */
export function createSqliteDialect(db: Database): Dialect {
  const driver = createDriver(createConnection(db));
  return {
    createDriver: () => driver,
    createQueryCompiler: () => new SqliteQueryCompiler(),
    createAdapter: () => new SqliteAdapter(),
    createIntrospector: (kysely) => new SqliteIntrospector(kysely),
  };
}

function createDriver(connection: DatabaseConnection): Driver {
  const refuse = async (): Promise<never> => {
    throw new Error(NO_TRANSACTIONS);
  };
  return {
    init: async () => {},
    acquireConnection: async () => connection,
    releaseConnection: async () => {},
    destroy: async () => {},
    beginTransaction: refuse,
    commitTransaction: refuse,
    rollbackTransaction: refuse,
  };
}

function createConnection(db: Database): DatabaseConnection {
  return {
    async executeQuery<R>(query: CompiledQuery): Promise<QueryResult<R>> {
      const rows = db.exec(query.sql, ...query.parameters.map(toSqlValue)).toArray();
      if (query.query.kind === "SelectQueryNode") return { rows: rows as R[] };
      return { rows: rows as R[], numAffectedRows: countChangedRows(db) };
    },
    streamQuery(): never {
      throw new Error("The app's SQLite does not stream rows.");
    },
  };
}

function countChangedRows(db: Database): bigint {
  const [row] = db.exec<Row>("SELECT changes() AS count").toArray();
  return BigInt(row?.count ?? 0);
}

function toSqlValue(value: unknown): SqlValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "bigint") return Number(value);
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" || typeof value === "number") return value;
  throw new Error(`Cannot store a value of type ${typeof value} in SQLite.`);
}
