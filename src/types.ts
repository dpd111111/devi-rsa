export type RouteZone = 'HUDA City Centre' | 'Cyber City' | 'Sector 52' | 'Manesar';

export const ROUTE_ZONES: RouteZone[] = [
  'HUDA City Centre',
  'Cyber City',
  'Sector 52',
  'Manesar',
];

export type PortalRole = 'sos' | 'ops' | 'field' | 'tech';

export type TicketStatus =
  | 'NEW_PENDING_BATTERY_CHECK'
  | 'BATTERY_SWAP_DISPATCHED'
  | 'ASSIGNED_TO_TECH'
  | 'TECH_EN_ROUTE'
  | 'WORK_IN_PROGRESS'
  | 'AWAITING_PAYMENT'
  | 'AWAITING_PHOTO'
  | 'AWAITING_TECH_RATING'
  | 'COMPLETED';

export interface RiderProfile {
  mobile: string;
  name: string;
  bikeId: string;
  zone: RouteZone;
  vehicleAllotmentDays?: number;
  breakdownCount: number;
  pastBreakdowns: {
    ticketId: string;
    date: string;
    issue: string;
    zone: RouteZone;
    resolution: string;
  }[];
}

export interface OnFieldManager {
  id: string;
  name: string;
  mobile: string;
  zone: RouteZone;
  password?: string;
  requireFirstTimeSetup: boolean;
  createdAt: string;
}

export interface Technician {
  id: string;
  name: string;
  mobile: string;
  zone: RouteZone;
  maxTicketLimit: number; // Always 3
  password?: string;
  requireFirstTimeSetup: boolean;
  ratingAvg: number;
  ratingCount: number;
  distanceKm: number; // Simulated live GPS proximity in zone for load balancing
  createdAt: string;
}

export interface RSATicket {
  id: string;
  createdAt: string;
  updatedAt: string;
  riderMobile: string;
  riderName: string;
  bikeId: string;
  batterySerialId: string;
  zone: RouteZone;
  vehicleAllotmentDays: number; // e.g., 2 days ago (<3 days = ₹0 default) vs 10 days ago
  gpsLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  videoFileName: string;
  videoPreviewUrl?: string;
  issueSummary: string;
  status: TicketStatus;
  batteryVerificationResult?: 'BATTERY_FAULTY_SWAP' | 'BATTERY_OK_TECH_ASSIGNED';
  verifiedByFieldManagerId?: string;
  verifiedByFieldManagerName?: string;
  assignedTechId?: string;
  assignedTechName?: string;
  assignedTechMobile?: string;
  queueOrder?: number;
  etaMinutes?: 15 | 30 | 45;
  etaSelectedAt?: string;
  workStartedAt?: string;
  workCompletedAt?: string;
  repairChargeAmount: number;
  zeroChargeReason?: string;
  below199Reason?: string;
  below199ProofPhotoUrl?: string;
  upiTransactionRef?: string;
  paymentCollectedAt?: string;
  repairPhotoDataUrl?: string;
  // Two-Way Ratings
  riderToTechRating?: {
    stars: number;
    feedback: string;
    ratedAt: string;
  };
  techToRiderRating?: {
    stars: number;
    feedback: string;
    ratedAt: string;
  };
}

export interface AppDataset {
  riders: Record<string, RiderProfile>;
  fieldManagers: OnFieldManager[];
  technicians: Technician[];
  tickets: RSATicket[];
}
