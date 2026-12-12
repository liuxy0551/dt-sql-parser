CREATE MODEL IF NOT EXISTS cat.db.text_classifier
INPUT (message STRING COMMENT 'Input text', score DOUBLE)
OUTPUT (category STRING COMMENT 'Predicted category')
COMMENT 'Text classification'
WITH ('provider' = 'openai');

CREATE MODEL `classifier` WITH ('provider' = 'test');

CREATE TEMPORARY MODEL IF NOT EXISTS db.text_classifier
WITH ('provider' = 'test')
AS SELECT message, category FROM training_data;

ALTER MODEL IF EXISTS cat.db.text_classifier SET ('model' = 'v2', 'batch-size' = '32');

ALTER MODEL db.text_classifier RESET ('model', 'batch-size');

ALTER MODEL IF EXISTS text_classifier RENAME TO text_classifier_v2;

DROP TEMPORARY MODEL IF EXISTS cat.db.text_classifier;

DROP MODEL text_classifier;

SHOW MODELS;

SHOW MODELS FROM cat.db LIKE 'test%';

SHOW MODELS IN db NOT LIKE '%old%';

SHOW CREATE MODEL cat.db.text_classifier;

DESCRIBE MODEL text_classifier;

DESC MODEL EXTENDED cat.db.text_classifier;

SELECT * FROM ML_PREDICT(TABLE features, MODEL text_classifier, DESCRIPTOR(x, y));

SELECT * FROM ML_PREDICT(
    TABLE cat.db.features,
    MODEL cat.db.text_classifier,
    DESCRIPTOR(x, y),
    MAP['async', 'true', 'timeout', '100s']
) AS predictions;

SELECT * FROM ML_PREDICT(
    INPUT => TABLE features,
    MODEL => MODEL text_classifier,
    ARGS => DESCRIPTOR(x, y),
    CONFIG => MAP['async', 'true']
);

SELECT * FROM TABLE(ML_PREDICT(
    TABLE features, MODEL text_classifier, DESCRIPTOR(x), CONFIG => MAP['async', 'false']
));

SELECT * FROM TABLE(ml_predict(TABLE my_table, MODEL my_model));

SELECT * FROM TABLE(ml_predict(input => TABLE my_table, model => MODEL my_model));

SELECT * FROM func(TABLE my_table, MODEL cat.db.my_model);

SELECT model, models, input, output, args, ml_predict FROM model;
