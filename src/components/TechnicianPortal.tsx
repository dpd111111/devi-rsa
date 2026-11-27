import React, { useRef, useState } from 'react';
import {
  Wrench,
  Clock,
  QrCode,
  Camera,
  Star,
  CheckCircle2,
  KeyRound,
  LogOut,
  Phone,
  Lock,
  AlertTriangle,
  MapPin,
  Battery,
  Play,
  IndianRupee,
  Calendar,
  Upload,
  Info,
} from 'lucide-react';
import { AppDataset, RSATicket } from '../types';
import { DEMO_TEST_MOBILE, DEMO_TEST_PASSWORD } from '../mockData';

interface TechnicianPortalProps {
  dataset: AppDataset;
  loggedInTechId: string | null;
  onLoginTech: (techId: string) => void;
  onLogoutTech: () => void;
  onCompleteFirstTimePassword: (techId: string, newPassword: string) => void;
  onStartTicketSelectEta: (ticketId: string, etaMinutes: 15 | 30 | 45) => void;
  onStartWork: (ticketId: string) => void;
  onUpdateTicketAllotmentDays: (ticketId: string, days: number) => void;
  onCompleteWorkGenerateQr: (
    ticketId: string,
    billingDetails: {
      finalAmount: number;
      zeroChargeReason?: string;
      below199Reason?: string;
      below199ProofPhotoUrl?: string;
    }
  ) => void;
  onConfirmPaymentCollected: (ticketId: string) => void;
  onSubmitLiveRepairPhoto: (ticketId: string, photoDataUrl: string) => void;
  onRateRiderAndCloseTicket: (ticketId: string, stars: number, feedback: string) => void;
}

export const TechnicianPortal: React.FC<TechnicianPortalProps> = ({
  dataset,
  loggedInTechId,
  onLoginTech,
  onLogoutTech,
  onCompleteFirstTimePassword,
  onStartTicketSelectEta,
  onStartWork,
  onUpdateTicketAllotmentDays,
  onCompleteWorkGenerateQr,
  onConfirmPaymentCollected,
  onSubmitLiveRepairPhoto,
  onRateRiderAndCloseTicket,
}) => {
  const [mobileInput, setMobileInput] = useState(DEMO_TEST_MOBILE);
  const [passwordInput, setPasswordInput] = useState(DEMO_TEST_PASSWORD);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Per-ticket billing inputs for Step 3 (Complete Work & Payment Rules)
  const [customChargeInputs, setCustomChargeInputs] = useState<Record<string, string>>({});
  const [zeroReasonInputs, setZeroReasonInputs] = useState<Record<string, string>>({});
  const [below199ReasonInputs, setBelow199ReasonInputs] = useState<Record<string, string>>({});
  const [below199PhotoUrls, setBelow199PhotoUrls] = useState<Record<string, string>>({});
  const [below199PhotoNames, setBelow199PhotoNames] = useState<Record<string, string>>({});

  // Live Camera state per ticket
  const [activeCameraTicketId, setActiveCameraTicketId] = useState<string | null>(null);
  const [cameraStreamActive, setCameraStreamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Rider rating state per ticket
  const [riderStars, setRiderStars] = useState<Record<string, number>>({});
  const [riderFeedback, setRiderFeedback] = useState<Record<string, string>>({});

  const currentTech = dataset.technicians.find((t) => t.id === loggedInTechId);
  const matchedTechByMobile = dataset.technicians.find(
    (t) => t.mobile === mobileInput.replace(/\D/g, '').slice(0, 10)
  );

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!matchedTechByMobile) {
      setAuthError('No Field Technician account found for this 10-digit mobile number.');
      return;
    }

    if (matchedTechByMobile.requireFirstTimeSetup) {
      if (newPasswordInput.trim().length < 4) {
        setAuthError('Please create a password with at least 4 characters.');
        return;
      }
      if (newPasswordInput !== confirmPasswordInput) {
        setAuthError('New password and confirmation do not match.');
        return;
      }
      onCompleteFirstTimePassword(matchedTechByMobile.id, newPasswordInput.trim());
      onLoginTech(matchedTechByMobile.id);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      return;
    }

    if (passwordInput !== (matchedTechByMobile.password || DEMO_TEST_PASSWORD)) {
      setAuthError(`Invalid password. Demo password is "${DEMO_TEST_PASSWORD}".`);
      return;
    }

    onLoginTech(matchedTechByMobile.id);
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraStreamActive(false);
    setActiveCameraTicketId(null);
  };

  const startLiveCamera = async (ticketId: string) => {
    setActiveCameraTicketId(ticketId);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        streamRef.current = stream;
        setCameraStreamActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }, 100);
      } else {
        setCameraStreamActive(false);
      }
    } catch {
      setCameraStreamActive(false);
    }
  };

  const captureLiveFrameOrSimulated = (ticket: RSATicket) => {
    if (cameraStreamActive && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(0, 265, 480, 55);
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(
          `VATUCAL LIVE REPAIR CAM · ${ticket.id} · ${ticket.bikeId}`,
          14,
          286
        );
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px monospace';
        ctx.fillText(
          `GPS: ${ticket.gpsLocation.lat.toFixed(4)}, ${ticket.gpsLocation.lng.toFixed(
            4
          )} · ${new Date().toLocaleTimeString()}`,
          14,
          306
        );
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        stopCameraStream();
        onSubmitLiveRepairPhoto(ticket.id, dataUrl);
        return;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 480, 300);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, 448, 268);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('LIVE CAMERA REPAIR PROOF · VERIFIED CAPTURE', 34, 56);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '13px monospace';
      ctx.fillText(`Ticket ID : ${ticket.id} (${ticket.zone})`, 34, 96);
      ctx.fillText(`EV Bike ID: ${ticket.bikeId}`, 34, 122);
      ctx.fillText(`Battery ID: ${ticket.batterySerialId}`, 34, 148);
      ctx.fillText(`Technician: ${ticket.assignedTechName}`, 34, 174);
      ctx.fillText(
        `GPS Stamp : ${ticket.gpsLocation.lat.toFixed(4)} N, ${ticket.gpsLocation.lng.toFixed(
          4
        )} E`,
        34,
        200
      );
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`Timestamp : ${new Date().toLocaleString()}`, 34, 232);
    }
    const stampedUrl = canvas.toDataURL('image/png');
    stopCameraStream();
    onSubmitLiveRepairPhoto(ticket.id, stampedUrl);
  };

  const InstructionsBox = () => (
    <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 text-xs sm:text-sm leading-relaxed shadow-2xs">
      <div className="font-bold text-indigo-900 mb-1">
        📘 कैसे काम करता है? (Instructions — Technician /tech)
      </div>
      <p>
        टिकट स्वीकार कर पहुंचने का समय (ETA) डालें। काम पूरा होने पर बिल बनाएं (3 दिन से कम अलॉटमेंट पर ₹0, ₹199 से कम पर कारण और फोटो अनिवार्य), कंपनी UPI QR से पेमेंट लें और रिपेयर फोटो अपलोड कर टिकट बंद करें।
      </p>
    </div>
  );

  if (!currentTech) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <InstructionsBox />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                FIELD TECHNICIAN · /tech
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
                Technician Login &amp; Queue
              </h1>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold shrink-0">
              Max 3 Slots
            </span>
          </div>

          {/* Single Clean Demo Credential Card */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Testing Demo Credentials (/field &amp; /tech)</span>
              </div>
              <div className="font-mono text-slate-800">
                Mobile: <strong>{DEMO_TEST_MOBILE}</strong> · Password:{' '}
                <strong>{DEMO_TEST_PASSWORD}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileInput(DEMO_TEST_MOBILE);
                setPasswordInput(DEMO_TEST_PASSWORD);
                setAuthError(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold shrink-0 hover:bg-slate-800 transition-colors"
            >
              Auto-Fill
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Technician 10-Digit Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobileInput}
                  onChange={(e) => {
                    setMobileInput(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setAuthError(null);
                  }}
                  placeholder={DEMO_TEST_MOBILE}
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-semibold text-slate-900 focus:bg-white"
                />
              </div>
            </div>

            {matchedTechByMobile?.requireFirstTimeSetup ? (
              <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                  <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    First-Time Login: Create Password for {matchedTechByMobile.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="password"
                    required
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Create password"
                    className="min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  />
                  <input
                    type="password"
                    required
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Confirm password"
                    className="min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Password (Demo: {DEMO_TEST_PASSWORD})
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={DEMO_TEST_PASSWORD}
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:bg-white"
                  />
                </div>
              </div>
            )}

            {authError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs font-semibold text-red-900">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[50px] px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md shadow-emerald-600/20"
            >
              {matchedTechByMobile?.requireFirstTimeSetup
                ? 'Save Password & Open Technician Queue'
                : 'Sign In to Technician Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeQueueTickets = dataset.tickets
    .filter(
      (t) =>
        t.assignedTechId === currentTech.id &&
        t.status !== 'COMPLETED' &&
        t.status !== 'BATTERY_SWAP_DISPATCHED'
    )
    .sort((a, b) => (a.queueOrder || 1) - (b.queueOrder || 1));

  const completedTechTickets = dataset.tickets.filter(
    (t) => t.assignedTechId === currentTech.id && t.status === 'COMPLETED'
  );

  return (
    <div className="space-y-5">
      <InstructionsBox />

      {/* Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white shrink-0">
              {activeQueueTickets.length}/{currentTech.maxTicketLimit} Slots
            </span>
            <span className="text-xs font-bold text-slate-700 truncate">
              {currentTech.zone}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onLogoutTech();
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1 border-t border-slate-100">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              {currentTech.name} · Roadside Queue
            </h1>
            <p className="text-xs text-slate-500">
              Sequential execution · Close Queue #1 to unlock next slot
            </p>
          </div>

          {dataset.technicians.length > 1 && (
            <select
              value={currentTech.id}
              onChange={(e) => onLoginTech(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
            >
              {dataset.technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  Switch Tech: {t.name} ({t.zone})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Active Queue Cards */}
      <div className="space-y-4">
        {activeQueueTickets.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-sm space-y-2">
            <div className="text-sm font-bold text-slate-900">
              0 / 3 Active Tickets Assigned to {currentTech.name}
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              All 3 slots are open. Verify an incoming SOS ticket in Field Manager (/field) or assign one via Ops (/ops).
            </p>
          </div>
        ) : (
          activeQueueTickets.map((ticket, index) => {
            const isPrimaryUnlocked = index === 0;
            const starsForRider = riderStars[ticket.id] ?? 5;
            const feedbackForRider = riderFeedback[ticket.id] ?? '';

            // Vehicle Allotment Days & Billing Rule Calculation
            const allotmentDays = ticket.vehicleAllotmentDays ?? 2;
            const isUnder3Days = allotmentDays < 3;
            const defaultAmount = isUnder3Days ? 0 : ticket.repairChargeAmount || 240;

            const rawChargeString =
              customChargeInputs[ticket.id] !== undefined
                ? customChargeInputs[ticket.id]
                : String(defaultAmount);
            const parsedAmount =
              rawChargeString.trim() === '' ? NaN : Number(rawChargeString);
            const isAmountValidNumber = !Number.isNaN(parsedAmount) && parsedAmount >= 0;

            const isZeroCharge = isAmountValidNumber && parsedAmount === 0;
            const isBelow199 = isAmountValidNumber && parsedAmount < 199;

            const zeroReason = (zeroReasonInputs[ticket.id] || '').trim();
            const below199Reason = (below199ReasonInputs[ticket.id] || '').trim();
            const below199PhotoUrl = below199PhotoUrls[ticket.id];

            // Rule A: When technician enters ₹0, force mandatory zero reason
            const passesZeroRule = !isZeroCharge || zeroReason.length > 0;
            // Rule B: Any amount below ₹199 (including ₹0 or ₹1-₹198) requires BOTH below-199 reason AND verification photo
            const passesBelow199Rule =
              !isBelow199 || (below199Reason.length > 0 && Boolean(below199PhotoUrl));

            const canCompleteWorkAndGenerateQr =
              isAmountValidNumber && passesZeroRule && passesBelow199Rule;

            return (
              <div
                key={ticket.id}
                className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 ${
                  isPrimaryUnlocked
                    ? 'border-slate-300'
                    : 'border-slate-200/80 opacity-80 bg-slate-50/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-bold ${
                        isPrimaryUnlocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      QUEUE #{index + 1}
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {ticket.id}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isPrimaryUnlocked
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isPrimaryUnlocked
                      ? ticket.status.replace(/_/g, ' ')
                      : 'Locked Until #1 Closes'}
                  </span>
                </div>

                {/* Vehicle Allotment Days Indicator Banner */}
                <div
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs ${
                    isUnder3Days
                      ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-700 shrink-0" />
                    <div>
                      <span className="font-bold">
                        Vehicle Allotment Days: {allotmentDays} days ago
                      </span>
                      <span className="block text-[11px] opacity-85">
                        {isUnder3Days
                          ? 'Rule A Active (< 3 Days Allotment): Default Repair Cost = ₹0'
                          : 'Standard Allotment (≥ 3 Days): Standard Tariff Applies'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Allotment Day Switcher so Managers can test <3 days vs ≥3 days */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTicketAllotmentDays(ticket.id, 2);
                        setCustomChargeInputs((prev) => ({ ...prev, [ticket.id]: '0' }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        allotmentDays < 3
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      2 Days (&lt;3d = ₹0)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTicketAllotmentDays(ticket.id, 10);
                        setCustomChargeInputs((prev) => ({ ...prev, [ticket.id]: '240' }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        allotmentDays >= 3
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      10 Days (₹240)
                    </button>
                  </div>
                </div>

                {/* Breakdown Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>Location ({ticket.zone})</span>
                    </div>
                    <div className="font-semibold text-slate-900">{ticket.gpsLocation.address}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="text-slate-500 flex items-center gap-1">
                      <Battery className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Rider &amp; Battery ID</span>
                    </div>
                    <div className="font-semibold text-slate-900">
                      {ticket.riderName} ({ticket.bikeId})
                    </div>
                    <div className="font-mono text-[11px] text-slate-600">
                      {ticket.batterySerialId}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="text-slate-500 flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                      <span>Fault &amp; Billing</span>
                    </div>
                    <div className="font-semibold text-slate-900">
                      {ticket.issueSummary} ·{' '}
                      <span className="font-mono font-bold text-emerald-700">
                        ₹{isAmountValidNumber ? parsedAmount : ticket.repairChargeAmount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Technician Workflow Indicator */}
                {!isPrimaryUnlocked ? (
                  <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 font-semibold">
                    Held in Queue Slot #{index + 1}. Complete and rate Queue #1 above to unlock this ticket.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* STEP 1: Start Ticket -> Select ETA (15/30/45 mins) */}
                    {ticket.status === 'ASSIGNED_TO_TECH' && (
                      <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                            <span>Step 1: Select &amp; Broadcast Live ETA</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-bold shrink-0">
                            Broadcasts to All
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {([15, 30, 45] as const).map((eta) => (
                            <button
                              key={eta}
                              type="button"
                              onClick={() => onStartTicketSelectEta(ticket.id, eta)}
                              className="min-h-[46px] px-2 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold flex items-center justify-center gap-1 transition-all shadow-xs"
                            >
                              <Play className="w-3 h-3 shrink-0" />
                              <span>{eta}m ETA</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STEP 2: En Route -> Start Work */}
                    {ticket.status === 'TECH_EN_ROUTE' && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="text-xs space-y-0.5">
                          <div className="font-bold text-slate-900">
                            Step 2: Broadcasted ETA ({ticket.etaMinutes} mins) Active
                          </div>
                          <div className="text-slate-600">
                            Reached rider location? Tap below to begin repair work.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onStartWork(ticket.id)}
                          className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
                        >
                          Start Work On-Site
                        </button>
                      </div>
                    )}

                    {/* STEP 3: Work In Progress -> Complete Work & Billing Verification Rules */}
                    {ticket.status === 'WORK_IN_PROGRESS' && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="text-xs space-y-0.5">
                            <div className="font-bold text-slate-900">
                              Step 3: Complete Work &amp; Billing Verification
                            </div>
                            <div className="text-slate-600">
                              Allotment: <strong>{allotmentDays} days ago</strong> ·{' '}
                              {isUnder3Days
                                ? 'Under 3 days defaults to ₹0'
                                : 'Enter repair charge (₹199+ standard)'}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold self-start sm:self-auto ${
                              isBelow199
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isZeroCharge
                              ? '₹0 Charge Rules Active'
                              : isBelow199
                              ? '< ₹199 Audit Active'
                              : 'Standard Tariff ≥ ₹199'}
                          </span>
                        </div>

                        {/* Charge Amount Input */}
                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1.5">
                            Enter Repair Charge Amount (₹)
                          </label>
                          <div className="relative">
                            <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="number"
                              min={0}
                              value={rawChargeString}
                              onChange={(e) =>
                                setCustomChargeInputs((prev) => ({
                                  ...prev,
                                  [ticket.id]: e.target.value,
                                }))
                              }
                              className="w-full min-h-[46px] pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm font-mono font-bold text-slate-900"
                              placeholder="0"
                            />
                          </div>
                        </div>

                        {/* Rule A: Mandatory Reason when amount is ₹0 */}
                        {isZeroCharge && (
                          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
                            <label className="block text-xs font-bold text-amber-950">
                              आप पैसे क्यों नहीं ले रहे हैं? (Reason for ₹0 charge) *
                            </label>
                            <input
                              type="text"
                              required
                              value={zeroReasonInputs[ticket.id] || ''}
                              onChange={(e) =>
                                setZeroReasonInputs((prev) => ({
                                  ...prev,
                                  [ticket.id]: e.target.value,
                                }))
                              }
                              placeholder="जैसे: गाड़ी 3 दिन से कम पुरानी है (Under 3 days allotment warranty)..."
                              className="w-full min-h-[44px] px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs text-slate-900"
                            />
                          </div>
                        )}

                        {/* Rule B: Any Amount Below ₹199 (including ₹0 or ₹1–₹198) -> Two Mandatory Checks */}
                        {isBelow199 && (
                          <div className="p-4 rounded-2xl bg-rose-50/90 border border-rose-300 space-y-3.5">
                            <div className="flex items-center gap-2 text-xs font-bold text-rose-900">
                              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                              <span>
                                Mandatory Verification for Charging Below ₹199 (Current: ₹
                                {parsedAmount})
                              </span>
                            </div>

                            {/* Check 1: Mandatory text reason for < ₹199 */}
                            <div>
                              <label className="block text-xs font-bold text-rose-950 mb-1.5">
                                1. ₹199 से कम अमाउंट लेने का कारण लिखें (Reason for charging below ₹199) *
                              </label>
                              <input
                                type="text"
                                required
                                value={below199ReasonInputs[ticket.id] || ''}
                                onChange={(e) =>
                                  setBelow199ReasonInputs((prev) => ({
                                    ...prev,
                                    [ticket.id]: e.target.value,
                                  }))
                                }
                                placeholder="Write mandatory reason for charging less than ₹199..."
                                className="w-full min-h-[44px] px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs text-slate-900"
                              />
                            </div>

                            {/* Check 2: Mandatory Verification Photo Upload */}
                            <div>
                              <label className="block text-xs font-bold text-rose-950 mb-1.5">
                                2. Upload Proof Photo for &lt;₹199 / ₹0 Charge *
                              </label>
                              <label className="flex items-center justify-between gap-2 min-h-[46px] px-3.5 py-2 bg-white hover:bg-rose-100/50 border border-dashed border-rose-400 rounded-xl cursor-pointer transition-colors">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Camera className="w-4 h-4 text-rose-700 shrink-0" />
                                  <span className="text-xs font-mono text-slate-800 truncate">
                                    {below199PhotoNames[ticket.id] ||
                                      'No verification photo uploaded yet'}
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-700 text-white text-[11px] font-bold shrink-0">
                                  <Upload className="w-3 h-3" />
                                  <span>Upload Proof</span>
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const url = URL.createObjectURL(file);
                                    setBelow199PhotoNames((prev) => ({
                                      ...prev,
                                      [ticket.id]: file.name,
                                    }));
                                    setBelow199PhotoUrls((prev) => ({
                                      ...prev,
                                      [ticket.id]: url,
                                    }));
                                  }}
                                  className="hidden"
                                />
                              </label>

                              {below199PhotoUrl && (
                                <div className="mt-2 flex items-center gap-2.5">
                                  <img
                                    src={below199PhotoUrl}
                                    alt="Below 199 verification proof"
                                    referrerPolicy="no-referrer"
                                    className="w-16 h-16 rounded-xl object-cover border border-rose-300"
                                  />
                                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Proof Photo Attached</span>
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={!canCompleteWorkAndGenerateQr}
                          onClick={() =>
                            onCompleteWorkGenerateQr(ticket.id, {
                              finalAmount: parsedAmount,
                              zeroChargeReason: isZeroCharge ? zeroReason : undefined,
                              below199Reason: isBelow199 ? below199Reason : undefined,
                              below199ProofPhotoUrl: isBelow199 ? below199PhotoUrl : undefined,
                            })
                          }
                          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-500 text-white text-xs font-bold transition-colors shadow-sm"
                        >
                          {canCompleteWorkAndGenerateQr
                            ? `Complete Work & Generate QR (₹${parsedAmount})`
                            : 'Complete Mandatory Reason & Proof Photo Above to Unlock'}
                        </button>
                      </div>
                    )}

                    {/* STEP 4: Dynamic Company UPI QR with Exact Locked Amount -> Payment Collected */}
                    {ticket.status === 'AWAITING_PAYMENT' && (
                      <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold truncate">
                                Step 4: Dynamic Company UPI QR
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono truncate">
                                vatucal.rsa@hdfcbank
                              </div>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold flex items-center shrink-0">
                            <IndianRupee className="w-3.5 h-3.5" />
                            <span>{ticket.repairChargeAmount}.00 Locked</span>
                          </span>
                        </div>

                        {(ticket.zeroChargeReason || ticket.below199Reason) && (
                          <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 text-xs space-y-1">
                            {ticket.zeroChargeReason && (
                              <div className="text-amber-300">
                                <strong>₹0 Charge Reason:</strong> {ticket.zeroChargeReason}
                              </div>
                            )}
                            {ticket.below199Reason && (
                              <div className="text-rose-300">
                                <strong>&lt;₹199 Audit Reason:</strong> {ticket.below199Reason}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                          <div className="sm:col-span-4 flex justify-center">
                            <div className="p-3 bg-white rounded-2xl inline-block shadow-md">
                              <svg
                                viewBox="0 0 120 120"
                                className="w-28 h-28 text-slate-950"
                                aria-label="Dynamic Company UPI QR Code"
                              >
                                <rect width="120" height="120" fill="#ffffff" />
                                <rect x="8" y="8" width="28" height="28" fill="#0f172a" />
                                <rect x="12" y="12" width="20" height="20" fill="#ffffff" />
                                <rect x="16" y="16" width="12" height="12" fill="#0f172a" />

                                <rect x="84" y="8" width="28" height="28" fill="#0f172a" />
                                <rect x="88" y="12" width="20" height="20" fill="#ffffff" />
                                <rect x="92" y="16" width="12" height="12" fill="#0f172a" />

                                <rect x="8" y="84" width="28" height="28" fill="#0f172a" />
                                <rect x="12" y="88" width="20" height="20" fill="#ffffff" />
                                <rect x="16" y="92" width="12" height="12" fill="#0f172a" />

                                <rect x="44" y="12" width="8" height="8" fill="#0f172a" />
                                <rect x="60" y="12" width="12" height="8" fill="#0f172a" />
                                <rect x="44" y="28" width="16" height="8" fill="#0f172a" />
                                <rect x="68" y="28" width="8" height="16" fill="#0f172a" />
                                <rect x="12" y="44" width="16" height="8" fill="#0f172a" />
                                <rect x="36" y="44" width="24" height="12" fill="#059669" />
                                <rect x="68" y="48" width="20" height="8" fill="#0f172a" />
                                <rect x="96" y="44" width="12" height="16" fill="#0f172a" />
                                <rect x="16" y="60" width="12" height="12" fill="#0f172a" />
                                <rect x="40" y="64" width="16" height="16" fill="#0f172a" />
                                <rect x="64" y="64" width="12" height="20" fill="#059669" />
                                <rect x="84" y="68" width="24" height="8" fill="#0f172a" />
                                <rect x="44" y="88" width="12" height="16" fill="#0f172a" />
                                <rect x="64" y="92" width="20" height="12" fill="#0f172a" />
                                <rect x="92" y="84" width="16" height="24" fill="#0f172a" />
                              </svg>
                            </div>
                          </div>

                          <div className="sm:col-span-8 space-y-3 text-xs">
                            <div className="p-3 rounded-xl bg-slate-800/90 font-mono text-[11px] text-slate-300 space-y-1 break-all">
                              <div>
                                upi://pay?pa=vatucal.rsa@hdfcbank&amp;am={ticket.repairChargeAmount}
                                .00&amp;tn={ticket.id}
                              </div>
                              <div className="text-emerald-400 font-sans font-semibold">
                                Locked Amount: Technician cannot edit ₹{ticket.repairChargeAmount}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onConfirmPaymentCollected(ticket.id)}
                              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                            >
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>
                                {ticket.repairChargeAmount === 0
                                  ? 'Confirm ₹0 Warranty Closure → Capture Photo'
                                  : `Payment Collected (₹${ticket.repairChargeAmount}) → Capture Photo`}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 5: Mandatory Live Camera Repair Photo */}
                    {ticket.status === 'AWAITING_PHOTO' && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <Camera className="w-4 h-4 text-emerald-700 shrink-0" />
                              <span>Step 5: Mandatory Live Camera Repair Photo</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Gallery upload disabled · Live camera capture with GPS stamp
                            </p>
                          </div>

                          {activeCameraTicketId !== ticket.id && (
                            <button
                              type="button"
                              onClick={() => startLiveCamera(ticket.id)}
                              className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Open Live Camera</span>
                            </button>
                          )}
                        </div>

                        {activeCameraTicketId === ticket.id && (
                          <div className="space-y-3">
                            {cameraStreamActive ? (
                              <div className="relative rounded-2xl overflow-hidden bg-black max-w-md">
                                <video
                                  ref={videoRef}
                                  autoPlay
                                  playsInline
                                  muted
                                  className="w-full h-52 object-cover"
                                />
                                <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/80 text-emerald-400 font-mono text-[11px] truncate">
                                  LIVE CAM · {ticket.id} · {ticket.bikeId}
                                </div>
                              </div>
                            ) : (
                              <div className="p-3.5 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs space-y-1">
                                <div className="text-emerald-400 font-bold">
                                  LIVE CAMERA VIEWFINDER · {ticket.id}
                                </div>
                                <div>
                                  EV: {ticket.bikeId} · Battery: {ticket.batterySerialId}
                                </div>
                                <div>
                                  GPS: {ticket.gpsLocation.lat.toFixed(4)} N,{' '}
                                  {ticket.gpsLocation.lng.toFixed(4)} E
                                </div>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => captureLiveFrameOrSimulated(ticket)}
                              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                            >
                              <Camera className="w-4 h-4 shrink-0" />
                              <span>Capture &amp; Lock Live Repair Photo</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* STEP 6: Rate Rider (1-5 Stars) -> Closes Ticket */}
                    {ticket.status === 'AWAITING_TECH_RATING' && (
                      <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-emerald-950">
                              Step 6: Rate Rider ({ticket.riderName}) to Close Ticket
                            </div>
                            <p className="text-xs text-emerald-800 mt-0.5">
                              Frees 1 slot and unlocks next queued ticket
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-950 text-[10px] font-bold shrink-0">
                            1–5 Stars
                          </span>
                        </div>

                        {ticket.repairPhotoDataUrl &&
                          ticket.repairPhotoDataUrl.startsWith('data:image') && (
                            <img
                              src={ticket.repairPhotoDataUrl}
                              alt={`Live repair capture for ${ticket.id}`}
                              referrerPolicy="no-referrer"
                              className="w-full max-w-sm rounded-xl border border-emerald-300"
                            />
                          )}

                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setRiderStars((prev) => ({ ...prev, [ticket.id]: star }))
                              }
                              className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all ${
                                star <= starsForRider
                                  ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                              }`}
                              aria-label={`Rate Rider ${star} stars`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          ))}
                          <span className="ml-1.5 text-xs font-mono font-bold text-slate-900">
                            {starsForRider}/5
                          </span>
                        </div>

                        <input
                          type="text"
                          value={feedbackForRider}
                          onChange={(e) =>
                            setRiderFeedback((prev) => ({
                              ...prev,
                              [ticket.id]: e.target.value,
                            }))
                          }
                          placeholder="Rider coordination, safe parking, payment promptness..."
                          className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            onRateRiderAndCloseTicket(
                              ticket.id,
                              starsForRider,
                              feedbackForRider.trim() ||
                                'Cooperative rider, safe breakdown spot, instant UPI settlement.'
                            )
                          }
                          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Submit Rating &amp; Close Ticket (Free 1 Slot)</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Completed Tickets History for this Technician */}
      {completedTechTickets.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Closed Tickets by {currentTech.name} ({completedTechTickets.length})
          </h2>
          <div className="space-y-2">
            {completedTechTickets.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-xl border border-slate-200/90 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-slate-900">{t.id}</span>
                  <span className="text-slate-600"> · {t.riderName}</span>
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                    ₹{t.repairChargeAmount} Paid
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-800 font-bold">
                    Tech→Rider: {t.techToRiderRating ? `${t.techToRiderRating.stars}★` : 'Done'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                    Rider→Tech:{' '}
                    {t.riderToTechRating ? `${t.riderToTechRating.stars}★` : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
