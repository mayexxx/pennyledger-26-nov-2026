# PennyLedger

[![make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mayexxx/pennyledger-26-nov-2026/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mayexxx/pennyledger-26-nov-2026/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

PennyLedger is a household budget site that runs entirely from static files with no network requests. It covers June–November 2026: a dashboard with monthly income, expenses and net balance plus a hand-drawn spending-by-category chart; a searchable, filterable transactions ledger; a monthly budget view with per-category progress bars; account balances with a total net-worth card; an add-transaction form; and a page per category. Everything is computed from one sample ledger of 55 transactions.

## Run it locally

Serve `app/` with any static server, for example `python3 -m http.server 8080 --directory app/`, then open http://localhost:8080. Hash routes: `#/` dashboard, `#/transactions` ledger, `#/budget` budget, `#/accounts` accounts, `#/add` add a transaction, `#/category/<id>` category detail.

## Where the numbers come from

A sample household ledger, June–November 2026, 55 transactions: monthly payroll of $4,850.00 plus one freelance payment of $620.00 in November, so November income totals $5,470.00. Every account balance is its opening balance plus/minus its transactions, and every budget comparison is computed from the flat monthly budgets. Screenshots were produced with headless Chrome renders of the running site.
