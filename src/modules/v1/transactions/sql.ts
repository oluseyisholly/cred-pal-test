/** @format */

export const totalTransactionAmount = `
SELECT SUM(COALESCE(amount, 0)) AS total_balance
    FROM zold_transactions;
`;

export const graphQuery = `WITH months AS (
  SELECT 1 AS month_num, 'Jan' AS month
  UNION ALL SELECT 2, 'Feb'
  UNION ALL SELECT 3, 'Mar'
  UNION ALL SELECT 4, 'Apr'
  UNION ALL SELECT 5, 'May'
  UNION ALL SELECT 6, 'Jun'
  UNION ALL SELECT 7, 'Jul'
  UNION ALL SELECT 8, 'Aug'
  UNION ALL SELECT 9, 'Sep'
  UNION ALL SELECT 10, 'Oct'
  UNION ALL SELECT 11, 'Nov'
  UNION ALL SELECT 12, 'Dec'
),
trx AS (
  SELECT 
    EXTRACT(MONTH FROM "createdAt")::int AS month_num,
    SUM(amount) AS total_amount
  FROM zold_transactions
  GROUP BY EXTRACT(MONTH FROM "createdAt")
)
SELECT 
  m.month,
  COALESCE(t.total_amount, 0) AS value,
  'Transaction' AS type
FROM months m
LEFT JOIN trx t ON m.month_num = t.month_num
ORDER BY m.month_num;`