import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import {
  Clock,
  Accessibility,
  Plus,
  Trash2,
  AlertTriangle,
  Search,
} from 'lucide-react';

interface LostInCollegeWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface CampusLocation {
  id: string;
  name: string;
  category: 'Administration' | 'Academics' | 'Student Services' | 'Health';
  floorAndRoom: string;
  hours: string;
  phone: string;
  accessibleEntrance: string;
  directionsFromMainGate: string[];
  lastUpdated: string;
}

export const LostInCollegeWorkspace: React.FC<LostInCollegeWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [locations, setLocations] = useState<CampusLocation[]>(() =>
    LocalStoreService.load<CampusLocation[]>(STORAGE_KEYS.CAMPUS_LOCATIONS, [])
  );
  const [selectedLocId, setSelectedLocId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<CampusLocation[]>(STORAGE_KEYS.CAMPUS_LOCATIONS, []);
    return loaded[0]?.id || null;
  });
  const [accessibleRouteOnly, setAccessibleRouteOnly] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [showAdd, setShowAdd] = useState(locations.length === 0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CampusLocation['category']>('Administration');
  const [floorAndRoom, setFloorAndRoom] = useState('');
  const [hours, setHours] = useState('');
  const [phone, setPhone] = useState('');
  const [accessibleEntrance, setAccessibleEntrance] = useState('');
  const [directionsText, setDirectionsText] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const persistLocations = (next: CampusLocation[]) => {
    setLocations(next);
    LocalStoreService.save(STORAGE_KEYS.CAMPUS_LOCATIONS, next);
  };

  const handleAddLocation = () => {
    if (!name.trim()) return;
    const item: CampusLocation = {
      id: `loc-${Date.now()}`,
      name: name.trim(),
      category,
      floorAndRoom: floorAndRoom.trim() || 'Room / floor not specified',
      hours: hours.trim() || 'Office hours not verified',
      phone: phone.trim() || 'Not specified',
      accessibleEntrance: accessibleEntrance.trim(),
      directionsFromMainGate: directionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      lastUpdated: lastUpdated.trim() || new Date().toLocaleDateString(),
    };
    const next = [item, ...locations];
    persistLocations(next);
    setSelectedLocId(item.id);
    setName('');
    setFloorAndRoom('');
    setHours('');
    setPhone('');
    setAccessibleEntrance('');
    setDirectionsText('');
    setLastUpdated('');
    setShowAdd(false);
  };

  const filteredLocations = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.floorAndRoom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedLoc = filteredLocations.find((l) => l.id === selectedLocId) || filteredLocations[0] || null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader feature={feature} onBack={onBack} />

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-300 block">Campus Directory Must Be Added From Your Real Campus</strong>
          <span>
            No fictional campus buildings are pre-loaded. Add your actual university offices, classrooms, hours, and verified accessible entrances to build your personal campus guide.
          </span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved campus destinations..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={accessibleRouteOnly}
              onChange={(e) => setAccessibleRouteOnly(e.target.checked)}
              className="rounded accent-cyan-400"
            />
            <Accessibility className="w-4 h-4 text-cyan-400" />
            <span>Show Accessible Route Info</span>
          </label>

          <button
            onClick={() => setShowAdd(!showAdd)}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Campus Destination</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-white">Add Campus Building or Office</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Office / Building Name *"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CampusLocation['category'])}
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            >
              <option>Administration</option>
              <option>Academics</option>
              <option>Student Services</option>
              <option>Health</option>
            </select>
            <input
              type="text"
              value={floorAndRoom}
              onChange={(e) => setFloorAndRoom(e.target.value)}
              placeholder="Building, Floor & Room #"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="Office Hours (e.g. Mon-Fri 9am-4pm)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / Extension"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="date"
              value={lastUpdated}
              onChange={(e) => setLastUpdated(e.target.value)}
              title="Date verified"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={accessibleEntrance}
              onChange={(e) => setAccessibleEntrance(e.target.value)}
              placeholder="Verified accessible entrance / elevator details (leave blank if unknown)"
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <textarea
              rows={3}
              value={directionsText}
              onChange={(e) => setDirectionsText(e.target.value)}
              placeholder="Walking directions (one step per line)..."
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            {locations.length > 0 && (
              <button onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
            )}
            <button
              onClick={handleAddLocation}
              disabled={!name.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
            >
              Save Destination
            </button>
          </div>
        </div>
      )}

      {filteredLocations.length > 0 && selectedLoc ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            {filteredLocations.map((loc) => {
              const isSelected = selectedLoc.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocId(loc.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-1.5 ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-white">{loc.name}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = locations.filter((item) => item.id !== loc.id);
                        persistLocations(next);
                        if (selectedLocId === loc.id) setSelectedLocId(next[0]?.id || null);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">{loc.floorAndRoom}</p>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300 inline-block font-mono">
                    {loc.category}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedLoc.name}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{selectedLoc.floorAndRoom}</p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-white/5">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>{selectedLoc.hours}</span>
              </div>
            </div>

            {accessibleRouteOnly && (
              <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-cyan-200 flex items-start gap-3">
                <Accessibility className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-cyan-300 font-semibold block mb-0.5">
                    Accessible Entrance Notes:
                  </strong>
                  <span>
                    {selectedLoc.accessibleEntrance || 'Accessible route information was not provided for this building.'}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                Directions:
              </span>
              {selectedLoc.directionsFromMainGate.length === 0 ? (
                <p className="text-xs text-slate-500">No walking steps recorded for this destination.</p>
              ) : (
                selectedLoc.directionsFromMainGate.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-900/60 border border-white/5 flex items-start gap-3 text-xs"
                  >
                    <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                    <span className="text-slate-200">{step}</span>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/5 flex items-center justify-between text-xs text-slate-400">
              <span>Phone: <strong className="text-white font-mono">{selectedLoc.phone}</strong></span>
              <span>Last Updated: {selectedLoc.lastUpdated}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          No campus locations saved yet. Click <strong className="text-cyan-300">Add Campus Destination</strong> above to save buildings from your real campus.
        </div>
      )}
    </div>
  );
};
