import React, { useState, useMemo, useEffect } from 'react';
import { Sidebar, NavView } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { SearchModal } from './components/layout/SearchModal';
import { CommandDeck } from './components/dashboard/CommandDeck';
import { CategoryFilterBar } from './components/dashboard/CategoryFilterBar';
import { FeatureCardGrid } from './components/dashboard/FeatureCardGrid';
import { RecentActivityWidgets } from './components/dashboard/RecentActivityWidgets';
import { FeatureWorkspaceRouter } from './components/workspace/FeatureWorkspaceRouter';
import { DocumentVault } from './components/documents/DocumentVault';
import { LivingDevelopmentLogView } from './components/devlog/LivingDevelopmentLogView';
import { SettingsView } from './components/settings/SettingsView';
import { FEATURES_CATALOG, CATEGORIES } from './data/featuresCatalog';
import { Feature, FeatureCategory, FeatureStatus } from './types/feature';

export function App() {
  const [currentView, setCurrentView] = useState<NavView>('overview');
  const [selectedCategory, setSelectedCategory] = useState<FeatureCategory | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<FeatureStatus | 'all'>('all');
  const [activeFeature, setActiveFeature] = useState<Feature | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter features for dashboard
  const filteredFeatures = useMemo(() => {
    return FEATURES_CATALOG.filter((f) => {
      const matchCat = selectedCategory === 'all' || f.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || f.status === selectedStatus;
      return matchCat && matchStatus;
    });
  }, [selectedCategory, selectedStatus]);

  // Counts by category
  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = { all: FEATURES_CATALOG.length };
    CATEGORIES.forEach((cat) => {
      counts[cat.id] = FEATURES_CATALOG.filter((f) => f.category === cat.id).length;
    });
    return counts;
  }, []);

  const testedCount = FEATURES_CATALOG.filter((f) => f.status === 'Tested').length;
  const implementedCount = FEATURES_CATALOG.filter((f) => f.status === 'Implemented').length;

  const handleLaunchFeature = (feature: Feature) => {
    setActiveFeature(feature);
    setCurrentView('feature-workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchFeatureById = (id: number) => {
    const found = FEATURES_CATALOG.find((f) => f.id === id);
    if (found) {
      handleLaunchFeature(found);
    }
  };

  const handleSelectOverview = () => {
    setCurrentView('overview');
    setSelectedCategory('all');
    setActiveFeature(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat: FeatureCategory) => {
    setSelectedCategory(cat);
    setCurrentView('category');
    setActiveFeature(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compute breadcrumb title
  const currentBreadcrumb = useMemo(() => {
    if (currentView === 'feature-workspace' && activeFeature) {
      return `${activeFeature.name}`;
    }
    if (currentView === 'documents') return 'Document Pipeline Vault';
    if (currentView === 'devlog') return 'Living Dev Log & Status Tracker';
    if (currentView === 'settings') return 'Platform Settings';
    if (selectedCategory !== 'all') {
      const cat = CATEGORIES.find((c) => c.id === selectedCategory);
      return cat?.name || 'Category View';
    }
    return 'Overview Command Deck';
  }, [currentView, activeFeature, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#070a11] text-slate-100 flex font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Collapsible Luxury Glass Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        selectedCategory={selectedCategory === 'all' ? null : selectedCategory}
        onSelectOverview={handleSelectOverview}
        onSelectCategory={handleSelectCategory}
        onSelectDocuments={() => {
          setCurrentView('documents');
          setActiveFeature(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectDevLog={() => {
          setCurrentView('devlog');
          setActiveFeature(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectSettings={() => {
          setCurrentView('settings');
          setActiveFeature(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Center Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onSearchOpen={() => setIsSearchOpen(true)}
          currentBreadcrumb={currentBreadcrumb}
          allFeaturesCount={FEATURES_CATALOG.length}
        />

        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
          {/* VIEW: Feature Workspace */}
          {currentView === 'feature-workspace' && activeFeature && (
            <FeatureWorkspaceRouter
              feature={activeFeature}
              onBack={() => {
                setCurrentView('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* VIEW: Documents Vault */}
          {currentView === 'documents' && (
            <DocumentVault onSelectFeatureById={handleLaunchFeatureById} />
          )}

          {/* VIEW: Living Development Log & Status Tracker */}
          {currentView === 'devlog' && <LivingDevelopmentLogView />}

          {/* VIEW: Settings & Calibration */}
          {currentView === 'settings' && <SettingsView />}

          {/* VIEW: Overview or Category Dashboard */}
          {(currentView === 'overview' || currentView === 'category') && (
            <div className="space-y-8 max-w-7xl mx-auto pb-16">
              {/* Command Deck Hero (Only on main overview) */}
              {currentView === 'overview' && (
                <CommandDeck
                  onLaunchFeatureById={handleLaunchFeatureById}
                  testedCount={testedCount}
                  implementedCount={implementedCount}
                />
              )}

              {/* Category & Status Filter Bar */}
              <CategoryFilterBar
                selectedCategory={selectedCategory}
                selectedStatus={selectedStatus}
                onCategoryChange={(cat) => setSelectedCategory(cat)}
                onStatusChange={(status) => setSelectedStatus(status)}
                countsByCategory={countsByCategory}
              />

              {/* 24 Feature Cards Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    {selectedCategory === 'all'
                      ? 'All 24 Specialized Intelligence Tools'
                      : `${selectedCategory.toUpperCase()} Workflows`}
                    <span className="ml-2 font-mono text-cyan-400 font-bold">
                      ({filteredFeatures.length})
                    </span>
                  </h2>
                  <span className="text-xs text-slate-500">Click any card to launch workspace</span>
                </div>

                <FeatureCardGrid
                  features={filteredFeatures}
                  onSelectFeature={handleLaunchFeature}
                />
              </div>

              {/* Recent Activity Widgets on Overview */}
              {currentView === 'overview' && (
                <RecentActivityWidgets
                  onOpenDocumentVault={() => {
                    setCurrentView('documents');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onLaunchFeatureById={handleLaunchFeatureById}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectFeature={handleLaunchFeature}
      />
    </div>
  );
}

export default App;
