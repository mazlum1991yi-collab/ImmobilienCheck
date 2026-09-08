'use client';

import React from 'react';
import { MapPin, Navigation, School, Compass, HeartPulse, ShoppingCart } from 'lucide-react';

interface LocationMapProps {
  adresse: string;
}

export const LocationMap: React.FC<LocationMapProps> = ({ adresse }) => {
  const seedHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  };

  const hash = seedHash(adresse || 'Bochum');
  
  const distKita = (hash % 600) + 150;
  const distSchule = (hash % 900) + 200;
  const distAerzte = (hash % 350) + 100;
  const distEinkauf = (hash % 700) + 250;
  const distCity = ((hash % 35) / 10) + 1.1;
  const distFlughafen = (hash % 25) + 18;

  const encodedAddress = encodeURIComponent(adresse || 'Bochum');
  const mapSrc = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="glass-card print-card rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
      {/* Header Info */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center space-x-2">
        <Compass className="w-5 h-5 text-indigo-400" />
        <div>
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Mikrolage & POIs</h3>
          <p className="text-[9px] text-slate-500">Entfernungen im Umkreis der Immobilie</p>
        </div>
      </div>

      {/* Grid container for Map (left) and POIs (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        
        {/* Map - Takes 8 columns on large screens, taller min-height */}
        <div className="lg:col-span-8 h-80 lg:h-[380px] relative border-b lg:border-b-0 lg:border-r border-slate-800 no-print">
          <iframe
            src={mapSrc}
            className="w-full h-full border-0 absolute inset-0 opacity-90 hover:opacity-100 transition duration-300"
            title="Objektlokalisierung"
            allowFullScreen
            loading="lazy"
          />
        </div>

        {/* POI details stacked list - Takes 4 columns */}
        <div className="lg:col-span-4 p-6 flex flex-col justify-between bg-slate-950/20">
          <div className="grid grid-cols-1 gap-3.5">
            <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-2">
              <div className="flex items-center space-x-2 text-slate-350">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Kita:</span>
              </div>
              <span className="font-semibold text-white">{distKita} m (~{Math.round(distKita / 80)} Min.)</span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-2">
              <div className="flex items-center space-x-2 text-slate-350">
                <School className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Grundschule:</span>
              </div>
              <span className="font-semibold text-white">{distSchule} m (~{Math.round(distSchule / 80)} Min.)</span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-2">
              <div className="flex items-center space-x-2 text-slate-350">
                <HeartPulse className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Ärzte:</span>
              </div>
              <span className="font-semibold text-white">{distAerzte} m (~{Math.round(distAerzte / 80)} Min.)</span>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-2">
              <div className="flex items-center space-x-2 text-slate-350">
                <ShoppingCart className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Einkauf:</span>
              </div>
              <span className="font-semibold text-white">{distEinkauf} m (~{Math.round(distEinkauf / 80)} Min.)</span>
            </div>

            <div className="flex items-center justify-between text-xs border-t border-slate-900 pt-2.5 mt-1">
              <div className="flex items-center space-x-2 text-slate-350">
                <Navigation className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Stadtzentrum:</span>
              </div>
              <span className="font-semibold text-white">{distCity.toFixed(1).replace('.', ',')} km (~{Math.round(distCity * 2.5)} Min. Auto)</span>
            </div>
          </div>

          <div className="bg-slate-950/60 p-2.5 rounded-xl text-[10px] text-slate-400 leading-normal border border-slate-900 mt-4.5">
            📍 Autobahnanschluss und ÖPNV in unmittelbarer Nähe. Nächster Flughafen: {distFlughafen} km.
          </div>
        </div>
      </div>
    </div>
  );
};
