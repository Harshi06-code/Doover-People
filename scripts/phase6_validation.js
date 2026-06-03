const base = 'http://localhost:3004';

(async () => {
  const tests = [
    { desc: 'Dashboard metrics', url: '/api/dashboard' },
    { desc: 'Inventory list', url: '/api/inventory' },
    { desc: 'Expenses list', url: '/api/expenses' },
  ];

  for (const t of tests) {
    const res = await fetch(base + t.url);
    console.log('---', t.desc, '---');
    console.log(await res.text());
  }

  const createRes = await fetch(base + '/api/inventory', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Makeup Kit', sku: 'MK-001', unit: 'pcs', unitCost: 450, quantityOnHand: 10, reorderLevel: 3 }),
  });
  const createdItem = await createRes.json();
  console.log('--- Create inventory item ---');
  console.log(createdItem);

  const purchaseRes = await fetch(base + '/api/inventory/purchase', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ itemId: createdItem.id, quantity: 5, note: 'Reorder stock' }),
  });
  console.log('--- Purchase inventory item ---');
  console.log(await purchaseRes.text());

  const consumeRes = await fetch(base + '/api/inventory/consume', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ itemId: createdItem.id, quantity: 2, notes: 'Used on booking' }),
  });
  console.log('--- Consume inventory item ---');
  console.log(await consumeRes.text());

  const travelRes = await fetch(base + '/api/expenses/travel', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ amount: 1500, fromLocation: 'Studio', toLocation: 'Client', description: 'Travel sample', travelDate: new Date().toISOString() }),
  });
  console.log('--- Travel expense POST ---');
  console.log(await travelRes.text());

  const reportTests = [
    { desc: 'Profit/loss report', url: '/api/reports/profit-loss' },
    { desc: 'Revenue report', url: '/api/reports/revenue' },
    { desc: 'Expense report', url: '/api/reports/expenses' },
    { desc: 'Export report GET', url: '/api/reports/export?type=profit-loss' },
  ];

  for (const t of reportTests) {
    const res = await fetch(base + t.url);
    const content = t.url.includes('/export') ? `${res.status} ${res.headers.get('content-type')}` : await res.text();
    console.log('---', t.desc, '---');
    console.log(content);
  }
})();
