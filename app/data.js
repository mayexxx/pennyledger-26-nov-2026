// PennyLedger — sample household ledger, June–November 2026.
// All figures in US dollars. Balances are always computed from the
// opening balance plus/minus the transactions below, never hard-coded.
window.PENNY_DATA = (function () {
  var CATEGORIES = [
    { id: 'housing', name: 'Housing', kind: 'expense' },
    { id: 'groceries', name: 'Groceries', kind: 'expense' },
    { id: 'transport', name: 'Transport', kind: 'expense' },
    { id: 'dining', name: 'Dining Out', kind: 'expense' },
    { id: 'utilities', name: 'Utilities', kind: 'expense' },
    { id: 'entertainment', name: 'Entertainment', kind: 'expense' },
    { id: 'savings', name: 'Savings', kind: 'expense' },
    { id: 'healthcare', name: 'Healthcare', kind: 'expense' },
    { id: 'subscriptions', name: 'Subscriptions', kind: 'expense' },
    { id: 'clothing', name: 'Clothing', kind: 'expense' },
    { id: 'salary', name: 'Salary', kind: 'income' },
    { id: 'freelance', name: 'Freelance', kind: 'income' }
  ];

  var ACCOUNTS = [
    { id: 'checking', name: 'Everyday Checking', opening: 3920.00 },
    { id: 'savings-acct', name: 'High-Yield Savings', opening: 11450.00 },
    { id: 'card', name: 'Rewards Card', opening: -485.20 },
    { id: 'cash', name: 'Household Cash', opening: 210.00 }
  ];

  // Flat monthly budget per expense category, in dollars.
  var BUDGETS = {
    housing: 1450, groceries: 420, transport: 180, dining: 120,
    utilities: 210, entertainment: 120, savings: 600, healthcare: 150,
    subscriptions: 65, clothing: 90
  };

  // 55 transactions: June 9, July 8, August 8, September 7, October 8,
  // November 15. Salary lands on the 1st of every month ($4,850.00);
  // November also has one freelance payment ($620.00), so November
  // income totals $5,470.00. Every description is unique.
  var TRANSACTIONS = [
    // June (9: 1 payroll + 8 expenses)
    { id: 'tx-202606-01', date: '2026-06-01', description: 'Monthly payroll deposit — June — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202606-02', date: '2026-06-02', description: 'June rent — Maple Court Apt 6B', category: 'housing', account: 'checking', type: 'expense', amount: 1450.00 },
    { id: 'tx-202606-03', date: '2026-06-03', description: 'Weekly grocery run at FreshMart — June', category: 'groceries', account: 'card', type: 'expense', amount: 132.40 },
    { id: 'tx-202606-04', date: '2026-06-05', description: 'Metro pass top-up — June', category: 'transport', account: 'card', type: 'expense', amount: 45.00 },
    { id: 'tx-202606-05', date: '2026-06-07', description: 'Dinner at Szechuan Bistro', category: 'dining', account: 'card', type: 'expense', amount: 58.20 },
    { id: 'tx-202606-06', date: '2026-06-09', description: 'Electric bill — June', category: 'utilities', account: 'checking', type: 'expense', amount: 96.35 },
    { id: 'tx-202606-07', date: '2026-06-12', description: 'Movie night — two tickets', category: 'entertainment', account: 'card', type: 'expense', amount: 28.50 },
    { id: 'tx-202606-08', date: '2026-06-15', description: 'Music streaming — June', category: 'subscriptions', account: 'card', type: 'expense', amount: 15.99 },
    { id: 'tx-202606-09', date: '2026-06-21', description: 'Transfer to high-yield savings — June', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 },
    // July (8: 1 payroll + 7 expenses)
    { id: 'tx-202607-01', date: '2026-07-01', description: 'Monthly payroll deposit — July — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202607-02', date: '2026-07-03', description: 'Weekly grocery run at FreshMart — July', category: 'groceries', account: 'card', type: 'expense', amount: 148.75 },
    { id: 'tx-202607-03', date: '2026-07-06', description: 'Bus fares — first half of July', category: 'transport', account: 'cash', type: 'expense', amount: 22.50 },
    { id: 'tx-202607-04', date: '2026-07-08', description: 'Lunch with friends at Verde Cafe', category: 'dining', account: 'card', type: 'expense', amount: 64.80 },
    { id: 'tx-202607-05', date: '2026-07-11', description: 'Water bill — July', category: 'utilities', account: 'checking', type: 'expense', amount: 88.20 },
    { id: 'tx-202607-06', date: '2026-07-14', description: 'Pharmacy — allergy medicine refill', category: 'healthcare', account: 'checking', type: 'expense', amount: 42.00 },
    { id: 'tx-202607-07', date: '2026-07-18', description: 'Summer T-shirts — two pack', category: 'clothing', account: 'card', type: 'expense', amount: 56.40 },
    { id: 'tx-202607-08', date: '2026-07-22', description: 'Transfer to high-yield savings — July', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 },
    // August (8: 1 payroll + 7 expenses)
    { id: 'tx-202608-01', date: '2026-08-01', description: 'Monthly payroll deposit — August — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202608-02', date: '2026-08-02', description: 'Weekly grocery run at FreshMart — August', category: 'groceries', account: 'card', type: 'expense', amount: 161.30 },
    { id: 'tx-202608-03', date: '2026-08-04', description: 'Parking garage — downtown', category: 'transport', account: 'card', type: 'expense', amount: 35.00 },
    { id: 'tx-202608-04', date: '2026-08-08', description: 'Takeout dinner — Thai Palace', category: 'dining', account: 'card', type: 'expense', amount: 72.10 },
    { id: 'tx-202608-05', date: '2026-08-12', description: 'Electric bill — August', category: 'utilities', account: 'checking', type: 'expense', amount: 104.60 },
    { id: 'tx-202608-06', date: '2026-08-16', description: 'Movie rental — weekend', category: 'entertainment', account: 'card', type: 'expense', amount: 19.99 },
    { id: 'tx-202608-07', date: '2026-08-20', description: 'Cloud storage — August', category: 'subscriptions', account: 'card', type: 'expense', amount: 12.99 },
    { id: 'tx-202608-08', date: '2026-08-24', description: 'Transfer to high-yield savings — August', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 },
    // September (7: 1 payroll + 6 expenses)
    { id: 'tx-202609-01', date: '2026-09-01', description: 'Monthly payroll deposit — September — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202609-02', date: '2026-09-03', description: 'Weekly grocery run at FreshMart — September', category: 'groceries', account: 'card', type: 'expense', amount: 139.85 },
    { id: 'tx-202609-03', date: '2026-09-06', description: 'Metro pass top-up — September', category: 'transport', account: 'card', type: 'expense', amount: 48.00 },
    { id: 'tx-202609-04', date: '2026-09-10', description: 'Coffee and pastries — Corner Bakery', category: 'dining', account: 'card', type: 'expense', amount: 47.50 },
    { id: 'tx-202609-05', date: '2026-09-14', description: 'Dental checkup copay', category: 'healthcare', account: 'checking', type: 'expense', amount: 85.00 },
    { id: 'tx-202609-06', date: '2026-09-19', description: 'Rain jacket — autumn sale', category: 'clothing', account: 'card', type: 'expense', amount: 74.25 },
    { id: 'tx-202609-07', date: '2026-09-23', description: 'Transfer to high-yield savings — September', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 },
    // October (8: 1 payroll + 7 expenses)
    { id: 'tx-202610-01', date: '2026-10-01', description: 'Monthly payroll deposit — October — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202610-02', date: '2026-10-02', description: 'Weekly grocery run at FreshMart — October', category: 'groceries', account: 'card', type: 'expense', amount: 155.60 },
    { id: 'tx-202610-03', date: '2026-10-05', description: 'Taxi to the airport', category: 'transport', account: 'cash', type: 'expense', amount: 30.00 },
    { id: 'tx-202610-04', date: '2026-10-09', description: 'Anniversary dinner at Olive Grove', category: 'dining', account: 'card', type: 'expense', amount: 83.40 },
    { id: 'tx-202610-05', date: '2026-10-13', description: 'Electric bill — October', category: 'utilities', account: 'checking', type: 'expense', amount: 112.45 },
    { id: 'tx-202610-06', date: '2026-10-17', description: 'Concert tickets — local band', category: 'entertainment', account: 'card', type: 'expense', amount: 45.00 },
    { id: 'tx-202610-07', date: '2026-10-21', description: 'Music streaming — October', category: 'subscriptions', account: 'card', type: 'expense', amount: 15.99 },
    { id: 'tx-202610-08', date: '2026-10-25', description: 'Transfer to high-yield savings — October', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 },
    // November (15: 1 payroll + 1 freelance + 13 expenses)
    { id: 'tx-202611-01', date: '2026-11-01', description: 'Monthly payroll deposit — November — Northwind Studio', category: 'salary', account: 'checking', type: 'income', amount: 4850.00 },
    { id: 'tx-202611-02', date: '2026-11-02', description: 'November rent — Maple Court Apt 6B', category: 'housing', account: 'checking', type: 'expense', amount: 1450.00 },
    { id: 'tx-202611-03', date: '2026-11-03', description: 'Weekly grocery run at FreshMart — November', category: 'groceries', account: 'card', type: 'expense', amount: 148.35 },
    { id: 'tx-202611-04', date: '2026-11-05', description: 'Metro pass top-up — November', category: 'transport', account: 'card', type: 'expense', amount: 48.00 },
    { id: 'tx-202611-05', date: '2026-11-07', description: 'Dinner with family at Golden Wok', category: 'dining', account: 'card', type: 'expense', amount: 92.60 },
    { id: 'tx-202611-06', date: '2026-11-10', description: 'Weekly grocery run at GreenGrocer', category: 'groceries', account: 'card', type: 'expense', amount: 126.80 },
    { id: 'tx-202611-07', date: '2026-11-12', description: 'Electric and gas bill — November', category: 'utilities', account: 'checking', type: 'expense', amount: 118.90 },
    { id: 'tx-202611-08', date: '2026-11-14', description: 'Flu shot and vitamins', category: 'healthcare', account: 'checking', type: 'expense', amount: 65.00 },
    { id: 'tx-202611-09', date: '2026-11-15', description: 'Board game night supplies', category: 'entertainment', account: 'card', type: 'expense', amount: 32.00 },
    { id: 'tx-202611-10', date: '2026-11-17', description: 'Thanksgiving grocery stock-up', category: 'groceries', account: 'card', type: 'expense', amount: 174.25 },
    { id: 'tx-202611-11', date: '2026-11-19', description: 'Takeout lunch — Noodle House', category: 'dining', account: 'card', type: 'expense', amount: 54.30 },
    { id: 'tx-202611-12', date: '2026-11-20', description: 'Logo design for Corner Bakery', category: 'freelance', account: 'checking', type: 'income', amount: 620.00 },
    { id: 'tx-202611-13', date: '2026-11-21', description: 'Winter sweater — clearance', category: 'clothing', account: 'card', type: 'expense', amount: 78.90 },
    { id: 'tx-202611-14', date: '2026-11-23', description: 'Cloud storage — November', category: 'subscriptions', account: 'card', type: 'expense', amount: 12.99 },
    { id: 'tx-202611-15', date: '2026-11-25', description: 'Transfer to high-yield savings — November', category: 'savings', account: 'checking', type: 'expense', amount: 600.00 }
  ];

  return {
    categories: CATEGORIES,
    accounts: ACCOUNTS,
    budgets: BUDGETS,
    transactions: TRANSACTIONS
  };
})();
