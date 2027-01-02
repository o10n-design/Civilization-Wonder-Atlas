import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CivWonder, MapTileStyle } from '../../types/wonder';
import { getYieldIconUrl } from '../../data/yieldIcons';
import { getCountryFlag } from '../../utils/countryFlags';
import { getCivSeriesLogo, getWonderTypeLogo, CIV_SERIES_LOGOS } from '../../data/civSeriesLogos';
import { getWonderAvatarUrl, getWonderAvatarFallback, isCutoutWonderAvatar } from '../../utils/wonderAvatar';
import { Plus, Minus, Maximize2 } from 'lucide-react';
import { Civ6FogOverlay } from './Civ6FogOverlay';

interface WorldMapProps {
  wonders: CivWonder[];
  selectedWonder: CivWonder | null;
  onSelectWonder: (wonder: CivWonder) => void;
  onDeselect?: () => void;
  mapStyle: MapTileStyle;
  showWorldWonders: boolean;
  showNaturalWonders: boolean;
  isLeftPanelOpen: boolean;
  isRightPanelOpen: boolean;
  theme?: 'dark' | 'light';
}

const TILE_PROVIDERS: Record<
  MapTileStyle,
  { url: string; attribution: string; maxZoom: number; className: string }
> = {
  civ6fog: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Civ VI Fog of War Style',
    maxZoom: 19,
    className: 'civ-tile-civ6-fog'
  },
  lacquer: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    className: 'civ-tile-lacquer'
  },
  standard: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    className: 'civ-tile-clean'
  },
  humanitarian: {
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles &copy; <a href="https://www.hotosm.org/">Humanitarian OpenStreetMap Team</a>',
    maxZoom: 19,
    className: 'civ-tile-soft'
  },
  topographic: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)',
    maxZoom: 17,
    className: 'civ-tile-topo'
  },
  parchment: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    className: 'civ-tile-parchment'
  }
};

export const WorldMap: React.FC<WorldMapProps> = ({
  wonders,
  selectedWonder,
  onSelectWonder,
  onDeselect,
  mapStyle,
  showWorldWonders,
  showNaturalWonders,
  isLeftPanelOpen,
  isRightPanelOpen,
  theme = 'dark'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const onDeselectRef = useRef(onDeselect);

  useEffect(() => {
    onDeselectRef.current = onDeselect;
  }, [onDeselect]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [24, 15],
      zoom: 3,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
      worldCopyJump: true
    });

    const provider = TILE_PROVIDERS[mapStyle] || TILE_PROVIDERS.civ6fog;
    const tileLayer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
      subdomains: 'abc',
      className: provider.className
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerGroupRef.current = markersGroup;

    mapInstanceRef.current = map;

    map.on('click', (e) => {
      const target = e.originalEvent?.target as HTMLElement;
      if (!target?.closest('.clean-marker') && !target?.closest('.leaflet-popup')) {
        onDeselectRef.current?.();
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Tile Layer on style change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const provider = TILE_PROVIDERS[mapStyle] || TILE_PROVIDERS.civ6fog;
    const newTileLayer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
      subdomains: 'abc',
      className: provider.className
    }).addTo(map);

    tileLayerRef.current = newTileLayer;
  }, [mapStyle]);

  // Adjust map viewport smoothly when panels open or close
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 320);

    return () => clearTimeout(timer);
  }, [isLeftPanelOpen, isRightPanelOpen]);

  // Render Impeccable Neo Kinpaku Markers (Kinpaku Gold & Verdigris Patina)
  useEffect(() => {
    const markersGroup = markersLayerGroupRef.current;
    if (!markersGroup) return;

    markersGroup.clearLayers();

    const filteredWonders = wonders.filter((w) => {
      if (w.type === 'world_wonder' && !showWorldWonders) return false;
      if (w.type === 'natural_wonder' && !showNaturalWonders) return false;
      return true;
    });

    filteredWonders.forEach((wonder, idx) => {
      const isSelected = selectedWonder?.id === wonder.id;
      const isWorld = wonder.type === 'world_wonder';
      const avatarUrl = getWonderAvatarUrl(wonder, theme);
      const fallbackUrl = getWonderAvatarFallback(wonder, theme);
      const avatarFitClass = isCutoutWonderAvatar(avatarUrl) ? 'object-contain' : 'object-cover';
      const pulseDelay = `${((idx * 0.37) % 3.6).toFixed(2)}s`;

      const iconImgHtml = avatarUrl
        ? `<img src="${avatarUrl}" referrerpolicy="no-referrer" class="w-7 h-7 rounded-full ${avatarFitClass} p-0.5 pointer-events-none" alt="${wonder.name}" onerror="this.onerror=null; this.src='${fallbackUrl}';" />`
        : isWorld
        ? `<svg viewBox="0 0 100 100" class="w-5 h-5 text-[var(--ks-kinpaku)] pointer-events-none"><polygon points="50 15, 85 85, 15 85" fill="none" stroke="currentColor" stroke-width="6"/></svg>`
        : `<svg viewBox="0 0 100 100" class="w-5 h-5 text-[var(--ks-patina)] pointer-events-none"><path d="M28 70 L48 34 L60 52 L68 40 L80 70 Z" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;

      // Neo Kinpaku Marker: Gold or Patina with Dark Lacquer Core + Smooth Pulse & Hover Scale
      const markerHtml = `
        <div class="wonder-marker-root group ${isWorld ? 'is-world' : 'is-natural'} ${isSelected ? 'is-selected' : ''}">
          ${
            isSelected
              ? `<div class="wonder-selected-halo ${
                  isWorld ? 'bg-[var(--ks-kinpaku)]' : 'bg-[var(--ks-patina)]'
                }"></div>
                 <div class="absolute -inset-2 rounded-full wonder-selection-pulse ${
                  isWorld ? 'bg-[var(--ks-kinpaku)]' : 'bg-[var(--ks-patina)]'
                }"></div>`
              : `<div class="wonder-ambient-pulse" style="animation-delay: ${pulseDelay};"></div>`
          }
          <div class="wonder-hover-ring"></div>
          <div class="wonder-marker-disc w-10 h-10 rounded-full flex items-center justify-center shadow-xl bg-[var(--ks-lacquer-deep)] ${
            isSelected
              ? isWorld
                ? 'z-50 border-2 border-[var(--ks-kinpaku)] ring-4 ring-[var(--ks-rule-strong)] shadow-[0_0_20px_rgba(245,190,44,0.45)]'
                : 'z-50 border-2 border-[var(--ks-patina)] ring-4 ring-[var(--ks-rule-patina)] shadow-[0_0_20px_rgba(70,210,188,0.45)]'
              : isWorld
              ? 'z-20 border-2 border-[var(--ks-kinpaku)] group-hover:border-[var(--ks-kinpaku-glint)]'
              : 'z-20 border-2 border-[var(--ks-patina)] group-hover:border-[var(--ks-patina-pale)]'
          }">
            ${iconImgHtml}
            <span class="wonder-marker-badge absolute -bottom-1 -right-1 px-1 py-0.2 text-[8px] font-mono font-bold rounded-xs ${
              isWorld
                ? 'bg-[var(--ks-kinpaku)] text-[var(--ks-dark-ink)]'
                : 'bg-[var(--ks-patina)] text-[var(--ks-dark-ink)]'
            } shadow-xs">
              ${isWorld ? 'W' : 'NW'}
            </span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'clean-marker',
        html: markerHtml,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -22]
      });

      const marker = L.marker([wonder.location.lat, wonder.location.lng], {
        icon: customIcon,
        zIndexOffset: isSelected ? 1000 : 100
      });

      // Neo Kinpaku Tooltip Popup
      const isCiv6 = wonder.game === 'civ6';
      const yieldItems = [
        { key: 'science', val: wonder.yields?.science },
        { key: 'culture', val: wonder.yields?.culture },
        { key: 'faith', val: wonder.yields?.faith },
        { key: 'gold', val: wonder.yields?.gold },
        { key: 'production', val: wonder.yields?.production },
        { key: 'food', val: wonder.yields?.food },
        { key: 'happiness', val: wonder.yields?.happiness },
        { key: 'amenity', val: wonder.yields?.amenity },
        { key: 'housing', val: wonder.yields?.housing },
        { key: 'appeal', val: wonder.yields?.appeal },
        { key: 'tourism', val: wonder.yields?.tourism }
      ].filter((y) => y.val && y.val > 0);

      const yieldsHtml = yieldItems.length > 0 ? `
        <div class="flex flex-wrap items-center gap-1 mt-1.5">
          ${yieldItems.slice(0, 4).map((y) => {
            const icon = getYieldIconUrl(y.key, isCiv6 ? 'civ6' : 'civ5');
            return `
              <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-[var(--ks-lacquer-deep)] border border-[var(--ks-rule)] text-[9px] font-mono tabular-nums text-[var(--ks-champagne)]">
                ${icon ? `<img src="${icon}" referrerpolicy="no-referrer" class="w-3 h-3 object-contain shrink-0 rounded-full" alt="" />` : ''}
                <span>+${y.val}</span>
              </span>
            `;
          }).join('')}
        </div>
      ` : '';

      const categoryLabel = isWorld
        ? (wonder.era && wonder.era !== 'Timeless' ? `${wonder.era} · World Wonder` : 'World Wonder')
        : 'Natural Wonder';
      const flag = getCountryFlag(wonder.location.modernCountry);
      const categoryIconUrl = getWonderTypeLogo(wonder.type, 'auto', theme);
      const gameIconUrl = getCivSeriesLogo(wonder.game || 'civ5', 'auto', theme);

      const popupAvatarUrl = getWonderAvatarUrl(wonder, theme);
      const popupFallbackUrl = getWonderAvatarFallback(wonder, theme);
      const popupAvatarFitClass = isCutoutWonderAvatar(popupAvatarUrl) ? 'object-contain' : 'object-cover';

      const popupHtml = `
        <div class="p-3 font-body text-[var(--ks-text-warm)] w-max max-w-[420px] bg-[var(--ks-raised-lacquer)]">
          <div class="flex items-center gap-2.5 mb-2">
            ${
              popupAvatarUrl
                ? `<img src="${popupAvatarUrl}" referrerpolicy="no-referrer" class="w-9 h-9 rounded-full border border-[var(--ks-rule)] p-0.5 bg-[var(--ks-lacquer-deep)] shrink-0 ${popupAvatarFitClass}" alt="" onerror="this.onerror=null; this.src='${popupFallbackUrl}';" />`
                : ''
            }
            <div class="min-w-0 flex-1">
              <div class="font-display text-[20px] font-semibold text-[var(--ks-champagne)] leading-tight flex items-center gap-1.5 whitespace-nowrap">
                <span class="whitespace-nowrap">${wonder.name}</span>
                <span class="wonder-title-icons inline-flex items-center gap-1 shrink-0">
                  ${categoryIconUrl ? `<img src="${categoryIconUrl}" alt="${categoryLabel}" title="${categoryLabel}" class="wonder-title-icon w-[18px] h-[18px] object-contain shrink-0" />` : ''}
                  ${gameIconUrl ? `<img src="${gameIconUrl}" alt="${CIV_SERIES_LOGOS[wonder.game || 'civ5']?.title || 'Civilization'}" title="${CIV_SERIES_LOGOS[wonder.game || 'civ5']?.title || 'Civilization'}" class="wonder-title-icon w-[18px] h-[18px] object-contain shrink-0" />` : ''}
                </span>
              </div>
              <div class="font-mono text-[8.5px] uppercase tracking-[0.16em] font-semibold mt-0.5 ${
                isWorld ? 'text-[var(--ks-kinpaku)]' : 'text-[var(--ks-patina)]'
              }">
                ${categoryLabel}
              </div>
            </div>
          </div>
          <div class="text-[11px] text-[var(--ks-text-muted)] flex items-center gap-1.5 font-body">
            <span>${flag}</span>
            <span>${wonder.location.modernCountry}</span>
          </div>
          ${yieldsHtml}
        </div>
      `;

      marker.bindPopup(popupHtml, {
        className: 'clean-custom-popup',
        closeButton: false,
        offset: [0, -10],
        maxWidth: 420,
        minWidth: 260
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (selectedWonder?.id === wonder.id) {
          onDeselect?.();
        } else {
          onSelectWonder(wonder);
        }
      });

      marker.on('mouseover', () => {
        marker.openPopup();
      });

      marker.on('mouseout', () => {
        if (!isSelected) {
          marker.closePopup();
        }
      });

      markersGroup.addLayer(marker);
    });
  }, [wonders, selectedWonder, onSelectWonder, onDeselect, showWorldWonders, showNaturalWonders, theme]);

  // Fly to selected wonder
  useEffect(() => {
    if (!selectedWonder || !mapInstanceRef.current) return;

    mapInstanceRef.current.flyTo(
      [selectedWonder.location.lat, selectedWonder.location.lng],
      10,
      {
        duration: 1.5,
        easeLinearity: 0.25
      }
    );
  }, [selectedWonder]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetWorldView = () => {
    mapInstanceRef.current?.flyTo([24, 15], 3, { duration: 1.2 });
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${mapStyle === 'civ6fog' ? 'civ6fog-active' : ''}`}>
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Civ VI Fog of War Inspired Cartography Overlay Layer */}
      {mapStyle === 'civ6fog' && <Civ6FogOverlay theme={theme || 'dark'} />}

      {/* Floating Neo Kinpaku Zoom Controls */}
      <div
        className={`absolute bottom-6 z-20 transition-all duration-300 flex flex-col gap-1 bg-[var(--ks-raised-lacquer)] p-1 rounded-xs shadow-2xl border border-[var(--ks-rule)] ${
          isLeftPanelOpen ? 'left-[340px] sm:left-[380px]' : 'left-6'
        }`}
      >
        <button
          onClick={handleZoomIn}
          className="w-8 h-8 rounded-xs flex items-center justify-center text-[var(--ks-text-warm)] hover:text-[var(--ks-kinpaku)] hover:bg-[var(--ks-graphite)] transition-colors"
          title="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="w-8 h-8 rounded-xs flex items-center justify-center text-[var(--ks-text-warm)] hover:text-[var(--ks-kinpaku)] hover:bg-[var(--ks-graphite)] transition-colors"
          title="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="h-px w-6 bg-[var(--ks-rule)] mx-auto my-0.5" />
        <button
          onClick={handleResetWorldView}
          className="w-8 h-8 rounded-xs flex items-center justify-center text-[var(--ks-text-warm)] hover:text-[var(--ks-kinpaku)] hover:bg-[var(--ks-graphite)] transition-colors"
          title="Reset to whole world view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
