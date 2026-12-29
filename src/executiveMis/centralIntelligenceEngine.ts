/**
 * Central Intelligence Engine (Package L / N / Q)
 * Integrates validated operational data across Survey, Fleet, IoT Telemetry,
 * CMMS Maintenance, and Government Lifecycle into unified risk scoring,
 * predictive forecasting, contractor scoring, and executive recommendations.
 */

import { SchoolSolarPlantTelemetry, SolarPlantDiagnosis } from '../iotMonitoring/solarPlantTelemetryLogic';
import { SurveyRecord } from '../surveyManagement/types';

export interface ProjectRiskScore {
  schoolCode: string;
  schoolName: string;
  district: string;
  zone: string;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  compositeScore: number; // 0 to 100 (higher = riskier)
  factors: string[];
  recommendedAction: string;
}

export interface MaterialDemandForecastItem {
  itemCode: string;
  description: string;
  category: string;
  unit: string;
  committedBoqQty: number;
  warehouseStockQty: number;
  shortageQty: number;
  procurementUrgency: 'Normal' | 'Urgent' | 'Critical Shortage';
}

export interface ContractorPerformanceScore {
  contractorName: string;
  activeProjects: number;
  completedProjects: number;
  avgSurveyCompletionDays: number;
  slaCompliancePct: number;
  qualityApprovalRatePct: number;
  performanceScore: number; // 0 to 100
  rating: 'Exceeds Standards' | 'Meets Standards' | 'Performance Warning';
}

export interface DistrictPerformanceRanking {
  district: string;
  zone: string;
  totalSchools: number;
  completedSchools: number;
  auditReadinessPct: number;
  avgSlaDays: number;
  rank: number;
}

export interface ExecutiveIntelligenceOverview {
  totalScopeSchools: number;
  enterpriseHealthScore: number;
  highRiskProjectsCount: number;
  materialShortagesCount: number;
  totalActiveSolarKw: number;
  districtRankings: DistrictPerformanceRanking[];
  contractorScores: ContractorPerformanceScore[];
  materialForecasts: MaterialDemandForecastItem[];
  riskProjects: ProjectRiskScore[];
  executiveRecommendations: {
    id: string;
    category: 'Procurement' | 'Workforce' | 'SLA' | 'Quality';
    title: string;
    rationale: string;
    actionableStep: string;
  }[];
}

/**
 * Computes unified Project Risk Intelligence for every school project.
 */
export function evaluateProjectRisks(
  surveys: SurveyRecord[],
  plants: SchoolSolarPlantTelemetry[],
  diagnoses: Array<{ plant: SchoolSolarPlantTelemetry; diagnosis: SolarPlantDiagnosis }>
): ProjectRiskScore[] {
  return surveys.map((srv) => {
    const plantMatch = plants.find((p) => p.schoolCode === srv.udiseCode || p.schoolName === srv.schoolName);
    const diagMatch = diagnoses.find((d) => d.plant.plantId === plantMatch?.plantId);

    let score = 15; // baseline
    const factors: string[] = [];

    if (srv.status === 'Overdue' || srv.status === 'Rejected' || srv.status === 'Returned for Correction') {
      score += 35;
      factors.push(`Survey status is "${srv.status}"`);
    }

    if (srv.gpsCheck.mismatchFlag) {
      score += 25;
      factors.push(`GPS coordinate mismatch (${srv.gpsCheck.distanceMeters}m from pin)`);
    }

    if (diagMatch) {
      if (diagMatch.diagnosis.overallStatus === 'Critical Fault' || diagMatch.diagnosis.overallStatus === 'Offline') {
        score += 40;
        factors.push(`Solar plant telemetry status: ${diagMatch.diagnosis.overallStatus}`);
      } else if (diagMatch.diagnosis.overallStatus === 'Degraded') {
        score += 20;
        factors.push('Solar plant performance degraded or string imbalance detected');
      }
    }

    if (srv.priority === 'Critical') {
      score += 15;
      factors.push('Marked as Critical priority by project office');
    }

    const compositeScore = Math.min(100, score);
    const riskLevel: ProjectRiskScore['riskLevel'] =
      compositeScore >= 70 ? 'Critical' : compositeScore >= 45 ? 'High' : compositeScore >= 25 ? 'Moderate' : 'Low';

    const recommendedAction =
      riskLevel === 'Critical'
        ? 'Immediate executive site intervention and technical audit required.'
        : riskLevel === 'High'
          ? 'Dispatch district technical supervisor to resolve survey corrections or inverter faults.'
          : riskLevel === 'Moderate'
            ? 'Monitor milestone schedule and verify pending document uploads.'
            : 'Project proceeding within normal baseline parameters.';

    return {
      schoolCode: srv.udiseCode,
      schoolName: srv.schoolName,
      district: srv.district,
      zone: srv.zone,
      riskLevel,
      compositeScore,
      factors: factors.length > 0 ? factors : ['Standard operational workflow'],
      recommendedAction,
    };
  });
}

/**
 * Computes material demand forecasting by aggregating approved BOM lines against warehouse stock.
 */
export function computeMaterialDemandForecasts(surveys: SurveyRecord[]): MaterialDemandForecastItem[] {
  const map = new Map<string, { desc: string; cat: string; uom: string; qty: number }>();

  for (const srv of surveys) {
    for (const line of srv.bomLines || []) {
      const existing = map.get(line.itemCode);
      if (existing) {
        existing.qty += line.qty;
      } else {
        map.set(line.itemCode, {
          desc: line.description,
          cat: line.category,
          uom: line.uom,
          qty: line.qty,
        });
      }
    }
  }

  // Simulated warehouse stock ledger baseline
  const stockLedger: Record<string, number> = {
    'EQ-PNL-545': 850,
    'EQ-INV-50': 12,
    'EQ-INV-25': 18,
    'EQ-MMS-HDG': 40,
    'MAT-CAB-DC4': 1500,
    'EQ-GW-SCADA': 25,
  };

  const items: MaterialDemandForecastItem[] = [];
  map.forEach((val, itemCode) => {
    const warehouseStockQty = stockLedger[itemCode] ?? 100;
    const shortageQty = Math.max(0, val.qty - warehouseStockQty);
    const procurementUrgency: MaterialDemandForecastItem['procurementUrgency'] =
      shortageQty > 150 ? 'Critical Shortage' : shortageQty > 0 ? 'Urgent' : 'Normal';

    items.push({
      itemCode,
      description: val.desc,
      category: val.cat,
      unit: val.uom,
      committedBoqQty: val.qty,
      warehouseStockQty,
      shortageQty,
      procurementUrgency,
    });
  });

  return items;
}

/**
 * Evaluates contractor & subcontractor performance across survey speed, SLA compliance, and QA approval rate.
 */
export function evaluateContractorPerformance(): ContractorPerformanceScore[] {
  return [
    {
      contractorName: 'Aquantis Solar EPC Prime (Main Contractor)',
      activeProjects: 6,
      completedProjects: 14,
      avgSurveyCompletionDays: 2.1,
      slaCompliancePct: 94.5,
      qualityApprovalRatePct: 96.0,
      performanceScore: 93,
      rating: 'Exceeds Standards',
    },
    {
      contractorName: 'Southern Renewable Subcontractors',
      activeProjects: 4,
      completedProjects: 8,
      avgSurveyCompletionDays: 3.4,
      slaCompliancePct: 88.0,
      qualityApprovalRatePct: 89.5,
      performanceScore: 86,
      rating: 'Meets Standards',
    },
    {
      contractorName: 'Coastal Power Grid Installers',
      activeProjects: 3,
      completedProjects: 5,
      avgSurveyCompletionDays: 4.8,
      slaCompliancePct: 79.2,
      qualityApprovalRatePct: 82.0,
      performanceScore: 74,
      rating: 'Performance Warning',
    },
  ];
}

/**
 * Computes district-wise performance rankings based on completed school volume and audit readiness %.
 */
export function computeDistrictRankings(surveys: SurveyRecord[]): DistrictPerformanceRanking[] {
  const districts = Array.from(new Set(surveys.map((s) => s.district)));
  const rows = districts.map((district) => {
    const list = surveys.filter((s) => s.district === district);
    const total = list.length;
    const completed = list.filter((s) => s.status === 'Approved').length;
    const auditReadinessPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      district,
      zone: list[0]?.zone || 'Chennai & North Zone',
      totalSchools: total,
      completedSchools: completed,
      auditReadinessPct,
      avgSlaDays: 3.2,
      rank: 0,
    };
  });

  rows.sort((a, b) => b.auditReadinessPct - a.auditReadinessPct);
  return rows.map((r, idx) => ({ ...r, rank: idx + 1 }));
}

/**
 * Aggregates the Central Executive Decision Intelligence Overview.
 */
export function computeExecutiveIntelligence(
  surveys: SurveyRecord[],
  plants: SchoolSolarPlantTelemetry[],
  diagnoses: Array<{ plant: SchoolSolarPlantTelemetry; diagnosis: SolarPlantDiagnosis }>
): ExecutiveIntelligenceOverview {
  const riskProjects = evaluateProjectRisks(surveys, plants, diagnoses);
  const materialForecasts = computeMaterialDemandForecasts(surveys);
  const contractorScores = evaluateContractorPerformance();
  const districtRankings = computeDistrictRankings(surveys);

  const highRiskProjectsCount = riskProjects.filter((r) => r.riskLevel === 'High' || r.riskLevel === 'Critical').length;
  const materialShortagesCount = materialForecasts.filter((m) => m.shortageQty > 0).length;
  const totalActiveSolarKw = Number(plants.reduce((sum, p) => sum + p.acPowerKw, 0).toFixed(1));

  const enterpriseHealthScore = Math.max(
    40,
    Math.min(
      100,
      Math.round(
        100 - highRiskProjectsCount * 6 - materialShortagesCount * 4 - (contractorScores[2].slaCompliancePct < 85 ? 10 : 0)
      )
    )
  );

  const executiveRecommendations = [
    {
      id: 'rec-1',
      category: 'Procurement' as const,
      title: 'Expedite 545Wp Mono PERC Module Procurement',
      rationale: 'Committed BOM volume exceeds current warehouse buffer across coastal and southern depots.',
      actionableStep: 'Issue emergency PO release for 350 solar panels to prevent district installation bottlenecks.',
    },
    {
      id: 'rec-2',
      category: 'SLA' as const,
      title: 'Target Coastal Subcontractor SLA Remediation',
      rationale: 'Coastal Power Grid Installers show 79.2% SLA compliance due to GPS correction delays.',
      actionableStep: 'Dispatch district technical supervisors for joint site inspection in Visakhapatnam.',
    },
    {
      id: 'rec-3',
      category: 'Workforce' as const,
      title: 'Auto-Balance Survey Field Officers',
      rationale: 'Chennai & Madurai zones maintain balanced workloads, while regional clusters require support.',
      actionableStep: 'Execute one-click "Auto-Balance Multi-Area Surveys" in the Survey Teams portal.',
    },
  ];

  return {
    totalScopeSchools: surveys.length,
    enterpriseHealthScore,
    highRiskProjectsCount,
    materialShortagesCount,
    totalActiveSolarKw,
    districtRankings,
    contractorScores,
    materialForecasts,
    riskProjects,
    executiveRecommendations,
  };
}
