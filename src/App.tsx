/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldAlert, Radio, Users, Wrench, Zap } from 'lucide-react';
import {
  AppDataset,
  OnFieldManager,
  PortalRole,
  RouteZone,
  RSATicket,
  Technician,
} from './types';
import { VIRTUAL_DEMO_DATASET } from './mockData';
import { GovernanceModal } from './components/GovernanceModal';
import { RiderSosPortal } from './components/RiderSosPortal';
import { OpsManagerPortal } from './components/OpsManagerPortal';
import { FieldManagerPortal } from './components/FieldManagerPortal';
import { TechnicianPortal } from './components/TechnicianPortal';

export default function App() {
  // Active Portal Tab (/sos, /ops, /field, /tech)
  const [activePortal, setActivePortal] = useState<PortalRole>('sos');
  const [isGovernanceModalOpen, setIsGovernanceModalOpen] = useState(false);

  // Dummy Demo Mode dataset
  const [demoDataset, setDemoDataset] = useState<AppDataset>(VIRTUAL_DEMO_DATASET);

  // Real Authentication Sessions inside each protected portal
  const [opsEmail, setOpsEmail] = useState<string | null>(null);
  const [loggedInFieldManagerId, setLoggedInFieldManagerId] = useState<string | null>(null);
  const [loggedInTechId, setLoggedInTechId] = useState<string | null>(null);

  const activeDataset = demoDataset;
  const updateActiveDataset = (updater: (prev: AppDataset) => AppDataset) => {
    setDemoDataset(updater);
  };

  // Helper: Count active tickets assigned to a technician (strictly max 3)
  const getTechActiveCount = (techId: string, dataset: AppDataset = activeDataset) => {
    return dataset.tickets.filter(
      (t) =>
        t.assignedTechId === techId &&
        t.status !== 'COMPLETED' &&
        t.status !== 'BATTERY_SWAP_DISPATCHED'
    ).length;
  };

  // 1. RIDER SOS: Create Ticket & Auto-Update/Register Rider Profile
  const handleCreateSosTicket = (
    ticketData: {
      riderMobile: string;
      riderName: string;
      bikeId: string;
      batterySerialId: string;
      zone: RouteZone;
      gpsLocation: { lat: number; lng: number; address: string };
      videoFileName: string;
      videoPreviewUrl?: string;
      issueSummary: string;
    },
    isNewRider: boolean
  ): RSATicket => {
    const randomNum = Math.floor(9045 + Math.random() * 890);
    const existingRiderProfile = activeDataset.riders[ticketData.riderMobile];
    const allotmentDays = existingRiderProfile?.vehicleAllotmentDays ?? 2;
    const defaultCharge = allotmentDays < 3 ? 0 : 220;

    const newTicket: RSATicket = {
      id: `RSA-${randomNum}`,
      createdAt: 'Just now',
      updatedAt: 'Just now',
      riderMobile: ticketData.riderMobile,
      riderName: ticketData.riderName,
      bikeId: ticketData.bikeId,
      batterySerialId: ticketData.batterySerialId,
      zone: ticketData.zone,
      vehicleAllotmentDays: allotmentDays,
      gpsLocation: ticketData.gpsLocation,
      videoFileName: ticketData.videoFileName,
      videoPreviewUrl: ticketData.videoPreviewUrl,
      issueSummary: ticketData.issueSummary,
      status: 'NEW_PENDING_BATTERY_CHECK',
      repairChargeAmount: defaultCharge,
    };

    updateActiveDataset((prev) => {
      const existingRider = prev.riders[ticketData.riderMobile];
      const updatedRider = existingRider
        ? {
            ...existingRider,
            breakdownCount: existingRider.breakdownCount + 1,
          }
        : {
            mobile: ticketData.riderMobile,
            name: ticketData.riderName,
            bikeId: ticketData.bikeId,
            zone: ticketData.zone,
            vehicleAllotmentDays: 2,
            breakdownCount: 1,
            pastBreakdowns: [],
          };

      return {
        ...prev,
        riders: {
          ...prev.riders,
          [ticketData.riderMobile]: updatedRider,
        },
        tickets: [newTicket, ...prev.tickets],
      };
    });

    if (isNewRider) {
      // Automatically registered in dataset
    }
    return newTicket;
  };

  // 1B. RIDER SOS: Rate Technician after ticket completion
  const handleRiderRateTechnician = (ticketId: string, stars: number, feedback: string) => {
    updateActiveDataset((prev) => {
      const targetTicket = prev.tickets.find((t) => t.id === ticketId);
      const techId = targetTicket?.assignedTechId;

      const updatedTickets = prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              riderToTechRating: {
                stars,
                feedback,
                ratedAt: 'Just now',
              },
            }
          : t
      );

      const updatedTechnicians = prev.technicians.map((tech) => {
        if (tech.id !== techId) return tech;
        const totalScore = tech.ratingAvg * tech.ratingCount + stars;
        const newCount = tech.ratingCount + 1;
        return {
          ...tech,
          ratingAvg: Number((totalScore / newCount).toFixed(2)),
          ratingCount: newCount,
        };
      });

      return {
        ...prev,
        tickets: updatedTickets,
        technicians: updatedTechnicians,
      };
    });
  };

  // 2. OPERATIONS MANAGER: Team Management & Manual Override
  const handleAddFieldManager = (manager: Omit<OnFieldManager, 'id' | 'createdAt'>) => {
    updateActiveDataset((prev) => {
      const newFm: OnFieldManager = {
        ...manager,
        id: `FM-${105 + prev.fieldManagers.length}`,
        createdAt: 'Just now',
      };
      return {
        ...prev,
        fieldManagers: [...prev.fieldManagers, newFm],
      };
    });
  };

  const handleResetFieldManagerPassword = (managerId: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      fieldManagers: prev.fieldManagers.map((fm) =>
        fm.id === managerId
          ? { ...fm, password: undefined, requireFirstTimeSetup: true }
          : fm
      ),
    }));
    if (loggedInFieldManagerId === managerId) {
      setLoggedInFieldManagerId(null);
    }
  };

  const handleRemoveFieldManager = (managerId: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      fieldManagers: prev.fieldManagers.filter((fm) => fm.id !== managerId),
    }));
    if (loggedInFieldManagerId === managerId) {
      setLoggedInFieldManagerId(null);
    }
  };

  const handleAddTechnician = (
    tech: Omit<Technician, 'id' | 'createdAt' | 'ratingAvg' | 'ratingCount' | 'distanceKm'>
  ) => {
    updateActiveDataset((prev) => {
      const newTech: Technician = {
        ...tech,
        id: `TECH-${206 + prev.technicians.length}`,
        maxTicketLimit: 3,
        ratingAvg: 5.0,
        ratingCount: 1,
        distanceKm: Number((0.7 + Math.random() * 1.8).toFixed(1)),
        createdAt: 'Just now',
      };
      return {
        ...prev,
        technicians: [...prev.technicians, newTech],
      };
    });
  };

  const handleResetTechnicianPassword = (techId: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      technicians: prev.technicians.map((t) =>
        t.id === techId ? { ...t, password: undefined, requireFirstTimeSetup: true } : t
      ),
    }));
    if (loggedInTechId === techId) {
      setLoggedInTechId(null);
    }
  };

  const handleRemoveTechnician = (techId: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      technicians: prev.technicians.filter((t) => t.id !== techId),
    }));
    if (loggedInTechId === techId) {
      setLoggedInTechId(null);
    }
  };

  const handleManualOverrideAssign = (
    ticketId: string,
    techId: string
  ): { ok: boolean; message: string } => {
    const targetTech = activeDataset.technicians.find((t) => t.id === techId);
    if (!targetTech) {
      return { ok: false, message: 'Technician not found.' };
    }
    const currentLoad = getTechActiveCount(techId);
    if (currentLoad >= targetTech.maxTicketLimit) {
      return {
        ok: false,
        message: `Cannot assign to ${targetTech.name}: Max Ticket Limit (${targetTech.maxTicketLimit}/3) reached.`,
      };
    }

    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status:
                t.status === 'NEW_PENDING_BATTERY_CHECK' ? 'ASSIGNED_TO_TECH' : t.status,
              batteryVerificationResult: 'BATTERY_OK_TECH_ASSIGNED',
              assignedTechId: targetTech.id,
              assignedTechName: targetTech.name,
              assignedTechMobile: targetTech.mobile,
              queueOrder: currentLoad + 1,
            }
          : t
      ),
    }));

    return {
      ok: true,
      message: `Manual Override: Ticket ${ticketId} assigned to ${targetTech.name} (${targetTech.zone}) in Queue Slot #${
        currentLoad + 1
      }/3.`,
    };
  };

  // 3. ON-FIELD MANAGER: First-Time Password Setup & Battery Serial ID Verification
  const handleFieldManagerFirstTimePassword = (managerId: string, newPassword: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      fieldManagers: prev.fieldManagers.map((fm) =>
        fm.id === managerId
          ? { ...fm, password: newPassword, requireFirstTimeSetup: false }
          : fm
      ),
    }));
  };

  const handleVerifyBatteryFaultySwap = (ticketId: string, manager: OnFieldManager) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'BATTERY_SWAP_DISPATCHED',
              batteryVerificationResult: 'BATTERY_FAULTY_SWAP',
              verifiedByFieldManagerId: manager.id,
              verifiedByFieldManagerName: manager.name,
            }
          : t
      ),
    }));
  };

  const handleVerifyBatteryOkAutoAssign = (
    ticketId: string,
    manager: OnFieldManager
  ): { ok: boolean; message: string } => {
    const ticket = activeDataset.tickets.find((t) => t.id === ticketId);
    if (!ticket) return { ok: false, message: 'Ticket not found.' };

    const availableTechs = activeDataset.technicians
      .map((tech) => ({
        tech,
        activeLoad: getTechActiveCount(tech.id),
        sameZone: tech.zone === ticket.zone,
      }))
      .filter((item) => item.activeLoad < item.tech.maxTicketLimit);

    if (availableTechs.length === 0) {
      return {
        ok: false,
        message: `All technicians across Gurugram are currently at 3/3 max capacity. Wait for a slot to free up.`,
      };
    }

    availableTechs.sort((a, b) => {
      if (a.sameZone !== b.sameZone) return a.sameZone ? -1 : 1;
      if (a.activeLoad !== b.activeLoad) return a.activeLoad - b.activeLoad;
      return a.tech.distanceKm - b.tech.distanceKm;
    });

    const winner = availableTechs[0];
    const assignedQueueSlot = winner.activeLoad + 1;

    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'ASSIGNED_TO_TECH',
              batteryVerificationResult: 'BATTERY_OK_TECH_ASSIGNED',
              verifiedByFieldManagerId: manager.id,
              verifiedByFieldManagerName: manager.name,
              assignedTechId: winner.tech.id,
              assignedTechName: winner.tech.name,
              assignedTechMobile: winner.tech.mobile,
              queueOrder: assignedQueueSlot,
            }
          : t
      ),
    }));

    return {
      ok: true,
      message: `Battery ${ticket.batterySerialId} verified OK. Auto-assigned to ${
        winner.tech.name
      } (${winner.tech.zone}, ${winner.tech.distanceKm} km away) · Active Load ${assignedQueueSlot}/${
        winner.tech.maxTicketLimit
      }.`,
    };
  };

  // 4. TECHNICIAN PORTAL: First-Time Password Setup & 6-Step Sequential Execution
  const handleTechFirstTimePassword = (techId: string, newPassword: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      technicians: prev.technicians.map((t) =>
        t.id === techId ? { ...t, password: newPassword, requireFirstTimeSetup: false } : t
      ),
    }));
  };

  const handleStartTicketSelectEta = (ticketId: string, etaMinutes: 15 | 30 | 45) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'TECH_EN_ROUTE',
              etaMinutes,
              etaSelectedAt: 'Just now',
            }
          : t
      ),
    }));
  };

  const handleStartWork = (ticketId: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'WORK_IN_PROGRESS',
              workStartedAt: 'Just now',
            }
          : t
      ),
    }));
  };

  const handleUpdateTicketAllotmentDays = (ticketId: string, days: number) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              vehicleAllotmentDays: days,
              repairChargeAmount: days < 3 ? 0 : 240,
            }
          : t
      ),
    }));
  };

  const handleCompleteWorkGenerateQr = (
    ticketId: string,
    billingDetails: {
      finalAmount: number;
      zeroChargeReason?: string;
      below199Reason?: string;
      below199ProofPhotoUrl?: string;
    }
  ) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'AWAITING_PAYMENT',
              workCompletedAt: 'Just now',
              repairChargeAmount: billingDetails.finalAmount,
              zeroChargeReason: billingDetails.zeroChargeReason,
              below199Reason: billingDetails.below199Reason,
              below199ProofPhotoUrl: billingDetails.below199ProofPhotoUrl,
            }
          : t
      ),
    }));
  };

  const handleConfirmPaymentCollected = (ticketId: string) => {
    const upiRef = `UPI/${Math.floor(400000000000 + Math.random() * 500000000000)}/DEVIRSA`;
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'AWAITING_PHOTO',
              upiTransactionRef: upiRef,
              paymentCollectedAt: 'Just now',
            }
          : t
      ),
    }));
  };

  const handleSubmitLiveRepairPhoto = (ticketId: string, photoDataUrl: string) => {
    updateActiveDataset((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: 'Just now',
              status: 'AWAITING_TECH_RATING',
              repairPhotoDataUrl: photoDataUrl,
            }
          : t
      ),
    }));
  };

  const handleRateRiderAndCloseTicket = (
    ticketId: string,
    stars: number,
    feedback: string
  ) => {
    updateActiveDataset((prev) => {
      const closingTicket = prev.tickets.find((t) => t.id === ticketId);
      const techId = closingTicket?.assignedTechId;

      let nextQueueCounter = 1;
      const updatedTickets = prev.tickets.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            updatedAt: 'Just now',
            status: 'COMPLETED' as const,
            techToRiderRating: {
              stars,
              feedback,
              ratedAt: 'Just now',
            },
          };
        }
        if (
          techId &&
          t.assignedTechId === techId &&
          t.status !== 'COMPLETED' &&
          t.status !== 'BATTERY_SWAP_DISPATCHED'
        ) {
          const updatedOrder = nextQueueCounter++;
          return {
            ...t,
            queueOrder: updatedOrder,
          };
        }
        return t;
      });

      return {
        ...prev,
        tickets: updatedTickets,
      };
    });
  };

  const pendingBatteryChecksCount = activeDataset.tickets.filter(
    (t) => t.status === 'NEW_PENDING_BATTERY_CHECK'
  ).length;

  const activeTechWorkCount = activeDataset.tickets.filter(
    (t) =>
      t.status !== 'NEW_PENDING_BATTERY_CHECK' &&
      t.status !== 'COMPLETED' &&
      t.status !== 'BATTERY_SWAP_DISPATCHED'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/80 text-slate-900 overflow-x-hidden pb-24">
      {/* Compact Mobile Top Header: "Devi RSA" Logo + Clean "Dummy Demo Mode" Badge */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 flex items-center justify-between shadow-xs">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActivePortal('sos');
          }}
          className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center shadow-xs">
            <Zap className="w-4 h-4 fill-current" />
          </span>
          <span>Devi RSA</span>
        </a>

        <span className="px-3 py-1 rounded-full text-xs font-bold tracking-tight whitespace-nowrap shrink-0 border bg-amber-50 text-amber-800 border-amber-200/90">
          Dummy Demo Mode
        </span>
      </header>

      {/* TOP HINDI SECURITY & TESTING BANNER */}
      <div className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-3">
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-rose-50 border border-red-700 text-red-700 text-xs sm:text-sm font-semibold leading-relaxed shadow-2xs"
        >
          ⚠️ चेतावनी: यह एक डमी (Testing) सिस्टम है जो किसी भी लाइव सर्वर से जुड़ा नहीं है। यह केवल फ्रंटएंड डेमो सेटअप है जिसका कोड ब्राउज़र पर आसानी से देखा जा सकता है। कृपया इसमें कंपनी या अपना कोई भी असली पासवर्ड, गोपनीय जानकारी या क्रेडेंशियल डेटा न डालें।
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-3.5 pb-4">
        {activePortal === 'sos' && (
          <RiderSosPortal
            dataset={activeDataset}
            onCreateSosTicket={handleCreateSosTicket}
            onRateTechnician={handleRiderRateTechnician}
          />
        )}

        {activePortal === 'ops' && (
          <OpsManagerPortal
            dataset={activeDataset}
            onOpenGovernanceModal={() => setIsGovernanceModalOpen(true)}
            opsEmail={opsEmail}
            onOpsLogin={(email) => setOpsEmail(email)}
            onOpsLogout={() => setOpsEmail(null)}
            onAddFieldManager={handleAddFieldManager}
            onResetFieldManagerPassword={handleResetFieldManagerPassword}
            onRemoveFieldManager={handleRemoveFieldManager}
            onAddTechnician={handleAddTechnician}
            onResetTechnicianPassword={handleResetTechnicianPassword}
            onRemoveTechnician={handleRemoveTechnician}
            onManualOverrideAssign={handleManualOverrideAssign}
            getTechActiveCount={(id) => getTechActiveCount(id)}
          />
        )}

        {activePortal === 'field' && (
          <FieldManagerPortal
            dataset={activeDataset}
            loggedInFieldManagerId={loggedInFieldManagerId}
            onLoginFieldManager={(id) => setLoggedInFieldManagerId(id)}
            onLogoutFieldManager={() => setLoggedInFieldManagerId(null)}
            onCompleteFirstTimePassword={handleFieldManagerFirstTimePassword}
            onVerifyBatteryFaultySwap={handleVerifyBatteryFaultySwap}
            onVerifyBatteryOkAutoAssign={handleVerifyBatteryOkAutoAssign}
            getTechActiveCount={(id) => getTechActiveCount(id)}
          />
        )}

        {activePortal === 'tech' && (
          <TechnicianPortal
            dataset={activeDataset}
            loggedInTechId={loggedInTechId}
            onLoginTech={(id) => setLoggedInTechId(id)}
            onLogoutTech={() => setLoggedInTechId(null)}
            onCompleteFirstTimePassword={handleTechFirstTimePassword}
            onStartTicketSelectEta={handleStartTicketSelectEta}
            onStartWork={handleStartWork}
            onUpdateTicketAllotmentDays={handleUpdateTicketAllotmentDays}
            onCompleteWorkGenerateQr={handleCompleteWorkGenerateQr}
            onConfirmPaymentCollected={handleConfirmPaymentCollected}
            onSubmitLiveRepairPhoto={handleSubmitLiveRepairPhoto}
            onRateRiderAndCloseTicket={handleRateRiderAndCloseTicket}
          />
        )}
      </main>

      {/* EXPLANATORY NOTE RIGHT ABOVE BOTTOM NAVIGATION BAR */}
      <div className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 pb-4">
        <div className="p-3 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 text-[11px] sm:text-xs font-medium leading-relaxed shadow-sm">
          ℹ️ डेमो नोट: यह केवल एक डमी प्रोटोटाइप है जहाँ सभी 4 रोल (Rider, Ops, Field, Tech) एक ही स्क्रीन पर दिखाए गए हैं। लाइव सिस्टम में हर रोल का अपना अलग URL और सुरक्षित लॉगिन होगा।
        </div>
      </div>

      {/* Fixed Bottom Navigation Bar with 4 Role Switchers */}
      <nav
        aria-label="Role Switcher"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 h-16 px-1">
          <button
            type="button"
            onClick={() => setActivePortal('sos')}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              activePortal === 'sos'
                ? 'text-red-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            {activePortal === 'sos' && (
              <span className="absolute top-0 inset-x-5 h-0.5 bg-red-600 rounded-b-full" />
            )}
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Rider</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortal('ops')}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              activePortal === 'ops'
                ? 'text-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            {activePortal === 'ops' && (
              <span className="absolute top-0 inset-x-5 h-0.5 bg-indigo-600 rounded-b-full" />
            )}
            <Users className="w-5 h-5 shrink-0" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Ops</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortal('field')}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              activePortal === 'field'
                ? 'text-amber-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            {activePortal === 'field' && (
              <span className="absolute top-0 inset-x-5 h-0.5 bg-amber-600 rounded-b-full" />
            )}
            <div className="relative">
              <Radio className="w-5 h-5 shrink-0" />
              {pendingBatteryChecksCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                  {pendingBatteryChecksCount}
                </span>
              )}
            </div>
            <span className="text-[11px] tracking-tight whitespace-nowrap">Field</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortal('tech')}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              activePortal === 'tech'
                ? 'text-emerald-600 font-bold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            {activePortal === 'tech' && (
              <span className="absolute top-0 inset-x-5 h-0.5 bg-emerald-600 rounded-b-full" />
            )}
            <div className="relative">
              <Wrench className="w-5 h-5 shrink-0" />
              {activeTechWorkCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                  {activeTechWorkCount}
                </span>
              )}
            </div>
            <span className="text-[11px] tracking-tight whitespace-nowrap">Tech</span>
          </button>
        </div>
      </nav>

      {/* Ownership, Legal & Access Governance Modal */}
      <GovernanceModal
        isOpen={isGovernanceModalOpen}
        onClose={() => setIsGovernanceModalOpen(false)}
        mode="VIRTUAL_DEMO"
        liveTermsAccepted={false}
        onAcceptLiveTerms={() => setIsGovernanceModalOpen(false)}
        isOpsAuthenticated={Boolean(opsEmail)}
      />
    </div>
  );
}
