import type { GovProject } from './types';
import type { FieldOfficerAssignment } from '../fleetPortal/logic';
import type { ProofMediaItem } from '../proof/proofVault';

export interface LifecycleGateStatus {
  id: 'survey' | 'officer' | 'epod' | 'installation' | 'commissioning' | 'handover';
  label: string;
  points: number;
  maxPoints: number;
  passed: boolean;
  detail: string;
}

export interface BillingMilestoneEligibility {
  surveyEligible: boolean;
  deliveryEligible: boolean;
  installationEligible: boolean;
  commissioningEligible: boolean;
  eligibleCount: number;
}

export interface SchoolLifecycleEvaluation {
  readinessScore: number;
  slaRisk: 'On Track' | 'At Risk' | 'SLA Breached';
  daysToTarget: number;
  gates: LifecycleGateStatus[];
  missingRequirements: string[];
  billingEligibility: BillingMilestoneEligibility;
}

/**
 * 6-Gate Proof-Backed School Solar Lifecycle, SLA Risk & Billing Milestone Engine
 * (Annexure A Packages C, E, F, G, K.38–K.41, L).
 */
export function evaluateSchoolLifecycle(
  project: GovProject,
  assignedOfficer: FieldOfficerAssignment | undefined,
  schoolProofs: ProofMediaItem[],
  refDateIso = '2026-12-29'
): SchoolLifecycleEvaluation {
  const hasSurveyProof = schoolProofs.some((p) => p.category === 'site-survey');
  const hasSignedEpodProof = schoolProofs.some(
    (p) => p.category === 'delivery-epod' && Boolean(p.signatureDataUrl)
  );
  const hasInstallPhotoProof = schoolProofs.some(
    (p) =>
      p.category === 'installation-before' ||
      p.category === 'installation-during' ||
      p.category === 'installation-after'
  );
  const hasCommissioningProof = schoolProofs.some((p) => p.category === 'commissioning-test');
  const hasGovInspectionProof = schoolProofs.some((p) => p.category === 'gov-inspection');

  // Gate 1: Site Survey (15 pts)
  const surveyDone = project.milestones.some((m) => m.status === 'done') || hasSurveyProof;
  const surveyPts = surveyDone ? (hasSurveyProof ? 15 : 13) : 5;

  // Gate 2: Assigned Nodal / Field Officer (15 pts)
  const officerPts = assignedOfficer ? 15 : 0;

  // Gate 3: Material Delivery & Signed ePOD (15 pts)
  const epodVerified = project.docsVerified || hasSignedEpodProof;
  const epodPts = hasSignedEpodProof ? 15 : project.docsVerified ? 13 : 0;

  // Gate 4: Solar Installation Progress & Stage Photos (25 pts)
  const clampedPct = Math.min(100, Math.max(0, project.progressPct));
  const baseInstallPts = Math.round((clampedPct / 100) * 22);
  const photoBonus = hasInstallPhotoProof ? 3 : clampedPct >= 100 && project.docsVerified ? 3 : 0;
  const installPts = Math.min(25, baseInstallPts + photoBonus);

  // Gate 5: Commissioning & QA Clearance (15 pts)
  const commissioned = project.commissioningStatus === 'Commissioned';
  const commPts =
    (commissioned ? 8 : 0) + (project.qaCleared ? 5 : 0) + (hasCommissioningProof || (commissioned && project.qaCleared) ? 2 : 0);

  // Gate 6: Gov Joint Inspection & Handover Sign-Off (15 pts)
  const handedOver = project.handoverStatus === 'Approved' || project.acceptanceStatus === 'Accepted';
  const handoverPts =
    (handedOver ? 10 : 0) + (hasGovInspectionProof ? 5 : handedOver && project.schoolAcknowledged ? 5 : 0);

  const gates: LifecycleGateStatus[] = [
    {
      id: 'survey',
      label: 'Site Survey & Rooftop Proof (C.30)',
      points: surveyPts,
      maxPoints: 15,
      passed: surveyDone,
      detail: hasSurveyProof ? 'Geo-tagged survey proof uploaded' : surveyDone ? 'Survey logged (photo pending)' : 'Survey pending',
    },
    {
      id: 'officer',
      label: 'Nodal / Field Officer Assigned (C.04)',
      points: officerPts,
      maxPoints: 15,
      passed: Boolean(assignedOfficer),
      detail: assignedOfficer ? `${assignedOfficer.name} (${assignedOfficer.role})` : 'Unassigned',
    },
    {
      id: 'epod',
      label: 'Material Delivery & Signed ePOD (E.28–E.31)',
      points: epodPts,
      maxPoints: 15,
      passed: epodVerified,
      detail: hasSignedEpodProof
        ? 'Live geo-tagged ePOD + Headmaster signature verified'
        : project.docsVerified
          ? 'Delivery challan verified'
          : 'Awaiting signed delivery ePOD',
    },
    {
      id: 'installation',
      label: 'Solar Installation & Photos (F.47–F.50)',
      points: installPts,
      maxPoints: 25,
      passed: clampedPct >= 100,
      detail: `${clampedPct}% complete${hasInstallPhotoProof ? ' · Stage photos attached' : ''}`,
    },
    {
      id: 'commissioning',
      label: 'Commissioning & QA Clearance (G.23)',
      points: commPts,
      maxPoints: 15,
      passed: commissioned && project.qaCleared,
      detail: `${project.commissioningStatus} · QA ${project.qaCleared ? 'Cleared' : 'Pending'}`,
    },
    {
      id: 'handover',
      label: 'Gov Inspection & Handover Sign-Off (G.35–G.46)',
      points: handoverPts,
      maxPoints: 15,
      passed: handedOver || hasGovInspectionProof,
      detail: hasGovInspectionProof
        ? 'Official Gov Inspection signed'
        : handedOver
          ? `Handover ${project.handoverStatus}`
          : 'Awaiting Gov joint inspection & handover',
    },
  ];

  const readinessScore = Math.min(
    100,
    gates.reduce((sum, g) => sum + g.points, 0)
  );

  const missingRequirements: string[] = [];
  if (!assignedOfficer) missingRequirements.push('Assign Nodal / Field Officer');
  if (!epodVerified) missingRequirements.push('Upload signed Delivery ePOD');
  if (clampedPct < 100) missingRequirements.push(`Finish remaining ${100 - clampedPct}% installation`);
  if (!commissioned) missingRequirements.push('Complete Commissioning & Grid Sync');
  if (!project.qaCleared) missingRequirements.push('Clear Quality Inspection (QA)');
  if (!handedOver && !hasGovInspectionProof) missingRequirements.push('Record Gov Joint Inspection / Handover');

  // SLA Risk calculation comparing targetDate vs refDateIso
  const targetMs = Date.parse(`${project.targetDate}T00:00:00Z`);
  const refMs = Date.parse(`${refDateIso}T00:00:00Z`);
  const daysToTarget =
    Number.isNaN(targetMs) || Number.isNaN(refMs)
      ? 30
      : Math.round((targetMs - refMs) / (1000 * 60 * 60 * 24));

  let slaRisk: 'On Track' | 'At Risk' | 'SLA Breached' = 'On Track';
  if (clampedPct < 100 || !commissioned) {
    if (project.installationStatus === 'Delayed' || daysToTarget < 0) {
      slaRisk = 'SLA Breached';
    } else if (daysToTarget <= 14 && clampedPct < 85) {
      slaRisk = 'At Risk';
    }
  }

  // Annexure A K.38–K.41 Billing Milestone Eligibility Gates
  const surveyEligible = surveyDone;
  const deliveryEligible = surveyEligible && epodVerified;
  const installationEligible = deliveryEligible && clampedPct >= 100 && project.qaCleared;
  const commissioningEligible = installationEligible && commissioned && (handedOver || hasGovInspectionProof);
  const eligibleCount = [
    surveyEligible,
    deliveryEligible,
    installationEligible,
    commissioningEligible,
  ].filter(Boolean).length;

  return {
    readinessScore,
    slaRisk,
    daysToTarget,
    gates,
    missingRequirements,
    billingEligibility: {
      surveyEligible,
      deliveryEligible,
      installationEligible,
      commissioningEligible,
      eligibleCount,
    },
  };
}

/**
 * Smart Officer Workload Balancer:
 * Finds the best active officer for a school by matching District first, then Zone,
 * preferring the officer with the fewest currently assigned schools.
 */
export function recommendBalancedOfficer(
  project: Pick<GovProject, 'district' | 'zone'>,
  roster: FieldOfficerAssignment[]
): FieldOfficerAssignment | undefined {
  const active = roster.filter((r) => r.status !== 'On Leave' && r.role !== 'Fleet Driver');
  if (active.length === 0) return undefined;

  const sameDistrict = active.filter(
    (r) => r.district.toLowerCase() === project.district.toLowerCase()
  );
  const pool =
    sameDistrict.length > 0
      ? sameDistrict
      : active.filter((r) => r.zone.toLowerCase() === project.zone.toLowerCase());
  const candidates = pool.length > 0 ? pool : active;

  return [...candidates].sort((a, b) => a.assignedSchools.length - b.assignedSchools.length)[0];
}
