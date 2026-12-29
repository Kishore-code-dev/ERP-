import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SITE_STATUSES,
  INITIAL_EXEC_MIS_STATE,
  SCURVE_SERIES,
  ZONE_ROLLUPS,
  canAcknowledgeAlert,
  canViewFinancials,
  computeStateTotals,
  filterVisibleAlerts,
  isSCurveMonotonic,
} from './logic';

describe('Executive MIS governance & rollup logic', () => {
  it('reconciles state totals strictly from all 4 zone rollups', () => {
    const totals = computeStateTotals(ZONE_ROLLUPS);
    assert.equal(totals.zonesCount, 4);
    assert.equal(totals.districts, 26);
    assert.equal(totals.schools, 9500);
    assert.equal(totals.offline, totals.commFailures + totals.equipFailures);
  });

  it('defines all 10 required GIS lifecycle site statuses', () => {
    assert.equal(ALL_SITE_STATUSES.length, 10);
    assert.ok(ALL_SITE_STATUSES.includes('Survey Pending'));
    assert.ok(ALL_SITE_STATUSES.includes('Maintenance Required'));
  });

  it('restricts financial visibility to authorised roles only', () => {
    assert.equal(canViewFinancials('CEO / Director'), true);
    assert.equal(canViewFinancials('Finance Manager'), true);
    assert.equal(canViewFinancials('Government Authority'), true);
    assert.equal(canViewFinancials('Super Administrator'), false);
    assert.equal(canViewFinancials('IoT Monitoring Engineer'), false);
    assert.equal(canViewFinancials('School Administrator'), false);
  });

  it('hides financial alerts from non-finance roles and scopes Regional Manager zone', () => {
    const iotAlerts = filterVisibleAlerts(INITIAL_EXEC_MIS_STATE.alerts, 'IoT Monitoring Engineer');
    assert.equal(iotAlerts.some((a) => a.requiresFinancialAccess), false);

    const ceoAlerts = filterVisibleAlerts(INITIAL_EXEC_MIS_STATE.alerts, 'CEO / Director');
    assert.equal(ceoAlerts.some((a) => a.requiresFinancialAccess), true);

    const rmAlerts = filterVisibleAlerts(INITIAL_EXEC_MIS_STATE.alerts, 'Regional Manager');
    assert.ok(rmAlerts.every((a) => a.zoneId === 'ALL' || a.zoneId === 'z-chennai'));
  });

  it('keeps S-Curve planned and actual progress monotonically non-decreasing', () => {
    assert.equal(isSCurveMonotonic(SCURVE_SERIES), true);
  });

  it('blocks School Administrator from acknowledging executive alerts', () => {
    assert.equal(canAcknowledgeAlert('School Administrator'), false);
    assert.equal(canAcknowledgeAlert('CEO / Director'), true);
  });
});
