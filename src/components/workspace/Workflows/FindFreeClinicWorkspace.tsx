import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import {
  Building2,
  MapPin,
  Phone,
  Clock,
  Languages,
  DollarSign,
  Plus,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

interface FindFreeClinicWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface ClinicListing {
  id: string;
  name: string;
  address: string;
  zipOrCity: string;
  phone: string;
  services: string[];
  costPolicy: string;
  eligibility: string;
  languages: string[];
  walkInPolicy: string;
  lastVerifiedDate: string;
}

export const FindFreeClinicWorkspace: React.FC<FindFreeClinicWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [clinics, setClinics] = useState<ClinicListing[]>(() =>
    LocalStoreService.load<ClinicListing[]>(STORAGE_KEYS.CLINICS, [])
  );
  const [selectedService, setSelectedService] = useState<string>('all');
  const [locationQuery, setLocationQuery] = useState('');
  const [walkInOnly, setWalkInOnly] = useState(false);

  // Add Clinic Form
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [zipOrCity, setZipOrCity] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState('');
  const [costPolicy, setCostPolicy] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [languages, setLanguages] = useState('');
  const [walkInPolicy, setWalkInPolicy] = useState('');
  const [lastVerifiedDate, setLastVerifiedDate] = useState('');

  const persistClinics = (next: ClinicListing[]) => {
    setClinics(next);
    LocalStoreService.save(STORAGE_KEYS.CLINICS, next);
  };

  const handleAddClinic = () => {
    if (!name.trim()) return;
    const entry: ClinicListing = {
      id: `clinic-${Date.now()}`,
      name: name.trim(),
      address: address.trim() || 'Address unverified',
      zipOrCity: zipOrCity.trim() || 'Unspecified',
      phone: phone.trim() || 'Phone unverified',
      services: services ? services.split(',').map((s) => s.trim()).filter(Boolean) : ['General Care'],
      costPolicy: costPolicy.trim() || 'Cost policy not verified',
      eligibility: eligibility.trim() || 'Eligibility not verified',
      languages: languages ? languages.split(',').map((l) => l.trim()).filter(Boolean) : ['Unverified'],
      walkInPolicy: walkInPolicy.trim() || 'Walk-in policy not verified',
      lastVerifiedDate: lastVerifiedDate.trim() || 'Unverified',
    };
    persistClinics([entry, ...clinics]);
    setName('');
    setAddress('');
    setZipOrCity('');
    setPhone('');
    setServices('');
    setCostPolicy('');
    setEligibility('');
    setLanguages('');
    setWalkInPolicy('');
    setLastVerifiedDate('');
    setShowAdd(false);
  };

  const filteredClinics = clinics.filter((c) => {
    const matchLoc =
      !locationQuery.trim() ||
      c.zipOrCity.toLowerCase().includes(locationQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(locationQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(locationQuery.toLowerCase());
    const matchService =
      selectedService === 'all' ||
      c.services.some((s) => s.toLowerCase().includes(selectedService.toLowerCase()));
    const matchWalkIn =
      !walkInOnly ||
      c.walkInPolicy.toLowerCase().includes('walk-in') ||
      c.walkInPolicy.toLowerCase().includes('drop-in') ||
      c.walkInPolicy.toLowerCase().includes('yes');
    return matchLoc && matchService && matchWalkIn;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader feature={feature} onBack={onBack} />

      {/* Honest Data Notice per Specification */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-300 block">No Live Clinic Directory Connected</strong>
          <span>
            This workspace does not contain fabricated clinic listings or pretend live availability. Record and track clinics you verify yourself (e.g. from HRSA, local 211, or health department pages) along with their last-checked date.
          </span>
        </div>
      </div>

      {/* Filter & Add Bar */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">
              Your Verified Clinic Directory ({clinics.length} Saved)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Filter by ZIP, city, or name..."
                className="w-48 pl-7 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white"
              />
            </div>

            <button
              onClick={() => setShowAdd(!showAdd)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Verified Clinic</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
          <span className="text-xs text-slate-400 font-medium">Service Filter:</span>
          {['all', 'Primary Care', 'Dental', 'Mental Health', 'Pharmacy'].map((srv) => (
            <button
              key={srv}
              onClick={() => setSelectedService(srv)}
              className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
                selectedService === srv
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {srv === 'all' ? 'All Services' : srv}
            </button>
          ))}

          <label className="ml-auto flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={walkInOnly}
              onChange={(e) => setWalkInOnly(e.target.checked)}
              className="rounded accent-emerald-400"
            />
            <span>Walk-ins only</span>
          </label>
        </div>
      </div>

      {/* Add Clinic Form */}
      {showAdd && (
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-white">Add Clinic Record</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clinic Name *"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={zipOrCity}
              onChange={(e) => setZipOrCity(e.target.value)}
              placeholder="City or ZIP Code"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street Address"
              className="sm:col-span-2 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="date"
              value={lastVerifiedDate}
              onChange={(e) => setLastVerifiedDate(e.target.value)}
              title="Last checked date"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={services}
              onChange={(e) => setServices(e.target.value)}
              placeholder="Services (comma-separated, e.g. Primary Care, Dental)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={costPolicy}
              onChange={(e) => setCostPolicy(e.target.value)}
              placeholder="Cost / Sliding Scale Policy"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              placeholder="Languages Spoken (comma-separated)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              placeholder="Eligibility Requirements"
              className="sm:col-span-2 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={walkInPolicy}
              onChange={(e) => setWalkInPolicy(e.target.value)}
              placeholder="Walk-in / Appointment Policy"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300">
              Cancel
            </button>
            <button
              onClick={handleAddClinic}
              disabled={!name.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
            >
              Save Clinic Listing
            </button>
          </div>
        </div>
      )}

      {/* Clinic Cards */}
      {filteredClinics.length === 0 ? (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          {clinics.length === 0
            ? 'No clinic listings saved yet. Click "Add Verified Clinic" to log real clinics you have checked.'
            : 'No saved clinics match your filters.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClinics.map((clinic) => (
            <div
              key={clinic.id}
              className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{clinic.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono">
                      {clinic.zipOrCity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{clinic.address}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Last Checked: {clinic.lastVerifiedDate}</span>
                  </span>
                  <button
                    onClick={() => persistClinics(clinics.filter((c) => c.id !== clinic.id))}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {clinic.services.map((srv, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-white/5 text-slate-200"
                  >
                    {srv}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/70 border border-white/5 space-y-1">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" /> Cost & Co-pays:
                  </span>
                  <p className="text-slate-300">{clinic.costPolicy}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-white/5 space-y-1">
                  <span className="text-cyan-400 font-semibold flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5" /> Spoken Languages:
                  </span>
                  <p className="text-slate-300">{clinic.languages.join(', ')}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-300 flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300">Walk-in & Appointment Policy: </strong>
                  <span>{clinic.walkInPolicy}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 text-xs">
                <span className="text-slate-400">{clinic.eligibility}</span>
                {clinic.phone !== 'Phone unverified' && (
                  <a
                    href={`tel:${clinic.phone.replace(/\D/g, '')}`}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{clinic.phone}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
