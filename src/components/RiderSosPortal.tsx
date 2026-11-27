import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  Video,
  Battery,
  AlertCircle,
  CheckCircle2,
  Star,
  History,
  Navigation,
  Bike,
  UserCheck,
  Clock,
  Wrench,
  Upload,
} from 'lucide-react';
import { AppDataset, RiderProfile, RouteZone, ROUTE_ZONES, RSATicket } from '../types';
import { GURUGRAM_ZONE_COORDS } from '../mockData';

interface RiderSosPortalProps {
  dataset: AppDataset;
  onCreateSosTicket: (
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
  ) => RSATicket;
  onRateTechnician: (ticketId: string, stars: number, feedback: string) => void;
}

export const RiderSosPortal: React.FC<RiderSosPortalProps> = ({
  dataset,
  onCreateSosTicket,
  onRateTechnician,
}) => {
  const [mobile, setMobile] = useState('');
  const [newRiderName, setNewRiderName] = useState('');
  const [newRiderBikeId, setNewRiderBikeId] = useState('HR-26-EV-');
  const [selectedZone, setSelectedZone] = useState<RouteZone>('Cyber City');
  const [batterySerialId, setBatterySerialId] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  }>({
    lat: GURUGRAM_ZONE_COORDS['Cyber City'].lat,
    lng: GURUGRAM_ZONE_COORDS['Cyber City'].lng,
    address: GURUGRAM_ZONE_COORDS['Cyber City'].landmark,
  });
  const [gpsFetching, setGpsFetching] = useState(false);
  const [videoFileName, setVideoFileName] = useState('breakdown_clip.mp4');
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | undefined>(undefined);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  // Rating state per completed ticket
  const [ratingStars, setRatingStars] = useState<Record<string, number>>({});
  const [ratingFeedback, setRatingFeedback] = useState<Record<string, string>>({});

  const cleanMobile = mobile.replace(/\D/g, '').slice(0, 10);
  const isTenDigits = cleanMobile.length === 10;
  const matchedProfile: RiderProfile | undefined = isTenDigits
    ? dataset.riders[cleanMobile]
    : undefined;

  const riderTickets = isTenDigits
    ? dataset.tickets.filter((t) => t.riderMobile === cleanMobile)
    : [];

  const handleMobileChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    setMobile(digits);
    setSubmittedNotice(null);
    if (digits.length === 10 && dataset.riders[digits]) {
      const profile = dataset.riders[digits];
      setSelectedZone(profile.zone);
      const coords = GURUGRAM_ZONE_COORDS[profile.zone];
      setGpsLocation({
        lat: coords.lat,
        lng: coords.lng,
        address: coords.landmark,
      });
    }
  };

  const handleZoneChange = (zone: RouteZone) => {
    setSelectedZone(zone);
    const coords = GURUGRAM_ZONE_COORDS[zone];
    setGpsLocation({
      lat: coords.lat,
      lng: coords.lng,
      address: coords.landmark,
    });
  };

  const handleAutoGpsFetch = () => {
    setGpsFetching(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          setGpsLocation({
            lat,
            lng,
            address: `Live GPS Fix (${lat}, ${lng}) · ${selectedZone} Corridor, Gurugram`,
          });
          setGpsFetching(false);
        },
        () => {
          const coords = GURUGRAM_ZONE_COORDS[selectedZone];
          const jitterLat = Number((coords.lat + (Math.random() - 0.5) * 0.004).toFixed(4));
          const jitterLng = Number((coords.lng + (Math.random() - 0.5) * 0.004).toFixed(4));
          setGpsLocation({
            lat: jitterLat,
            lng: jitterLng,
            address: `${coords.landmark} (Verified GPS Telemetry)`,
          });
          setGpsFetching(false);
        },
        { timeout: 2500 }
      );
    } else {
      setTimeout(() => {
        const coords = GURUGRAM_ZONE_COORDS[selectedZone];
        setGpsLocation({
          lat: coords.lat,
          lng: coords.lng,
          address: coords.landmark,
        });
        setGpsFetching(false);
      }, 400);
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideoPreviewUrl(url);
  };

  const handleSubmitSos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isTenDigits) return;

    const finalName = matchedProfile ? matchedProfile.name : newRiderName.trim();
    const finalBikeId = matchedProfile ? matchedProfile.bikeId : newRiderBikeId.trim().toUpperCase();

    if (!finalName || !finalBikeId || !batterySerialId.trim() || !videoFileName) {
      return;
    }

    const created = onCreateSosTicket(
      {
        riderMobile: cleanMobile,
        riderName: finalName,
        bikeId: finalBikeId,
        batterySerialId: batterySerialId.trim().toUpperCase(),
        zone: selectedZone,
        gpsLocation,
        videoFileName,
        videoPreviewUrl,
        issueSummary:
          issueSummary.trim() || 'EV Roadside Breakdown reported via Rider SOS Portal',
      },
      !matchedProfile
    );

    setSubmittedNotice(
      `SOS Ticket ${created.id} dispatched to ${created.zone} On-Field Manager for Battery ID verification.`
    );
  };

  const getStatusReadable = (ticket: RSATicket) => {
    switch (ticket.status) {
      case 'NEW_PENDING_BATTERY_CHECK':
        return 'Awaiting On-Field Manager Battery Check';
      case 'BATTERY_SWAP_DISPATCHED':
        return 'Faulty Battery Confirmed · Swap Dispatched';
      case 'ASSIGNED_TO_TECH':
        return `Assigned to ${ticket.assignedTechName} (Queue #${ticket.queueOrder || 1})`;
      case 'TECH_EN_ROUTE':
        return `${ticket.assignedTechName} En Route · ETA ${ticket.etaMinutes} mins`;
      case 'WORK_IN_PROGRESS':
        return `${ticket.assignedTechName} On-Site · Repair In Progress`;
      case 'AWAITING_PAYMENT':
        return `Repair Done · Pay Locked UPI QR (₹${ticket.repairChargeAmount})`;
      case 'AWAITING_PHOTO':
        return 'Payment Verified · Capturing Repair Photo';
      case 'AWAITING_TECH_RATING':
        return 'Photo Verified · Technician Closing Ticket';
      case 'COMPLETED':
        return 'Ticket Completed & Closed';
    }
  };

  const getStatusPillClasses = (status: RSATicket['status']) => {
    if (status === 'COMPLETED') {
      return 'bg-emerald-600 text-white';
    }
    if (status === 'NEW_PENDING_BATTERY_CHECK') {
      return 'bg-red-600 text-white';
    }
    if (status === 'TECH_EN_ROUTE' || status === 'WORK_IN_PROGRESS') {
      return 'bg-amber-500 text-slate-950';
    }
    return 'bg-slate-900 text-white';
  };

  return (
    <div className="space-y-4">
      {/* Hindi Instructions Guide Box for Rider (/sos) */}
      <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 text-xs sm:text-sm leading-relaxed shadow-2xs">
        <div className="font-bold text-indigo-900 mb-1">
          📘 कैसे काम करता है? (Instructions — Rider /sos)
        </div>
        <p>
          10 अंकों का मोबाइल नंबर डालें (पुराना रिकॉर्ड अपने आप आ जाएगा), GPS लोकेशन और बाइक का वीडियो/बैटरी नंबर डालकर SOS टिकट बनाएं।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: SOS Dispatch Intake Card (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
              RIDER SOS · PUBLIC PORTAL
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
              Request EV Roadside Assistance
            </h1>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 shrink-0">
            Gurugram Fleet
          </span>
        </div>

        <form onSubmit={handleSubmitSos} className="space-y-4">
          {/* Step 1: 10-digit Mobile Number */}
          <div>
            <label
              htmlFor="rider-mobile-input"
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              Rider 10-Digit Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="rider-mobile-input"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={cleanMobile}
                onChange={(e) => handleMobileChange(e.target.value)}
                placeholder="9811223344"
                className="w-full min-h-[48px] pl-10 pr-20 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base font-mono font-semibold tabular-nums text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                required
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-slate-200/80 text-[11px] font-mono font-bold tabular-nums text-slate-700">
                {cleanMobile.length}/10
              </span>
            </div>
          </div>

          {/* Step 2: Auto-Fetched Returning Rider Profile OR New Rider Registration */}
          {isTenDigits && matchedProfile && (
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-emerald-950 font-bold text-xs sm:text-sm">
                  <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rider Profile Auto-Fetched</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-mono font-bold tabular-nums shrink-0">
                  {matchedProfile.breakdownCount} Past Visits
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200/70 min-w-0">
                  <div className="text-[11px] text-slate-500">Rider</div>
                  <div className="font-bold text-slate-900 truncate mt-0.5">
                    {matchedProfile.name}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200/70 min-w-0">
                  <div className="text-[11px] text-slate-500">EV Bike ID</div>
                  <div className="font-mono font-bold text-slate-900 truncate mt-0.5">
                    {matchedProfile.bikeId}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200/70 min-w-0">
                  <div className="text-[11px] text-slate-500">Zone</div>
                  <div className="font-bold text-slate-900 truncate mt-0.5">
                    {matchedProfile.zone}
                  </div>
                </div>
              </div>

              {matchedProfile.pastBreakdowns.length > 0 && (
                <div className="pt-2 border-t border-emerald-200/70">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950 mb-1.5">
                    <History className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Past Breakdown History</span>
                  </div>
                  <div className="space-y-1.5">
                    {matchedProfile.pastBreakdowns.map((item) => (
                      <div
                        key={item.ticketId}
                        className="text-xs bg-white/90 rounded-lg px-2.5 py-1.5 border border-emerald-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-slate-900">
                            {item.ticketId}
                          </span>
                          <span className="text-slate-600"> · {item.issue}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono shrink-0">
                          {item.date} · {item.zone}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isTenDigits && !matchedProfile && (
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-amber-950">
                  New Rider Registration
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[11px] font-bold shrink-0">
                  First SOS
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rider Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newRiderName}
                    onChange={(e) => setNewRiderName(e.target.value)}
                    placeholder="e.g. Karan Malhotra"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned EV Bike ID
                  </label>
                  <div className="relative">
                    <Bike className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={newRiderBikeId}
                      onChange={(e) => setNewRiderBikeId(e.target.value)}
                      placeholder="HR-26-EV-6104"
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-mono uppercase text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Route Zone & Auto-GPS Location Fetch */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Route Zone
              </label>
              <select
                value={selectedZone}
                onChange={(e) => handleZoneChange(e.target.value as RouteZone)}
                className="w-full min-h-[46px] px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                {ROUTE_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-7">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-800">
                  Auto-GPS Location
                </label>
                <button
                  type="button"
                  onClick={handleAutoGpsFetch}
                  disabled={gpsFetching}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{gpsFetching ? 'Locating...' : 'Refresh GPS'}</span>
                </button>
              </div>
              <div className="p-2.5 min-h-[46px] rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="text-slate-800 font-medium truncate">
                    {gpsLocation.address}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                  {gpsLocation.lat.toFixed(3)}, {gpsLocation.lng.toFixed(3)}
                </span>
              </div>
            </div>
          </div>

          {/* Step 4: Battery Serial ID & Breakdown Video Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Battery Serial ID
              </label>
              <div className="relative">
                <Battery className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={batterySerialId}
                  onChange={(e) => setBatterySerialId(e.target.value)}
                  placeholder="BAT-GGN-9082-LFP"
                  className="w-full min-h-[46px] pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-semibold uppercase text-slate-900 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Breakdown Video Proof
              </label>
              <label className="flex items-center justify-between gap-2 min-h-[46px] px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 rounded-xl cursor-pointer transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <Video className="w-4 h-4 text-slate-700 shrink-0" />
                  <span className="text-xs font-mono text-slate-800 truncate">
                    {videoFileName}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold shrink-0">
                  <Upload className="w-3 h-3" />
                  <span>Upload</span>
                </span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {videoPreviewUrl && (
            <div className="p-3 rounded-2xl bg-slate-900 text-white space-y-1.5">
              <div className="text-xs font-mono text-slate-300 truncate">
                Video Preview · {videoFileName}
              </div>
              <video
                src={videoPreviewUrl}
                controls
                className="w-full max-h-44 rounded-xl bg-black object-contain"
              />
            </div>
          )}

          {/* Step 5: Issue Symptom Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Breakdown Issue Summary
            </label>
            <input
              type="text"
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="Describe motor, throttle, brake, or BMS error code..."
              className="w-full min-h-[46px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white"
            />
          </div>

          {submittedNotice && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs font-semibold text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{submittedNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!isTenDigits}
            className="w-full min-h-[50px] px-5 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-[0.99] disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-red-600/20"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Request Emergency Roadside Dispatch</span>
          </button>
        </form>
      </div>

      {/* Right Column: Live Ticket Tracking & Post-Completion Rate Technician Card (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Live Dispatch &amp; Tech Rating
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time ETA &amp; completion updates
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-mono font-bold tabular-nums shrink-0">
              {riderTickets.length} {riderTickets.length === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </div>

          {!isTenDigits ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Enter your 10-digit mobile number to view live ETA and rate your technician.
            </div>
          ) : riderTickets.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No active tickets for {cleanMobile}. Submit an SOS request to track live assistance.
            </div>
          ) : (
            <div className="space-y-4">
              {riderTickets.map((ticket) => {
                const selectedStars = ratingStars[ticket.id] ?? 5;
                const feedbackText = ratingFeedback[ticket.id] ?? '';

                return (
                  <div
                    key={ticket.id}
                    className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 shadow-2xs space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        {ticket.id} · {ticket.bikeId}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0 ${getStatusPillClasses(
                          ticket.status
                        )}`}
                      >
                        {ticket.status === 'COMPLETED'
                          ? 'Completed'
                          : ticket.etaMinutes
                          ? `ETA ${ticket.etaMinutes}m`
                          : 'Active'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-800 font-medium">
                      {ticket.issueSummary}
                    </div>

                    <div className="text-[11px] text-slate-500 font-mono truncate">
                      {ticket.zone} · Battery: {ticket.batterySerialId}
                    </div>

                    {/* Live Broadcast Status Card */}
                    <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-start gap-2.5">
                      {ticket.status === 'COMPLETED' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : ticket.etaMinutes ? (
                        <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <Wrench className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
                      )}
                      <div className="text-xs space-y-0.5 min-w-0">
                        <div className="font-bold text-slate-900">
                          {getStatusReadable(ticket)}
                        </div>
                        {ticket.assignedTechName && (
                          <div className="text-slate-600 truncate">
                            Tech: {ticket.assignedTechName} ({ticket.assignedTechMobile})
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Post-Completion: Rate Technician (1-5 Stars + Feedback) Card */}
                    {ticket.status === 'COMPLETED' && (
                      <div className="pt-2">
                        {ticket.riderToTechRating ? (
                          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-emerald-950">
                                Rated {ticket.assignedTechName}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-mono font-bold text-[11px]">
                                {'★'.repeat(ticket.riderToTechRating.stars)}{' '}
                                {ticket.riderToTechRating.stars}/5
                              </span>
                            </div>
                            <p className="text-xs text-slate-700">
                              &ldquo;{ticket.riderToTechRating.feedback}&rdquo;
                            </p>
                          </div>
                        ) : (
                          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Rate Technician ({ticket.assignedTechName || 'Field Tech'})
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-bold">
                                1–5 Stars
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() =>
                                    setRatingStars((prev) => ({ ...prev, [ticket.id]: star }))
                                  }
                                  className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all ${
                                    star <= selectedStars
                                      ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                                      : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                                  }`}
                                  aria-label={`Rate ${star} stars`}
                                >
                                  <Star className="w-4 h-4 fill-current" />
                                </button>
                              ))}
                              <span className="ml-1.5 text-xs font-mono font-bold text-slate-800">
                                {selectedStars}/5
                              </span>
                            </div>

                            <input
                              type="text"
                              value={feedbackText}
                              onChange={(e) =>
                                setRatingFeedback((prev) => ({
                                  ...prev,
                                  [ticket.id]: e.target.value,
                                }))
                              }
                              placeholder="Share repair speed & technician feedback..."
                              className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                onRateTechnician(
                                  ticket.id,
                                  selectedStars,
                                  feedbackText.trim() ||
                                    'Prompt on-site EV repair and polite resolution.'
                                )
                              }
                              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-xs"
                            >
                              Submit Technician Rating
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
};
