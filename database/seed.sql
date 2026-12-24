-- Original example; the year and catalogue references are demo assumptions.
INSERT INTO products(id, sku, name) VALUES (1,'EXP-A','Товар А'),(2,'EXP-B','Товар Б');
INSERT INTO channels(id, code, name) VALUES (1,'ozon','Ozon'),(2,'wb','Wildberries');
INSERT INTO channel_skus(id,product_id,channel_id,external_sku) VALUES
 (1,1,1,'OZ-A'),(2,1,2,'WB-A'),(3,2,1,'OZ-B'),(4,2,2,'WB-B');
INSERT INTO receipts(id,document_no,product_id,occurred_on,quantity,unit_cost_minor) VALUES
 (1,'ПТ-001',1,'2026-12-01',1,80000),(2,'ПТ-002',1,'2026-12-03',3,100000),(3,'ПТ-003',2,'2026-12-04',5,60000);
INSERT INTO sales(id,document_no,product_id,channel_id,occurred_on,quantity,unit_price_minor) VALUES
 (1,'ПР-001',1,1,'2026-12-05',2,150000),(2,'ПР-002',1,2,'2026-12-06',1,150000),(3,'ПР-003',2,1,'2026-12-07',2,120000);
INSERT INTO sale_expenses(sale_id,kind,amount_minor) VALUES
 (1,'commission',30000),(1,'logistics',10000),(1,'advertising',15000),
 (2,'commission',15000),(2,'logistics',5000),(2,'advertising',10000),
 (3,'commission',24000),(3,'logistics',12000),(3,'advertising',8000);
INSERT INTO fifo_allocations(sale_id,receipt_id,quantity,unit_cost_minor) VALUES
 (1,1,1,80000),(1,2,1,100000),(2,2,1,100000),(3,3,2,60000);
