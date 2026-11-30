// The no-code pictures, used by shoot.mjs (groups "nocode" and "assistant"):
//   report-wizard   the Report Wizard's grouping step: Sales Details by category, then by year
//   report-wizard-result   the report it makes, with a Sum and % of total for each group
//   button-wizard   the Command Button Wizard's Report Operations (Save Report as PDF, Email Report),
//                   opened with Build with wizard… on a Main Menu button
//   rule-picker     the Orders form's Shipped Date: Required When [Status] = "Shipped", in the condition picker
//   assistant       the Assistant drawer on the Orders form's Mark as Shipped button, its proposed
//                   change shown as a diff with Apply and Cancel (a scripted stand-in for the AI)
import http from 'node:http';

const PANE = '.doc-body > .doc-pane:not([hidden])';
const pause = (p, ms) => p.waitForTimeout(ms);
const openDesign = async (p, form) => {
  const it = p.locator(`.nav-item[data-kind=form][data-name="${form}"]`).first();
  await it.scrollIntoViewIfNeeded(); await it.click(); await pause(p, 2500);
  await p.locator('button', { hasText: /^Design$/ }).first().click(); await pause(p, 2000);
  await p.locator('.nav-pane, .nav-list').first().evaluate((e) => { e.scrollTop = 0; }).catch(() => {});
};

export async function reportWizard(p, shot) {
  const dlg = p.locator('dialog[open]');
  const next = async () => { await dlg.locator('button', { hasText: /^Next$/ }).click(); await pause(p, 900); };
  await p.locator('.rail-btn', { hasText: /^New$/ }).click(); await pause(p, 600);
  await p.getByText('Report Wizard', { exact: true }).first().click(); await pause(p, 1200);
  await dlg.locator('select[aria-label="Table or query"]').selectOption('Sales Details'); await pause(p, 800);
  await dlg.locator('.rw-dual-col select').first().selectOption(['Category Name', 'Order Date', 'Product Name', 'Quantity', 'Sales']);
  await dlg.locator('button[aria-label="Add field"]').click(); await pause(p, 500);
  await next();
  for (const f of ['Category Name', 'Order Date']) {
    await dlg.locator('select[aria-label="Add grouping level"]').selectOption(f);
    await dlg.locator('button', { hasText: 'Add grouping level' }).click(); await pause(p, 500);
  }
  await dlg.locator('select[aria-label="Order Date grouping interval"]').selectOption('year'); await pause(p, 500);
  await shot('report-wizard');
  await next();
  await dlg.locator('select[aria-label="Sort level 1 field"]').selectOption('Product Name');
  await dlg.locator('input[aria-label="Quantity Sum"]').check();
  await dlg.locator('input[aria-label="Sales Sum"]').check();
  await dlg.locator('input[value="summary"]').check();
  await dlg.locator('input[aria-label="Calculate percent of total for sums"]').check(); await pause(p, 400);
  await next(); await next();
  await dlg.locator('input[aria-label="Report title"]').fill('Sales by Category and Year');
  await dlg.locator('button', { hasText: /^Finish$/ }).click(); await pause(p, 4000);
  await shot('report-wizard-result');
}

export async function buttonWizard(p, shot) {
  await p.locator('.doc-tab', { hasText: 'Main Menu' }).first().click(); await pause(p, 600);
  await p.locator('button', { hasText: /^Design$/ }).first().click(); await pause(p, 2000);
  await p.locator(`${PANE} .fd-ctl.fd-button`, { hasText: /^Products$/ }).first().click({ button: 'right' }); await pause(p, 600);
  await p.getByText('Build with wizard…').first().click(); await pause(p, 1200);
  const dlg = p.locator('dialog[open]');
  await dlg.getByRole('option', { name: 'Report Operations' }).click(); await pause(p, 400);
  await dlg.getByRole('option', { name: 'Email Report' }).click(); await pause(p, 600);
  await shot('button-wizard');
}

export async function rulePicker(p, shot) {
  await openDesign(p, 'Orders');
  await p.locator(`${PANE} .fd-section[data-section=detail] .fd-source`, { hasText: /^Shipped Date$/ }).first().click(); await pause(p, 800);
  const bt = p.locator(`${PANE} button[aria-label="Build Required When condition"]`);
  await bt.scrollIntoViewIfNeeded(); await pause(p, 400);
  await bt.click(); await pause(p, 1000);
  const row = p.locator('dialog[open] .cp-row').first();
  await row.locator('select.cp-field').selectOption({ label: 'Status' }); await pause(p, 300);
  await row.locator('.cp-val').fill('Shipped'); await pause(p, 300);
  await p.locator('dialog[open] h2').click(); await pause(p, 400);   // the value box loses its caret
  await shot('rule-picker');
}

// the Orders form's module as the stand-in AI proposes it: Mark as Shipped asks first, then emails the customer
const NEW_CODE = `Option Compare Database
Option Explicit

Private Sub cmdInvoice_Click()
    ' the Invoice report, for this order only (DoCmd.OpenReport's WhereCondition)
    If IsNull(Me.[Order ID]) Then
        MsgBox "Save the order first.", vbInformation, "Invoice"
        Exit Sub
    End If
    If Me.Dirty Then Me.Dirty = False
    DoCmd.OpenReport "Invoice", acViewPreview, , "[Order ID] = " & Me.[Order ID]
End Sub

Private Sub cmdShip_Click()
    If Me.Status = "New" Then
        If MsgBox("Ship and email the customer?", vbYesNo, "Orders") = vbNo Then Exit Sub
        Me.[Shipped Date] = Date
        Me.Status = "Shipped"
        Me.Dirty = False
        Dim email As Variant
        email = DLookup("[Email]", "Customers", "[Customer ID] = " & Me.[Customer ID])
        If Not IsNull(email) Then
            DoCmd.SendObject acSendNoObject, , , email, , , _
                "Your order is on its way", "It left us today. Thank you.", False
        End If
        MsgBox "Order " & Me.[Order ID] & " is marked as shipped today.", vbInformation, "Orders"
    Else
        MsgBox "This order is already " & LCase(Me.Status) & ".", vbInformation, "Orders"
    End If
End Sub

Private Sub Form_Current()
    Me.cmdShip.Enabled = (Nz(Me.Status, "New") = "New")
End Sub
`;

export async function assistantDiff(p, shot, port = Number(process.env.AI_MOCK_PORT || 3220)) {
  const script = [];
  const use = (name, input) => ({ type: 'tool_use', id: `tu_${Math.random().toString(36).slice(2, 10)}`, name, input });
  const mock = http.createServer((req, res) => { req.resume(); req.on('end', () => {
    const content = script.shift() || [{ type: 'text', text: 'Done.' }];
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ content, stop_reason: content.some((b) => b.type === 'tool_use') ? 'tool_use' : 'end_turn', usage: { input_tokens: 200, output_tokens: 100 } }));
  }); });
  await new Promise((r) => mock.listen(port, r));
  try {
    await openDesign(p, 'Orders');
    await p.locator(`${PANE} .fd-ctl.fd-button`, { hasText: /Mark as Shipped/ }).first().click(); await pause(p, 800);
    await p.locator('.rail-btn[data-rail="assistant"]').click(); await pause(p, 1200);
    const box = p.locator('.as-box'); await box.waitFor();
    script.push([{ type: 'text', text: 'I’ll change the button’s Click procedure in the form’s module.' },
      use('propose_changes', { summary: 'Mark as Shipped asks first, then emails the customer.', changes: [{ kind: 'module', name: 'Form_Orders', moduleKind: 'form', form: 'Orders', language: 'vba', code: NEW_CODE }] })]);
    const typed = await box.inputValue();   // the starter sentence: With the button "cmdShip" on form "Orders", I want
    await box.fill(`${typed}it to ask first, then email the customer.`);
    await box.press('Enter');
    await p.locator('.as-diff-item').first().waitFor({ timeout: 30000 }); await pause(p, 1200);
    await shot('assistant');
    await p.locator('.as-card button, button', { hasText: /^Cancel$/ }).last().click().catch(() => {});
    await p.locator('.rail-btn[data-rail="assistant"]').click().catch(() => {});
  } finally { mock.close(); }
}
