import { expect } from 'chai';

import { aggregateUnknownTokens } from '../spec-helper';
import { defaultParamTypesFor, parse } from '../../src/parser';
import { Token } from '../../src/defines';

describe('parser', () => {
  describe('given is a not recognized statement', () => {
    it('should throw an error including the unknown statement', () => {
      expect(() => parse('LIST * FROM Persons')).to.throw('Invalid statement parser "LIST"');
    });

    describe('with strict disabled', () => {
      it('should parse if first token is unknown', () => {
        const actual = parse('LIST * FROM foo', false);
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        expect(actual).to.eql({
          type: 'QUERY',
          start: 0,
          end: 14,
          body: [
            {
              start: 0,
              end: 14,
              parameters: [],
              tables: [],
              columns: [],
              type: 'UNKNOWN',
              executionType: 'UNKNOWN',
            },
          ],
          tokens: [
            { type: 'unknown', value: 'LIST * ', start: 0, end: 6 },
            { type: 'keyword', value: 'FROM', start: 7, end: 10 },
            { type: 'unknown', value: ' foo', start: 11, end: 14 },
          ],
        });
      });

      it('should parse if first token is invalid keyword', () => {
        const actual = parse('AS bar LEFT JOIN foo', false);
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        expect(actual).to.eql({
          type: 'QUERY',
          start: 0,
          end: 19,
          body: [
            {
              start: 0,
              end: 19,
              parameters: [],
              tables: [],
              columns: [],
              type: 'UNKNOWN',
              executionType: 'UNKNOWN',
            },
          ],
          tokens: [
            { type: 'keyword', value: 'AS', start: 0, end: 1 },
            { type: 'unknown', value: ' bar LEFT JOIN foo', start: 2, end: 19 },
          ],
        });
      });
    });
  });

  describe('given queries with a single statement', () => {
    it('should parse "SELECT" statement', () => {
      const actual = parse('SELECT * FROM Persons');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 20,
        body: [
          // nodes
          {
            start: 0,
            end: 20,
            type: 'SELECT',
            executionType: 'LISTING',
            parameters: [],
            tables: [],
            columns: [],
            limit: false,
            offset: false,
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'SELECT',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' * ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'FROM',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' Persons',
            start: 13,
            end: 20,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "select" statement', () => {
      const actual = parse('select * FROM Persons');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 20,
        body: [
          // nodes
          {
            start: 0,
            end: 20,
            type: 'SELECT',
            executionType: 'LISTING',
            parameters: [],
            tables: [],
            columns: [],
            limit: false,
            offset: false,
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' * ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'FROM',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' Persons',
            start: 13,
            end: 20,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "CREATE TABLE" statement', () => {
      const actual = parse('CREATE TABLE Persons (PersonID int, Name varchar(255));');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 54,
        body: [
          // nodes
          {
            start: 0,
            end: 54,
            type: 'CREATE_TABLE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'CREATE',
            start: 0,
            end: 5,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 6,
            end: 6,
          },
          {
            type: 'keyword',
            value: 'TABLE',
            start: 7,
            end: 11,
          },
          {
            type: 'unknown',
            value: ' Persons (PersonID int, Name varchar(255))',
            start: 12,
            end: 53,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 54,
            end: 54,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    ['TEMP', 'TEMPORARY'].forEach((type) => {
      describe(`it should parse "CREATE ${type} TABLE" statement`, () => {
        ['psql', 'sqlite'].forEach((dialect) => {
          it(`for ${dialect}`, () => {
            const actual = parse(
              `CREATE ${type} TABLE Persons (PersonID int, Name varchar(255));`,
              true,
              dialect as 'psql' | 'sqlite',
            );

            actual.tokens = aggregateUnknownTokens(actual.tokens);

            const expected = {
              type: 'QUERY',
              start: 0,
              end: 54 + type.length + 1,
              body: [
                // nodes
                {
                  start: 0,
                  end: 54 + type.length + 1,
                  type: 'CREATE_TABLE',
                  executionType: 'MODIFICATION',
                  endStatement: ';',
                  parameters: [],
                  tables: [],
                  columns: [],
                },
              ],
              tokens: [
                {
                  type: 'keyword',
                  value: 'CREATE',
                  start: 0,
                  end: 5,
                },
                {
                  type: 'unknown',
                  value: ` ${type} `,
                  start: 6,
                  end: 6 + type.length + 1,
                },
                {
                  type: 'keyword',
                  value: 'TABLE',
                  start: 6 + type.length + 2,
                  end: 6 + type.length + 1 + 5,
                },
                {
                  type: 'unknown',
                  value: ' Persons (PersonID int, Name varchar(255))',
                  start: 6 + type.length + 1 + 5 + 1,
                  end: 6 + type.length + 1 + 5 + 42,
                },
                {
                  type: 'semicolon',
                  value: ';',
                  start: 6 + type.length + 1 + 5 + 42 + 1,
                  end: 6 + type.length + 1 + 5 + 42 + 1,
                },
              ],
            };

            expect(actual).to.eql(expected);
          });
        });
      });
    });

    it('should parse "CREATE VIRTUAL TABLE" statement for sqlite', () => {
      const actual = parse(
        `CREATE VIRTUAL TABLE Persons (PersonID int, Name varchar(255));`,
        true,
        'sqlite',
      );

      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 62,
        body: [
          // nodes
          {
            start: 0,
            end: 62,
            type: 'CREATE_TABLE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'CREATE',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ` VIRTUAL `,
            start: 6,
            end: 14,
          },
          {
            type: 'keyword',
            value: 'TABLE',
            start: 15,
            end: 19,
          },
          {
            type: 'unknown',
            value: ' Persons (PersonID int, Name varchar(255))',
            start: 20,
            end: 61,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 62,
            end: 62,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "CREATE DATABASE" statement', () => {
      const actual = parse('CREATE DATABASE Profile;');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 23,
        body: [
          // nodes
          {
            start: 0,
            end: 23,
            type: 'CREATE_DATABASE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'CREATE',
            start: 0,
            end: 5,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 6,
            end: 6,
          },
          {
            type: 'keyword',
            value: 'DATABASE',
            start: 7,
            end: 14,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 15,
            end: 15,
          },
          {
            type: 'keyword',
            value: 'Profile',
            start: 16,
            end: 22,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 23,
            end: 23,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "DROP TABLE" statement', () => {
      const actual = parse('DROP TABLE Persons;');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 18,
        body: [
          // nodes
          {
            start: 0,
            end: 18,
            type: 'DROP_TABLE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'DROP',
            start: 0,
            end: 3,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 4,
            end: 4,
          },
          {
            type: 'keyword',
            value: 'TABLE',
            start: 5,
            end: 9,
          },
          {
            type: 'unknown',
            value: ' Persons',
            start: 10,
            end: 17,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 18,
            end: 18,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "DROP DATABASE" statement', () => {
      const actual = parse('DROP DATABASE Profile;');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 21,
        body: [
          // nodes
          {
            start: 0,
            end: 21,
            type: 'DROP_DATABASE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'DROP',
            start: 0,
            end: 3,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 4,
            end: 4,
          },
          {
            type: 'keyword',
            value: 'DATABASE',
            start: 5,
            end: 12,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 13,
            end: 13,
          },
          {
            type: 'keyword',
            value: 'Profile',
            start: 14,
            end: 20,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 21,
            end: 21,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "INSERT" statement', () => {
      const actual = parse("INSERT INTO Persons (PersonID, Name) VALUES (1, 'Jack');");
      actual.tokens = aggregateUnknownTokens(actual.tokens);
      const expected = {
        type: 'QUERY',
        start: 0,
        end: 55,
        body: [
          // nodes
          {
            start: 0,
            end: 55,
            type: 'INSERT',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'INSERT',
            start: 0,
            end: 5,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 6,
            end: 6,
          },
          {
            type: 'keyword',
            value: 'INTO',
            start: 7,
            end: 10,
          },
          {
            type: 'unknown',
            value: " Persons (PersonID, Name) VALUES (1, 'Jack')",
            start: 11,
            end: 54,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 55,
            end: 55,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "UPDATE" statement', () => {
      const actual = parse("UPDATE Persons SET Name = 'John' WHERE PersonID = 1;");
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 51,
        body: [
          // nodes
          {
            start: 0,
            end: 51,
            type: 'UPDATE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'UPDATE',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: " Persons SET Name = 'John' WHERE PersonID = 1",
            start: 6,
            end: 50,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 51,
            end: 51,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "DELETE" statement', () => {
      const actual = parse('DELETE FROM Persons WHERE PersonID = 1;');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 38,
        body: [
          // nodes
          {
            start: 0,
            end: 38,
            type: 'DELETE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'DELETE',
            start: 0,
            end: 5,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 6,
            end: 6,
          },
          {
            type: 'keyword',
            value: 'FROM',
            start: 7,
            end: 10,
          },
          {
            type: 'unknown',
            value: ' Persons WHERE PersonID = 1',
            start: 11,
            end: 37,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 38,
            end: 38,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "TRUNCATE" statement', () => {
      const actual = parse('TRUNCATE TABLE Persons;');
      actual.tokens = aggregateUnknownTokens(actual.tokens);

      const expected = {
        type: 'QUERY',
        start: 0,
        end: 22,
        body: [
          // nodes
          {
            start: 0,
            end: 22,
            type: 'TRUNCATE',
            executionType: 'MODIFICATION',
            endStatement: ';',
            parameters: [],
            tables: [],
            columns: [],
          },
        ],
        tokens: [
          {
            type: 'keyword',
            value: 'TRUNCATE',
            start: 0,
            end: 7,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 8,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'TABLE',
            start: 9,
            end: 13,
          },
          {
            type: 'unknown',
            value: ' Persons',
            start: 14,
            end: 21,
          },
          {
            type: 'semicolon',
            value: ';',
            start: 22,
            end: 22,
          },
        ],
      };

      expect(actual).to.eql(expected);
    });

    it('should parse "MERGE" statement', () => {
      const actual = parse(
        'MERGE INTO target t USING source s ON t.id = s.id WHEN MATCHED THEN UPDATE SET t.v = s.v;',
      );
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('MERGE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "CALL" statement', () => {
      const actual = parse('CALL my_proc(1);');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('CALL');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "GRANT" statement', () => {
      const actual = parse('GRANT SELECT ON t TO bob;');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('GRANT');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "REVOKE" statement', () => {
      const actual = parse('REVOKE SELECT ON t FROM bob;');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('REVOKE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN" statement as EXPLAIN, not SELECT', () => {
      const actual = parse('EXPLAIN SELECT * FROM t;');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN');
      expect(actual.body[0].executionType).to.eql('INFORMATION');
    });

    it('should parse "EXPLAIN ANALYZE" statement as EXPLAIN_ANALYZE', () => {
      const actual = parse('EXPLAIN ANALYZE DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN (ANALYZE) DELETE FROM t;" as EXPLAIN_ANALYZE', () => {
      const actual = parse('EXPLAIN (ANALYZE) DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN (ANALYZE, BUFFERS) UPDATE t SET a = 1;" as EXPLAIN_ANALYZE', () => {
      const actual = parse('EXPLAIN (ANALYZE, BUFFERS) UPDATE t SET a = 1;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN (FORMAT JSON, analyze true) INSERT INTO t VALUES (1);" as EXPLAIN_ANALYZE', () => {
      const actual = parse(
        'EXPLAIN (FORMAT JSON, analyze true) INSERT INTO t VALUES (1);',
        true,
        'psql',
      );
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN (ANALYZE ON) DELETE FROM t;" as EXPLAIN_ANALYZE', () => {
      const actual = parse('EXPLAIN (ANALYZE ON) DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should parse "EXPLAIN (ANALYZE FALSE) DELETE FROM t;" as EXPLAIN', () => {
      const actual = parse('EXPLAIN (ANALYZE FALSE) DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN');
      expect(actual.body[0].executionType).to.eql('INFORMATION');
    });

    it('should parse "EXPLAIN (ANALYZE OFF, BUFFERS) DELETE FROM t;" as EXPLAIN', () => {
      const actual = parse('EXPLAIN (ANALYZE OFF, BUFFERS) DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN');
      expect(actual.body[0].executionType).to.eql('INFORMATION');
    });

    it('should parse "EXPLAIN (FORMAT JSON) DELETE FROM t;" as EXPLAIN', () => {
      const actual = parse('EXPLAIN (FORMAT JSON) DELETE FROM t;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN');
      expect(actual.body[0].executionType).to.eql('INFORMATION');
    });

    [
      'EXPLAIN ANALYZE SELECT 1;',
      'EXPLAIN (ANALYZE, BUFFERS) SELECT 1;',
      'EXPLAIN ANALYZE (SELECT 1);',
      'EXPLAIN ANALYSE DELETE FROM t;',
      'EXPLAIN (ANALYSE) DELETE FROM t;',
      'EXPLAIN /* plan */ ANALYZE DELETE FROM t;',
      'EXPLAIN ANALYZE VERBOSE DELETE FROM t;',
      'EXPLAIN ANALYZE FORMAT=TREE SELECT 1;',
    ].forEach((sql) => {
      it(`should identify "${sql}" as MODIFICATION`, () => {
        const actual = parse(sql, false);
        expect(actual.body.length).to.eql(1);
        expect(actual.body[0].type).to.eql('EXPLAIN_ANALYZE');
        expect(actual.body[0].executionType).to.eql('MODIFICATION');
      });
    });

    [
      {
        sql: 'WITH d AS (DELETE FROM t RETURNING *) SELECT * FROM d;',
        executionType: 'MODIFICATION',
      },
      {
        sql: 'WITH a AS (SELECT 1), d AS MATERIALIZED (UPDATE t SET a = 1 RETURNING *) SELECT * FROM d;',
        executionType: 'MODIFICATION',
      },
      { sql: 'WITH a AS (SELECT * FROM t FOR UPDATE) SELECT * FROM a;', executionType: 'LISTING' },
      { sql: "WITH a AS (SELECT 'delete from t') SELECT * FROM a;", executionType: 'LISTING' },
    ].forEach(({ sql, executionType }) => {
      it(`should identify "${sql}" as ${executionType}`, () => {
        const actual = parse(sql, true, 'psql');
        expect(actual.body.length).to.eql(1);
        expect(actual.body[0].type).to.eql('SELECT');
        expect(actual.body[0].executionType).to.eql(executionType);
      });
    });

    it('should parse "EXPLAIN SELECT * FROM (SELECT analyze FROM t) x;" as EXPLAIN', () => {
      const actual = parse('EXPLAIN SELECT * FROM (SELECT analyze FROM t) x;', true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('EXPLAIN');
      expect(actual.body[0].executionType).to.eql('INFORMATION');
    });

    it('should parse psql "COPY" statement', () => {
      const actual = parse("COPY t FROM '/tmp/x.csv';", true, 'psql');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('COPY');
      expect(actual.body[0].executionType).to.eql('MODIFICATION');
    });

    it('should still parse SELECT with ORDER BY DESC as SELECT (not DESCRIBE)', () => {
      const actual = parse('SELECT * FROM t ORDER BY a DESC;');
      expect(actual.body.length).to.eql(1);
      expect(actual.body[0].type).to.eql('SELECT');
    });

    describe('with parameters', () => {
      it('should extract the parameters', () => {
        const actual = parse('select x from a where x = ?');
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' x ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'from',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' a where x = ',
            start: 13,
            end: 25,
          },
          {
            type: 'parameter',
            value: '?',
            start: 26,
            end: 26,
          },
        ];
        expect(actual.tokens).to.eql(expected);
        expect(actual.body[0].parameters).to.eql(['?']);
      });

      it('should extract PSQL parameters', () => {
        const actual = parse(
          'select x from a where x = $1',
          true,
          'psql',
          false,
          false,
          defaultParamTypesFor('psql'),
        );
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' x ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'from',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' a where x = ',
            start: 13,
            end: 25,
          },
          {
            type: 'parameter',
            value: '$1',
            start: 26,
            end: 27,
          },
        ];
        expect(actual.tokens).to.eql(expected);
        expect(actual.body[0].parameters).to.eql(['$1']);
      });

      it('should extract multiple PSQL parameters', () => {
        const actual = parse(
          'select x from a where x = $1 and y = $2',
          true,
          'psql',
          false,
          false,
          defaultParamTypesFor('psql'),
        );
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' x ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'from',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' a where x = ',
            start: 13,
            end: 25,
          },
          {
            type: 'parameter',
            value: '$1',
            start: 26,
            end: 27,
          },
          {
            type: 'unknown',
            value: ' and y = ',
            start: 28,
            end: 36,
          },
          {
            type: 'parameter',
            value: '$2',
            start: 37,
            end: 38,
          },
        ];
        expect(actual.tokens).to.eql(expected);
        expect(actual.body[0].parameters).to.eql(['$1', '$2']);
      });

      it('should extract mssql parameters', () => {
        const actual = parse(
          'select x from a where x = :foo',
          true,
          'mssql',
          false,
          false,
          defaultParamTypesFor('mssql'),
        );
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' x ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'from',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' a where x = ',
            start: 13,
            end: 25,
          },
          {
            type: 'parameter',
            value: ':foo',
            start: 26,
            end: 29,
          },
        ];
        expect(actual.tokens).to.eql(expected);
        expect(actual.body[0].parameters).to.eql([':foo']);
      });

      it('should not identify params in a comment', () => {
        const actual = parse('-- comment ?');
        const expected: Token[] = [
          {
            type: 'comment-inline',
            value: '-- comment ?',
            start: 0,
            end: 11,
          },
        ];
        expect(actual.tokens).to.eql(expected);
      });

      it('should not identify params in a string', () => {
        const actual = parse("select '$1'", true, 'psql');
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'whitespace',
            value: ' ',
            start: 6,
            end: 6,
          },
          {
            type: 'string',
            value: "'$1'",
            start: 7,
            end: 10,
          },
        ];
        expect(actual.tokens).to.eql(expected);
      });

      it('should extract multiple mssql parameters', () => {
        const actual = parse(
          'select x from a where x = :foo and y = :bar',
          true,
          'mssql',
          false,
          false,
          defaultParamTypesFor('mssql'),
        );
        actual.tokens = aggregateUnknownTokens(actual.tokens);
        const expected: Token[] = [
          {
            type: 'keyword',
            value: 'select',
            start: 0,
            end: 5,
          },
          {
            type: 'unknown',
            value: ' x ',
            start: 6,
            end: 8,
          },
          {
            type: 'keyword',
            value: 'from',
            start: 9,
            end: 12,
          },
          {
            type: 'unknown',
            value: ' a where x = ',
            start: 13,
            end: 25,
          },
          {
            type: 'parameter',
            value: ':foo',
            start: 26,
            end: 29,
          },
          {
            type: 'unknown',
            value: ' and y = ',
            start: 30,
            end: 38,
          },
          {
            type: 'parameter',
            value: ':bar',
            start: 39,
            end: 42,
          },
        ];
        expect(actual.tokens).to.eql(expected);
        expect(actual.body[0].parameters).to.eql([':foo', ':bar']);
      });
    });
  });
});
