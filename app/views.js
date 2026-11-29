// PennyLedger views — every figure is computed from PENNY_DATA.
window.PENNY_VIEWS = (function () {
  var DATA = window.PENNY_DATA;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function money(n) {
    var sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function monthName(month) {
    var parts = month.split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return names[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
  }

  function categoryById(id) {
    for (var i = 0; i < DATA.categories.length; i++) {
      if (DATA.categories[i].id === id) return DATA.categories[i];
    }
    return null;
  }

  function accountById(id) {
    for (var i = 0; i < DATA.accounts.length; i++) {
      if (DATA.accounts[i].id === id) return DATA.accounts[i];
    }
    return null;
  }

  function allTransactions() {
    var extra = [];
    try {
      extra = JSON.parse(window.localStorage.getItem('pennyledger-added-v1') || '[]');
    } catch (e) { extra = []; }
    return DATA.transactions.concat(extra);
  }

  function monthTx(month) {
    return allTransactions().filter(function (t) {
      return t.date.indexOf(month) === 0;
    });
  }

  function monthStats(month) {
    var income = 0, expenses = 0;
    monthTx(month).forEach(function (t) {
      if (t.type === 'income') income += t.amount;
      else expenses += t.amount;
    });
    return { income: income, expenses: expenses, net: income - expenses };
  }

  function accountBalance(account) {
    var bal = account.opening;
    allTransactions().forEach(function (t) {
      if (t.account !== account.id) return;
      bal += (t.type === 'income' ? t.amount : -t.amount);
    });
    return bal;
  }

  function categorySpend(month, catId) {
    var sum = 0;
    monthTx(month).forEach(function (t) {
      if (t.category === catId && t.type === 'expense') sum += t.amount;
    });
    return sum;
  }

  function txRow(t) {
    var cat = categoryById(t.category);
    var acct = accountById(t.account);
    var cls = t.type === 'income' ? 'amt-income' : 'amt-expense';
    var sign = t.type === 'income' ? '+' : '-';
    return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.description) +
      '</td><td><a href="#/category/' + esc(t.category) + '">' + esc(cat ? cat.name : t.category) +
      '</a></td><td>' + esc(acct ? acct.name : t.account) + '</td><td class="' + cls + '">' +
      sign + money(t.amount).replace('-', '') + '</td></tr>';
  }

  function txTable(list) {
    if (list.length === 0) return '<p>No transactions found.</p>';
    var rows = list.map(txRow).join('');
    return '<table class="tx-table"><thead><tr><th>Date</th><th>Description</th>' +
      '<th>Category</th><th>Account</th><th>Amount</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function monthOptions(selected) {
    var months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
    return months.map(function (m) {
      return '<option value="' + m + '"' + (m === selected ? ' selected' : '') + '>' +
        monthName(m) + '</option>';
    }).join('');
  }

  function statCard(label, value, cls) {
    return '<div class="card stat-card"><div class="stat-label">' + esc(label) +
      '</div><div class="stat-value ' + (cls || '') + '">' + value + '</div></div>';
  }

  // ---- Dashboard ----
  function dashboard(month) {
    var stats = monthStats(month);
    var expenses = DATA.categories.filter(function (c) { return c.kind === 'expense'; });
    var maxSpend = 0;
    var spends = expenses.map(function (c) {
      var s = categorySpend(month, c.id);
      if (s > maxSpend) maxSpend = s;
      return { cat: c, spend: s };
    });
    spends.sort(function (a, b) { return b.spend - a.spend; });
    var bars = spends.map(function (item) {
      var pct = maxSpend > 0 ? Math.round(item.spend / maxSpend * 100) : 0;
      return '<div class="bar-row"><span class="bar-label">' + esc(item.cat.name) +
        '</span><div class="bar-track"><div class="bar-fill" style="width:' + pct +
        '%"></div></div><span class="bar-value">' + money(item.spend) + '</span></div>';
    }).join('');
    var recent = allTransactions().slice().sort(function (a, b) {
      return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0);
    }).slice(0, 8);
    return '<section class="page"><div class="hero"><h1>Good to see you back.</h1>' +
      '<p>Your household money for ' + monthName(month) + ' — income, spending, budgets and accounts, all in one place.</p></div>' +
      '<div class="month-picker"><label for="dash-month">Month</label>' +
      '<select id="dash-month" data-month-select>' + monthOptions(month) + '</select></div>' +
      '<div class="card-grid">' +
      statCard('Monthly Income', money(stats.income), 'amt-income') +
      statCard('Monthly Expenses', money(stats.expenses), 'amt-expense') +
      statCard('Net Balance', money(stats.net), stats.net >= 0 ? 'amt-income' : 'amt-expense') +
      '</div>' +
      '<div class="section"><h2>Spending by Category</h2><div class="bar-chart">' + bars + '</div></div>' +
      '<div class="section"><h2>Recent Transactions</h2>' + txTable(recent) +
      '<p class="actions"><a class="btn" href="#/transactions">View All Transactions</a> ' +
      '<a class="btn btn-primary" href="#/add">Add Transaction</a></p></div></section>';
  }

  // ---- Transactions ----
  function transactions(month, filters) {
    var list = allTransactions().slice().sort(function (a, b) {
      return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0);
    });
    if (month) list = list.filter(function (t) { return t.date.indexOf(month) === 0; });
    if (filters.category) list = list.filter(function (t) { return t.category === filters.category; });
    if (filters.account) list = list.filter(function (t) { return t.account === filters.account; });
    if (filters.q) {
      var q = filters.q.toLowerCase();
      list = list.filter(function (t) { return t.description.toLowerCase().indexOf(q) !== -1; });
    }
    var income = 0, expenses = 0;
    list.forEach(function (t) {
      if (t.type === 'income') income += t.amount; else expenses += t.amount;
    });
    var catOptions = '<option value="">All categories</option>' + DATA.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (filters.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    var acctOptions = '<option value="">All accounts</option>' + DATA.accounts.map(function (a) {
      return '<option value="' + a.id + '"' + (filters.account === a.id ? ' selected' : '') + '>' + esc(a.name) + '</option>';
    }).join('');
    var monthFilter = '<option value="">All months</option>' +
      ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'].map(function (m) {
        return '<option value="' + m + '"' + (month === m ? ' selected' : '') + '>' + monthName(m) + '</option>';
      }).join('');
    return '<section class="page"><div class="breadcrumb"><a href="#/">Dashboard</a> / Transactions</div>' +
      '<h1>Transactions Ledger</h1>' +
      '<div class="filter-controls">' +
      '<input class="search-input" id="tx-search" type="search" placeholder="Search descriptions…" value="' + esc(filters.q || '') + '">' +
      '<select id="tx-category" aria-label="Filter by category">' + catOptions + '</select>' +
      '<select id="tx-account" aria-label="Filter by account">' + acctOptions + '</select>' +
      '<select id="tx-month" aria-label="Filter by month">' + monthFilter + '</select></div>' +
      '<div class="card-grid">' +
      statCard('Filtered Income', money(income), 'amt-income') +
      statCard('Filtered Expenses', money(expenses), 'amt-expense') +
      statCard('Filtered Net', money(income - expenses), (income - expenses) >= 0 ? 'amt-income' : 'amt-expense') +
      '</div>' +
      '<p class="count-line">' + list.length + ' transaction(s) match the current filters.</p>' +
      txTable(list) + '</section>';
  }

  // ---- Budget ----
  function budget(month) {
    var totalBudget = 0, totalSpent = 0;
    var rows = DATA.categories.filter(function (c) { return c.kind === 'expense'; }).map(function (c) {
      var b = DATA.budgets[c.id] || 0;
      var spent = categorySpend(month, c.id);
      var remaining = b - spent;
      var pct = b > 0 ? Math.round(spent / b * 100) : 0;
      var over = spent > b;
      totalBudget += b;
      totalSpent += spent;
      return '<tr class="' + (over ? 'over' : 'under') + '"><td>' + esc(c.name) + '</td>' +
        '<td>' + money(b) + '</td><td>' + money(spent) + '</td>' +
        '<td class="' + (remaining < 0 ? 'amt-expense' : 'amt-income') + '">' + money(remaining) + '</td>' +
        '<td><div class="progress"><div class="progress-fill' + (over ? ' over' : '') +
        '" style="width:' + Math.min(pct, 100) + '%" role="progressbar" aria-label="' +
        esc(c.name) + ' budget usage ' + pct + '%" aria-valuenow="' + pct +
        '" aria-valuemin="0" aria-valuemax="100"></div></div>' + pct + '%</td></tr>';
    }).join('');
    var totalPct = totalBudget > 0 ? Math.round(totalSpent / totalBudget * 100) : 0;
    return '<section class="page"><div class="breadcrumb"><a href="#/">Dashboard</a> / Budget</div>' +
      '<h1>Budget — ' + monthName(month) + '</h1>' +
      '<div class="month-picker"><label for="budget-month">Month</label>' +
      '<select id="budget-month" data-month-select data-base="#/budget/">' + monthOptions(month) + '</select></div>' +
      '<table class="tx-table budget-table"><thead><tr><th>Category</th><th>Budget</th>' +
      '<th>Spent</th><th>Remaining</th><th>Usage</th></tr></thead><tbody>' + rows +
      '</tbody><tfoot><tr><td>Total</td><td>' + money(totalBudget) + '</td><td>' + money(totalSpent) +
      '</td><td>' + money(totalBudget - totalSpent) + '</td><td>Total budget usage ' + totalPct + '%</td></tr></tfoot></table>' +
      '<p>Rows marked over spent more than their monthly budget; rows marked under stayed inside it.</p></section>';
  }

  // ---- Accounts ----
  function accounts() {
    var total = 0;
    var cards = DATA.accounts.map(function (a) {
      var bal = accountBalance(a);
      total += bal;
      return '<div class="card"><div class="stat-label">' + esc(a.name) + '</div>' +
        '<div class="stat-value ' + (bal < 0 ? 'amt-expense' : '') + '">' + money(bal) + '</div>' +
        '<p>Opening balance ' + money(a.opening) + ' plus all transactions on this account.</p></div>';
    }).join('');
    return '<section class="page"><div class="breadcrumb"><a href="#/">Dashboard</a> / Accounts</div>' +
      '<h1>Accounts</h1><div class="card-grid">' + cards +
      statCard('Total Net Worth', money(total), total >= 0 ? 'amt-income' : 'amt-expense') +
      '</div><p>Each balance is its opening balance plus income and minus expenses on that account.</p></section>';
  }

  // ---- Add transaction ----
  function addForm() {
    var catOptions = DATA.categories.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
    }).join('');
    var acctOptions = DATA.accounts.map(function (a) {
      return '<option value="' + a.id + '">' + esc(a.name) + '</option>';
    }).join('');
    return '<section class="page"><div class="breadcrumb"><a href="#/">Dashboard</a> / Add Transaction</div>' +
      '<h1>Add Transaction</h1>' +
      '<form id="add-form" class="add-form">' +
      '<label>Date <input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>Description <input type="text" name="description" placeholder="e.g. Weekly grocery run" required></label>' +
      '<label>Category <select name="category">' + catOptions + '</select></label>' +
      '<label>Account <select name="account">' + acctOptions + '</select></label>' +
      '<label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<p class="form-error" id="add-error" hidden></p>' +
      '<button class="btn btn-primary" type="submit">Save Transaction</button></form></section>';
  }

  // ---- Category detail ----
  function categoryDetail(catId) {
    var cat = categoryById(catId);
    if (!cat) return notFound();
    var list = allTransactions().filter(function (t) { return t.category === catId; })
      .sort(function (a, b) { return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0); });
    var budgetCard = '';
    if (cat.kind === 'expense' && DATA.budgets[catId] !== undefined) {
      budgetCard = '<div class="card"><div class="stat-label">Monthly Budget Limit</div>' +
        '<div class="stat-value">' + money(DATA.budgets[catId]) + '</div>' +
        '<p>Flat monthly budget for ' + esc(cat.name) + '.</p></div>';
    }
    return '<section class="page"><div class="breadcrumb"><a href="#/">Dashboard</a> / ' + esc(cat.name) + '</div>' +
      '<h1>' + esc(cat.name) + '</h1><div class="card-grid">' + budgetCard +
      statCard('Transactions', String(list.length), '') + '</div>' +
      txTable(list) + '</section>';
  }

  function notFound() {
    return '<section class="page"><h1>Page not found</h1>' +
      '<p>The requested PennyLedger view could not be found.</p>' +
      '<p><a class="btn btn-primary" href="#/">Back to Dashboard</a></p></section>';
  }

  return {
    dashboard: dashboard, transactions: transactions, budget: budget,
    accounts: accounts, addForm: addForm, categoryDetail: categoryDetail,
    notFound: notFound, monthStats: monthStats, accountBalance: accountBalance,
    categorySpend: categorySpend, allTransactions: allTransactions, esc: esc
  };
})();
