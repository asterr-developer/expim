-- Money tied up in the physical stock at the END date; no opening-date predicate.
WITH consumed AS (
 SELECT a.receipt_id,SUM(a.quantity) AS issued
 FROM fifo_allocations a JOIN sales s ON s.id=a.sale_id
 WHERE s.occurred_on<=:to GROUP BY a.receipt_id
),
remaining AS (
 SELECT r.id AS receipt_id,r.document_no,r.occurred_on,r.product_id,p.name AS product_name,
 p.sku,r.quantity AS received,COALESCE(c.issued,0) AS issued,r.quantity-COALESCE(c.issued,0) AS quantity,r.unit_cost_minor
 FROM receipts r JOIN products p ON p.id=r.product_id
 LEFT JOIN consumed c ON c.receipt_id=r.id WHERE r.occurred_on<=:to
)
SELECT *,quantity*unit_cost_minor AS value_minor FROM remaining
WHERE quantity<>0 ORDER BY product_id,occurred_on,receipt_id
