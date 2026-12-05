CREATE TABLE IF NOT EXISTS duck_items (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 ean text NOT NULL CHECK (ean ~ '^([0-9]{8}|[0-9]{13})$'),
 supplement text NOT NULL DEFAULT '' CHECK (supplement ~ '^([0-9]{2}|[0-9]{5})?$'),
 issue text NOT NULL DEFAULT '',
 title text NOT NULL DEFAULT 'Donald Duck',
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (ean, supplement, issue)
);
