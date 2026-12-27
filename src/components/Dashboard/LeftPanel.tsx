import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, X, SlidersHorizontal } from 'lucide-react';
import { CivWonder, CivEra, GameFilter } from '../../types/wonder';
import { YieldBadge } from '../Common/YieldBadge';
import { getCountryFlag } from '../../utils/countryFlags';
import { getCivSeriesLogo, getWonderTypeLogo, CIV_SERIES_LOGOS } from '../../data/civSeriesLogos';
import { getWonderAvatarUrl, getWonderAvatarFallback, isCutoutWonderAvatar } from '../../utils/wonderAvatar';

interface LeftPanelProps {
  wonders: CivWonder[];
  selectedWonder: CivWonder | null;
  onSelectWonder: (wonder: CivWonder) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  gameFilter: GameFilter;
  onSelectGameFilter: (filter: GameFilter) => void;
  theme?: 'dark' | 'light';
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  wonders,
  selectedWonder,
  onSelectWonder,
  isOpen,
  onToggleOpen,
  gameFilter,
  onSelectGameFilter,
  theme = 'dark'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'world_wonder' | 'natural_wonder'>('all');
  const [eraFilter, setEraFilter] = useState<string>('all');
  const [yieldFilter, setYieldFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Available Eras across all 7 editions
  const eras: CivEra[] = [
    'Antiquity',
    'Ancient',
    'Classical',
    'Medieval',
    'Exploration',
    'Renaissance',
    'Industrial',
    'Modern',
    'Atomic',
    'Information',
    'Future'
  ];

  // Filtered wonders
  const filteredWonders = useMemo(() => {
    return wonders.filter((w) => {
      // Game filter
      if (gameFilter !== 'all') {
        const itemGame = w.game || 'civ5';
        if (itemGame !== gameFilter) return false;
      }

      // Category filter
      if (categoryFilter !== 'all' && w.type !== categoryFilter) {
        return false;
      }

      // Era filter
      if (eraFilter !== 'all' && w.era !== eraFilter) {
        return false;
      }

      // Yield filter
      if (yieldFilter !== 'all') {
        const y = w.yields;
        if (yieldFilter === 'science' && (!y.science || y.science <= 0)) return false;
        if (yieldFilter === 'culture' && (!y.culture || y.culture <= 0)) return false;
        if (yieldFilter === 'faith' && (!y.faith || y.faith <= 0)) return false;
        if (yieldFilter === 'gold' && (!y.gold || y.gold <= 0)) return false;
        if (yieldFilter === 'happiness' && (!y.happiness || y.happiness <= 0)) return false;
        if (yieldFilter === 'amenity' && (!y.amenity || y.amenity <= 0)) return false;
        if (yieldFilter === 'housing' && (!y.housing || y.housing <= 0)) return false;
        if (yieldFilter === 'appeal' && (!y.appeal || y.appeal <= 0)) return false;
        if (yieldFilter === 'diplomacy' && (!y.diplomacy || y.diplomacy <= 0)) return false;
        if (yieldFilter === 'production' && (!y.production || y.production <= 0)) return false;
        if (yieldFilter === 'food' && (!y.food || y.food <= 0)) return false;
        if (yieldFilter === 'tourism' && (!y.tourism || y.tourism <= 0)) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const clean = (s: string) =>
          s
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[-_]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        const query = clean(searchQuery);
        const queryAlt = query.replace(/fyord/g, 'fjord');

        const testMatch = (target?: string | null) => {
          if (!target) return false;
          const cleaned = clean(target);
          return (
            cleaned.includes(query) ||
            cleaned.includes(queryAlt) ||
            cleaned.replace(/fyord/g, 'fjord').includes(query) ||
            cleaned.replace(/fjord/g, 'fyord').includes(query)
          );
        };

        const matchesName = testMatch(w.name) || w.id.toLowerCase().includes(query.replace(/\s+/g, '-'));
        const matchesCountry = testMatch(w.location.modernCountry);
        const matchesRegion = testMatch(w.location.modernRegion);
        const matchesTech = testMatch(w.techRequirement);
        const matchesCivic = testMatch(w.civicRequirement);
        const matchesPlacement = testMatch(w.placementRequirement);
        const matchesBonus = w.bonuses.some((b) => testMatch(b));
        const matchesAuthor = testMatch(w.quoteAuthor);
        return (
          matchesName ||
          matchesCountry ||
          matchesRegion ||
          matchesTech ||
          matchesCivic ||
          matchesPlacement ||
          matchesBonus ||
          matchesAuthor
        );
      }

      return true;
    });
  }, [wonders, gameFilter, categoryFilter, eraFilter, yieldFilter, searchQuery]);

  // Counts for the current game filter context
  const currentTotal = wonders.filter((w) => gameFilter === 'all' || (w.game || 'civ5') === gameFilter).length;
  const worldCount = wonders.filter(
    (w) => w.type === 'world_wonder' && (gameFilter === 'all' || (w.game || 'civ5') === gameFilter)
  ).length;
  const naturalCount = wonders.filter(
    (w) => w.type === 'natural_wonder' && (gameFilter === 'all' || (w.game || 'civ5') === gameFilter)
  ).length;

  return (
    <>
      <aside
        className={`fixed left-3 sm:left-5 top-16 bottom-4 z-30 flex transition-all duration-300 ease-in-out pointer-events-auto ${
          isOpen ? 'w-80 sm:w-88 translate-x-0 opacity-100' : 'w-0 -translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="relative w-full h-full bg-[var(--ks-raised-lacquer)] rounded-xs flex flex-col overflow-hidden shadow-2xl border border-[var(--ks-rule)]">
          {/* Panel Header */}
          <div className="px-4 py-3 border-b border-[var(--ks-rule)] bg-[var(--ks-lacquer-deep)] shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/aistudio/civ-atlas_e8ca6186.png"
                  alt=""
                  className="w-5 h-5 object-contain shrink-0"
                />
                <span className="font-display text-lg text-[var(--ks-champagne)] font-light tracking-wide uppercase">
                  Civilopedia Catalog
                </span>
                <span className="font-mono text-[10px] text-[var(--ks-text-muted)] font-medium">
                  [{filteredWonders.length}/{currentTotal}]
                </span>
              </div>
              <button
                onClick={onToggleOpen}
                className="p-1 rounded-xs text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)] hover:bg-[var(--ks-graphite)] transition-colors"
                title="Collapse Catalog"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Game Filter Switcher Inside Catalog: All 7 Civilization Games */}
            <div className="mt-2.5 flex items-center gap-1 bg-[var(--ks-graphite)] p-1 rounded-xs border border-[var(--ks-rule)] text-xs overflow-x-auto no-scrollbar">
              <button
                onClick={() => onSelectGameFilter('all')}
                className={`px-2 py-1 text-[11px] font-medium rounded-xs transition-all shrink-0 ${
                  gameFilter === 'all'
                    ? 'bg-[var(--ks-graphite-pill)] text-[var(--ks-champagne)] shadow-xs font-semibold'
                    : 'text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)]'
                }`}
                title="All 7 Civilization Games"
              >
                All Series
              </button>
              {(['civ7', 'civ6', 'civ5', 'civ4', 'civ3', 'civ2', 'civ1'] as GameFilter[]).map((g) => {
                const info = CIV_SERIES_LOGOS[g as keyof typeof CIV_SERIES_LOGOS];
                const isActive = gameFilter === g;
                return (
                  <button
                    key={g}
                    onClick={() => onSelectGameFilter(g)}
                    className={`px-2 py-1 text-[11px] font-mono font-medium rounded-xs transition-all shrink-0 ${
                      isActive
                        ? 'bg-[var(--ks-graphite-pill)] text-[var(--ks-kinpaku)] shadow-xs font-bold'
                        : 'text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)] hover:bg-[var(--ks-graphite-2)]'
                    }`}
                    title={info?.title || g}
                  >
                    {info?.romanNumeral || g.replace('civ', '')}
                  </button>
                );
              })}
            </div>

            {/* Impeccable Input Field */}
            <div className="mt-2 relative">
              <Search className="w-3.5 h-3.5 text-[var(--ks-text-faint)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog, civics, techs, era..."
                className="w-full bg-[var(--ks-lacquer-deep)] border border-[var(--ks-rule)] rounded-xs pl-8 pr-7 py-1.5 text-xs text-[var(--ks-champagne)] placeholder-[var(--ks-text-faint)] focus:outline-none focus:border-[var(--ks-kinpaku)] transition-all font-body"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)]"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Category Switcher */}
            <div className="mt-2 grid grid-cols-3 gap-1 bg-[var(--ks-graphite)] p-0.5 rounded-xs border border-[var(--ks-rule)]">
              <button
                onClick={() => setCategoryFilter('all')}
                className={`py-1 text-xs font-medium rounded-xs transition-all whitespace-nowrap ${
                  categoryFilter === 'all'
                    ? 'bg-[var(--ks-graphite-pill)] text-[var(--ks-champagne)] shadow-xs'
                    : 'text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)]'
                }`}
              >
                All ({currentTotal})
              </button>
              <button
                onClick={() => setCategoryFilter('world_wonder')}
                className={`py-1 text-xs font-medium rounded-xs transition-all whitespace-nowrap ${
                  categoryFilter === 'world_wonder'
                    ? 'bg-[var(--ks-graphite-pill)] text-[var(--ks-kinpaku)] shadow-xs font-semibold'
                    : 'text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)]'
                }`}
              >
                World ({worldCount})
              </button>
              <button
                onClick={() => setCategoryFilter('natural_wonder')}
                className={`py-1 text-xs font-medium rounded-xs transition-all whitespace-nowrap ${
                  categoryFilter === 'natural_wonder'
                    ? 'bg-[var(--ks-graphite-pill)] text-[var(--ks-patina)] shadow-xs font-semibold'
                    : 'text-[var(--ks-text-muted)] hover:text-[var(--ks-champagne)]'
                }`}
              >
                Natural ({naturalCount})
              </button>
            </div>

            {/* Filter Toggle and Reset */}
            <div className="mt-2 flex items-center justify-between">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-1.5 text-[11px] text-[var(--ks-kinpaku)] hover:text-[var(--ks-kinpaku-pale)] font-medium transition-colors"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span className="font-mono-eyebrow text-[9px]">
                  {showFilters ? 'Hide Filters' : 'Filter Era & Yield'}
                </span>
              </button>
              {(eraFilter !== 'all' || yieldFilter !== 'all') && (
                <button
                  onClick={() => {
                    setEraFilter('all');
                    setYieldFilter('all');
                  }}
                  className="font-mono text-[9px] uppercase tracking-wider text-[var(--ks-text-muted)] hover:text-[var(--ks-kinpaku)] transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {showFilters && (
              <div className="mt-2.5 pt-2 border-t border-[var(--ks-rule)] space-y-2 text-xs animate-in fade-in duration-100">
                <div>
                  <span className="font-mono-eyebrow text-[9px] text-[var(--ks-text-muted)] block mb-1">
                    Historical Era
                  </span>
                  <select
                    value={eraFilter}
                    onChange={(e) => setEraFilter(e.target.value)}
                    className="w-full bg-[var(--ks-lacquer-deep)] border border-[var(--ks-rule)] rounded-xs px-2.5 py-1.5 text-xs text-[var(--ks-champagne)] focus:outline-none focus:border-[var(--ks-kinpaku)]"
                  >
                    <option value="all">All Eras (Ancient to Information)</option>
                    {eras.map((era) => (
                      <option key={era} value={era}>
                        {era} Era
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="font-mono-eyebrow text-[9px] text-[var(--ks-text-muted)] block mb-1">
                    Yield Focus
                  </span>
                  <select
                    value={yieldFilter}
                    onChange={(e) => setYieldFilter(e.target.value)}
                    className="w-full bg-[var(--ks-lacquer-deep)] border border-[var(--ks-rule)] rounded-xs px-2.5 py-1.5 text-xs text-[var(--ks-champagne)] focus:outline-none focus:border-[var(--ks-kinpaku)]"
                  >
                    <option value="all">All Strategic Yields</option>
                    <option value="science">Science</option>
                    <option value="culture">Culture</option>
                    <option value="faith">Faith</option>
                    <option value="gold">Gold</option>
                    <option value="amenity">Amenities (Civ VI)</option>
                    <option value="housing">Housing (Civ VI)</option>
                    <option value="production">Production</option>
                    <option value="food">Food</option>
                    <option value="tourism">Tourism</option>
                    <option value="diplomacy">Diplomatic Favor (Civ VI)</option>
                    <option value="appeal">Appeal (Civ VI)</option>
                    <option value="happiness">Happiness (Civ V)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Wonder Cards List */}
          <div className="flex-1 overflow-y-auto clean-scrollbar p-2.5 space-y-2">
            {filteredWonders.length === 0 ? (
              <div className="p-8 text-center text-[var(--ks-text-muted)]">
                <p className="font-display text-lg text-[var(--ks-champagne)] font-light">No Wonders Found</p>
                <p className="text-xs text-[var(--ks-text-faint)] mt-1">Try clearing search terms or era filters.</p>
              </div>
            ) : (
              filteredWonders.map((wonder) => {
                const isSelected = selectedWonder?.id === wonder.id;
                const isWorld = wonder.type === 'world_wonder';
                const isCiv6 = wonder.game === 'civ6';
                const categoryIconUrl = getWonderTypeLogo(wonder.type, 'auto', theme);
                const gameIconUrl = getCivSeriesLogo(wonder.game || 'civ5', 'auto', theme);

                return (
                  <div
                    key={wonder.id}
                    onClick={() => onSelectWonder(wonder)}
                    className={`p-2.5 rounded-xs border cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? isWorld
                          ? 'bg-[var(--ks-graphite)] border-[var(--ks-rule-strong)] shadow-sm'
                          : 'bg-[var(--ks-graphite)] border-[var(--ks-rule-patina)] shadow-sm'
                        : 'bg-[var(--ks-lacquer)] border-[var(--ks-rule)] hover:border-[var(--ks-rule-strong)] hover:bg-[var(--ks-graphite)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {/* Wonder Name with Plain Icons at the end */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3
                            className={`font-display text-[21px] leading-snug font-semibold inline ${
                              isSelected
                                ? 'text-[var(--ks-champagne)]'
                                : 'text-[var(--ks-text-warm)] group-hover:text-[var(--ks-champagne)]'
                            }`}
                          >
                            {wonder.name}
                          </h3>
                          <div className="wonder-title-icons inline-flex items-center gap-1 shrink-0">
                            {categoryIconUrl && (
                              <img
                                src={categoryIconUrl}
                                alt={isWorld ? 'World Wonder' : 'Natural Wonder'}
                                title={isWorld ? 'World Wonder' : 'Natural Wonder'}
                                className="wonder-title-icon w-[18px] h-[18px] object-contain shrink-0"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            )}
                            {gameIconUrl && (
                              <img
                                src={gameIconUrl}
                                alt={CIV_SERIES_LOGOS[wonder.game || 'civ5']?.title || 'Civilization'}
                                title={CIV_SERIES_LOGOS[wonder.game || 'civ5']?.title || 'Civilization'}
                                className="wonder-title-icon w-[18px] h-[18px] object-contain shrink-0"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                        </div>

                        {/* Country Flag, Location & Era */}
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--ks-text-muted)] mt-1 font-body">
                          <span className="shrink-0 text-xs leading-none" title={wonder.location.modernCountry}>
                            {getCountryFlag(wonder.location.modernCountry)}
                          </span>
                          <span>{wonder.location.modernCountry}</span>
                          {wonder.era && wonder.era !== 'Timeless' && (
                            <>
                              <span className="text-[var(--ks-rule)]">·</span>
                              <span className="font-mono text-[9.5px] text-[var(--ks-text-faint)]">
                                {wonder.era}
                              </span>
                            </>
                          )}
                        </div>

                        {(wonder.civicRequirement || wonder.techRequirement) && (
                          <div className="mt-1 font-mono text-[9px] text-[var(--ks-text-faint)]">
                            {wonder.civicRequirement ? `Civic: ${wonder.civicRequirement}` : `Tech: ${wonder.techRequirement}`}
                          </div>
                        )}
                      </div>

                      {/* Wonder Icon Thumbnail - 48px / w-12 h-12 with guaranteed resolution */}
                      {(() => {
                        const avatarUrl = getWonderAvatarUrl(wonder, theme);
                        const fallbackUrl = getWonderAvatarFallback(wonder, theme);
                        const isCutout = isCutoutWonderAvatar(avatarUrl);
                        return avatarUrl ? (
                          <div className="relative w-12 h-12 shrink-0 self-center">
                            <img
                              src={avatarUrl}
                              alt={wonder.name}
                              referrerPolicy="no-referrer"
                              className={`w-12 h-12 rounded-full ${isCutout ? 'object-contain p-1' : 'object-cover p-0.5'} border border-[var(--ks-rule)] bg-[var(--ks-lacquer-deep)] shadow-sm transition-transform hover:scale-105`}
                              onError={(e) => {
                                const img = e.currentTarget as HTMLImageElement;
                                if (img.src !== fallbackUrl) {
                                  img.src = fallbackUrl;
                                }
                              }}
                            />
                          </div>
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 self-center border ${
                              isWorld
                                ? 'bg-[var(--ks-lacquer-deep)] border-[var(--ks-rule-strong)] text-[var(--ks-kinpaku)]'
                                : 'bg-[var(--ks-lacquer-deep)] border-[var(--ks-rule-patina)] text-[var(--ks-patina)]'
                            }`}
                          >
                            <span className="text-[11px] font-mono font-bold">{isWorld ? 'WW' : 'NW'}</span>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Quick Yield Badges preview */}
                    <div className="mt-2 pt-1.5 border-t border-[var(--ks-rule)]">
                      <YieldBadge yields={wonder.yields} game={isCiv6 ? 'civ6' : 'civ5'} compact={true} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
