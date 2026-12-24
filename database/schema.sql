-- EXPIM base schema v1; Database::initialize applies the ledger_epoch migration to v2.
-- All amounts are RUB minor units (kopecks).
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT NOT NULL UNIQUE CHECK(length(trim(sku)) > 0),
    name TEXT NOT NULL CHECK(length(trim(name)) > 0)
) STRICT;

CREATE TABLE channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE CHECK(length(trim(code)) > 0),
    name TEXT NOT NULL CHECK(length(trim(name)) > 0)
) STRICT;

CREATE TABLE channel_skus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id),
    channel_id INTEGER NOT NULL REFERENCES channels(id),
    external_sku TEXT NOT NULL CHECK(length(trim(external_sku)) > 0),
    UNIQUE (channel_id, external_sku)
) STRICT;
CREATE INDEX channel_skus_product ON channel_skus(product_id, channel_id);

CREATE TABLE receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_no TEXT NOT NULL UNIQUE CHECK(length(trim(document_no)) > 0),
    product_id INTEGER NOT NULL REFERENCES products(id),
    occurred_on TEXT NOT NULL CHECK(length(occurred_on) = 10 AND occurred_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(occurred_on,'+0 days') IS occurred_on),
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_cost_minor INTEGER NOT NULL CHECK(unit_cost_minor >= 0)
) STRICT;
CREATE INDEX receipts_fifo ON receipts(product_id, occurred_on, id);
CREATE INDEX receipts_period ON receipts(occurred_on, id);

CREATE TABLE sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_no TEXT NOT NULL UNIQUE CHECK(length(trim(document_no)) > 0),
    product_id INTEGER NOT NULL REFERENCES products(id),
    channel_id INTEGER NOT NULL REFERENCES channels(id),
    occurred_on TEXT NOT NULL CHECK(length(occurred_on) = 10 AND occurred_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(occurred_on,'+0 days') IS occurred_on),
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price_minor INTEGER NOT NULL CHECK(unit_price_minor >= 0)
) STRICT;
CREATE INDEX sales_fifo ON sales(product_id, occurred_on, id);
CREATE INDEX sales_period ON sales(occurred_on, id);
CREATE INDEX sales_channel_period ON sales(channel_id, occurred_on, id);

CREATE TABLE sale_expenses (
    sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK(kind IN ('commission','logistics','advertising')),
    amount_minor INTEGER NOT NULL CHECK(amount_minor >= 0),
    PRIMARY KEY (sale_id, kind)
) STRICT;

CREATE TABLE fifo_allocations (
    sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    receipt_id INTEGER NOT NULL REFERENCES receipts(id),
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_cost_minor INTEGER NOT NULL CHECK(unit_cost_minor >= 0),
    PRIMARY KEY (sale_id, receipt_id)
) STRICT;
CREATE INDEX allocations_by_receipt ON fifo_allocations(receipt_id, sale_id);

CREATE TRIGGER allocations_valid_insert BEFORE INSERT ON fifo_allocations
WHEN NOT EXISTS (
  SELECT 1 FROM sales s JOIN receipts r ON s.product_id = r.product_id
  WHERE s.id = NEW.sale_id AND r.id = NEW.receipt_id
    AND r.occurred_on <= s.occurred_on AND r.unit_cost_minor = NEW.unit_cost_minor
)
BEGIN SELECT RAISE(ABORT, 'allocation does not match product, date or receipt cost'); END;

CREATE TRIGGER receipt_document_immutable BEFORE UPDATE OF id, document_no ON receipts
WHEN OLD.id != NEW.id OR OLD.document_no != NEW.document_no
BEGIN SELECT RAISE(ABORT, 'receipt identity is immutable'); END;
CREATE TRIGGER sale_document_immutable BEFORE UPDATE OF id, document_no ON sales
WHEN OLD.id != NEW.id OR OLD.document_no != NEW.document_no
BEGIN SELECT RAISE(ABORT, 'sale identity is immutable'); END;

CREATE TABLE request_keys (
    key TEXT PRIMARY KEY NOT NULL CHECK(length(trim(key)) > 0),
    kind TEXT NOT NULL,
    payload_hash TEXT NOT NULL,
    operation_id INTEGER NOT NULL CHECK(operation_id > 0)
) STRICT;
