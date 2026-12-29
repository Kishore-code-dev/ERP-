import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_SOLAR_PLANTS, diagnoseSolarPlantHealth } from '../iotMonitoring/solarPlantTelemetryLogic';
import { computeExecutiveIntelligence, evaluateProjectRisks } from './centralIntelligenceEngine';

test('central intelligence engine computes project risks, material shortages, and contractor scores without errors', () => {
  const dummySurveys: any[] = [
    {
      id: 'srv-1',
      refNo: 'SRV-001',
      udiseCode: 'SCH-CHN-001',
      schoolName: 'GHSS Saidapet',
      district: 'Chennai',
      zone: 'Chennai & North Zone',
      status: 'Approved',
      priority: 'High',
      gpsCheck: { mismatchFlag: false, distanceMeters: 12 },
      bomLines: [{ itemCode: 'EQ-PNL-545', description: '545Wp Panel', category: 'Panels', qty: 92, uom: 'NOS', estimatedUnitCostInr: 14500 }],
    },
  ];

  const diagnoses = INITIAL_SOLAR_PLANTS.map((plant) => ({
    plant,
    diagnosis: diagnoseSolarPlantHealth(plant),
  }));

  const risks = evaluateProjectRisks(dummySurveys, INITIAL_SOLAR_PLANTS, diagnoses);
  assert.equal(risks.length, 1);
  assert.equal(risks[0].district, 'Chennai');

  const exec = computeExecutiveIntelligence(dummySurveys, INITIAL_SOLAR_PLANTS, diagnoses);
  assert.equal(exec.totalScopeSchools, 1);
  assert.ok(exec.enterpriseHealthScore >= 40 && exec.enterpriseHealthScore <= 100);
  assert.equal(exec.contractorScores.length, 3);
  assert.equal(exec.executiveRecommendations.length, 3);
});
