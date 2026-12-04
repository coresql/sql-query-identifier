export const DIALECTS = [
  'mssql',
  'sqlite',
  'mysql',
  'oracle',
  'psql',
  'bigquery',
  'dynamodb',
  'snowflake',
  'generic',
] as const;
export type Dialect = (typeof DIALECTS)[number];
export type StatementType =
  | 'INSERT'
  | 'UPDATE'
  | 'DELETE'
  | 'SELECT'
  | 'SELECT_INTO'
  | 'TRUNCATE'
  | 'CREATE_DATABASE'
  | 'CREATE_SCHEMA'
  | 'CREATE_TABLE'
  | 'CREATE_VIEW'
  | 'CREATE_TRIGGER'
  | 'CREATE_FUNCTION'
  | 'CREATE_INDEX'
  | 'CREATE_PROCEDURE'
  | 'SHOW_BINARY'
  | 'SHOW_BINLOG'
  | 'SHOW_CHARACTER'
  | 'SHOW_COLLATION'
  | 'SHOW_CREATE'
  | 'SHOW_ENGINE'
  | 'SHOW_ENGINES'
  | 'SHOW_ERRORS'
  | 'SHOW_EVENTS'
  | 'SHOW_FUNCTION'
  | 'SHOW_GRANTS'
  | 'SHOW_MASTER'
  | 'SHOW_OPEN'
  | 'SHOW_PLUGINS'
  | 'SHOW_PRIVILEGES'
  | 'SHOW_PROCEDURE'
  | 'SHOW_PROCESSLIST'
  | 'SHOW_PROFILE'
  | 'SHOW_PROFILES'
  | 'SHOW_RELAYLOG'
  | 'SHOW_REPLICAS'
  | 'SHOW_SLAVE'
  | 'SHOW_REPLICA'
  | 'SHOW_STATUS'
  | 'SHOW_TRIGGERS'
  | 'SHOW_VARIABLES'
  | 'SHOW_WARNINGS'
  | 'SHOW_DATABASES'
  | 'SHOW_KEYS'
  | 'SHOW_INDEX'
  | 'SHOW_TABLE'
  | 'SHOW_WAREHOUSES'
  | 'SHOW_USERS'
  | 'SHOW_ROLES'
  | 'SHOW_SCHEMAS'
  | 'SHOW_STAGES'
  | 'SHOW_INTEGRATIONS'
  | 'SHOW_STREAMS'
  | 'SHOW_TASKS'
  | 'SHOW_PIPES'
  | 'SHOW_SEQUENCES'
  | 'SHOW_TABLES'
  | 'SHOW_COLUMNS'
  | 'DROP_DATABASE'
  | 'DROP_SCHEMA'
  | 'DROP_TABLE'
  | 'DROP_VIEW'
  | 'DROP_TRIGGER'
  | 'DROP_FUNCTION'
  | 'DROP_INDEX'
  | 'DROP_PROCEDURE'
  | 'ALTER_DATABASE'
  | 'ALTER_SCHEMA'
  | 'ALTER_TABLE'
  | 'ALTER_VIEW'
  | 'ALTER_TRIGGER'
  | 'ALTER_FUNCTION'
  | 'ALTER_INDEX'
  | 'ALTER_PROCEDURE'
  | 'BEGIN_TRANSACTION'
  | 'COMMIT'
  | 'ROLLBACK'
  | 'ANON_BLOCK'
  | 'DELIMITER'
  | 'MERGE'
  | 'CALL'
  | 'GRANT'
  | 'REVOKE'
  | 'EXPLAIN'
  | 'EXPLAIN_ANALYZE'
  | 'DESCRIBE'
  | 'USE'
  | 'COPY'
  | 'PUT'
  | 'GET'
  | 'LIST'
  | 'REMOVE'
  | 'UNKNOWN';

export type ExecutionType =
  | 'LISTING'
  | 'MODIFICATION'
  | 'INFORMATION'
  | 'ANON_BLOCK'
  | 'TRANSACTION'
  | 'NO_OP'
  | 'UNKNOWN';

export interface ParamTypes {
  positional?: boolean;
  numbered?: ('?' | ':' | '$')[];
  named?: (':' | '@' | '$')[];
  quoted?: (':' | '@' | '$')[];
  // regex for identifying that it is a param
  custom?: string[];
}

export interface ColumnReference {
  name: string;
  alias?: string;
  table?: string;
  schema?: string;
  isWildcard: boolean;
}

export interface TableReference {
  name: string;
  schema?: string;
  database?: string;
  alias?: string;
}

export interface IdentifyOptions {
  strict?: boolean;
  includeLeadingComments?: boolean;
  includeLeadingWhitespace?: boolean;
  dialect?: Dialect;
  identifyTables?: boolean;
  identifyColumns?: boolean;
  paramTypes?: ParamTypes;
}

export interface IdentifyResult {
  start: number;
  end: number;
  text: string;
  type: StatementType;
  executionType: ExecutionType;
  parameters: string[];
  tables: TableReference[];
  columns: ColumnReference[];
  /**
   * The terminator string (e.g. `;`, `$`, `$$`) that ended this statement.
   * `undefined` when the statement ran to EOF without a terminator, or for
   * `DELIMITER` statements (which are terminated by end-of-line, not a
   * delimiter).
   */
  delimiter?: string;
  /**
   * Only set for statements of type `DELIMITER`. The new terminator string
   * that should be used for statements that follow.
   */
  newDelimiter?: string;
  limit?: boolean;
  offset?: boolean;
}

export interface Statement {
  start: number;
  end: number;
  type?: StatementType;
  executionType?: ExecutionType;
  delimiter?: string;
  canEnd?: boolean;
  definer?: number;
  algorithm?: number;
  sqlSecurity?: number;
  parameters: string[];
  tables: TableReference[];
  columns: ColumnReference[];
  limit?: boolean;
  offset?: boolean;
  isCte?: boolean;
  newDelimiter?: string;
}

export interface ConcreteStatement extends Statement {
  type: StatementType;
  executionType: ExecutionType;
}

export interface State {
  start: number;
  end: number;
  position: number;
  input: string;
}

export interface Token {
  type:
    | 'whitespace'
    | 'comment-inline'
    | 'comment-block'
    | 'string'
    | 'delimiter'
    | 'keyword'
    | 'parameter'
    | 'table'
    | 'unknown';
  value: string;
  start: number;
  end: number;
}

export interface ParseResult {
  type: 'QUERY';
  start: number;
  end: number;
  body: ConcreteStatement[];
  tokens: Token[];
}

export interface Step {
  preCanGoToNext: (token?: Token) => boolean;
  validation?: {
    requireBefore?: string[];
    acceptTokens: { type: string; value: string }[];
  };
  add: (token: Token) => void;
  postCanGoToNext: (token?: Token) => boolean;
}
