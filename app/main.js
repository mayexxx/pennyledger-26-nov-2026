// PennyLedger router — hash routes, no build step, no network.
(function () {
  var VIEWS = window.PENNY_VIEWS;
  var DEFAULT_MONTH = '2026-11';
  var dashMonth = DEFAULT_MONTH;
  var VALID_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

  function validMonth(m) {
    return VALID_MONTHS.indexOf(m) !== -1 ? m : DEFAULT_MONTH;
  }

  function setActiveNav(route) {
    var links = document.querySelectorAll('.site-nav a');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      var base = href.replace(/^#\//, '').split('/')[0];
      var active = (route === '' && base === '') || (route !== '' && base === route);
      if (active) {
        links[i].classList.add('active');
        links[i].setAttribute('aria-current', 'page');
      } else {
        links[i].classList.remove('active');
        links[i].removeAttribute('aria-current');
      }
    }
  }

  function currentFilters() {
    var q = document.getElementById('tx-search');
    var c = document.getElementById('tx-category');
    var a = document.getElementById('tx-account');
    var m = document.getElementById('tx-month');
    return {
      q: q ? q.value : '',
      category: c ? c.value : '',
      account: a ? a.value : '',
      month: m ? m.value : ''
    };
  }

  function wireTransactions() {
    var ids = ['tx-search', 'tx-category', 'tx-account', 'tx-month'];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var f = currentFilters();
        var main = document.getElementById('app');
        main.innerHTML = VIEWS.transactions(f.month || '', f);
        wireTransactions();
        var focus = document.getElementById(id);
        if (focus) {
          focus.focus();
          if (focus.setSelectionRange && focus.type !== 'select-one') {
            var len = focus.value.length;
            focus.setSelectionRange(len, len);
          }
        }
        window.__shotReady = true;
      });
      el.addEventListener('change', function () {
        var f = currentFilters();
        var main = document.getElementById('app');
        main.innerHTML = VIEWS.transactions(f.month || '', f);
        wireTransactions();
        window.__shotReady = true;
      });
    });
  }

  function wireMonthSelects() {
    var selects = document.querySelectorAll('[data-month-select]');
    for (var i = 0; i < selects.length; i++) {
      selects[i].addEventListener('change', function (ev) {
        var base = ev.target.getAttribute('data-base') || '#/';
        var month = ev.target.value;
        if (base === '#/') {
          dashMonth = month;
          render();
        } else {
          window.location.hash = base + month;
        }
      });
    }
  }

  function wireAddForm() {
    var form = document.getElementById('add-form');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = document.getElementById('add-error');
      var data = {
        date: form.date.value,
        description: form.description.value.trim(),
        category: form.category.value,
        account: form.account.value,
        type: form.type.value,
        amount: parseFloat(form.amount.value)
      };
      if (!data.date || !data.description || isNaN(data.amount) || data.amount <= 0) {
        err.textContent = 'Please fill in a valid date, description and an amount greater than $0.00.';
        err.hidden = false;
        return;
      }
      var added = [];
      try {
        added = JSON.parse(window.localStorage.getItem('pennyledger-added-v1') || '[]');
      } catch (e) { added = []; }
      data.id = 'tx-added-' + Date.now();
      added.push(data);
      try {
        window.localStorage.setItem('pennyledger-added-v1', JSON.stringify(added));
      } catch (e) { /* private mode: keep it in memory only */ }
      window.location.hash = '#/transactions';
    });
  }

  function render() {
    var main = document.getElementById('app');
    var hash = (window.location.hash || '#/').replace(/^#\//, '');
    var parts = hash.split('/').filter(function (p) { return p !== ''; });
    var route = parts[0] || '';
    var html;
    if (route === '') {
      html = VIEWS.dashboard(dashMonth);
      setActiveNav('');
    } else if (route === 'transactions') {
      html = VIEWS.transactions(parts[1] ? validMonth(parts[1]) : '', { q: '', category: '', account: '' });
      setActiveNav('transactions');
    } else if (route === 'budget') {
      html = VIEWS.budget(parts[1] ? validMonth(parts[1]) : DEFAULT_MONTH);
      setActiveNav('budget');
    } else if (route === 'accounts') {
      html = VIEWS.accounts();
      setActiveNav('accounts');
    } else if (route === 'add') {
      html = VIEWS.addForm();
      setActiveNav('add');
    } else if (route === 'category' && parts[1]) {
      html = VIEWS.categoryDetail(parts[1]);
      setActiveNav('');
    } else {
      html = VIEWS.notFound();
      setActiveNav('');
    }
    main.innerHTML = html;
    wireMonthSelects();
    if (route === 'transactions') wireTransactions();
    if (route === 'add') wireAddForm();
    window.__shotReady = true;
  }

  window.addEventListener('hashchange', render);
  render();
})();
