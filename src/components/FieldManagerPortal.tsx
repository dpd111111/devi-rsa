import React, { useState } from 'react';
import {
  BatteryWarning,
  BatteryCharging,
  KeyRound,
  LogOut,
  Phone,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wrench,
  Video,
  MapPin,
  Info,
} from 'lucide-react';
import { AppDataset, OnFieldManager } from '../types';
import { DEMO_TEST_MOBILE, DEMO_TEST_PASSWORD } from '../mockData';

interface FieldManagerPortalProps {
  dataset: AppDataset;
  loggedInFieldManagerId: string | null;
  onLoginFieldManager: (managerId: string) => void;
  onLogoutFieldManager: () => void;
  onCompleteFirstTimePassword: (managerId: string, newPassword: string) => void;
  onVerifyBatteryFaultySwap: (ticketId: string, manager: OnFieldManager) => void;
  onVerifyBatteryOkAutoAssign: (
    ticketId: string,
    manager: OnFieldManager
  ) => { ok: boolean; message: string };
  getTechActiveCount: (techId: string) => number;
}

export const FieldManagerPortal: React.FC<FieldManagerPortalProps> = ({
  dataset,
  loggedInFieldManagerId,
  onLoginFieldManager,
  onLogoutFieldManager,
  onCompleteFirstTimePassword,
  onVerifyBatteryFaultySwap,
  onVerifyBatteryOkAutoAssign,
  getTechActiveCount,
}) => {
  const [mobileInput, setMobileInput] = useState(DEMO_TEST_MOBILE);
  const [passwordInput, setPasswordInput] = useState(DEMO_TEST_PASSWORD);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [dispatchFeedback, setDispatchFeedback] = useState<string | null>(null);

  const currentManager = dataset.fieldManagers.find(
    (m) => m.id === loggedInFieldManagerId
  );

  const matchedManagerByMobile = dataset.fieldManagers.find(
    (m) => m.mobile === mobileInput.replace(/\D/g, '').slice(0, 10)
  );

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!matchedManagerByMobile) {
      setAuthError('No On-Field Manager account found for this 10-digit mobile number.');
      return;
    }

    if (matchedManagerByMobile.requireFirstTimeSetup) {
      if (newPasswordInput.trim().length < 4) {
        setAuthError('Please create a password with at least 4 characters.');
        return;
      }
      if (newPasswordInput !== confirmPasswordInput) {
        setAuthError('New password and confirmation do not match.');
        return;
      }
      onCompleteFirstTimePassword(matchedManagerByMobile.id, newPasswordInput.trim());
      onLoginFieldManager(matchedManagerByMobile.id);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      return;
    }

    if (passwordInput !== (matchedManagerByMobile.password || DEMO_TEST_PASSWORD)) {
      setAuthError(`Invalid password. Demo password is "${DEMO_TEST_PASSWORD}".`);
      return;
    }

    onLoginFieldManager(matchedManagerByMobile.id);
  };

  const InstructionsBox = () => (
    <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 text-xs sm:text-sm leading-relaxed shadow-2xs">
      <div className="font-bold text-indigo-900 mb-1">
        📘 कैसे काम करता है? (Instructions — On-Field Manager /field)
      </div>
      <p>
        आने वाले टिकट की बैटरी ID चेक करें। बैटरी खराब हो तो Swap चुनें, सही हो तो &apos;Assign Technician&apos; दबाएं — सिस्टम अपने आप रूट और अधिकतम 3 टिकट की लिमिट के हिसाब से मैकेनिक चुन लेगा।
      </p>
    </div>
  );

  if (!currentManager) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <InstructionsBox />
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                ON-FIELD MANAGER · /field
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
                Field Manager Login &amp; Setup
              </h1>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold shrink-0">
              Tier 2 Zone
            </span>
          </div>

          {/* Single Clean Demo Credential Card */}
          <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-amber-950 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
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
                Registered 10-Digit Mobile Number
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

            {matchedManagerByMobile?.requireFirstTimeSetup ? (
              <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                  <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    First-Time Login: Create Password for {matchedManagerByMobile.name}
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
              className="w-full min-h-[50px] px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md"
            >
              {matchedManagerByMobile?.requireFirstTimeSetup
                ? 'Save Password & Enter Field Portal'
                : 'Sign In to On-Field Manager Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingVerificationTickets = dataset.tickets.filter(
    (t) => t.status === 'NEW_PENDING_BATTERY_CHECK'
  );
  const activeFieldTickets = dataset.tickets.filter(
    (t) => t.status !== 'NEW_PENDING_BATTERY_CHECK'
  );

  return (
    <div className="space-y-5">
      <InstructionsBox />

      {/* Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 shrink-0">
              {currentManager.zone}
            </span>
            <span className="text-xs font-mono text-slate-500 truncate">
              {currentManager.mobile}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate mt-1">
            {currentManager.name} · Battery Triage
          </h1>
        </div>

        <button
          type="button"
          onClick={onLogoutFieldManager}
          className="px-3 py-2 min-h-[40px] text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {dispatchFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs font-semibold text-emerald-950 shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dispatchFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setDispatchFeedback(null)}
            className="text-emerald-800 underline shrink-0"
          >
            OK
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Incoming SOS Tickets Awaiting Battery Serial ID Verification (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Verify Battery Serial ID
              </h2>
              <p className="text-xs text-slate-500">
                Dispatch swap van or auto-assign nearest zone tech
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-mono font-bold shrink-0">
              {pendingVerificationTickets.length} Pending
            </span>
          </div>

          {pendingVerificationTickets.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              All incoming SOS tickets verified. Raise a new ticket in Rider SOS to test battery triage.
            </div>
          ) : (
            <div className="space-y-4">
              {pendingVerificationTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {ticket.id} · {ticket.bikeId}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold uppercase">
                      {ticket.zone}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Battery Serial ID</span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-mono font-bold text-slate-900">
                        {ticket.batterySerialId}
                      </span>
                    </div>
                    <div className="text-slate-700">
                      Rider: <strong>{ticket.riderName}</strong> ({ticket.riderMobile})
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="truncate">{ticket.gpsLocation.address}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Video className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                      <span className="font-mono truncate">{ticket.videoFileName}</span>
                    </div>
                    <div className="text-slate-900 font-semibold pt-1 border-t border-slate-100">
                      {ticket.issueSummary}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onVerifyBatteryFaultySwap(ticket.id, currentManager);
                        setDispatchFeedback(
                          `Ticket ${ticket.id}: Battery ${ticket.batterySerialId} marked FAULTY. Swap dispatched.`
                        );
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-100/80 hover:bg-amber-200/80 text-amber-950 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <BatteryWarning className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Battery Faulty (Swap)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const res = onVerifyBatteryOkAutoAssign(ticket.id, currentManager);
                        setDispatchFeedback(res.message);
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <BatteryCharging className="w-4 h-4 shrink-0" />
                      <span>Battery OK → Auto-Assign</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Live Technician Workload, Progress & ETA Timers (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Technician Load &amp; Proximity
                </h2>
                <p className="text-xs text-slate-500">
                  Max 3 active tickets · Load-balanced by zone
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {dataset.technicians.map((tech) => {
                const load = getTechActiveCount(tech.id);
                const full = load >= tech.maxTicketLimit;
                return (
                  <div
                    key={tech.id}
                    className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/70 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 truncate">
                        {tech.name} · <span className="font-normal text-slate-600">{tech.zone}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold tabular-nums shrink-0 ${
                          full
                            ? 'bg-red-600 text-white'
                            : load > 0
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {load}/{tech.maxTicketLimit} Load
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                      <span>{tech.mobile}</span>
                      <span>{tech.distanceKm} km away</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Live ETA Timers &amp; Status
              </h2>
              <p className="text-xs text-slate-500">
                Broadcasts when Technician selects 15 / 30 / 45m ETA
              </p>
            </div>

            <div className="space-y-2.5">
              {activeFieldTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/50 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {t.id} · {t.zone}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        t.status === 'COMPLETED'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 text-white'
                      }`}
                    >
                      {t.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-slate-700">
                    Rider: <strong>{t.riderName}</strong> ({t.bikeId})
                  </div>
                  {t.assignedTechName && (
                    <div className="flex items-center justify-between pt-1 text-slate-600 font-mono text-[11px]">
                      <span className="flex items-center gap-1 truncate">
                        <Wrench className="w-3 h-3 text-slate-700 shrink-0" />
                        {t.assignedTechName} (Q#{t.queueOrder || 1})
                      </span>
                      {t.etaMinutes && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />
                          ETA {t.etaMinutes}m
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
