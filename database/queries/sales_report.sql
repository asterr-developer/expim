-- Exactly one result per sale. Never join raw expenses to raw allocations.
WITH selected AS (
  SELECT * FROM sales WHERE occurred_on BETWEEN :from AND :to
    AND (:sale_id IS NULL OR id=:sale_id)
),
cost AS (
  SELECT a.sale_id, SUM(a.quantity) AS allocated_quantity, SUM(a.quantity*a.unit_cost_minor) AS cogs_minor
    FROM fifo_allocations a JOIN selected x ON x.id=a.sale_id GROUP BY a.sale_id
),
fees AS (
  SELECT e.sale_id, SUM(e.amount_minor) AS expenses_minor,
    SUM(CASE WHEN e.kind='commission' THEN e.amount_minor ELSE 0 END) AS commission,
    SUM(CASE WHEN e.kind='logistics' THEN e.amount_minor ELSE 0 END) AS logistics,
    SUM(CASE WHEN e.kind='advertising' THEN e.amount_minor ELSE 0 END) AS advertising
    FROM sale_expenses e JOIN selected x ON x.id=e.sale_id GROUP BY e.sale_id
),
lines AS (
  SELECT s.id,s.document_no,s.occurred_on,s.product_id,p.name AS product_name,p.sku,
    s.channel_id,ch.code AS channel_code,ch.name AS channel_name,s.quantity,s.unit_price_minor,
    s.quantity*s.unit_price_minor AS revenue_minor,COALESCE(c.allocated_quantity,0) AS allocated_quantity,COALESCE(c.cogs_minor,0) AS cogs_minor,
    COALESCE(f.expenses_minor,0) AS expenses_minor,COALESCE(f.commission,0) AS commission,
    COALESCE(f.logistics,0) AS logistics,COALESCE(f.advertising,0) AS advertising
  FROM selected s JOIN products p ON p.id=s.product_id JOIN channels ch ON ch.id=s.channel_id
  LEFT JOIN cost c ON c.sale_id=s.id LEFT JOIN fees f ON f.sale_id=s.id
)
SELECT *,revenue_minor-cogs_minor-expenses_minor AS profit_minor
FROM lines ORDER BY occurred_on DESC,id DESC