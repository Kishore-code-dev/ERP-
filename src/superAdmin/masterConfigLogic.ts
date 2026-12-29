import {
  ApprovalWorkflow,
  BomRecord,
  BoqRecord,
  BulkDataJobRecord,
  DocumentTemplateRecord,
  EquipmentCategory,
  EquipmentRecord,
  ExtendedAppSettings,
  FinancialPeriod,
  FinancialYearRecord,
  MaterialCategory,
  MaterialRecord,
  NotificationChannelConfig,
  NotificationLogEntry,
  NotificationRule,
  SchoolRecord,
  SuperAdminState,
  UomCategory,
  UomRecord,
} from './types';

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'Solar Panels',
  'Inverters',
  'Batteries',
  'Mounting Structures',
  'Electrical Distribution Boards',
  'Cables and Connectors',
  'Protection Equipment',
  'Monitoring Gateways',
  'IoT Devices',
  'Earthing Equipment',
  'Electrical Accessories',
  'Safety Equipment',
  'Tools and Accessories',
  'Spare Parts',
];

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  'Solar Panels',
  'Inverters',
  'Electrical Cables',
  'Mounting Structures',
  'Batteries',
  'Connectors',
  'Distribution Boards',
  'Circuit Breakers',
  'Earthing Materials',
  'Monitoring Equipment',
  'Spare Parts',
  'Installation Accessories',
  'Safety Materials',
];

export const NOTIFICATION_CATEGORIES = [
  'User registration',
  'Account activation',
  'Access requests',
  'Project updates',
  'Installation progress',
  'Material requests',
  'Procurement updates',
  'Delivery notifications',
  'Maintenance alerts',
  'Critical IoT alerts',
  'Approval requests',
  'Billing and payment updates',
  'Document expiry',
  'Warranty expiry',
  'System notifications',
];

export const WORKFLOW_CATEGORIES = [
  'Survey approval',
  'Technical design approval',
  'Material request approval',
  'Procurement approval',
  'Installation verification',
  'Quality inspection',
  'Commissioning approval',
  'Government handover acceptance',
  'Maintenance closure',
  'Expense verification',
  'Contractor billing',
  'Payment approval',
];

export const DOCUMENT_TEMPLATE_CATEGORIES = [
  'Survey Reports',
  'Feasibility Reports',
  'Technical Design Reports',
  'BOQ Documents',
  'BOM Documents',
  'Purchase Orders',
  'Material Request Forms',
  'Goods Receipt Notes',
  'Installation Checklists',
  'Quality Inspection Reports',
  'Commissioning Reports',
  'Handover Certificates',
  'Maintenance Reports',
  'Work Orders',
  'Contractor Agreements',
  'Subcontractor Agreements',
  'Invoices',
  'Expense Reports',
  'Approval Documents',
];

export const SEED_UOMS: UomRecord[] = [
  // Quantity
  { id: 'uom-nos', code: 'NOS', symbol: 'Nos.', name: 'Numbers', category: 'Quantity', baseUnitCode: 'NOS', conversionFactorToBase: 1, isDefault: true, enabled: true, mappedCount: 42 },
  { id: 'uom-pcs', code: 'PCS', symbol: 'Pcs', name: 'Pieces', category: 'Quantity', baseUnitCode: 'NOS', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 19 },
  { id: 'uom-set', code: 'SET', symbol: 'Set', name: 'Sets', category: 'Quantity', baseUnitCode: 'NOS', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 14 },
  { id: 'uom-unt', code: 'UNIT', symbol: 'Unit', name: 'Units', category: 'Quantity', baseUnitCode: 'NOS', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 28 },
  // Length
  { id: 'uom-m', code: 'MTR', symbol: 'm', name: 'Metre', category: 'Length', baseUnitCode: 'MTR', conversionFactorToBase: 1, isDefault: true, enabled: true, mappedCount: 16 },
  { id: 'uom-km', code: 'KM', symbol: 'km', name: 'Kilometre', category: 'Length', baseUnitCode: 'MTR', conversionFactorToBase: 1000, isDefault: false, enabled: true, mappedCount: 4 },
  { id: 'uom-mm', code: 'MM', symbol: 'mm', name: 'Millimetre', category: 'Length', baseUnitCode: 'MTR', conversionFactorToBase: 0.001, isDefault: false, enabled: true, mappedCount: 11 },
  { id: 'uom-ft', code: 'FT', symbol: 'ft', name: 'Feet', category: 'Length', baseUnitCode: 'MTR', conversionFactorToBase: 0.3048, isDefault: false, enabled: true, mappedCount: 7 },
  // Weight
  { id: 'uom-kg', code: 'KG', symbol: 'kg', name: 'Kilogram', category: 'Weight', baseUnitCode: 'KG', conversionFactorToBase: 1, isDefault: true, enabled: true, mappedCount: 12 },
  { id: 'uom-g', code: 'GM', symbol: 'g', name: 'Gram', category: 'Weight', baseUnitCode: 'KG', conversionFactorToBase: 0.001, isDefault: false, enabled: true, mappedCount: 5 },
  { id: 'uom-mt', code: 'MT', symbol: 'MT', name: 'Metric tonne', category: 'Weight', baseUnitCode: 'KG', conversionFactorToBase: 1000, isDefault: false, enabled: true, mappedCount: 6 },
  // Electrical
  { id: 'uom-w', code: 'W', symbol: 'W', name: 'Watt', category: 'Electrical', baseUnitCode: 'W', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 15 },
  { id: 'uom-kw', code: 'KW', symbol: 'kW', name: 'Kilowatt', category: 'Electrical', baseUnitCode: 'W', conversionFactorToBase: 1000, isDefault: true, enabled: true, mappedCount: 24 },
  { id: 'uom-mw', code: 'MW', symbol: 'MW', name: 'Megawatt', category: 'Electrical', baseUnitCode: 'W', conversionFactorToBase: 1000000, isDefault: false, enabled: true, mappedCount: 3 },
  { id: 'uom-v', code: 'V', symbol: 'V', name: 'Volt', category: 'Electrical', baseUnitCode: 'V', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 9 },
  { id: 'uom-a', code: 'A', symbol: 'A', name: 'Ampere', category: 'Electrical', baseUnitCode: 'A', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 8 },
  { id: 'uom-kwh', code: 'KWH', symbol: 'kWh', name: 'Kilowatt-hour', category: 'Electrical', baseUnitCode: 'KWH', conversionFactorToBase: 1, isDefault: false, enabled: true, mappedCount: 10 },
  // Area
  { id: 'uom-sqm', code: 'SQM', symbol: 'm²', name: 'Square metre', category: 'Area', baseUnitCode: 'SQM', conversionFactorToBase: 1, isDefault: true, enabled: true, mappedCount: 13 },
  { id: 'uom-sqft', code: 'SQFT', symbol: 'sq.ft', name: 'Square feet', category: 'Area', baseUnitCode: 'SQM', conversionFactorToBase: 0.092903, isDefault: false, enabled: true, mappedCount: 18 },
  { id: 'uom-acre', code: 'ACRE', symbol: 'ac', name: 'Acre', category: 'Area', baseUnitCode: 'SQM', conversionFactorToBase: 4046.8564, isDefault: false, enabled: true, mappedCount: 2 },
  { id: 'uom-ha', code: 'HA', symbol: 'ha', name: 'Hectare', category: 'Area', baseUnitCode: 'SQM', conversionFactorToBase: 10000, isDefault: false, enabled: true, mappedCount: 1 },
];

export const SEED_EQUIPMENT_CATALOG: EquipmentRecord[] = [
  {
    id: 'eqr-1',
    code: 'EQ-PNL-545',
    name: 'Waaree BiN-03 545Wp Mono PERC',
    category: 'Solar Panels',
    subcategory: 'Half-Cut Mono PERC',
    oemId: 'oem-waaree',
    oemName: 'Waaree Energies Ltd',
    brand: 'Waaree',
    modelNumber: 'WS-545-HC',
    ratedCapacity: '545 Wp',
    serialFormat: 'WR545-YYYYMM-XXXXXX',
    uomCode: 'NOS',
    warrantyMonths: 300,
    specs: '144 cells, 21.1% eff., 1500V DC, IP68 junction box, anodized Al frame',
    description: 'Primary rooftop PV module standardised across Tamil Nadu & AP government schools.',
    supplierIds: ['ven-1'],
    availableUnits: 4820,
    deployedUnits: 14650,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-18',
    history: [
      { id: 'eh-1', time: '2026-12-18 14:20', actor: 'Aishvarya S', summary: 'Updated approved supplier mapping and warranty certificate' },
      { id: 'eh-2', time: '2026-09-02 10:15', actor: 'Dr. Sundar V', summary: 'Approved technical datasheet v3.2' },
    ],
  },
  {
    id: 'eqr-2',
    code: 'EQ-PNL-550B',
    name: 'Adani Shine 550Wp Bifacial',
    category: 'Solar Panels',
    subcategory: 'Dual-Glass Bifacial',
    oemId: 'oem-adani',
    oemName: 'Adani Solar',
    brand: 'Adani',
    modelNumber: 'ASB-550-DG',
    ratedCapacity: '550 Wp',
    serialFormat: 'AD550B-YYWW-XXXXXX',
    uomCode: 'NOS',
    warrantyMonths: 360,
    specs: 'Dual-glass, up to 25% rear gain, 21.4% eff., PID resistant',
    description: 'High-efficiency bifacial module for white-reflective RCC school rooftops.',
    supplierIds: ['ven-1'],
    availableUnits: 1290,
    deployedUnits: 4120,
    projectsUsedIn: ['ENIL-TN-P1'],
    status: 'Active',
    updatedAt: '2026-12-05',
    history: [{ id: 'eh-3', time: '2026-12-05 11:10', actor: 'Aishvarya S', summary: 'Added to Model School template catalog' }],
  },
  {
    id: 'eqr-3',
    code: 'EQ-INV-25',
    name: 'Growatt MID 25KTL3-X',
    category: 'Inverters',
    subcategory: '3-Phase String Inverter',
    oemId: 'oem-growatt',
    oemName: 'Growatt New Energy',
    brand: 'Growatt',
    modelNumber: 'MID-25KTL3-X',
    ratedCapacity: '25 kW',
    serialFormat: 'GW25K-XXXX-XXXX',
    uomCode: 'UNIT',
    warrantyMonths: 120,
    specs: 'Dual MPPT, 98.8% max eff., Type II SPD, AFCI ready, IP66',
    description: 'Standard inverter for 20–30 kWp school rooftop systems.',
    supplierIds: ['ven-2'],
    availableUnits: 148,
    deployedUnits: 612,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-20',
    history: [{ id: 'eh-4', time: '2026-12-20 09:40', actor: 'Aishvarya S', summary: 'Verified firmware compatibility with SCADA v2.4' }],
  },
  {
    id: 'eqr-4',
    code: 'EQ-INV-50',
    name: 'Sungrow SG50CX-P2',
    category: 'Inverters',
    subcategory: 'Commercial String Inverter',
    oemId: 'oem-sungrow',
    oemName: 'Sungrow Power Supply',
    brand: 'Sungrow',
    modelNumber: 'SG50CX-P2',
    ratedCapacity: '50 kW',
    serialFormat: 'SG50P2-YYYY-XXXXX',
    uomCode: 'UNIT',
    warrantyMonths: 120,
    specs: '5 MPPT, 98.7% eff., DC/AC 1.5, IP66, C5 anti-corrosion',
    description: 'Deployed in larger Higher Secondary & ZPHS campuses (40–100 kWp).',
    supplierIds: ['ven-2'],
    availableUnits: 64,
    deployedUnits: 288,
    projectsUsedIn: ['ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-14',
    history: [{ id: 'eh-5', time: '2026-12-14 16:00', actor: 'Ramesh Krishnan', summary: 'Added coastal anti-corrosion rating note' }],
  },
  {
    id: 'eqr-5',
    code: 'EQ-BAT-10L',
    name: 'Luminous LiFePO4 10kWh Pack',
    category: 'Batteries',
    subcategory: 'Lithium Iron Phosphate',
    oemId: 'oem-exide',
    oemName: 'Exide / Luminous Energy',
    brand: 'Luminous',
    modelNumber: 'LFP-51.2V-200Ah',
    ratedCapacity: '10.2 kWh',
    serialFormat: 'LFP10-YYMM-XXXX',
    uomCode: 'UNIT',
    warrantyMonths: 84,
    specs: '51.2V 200Ah, 6000 cycles @ 80% DoD, integrated BMS, RS485/CAN',
    description: 'Optional backup storage for smart classrooms and lab wings.',
    supplierIds: ['ven-3'],
    availableUnits: 42,
    deployedUnits: 118,
    projectsUsedIn: ['ENIL-TN-P1'],
    status: 'Active',
    updatedAt: '2026-11-28',
    history: [{ id: 'eh-6', time: '2026-11-28 13:12', actor: 'Aishvarya S', summary: 'Mapped to primary battery supplier' }],
  },
  {
    id: 'eqr-6',
    code: 'EQ-MMS-HDG',
    name: 'ENIL Elevated HDG Roof Structure',
    category: 'Mounting Structures',
    subcategory: 'Hot-Dip Galvanised Elevated',
    oemId: 'oem-pennar',
    oemName: 'Pennar Industries',
    brand: 'Pennar',
    modelNumber: 'HDG-ELV-180',
    ratedCapacity: '25 kWp Set',
    serialFormat: 'MMS-YY-XXXXX',
    uomCode: 'SET',
    warrantyMonths: 180,
    specs: '80 µm HDG coating, 180 km/h wind load, 15° tilt, SS304 fasteners',
    description: 'Wind-rated non-penetrating / chemical anchor school terrace mounting kit.',
    supplierIds: ['ven-6'],
    availableUnits: 210,
    deployedUnits: 740,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-09',
    history: [{ id: 'eh-7', time: '2026-12-09 10:30', actor: 'Ramesh Krishnan', summary: 'Structural stamp updated for Zone 3 cyclone districts' }],
  },
  {
    id: 'eqr-7',
    code: 'EQ-DB-ACDB4',
    name: 'ACDB 3-Phase 63A IP65 Panel',
    category: 'Electrical Distribution Boards',
    subcategory: 'AC Distribution Board',
    oemId: 'oem-schneider',
    oemName: 'Schneider Electric',
    brand: 'Schneider / L&T',
    modelNumber: 'ACDB-63A-IP65',
    ratedCapacity: '63 A / 415 V',
    serialFormat: 'ACDB-YYMM-XXXX',
    uomCode: 'NOS',
    warrantyMonths: 60,
    specs: 'MCCB 63A, Type II AC SPD, RYB indicator, energy meter enclosure',
    description: 'Weatherproof AC combiner & net-metering interface board.',
    supplierIds: ['ven-4'],
    availableUnits: 320,
    deployedUnits: 890,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-02',
    history: [{ id: 'eh-8', time: '2026-12-02 15:00', actor: 'Aishvarya S', summary: 'Registered standard IP65 enclosure variant' }],
  },
  {
    id: 'eqr-8',
    code: 'EQ-PRT-SPD2',
    name: 'DC Surge Protection Device 1000V',
    category: 'Protection Equipment',
    subcategory: 'Type-II DC SPD',
    oemId: 'oem-schneider',
    oemName: 'Schneider Electric',
    brand: 'Citel / Schneider',
    modelNumber: 'DS50PV-1000G',
    ratedCapacity: '1000 V / 40 kA',
    serialFormat: 'SPD-XXXX-XX',
    uomCode: 'NOS',
    warrantyMonths: 60,
    specs: 'DIN-rail pluggable cartridge, thermal disconnect, visual status flag',
    description: 'Primary lightning & transient overvoltage protection inside AJB/DCDB.',
    supplierIds: ['ven-4'],
    availableUnits: 1050,
    deployedUnits: 2340,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-11-19',
    history: [{ id: 'eh-9', time: '2026-11-19 09:05', actor: 'Dr. Sundar V', summary: 'Passed QA surge rating audit' }],
  },
  {
    id: 'eqr-9',
    code: 'EQ-GW-SCADA',
    name: 'ENIL IoT 4G SCADA Gateway Pro',
    category: 'Monitoring Gateways',
    subcategory: 'RS485 / MQTT Edge Gateway',
    oemId: 'oem-trackso',
    oemName: 'TrackSo IoT Solutions',
    brand: 'TrackSo',
    modelNumber: 'TS-GW-4G-PRO',
    ratedCapacity: '12 Inverters Max',
    serialFormat: 'TSGW-4G-XXXXXX',
    uomCode: 'UNIT',
    warrantyMonths: 36,
    specs: 'Dual SIM 4G LTE, Modbus RTU/TCP, 72h offline buffer, OTA updates',
    description: 'Telemetry edge gateway transmitting live generation & inverter faults.',
    supplierIds: ['ven-7'],
    availableUnits: 92,
    deployedUnits: 684,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-22',
    history: [{ id: 'eh-10', time: '2026-12-22 17:45', actor: 'Aishvarya S', summary: 'Updated SIM failover policy in spec notes' }],
  },
  {
    id: 'eqr-10',
    code: 'EQ-IOT-WMS',
    name: 'Irradiance & Temp Weather Sensor',
    category: 'IoT Devices',
    subcategory: 'Pyranometer & Module Temp',
    oemId: 'oem-trackso',
    oemName: 'TrackSo IoT Solutions',
    brand: 'TrackSo',
    modelNumber: 'TS-PYR-M2',
    ratedCapacity: '0–1600 W/m²',
    serialFormat: 'WMS-YY-XXXX',
    uomCode: 'SET',
    warrantyMonths: 24,
    specs: 'Class-B silicon cell irradiance sensor + PT1000 module temp probe',
    description: 'PR (Performance Ratio) verification kit installed on cluster hubs.',
    supplierIds: ['ven-7'],
    availableUnits: 34,
    deployedUnits: 140,
    projectsUsedIn: ['ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-11-30',
    history: [{ id: 'eh-11', time: '2026-11-30 12:00', actor: 'Dr. Sundar V', summary: 'Added annual calibration reminder' }],
  },
  {
    id: 'eqr-11',
    code: 'EQ-ERT-CU3',
    name: 'Copper Bonded Chemical Earthing Kit',
    category: 'Earthing Equipment',
    subcategory: 'LA / AC / DC Earthing',
    oemId: 'oem-schneider',
    oemName: 'Schneider Electric',
    brand: 'Axis / Jeff',
    modelNumber: 'CB-3M-250M',
    ratedCapacity: '3m × 17.2mm',
    serialFormat: 'ERT-YYMM-XXXX',
    uomCode: 'SET',
    warrantyMonths: 120,
    specs: '250 µm copper coating, 25 kg backfill compound, pit inspection chamber',
    description: 'Low-resistance earthing station (<1Ω target) for school safety compliance.',
    supplierIds: ['ven-4'],
    availableUnits: 410,
    deployedUnits: 1850,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-10-15',
    history: [{ id: 'eh-12', time: '2026-10-15 11:30', actor: 'Aishvarya S', summary: 'Initial registry migration' }],
  },
  {
    id: 'eqr-12',
    code: 'EQ-SAF-ARC',
    name: 'Solar Rooftop Fall-Arrest & PPE Kit',
    category: 'Safety Equipment',
    subcategory: 'Working-at-Height PPE',
    oemId: 'oem-schneider',
    oemName: 'Schneider Electric',
    brand: 'Karam',
    modelNumber: 'PN56-SOLAR-KIT',
    ratedCapacity: 'EN 361 Rated',
    serialFormat: 'PPE-YY-XXXX',
    uomCode: 'SET',
    warrantyMonths: 24,
    specs: 'Full body harness, twin lanyard, insulated 1kV gloves, arc visor, helmet',
    description: 'Mandatory safety gear issued to every field installation & O&M crew.',
    supplierIds: ['ven-10'],
    availableUnits: 180,
    deployedUnits: 460,
    projectsUsedIn: ['ENIL-TN-P1', 'ENIL-AP-P2'],
    status: 'Active',
    updatedAt: '2026-12-01',
    history: [{ id: 'eh-13', time: '2026-12-01 09:00', actor: 'Aishvarya S', summary: 'Updated EHS compliance standard' }],
  },
];

export const SEED_MATERIAL_CATALOG: MaterialRecord[] = [
  {
    id: 'mat-1',
    sku: 'MAT-CAB-DC4',
    name: 'DC Solar Cable 4 sq.mm (UV Black/Red)',
    category: 'Electrical Cables',
    description: 'Electron-beam cross-linked tinned copper PV string cable.',
    specs: '1.5kV DC, EN 50618, halogen-free, UV resistant, 25-yr life',
    manufacturer: 'Polycab India',
    preferredSupplierId: 'ven-5',
    preferredSupplierName: 'Deccan Electricals & Cables',
    mappedEquipmentIds: ['eqr-1', 'eqr-3'],
    uomCode: 'MTR',
    standardQty: 250,
    minStockLevel: 2000,
    reorderLevel: 5000,
    warehouseStockQty: 14800,
    warehouseRef: 'WH-CHN-01 / Rack A2-B1',
    estimatedUnitCostInr: 48,
    usageCount: 92400,
    status: 'Active',
    updatedAt: '2026-12-21',
    history: [{ id: 'mh-1', time: '2026-12-21 10:00', actor: 'Aishvarya S', summary: 'Synced reorder threshold with Chennai hub' }],
  },
  {
    id: 'mat-2',
    sku: 'MAT-CAB-AC16',
    name: 'AC Armoured Cable 4C × 16 sq.mm Cu',
    category: 'Electrical Cables',
    description: 'XLPE insulated armoured cable from inverter ACDB to LT panel.',
    specs: '1.1kV grade, IS 7098 Part-I, galvanized steel strip armour',
    manufacturer: 'Finolex Cables',
    preferredSupplierId: 'ven-5',
    preferredSupplierName: 'Deccan Electricals & Cables',
    mappedEquipmentIds: ['eqr-3', 'eqr-7'],
    uomCode: 'MTR',
    standardQty: 45,
    minStockLevel: 600,
    reorderLevel: 1200,
    warehouseStockQty: 980,
    warehouseRef: 'WH-CHN-01 / Rack A4-C2',
    estimatedUnitCostInr: 620,
    usageCount: 18400,
    status: 'Low Stock',
    updatedAt: '2026-12-26',
    history: [{ id: 'mh-2', time: '2026-12-26 15:20', actor: 'Warehouse Sync', summary: 'Flagged below reorder threshold (980 / 1,200 m)' }],
  },
  {
    id: 'mat-3',
    sku: 'MAT-CON-MC4',
    name: 'MC4 Solar Plug Connector Pair (IP68)',
    category: 'Connectors',
    description: 'Snap-in PV cable coupler pair rated for outdoor 1500V strings.',
    specs: '1500V DC, 30A, IP68, silver-plated copper contacts',
    manufacturer: 'Stäubli / Elmex',
    preferredSupplierId: 'ven-5',
    preferredSupplierName: 'Deccan Electricals & Cables',
    mappedEquipmentIds: ['eqr-1', 'eqr-2'],
    uomCode: 'SET',
    standardQty: 24,
    minStockLevel: 500,
    reorderLevel: 1000,
    warehouseStockQty: 3640,
    warehouseRef: 'WH-MDU-02 / Bin B1-08',
    estimatedUnitCostInr: 135,
    usageCount: 28100,
    status: 'Active',
    updatedAt: '2026-12-12',
    history: [{ id: 'mh-3', time: '2026-12-12 09:45', actor: 'Aishvarya S', summary: 'Approved Elmex alternate SKU' }],
  },
  {
    id: 'mat-4',
    sku: 'MAT-CB-MCCB63',
    name: 'MCCB 4-Pole 63A 25kA Thermal-Mag',
    category: 'Circuit Breakers',
    description: 'Main AC isolation breaker for school rooftop ACDB assemblies.',
    specs: '415V AC, 25kA Icu, adjustable thermal trip 0.8–1.0×In',
    manufacturer: 'Schneider Electric',
    preferredSupplierId: 'ven-4',
    preferredSupplierName: 'Apex Switchgear Corp',
    mappedEquipmentIds: ['eqr-7'],
    uomCode: 'NOS',
    standardQty: 2,
    minStockLevel: 40,
    reorderLevel: 80,
    warehouseStockQty: 145,
    warehouseRef: 'WH-CHN-01 / Rack C1-02',
    estimatedUnitCostInr: 4850,
    usageCount: 1620,
    status: 'Active',
    updatedAt: '2026-12-03',
    history: [{ id: 'mh-4', time: '2026-12-03 14:10', actor: 'Aishvarya S', summary: 'Standardised breaking capacity to 25kA' }],
  },
  {
    id: 'mat-5',
    sku: 'MAT-MMS-RAIL',
    name: 'Anodised Aluminium PV Mounting Rail 4.2m',
    category: 'Mounting Structures',
    description: 'Extruded 6005-T5 solar rail for module clamping.',
    specs: '15 µm anodised, slotted bottom channel, 4.2m length',
    manufacturer: 'Pennar Industries',
    preferredSupplierId: 'ven-6',
    preferredSupplierName: 'Southern Structures Pvt Ltd',
    mappedEquipmentIds: ['eqr-6'],
    uomCode: 'PCS',
    standardQty: 28,
    minStockLevel: 400,
    reorderLevel: 850,
    warehouseStockQty: 2150,
    warehouseRef: 'WH-VZG-01 / Bay D-01',
    estimatedUnitCostInr: 1420,
    usageCount: 19800,
    status: 'Active',
    updatedAt: '2026-11-29',
    history: [{ id: 'mh-5', time: '2026-11-29 11:00', actor: 'Aishvarya S', summary: 'Updated unit cost rate for Q4 FY26-27' }],
  },
  {
    id: 'mat-6',
    sku: 'MAT-ERT-BF25',
    name: 'Bentonite Backfill Compound 25kg Bag',
    category: 'Earthing Materials',
    description: 'Conductive moisture-retention earthing backfill media.',
    specs: 'Low resistivity <0.12 Ω-m, non-corrosive eco-safe formulation',
    manufacturer: 'Axis Electricals',
    preferredSupplierId: 'ven-4',
    preferredSupplierName: 'Apex Switchgear Corp',
    mappedEquipmentIds: ['eqr-11'],
    uomCode: 'KG',
    standardQty: 75,
    minStockLevel: 1000,
    reorderLevel: 2500,
    warehouseStockQty: 4200,
    warehouseRef: 'WH-MDU-02 / Bay E-03',
    estimatedUnitCostInr: 22,
    usageCount: 41200,
    status: 'Active',
    updatedAt: '2026-12-08',
    history: [{ id: 'mh-6', time: '2026-12-08 16:30', actor: 'Aishvarya S', summary: 'Verified storage weight UOM conversion (KG/MT)' }],
  },
  {
    id: 'mat-7',
    sku: 'MAT-ACC-CONDUIT',
    name: 'HDPE UV Conduit Pipe 32mm Rigid',
    category: 'Installation Accessories',
    description: 'Protective conduit for rooftop DC cable runs.',
    specs: '32mm OD, 2.5mm wall, IS 9537 compliant, UV stabilised',
    manufacturer: 'Astral Pipes',
    preferredSupplierId: 'ven-5',
    preferredSupplierName: 'Deccan Electricals & Cables',
    mappedEquipmentIds: ['eqr-1', 'eqr-3'],
    uomCode: 'MTR',
    standardQty: 90,
    minStockLevel: 1200,
    reorderLevel: 2400,
    warehouseStockQty: 5890,
    warehouseRef: 'WH-VZG-01 / Rack B3-01',
    estimatedUnitCostInr: 68,
    usageCount: 54000,
    status: 'Active',
    updatedAt: '2026-12-10',
    history: [{ id: 'mh-7', time: '2026-12-10 10:15', actor: 'Aishvarya S', summary: 'Mapped to standard 25kW rooftop BOM' }],
  },
  {
    id: 'mat-8',
    sku: 'MAT-SPR-FUSE15',
    name: 'gPV String Fuse 15A 1000V DC',
    category: 'Spare Parts',
    description: 'Replacement cylindrical fuse link for DC combiner boxes.',
    specs: '10×38mm, 15A, 1000V DC, 30kA breaking capacity',
    manufacturer: 'Mersen / Littelfuse',
    preferredSupplierId: 'ven-8',
    preferredSupplierName: 'VoltCare Spares India',
    mappedEquipmentIds: ['eqr-7', 'eqr-8'],
    uomCode: 'NOS',
    standardQty: 12,
    minStockLevel: 300,
    reorderLevel: 600,
    warehouseStockQty: 420,
    warehouseRef: 'WH-CHN-01 / Bin S2-14',
    estimatedUnitCostInr: 95,
    usageCount: 3820,
    status: 'Low Stock',
    updatedAt: '2026-12-27',
    history: [{ id: 'mh-8', time: '2026-12-27 09:20', actor: 'Maintenance Sync', summary: 'High Q3 consumption triggered low-stock notice' }],
  },
  {
    id: 'mat-9',
    sku: 'MAT-SAF-SIGN',
    name: 'Solar High-Voltage Warning Signage Set',
    category: 'Safety Materials',
    description: 'Weatherproof reflective aluminium safety & SLD placards.',
    specs: '4mm ACP, dual English/Tamil or Telugu labels, UV print',
    manufacturer: 'ENIL Print Partners',
    preferredSupplierId: 'ven-10',
    preferredSupplierName: 'SafeGrid Services',
    mappedEquipmentIds: ['eqr-12'],
    uomCode: 'SET',
    standardQty: 1,
    minStockLevel: 100,
    reorderLevel: 250,
    warehouseStockQty: 690,
    warehouseRef: 'WH-CHN-01 / Bin F1-04',
    estimatedUnitCostInr: 480,
    usageCount: 1940,
    status: 'Active',
    updatedAt: '2026-11-24',
    history: [{ id: 'mh-9', time: '2026-11-24 12:40', actor: 'Aishvarya S', summary: 'Updated bilingual label artwork reference' }],
  },
  {
    id: 'mat-10',
    sku: 'MAT-MON-SIM',
    name: 'Industrial M2M Dual-Carrier 4G eSIM',
    category: 'Monitoring Equipment',
    description: 'Multi-operator telemetry SIM card for SCADA edge gateways.',
    specs: '1 GB/month pooled plan, static VPN APN, -20°C to +75°C',
    manufacturer: 'Airtel / Jio IoT',
    preferredSupplierId: 'ven-7',
    preferredSupplierName: 'TrackSo IoT Solutions',
    mappedEquipmentIds: ['eqr-9'],
    uomCode: 'NOS',
    standardQty: 1,
    minStockLevel: 50,
    reorderLevel: 100,
    warehouseStockQty: 215,
    warehouseRef: 'WH-CHN-01 / Secure Locker 1',
    estimatedUnitCostInr: 220,
    usageCount: 824,
    status: 'Active',
    updatedAt: '2026-12-19',
    history: [{ id: 'mh-10', time: '2026-12-19 15:00', actor: 'Aishvarya S', summary: 'Synced with SCADA gateway catalog' }],
  },
];

export const SEED_BOQ_RECORDS: BoqRecord[] = [
  {
    id: 'boq-1',
    boqNumber: 'BOQ-STD-25KW',
    title: 'Standard 25 kWp School Rooftop BOQ Template',
    isTemplate: true,
    projectCategory: 'Government HSS',
    plantCapacityKw: 25,
    taxRatePct: 13.8,
    additionalChargesInr: 35000,
    version: 'v3.1',
    approvalStatus: 'Approved',
    updatedAt: '2026-12-15',
    items: [
      { id: 'bi-1', itemType: 'Equipment', refCode: 'EQ-PNL-545', description: 'Waaree 545Wp Mono PERC Solar Modules', uomCode: 'NOS', estimatedQty: 46, actualQty: 46, unitRateInr: 13200 },
      { id: 'bi-2', itemType: 'Equipment', refCode: 'EQ-INV-25', description: 'Growatt MID 25KTL3-X 3-Phase String Inverter', uomCode: 'UNIT', estimatedQty: 1, actualQty: 1, unitRateInr: 118000 },
      { id: 'bi-3', itemType: 'Equipment', refCode: 'EQ-MMS-HDG', description: 'Elevated HDG Rooftop Structure (180 km/h)', uomCode: 'SET', estimatedQty: 1, actualQty: 1, unitRateInr: 145000 },
      { id: 'bi-4', itemType: 'Material', refCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm UV', uomCode: 'MTR', estimatedQty: 250, actualQty: 268, unitRateInr: 48 },
      { id: 'bi-5', itemType: 'Equipment', refCode: 'EQ-DB-ACDB4', description: 'ACDB 3-Phase 63A IP65 Panel', uomCode: 'NOS', estimatedQty: 1, actualQty: 1, unitRateInr: 22500 },
      { id: 'bi-6', itemType: 'Equipment', refCode: 'EQ-GW-SCADA', description: 'IoT 4G SCADA Gateway Pro', uomCode: 'UNIT', estimatedQty: 1, actualQty: 1, unitRateInr: 18500 },
      { id: 'bi-7', itemType: 'Equipment', refCode: 'EQ-ERT-CU3', description: 'Copper Bonded Chemical Earthing Kit', uomCode: 'SET', estimatedQty: 3, actualQty: 3, unitRateInr: 6800 },
    ],
    history: [
      { id: 'bh-1', time: '2026-12-15 11:00', actor: 'Ramesh Krishnan', summary: 'Revised composite solar GST rate to 13.8%' },
      { id: 'bh-2', time: '2026-10-01 09:30', actor: 'Dr. Sundar V', summary: 'Approved FY26-27 template baseline' },
    ],
  },
  {
    id: 'boq-2',
    boqNumber: 'BOQ-STD-50KW',
    title: 'Standard 50 kWp Higher Secondary / ZPHS BOQ Template',
    isTemplate: true,
    projectCategory: 'Model School',
    plantCapacityKw: 50,
    taxRatePct: 13.8,
    additionalChargesInr: 62000,
    version: 'v2.4',
    approvalStatus: 'Approved',
    updatedAt: '2026-12-12',
    items: [
      { id: 'bi-8', itemType: 'Equipment', refCode: 'EQ-PNL-550B', description: 'Adani 550Wp Bifacial Modules', uomCode: 'NOS', estimatedQty: 91, actualQty: 91, unitRateInr: 14400 },
      { id: 'bi-9', itemType: 'Equipment', refCode: 'EQ-INV-50', description: 'Sungrow SG50CX-P2 String Inverter', uomCode: 'UNIT', estimatedQty: 1, actualQty: 1, unitRateInr: 215000 },
      { id: 'bi-10', itemType: 'Equipment', refCode: 'EQ-MMS-HDG', description: 'Elevated HDG Structure Sets', uomCode: 'SET', estimatedQty: 2, actualQty: 2, unitRateInr: 142000 },
      { id: 'bi-11', itemType: 'Material', refCode: 'MAT-CAB-AC16', description: 'AC Armoured Cable 4C × 16 sq.mm Cu', uomCode: 'MTR', estimatedQty: 60, actualQty: 64, unitRateInr: 620 },
      { id: 'bi-12', itemType: 'Equipment', refCode: 'EQ-IOT-WMS', description: 'Irradiance & Temp Weather Sensor Kit', uomCode: 'SET', estimatedQty: 1, actualQty: 1, unitRateInr: 24500 },
    ],
    history: [{ id: 'bh-3', time: '2026-12-12 14:15', actor: 'Aishvarya S', summary: 'Added weather sensor option for Model Schools' }],
  },
  {
    id: 'boq-3',
    boqNumber: 'BOQ-PRJ-CHN01',
    title: 'GHSS Saidapet Block-A Execution BOQ',
    isTemplate: false,
    projectCategory: 'Government HSS',
    plantCapacityKw: 45,
    projectCode: 'ENIL-TN-P1',
    taxRatePct: 13.8,
    additionalChargesInr: 48000,
    version: 'v1.2',
    approvalStatus: 'Pending Review',
    updatedAt: '2026-12-23',
    items: [
      { id: 'bi-13', itemType: 'Equipment', refCode: 'EQ-PNL-545', description: 'Waaree 545Wp Mono PERC Solar Modules', uomCode: 'NOS', estimatedQty: 83, actualQty: 84, unitRateInr: 13100 },
      { id: 'bi-14', itemType: 'Equipment', refCode: 'EQ-INV-25', description: 'Growatt MID 25KTL3-X Inverter', uomCode: 'UNIT', estimatedQty: 2, actualQty: 2, unitRateInr: 117500 },
      { id: 'bi-15', itemType: 'Material', refCode: 'MAT-CAB-DC4', description: 'DC Solar Cable 4 sq.mm UV', uomCode: 'MTR', estimatedQty: 420, actualQty: 455, unitRateInr: 48 },
      { id: 'bi-16', itemType: 'Material', refCode: 'MAT-CON-MC4', description: 'MC4 Connector Pair IP68', uomCode: 'SET', estimatedQty: 38, actualQty: 42, unitRateInr: 135 },
    ],
    history: [{ id: 'bh-4', time: '2026-12-23 16:40', actor: 'Karthik Subramanian', summary: 'Logged actual site consumption variance (+8.3% DC cable)' }],
  },
];

export const SEED_BOM_RECORDS: BomRecord[] = [
  {
    id: 'bom-1',
    bomNumber: 'BOM-INV-25K',
    name: '25kW Inverter Installation Kit BOM',
    equipmentCode: 'EQ-INV-25',
    equipmentName: 'Growatt MID 25KTL3-X',
    assemblyInfo: 'Wall-mounted shaded inverter station with AC/DC protection & telemetry',
    version: 'v2.1',
    effectiveDate: '2026-04-01',
    status: 'Active',
    updatedAt: '2026-12-10',
    components: [
      { id: 'bc-1', parentAssembly: 'DC Input Side', materialSku: 'MAT-CAB-DC4', materialName: 'DC Solar Cable 4 sq.mm (UV)', specs: '1.5kV DC, tinned Cu', plannedQty: 240, actualQty: 256, uomCode: 'MTR', level: 1 },
      { id: 'bc-2', parentAssembly: 'DC Input Side', materialSku: 'MAT-CON-MC4', materialName: 'MC4 Solar Plug Connector Pair', specs: '1500V IP68', plannedQty: 20, actualQty: 22, uomCode: 'SET', level: 2 },
      { id: 'bc-3', parentAssembly: 'AC Output & Protection', materialSku: 'MAT-CB-MCCB63', materialName: 'MCCB 4-Pole 63A 25kA', specs: '415V AC thermal-mag', plannedQty: 1, actualQty: 1, uomCode: 'NOS', level: 1 },
      { id: 'bc-4', parentAssembly: 'AC Output & Protection', materialSku: 'MAT-CAB-AC16', materialName: 'AC Armoured Cable 4C × 16 sq.mm', specs: 'XLPE IS 7098', plannedQty: 35, actualQty: 38, uomCode: 'MTR', level: 1 },
      { id: 'bc-5', parentAssembly: 'Spare & Safety Pack', materialSku: 'MAT-SPR-FUSE15', materialName: 'gPV String Fuse 15A 1000V', specs: '10×38mm spare pack', plannedQty: 6, actualQty: 6, uomCode: 'NOS', level: 2 },
      { id: 'bc-6', parentAssembly: 'Spare & Safety Pack', materialSku: 'MAT-SAF-SIGN', materialName: 'Solar HV Warning Signage Set', specs: 'Bilingual ACP', plannedQty: 1, actualQty: 1, uomCode: 'SET', level: 2 },
    ],
    history: [{ id: 'bmh-1', time: '2026-12-10 12:00', actor: 'Ramesh Krishnan', summary: 'Updated conduit & fuse pack counts for FY26-27' }],
  },
  {
    id: 'bom-2',
    bomNumber: 'BOM-MMS-25K',
    name: 'HDG Elevated Mounting Structure BOM (46 Modules)',
    equipmentCode: 'EQ-MMS-HDG',
    equipmentName: 'ENIL Elevated HDG Roof Structure',
    assemblyInfo: '6-table wind-rated school terrace array with chemical anchor base',
    version: 'v1.8',
    effectiveDate: '2026-04-01',
    status: 'Active',
    updatedAt: '2026-12-04',
    components: [
      { id: 'bc-7', parentAssembly: 'Module Framing', materialSku: 'MAT-MMS-RAIL', materialName: 'Anodised Al PV Rail 4.2m', specs: '6005-T5, 15µm', plannedQty: 28, actualQty: 28, uomCode: 'PCS', level: 1 },
      { id: 'bc-8', parentAssembly: 'Cable Routing', materialSku: 'MAT-ACC-CONDUIT', materialName: 'HDPE UV Conduit Pipe 32mm', specs: 'IS 9537 UV', plannedQty: 90, actualQty: 96, uomCode: 'MTR', level: 1 },
      { id: 'bc-9', parentAssembly: 'Structure Earthing', materialSku: 'MAT-ERT-BF25', materialName: 'Bentonite Backfill Compound', specs: '25kg bags', plannedQty: 75, actualQty: 75, uomCode: 'KG', level: 2 },
    ],
    history: [{ id: 'bmh-2', time: '2026-12-04 10:30', actor: 'Dr. Sundar V', summary: 'Validated clamp torque sheet & earthing continuity BOM' }],
  },
  {
    id: 'bom-3',
    bomNumber: 'BOM-SCADA-PRO',
    name: 'SCADA Edge Monitoring Node BOM',
    equipmentCode: 'EQ-GW-SCADA',
    equipmentName: 'ENIL IoT 4G SCADA Gateway Pro',
    assemblyInfo: 'Complete site telemetry kit with dual-carrier M2M eSIM and protection',
    version: 'v1.3',
    effectiveDate: '2026-07-01',
    status: 'Active',
    updatedAt: '2026-12-19',
    components: [
      { id: 'bc-10', parentAssembly: 'Connectivity', materialSku: 'MAT-MON-SIM', materialName: 'Industrial M2M Dual-Carrier 4G eSIM', specs: 'VPN APN', plannedQty: 1, actualQty: 1, uomCode: 'NOS', level: 1 },
      { id: 'bc-11', parentAssembly: 'Enclosure & Safety', materialSku: 'MAT-SAF-SIGN', materialName: 'Solar HV Warning Signage Set', specs: 'Panel placard', plannedQty: 1, actualQty: 1, uomCode: 'SET', level: 2 },
    ],
    history: [{ id: 'bmh-3', time: '2026-12-19 15:10', actor: 'Aishvarya S', summary: 'Added eSIM part code mapping' }],
  },
];

export function computeBoqTotals(boq: BoqRecord): {
  estimatedSubtotal: number;
  actualSubtotal: number;
  taxAmount: number;
  estimatedGrandTotal: number;
  actualGrandTotal: number;
  varianceAmount: number;
  variancePct: number;
} {
  const estimatedSubtotal = boq.items.reduce((acc, it) => acc + it.estimatedQty * it.unitRateInr, 0);
  const actualSubtotal = boq.items.reduce((acc, it) => acc + it.actualQty * it.unitRateInr, 0);
  const taxAmount = Math.round((estimatedSubtotal * boq.taxRatePct) / 100);
  const estimatedGrandTotal = estimatedSubtotal + taxAmount + boq.additionalChargesInr;
  const actualTax = Math.round((actualSubtotal * boq.taxRatePct) / 100);
  const actualGrandTotal = actualSubtotal + actualTax + boq.additionalChargesInr;
  const varianceAmount = actualGrandTotal - estimatedGrandTotal;
  const variancePct = estimatedGrandTotal > 0 ? Math.round((varianceAmount / estimatedGrandTotal) * 1000) / 10 : 0;
  return {
    estimatedSubtotal,
    actualSubtotal,
    taxAmount,
    estimatedGrandTotal,
    actualGrandTotal,
    varianceAmount,
    variancePct,
  };
}

export function computeBomSummary(bom: BomRecord): {
  totalLines: number;
  plannedUnits: number;
  actualUnits: number;
  varianceLines: number;
} {
  return {
    totalLines: bom.components.length,
    plannedUnits: bom.components.reduce((acc, c) => acc + c.plannedQty, 0),
    actualUnits: bom.components.reduce((acc, c) => acc + c.actualQty, 0),
    varianceLines: bom.components.filter((c) => c.actualQty !== c.plannedQty).length,
  };
}

export function convertUomValue(
  value: number,
  fromCode: string,
  toCode: string,
  uoms: UomRecord[]
): { ok: boolean; result?: number; error?: string } {
  if (!Number.isFinite(value)) return { ok: false, error: 'Enter a valid numeric value.' };
  const from = uoms.find((u) => u.code === fromCode);
  const to = uoms.find((u) => u.code === toCode);
  if (!from || !to) return { ok: false, error: 'Select valid source and target units.' };
  if (!from.enabled || !to.enabled) return { ok: false, error: 'Inactive units cannot be used for conversion.' };
  if (from.category !== to.category) {
    return {
      ok: false,
      error: `Incompatible unit conversion blocked: cannot convert ${from.category} (${from.symbol}) to ${to.category} (${to.symbol}).`,
    };
  }
  if (from.baseUnitCode !== to.baseUnitCode) {
    return {
      ok: false,
      error: `Incompatible dimension blocked: ${from.name} (${from.baseUnitCode}) and ${to.name} (${to.baseUnitCode}) do not share a base unit.`,
    };
  }
  const inBase = value * from.conversionFactorToBase;
  const converted = inBase / to.conversionFactorToBase;
  return { ok: true, result: Math.round(converted * 100000) / 100000 };
}

function makeIndianPeriods(startYear: number, statuses: ('Open' | 'Closed' | 'Upcoming')[]): FinancialPeriod[] {
  const y1 = startYear;
  const y2 = startYear + 1;
  return [
    { id: `fp-${y1}-q1`, label: `Q1 FY${y1}-${String(y2).slice(-2)} (Apr–Jun)`, quarter: 'Q1', startDate: `${y1}-04-01`, endDate: `${y1}-06-30`, status: statuses[0], reportingLocked: statuses[0] === 'Closed' },
    { id: `fp-${y1}-q2`, label: `Q2 FY${y1}-${String(y2).slice(-2)} (Jul–Sep)`, quarter: 'Q2', startDate: `${y1}-07-01`, endDate: `${y1}-09-30`, status: statuses[1], reportingLocked: statuses[1] === 'Closed' },
    { id: `fp-${y1}-q3`, label: `Q3 FY${y1}-${String(y2).slice(-2)} (Oct–Dec)`, quarter: 'Q3', startDate: `${y1}-10-01`, endDate: `${y1}-12-31`, status: statuses[2], reportingLocked: statuses[2] === 'Closed' },
    { id: `fp-${y1}-q4`, label: `Q4 FY${y1}-${String(y2).slice(-2)} (Jan–Mar)`, quarter: 'Q4', startDate: `${y2}-01-01`, endDate: `${y2}-03-31`, status: statuses[3], reportingLocked: statuses[3] === 'Closed' },
  ];
}

export const SEED_FINANCIAL_YEARS: FinancialYearRecord[] = [
  {
    id: 'fy-2024-25',
    name: 'FY 2024-25',
    startDate: '2024-04-01',
    endDate: '2025-03-31',
    calendarPattern: 'Indian FY (Apr–Mar)',
    isCurrent: false,
    status: 'Closed',
    periods: makeIndianPeriods(2024, ['Closed', 'Closed', 'Closed', 'Closed']),
    history: [{ id: 'fyh-1', time: '2025-04-12 18:00', actor: 'Deepa Lakshmi', summary: 'Year-end audit completed and FY 2024-25 closed & locked' }],
  },
  {
    id: 'fy-2025-26',
    name: 'FY 2025-26',
    startDate: '2025-04-01',
    endDate: '2026-03-31',
    calendarPattern: 'Indian FY (Apr–Mar)',
    isCurrent: false,
    status: 'Closed',
    periods: makeIndianPeriods(2025, ['Closed', 'Closed', 'Closed', 'Closed']),
    history: [{ id: 'fyh-2', time: '2026-04-15 17:30', actor: 'Deepa Lakshmi', summary: 'Statutory reconciliation closed FY 2025-26' }],
  },
  {
    id: 'fy-2026-27',
    name: 'FY 2026-27',
    startDate: '2026-04-01',
    endDate: '2027-03-31',
    calendarPattern: 'Indian FY (Apr–Mar)',
    isCurrent: true,
    status: 'Active',
    periods: makeIndianPeriods(2026, ['Closed', 'Closed', 'Open', 'Upcoming']),
    history: [
      { id: 'fyh-3', time: '2026-10-08 14:20', actor: 'Aishvarya S', summary: 'Locked Q2 reporting period post finance sign-off' },
      { id: 'fyh-4', time: '2026-04-01 09:00', actor: 'Aishvarya S', summary: 'Activated Indian FY 2026-27 (1 Apr 2026 – 31 Mar 2027)' },
    ],
  },
  {
    id: 'fy-2027-28',
    name: 'FY 2027-28',
    startDate: '2027-04-01',
    endDate: '2028-03-31',
    calendarPattern: 'Indian FY (Apr–Mar)',
    isCurrent: false,
    status: 'Upcoming',
    periods: makeIndianPeriods(2027, ['Upcoming', 'Upcoming', 'Upcoming', 'Upcoming']),
    history: [{ id: 'fyh-5', time: '2026-12-10 10:00', actor: 'Aishvarya S', summary: 'Pre-configured upcoming Indian Financial Year' }],
  },
];

export function canModifyFinancialPeriod(
  fy: FinancialYearRecord,
  periodId: string,
  hasControlledWorkflowApproval: boolean
): { allowed: boolean; reason?: string } {
  const period = fy.periods.find((p) => p.id === periodId);
  if (!period) return { allowed: false, reason: 'Financial period not found.' };
  if ((fy.status === 'Closed' || period.status === 'Closed') && !hasControlledWorkflowApproval) {
    return {
      allowed: false,
      reason: `Closed period "${period.label}" is protected. Complete a controlled administrative reopen request with justification first.`,
    };
  }
  return { allowed: true };
}

export const SEED_NOTIFICATION_CHANNELS: NotificationChannelConfig[] = [
  { id: 'in_app', label: 'In-App Notifications', enabled: true, integrationStatus: 'Simulated (Local UI)', providerNote: 'Renders inside portal notification trays; no external server connected.' },
  { id: 'email', label: 'Email Notifications', enabled: true, integrationStatus: 'Not Connected', providerNote: 'SMTP / SendGrid relay not configured in this UI prototype.' },
  { id: 'sms', label: 'SMS Notifications', enabled: true, integrationStatus: 'Not Connected', providerNote: 'DLT / SMS gateway integration pending production provisioning.' },
  { id: 'whatsapp', label: 'WhatsApp Notifications', enabled: false, integrationStatus: 'Sandbox Ready', providerNote: 'Template preview available; WhatsApp Business API not connected.' },
];

export const SEED_NOTIFICATION_RULES: NotificationRule[] = NOTIFICATION_CATEGORIES.map((category, idx) => {
  const critical = ['Critical IoT alerts', 'Approval requests', 'Account activation'].includes(category);
  const channels: ('in_app' | 'email' | 'sms' | 'whatsapp')[] =
    category === 'Critical IoT alerts'
      ? ['in_app', 'email', 'sms']
      : critical
      ? ['in_app', 'email']
      : idx % 3 === 0
      ? ['in_app', 'email', 'whatsapp']
      : ['in_app', 'email'];
  return {
    id: `nr-${idx + 1}`,
    category,
    eventTrigger: `On ${category.toLowerCase()} state change`,
    channels,
    recipientRoles:
      category.includes('IoT')
        ? ['IOT_ENG', 'REGIONAL_MGR', 'FIELD_TECH']
        : category.includes('Billing') || category.includes('Procurement')
        ? ['FIN_APPROVER', 'PROCUREMENT_MGR', 'GOV_AUTHORITY']
        : category.includes('Access') || category.includes('registration') || category.includes('activation')
        ? ['SUPER_ADMIN', 'REGIONAL_MGR']
        : ['PROJECT_MGR', 'DISTRICT_MGR', 'SCHOOL_ADMIN'],
    priority: category === 'Critical IoT alerts' ? 'Critical' : critical ? 'High' : idx % 2 === 0 ? 'Medium' : 'Low',
    reminderIntervalHrs: critical ? 4 : 24,
    escalationRule: critical ? 'Escalate to Regional Manager after 4h unresolved' : 'Remind assigned owner after 24h',
    templateSubject: `[ENIL] {{category}}: {{record_code}} requires attention`,
    templateBody: `Hello {{recipient_name}},\n\nA ${category.toLowerCase()} event was triggered for {{school_name}} ({{record_code}}).\nPriority: {{priority}}\nAssigned Portal: {{portal_name}}\n\nNote: This is a template preview generated in the UI configuration console.`,
    enabled: category !== 'Document expiry' || true,
  };
});

export const SEED_NOTIFICATION_HISTORY: NotificationLogEntry[] = [
  { id: 'nl-1', time: '2026-12-29 01:05', category: 'Critical IoT alerts', channel: 'In-App', recipient: 'IoT Engineering Queue', subject: '[ENIL] Inverter offline at SCH-MDU-008', status: 'Queued (Demo)' },
  { id: 'nl-2', time: '2026-12-28 22:40', category: 'Approval requests', channel: 'Email', recipient: 'aishvarya.satheeshkumar@gmail.com', subject: '[ENIL] Access Request AR-2026-01 awaiting review', status: 'Previewed' },
  { id: 'nl-3', time: '2026-12-28 18:12', category: 'Warranty expiry', channel: 'WhatsApp', recipient: 'Regional Managers', subject: '[ENIL] 3 inverters approaching 30-day check', status: 'Disabled Channel' },
  { id: 'nl-4', time: '2026-12-28 15:00', category: 'Billing and payment updates', channel: 'SMS', recipient: 'Finance Approver', subject: '[ENIL] Invoice INV-409 queued for review', status: 'Previewed' },
];

export function renderNotificationPreview(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}

export const SEED_APPROVAL_WORKFLOWS: ApprovalWorkflow[] = [
  {
    id: 'wf-payment',
    code: 'WF-PAY-001',
    name: 'Contractor Billing & Payment Approval Pipeline',
    module: 'Finance & Billing',
    category: 'Payment approval',
    version: 'v3.0',
    active: true,
    rejectionRule: 'Return to submitting contractor with mandatory discrepancy notes; locks previous snapshot.',
    resubmissionRule: 'Allows resubmission as v+1 draft preserving immutable rejection trail.',
    projectSpecificOnly: false,
    updatedAt: '2026-12-18',
    stages: [
      { id: 'st-1', order: 1, stageName: 'Subcontractor Submission', roleCode: 'SUBCONTRACTOR', roleLabel: 'Subcontractor', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 24, geoScope: 'School', allowDelegation: false, allowSelfApproval: false },
      { id: 'st-2', order: 2, stageName: 'Main Contractor Verification', roleCode: 'MAIN_CONTRACTOR', roleLabel: 'Main Contractor', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 24, geoScope: 'District', allowDelegation: true, allowSelfApproval: false },
      { id: 'st-3', order: 3, stageName: 'District Verification', roleCode: 'DISTRICT_MGR', roleLabel: 'District Manager', minThresholdInr: 50000, maxThresholdInr: null, escalationHours: 36, geoScope: 'District', allowDelegation: true, allowSelfApproval: false },
      { id: 'st-4', order: 4, stageName: 'Regional Verification', roleCode: 'REGIONAL_MGR', roleLabel: 'Regional Manager', minThresholdInr: 250000, maxThresholdInr: null, escalationHours: 48, geoScope: 'Regional', allowDelegation: true, allowSelfApproval: false },
      { id: 'st-5', order: 5, stageName: 'Government Approval', roleCode: 'GOV_AUTHORITY', roleLabel: 'Government Authority', minThresholdInr: 500000, maxThresholdInr: null, escalationHours: 72, geoScope: 'State / HQ', allowDelegation: false, allowSelfApproval: false },
      { id: 'st-6', order: 6, stageName: 'Finance Processing', roleCode: 'FIN_APPROVER', roleLabel: 'Finance Manager', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 24, geoScope: 'State / HQ', allowDelegation: false, allowSelfApproval: false },
      { id: 'st-7', order: 7, stageName: 'Payment Completion', roleCode: 'CEO_DIRECTOR', roleLabel: 'CFO / Finance Ledger', minThresholdInr: 1000000, maxThresholdInr: null, escalationHours: 48, geoScope: 'State / HQ', allowDelegation: false, allowSelfApproval: false },
    ],
    history: [{ id: 'wfh-1', time: '2026-12-18 11:20', actor: 'Aishvarya S', summary: 'Enforced mandatory District Verification above ₹50,000' }],
  },
  ...WORKFLOW_CATEGORIES.filter((c) => c !== 'Payment approval').map((cat, idx) => ({
    id: `wf-std-${idx + 2}`,
    code: `WF-${cat.slice(0, 3).toUpperCase()}-${String(idx + 2).padStart(3, '0')}`,
    name: `${cat.replace(/\b\w/g, (m) => m.toUpperCase())} Workflow`,
    module:
      cat.includes('Survey') || cat.includes('Installation')
        ? 'Field Execution'
        : cat.includes('Material') || cat.includes('Procurement')
        ? 'Procurement & Warehouse'
        : cat.includes('Maintenance')
        ? 'O&M Maintenance'
        : cat.includes('Quality') || cat.includes('Commissioning')
        ? 'QA & Commissioning'
        : 'Governance & Billing',
    category: cat,
    version: 'v1.4',
    active: true,
    rejectionRule: 'Reject with mandatory justification comment.',
    resubmissionRule: 'Re-enter Stage 1 as revised submission.',
    projectSpecificOnly: idx % 4 === 0,
    updatedAt: '2026-12-10',
    stages: [
      { id: `ws-${idx}-1`, order: 1, stageName: 'Submission & Checklist', roleCode: 'FIELD_TECH', roleLabel: 'Submitting Engineer', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 24, geoScope: 'School' as const, allowDelegation: false, allowSelfApproval: false },
      { id: `ws-${idx}-2`, order: 2, stageName: 'Technical / Operational Review', roleCode: 'DISTRICT_MGR', roleLabel: 'District Manager', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 36, geoScope: 'District' as const, allowDelegation: true, allowSelfApproval: false },
      { id: `ws-${idx}-3`, order: 3, stageName: 'Final Authorised Sign-Off', roleCode: cat.includes('Government') ? 'GOV_AUTHORITY' : 'COMM_ENGINEER', roleLabel: cat.includes('Government') ? 'Government Authority' : 'Authorised Commissioning Eng.', minThresholdInr: 0, maxThresholdInr: null, escalationHours: 48, geoScope: 'Regional' as const, allowDelegation: false, allowSelfApproval: false },
    ],
    history: [{ id: `wfh-${idx + 2}`, time: '2026-12-10 09:00', actor: 'Aishvarya S', summary: 'Initialized standard multi-stage workflow (no self-approval)' }],
  })),
];

export function validateWorkflowNoSelfApproval(workflow: ApprovalWorkflow): { valid: boolean; error?: string } {
  const violating = workflow.stages.find((s) => s.allowSelfApproval);
  if (violating) {
    return {
      valid: false,
      error: `Policy violation: Stage "${violating.stageName}" cannot enable self-approval.`,
    };
  }
  const hasSuperAdminBusinessApprove = workflow.stages.some(
    (s) => s.roleCode === 'SUPER_ADMIN' && workflow.category !== 'Access requests'
  );
  if (hasSuperAdminBusinessApprove) {
    return {
      valid: false,
      error: 'Policy violation: Super Administrator cannot act as a business approver stage.',
    };
  }
  return { valid: true };
}

export const SEED_DOCUMENT_TEMPLATES: DocumentTemplateRecord[] = DOCUMENT_TEMPLATE_CATEGORIES.map((category, idx) => {
  const codePrefix = category.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase();
  return {
    id: `tpl-${idx + 1}`,
    code: `TPL-${codePrefix}-${String(idx + 1).padStart(2, '0')}`,
    name: `ENIL Standard ${category.replace(/s$/, '')}`,
    category,
    numberPattern: `ENIL/{{FY}}/${codePrefix}/{{SEQ_4}}`,
    headerText: 'ENIL Solar Infrastructure Pvt. Ltd. — Green Schools Rooftop Solar Mission',
    footerText: 'System-generated controlled template • Subject to ENIL Immutable Audit Policy • Guindy, Chennai',
    bodyContent: `This ${category.replace(/s$/, '').toLowerCase()} confirms the recorded details for {{school_name}} (UDISE: {{udise_code}}) in {{district_name}} district under project {{project_code}}.\n\nPlant Capacity: {{capacity_kw}} kWp | Reference Date: {{document_date}}\nPrepared By: {{prepared_by}} | Vendor / Contractor: {{partner_name}}\n\nSummary & Verification Notes:\nAll technical specifications, quantities, and compliance criteria follow the active ENIL Master Data baseline for {{FY}}.`,
    placeholders: ['{{FY}}', '{{SEQ_4}}', '{{school_name}}', '{{udise_code}}', '{{district_name}}', '{{project_code}}', '{{capacity_kw}}', '{{document_date}}', '{{prepared_by}}', '{{partner_name}}'],
    signatureLabels: ['Prepared By', 'Verified By (District / QA)', 'Authorised Approver'],
    approvalSectionEnabled: true,
    includeLogo: true,
    version: idx < 5 ? 'v2.2' : 'v1.5',
    active: true,
    updatedAt: `2026-12-${String((idx % 20) + 5).padStart(2, '0')}`,
    history: [{ id: `th-${idx + 1}`, time: '2026-12-12 10:15', actor: 'Aishvarya S', summary: `Published controlled layout v${idx < 5 ? '2.2' : '1.5'}` }],
  };
});

export function renderDocumentTemplatePreview(tpl: DocumentTemplateRecord, orgName: string): string {
  const sample: Record<string, string> = {
    FY: 'FY2026-27',
    SEQ_4: '0418',
    school_name: 'Govt. Higher Secondary School, Saidapet',
    udise_code: '33020100101',
    district_name: 'Chennai',
    project_code: 'ENIL-TN-P1',
    capacity_kw: '45',
    document_date: '29/12/2026',
    prepared_by: 'Dr. Sundar V (ENIL-022)',
    partner_name: 'Apex Solar EPC Pvt Ltd',
  };
  return tpl.bodyContent
    .replace(/ENIL Solar Infrastructure Pvt\. Ltd\./g, orgName)
    .replace(/\{\{(\w+)\}\}/g, (_, k) => sample[k] ?? `{{${k}}}`);
}

export const DEFAULT_EXTENDED_APP_SETTINGS: ExtendedAppSettings = {
  description: 'Centralised enterprise ERP and governance console for the Tamil Nadu & Andhra Pradesh Green Schools Rooftop Solar Mission.',
  contactEmail: 'admin@enilsolar.org',
  contactPhone: '+91 44 2815 4400',
  address: 'No. 42, Guindy Industrial Estate, Chennai – 600032, Tamil Nadu',
  website: 'https://enilsolar.org',
  logoLabel: 'ENIL',
  sidebarCompact: false,
  density: 'Comfortable',
  timeZone: 'Asia/Kolkata (IST +05:30)',
  numberFormat: 'Indian (1,23,456.00)',
  projectNumberFormat: 'ENIL-{{STATE}}-P{{SEQ}}',
  schoolIdFormat: 'SCH-{{DIST}}-{{SEQ_3}}',
  equipmentIdFormat: 'EQ-{{CAT}}-{{CODE}}',
  workflowStrictMode: true,
  defaultNotificationPriority: 'Medium',
  passwordMinLength: 10,
  passwordRequireSpecial: true,
  passwordExpiryDays: 90,
  sessionTimeoutMins: 30,
  mfaRecommended: true,
  ipAllowlistEnabled: false,
};

export const SEED_BULK_JOBS: BulkDataJobRecord[] = [
  { id: 'bj-1', time: '2026-12-27 16:12', actor: 'Aishvarya S', direction: 'Import', entity: 'Materials', format: 'CSV', totalRows: 48, successRows: 46, failedRows: 2, status: 'Partial', notes: '2 duplicate SKUs flagged and skipped' },
  { id: 'bj-2', time: '2026-12-24 11:05', actor: 'Dr. Sundar V', direction: 'Export', entity: 'Equipment Catalog', format: 'Excel', totalRows: 12, successRows: 12, failedRows: 0, status: 'Completed', notes: 'Included warranty & OEM columns' },
  { id: 'bj-3', time: '2026-12-20 09:42', actor: 'Aishvarya S', direction: 'Import', entity: 'Schools (UDISE)', format: 'CSV', totalRows: 120, successRows: 118, failedRows: 2, status: 'Partial', notes: '2 invalid 11-digit UDISE codes rejected' },
  { id: 'bj-4', time: '2026-12-18 17:30', actor: 'Deepa Lakshmi', direction: 'Export', entity: 'BOQ Templates', format: 'PDF', totalRows: 3, successRows: 3, failedRows: 0, status: 'Completed', notes: 'FY26-27 approved baseline archive' },
];

export interface BulkValidationRow {
  rowNum: number;
  code: string;
  name: string;
  category: string;
  extra: string;
  status: 'Valid' | 'Duplicate' | 'Invalid';
  issues: string[];
}

export function validateBulkMasterCsv(
  rawCsv: string,
  existingCodes: string[],
  validCategories?: string[]
): BulkValidationRow[] {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const startIdx = /code|sku/i.test(lines[0]) && /name/i.test(lines[0]) ? 1 : 0;
  const existing = new Set(existingCodes.map((c) => c.toUpperCase()));
  const seen = new Set<string>();

  return lines.slice(startIdx).map((line, i) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const [code = '', name = '', category = '', extra = ''] = cols;
    const upperCode = code.toUpperCase();
    const issues: string[] = [];

    if (!code) issues.push('Missing code/SKU');
    if (!name) issues.push('Missing record name');
    if (!category) issues.push('Missing category');
    if (category && validCategories && validCategories.length > 0) {
      const matched = validCategories.some((c) => c.toLowerCase() === category.toLowerCase());
      if (!matched) issues.push(`Unrecognised category "${category}"`);
    }

    let status: BulkValidationRow['status'] = 'Valid';
    if (upperCode && existing.has(upperCode)) {
      issues.push('Already exists in master registry');
      status = 'Duplicate';
    } else if (upperCode && seen.has(upperCode)) {
      issues.push('Duplicate code within uploaded file');
      status = 'Duplicate';
    }
    if (upperCode) seen.add(upperCode);
    if (issues.some((m) => m.startsWith('Missing') || m.startsWith('Unrecognised'))) {
      status = 'Invalid';
    }

    return {
      rowNum: i + 1 + startIdx,
      code: upperCode,
      name,
      category,
      extra,
      status,
      issues,
    };
  });
}

export interface GlobalSearchResultItem {
  id: string;
  category:
    | 'Users'
    | 'Employees'
    | 'Departments'
    | 'Designations'
    | 'Zones'
    | 'Regional Offices'
    | 'Districts'
    | 'Schools'
    | 'Contractors'
    | 'Subcontractors'
    | 'Vendors'
    | 'OEMs'
    | 'Equipment'
    | 'Materials'
    | 'Projects'
    | 'Documents'
    | 'Purchase Orders';
  code: string;
  title: string;
  subtitle: string;
  status: string;
  geoZoneId?: string;
  targetSection: SuperAdminState extends never ? never : string;
}

export function runGlobalSearch(
  state: SuperAdminState,
  allSchools: SchoolRecord[],
  query: string,
  filters: {
    category?: string;
    status?: string;
    zoneId?: string;
    allowedZoneIds?: string[]; // enforces RBAC geo restriction
  }
): GlobalSearchResultItem[] {
  const q = query.trim().toLowerCase();
  const items: GlobalSearchResultItem[] = [];

  for (const u of state.users) {
    items.push({ id: u.id, category: 'Users', code: u.empId, title: u.name, subtitle: u.email, status: u.status, geoZoneId: u.zoneIds[0], targetSection: 'users-all' });
  }
  for (const e of state.employees || []) {
    items.push({ id: e.id, category: 'Employees', code: e.empId, title: e.fullName, subtitle: `${e.email} • ${e.workLocation}`, status: e.status, geoZoneId: e.zoneIds[0], targetSection: 'org-employees' });
  }
  for (const d of state.departments) {
    items.push({ id: d.id, category: 'Departments', code: d.code, title: d.name, subtitle: `Head: ${d.head || 'Unassigned'}`, status: d.enabled === false ? 'Inactive' : 'Active', targetSection: 'org-departments' });
  }
  for (const g of state.designations) {
    items.push({ id: g.id, category: 'Designations', code: g.code, title: g.name, subtitle: g.level, status: g.enabled === false ? 'Inactive' : 'Active', targetSection: 'org-designations' });
  }
  for (const z of state.zones) {
    items.push({ id: z.id, category: 'Zones', code: z.code, title: z.name, subtitle: `Manager: ${z.regionalManager}`, status: z.enabled === false ? 'Inactive' : 'Active', geoZoneId: z.id, targetSection: 'org-zones' });
  }
  for (const ro of state.regionalOffices || []) {
    items.push({ id: ro.id, category: 'Regional Offices', code: ro.code, title: ro.name, subtitle: `${ro.city}, ${ro.state}`, status: ro.enabled ? 'Active' : 'Inactive', geoZoneId: ro.zoneId, targetSection: 'org-regional-offices' });
  }
  for (const dt of state.districts) {
    items.push({ id: dt.id, category: 'Districts', code: dt.code, title: dt.name, subtitle: `HQ: ${dt.headquarters || dt.name}`, status: dt.enabled === false ? 'Inactive' : 'Active', geoZoneId: dt.zoneId, targetSection: 'org-districts' });
  }
  // Cap school scan sample to keep search instant while covering custom + first 500 schools matching query
  const matchingSchools = allSchools.filter(
    (s) =>
      !q ||
      s.code.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.udiseCode.toLowerCase().includes(q)
  ).slice(0, 40);
  for (const s of matchingSchools) {
    items.push({ id: s.id, category: 'Schools', code: s.code, title: s.name, subtitle: `UDISE: ${s.udiseCode || 'Unmapped'} • ${s.solarCapacityKw} kWp`, status: s.enabled ? 'Active' : 'Inactive', geoZoneId: s.zoneId, targetSection: 'org-schools' });
  }
  for (const c of state.contractorProfiles || []) {
    items.push({ id: c.id, category: 'Contractors', code: c.code, title: c.name, subtitle: c.category, status: c.enabled ? 'Active' : 'Suspended', geoZoneId: c.assignedZoneIds[0], targetSection: 'master-contractors' });
  }
  for (const sc of state.subcontractorProfiles || []) {
    items.push({ id: sc.id, category: 'Subcontractors', code: sc.code, title: sc.name, subtitle: sc.specialisation, status: sc.enabled ? 'Active' : 'Suspended', targetSection: 'master-subcontractors' });
  }
  for (const v of state.vendorProfiles || []) {
    items.push({ id: v.id, category: 'Vendors', code: v.code, title: v.name, subtitle: `${v.category} • ${v.city}`, status: v.enabled ? 'Active' : 'Suspended', targetSection: 'master-suppliers' });
    for (const po of v.recentPos) {
      items.push({ id: po.id, category: 'Purchase Orders', code: po.poNumber, title: po.itemSummary, subtitle: `${v.name} • ${po.date}`, status: po.deliveryStatus, targetSection: 'master-suppliers' });
    }
  }
  for (const oem of state.oemProfiles || []) {
    items.push({ id: oem.id, category: 'OEMs', code: oem.oemId, title: oem.name, subtitle: `${oem.category} • ${oem.country}`, status: oem.enabled ? 'Active' : 'Inactive', targetSection: 'master-oems' });
  }
  for (const eq of state.equipmentCatalog || SEED_EQUIPMENT_CATALOG) {
    items.push({ id: eq.id, category: 'Equipment', code: eq.code, title: eq.name, subtitle: `${eq.category} • ${eq.ratedCapacity}`, status: eq.status, targetSection: 'master-equipment' });
  }
  for (const mt of state.materialCatalog || SEED_MATERIAL_CATALOG) {
    items.push({ id: mt.id, category: 'Materials', code: mt.sku, title: mt.name, subtitle: `${mt.category} • ${mt.warehouseRef}`, status: mt.status, targetSection: 'master-materials' });
  }
  for (const p of state.zoneProjects || []) {
    items.push({ id: p.id, category: 'Projects', code: p.code, title: p.name, subtitle: `${p.capacityKw} kWp • ${p.contractor}`, status: p.status, geoZoneId: p.zoneId, targetSection: 'org-zones' });
  }
  for (const t of state.documentTemplatesFull || SEED_DOCUMENT_TEMPLATES) {
    items.push({ id: t.id, category: 'Documents', code: t.code, title: t.name, subtitle: `${t.category} • ${t.version}`, status: t.active ? 'Active' : 'Inactive', targetSection: 'config-doc-templates' });
  }

  const allowedSet =
    filters.allowedZoneIds && !filters.allowedZoneIds.includes('ALL')
      ? new Set(filters.allowedZoneIds)
      : null;

  return items.filter((item) => {
    if (allowedSet && item.geoZoneId && item.geoZoneId !== 'ALL' && !allowedSet.has(item.geoZoneId)) {
      return false;
    }
    if (filters.category && filters.category !== 'All' && item.category !== filters.category) return false;
    if (filters.status && filters.status !== 'All' && item.status.toLowerCase() !== filters.status.toLowerCase()) return false;
    if (filters.zoneId && filters.zoneId !== 'All' && item.geoZoneId && item.geoZoneId !== 'ALL' && item.geoZoneId !== filters.zoneId) return false;
    if (!q) return true;
    return (
      item.code.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export function getUomCategories(): UomCategory[] {
  return ['Quantity', 'Length', 'Weight', 'Electrical', 'Area'];
}
