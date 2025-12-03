'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, XCircle, Clock, FileText, Mail, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { updateStatus } from './actions';
import type { Claim } from '@/lib/db';

interface ClaimsDashboardProps {
  initialClaims: Claim[];
}

export default function ClaimsDashboard({ initialClaims }: ClaimsDashboardProps) {
  const [claims, setClaims] = useState(initialClaims);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleStatusUpdate = (id: string, newStatus: string) => {
    // Optimistic update
    setClaims(claims.map(claim =>
      claim.id === id ? { ...claim, status: newStatus } : claim
    ));

    // Update database
    startTransition(async () => {
      await updateStatus(id, newStatus);
    });
  };

  const handleCardClick = (claim: Claim) => {
    setSelectedClaim(claim);
    setIsDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm";
    const normalizedStatus = status?.toLowerCase();

    switch(normalizedStatus) {
      case 'approved':
        return (
          <span className={`${baseClasses} bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-300/50 shadow-green-200/50`}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className={`${baseClasses} bg-gradient-to-r from-red-100 to-rose-100 text-red-700 border border-red-300/50 shadow-red-200/50`}>
            <XCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border border-amber-300/50 shadow-amber-200/50`}>
            <Clock className="w-3.5 h-3.5" />
            Pending
          </span>
        );
    }
  };

  const isPending_status = (status: string) => {
    return status?.toLowerCase() === 'pending';
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {claims.map((claim) => (
          <div
            key={claim.id}
            onClick={() => handleCardClick(claim)}
            className="group relative bg-white rounded-2xl border border-slate-200/60 shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden backdrop-blur-sm cursor-pointer"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <div className="bg-white/95 backdrop-blur-sm px-5 py-3 rounded-xl border-2 border-blue-500 shadow-xl opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-300">
                <div className="text-blue-700 font-bold text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Click to view more
                </div>
              </div>
            </div>

            <div className="relative p-6">
              <div className="flex justify-between items-start mb-5">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5 group-hover:text-blue-900 transition-colors truncate">
                    {claim.email_subject || 'No Subject'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{claim.email_to || 'No recipient'}</span>
                  </p>
                </div>
                <div className="flex-shrink-0 ml-2">
                  {getStatusBadge(claim.status)}
                </div>
              </div>

              <div className="relative bg-gradient-to-br from-slate-50 to-blue-50/50 rounded-xl p-4 mb-5 border border-slate-200/50 shadow-inner overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-2xl" />

                <p className="relative text-xs text-slate-600 mb-2 uppercase tracking-wider font-bold">
                  Email Preview
                </p>
                <p className="relative text-sm text-slate-700 line-clamp-3">
                  {claim.email_body || 'No email content'}
                </p>
              </div>

              {isPending_status(claim.status) && (
                <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleStatusUpdate(claim.id, 'approved')}
                    disabled={isPending}
                    className="flex-1 relative bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 hover:scale-105 active:scale-95 overflow-hidden group/btn disabled:opacity-50"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                    <CheckCircle2 className="relative w-4 h-4" />
                    <span className="relative">Approve</span>
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(claim.id, 'rejected')}
                    disabled={isPending}
                    className="flex-1 relative bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:scale-105 active:scale-95 overflow-hidden group/btn disabled:opacity-50"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                    <XCircle className="relative w-4 h-4" />
                    <span className="relative">Reject</span>
                  </button>
                </div>
              )}

              {!isPending_status(claim.status) && (
                <div className="text-center py-3 text-sm text-slate-500 font-semibold bg-slate-50 rounded-lg border border-slate-100">
                  Action completed
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {claims.length === 0 && (
        <div className="mt-10 text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 mb-4">
            <Mail className="w-8 h-8 text-slate-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            No Claims Found
          </h3>
          <p className="text-slate-600 font-medium">
            There are no claims in the database
          </p>
        </div>
      )}

      {claims.filter(c => isPending_status(c.status)).length === 0 && claims.length > 0 && (
        <div className="mt-10 text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            All Claims Processed
          </h3>
          <p className="text-slate-600 font-medium">
            There are no pending claims to review
          </p>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white to-blue-50/30">
          {selectedClaim && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent mb-2">
                      Email Details
                    </DialogTitle>
                    <DialogDescription className="text-base font-medium text-slate-600">
                      Claim #{selectedClaim.claim_number?.slice(0, 8) || selectedClaim.id.slice(0, 8)}
                    </DialogDescription>
                  </div>
                  {getStatusBadge(selectedClaim.status)}
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Email To */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200/50 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-600 rounded-lg">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">To</h3>
                      <p className="text-lg font-semibold text-slate-900">{selectedClaim.email_to || 'No recipient'}</p>
                    </div>
                  </div>
                </div>

                {/* Email Subject */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Mail className="w-5 h-5 text-slate-600" />
                    <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">Subject</h3>
                  </div>
                  <p className="text-xl font-bold text-slate-900">
                    {selectedClaim.email_subject || 'No Subject'}
                  </p>
                </div>

                {/* Email Body */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-slate-600" />
                    <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">Email Body</h3>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                      {selectedClaim.email_body || 'No email content'}
                    </p>
                  </div>
                </div>

                {isPending_status(selectedClaim.status) && (
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedClaim.id, 'approved');
                        setIsDialogOpen(false);
                      }}
                      disabled={isPending}
                      className="flex-1 relative bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 hover:scale-105 active:scale-95 overflow-hidden group disabled:opacity-50"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                      <CheckCircle2 className="relative w-5 h-5" />
                      <span className="relative text-base">Approve Claim</span>
                    </button>
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedClaim.id, 'rejected');
                        setIsDialogOpen(false);
                      }}
                      disabled={isPending}
                      className="flex-1 relative bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:scale-105 active:scale-95 overflow-hidden group disabled:opacity-50"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                      <XCircle className="relative w-5 h-5" />
                      <span className="relative text-base">Reject Claim</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
