import { AppDataset } from './types';

export const AUTHORIZED_OPS_EMAILS = [
  'navovianext@gmail.com',
];

export const DEMO_TEST_MOBILE = '9118409672';
export const DEMO_TEST_PASSWORD = 'devi123';

export const VIRTUAL_DEMO_DATASET: AppDataset = {
  riders: {
    '9118409672': {
      mobile: '9118409672',
      name: 'Devi Demo Rider',
      bikeId: 'HR-26-EV-4092',
      zone: 'Cyber City',
      vehicleAllotmentDays: 2,
      breakdownCount: 1,
      pastBreakdowns: [
        {
          ticketId: 'RSA-8812',
          date: '14 Nov 2026',
          issue: 'Throttle sensor drop near DLF Phase 2 Rapid Metro',
          zone: 'Cyber City',
          resolution: 'Replaced Hall coupler & recalibrated controller',
        },
      ],
    },
  },
  fieldManagers: [
    {
      id: 'FM-101',
      name: 'Devi Field Manager (Demo)',
      mobile: '9118409672',
      zone: 'Cyber City',
      password: 'devi123',
      requireFirstTimeSetup: false,
      createdAt: '01 Oct 2026',
    },
  ],
  technicians: [
    {
      id: 'TECH-201',
      name: 'Devi Technician (Demo)',
      mobile: '9118409672',
      zone: 'Cyber City',
      maxTicketLimit: 3,
      password: 'devi123',
      requireFirstTimeSetup: false,
      ratingAvg: 4.9,
      ratingCount: 34,
      distanceKm: 1.1,
      createdAt: '01 Oct 2026',
    },
  ],
  tickets: [
    {
      id: 'RSA-9032',
      createdAt: '25 mins ago',
      updatedAt: '5 mins ago',
      riderMobile: '9118409672',
      riderName: 'Devi Demo Rider',
      bikeId: 'HR-26-EV-4092',
      batterySerialId: 'BAT-GGN-8850-LFP',
      zone: 'Cyber City',
      vehicleAllotmentDays: 2, // Under 3 days allotment -> defaults to ₹0 cost
      gpsLocation: {
        lat: 28.4902,
        lng: 77.0911,
        address: 'Sikanderpur Metro Underpass Exit, MG Road, Gurugram',
      },
      videoFileName: 'sikanderpur_brake_jam.mp4',
      issueSummary: 'Front CBS drum brake caliper jammed after waterlogging patch',
      status: 'WORK_IN_PROGRESS',
      batteryVerificationResult: 'BATTERY_OK_TECH_ASSIGNED',
      verifiedByFieldManagerId: 'FM-101',
      verifiedByFieldManagerName: 'Devi Field Manager (Demo)',
      assignedTechId: 'TECH-201',
      assignedTechName: 'Devi Technician (Demo)',
      assignedTechMobile: '9118409672',
      queueOrder: 1,
      etaMinutes: 15,
      etaSelectedAt: '15 mins ago',
      workStartedAt: '5 mins ago',
      repairChargeAmount: 0,
    },
    {
      id: 'RSA-9041',
      createdAt: '10 mins ago',
      updatedAt: '10 mins ago',
      riderMobile: '9118409672',
      riderName: 'Devi Demo Rider',
      bikeId: 'HR-26-EV-4092',
      batterySerialId: 'BAT-GGN-9921-LFP',
      zone: 'Cyber City',
      vehicleAllotmentDays: 10, // 10 days ago allotment -> standard ₹240 cost
      gpsLocation: {
        lat: 28.495,
        lng: 77.0895,
        address: 'DLF Cyber Hub Gate 3, NH-48 Service Lane, Gurugram',
      },
      videoFileName: 'cyberhub_motor_cutoff_clip.mp4',
      issueSummary: 'Dash display blinking ERR-04, rear wheel locked near Cyber Hub Gate 3',
      status: 'NEW_PENDING_BATTERY_CHECK',
      repairChargeAmount: 240,
    },
  ],
};

export const INITIAL_LIVE_DATASET: AppDataset = {
  riders: {
    '9118409672': {
      mobile: '9118409672',
      name: 'Devi Demo Rider',
      bikeId: 'HR-26-EV-4092',
      zone: 'Cyber City',
      vehicleAllotmentDays: 2,
      breakdownCount: 1,
      pastBreakdowns: [
        {
          ticketId: 'LIVE-1001',
          date: '25 Nov 2026',
          issue: 'Periodic harness check at Cyber City Hub',
          zone: 'Cyber City',
          resolution: 'Connector cleaned and dielectric grease applied',
        },
      ],
    },
  },
  fieldManagers: [
    {
      id: 'FM-LIVE-01',
      name: 'Devi Field Manager (Demo)',
      mobile: '9118409672',
      zone: 'Cyber City',
      password: 'devi123',
      requireFirstTimeSetup: false,
      createdAt: '27 Nov 2026',
    },
  ],
  technicians: [
    {
      id: 'TECH-LIVE-01',
      name: 'Devi Technician (Demo)',
      mobile: '9118409672',
      zone: 'Cyber City',
      maxTicketLimit: 3,
      password: 'devi123',
      requireFirstTimeSetup: false,
      ratingAvg: 5.0,
      ratingCount: 12,
      distanceKm: 0.8,
      createdAt: '27 Nov 2026',
    },
  ],
  tickets: [
    {
      id: 'LIVE-2001',
      createdAt: '4 mins ago',
      updatedAt: '4 mins ago',
      riderMobile: '9118409672',
      riderName: 'Devi Demo Rider',
      bikeId: 'HR-26-EV-4092',
      batterySerialId: 'BAT-LIVE-701',
      zone: 'Cyber City',
      vehicleAllotmentDays: 2,
      gpsLocation: {
        lat: 28.4946,
        lng: 77.0887,
        address: 'Cyber City Rapid Metro Station Pillar 18, Gurugram',
      },
      videoFileName: 'live_breakdown_clip.mp4',
      issueSummary: 'Live SOS: Sudden power loss near Rapid Metro Pillar 18',
      status: 'NEW_PENDING_BATTERY_CHECK',
      repairChargeAmount: 0,
    },
  ],
};

export const GURUGRAM_ZONE_COORDS: Record<
  string,
  { lat: number; lng: number; landmark: string }
> = {
  'HUDA City Centre': {
    lat: 28.4595,
    lng: 77.0726,
    landmark: 'Millennium City Centre Metro Gate 2, Sector 29, Gurugram',
  },
  'Cyber City': {
    lat: 28.495,
    lng: 77.0895,
    landmark: 'DLF Cyber Hub Building 10B Service Lane, NH-48, Gurugram',
  },
  'Sector 52': {
    lat: 28.4368,
    lng: 77.0832,
    landmark: 'Ardee Mall Main Chowk, Wazirabad Road, Sector 52, Gurugram',
  },
  Manesar: {
    lat: 28.3588,
    lng: 76.9361,
    landmark: 'IMT Manesar Sector 1, NH-48 Hero Honda Flyover Exit, Gurugram',
  },
};
