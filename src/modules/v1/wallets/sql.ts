/** @format */

export const totalBalanceSQL = `
SELECT SUM(COALESCE(balance, 0)) AS total_balance
    FROM zold_wallets;
`;
