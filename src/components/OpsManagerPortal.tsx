import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Activity,
  RotateCcw,
  UserPlus,
  LogOut,
  Scale,
  CheckCircle2,
  AlertTriangle,
  Star,
  KeyRound,
  SlidersHorizontal,
  Trash2,
  Lock,
  X,
} from 'lucide-react';
import {
  AppDataset,
  OnFieldManager,
  RouteZone,
  ROUTE_ZONES,
  RSATicket,
  Technician,
} from '../types';
import { AUTHORIZED_OPS_EMAILS } from '../mockData';

interface OpsManagerPortalProps {
  dataset: AppDataset;
  onOpenGovernanceModal: () => void;
  opsEmail: string | null;
  onOpsLogin: (email: string) => void;
  onOpsLogout: () => void;
  onAddFieldManager: (manager: Omit<OnFieldManager, 'id' | 'createdAt'>) => void;
  onResetFieldManagerPassword: (managerId: string) => void;
  onRemoveFieldManager: (managerId: string) => void;
  onAddTechnician: (
    tech: Omit<Technician, 'id' | 'createdAt' | 'ratingAvg' | 'ratingCount' | 'distanceKm'>
  ) => void;
  onResetTechnicianPassword: (techId: string) => void;
  onRemoveTechnician: (techId: string) => void;
  onManualOverrideAssign: (ticketId: string, techId: string) => { ok: boolean; message: string };
  getTechActiveCount: (techId: string) => number;
}

export const OpsManagerPortal: React.FC<OpsManagerPortalProps> = ({
  dataset,
  onOpenGovernanceModal,
  opsEmail,
  onOpsLogin,
  onOpsLogout,
  onAddFieldManager,
  onResetFieldManagerPassword,
  onRemoveFieldManager,
  onAddTechnician,
  onResetTechnicianPassword,
  onRemoveTechnician,
  onManualOverrideAssign,
  getTechActiveCount,
}) => {
  const [selectedGoogleEmail, setSelectedGoogleEmail] = useState(AUTHORIZED_OPS_EMAILS[0]);
  const [customEmailInput, setCustomEmailInput] = useState('');
  const [useCustomEmail, setUseCustomEmail] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'LIVE_OPS' | 'TEAM_MGMT'>('LIVE_OPS');
  const [zoneFilter, setZoneFilter] = useState<RouteZone | 'ALL'>('ALL');
  const [overrideNotice, setOverrideNotice] = useState<string | null>(null);

  // Add Field Manager Form State
  const [fmName, setFmName] = useState('');
  const [fmMobile, setFmMobile] = useState('');
  const [fmZone, setFmZone] = useState<RouteZone>('Cyber City');
  const [fmPasswordMode, setFmPasswordMode] = useState<'FIRST_TIME' | 'INITIAL'>('FIRST_TIME');
  const [fmInitialPassword, setFmInitialPassword] = useState('');

  // Add Technician Form State
  const [techName, setTechName] = useState('');
  const [techMobile, setTechMobile] = useState('');
  const [techZone, setTechZone] = useState<RouteZone>('Cyber City');
  const [techPasswordMode, setTechPasswordMode] = useState<'FIRST_TIME' | 'INITIAL'>('FIRST_TIME');
  const [techInitialPassword, setTechInitialPassword] = useState('');
  const [teamActionToast, setTeamActionToast] = useState<string | null>(null);

  // 5-character Security PIN for 2-Step Employee Removal Lock (default "55555", editable by Ops Manager)
  const [securityPin, setSecurityPin] = useState('55555');
  const [pinDraft, setPinDraft] = useState('55555');
  const [pendingRemovalTarget, setPendingRemovalTarget] = useState<{
    role: 'FIELD_MANAGER' | 'TECHNICIAN';
    id: string;
    name: string;
    mobile: string;
    zone: RouteZone;
  } | null>(null);
  const [enteredRemovalPin, setEnteredRemovalPin] = useState('');
  const [removalPinError, setRemovalPinError] = useState<string | null>(null);

  const handleGoogleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const emailToTry = (useCustomEmail ? customEmailInput : selectedGoogleEmail)
      .trim()
      .toLowerCase();

    if (!AUTHORIZED_OPS_EMAILS.map((x) => x.toLowerCase()).includes(emailToTry)) {
      setAuthError(
        `Access Denied: "${emailToTry}" is not on the whitelisted Operations Manager directory.`
      );
      return;
    }

    setAuthError(null);
    onOpsLogin(emailToTry);
  };

  const getTicketStatusPill = (status: RSATicket['status']) => {
    switch (status) {
      case 'NEW_PENDING_BATTERY_CHECK':
        return 'bg-red-600 text-white';
      case 'BATTERY_SWAP_DISPATCHED':
        return 'bg-amber-500 text-slate-950';
      case 'COMPLETED':
        return 'bg-emerald-600 text-white';
      default:
        return 'bg-indigo-600 text-white';
    }
  };

  const InstructionsBox = () => (
    <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 text-xs sm:text-sm leading-relaxed shadow-2xs">
      <div className="font-bold text-indigo-900 mb-1">
        📘 कैसे काम करता है? (Instructions — Ops Manager /ops)
      </div>
      <p>
        यहाँ से On-Field Manager और Technician जोड़ें (मोबाइल + रूट), लाइव टिकट मॉनिटर करें, और किसी भी कर्मचारी को हटाने के लिए लाल Remove बटन + 5-अंकों का PIN उपयोग करें।
      </p>
    </div>
  );

  // Unauthenticated Screen: Google Sign-In Protected
  if (!opsEmail) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <InstructionsBox />

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">
                OPERATIONS MANAGER · /ops
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
                Google Sign-In Protected Portal
              </h1>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold shrink-0">
              Tier 1 Admin
            </span>
          </div>

          <form onSubmit={handleGoogleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Whitelisted Operations Manager Google Account
              </label>

              {!useCustomEmail ? (
                <select
                  value={selectedGoogleEmail}
                  onChange={(e) => setSelectedGoogleEmail(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-mono font-semibold text-slate-900 focus:bg-white"
                >
                  {AUTHORIZED_OPS_EMAILS.map((email) => (
                    <option key={email} value={email}>
                      {email}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="email"
                  required
                  value={customEmailInput}
                  onChange={(e) => setCustomEmailInput(e.target.value)}
                  placeholder="Enter any Google email to verify whitelist..."
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:bg-white"
                />
              )}

              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setUseCustomEmail(!useCustomEmail);
                    setAuthError(null);
                  }}
                  className="text-indigo-600 hover:text-indigo-800 font-semibold underline"
                >
                  {useCustomEmail
                    ? 'Select from whitelisted Ops emails'
                    : 'Test custom email whitelist guard'}
                </button>
                <span className="text-slate-500 font-mono text-[11px] shrink-0">
                  {AUTHORIZED_OPS_EMAILS.length} Whitelisted
                </span>
              </div>
            </div>

            {authError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs font-semibold text-red-900">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[50px] px-5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md shadow-indigo-600/20"
            >
              <ShieldCheck className="w-4 h-4 text-white shrink-0" />
              <span>Sign in with Google — Operations Manager</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleCreateFieldManager = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = fmMobile.replace(/\D/g, '').slice(0, 10);
    if (!fmName.trim() || digits.length !== 10) return;

    onAddFieldManager({
      name: fmName.trim(),
      mobile: digits,
      zone: fmZone,
      password: fmPasswordMode === 'INITIAL' ? fmInitialPassword || 'devi123' : undefined,
      requireFirstTimeSetup: fmPasswordMode === 'FIRST_TIME',
    });

    setTeamActionToast(
      `Added On-Field Manager ${fmName.trim()} (${digits}) for ${fmZone}.`
    );
    setFmName('');
    setFmMobile('');
    setFmInitialPassword('');
  };

  const handleCreateTechnician = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = techMobile.replace(/\D/g, '').slice(0, 10);
    if (!techName.trim() || digits.length !== 10) return;

    onAddTechnician({
      name: techName.trim(),
      mobile: digits,
      zone: techZone,
      maxTicketLimit: 3,
      password:
        techPasswordMode === 'INITIAL' ? techInitialPassword || 'devi123' : undefined,
      requireFirstTimeSetup: techPasswordMode === 'FIRST_TIME',
    });

    setTeamActionToast(
      `Added Technician ${techName.trim()} (${digits}) for ${techZone} (Max 3 Tickets).`
    );
    setTechName('');
    setTechMobile('');
    setTechInitialPassword('');
  };

  const handleUpdateSecurityPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pinDraft.trim();
    if (cleanPin.length !== 5) {
      setTeamActionToast('Security PIN must be exactly 5 characters.');
      return;
    }
    setSecurityPin(cleanPin);
    setTeamActionToast(`Employee Removal 5-Character Security PIN updated to "${cleanPin}".`);
  };

  const handleConfirmEmployeeRemoval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRemovalTarget) return;

    if (enteredRemovalPin !== securityPin) {
      setRemovalPinError(
        `Incorrect 5-character Security PIN. Enter "${securityPin}" to authorize removal.`
      );
      return;
    }

    if (pendingRemovalTarget.role === 'FIELD_MANAGER') {
      onRemoveFieldManager(pendingRemovalTarget.id);
    } else {
      onRemoveTechnician(pendingRemovalTarget.id);
    }

    setTeamActionToast(
      `Removed ${
        pendingRemovalTarget.role === 'FIELD_MANAGER' ? 'On-Field Manager' : 'Technician'
      } ${pendingRemovalTarget.name} (${pendingRemovalTarget.mobile}) after 2-step PIN verification.`
    );
    setPendingRemovalTarget(null);
    setEnteredRemovalPin('');
    setRemovalPinError(null);
  };

  const filteredTickets =
    zoneFilter === 'ALL'
      ? dataset.tickets
      : dataset.tickets.filter((t) => t.zone === zoneFilter);

  return (
    <div className="space-y-5">
      <InstructionsBox />

      {/* Ops Command Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 shrink-0">
              OPS COMMAND
            </span>
            <span className="text-xs font-mono text-slate-600 truncate">{opsEmail}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenGovernanceModal}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 inline-flex items-center gap-1 transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Terms</span>
            </button>
            <button
              type="button"
              onClick={onOpsLogout}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 inline-flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1 border-t border-slate-100">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Devi RSA — Fleet Dispatch &amp; Hierarchy Control
            </h1>
            <p className="text-xs text-slate-500">
              Dummy Demo Mode · Pre-loaded Gurugram EV Fleet Sandbox
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold self-start sm:self-auto">
            Dummy Demo Mode
          </span>
        </div>
      </div>

      {/* Main Navigation Segmented Tabs + Zone Filter */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-slate-200/80 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('LIVE_OPS')}
            className={`px-3 py-2.5 min-h-[44px] text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'LIVE_OPS'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>Live Ops ({dataset.tickets.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('TEAM_MGMT')}
            className={`px-3 py-2.5 min-h-[44px] text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'TEAM_MGMT'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>
              Team ({dataset.fieldManagers.length + dataset.technicians.length})
            </span>
          </button>
        </div>

        {activeTab === 'LIVE_OPS' && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setZoneFilter('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                zoneFilter === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Zones
            </button>
            {ROUTE_ZONES.map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setZoneFilter(zone)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  zoneFilter === zone
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'LIVE_OPS' ? (
        <div className="space-y-5">
          {/* Technician Load Matrix Strip (Max 3 Tickets / Tech) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Technician Load Matrix
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
                Max 3 / Tech
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {dataset.technicians.map((tech) => {
                const activeCount = getTechActiveCount(tech.id);
                const isFull = activeCount >= tech.maxTicketLimit;
                return (
                  <div
                    key={tech.id}
                    className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {tech.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums shrink-0 ${
                          isFull
                            ? 'bg-red-600 text-white'
                            : activeCount > 0
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {activeCount}/{tech.maxTicketLimit}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {tech.zone} · <span className="font-mono">{tech.mobile}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isFull
                            ? 'bg-red-600'
                            : activeCount === 2
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                        }`}
                        style={{
                          width: `${Math.min(100, (activeCount / tech.maxTicketLimit) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono">
                      <span>★ {tech.ratingAvg.toFixed(1)}</span>
                      <span>{tech.distanceKm} km</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {overrideNotice && (
            <div className="p-3.5 rounded-2xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-between gap-2 shadow-sm">
              <span>{overrideNotice}</span>
              <button
                type="button"
                onClick={() => setOverrideNotice(null)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 hover:text-white shrink-0"
              >
                OK
              </button>
            </div>
          )}

          {/* Master All Tickets Cards with Manual Override & Two-Way Ratings */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Live Tickets &amp; Two-Way Ratings
                </h2>
                <p className="text-xs text-slate-500">
                  Manual override assignment &amp; Rider ↔ Tech ratings
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-mono font-bold tabular-nums shrink-0">
                {filteredTickets.length} Tickets
              </span>
            </div>

            <div className="space-y-3.5">
              {filteredTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {ticket.id}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-800 text-[11px] font-bold">
                        {ticket.zone}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getTicketStatusPill(
                        ticket.status
                      )}`}
                    >
                      {ticket.status.replace(/_/g, ' ')}
                      {ticket.etaMinutes ? ` · ${ticket.etaMinutes}m` : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center text-xs">
                    {/* Ticket Telemetry */}
                    <div className="lg:col-span-5 space-y-1 text-slate-600">
                      <div className="text-slate-900 font-bold">{ticket.issueSummary}</div>
                      <div>
                        Rider: <strong className="text-slate-800">{ticket.riderName}</strong> (
                        {ticket.riderMobile}) ·{' '}
                        <span className="font-mono font-semibold">{ticket.bikeId}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-600">
                        Battery: {ticket.batterySerialId} · Allotment: {ticket.vehicleAllotmentDays}d ago · Fee: ₹{ticket.repairChargeAmount}
                      </div>
                    </div>

                    {/* Manual Override Assignment */}
                    <div className="lg:col-span-4">
                      {ticket.status !== 'COMPLETED' &&
                      ticket.status !== 'BATTERY_SWAP_DISPATCHED' ? (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                          <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Manual Override Assignment</span>
                          </label>
                          <select
                            value={ticket.assignedTechId || ''}
                            onChange={(e) => {
                              if (!e.target.value) return;
                              const res = onManualOverrideAssign(ticket.id, e.target.value);
                              setOverrideNotice(res.message);
                            }}
                            className="w-full min-h-[40px] px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900"
                          >
                            <option value="">
                              {ticket.assignedTechName
                                ? `Tech: ${ticket.assignedTechName} (Change...)`
                                : 'Unassigned — Select Tech...'}
                            </option>
                            {dataset.technicians.map((t) => {
                              const load = getTechActiveCount(t.id);
                              const full =
                                load >= t.maxTicketLimit && t.id !== ticket.assignedTechId;
                              return (
                                <option key={t.id} value={t.id} disabled={full}>
                                  {t.name} ({t.zone}) · {load}/{t.maxTicketLimit}
                                  {full ? ' [FULL]' : ''}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
                          {ticket.status === 'BATTERY_SWAP_DISPATCHED'
                            ? 'Resolved via Field Battery Swap'
                            : `Closed by ${ticket.assignedTechName || 'Technician'}`}
                        </div>
                      )}
                    </div>

                    {/* Two-Way Ratings Summary */}
                    <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-2">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-slate-500">Rider→Tech</span>
                          {ticket.riderToTechRating ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-mono font-bold text-[10px]">
                              ★ {ticket.riderToTechRating.stars}/5
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono text-[10px]">Pending</span>
                          )}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white border border-slate-200 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-slate-500">Tech→Rider</span>
                          {ticket.techToRiderRating ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                              ★ {ticket.techToRiderRating.stars}/5
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono text-[10px]">Pending</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* TEAM MANAGEMENT TAB */
        <div className="space-y-5">
          {/* Editable 5-Character Security PIN Bar for 2-Step Employee Removal Lock */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-red-600 shrink-0" />
                <span>2-Step Employee Removal Security PIN (5-Character Lock)</span>
              </div>
              <p className="text-xs text-slate-500">
                Required before deleting any On-Field Manager or Technician · Current PIN:{' '}
                <strong className="font-mono text-slate-900">{securityPin}</strong>
              </p>
            </div>

            <form onSubmit={handleUpdateSecurityPin} className="flex items-center gap-2 shrink-0">
              <input
                type="text"
                maxLength={5}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.slice(0, 5))}
                placeholder="55555"
                className="w-24 min-h-[40px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-center text-slate-900"
              />
              <button
                type="submit"
                className="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                Update PIN
              </button>
            </form>
          </div>

          {teamActionToast && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs font-semibold text-emerald-950">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{teamActionToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setTeamActionToast(null)}
                className="text-emerald-800 underline shrink-0"
              >
                OK
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Section 1: On-Field Managers */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    On-Field Managers (/field)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Battery Serial ID triage &amp; zone supervision
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {dataset.fieldManagers.length} Active
                </span>
              </div>

              {/* Add On-Field Manager Form */}
              <form
                onSubmit={handleCreateFieldManager}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3"
              >
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Add On-Field Manager</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={fmName}
                    onChange={(e) => setFmName(e.target.value)}
                    placeholder="Full Name"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={fmMobile}
                    onChange={(e) => setFmMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-Digit Mobile"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-900"
                  />
                  <select
                    value={fmZone}
                    onChange={(e) => setFmZone(e.target.value as RouteZone)}
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  >
                    {ROUTE_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="radio"
                      checked={fmPasswordMode === 'FIRST_TIME'}
                      onChange={() => setFmPasswordMode('FIRST_TIME')}
                    />
                    <span>First-Time Setup</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="radio"
                      checked={fmPasswordMode === 'INITIAL'}
                      onChange={() => setFmPasswordMode('INITIAL')}
                    />
                    <span>Set Initial Password</span>
                  </label>
                </div>

                {fmPasswordMode === 'INITIAL' && (
                  <input
                    type="text"
                    value={fmInitialPassword}
                    onChange={(e) => setFmInitialPassword(e.target.value)}
                    placeholder="Initial password"
                    className="w-full min-h-[40px] px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                  />
                )}

                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  Add On-Field Manager
                </button>
              </form>

              {/* Existing On-Field Managers List */}
              <div className="space-y-2.5">
                {dataset.fieldManagers.map((fm) => (
                  <div
                    key={fm.id}
                    className="p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {fm.name}{' '}
                        <span className="font-mono font-normal text-slate-500">({fm.zone})</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-slate-600">{fm.mobile}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            fm.requireFirstTimeSetup
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {fm.requireFirstTimeSetup ? 'Setup Pending' : 'Password Active'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onResetFieldManagerPassword(fm.id);
                          setTeamActionToast(
                            `Reset password for ${fm.name}. Next login requires First-Time Password Setup.`
                          );
                        }}
                        className="px-3 py-2 min-h-[38px] rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPendingRemovalTarget({
                            role: 'FIELD_MANAGER',
                            id: fm.id,
                            name: fm.name,
                            mobile: fm.mobile,
                            zone: fm.zone,
                          });
                          setEnteredRemovalPin('');
                          setRemovalPinError(null);
                        }}
                        className="px-3 py-2 min-h-[38px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold inline-flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Technicians */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Field Technicians (/tech)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Strict Max Ticket Limit = 3 per Technician
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {dataset.technicians.length} Active
                </span>
              </div>

              {/* Add Technician Form */}
              <form
                onSubmit={handleCreateTechnician}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Add Field Technician</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-mono text-[10px] font-bold">
                    Max Limit = 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={techName}
                    onChange={(e) => setTechName(e.target.value)}
                    placeholder="Tech Name"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={techMobile}
                    onChange={(e) => setTechMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-Digit Mobile"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-900"
                  />
                  <select
                    value={techZone}
                    onChange={(e) => setTechZone(e.target.value as RouteZone)}
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                  >
                    {ROUTE_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="radio"
                      checked={techPasswordMode === 'FIRST_TIME'}
                      onChange={() => setTechPasswordMode('FIRST_TIME')}
                    />
                    <span>First-Time Setup</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="radio"
                      checked={techPasswordMode === 'INITIAL'}
                      onChange={() => setTechPasswordMode('INITIAL')}
                    />
                    <span>Set Initial Password</span>
                  </label>
                </div>

                {techPasswordMode === 'INITIAL' && (
                  <input
                    type="text"
                    value={techInitialPassword}
                    onChange={(e) => setTechInitialPassword(e.target.value)}
                    placeholder="Initial password"
                    className="w-full min-h-[40px] px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                  />
                )}

                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  Add Field Technician (Max Load = 3)
                </button>
              </form>

              {/* Existing Technicians List */}
              <div className="space-y-2.5">
                {dataset.technicians.map((tech) => {
                  const activeLoad = getTechActiveCount(tech.id);
                  return (
                    <div
                      key={tech.id}
                      className="p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 truncate">
                          <span className="truncate">{tech.name}</span>
                          <span className="font-mono text-amber-600 flex items-center gap-0.5 shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            {tech.ratingAvg.toFixed(1)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-slate-600">{tech.mobile}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-600">{tech.zone}</span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-mono text-[10px] font-bold">
                            {activeLoad}/{tech.maxTicketLimit} Load
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-0.5 ${
                              tech.requireFirstTimeSetup
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            <KeyRound className="w-2.5 h-2.5" />
                            {tech.requireFirstTimeSetup ? 'Setup Pending' : 'Active'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onResetTechnicianPassword(tech.id);
                            setTeamActionToast(
                              `Password reset for Technician ${tech.name}. Next login requires First-Time Setup.`
                            );
                          }}
                          className="px-3 py-2 min-h-[38px] rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPendingRemovalTarget({
                              role: 'TECHNICIAN',
                              id: tech.id,
                              name: tech.name,
                              mobile: tech.mobile,
                              zone: tech.zone,
                            });
                            setEnteredRemovalPin('');
                            setRemovalPinError(null);
                          }}
                          className="px-3 py-2 min-h-[38px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold inline-flex items-center gap-1 transition-colors shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2-STEP EMPLOYEE REMOVAL LOCK MODAL */}
      {pendingRemovalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-red-200 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-red-700 font-bold text-base">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>Confirm Employee Removal (2-Step Lock)</span>
              </div>
              <button
                type="button"
                onClick={() => setPendingRemovalTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
              <div className="font-bold">
                Removing{' '}
                {pendingRemovalTarget.role === 'FIELD_MANAGER'
                  ? 'On-Field Manager'
                  : 'Field Technician'}
                : {pendingRemovalTarget.name}
              </div>
              <div className="font-mono text-rose-800">
                Mobile: {pendingRemovalTarget.mobile} · Zone: {pendingRemovalTarget.zone}
              </div>
              <p className="pt-1 text-rose-900">
                यह कर्मचारी सिस्टम से स्थायी रूप से हटा दिया जाएगा। पुष्टि करने के लिए 5-अंकों का Security PIN डालें।
              </p>
            </div>

            <form onSubmit={handleConfirmEmployeeRemoval} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Enter 5-Character Security PIN (Demo PIN: {securityPin})
                </label>
                <input
                  type="password"
                  required
                  maxLength={5}
                  value={enteredRemovalPin}
                  onChange={(e) => {
                    setEnteredRemovalPin(e.target.value.slice(0, 5));
                    setRemovalPinError(null);
                  }}
                  placeholder="Enter 5-digit PIN (e.g. 55555)"
                  className="w-full min-h-[46px] px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-bold tracking-widest text-slate-900 focus:bg-white"
                />
              </div>

              {removalPinError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
                  {removalPinError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingRemovalTarget(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-sm"
                >
                  Verify PIN &amp; Remove
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
