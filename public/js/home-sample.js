// A page-local example. The full demo opens separately with its own database.
(() => {
  const sample = document.getElementById('sample');
  const choices = sample.querySelector('.choices');
  const panels = sample.querySelectorAll('[data-panel]');
  const routes = choices.querySelectorAll('[data-route]');
  const order = sample.querySelector('[data-panel="order"]');
  const designButton = order.querySelector('[data-view="design"]');
  const invoiceButton = order.querySelector('[data-view="invoice"]');
  const form = document.getElementById('stock-form');
  const quantity = form.elements.quantity;
  const stockValue = document.getElementById('stock-value');
  const stockRecord = document.getElementById('stock-record');
  const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
  const task = document.getElementById('instruction');
  const instructions = {
    order: 'Open Design View and inspect the code behind Print Invoice.',
    invoice: 'Return to the order and open Design View to see how the button selects this invoice.',
    design: 'Select Print Invoice to read its On Click procedure.',
    code: 'The button opens the Invoice report for the order currently on the form.',
    stock: 'Change the tea quantity, then open Stock List to find the saved record.',
  };

  function showView(view, focusHeading = true) {
    // The invoice shows the same customer, order lines and total as the order.
    const invoice = view === 'invoice';
    const activePanel = invoice ? 'order' : view;
    const route = ['stock', 'list'].includes(view) ? 'excel' : 'access';
    for (const button of routes) {
      button.setAttribute('aria-pressed', String(button.dataset.route === route));
    }
    if (activePanel === 'order') {
      order.querySelector('h3').textContent = invoice ? 'Invoice · Print Preview' : 'Orders';
      designButton.textContent = invoice ? 'Back to order' : 'Design View';
      designButton.dataset.view = invoice ? 'order' : 'design';
      designButton.hidden = false;
      invoiceButton.hidden = invoice;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== activePanel;
      if (!panel.hidden && focusHeading) panel.querySelector('h3').focus({ preventScroll: true });
    }
    task.textContent = view === 'list'
      ? 'Highland Breakfast Tea has ' + stockRecord.textContent + ' units in stock. This query reads the record you edited in the workbook.'
      : instructions[view];
  }

  for (const button of routes) {
    button.addEventListener('click', () => showView(button.dataset.route === 'excel' ? 'stock' : 'order', false));
  }
  sample.addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (button) showView(button.dataset.view);
  });
  quantity.addEventListener('input', () => {
    stockValue.textContent = quantity.validity.valid ? currency.format(quantity.valueAsNumber * 18) : '—';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    stockRecord.textContent = String(quantity.valueAsNumber);
    showView('list');
  });

  showView('order', false);
  choices.hidden = false;
  sample.querySelector('.task').hidden = false;
})();
