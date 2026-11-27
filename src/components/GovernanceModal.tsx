import React from 'react';
import { Shield, Lock, Scale, FileCheck, X, CheckCircle2, AlertTriangle } from 'lucide-react';

interface GovernanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'VIRTUAL_DEMO' | 'LIVE_COMPANY';
  liveTermsAccepted: boolean;
  onAcceptLiveTerms: () => void;
  isOpsAuthenticated: boolean;
}

export const GovernanceModal: React.FC<GovernanceModalProps> = ({
  isOpen,
  onClose,
  mode,
  liveTermsAccepted,
  onAcceptLiveTerms,
  isOpsAuthenticated,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="governance-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-slate-900 shrink-0" />
            <h2 id="governance-modal-title" className="text-lg font-bold text-slate-900">
              Vatucal RSA — Ownership, Legal & Access Governance
            </h2>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* 1. Tool Name & Default Mode */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-900">
                1. Tool Identity & Default Operating State
              </span>
              <span className="text-xs font-mono text-slate-600">
                Current Mode: {mode === 'VIRTUAL_DEMO' ? 'Vatucal Virtual Demo Mode' : 'Live Company Data Mode'}
              </span>
            </div>
            <p className="text-slate-600">
              <strong>Vatucal RSA</strong> operates with <strong>Vatucal Virtual Demo Mode</strong> enabled by default.
              Pre-loaded Gurugram EV fleet dummy records allow Operations Managers, On-Field Managers, Technicians, and Riders
              to inspect the end-to-end roadside dispatch workflow before switching to live company records.
            </p>
          </div>

          {/* 2. Ownership & Intellectual Property */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <Shield className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>2. Ownership & Intellectual Property (Sole IP of Devi Prasad)</span>
            </div>
            <p className="text-slate-600">
              Vatucal RSA is created and solely owned by <strong>Devi Prasad</strong> as an independent, free-of-cost personal fun project.
              The company has <strong>zero ownership, IP rights, or administrative control</strong> over the tool&apos;s source code,
              dispatch algorithms, or system architecture. Devi Prasad has no commercial obligation, SLA liability, or employment dependency tied to this tool.
            </p>
          </div>

          {/* 3. Data Rights & Integrity */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>3. Data Rights & Operational Record Integrity</span>
            </div>
            <p className="text-slate-600">
              The company only holds rights to view, export, or delete its own operational data generated inside Live Company Data mode.
              Neither <strong>Devi Prasad</strong> nor the tool administrator can alter, fabricate, or manipulate company operational records,
              tickets, or ratings without explicit <strong>Operations Manager approval</strong>.
            </p>
          </div>

          {/* 4. Access Governance Flow */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <FileCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>4. Live Access Protocol</span>
            </div>
            <p className="text-slate-600">
              Operations Managers first review the platform in <em>Vatucal Virtual Demo Mode</em>. To unlock and switch to
              <strong> Live Company Data</strong>, an authenticated Operations Manager must explicitly click
              <strong> &ldquo;Request Live Access &amp; Accept Data Terms&rdquo;</strong> below or inside the Operations Manager portal.
            </p>
          </div>

          {/* Action area for Live Access */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {liveTermsAccepted ? (
              <div className="flex items-center gap-2 text-emerald-700 font-medium text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Live Data Governance Terms Accepted · Live Company Mode Unlocked</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-700 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {isOpsAuthenticated
                    ? 'Ready to unlock Live Company Data upon accepting terms.'
                    : 'Sign in to Operations Manager (/ops) or accept terms below to unlock Live Company Data.'}
                </span>
              </div>
            )}

            <div className="flex items-center gap-3 shrink-0">
              {!liveTermsAccepted && (
                <button
                  onClick={() => {
                    onAcceptLiveTerms();
                    onClose();
                  }}
                  className="px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Request Live Access & Accept Data Terms
                </button>
              )}
              <button
                onClick={onClose}
                className="px-4 py-2.5 min-h-[44px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
