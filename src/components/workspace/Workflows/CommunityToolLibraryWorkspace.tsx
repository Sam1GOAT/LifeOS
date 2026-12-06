import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  CheckCircle2,
  Copy,
  Check,
  Printer,
  MapPin,
  AlertTriangle,
  Plus,
  Trash2,
} from 'lucide-react';

interface CommunityToolLibraryWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface ToolItem {
  id: string;
  name: string;
  category: 'Gardening & Lawn' | 'Power Tools' | 'Home Repair' | 'Heavy Cleaning';
  condition: string;
  pickupLocation: string;
  isAvailable: boolean;
  checkedOutTo?: string;
  dueBack?: string;
  includedAccessories: string[];
  safetyGearRequired: string[];
}

export const CommunityToolLibraryWorkspace: React.FC<CommunityToolLibraryWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [tools, setTools] = useState<ToolItem[]>(() =>
    LocalStoreService.load<ToolItem[]>(STORAGE_KEYS.TOOL_LIBRARY, [])
  );
  const [selectedToolId, setSelectedToolId] = useState<string | null>(() => {
    const loaded = LocalStoreService.load<ToolItem[]>(STORAGE_KEYS.TOOL_LIBRARY, []);
    return loaded[0]?.id || null;
  });

  // Add Tool Form
  const [showAdd, setShowAdd] = useState(tools.length === 0);
  const [toolName, setToolName] = useState('');
  const [category, setCategory] = useState<ToolItem['category']>('Power Tools');
  const [condition, setCondition] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [accessories, setAccessories] = useState('');
  const [safetyGear, setSafetyGear] = useState('');

  // Reservation Form
  const [borrowerName, setBorrowerName] = useState('');
  const [reservationDate, setReservationDate] = useState('');
  const [copied, setCopied] = useState(false);

  const persistTools = (next: ToolItem[]) => {
    setTools(next);
    LocalStoreService.save(STORAGE_KEYS.TOOL_LIBRARY, next);
  };

  const handleAddTool = () => {
    if (!toolName.trim()) return;
    const item: ToolItem = {
      id: `tool-${Date.now()}`,
      name: toolName.trim(),
      category,
      condition: condition.trim() || 'Condition not specified',
      pickupLocation: pickupLocation.trim() || 'Pickup location not specified',
      isAvailable: true,
      includedAccessories: accessories.split(',').map((a) => a.trim()).filter(Boolean),
      safetyGearRequired: safetyGear.split(',').map((s) => s.trim()).filter(Boolean),
    };
    const next = [item, ...tools];
    persistTools(next);
    setSelectedToolId(item.id);
    setToolName('');
    setCondition('');
    setPickupLocation('');
    setAccessories('');
    setSafetyGear('');
    setShowAdd(false);
  };

  const selectedTool = tools.find((t) => t.id === selectedToolId) || tools[0] || null;

  const handleCheckout = () => {
    if (!selectedTool || !borrowerName.trim()) return;
    persistTools(
      tools.map((t) =>
        t.id === selectedTool.id
          ? {
              ...t,
              isAvailable: false,
              checkedOutTo: borrowerName.trim(),
              dueBack: reservationDate.trim() || 'Return date TBD',
            }
          : t
      )
    );
  };

  const handleMarkReturned = () => {
    if (!selectedTool) return;
    persistTools(
      tools.map((t) =>
        t.id === selectedTool.id
          ? { ...t, isAvailable: true, checkedOutTo: undefined, dueBack: undefined }
          : t
      )
    );
  };

  const reservationSlip = selectedTool
    ? `Community Tool Library Borrowing Record
Tool: ${selectedTool.name}
Status: ${selectedTool.isAvailable ? 'Available' : `Checked out to ${selectedTool.checkedOutTo} (Due: ${selectedTool.dueBack})`}
Borrower: ${borrowerName.trim() || selectedTool.checkedOutTo || '[Enter Borrower Name]'}
Pickup Location: ${selectedTool.pickupLocation}
Condition: ${selectedTool.condition}
Accessories: ${selectedTool.includedAccessories.join(', ') || 'None listed'}
Safety Gear: ${selectedTool.safetyGearRequired.join(', ') || 'Follow manufacturer safety guidelines'}`
    : '';

  const handleCopyReceipt = () => {
    if (!reservationSlip) return;
    IntelligenceEngineService.copyToClipboard(reservationSlip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={reservationSlip ? handleCopyReceipt : undefined}
      />

      <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/30 text-xs text-violet-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-violet-300 block">Local Inventory & Reservation Ledger</strong>
          <span>
            Availability is tracked strictly from inventory and reservation records you add here (no fabricated community listings).
          </span>
        </div>
      </div>

      {/* Header Action Bar */}
      <div className="p-6 rounded-3xl glass-panel border border-violet-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Shared Tool Inventory ({tools.length} Item(s))
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Add tools owned by your household, building, or co-op to track condition, accessories, and checkout status.
          </p>
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Shared Tool</span>
        </button>
      </div>

      {/* Add Tool Form */}
      {showAdd && (
        <div className="p-6 rounded-3xl glass-panel border border-violet-500/30 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-white">Register Tool in Inventory</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              placeholder="Tool Name *"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ToolItem['category'])}
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            >
              <option>Power Tools</option>
              <option>Home Repair</option>
              <option>Gardening & Lawn</option>
              <option>Heavy Cleaning</option>
            </select>
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="Condition (e.g. Good)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="Pickup / Storage Location"
              className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={accessories}
              onChange={(e) => setAccessories(e.target.value)}
              placeholder="Included Accessories (comma-separated)"
              className="sm:col-span-2 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
            <input
              type="text"
              value={safetyGear}
              onChange={(e) => setSafetyGear(e.target.value)}
              placeholder="Safety Gear / Rules (comma-separated)"
              className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            {tools.length > 0 && (
              <button onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
            )}
            <button
              onClick={handleAddTool}
              disabled={!toolName.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
            >
              Save Tool
            </button>
          </div>
        </div>
      )}

      {tools.length > 0 && selectedTool ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            {tools.map((item) => {
              const isSelected = selectedTool.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedToolId(item.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    isSelected
                      ? 'bg-violet-950/40 border-violet-500/50 text-white'
                      : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-white">{item.name}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          item.isAvailable
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Checked Out'}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = tools.filter((t) => t.id !== item.id);
                          persistTools(next);
                          if (selectedToolId === item.id) setSelectedToolId(next[0]?.id || null);
                        }}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.category} • {item.condition}
                  </div>
                  {!item.isAvailable && (
                    <div className="text-[10px] text-amber-300 font-mono">
                      Borrowed by {item.checkedOutTo} (Due {item.dueBack})
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedTool.name}</h3>
                <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{selectedTool.pickupLocation}</span>
                </p>
              </div>
              {!selectedTool.isAvailable && (
                <button
                  onClick={handleMarkReturned}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Mark Returned
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-2">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">
                  Included Accessories:
                </span>
                {selectedTool.includedAccessories.length === 0 ? (
                  <p className="text-slate-500">None listed</p>
                ) : (
                  selectedTool.includedAccessories.map((acc, i) => (
                    <div key={i} className="text-slate-200 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{acc}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-2">
                <span className="text-amber-400 uppercase font-bold text-[10px] block">
                  Safety Gear / Borrowing Rules:
                </span>
                {selectedTool.safetyGearRequired.length === 0 ? (
                  <p className="text-slate-500">None listed</p>
                ) : (
                  selectedTool.safetyGearRequired.map((gear, i) => (
                    <div key={i} className="text-amber-200/90">• {gear}</div>
                  ))
                )}
              </div>
            </div>

            {selectedTool.isAvailable && (
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-3 text-xs">
                <span className="font-semibold text-white block">Record Checkout Reservation:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={borrowerName}
                    onChange={(e) => setBorrowerName(e.target.value)}
                    placeholder="Borrower Name *"
                    className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    placeholder="Due Back Date/Time"
                    className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
                  />
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={!borrowerName.trim()}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-semibold"
                >
                  Confirm Checkout
                </button>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Borrowing Record Slip:
                </span>
                <button
                  onClick={handleCopyReceipt}
                  className="text-xs text-violet-400 hover:text-white flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Slip'}</span>
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-[#060a12] border border-white/10 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
                {reservationSlip}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          No tools registered yet. Click <strong className="text-violet-300">Add Shared Tool</strong> above to create your real inventory.
        </div>
      )}
    </div>
  );
};
