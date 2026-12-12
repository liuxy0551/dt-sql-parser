import { FlinkSQL } from 'src/parser/flink';
import { readSQL } from 'test/helper';

describe('FlinkSQL model syntax', () => {
    const flink = new FlinkSQL();

    test('validates and splits the complete model inference script', () => {
        const sql = readSQL(__dirname, 'modelInference.sql').join('\n');
        expect(flink.validate(sql)).toEqual([]);
        expect(flink.splitSQLByStatement(sql)).toHaveLength(4);
    });

    test.each(readSQL(__dirname, 'model.sql'))('accepts %s', (sql) => {
        expect(flink.validate(sql)).toEqual([]);
    });

    test('accepts non-breaking spaces pasted from a web page', () => {
        expect(flink.validate("CREATE\u00a0MODEL m WITH ('provider' = 'test')")).toEqual([]);
    });

    test.each([
        "CREATE TEMPORARY MODEL INPUT (x INT) OUTPUT (y INT) WITH ('k' = 'v')",
        "CREATE MODEL m INPUT (x INT) OUTPUT (y) WITH ('k' = 'v')",
        "CREATE MODEL m INPUT (x INT) WITH ('k' = 'v')",
        "CREATE MODEL m INPUT (x INT) OUTPUT (y INT) WITH ('k' = 'v') AS SELECT x FROM t",
        'CREATE MODEL m',
        "CREATE MODEL m WITH ('k' 'v')",
        "ALTER MODEL m SET ('k')",
        "ALTER MODEL m RESET ('k' = 'v')",
        'ALTER MODEL m RENAME new_model',
        'DROP MODEL IF EXISTS',
        'SHOW CREATE MODEL',
        'SHOW MODELS FROM db LIKE',
        "SHOW MODELS ILIKE 'test%'",
        'DESC MODEL EXTENDED',
        'SELECT * FROM t, LATERAL TABLE(ML_PREDICT(t, MODEL m, DESCRIPTOR(x))) AS p',
        'SELECT * FROM t, LATERAL TABLE(ML_PREDICT()) AS p',
        'SELECT * FROM t, LATERAL TABLE(ML_PREDICT(TABLE t MODEL m, DESCRIPTOR(x))) AS p',
        'SELECT * FROM t, LATERAL TABLE(ML_PREDICT(TABLE t, MODEL m, DESCRIPTOR(x)) AS p',
        'SELECT * FROM ML_PREDICT(TABLE t, MODEL, DESCRIPTOR(x))',
        'SELECT * FROM ML_PREDICT(TABLE t, MODEL m, DESCRIPTOR())',
        'SELECT * FROM ML_PREDICT(TABLE t, MODEL m, DESCRIPTOR(x,))',
        "SELECT * FROM ML_PREDICT(TABLE t, MODEL m, DESCRIPTOR(x), MAP['async'])",
    ])('rejects %s', (sql) => {
        expect(flink.validate(sql).length).toBeGreaterThan(0);
    });

    test('clears the model diagnostic after a missing equals sign is restored', () => {
        const sql = "SELECT 1;\nCREATE MODEL m WITH ('provider' 'test');";
        expect(flink.validate(sql)).toMatchObject([{ startLine: 2 }]);
        expect(flink.validate(sql.replace("'provider'", "'provider' ="))).toEqual([]);
    });
});
