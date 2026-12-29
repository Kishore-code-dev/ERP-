import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_APPROVAL_WORKFLOWS,
  SEED_BOM_RECORDS,
  SEED_BOQ_RECORDS,
  SEED_DOCUMENT_TEMPLATES,
  SEED_FINANCIAL_YEARS,
  SEED_UOMS,
  canModifyFinancialPeriod,
  computeBomSummary,
  computeBoqTotals,
  convertUomValue,
  renderDocumentTemplatePreview,
  renderNotificationPreview,
  validateBulkMasterCsv,
  validateWorkflowNoSelfApproval,
} from './masterConfigLogic';

test('UOM conversion succeeds within compatible category and blocks incompatible conversions', () => {
  const kwToW = convertUomValue(25, 'KW', 'W', SEED_UOMS);
  assert.equal(kwToW.ok, true);
  assert.equal(kwToW.result, 25000);

  const kmToM = convertUomValue(1.5, 'KM', 'MTR', SEED_UOMS);
  assert.equal(kmToM.ok, true);
  assert.equal(kmToM.result, 1500);

  const badCat = convertUomValue(10, 'KW', 'KG', SEED_UOMS);
  assert.equal(badCat.ok, false);
  assert.match(badCat.error || '', /Incompatible unit conversion blocked/);

  const badElecDim = convertUomValue(230, 'V', 'A', SEED_UOMS);
  assert.equal(badElecDim.ok, false);
  assert.match(badElecDim.error || '', /Incompatible dimension blocked/);
});

test('BOQ totals calculate subtotal, tax, additional charges, and estimated-vs-actual variance', () => {
  const boq = SEED_BOQ_RECORDS[0];
  const totals = computeBoqTotals(boq);
  assert.ok(totals.estimatedSubtotal > 0);
  assert.ok(totals.actualSubtotal >= totals.estimatedSubtotal);
  assert.equal(totals.estimatedGrandTotal, totals.estimatedSubtotal + totals.taxAmount + boq.additionalChargesInr);
  assert.ok(totals.varianceAmount > 0);
});

test('BOM summary counts lines, planned vs actual units, and variance lines', () => {
  const summary = computeBomSummary(SEED_BOM_RECORDS[0]);
  assert.equal(summary.totalLines, 6);
  assert.ok(summary.actualUnits > summary.plannedUnits);
  assert.ok(summary.varianceLines >= 1);
});

test('Closed Indian financial period cannot be modified without controlled workflow approval', () => {
  const closedFy = SEED_FINANCIAL_YEARS.find((f) => f.status === 'Closed')!;
  const blocked = canModifyFinancialPeriod(closedFy, closedFy.periods[0].id, false);
  assert.equal(blocked.allowed, false);
  assert.match(blocked.reason || '', /protected/);

  const override = canModifyFinancialPeriod(closedFy, closedFy.periods[0].id, true);
  assert.equal(override.allowed, true);
});

test('Approval workflow rejects self-approval and Super Admin business approval stages', () => {
  const payWf = SEED_APPROVAL_WORKFLOWS[0];
  assert.equal(validateWorkflowNoSelfApproval(payWf).valid, true);

  const badSelf = {
    ...payWf,
    stages: payWf.stages.map((s, idx) => (idx === 0 ? { ...s, allowSelfApproval: true } : s)),
  };
  assert.equal(validateWorkflowNoSelfApproval(badSelf).valid, false);

  const badSa = {
    ...payWf,
    stages: payWf.stages.map((s, idx) => (idx === 1 ? { ...s, roleCode: 'SUPER_ADMIN' } : s)),
  };
  assert.equal(validateWorkflowNoSelfApproval(badSa).valid, false);
});

test('Notification and document template previews interpolate dynamic placeholders', () => {
  const msg = renderNotificationPreview('Alert for {{school_name}} ({{code}})', {
    school_name: 'GHSS Saidapet',
    code: 'SCH-01',
  });
  assert.equal(msg, 'Alert for GHSS Saidapet (SCH-01)');

  const doc = renderDocumentTemplatePreview(SEED_DOCUMENT_TEMPLATES[0], 'ENIL Test Org');
  assert.ok(doc.includes('Govt. Higher Secondary School, Saidapet'));
  assert.ok(doc.includes('FY2026-27'));
});

test('Bulk CSV validator detects duplicates, missing fields, and invalid categories', () => {
  const csv = [
    'code,name,category,spec',
    'EQ-NEW-01,Test Panel,Solar Panels,550Wp',
    'EQ-PNL-545,Existing Panel,Solar Panels,545Wp',
    ',Missing Code,Solar Panels,550Wp',
    'EQ-BAD-CAT,Bad Cat Item,Unknown Cat,NA',
  ].join('\n');
  const rows = validateBulkMasterCsv(csv, ['EQ-PNL-545'], ['Solar Panels', 'Inverters']);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].status, 'Valid');
  assert.equal(rows[1].status, 'Duplicate');
  assert.equal(rows[2].status, 'Invalid');
  assert.equal(rows[3].status, 'Invalid');
});
