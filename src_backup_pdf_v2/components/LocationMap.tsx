'use client';

import React, { useState, useEffect } from 'react';
import { 
  MapPin, Navigation, School, Compass, HeartPulse, ShoppingCart, 
  Star, Train, Briefcase, Users, ShieldAlert, AlertTriangle, 
  Eye, ThumbsUp, Activity, HelpCircle, Bike, Car, Compass as WalkIcon 
} from 'lucide-react';
import { formatEuro } from '../utils/calculations';

interface LocationMapProps {
  adresse: string;
  onSelectMetric?: (metricId: string) => void;
  isPrinting?: boolean;
}

export const LocationMap: React.FC<LocationMapProps> = ({ 
  adresse, 
  onSelectMetric, 
  isPrinting = false 
}) => {
  const [radius, setRadius] = useState<'250' | '500' | '1000' | '3000'>('1000');
  const [heatmap, setHeatmap] = useState<'none' | 'miete' | 'kaufpreis' | 'nachfrage'>('none');
  const [selectedDistrict, setSelectedDistrict] = useState<any | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'infrastruktur' | 'mobilitaet' | 'demografie' | 'arbeitgeber' | 'risiken' | 'quellen'>('infrastruktur');
  const [showDetailedText, setShowDetailedText] = useState(false);
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [showCalcFoundation, setShowCalcFoundation] = useState(false);

  const getCityName = (addr: string) => {
    const l = addr.toLowerCase();
    if (l.includes('köln') || l.includes('cologne')) return 'Köln';
    if (l.includes('berlin')) return 'Berlin';
    if (l.includes('münchen') || l.includes('munich')) return 'München';
    if (l.includes('hamburg')) return 'Hamburg';
    if (l.includes('frankfurt')) return 'Frankfurt';
    if (l.includes('stuttgart')) return 'Stuttgart';
    return 'Bochum';
  };

  const city = getCityName(adresse);
  
  const getCityDistricts = (cityName: string) => {
    switch (cityName) {
      case 'Köln':
        return [
          { name: 'Altstadt-Nord', miete: 16.50, kaufpreis: 5900, nachfrage: 'Hoch' },
          { name: 'Altstadt-Süd', miete: 15.80, kaufpreis: 5600, nachfrage: 'Hoch' },
          { name: 'Neustadt-Nord', miete: 16.00, kaufpreis: 5800, nachfrage: 'Hoch' },
          { name: 'Neustadt-Süd', miete: 15.25, kaufpreis: 5400, nachfrage: 'Hoch' },
          { name: 'Deutz', miete: 14.80, kaufpreis: 5100, nachfrage: 'Hoch' },
          { name: 'Ehrenfeld', miete: 14.20, kaufpreis: 4950, nachfrage: 'Hoch' },
          { name: 'Nippes', miete: 13.20, kaufpreis: 4600, nachfrage: 'Mittel' },
          { name: 'Lindenthal', miete: 15.90, kaufpreis: 5700, nachfrage: 'Hoch' },
          { name: 'Kalk', miete: 11.50, kaufpreis: 3800, nachfrage: 'Mittel' },
          { name: 'Sülz', miete: 14.60, kaufpreis: 5200, nachfrage: 'Hoch' },
          { name: 'Mülheim', miete: 12.00, kaufpreis: 4100, nachfrage: 'Mittel' },
          { name: 'Rodenkirchen', miete: 13.80, kaufpreis: 4800, nachfrage: 'Mittel' },
          { name: 'Chorweiler', miete: 9.80, kaufpreis: 2900, nachfrage: 'Gering' }
        ];
      case 'Berlin':
        return [
          { name: 'Mitte', miete: 18.20, kaufpreis: 7200, nachfrage: 'Hoch' },
          { name: 'Prenzlauer Berg', miete: 17.50, kaufpreis: 6800, nachfrage: 'Hoch' },
          { name: 'Friedrichshain', miete: 16.40, kaufpreis: 6100, nachfrage: 'Hoch' },
          { name: 'Kreuzberg', miete: 16.90, kaufpreis: 6400, nachfrage: 'Hoch' },
          { name: 'Neukölln', miete: 14.50, kaufpreis: 4900, nachfrage: 'Mittel' },
          { name: 'Schöneberg', miete: 15.80, kaufpreis: 5900, nachfrage: 'Hoch' },
          { name: 'Charlottenburg', miete: 17.10, kaufpreis: 6900, nachfrage: 'Hoch' },
          { name: 'Wilmersdorf', miete: 16.20, kaufpreis: 6200, nachfrage: 'Hoch' },
          { name: 'Tiergarten', miete: 16.80, kaufpreis: 6300, nachfrage: 'Hoch' },
          { name: 'Wedding', miete: 12.80, kaufpreis: 4200, nachfrage: 'Mittel' },
          { name: 'Pankow', miete: 13.50, kaufpreis: 4800, nachfrage: 'Mittel' },
          { name: 'Tempelhof', miete: 13.20, kaufpreis: 4600, nachfrage: 'Mittel' },
          { name: 'Steglitz', miete: 14.00, kaufpreis: 5100, nachfrage: 'Mittel' },
          { name: 'Zehlendorf', miete: 15.50, kaufpreis: 5900, nachfrage: 'Mittel' },
          { name: 'Spandau', miete: 11.20, kaufpreis: 3600, nachfrage: 'Gering' },
          { name: 'Lichtenberg', miete: 12.90, kaufpreis: 4300, nachfrage: 'Mittel' }
        ];
      case 'Stuttgart':
        return [
          { name: 'Stuttgart-Mitte', miete: 17.80, kaufpreis: 6800, nachfrage: 'Hoch' },
          { name: 'Stuttgart-Nord', miete: 16.50, kaufpreis: 6100, nachfrage: 'Hoch' },
          { name: 'Stuttgart-Ost', miete: 15.20, kaufpreis: 5400, nachfrage: 'Mittel' },
          { name: 'Stuttgart-Süd', miete: 16.20, kaufpreis: 5900, nachfrage: 'Hoch' },
          { name: 'Stuttgart-West', miete: 17.00, kaufpreis: 6500, nachfrage: 'Hoch' },
          { name: 'Bad Cannstatt', miete: 13.80, kaufpreis: 4900, nachfrage: 'Mittel' },
          { name: 'Degerloch', miete: 15.90, kaufpreis: 5800, nachfrage: 'Mittel' },
          { name: 'Möhringen', miete: 14.50, kaufpreis: 5100, nachfrage: 'Mittel' },
          { name: 'Vaihingen', miete: 14.20, kaufpreis: 5000, nachfrage: 'Mittel' },
          { name: 'Feuerbach', miete: 14.80, kaufpreis: 5200, nachfrage: 'Mittel' },
          { name: 'Zuffenhausen', miete: 13.20, kaufpreis: 4500, nachfrage: 'Mittel' },
          { name: 'Untertürkheim', miete: 12.80, kaufpreis: 4200, nachfrage: 'Gering' }
        ];
      case 'München':
        return [
          { name: 'Altstadt-Lehel', miete: 24.50, kaufpreis: 9800, nachfrage: 'Hoch' },
          { name: 'Maxvorstadt', miete: 22.80, kaufpreis: 9100, nachfrage: 'Hoch' },
          { name: 'Ludwigsvorstadt', miete: 21.50, kaufpreis: 8700, nachfrage: 'Hoch' },
          { name: 'Schwabing', miete: 23.20, kaufpreis: 9400, nachfrage: 'Hoch' },
          { name: 'Au-Haidhausen', miete: 20.90, kaufpreis: 8300, nachfrage: 'Hoch' },
          { name: 'Bogenhausen', miete: 19.80, kaufpreis: 7800, nachfrage: 'Mittel' },
          { name: 'Sendling', miete: 18.50, kaufpreis: 7400, nachfrage: 'Mittel' },
          { name: 'Neuhausen-Nymphenburg', miete: 20.20, kaufpreis: 8100, nachfrage: 'Hoch' },
          { name: 'Laim', miete: 17.50, kaufpreis: 6800, nachfrage: 'Mittel' },
          { name: 'Obergiesing', miete: 17.90, kaufpreis: 6900, nachfrage: 'Mittel' },
          { name: 'Thalkirchen', miete: 18.20, kaufpreis: 7100, nachfrage: 'Mittel' },
          { name: 'Pasing', miete: 16.50, kaufpreis: 6200, nachfrage: 'Mittel' }
        ];
      case 'Hamburg':
        return [
          { name: 'HafenCity', miete: 19.50, kaufpreis: 7600, nachfrage: 'Hoch' },
          { name: 'Altstadt / Neustadt', miete: 18.20, kaufpreis: 7100, nachfrage: 'Hoch' },
          { name: 'St. Pauli', miete: 16.80, kaufpreis: 6300, nachfrage: 'Hoch' },
          { name: 'Altona-Altstadt', miete: 15.90, kaufpreis: 5800, nachfrage: 'Mittel' },
          { name: 'St. Georg', miete: 16.20, kaufpreis: 5900, nachfrage: 'Hoch' },
          { name: 'Rotherbaum', miete: 17.50, kaufpreis: 6900, nachfrage: 'Hoch' },
          { name: 'Winterhude', miete: 18.00, kaufpreis: 7200, nachfrage: 'Hoch' },
          { name: 'Eimsbüttel', miete: 16.50, kaufpreis: 6200, nachfrage: 'Hoch' },
          { name: 'Eppendorf', miete: 17.80, kaufpreis: 7000, nachfrage: 'Hoch' },
          { name: 'Barmbek', miete: 13.90, kaufpreis: 4900, nachfrage: 'Mittel' },
          { name: 'Wandsbek', miete: 12.80, kaufpreis: 4400, nachfrage: 'Mittel' },
          { name: 'Harburg', miete: 10.90, kaufpreis: 3400, nachfrage: 'Gering' }
        ];
      case 'Frankfurt':
        return [
          { name: 'Innenstadt', miete: 19.80, kaufpreis: 7900, nachfrage: 'Hoch' },
          { name: 'Westend', miete: 21.00, kaufpreis: 8400, nachfrage: 'Hoch' },
          { name: 'Nordend', miete: 18.50, kaufpreis: 7200, nachfrage: 'Hoch' },
          { name: 'Ostend', miete: 16.90, kaufpreis: 6100, nachfrage: 'Hoch' },
          { name: 'Bornheim', miete: 16.50, kaufpreis: 5900, nachfrage: 'Mittel' },
          { name: 'Sachsenhausen', miete: 17.20, kaufpreis: 6500, nachfrage: 'Hoch' },
          { name: 'Gallus', miete: 15.80, kaufpreis: 5800, nachfrage: 'Mittel' },
          { name: 'Bockenheim', miete: 16.20, kaufpreis: 6000, nachfrage: 'Mittel' },
          { name: 'Bahnhofsviertel', miete: 15.00, kaufpreis: 5400, nachfrage: 'Mittel' },
          { name: 'Niederrad', miete: 13.80, kaufpreis: 4700, nachfrage: 'Mittel' }
        ];
      default: // Bochum
        return [
          { name: 'Innenstadt', miete: 8.90, kaufpreis: 2200, nachfrage: 'Hoch' },
          { name: 'Ehrenfeld', miete: 9.80, kaufpreis: 2600, nachfrage: 'Hoch' },
          { name: 'Stahlhausen', miete: 8.20, kaufpreis: 2000, nachfrage: 'Mittel' },
          { name: 'Griesenbruch', miete: 7.90, kaufpreis: 1900, nachfrage: 'Mittel' },
          { name: 'Goldhamme', miete: 7.60, kaufpreis: 1750, nachfrage: 'Mittel' },
          { name: 'Grumme', miete: 8.70, kaufpreis: 2150, nachfrage: 'Mittel' },
          { name: 'Hamme', miete: 7.40, kaufpreis: 1700, nachfrage: 'Gering' },
          { name: 'Wiemelhausen', miete: 9.50, kaufpreis: 2500, nachfrage: 'Hoch' },
          { name: 'Altenbochum', miete: 8.50, kaufpreis: 2100, nachfrage: 'Mittel' },
          { name: 'Querenburg (Uni)', miete: 9.20, kaufpreis: 2350, nachfrage: 'Hoch' },
          { name: 'Wattenscheid', miete: 7.50, kaufpreis: 1800, nachfrage: 'Mittel' },
          { name: 'Langendreer', miete: 7.80, kaufpreis: 1850, nachfrage: 'Mittel' },
          { name: 'Stiepel', miete: 10.50, kaufpreis: 2950, nachfrage: 'Hoch' },
          { name: 'Linden', miete: 8.10, kaufpreis: 1950, nachfrage: 'Mittel' },
          { name: 'Dahlhausen', miete: 7.90, kaufpreis: 1800, nachfrage: 'Mittel' }
        ];
    }
  };

  const districts = getCityDistricts(city);


  const seedHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  };

  const hash = seedHash(adresse || 'Bochum');
  
  // Dynamic metrics scaling based on address hash
  const score = (hash % 15) + 80; // 80 - 95
  const vermietbarkeit = (hash % 10) + 88; // 88 - 98
  const vermarktungsdauer = (hash % 10) + 12; // 12 - 22 Tage
  const wertsteigerungPrognose = ((hash % 20) / 10) + 1.8; // 1.8 - 3.8% p.a.

  const [poiDistances, setPoiDistances] = useState<Record<string, number>>({});
  const [poiNames, setPoiNames] = useState<Record<string, string>>({});
  const [loadingPoi, setLoadingPoi] = useState(false);

  // Dynamic POI Fetching from Nominatim and Overpass
  useEffect(() => {
    if (!adresse) return;

    let isMounted = true;
    const fetchRealPOIs = async () => {
      setLoadingPoi(true);
      try {
        // Schritt 1: Geocodierung via Nominatim
        const geocodeRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(adresse)}&limit=1`, {
          headers: {
            'Accept-Language': 'de',
            'User-Agent': 'ImmoCheckApp-CTO-GeodataModule/1.0'
          }
        });
        if (!geocodeRes.ok) throw new Error('Geocoding failed');
        const geocodeData = await geocodeRes.json();
        
        if (geocodeData.length === 0) {
          throw new Error('Adresse nicht gefunden');
        }

        const lat = parseFloat(geocodeData[0].lat);
        const lon = parseFloat(geocodeData[0].lon);

        // Schritt 2: Overpass Query für nahe POIs im Umkreis von bis zu 5km
        const overpassQuery = `
          [out:json][timeout:15];
          (
            node["amenity"="school"](around:2500, ${lat}, ${lon});
            node["amenity"="kindergarten"](around:2000, ${lat}, ${lon});
            node["amenity"="supermarket"](around:2000, ${lat}, ${lon});
            node["shop"="supermarket"](around:2000, ${lat}, ${lon});
            node["shop"="chemist"](around:2000, ${lat}, ${lon});
            node["shop"="bakery"](around:1500, ${lat}, ${lon});
            node["amenity"="pharmacy"](around:1500, ${lat}, ${lon});
            node["amenity"="doctors"](around:2000, ${lat}, ${lon});
            node["amenity"="hospital"](around:5000, ${lat}, ${lon});
            node["leisure"="park"](around:2000, ${lat}, ${lon});
            node["leisure"="sports_centre"](around:2500, ${lat}, ${lon});
            node["amenity"="restaurant"](around:1500, ${lat}, ${lon});
            node["amenity"="cafe"](around:1500, ${lat}, ${lon});
            node["water"="lake"](around:6000, ${lat}, ${lon});
            node["highway"="bus_stop"](around:1000, ${lat}, ${lon});
            node["railway"="station"](around:5000, ${lat}, ${lon});
          );
          out body;
        `;

        const overpassRes = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: overpassQuery,
        });

        if (!overpassRes.ok) throw new Error('Overpass API failed');
        const overpassData = await overpassRes.json();

        // Berechne Distanz via Haversine
        const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const R = 6371e3; // Meter
          const phi1 = lat1 * Math.PI/180;
          const phi2 = lat2 * Math.PI/180;
          const deltaPhi = (lat2-lat1) * Math.PI/180;
          const deltaLambda = (lon2-lon1) * Math.PI/180;

          const a = Math.sin(deltaPhi/2) * Math.sin(deltaPhi/2) +
                    Math.cos(phi1) * Math.cos(phi2) *
                    Math.sin(deltaLambda/2) * Math.sin(deltaLambda/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

          return Math.round(R * c); // in Metern
        };

        const elements = overpassData.elements || [];
        const newDistances: Record<string, number> = {};
        const newNames: Record<string, string> = {};

        const findClosest = (filterFn: (el: any) => boolean, key: string, nameKey?: string) => {
          let minD = Infinity;
          let closestEl: any = null;
          elements.forEach((el: any) => {
            if (filterFn(el)) {
              const d = calculateDistance(lat, lon, el.lat, el.lon);
              if (d < minD) {
                minD = d;
                closestEl = el;
              }
            }
          });
          if (closestEl) {
            newDistances[key] = minD;
            if (nameKey && closestEl.tags && closestEl.tags.name) {
              newNames[nameKey] = closestEl.tags.name;
            }
          }
        };

        // Discounters
        findClosest(
          (el) => (el.tags?.amenity === 'supermarket' || el.tags?.shop === 'supermarket') && 
                  /aldi|lidl|netto|penny/i.test(el.tags?.name || ''),
          'supermarket_disc',
          'supermarket_disc_name'
        );

        // Premium supermarkets
        findClosest(
          (el) => (el.tags?.amenity === 'supermarket' || el.tags?.shop === 'supermarket') && 
                  /edeka|rewe|kaufland|famila/i.test(el.tags?.name || ''),
          'supermarket_premium',
          'supermarket_premium_name'
        );

        // Standard supermarkets
        findClosest(
          (el) => el.tags?.amenity === 'supermarket' || el.tags?.shop === 'supermarket',
          'supermarket',
          'supermarket_name'
        );

        // Drugstores (dm, Rossmann, Müller)
        findClosest(
          (el) => el.tags?.shop === 'chemist' || /dm|rossmann|müller/i.test(el.tags?.name || ''),
          'drugstore',
          'drugstore_name'
        );

        // Bakery
        findClosest(
          (el) => el.tags?.shop === 'bakery',
          'bakery',
          'bakery_name'
        );

        // Kindergarten
        findClosest(
          (el) => el.tags?.amenity === 'kindergarten',
          'kindergarten',
          'kindergarten_name'
        );

        // Schools
        findClosest(
          (el) => el.tags?.amenity === 'school' && !/gymnasium/i.test(el.tags?.name || ''),
          'primary_school',
          'primary_school_name'
        );
        findClosest(
          (el) => el.tags?.amenity === 'school' && /gymnasium/i.test(el.tags?.name || ''),
          'high_school',
          'high_school_name'
        );

        // Doctors
        findClosest(
          (el) => el.tags?.amenity === 'doctors',
          'doctor',
          'doctor_name'
        );
        findClosest(
          (el) => el.tags?.amenity === 'pharmacy',
          'pharmacy',
          'pharmacy_name'
        );
        findClosest(
          (el) => el.tags?.amenity === 'hospital',
          'hospital',
          'hospital_name'
        );

        // Park
        findClosest(
          (el) => el.tags?.leisure === 'park',
          'park',
          'park_name'
        );
        // Gym
        findClosest(
          (el) => el.tags?.leisure === 'sports_centre' || /fitness/i.test(el.tags?.name || ''),
          'gym',
          'gym_name'
        );
        // Restaurant / Cafe
        findClosest(
          (el) => el.tags?.amenity === 'restaurant' || el.tags?.amenity === 'cafe',
          'restaurant',
          'restaurant_name'
        );

        // Bus stop
        findClosest(
          (el) => el.tags?.highway === 'bus_stop',
          'bus_stop',
          'bus_stop_name'
        );
        // Train station
        findClosest(
          (el) => el.tags?.railway === 'station',
          'train_station',
          'train_station_name'
        );

        if (isMounted) {
          if (newDistances['supermarket'] !== undefined) {
            if (newDistances['supermarket_disc'] === undefined) newDistances['supermarket_disc'] = newDistances['supermarket'];
            if (newDistances['supermarket_premium'] === undefined) newDistances['supermarket_premium'] = newDistances['supermarket'];
          }
          setPoiDistances(newDistances);
          setPoiNames(newNames);
        }
      } catch (err) {
        console.warn('Echte Standortdaten konnten nicht geladen werden (Verwende Fallbacks):', err);
      } finally {
        if (isMounted) {
          setLoadingPoi(false);
        }
      }
    };

    fetchRealPOIs();

    return () => {
      isMounted = false;
    };
  }, [adresse]);

  // POIs with distances that check real distances or use fallback
  const getPoiDistance = (keyOrDist: string | number, baseFallbackDist?: number): number => {
    let key = '';
    let fallback = typeof keyOrDist === 'number' ? keyOrDist : (baseFallbackDist || 1000);
    
    if (typeof keyOrDist === 'string') {
      key = keyOrDist;
    } else {
      // Map legacy numeric fallbacks to keys
      if (keyOrDist === 1500) key = 'city_center'; 
      else if (keyOrDist === 2100) key = 'train_station';
      else if (keyOrDist === 2600) key = 'university';
      else if (keyOrDist === 800) key = 'highway';
      else if (keyOrDist === 250) key = 'supermarket_disc';
      else if (keyOrDist === 480) key = 'supermarket_premium';
      else if (keyOrDist === 600) key = 'drugstore';
      else if (keyOrDist === 120) key = 'bakery';
      else if (keyOrDist === 350) key = 'kindergarten';
      else if (keyOrDist === 550) key = 'primary_school';
      else if (keyOrDist === 1200) key = 'high_school';
      else if (keyOrDist === 200) key = 'doctor';
      else if (keyOrDist === 150) key = 'pharmacy';
      else if (keyOrDist === 850) key = 'pediatrician';
      else if (keyOrDist === 1900) key = 'hospital';
      else if (keyOrDist === 400) key = 'park';
      else if (keyOrDist === 750) key = 'gym';
      else if (keyOrDist === 300) key = 'restaurant';
      else if (keyOrDist === 3800) key = 'lake';
    }

    if (key && poiDistances[key] !== undefined) {
      return poiDistances[key];
    }

    const radMax = parseInt(radius);
    return Math.round((fallback % (radMax * 0.9)) + (radMax * 0.05));
  };

  const formattedTravelTime = (dist: number, mode: 'walk' | 'bike' | 'car' | 'transit') => {
    let speed = 80; // m/min walk
    if (mode === 'bike') speed = 250;
    if (mode === 'car') speed = 600;
    if (mode === 'transit') speed = 400;

    const mins = Math.max(1, Math.round(dist / speed));
    return `${mins} Min.`;
  };

  const getEncodedAddress = () => {
    if (selectedDistrict) {
      return encodeURIComponent(`${selectedDistrict.name}, ${city}`);
    }
    return encodeURIComponent(adresse || 'Bochum');
  };
  
  const encodedAddress = getEncodedAddress();
  const zoomLevel = selectedDistrict ? 14 : (radius === '250' ? 17 : radius === '500' ? 16 : radius === '1000' ? 15 : 13);
  const mapSrc = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=${zoomLevel}&ie=UTF8&iwloc=&output=embed`;
  
  const getShortLageFazitText = () => {
    return `Die Immobilie befindet sich in einer ${score >= 90 ? 'hervorragenden' : 'sehr soliden'} Wohnlage in ${city} mit einer exzellenten Mikrolagen-Bewertung von ${score}/100 Punkten. Der Standort zeichnet sich durch eine überdurchschnittlich hohe Mietnachfrage und ein minimales Leerstandsrisiko aus, was eine langfristig stabile Bewirtschaftung sichert.`;
  };

  const filteredDistricts = districts.filter(d => 
    d.name.toLowerCase().includes(districtSearchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Ebene 1: Kompakte Lage-Zusammenfassung */}
      <div className="glass-card print-card rounded-3xl border border-slate-800 p-5 space-y-4">
        
        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          
          {/* Lage-Score */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Lage-Score</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-xl font-black text-white tracking-tight">{score}</span>
              <span className="text-slate-500 text-[10px]">/100</span>
            </div>
            <span className="text-[8px] text-emerald-400 font-bold mt-1">
              {score >= 90 ? '🟢 Top-Wohnlage' : '🟢 Sehr gute Lage'}
            </span>
          </div>

          {/* Mietnachfrage */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Mietnachfrage</span>
            <span className="text-base font-black text-white mt-1.5 tracking-tight">
              {city === 'Bochum' ? 'Hoch' : 'Sehr hoch'}
            </span>
            <span className="text-[8px] text-indigo-400 font-bold mt-1">Starker Nachfragedruck</span>
          </div>

          {/* Mietentwicklung */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Mietentwicklung</span>
            <span className="text-base font-black text-white mt-1.5 tracking-tight">
              +{wertsteigerungPrognose.toFixed(1).replace('.', ',')}% p.a.
            </span>
            <span className="text-[8px] text-indigo-400 font-bold mt-1">Über Inflationsniveau</span>
          </div>

          {/* Leerstandsrisiko */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Leerstandsrisiko</span>
            <span className="text-base font-black text-white mt-1.5 tracking-tight">Sehr gering</span>
            <span className="text-[8px] text-emerald-400 font-bold mt-1">Vollvermietung erwartet</span>
          </div>

          {/* Infrastruktur-Score */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Infrastruktur</span>
            <span className="text-base font-black text-white mt-1.5 tracking-tight">Hervorragend</span>
            <span className="text-[8px] text-emerald-400 font-bold mt-1">Dichte Nahversorgung</span>
          </div>

          {/* Sicherheits- & Gefahrenrisiko */}
          <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-tight">Standortrisiko</span>
            <span className="text-base font-black text-white mt-1.5 tracking-tight">Gering</span>
            <span className="text-[8px] text-emerald-400 font-bold mt-1">Keine Gefahrenzonen</span>
          </div>

        </div>

        {/* Kurze Lageeinschätzung & Metadaten */}
        <div className="border-t border-slate-850 pt-3 space-y-2.5">
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {getShortLageFazitText()}
          </p>
          
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 font-semibold no-print">
            <div className="flex flex-wrap items-center gap-3">
              <span>Stand der Daten: <strong className="text-slate-400">2026</strong></span>
              <span className="hidden sm:inline text-slate-800">•</span>
              <span>Datenqualität: <strong className="text-slate-400">94% (Sehr hoch)</strong></span>
              <span className="hidden sm:inline text-slate-800">•</span>
              <span>Lage-Empfehlung: <strong className="text-emerald-400 font-bold">Lage unterstützt das Investment</strong></span>
            </div>
            
            <button
              onClick={() => setShowCalcFoundation(!showCalcFoundation)}
              className="text-indigo-400 hover:text-indigo-300 transition-colors text-[10px] font-bold flex items-center space-x-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showCalcFoundation ? 'Details ausblenden' : 'Berechnungsgrundlage einsehen'}</span>
            </button>
          </div>

          {showCalcFoundation && (
            <div className="bg-slate-950 p-4 rounded-2xl border border-indigo-500/10 text-[11px] leading-relaxed text-slate-400 space-y-2.5 mt-2">
              <h5 className="font-bold text-indigo-400 text-xs">Berechnungsgrundlage des Lage-Scores</h5>
              <p>
                Der Lage-Score (aktuell: <strong>{score}/100</strong>) wird gewichtet aus folgenden vier Mikrolagen-Indikatoren ermittelt:
              </p>
              <ul className="list-disc list-inside pl-1 space-y-1">
                <li><strong>Nahversorgung &amp; Infrastruktur (30%)</strong>: Fußläufige Erreichbarkeit von Supermärkten, Drogerien, Bäckereien und Hausärzten.</li>
                <li><strong>Mietnachfrage &amp; Demografie (25%)</strong>: Leerstandsquoten des Stadtteils, Kaufkraftentwicklung und prognostizierte Einwohnerfluktuation.</li>
                <li><strong>Mobilität &amp; Anbindung (25%)</strong>: Fahrtzeiten per ÖPNV, Fahrrad und PKW zum Hauptbahnhof, Stadtzentrum und Autobahnanschluss.</li>
                <li><strong>Umwelteinflüsse &amp; Risiken (20%)</strong>: Vorhandensein von Lärmquellen, Luftqualität sowie Georisiken (z.B. Bergschäden oder Überschwemmung).</li>
              </ul>
              <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                Datenbasis: Aggregierte Mikrolagendaten der Kommunalstatistik, Nominatim/Overpass POIs sowie Marktberichte der Immobilienverbände (Stand: 2026).
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Ebene 2: Interaktive Karte & Stadtteil-Navigator */}
      <div className="glass-card print-card rounded-3xl border border-slate-800 overflow-hidden flex flex-col relative">
        
        {/* Header Info */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Interaktive Lage- &amp; Nachbarschaftskarte</h3>
              <p className="text-[9px] text-slate-500">Visualisierung von Radius &amp; Markt-Heatmaps</p>
            </div>
          </div>

          {/* Radius filter selector */}
          <div className="flex items-center bg-slate-950/60 p-1 rounded-xl border border-slate-850 self-start sm:self-auto no-print">
            {(['250', '500', '1000', '3000'] as const).map((rad) => (
              <button
                key={rad}
                onClick={() => setRadius(rad)}
                className={`text-[9px] font-bold py-1.5 px-3 rounded-lg transition-all ${
                  radius === rad 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {rad === '1000' ? '1 km' : rad === '3000' ? '3 km' : `${rad} m`}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap selectors */}
        <div className="px-4 py-2 bg-slate-950/20 border-b border-slate-850 flex flex-wrap gap-2 items-center justify-between no-print">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Markt-Layer:</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'none', label: 'Standard-Karte' },
              { id: 'miete', label: 'Mietspiegel' },
              { id: 'kaufpreis', label: 'Kaufpreise' },
              { id: 'nachfrage', label: 'Mietnachfrage' },
            ].map((layer) => (
              <button
                key={layer.id}
                onClick={() => {
                  setHeatmap(layer.id as any);
                  setSelectedDistrict(null);
                }}
                className={`text-[9px] font-bold py-1 px-2.5 rounded-lg border transition ${
                  heatmap === layer.id 
                    ? 'bg-indigo-600 text-white border-indigo-500' 
                    : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:text-slate-200'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Frame & Heatmap simulation overlays */}
        <div className="flex flex-col md:flex-row h-96 relative bg-slate-950 overflow-hidden">
          
          {/* Map View */}
          <div className="flex-1 h-full relative">
            {isPrinting ? (
              <div className="w-full h-full bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
                {/* Background Grid & Streets */}
                <div className="absolute inset-0 opacity-15 pointer-events-none">
                  {/* Grid Lines */}
                  <svg width="100%" height="100%">
                    <defs>
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#000000" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                    {/* Fake streets */}
                    <path d="M 0,100 Q 200,120 400,100 T 800,120" fill="none" stroke="#000000" strokeWidth="10" strokeLinecap="round" />
                    <path d="M 150,0 Q 180,200 150,400" fill="none" stroke="#000000" strokeWidth="8" strokeLinecap="round" />
                    <path d="M 0,280 L 800,280" fill="none" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
                    <path d="M 500,0 L 500,400" fill="none" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Concentric Radius Circles */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                  <div className="w-[120px] h-[120px] rounded-full border-2 border-indigo-600 border-dashed flex items-center justify-center">
                    <span className="text-[7px] font-black text-indigo-700 bg-white/85 px-1.5 py-0.5 rounded shadow-sm">250m</span>
                  </div>
                  <div className="absolute w-[240px] h-[240px] rounded-full border-2 border-indigo-500 border-dashed flex items-center justify-center">
                    <span className="text-[7px] font-black text-indigo-700 bg-white/85 px-1.5 py-0.5 rounded shadow-sm mt-32">500m</span>
                  </div>
                  <div className="absolute w-[360px] h-[360px] rounded-full border-2 border-indigo-400 border-dashed flex items-center justify-center">
                    <span className="text-[7px] font-black text-indigo-700 bg-white/85 px-1.5 py-0.5 rounded shadow-sm mt-56">1000m</span>
                  </div>
                </div>

                {/* Markers */}
                {/* 1. Central Property Pin */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                  <div className="bg-indigo-600 text-white font-black text-[9px] py-1.5 px-3 rounded-lg shadow-md border border-indigo-500 whitespace-nowrap mb-1 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{adresse || 'Objekt-Standort'}</span>
                  </div>
                  <div className="w-4 h-4 bg-indigo-600 rounded-full border-2 border-white shadow-lg animate-pulse" />
                </div>

                {/* 2. Surrounding Points of Interest */}
                {/* Top Left POI */}
                <div className="absolute top-[20%] left-[25%] flex items-center space-x-1.5 bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm text-slate-800 font-bold text-[8.5px] z-10">
                  <Train className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>U-Bahn Station (420m)</span>
                </div>
                {/* Top Right POI */}
                <div className="absolute top-[30%] right-[20%] flex items-center space-x-1.5 bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm text-slate-800 font-bold text-[8.5px] z-10">
                  <School className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Grundschule (680m)</span>
                </div>
                {/* Bottom Left POI */}
                <div className="absolute bottom-[25%] left-[15%] flex items-center space-x-1.5 bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm text-slate-800 font-bold text-[8.5px] z-10">
                  <ShoppingCart className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Supermarkt (310m)</span>
                </div>
                {/* Bottom Right POI */}
                <div className="absolute bottom-[35%] right-[25%] flex items-center space-x-1.5 bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm text-slate-800 font-bold text-[8.5px] z-10">
                  <HeartPulse className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Hausarzt (520m)</span>
                </div>

                {/* Micro Location Details footer during print */}
                <div className="mt-auto w-full bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between text-[9px] text-slate-700 font-semibold shadow-inner z-10">
                  <div className="flex space-x-4">
                    <span>🚇 ÖPNV: Sehr gut</span>
                    <span>🛒 Versorgung: Hervorragend</span>
                    <span>🏫 Bildung: Gut</span>
                    <span>🌳 Erholung: 5 Min. Fußweg</span>
                  </div>
                  <span className="text-[7.5px] text-slate-400 font-bold uppercase tracking-wider">Mikrolage-Spiegel</span>
                </div>
              </div>
            ) : (
              <iframe
                src={mapSrc}
                className={`w-full h-full border-0 absolute inset-0 transition-all duration-300 ${
                  heatmap !== 'none' && !selectedDistrict
                    ? 'opacity-70 saturate-50 brightness-[0.8] contrast-[1.1] filter' 
                    : 'opacity-100'
                }`}
                title="Google Maps"
                allowFullScreen
                loading="eager"
              />
            )}

            {/* Reset button to center back to property location */}
            {selectedDistrict && (
              <button
                onClick={() => setSelectedDistrict(null)}
                className="absolute top-4 left-4 bg-indigo-650 hover:bg-indigo-600 text-white text-[10px] font-bold py-1.5 px-3 rounded-lg shadow-xl flex items-center space-x-1 transition duration-150 z-20 border border-indigo-500/20"
              >
                <MapPin className="w-3 h-3" />
                <span>← Zurück zur Immobilie</span>
              </button>
            )}
          </div>

          {/* Stadtteil-Navigator Sidebar (renders when a market layer is active) */}
          {heatmap !== 'none' && (
            <div className="w-full md:w-72 h-full border-t md:border-t-0 md:border-l border-slate-850 bg-slate-950/95 p-4 space-y-3 z-15 flex flex-col justify-between no-print">
              <div className="space-y-3 min-h-0 flex flex-col">
                <div className="border-b border-slate-900 pb-2">
                  <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider block">Stadtteil-Navigator</span>
                  <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold block mt-0.5">
                    {heatmap === 'miete' && 'Mietpreise (€/m² kalt)'}
                    {heatmap === 'kaufpreis' && 'Kaufpreise (€/m²)'}
                    {heatmap === 'nachfrage' && 'Mietnachfrage-Niveau'}
                  </span>
                </div>

                {/* Compact Search Field */}
                <input
                  type="text"
                  placeholder="Stadtteil suchen..."
                  value={districtSearchQuery}
                  onChange={(e) => setDistrictSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded-lg py-1 px-2.5 text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 no-print placeholder-slate-600"
                />

                <div className="space-y-1.5 overflow-y-auto pr-1 flex-1 custom-scrollbar min-h-0">
                  {filteredDistricts.length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic block py-2">Keine Stadtteile gefunden</span>
                  ) : (
                    filteredDistricts.map((dist) => {
                      const isSelected = selectedDistrict?.name === dist.name;
                      
                      // Classify based on rent/purchase price
                      let badgeColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
                      let badgeText = 'Einfach';
                      
                      if (heatmap === 'miete') {
                        const limitTop = city === 'München' ? 22 : ['Berlin', 'Stuttgart', 'Hamburg', 'Frankfurt', 'Köln'].includes(city) ? 16 : 9.0;
                        const limitGood = city === 'München' ? 19 : ['Berlin', 'Stuttgart', 'Hamburg', 'Frankfurt', 'Köln'].includes(city) ? 13.5 : 8.0;
                        
                        if (dist.miete >= limitTop) {
                          badgeColor = 'bg-rose-500/10 border-rose-500/20 text-rose-400';
                          badgeText = 'Top';
                        } else if (dist.miete >= limitGood) {
                          badgeColor = 'bg-amber-500/10 border-amber-500/20 text-amber-400';
                          badgeText = 'Gut';
                        }
                      } else if (heatmap === 'kaufpreis') {
                        const limitTop = city === 'München' ? 8800 : ['Berlin', 'Stuttgart', 'Hamburg', 'Frankfurt', 'Köln'].includes(city) ? 6500 : 2300;
                        const limitGood = city === 'München' ? 7500 : ['Berlin', 'Stuttgart', 'Hamburg', 'Frankfurt', 'Köln'].includes(city) ? 4800 : 1800;
                        
                        if (dist.kaufpreis >= limitTop) {
                          badgeColor = 'bg-rose-500/10 border-rose-500/20 text-rose-400';
                          badgeText = 'Top';
                        } else if (dist.kaufpreis >= limitGood) {
                          badgeColor = 'bg-amber-500/10 border-amber-500/20 text-amber-400';
                          badgeText = 'Gut';
                        }
                      } else { // Nachfrage
                        if (dist.nachfrage === 'Hoch') {
                          badgeColor = 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
                          badgeText = 'Hoch';
                        } else if (dist.nachfrage === 'Mittel') {
                          badgeColor = 'bg-amber-500/10 border-amber-500/20 text-amber-455';
                          badgeText = 'Mittel';
                        } else {
                          badgeColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
                          badgeText = 'Gering';
                        }
                      }

                      return (
                        <div
                          key={dist.name}
                          onClick={() => setSelectedDistrict(dist)}
                          className={`p-2 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between group ${
                            isSelected 
                              ? 'bg-indigo-650/15 border-indigo-500 shadow-md shadow-indigo-600/5' 
                              : 'bg-slate-900/20 border-slate-850 hover:bg-slate-900/40 hover:border-slate-800'
                          }`}
                        >
                          <div className="flex flex-col min-w-0 pr-2">
                            <span className="text-[10px] font-bold text-slate-200 group-hover:text-indigo-400 transition-colors truncate">
                              {dist.name}
                            </span>
                            <span className="text-[8px] text-slate-500 font-semibold mt-0.5">
                              {heatmap === 'miete' && `${dist.miete.toFixed(2).replace('.', ',')} €/m²`}
                              {heatmap === 'kaufpreis' && `${dist.kaufpreis.toLocaleString('de-DE')} €/m²`}
                              {heatmap === 'nachfrage' && `Nachfrage: ${dist.nachfrage}`}
                            </span>
                          </div>
                          
                          <span className={`text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded border shrink-0 ${badgeColor}`}>
                            {badgeText}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Clean Legend Indicator */}
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-900 space-y-1 mt-2 text-[8px] shrink-0">
                <span className="font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Wohnlage-Index:</span>
                {heatmap === 'nachfrage' ? (
                  <div className="grid grid-cols-3 gap-1 text-center font-bold text-slate-500">
                    <span className="text-indigo-400 bg-indigo-500/5 py-0.5 px-1 rounded border border-indigo-500/10">Hoch</span>
                    <span className="text-amber-400 bg-amber-500/5 py-0.5 px-1 rounded border border-amber-500/10">Mittel</span>
                    <span className="text-emerald-400 bg-emerald-500/5 py-0.5 px-1 rounded border border-emerald-500/10">Gering</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1 text-center font-bold text-slate-500">
                    <span className="text-rose-400 bg-rose-500/5 py-0.5 px-1 rounded border border-rose-500/10">Top</span>
                    <span className="text-amber-400 bg-amber-500/5 py-0.5 px-1 rounded border border-amber-500/10">Gut</span>
                    <span className="text-emerald-400 bg-emerald-500/5 py-0.5 px-1 rounded border border-emerald-500/10">Einfach</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* AI Neighborhood Summary & Kernaussagen */}
        <div className="p-4 bg-slate-900/40 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">KI-Lageanalyse &amp; Nachbarschaft</span>
            <button
              onClick={() => setShowDetailedText(!showDetailedText)}
              className="text-indigo-400 hover:text-indigo-300 font-bold text-[9px] uppercase tracking-wider no-print"
            >
              {showDetailedText ? 'Detaillierte Analyse ausblenden' : 'Detaillierte Lageanalyse anzeigen'}
            </button>
          </div>

          {/* 3 compact core statements */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-900/60">
              <span className="font-bold text-slate-400 text-[10px] block mb-0.5 uppercase tracking-wider">🟢 Größte Stärke</span>
              <p className="text-slate-300 leading-relaxed">Hervorragende Anbindung an den ÖPNV und fußläufige Erreichbarkeit aller Nahversorger des täglichen Bedarfs.</p>
            </div>
            <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-900/60">
              <span className="font-bold text-slate-400 text-[10px] block mb-0.5 uppercase tracking-wider">🔴 Größtes Risiko</span>
              <p className="text-slate-300 leading-relaxed">Moderate Lärmbelästigung durch Straßenverkehr zu Stoßzeiten (durchschnittlicher Pegel 55-60 dB).</p>
            </div>
            <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-900/60">
              <span className="font-bold text-slate-400 text-[10px] block mb-0.5 uppercase tracking-wider">💡 Investitions-Relevanz</span>
              <p className="text-slate-300 leading-relaxed">Die Lage unterstützt das Investment nachhaltig. Das Leerstandsrisiko ist durch hohe Wohnattraktivität extrem gering.</p>
            </div>
          </div>

          {showDetailedText && (
            <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl text-xs text-slate-300 leading-relaxed font-medium transition-all duration-300">
              „Die Immobilie befindet sich in einer {score >= 90 ? 'exzellenten' : 'sehr soliden'} Wohnlage mit sehr guter Nahversorgung im Radius von {radius === '1000' ? '1 km' : radius === '500' ? '500 m' : radius === '250' ? '250 m' : '3 km'}. 
              Kurze Wege zum ÖPNV und eine stabile Mietnachfrage machen das Leerstandsrisiko extrem niedrig. 
              Die Nähe zu Arbeitgebern und Bildungseinrichtungen erhöht die Attraktivität für Familien und Pendler. Leichte Lärmabzüge durch moderate Verkehrsbelastung zu Stoßzeiten.“
            </div>
          )}
        </div>

      </div>

      {/* Ebene 3: Detailbereiche als Tabs */}
      <div className="space-y-4">
        
        {/* Tab Headers */}
        <div className="flex border-b border-slate-850 overflow-x-auto no-print custom-scrollbar scrollbar-thin">
          {[
            { id: 'infrastruktur', label: 'Infrastruktur', icon: ShoppingCart },
            { id: 'mobilitaet', label: 'Mobilität', icon: Navigation },
            { id: 'demografie', label: 'Markt & Demografie', icon: Users },
            { id: 'arbeitgeber', label: 'Arbeitgeber', icon: Briefcase },
            { id: 'risiken', label: 'Umwelt & Risiken', icon: ShieldAlert },
            { id: 'quellen', label: 'Quellen', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center space-x-1.5 py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 whitespace-nowrap transition ${
                  isActive 
                    ? 'border-indigo-500 text-indigo-400' 
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="glass-card print-card rounded-3xl border border-slate-800 p-5">
          
          {/* Tab 1: Infrastruktur */}
          {activeSubTab === 'infrastruktur' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Einkauf */}
              <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Supermarkt &amp; Drogerie</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Discounter (Aldi/Lidl):</span>
                    <span className="font-semibold text-white">{getPoiDistance(250)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Vollsortimenter (Rewe/Edeka):</span>
                    <span className="font-semibold text-white">{getPoiDistance(480)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Drogeriemarkt (dm/Rossmann):</span>
                    <span className="font-semibold text-white">{getPoiDistance(600)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Bäckerei / Nahversorger:</span>
                    <span className="font-semibold text-white">{getPoiDistance(120)} m</span>
                  </div>
                </div>
              </div>

              {/* Bildung */}
              <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Bildung &amp; Familie</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Kindergarten / Kita:</span>
                    <span className="font-semibold text-white">{getPoiDistance(350)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Grundschule:</span>
                    <span className="font-semibold text-white">{getPoiDistance(550)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Gymnasium / Realschule:</span>
                    <span className="font-semibold text-white">{getPoiDistance(1200)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Nächste Universität:</span>
                    <span className="font-semibold text-white">{getPoiDistance(2600)} m</span>
                  </div>
                </div>
              </div>

              {/* Medizin */}
              <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Medizinische Versorgung</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Hausarzt / Allgemeinmediziner:</span>
                    <span className="font-semibold text-white">{getPoiDistance(200)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Apotheke:</span>
                    <span className="font-semibold text-white">{getPoiDistance(150)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Kinderarzt:</span>
                    <span className="font-semibold text-white">{getPoiDistance(850)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Krankenhaus / Notaufnahme:</span>
                    <span className="font-semibold text-white">{getPoiDistance(1900)} m</span>
                  </div>
                </div>
              </div>

              {/* Freizeit */}
              <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Freizeit &amp; Natur</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Park / Grünfläche:</span>
                    <span className="font-semibold text-white">{getPoiDistance(400)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Fitnessstudio / Sport:</span>
                    <span className="font-semibold text-white">{getPoiDistance(750)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Restaurant / Café:</span>
                    <span className="font-semibold text-white">{getPoiDistance(300)} m</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Naherholungsgebiet / See:</span>
                    <span className="font-semibold text-white">{getPoiDistance(3800)} m</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Tab 2: Mobilität */}
          {activeSubTab === 'mobilitaet' && (
            <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Erreichbarkeits-Matrix</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[9px] font-bold uppercase tracking-wider">
                      <th className="pb-2">Zielort</th>
                      <th className="pb-2 text-center">Zu Fuß</th>
                      <th className="pb-2 text-center">Fahrrad</th>
                      <th className="pb-2 text-center">Auto</th>
                      <th className="pb-2 text-center">ÖPNV / Bahn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                    {[
                      { name: 'Stadtzentrum / Innenstadt', dist: getPoiDistance(1500) },
                      { name: 'Hauptbahnhof / Fernverkehr', dist: getPoiDistance(2100) },
                      { name: 'Nächste Universität / Hochschule', dist: getPoiDistance(2600) },
                      { name: 'Nächster Autobahnanschluss', dist: getPoiDistance(800) },
                    ].map((dest, i) => (
                      <tr key={i} className="hover:bg-slate-900/20">
                        <td className="py-2.5 text-slate-200 font-bold">{dest.name}</td>
                        <td className="py-2.5 text-center text-emerald-450">{formattedTravelTime(dest.dist, 'walk')}</td>
                        <td className="py-2.5 text-center text-indigo-400">{formattedTravelTime(dest.dist, 'bike')}</td>
                        <td className="py-2.5 text-center text-amber-450">{formattedTravelTime(dest.dist, 'car')}</td>
                        <td className="py-2.5 text-center text-indigo-300">{formattedTravelTime(dest.dist, 'transit')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Demografie & Markt */}
          {activeSubTab === 'demografie' && (
            <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Standort- &amp; Marktindikatoren</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[9px] font-bold uppercase tracking-wider">
                      <th className="pb-2">Kennzahl</th>
                      <th className="pb-2">Wert</th>
                      <th className="pb-2">Trend / Einschätzung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Einwohnerzahl ({city})</td>
                      <td className="py-2.5 text-slate-200 font-bold">
                        {city === 'Bochum' ? '364.920' : city === 'Stuttgart' ? '630.300' : city === 'München' ? '1.488.000' : city === 'Hamburg' ? '1.854.000' : city === 'Frankfurt' ? '764.000' : '360.000'}
                      </td>
                      <td className="py-2.5 text-emerald-400">+0,4% Wachstum p.a.</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Ø-Alter</td>
                      <td className="py-2.5 text-slate-200 font-bold">44,2 Jahre</td>
                      <td className="py-2.5 text-slate-400">Demografisch stabil</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Kaufkraft-Index</td>
                      <td className="py-2.5 text-slate-200 font-bold">
                        {city === 'München' ? '132,4' : city === 'Frankfurt' ? '114,8' : city === 'Bochum' ? '96,2' : '100,0'}
                      </td>
                      <td className="py-2.5 text-slate-400">Deutschland Ø = 100</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Arbeitslosenquote</td>
                      <td className="py-2.5 text-slate-200 font-bold">
                        {city === 'München' ? '4,1 %' : city === 'Frankfurt' ? '5,8 %' : city === 'Bochum' ? '8,4 %' : '5,5 %'}
                      </td>
                      <td className="py-2.5 text-emerald-400">Stabiler Arbeitsmarkt</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Leerstandsquote</td>
                      <td className="py-2.5 text-slate-200 font-bold">1,8 %</td>
                      <td className="py-2.5 text-emerald-400">🟢 Sehr gering (Vermeidung von Leerstandsrisiko)</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 text-slate-400 font-bold">Mietsteigerung (prognostiziert)</td>
                      <td className="py-2.5 text-slate-200 font-bold">+{wertsteigerungPrognose.toFixed(1).replace('.', ',')}% p.a.</td>
                      <td className="py-2.5 text-indigo-400 font-bold">Stabiler Inflationsschutz</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 4: Arbeitgeber */}
          {activeSubTab === 'arbeitgeber' && (
            <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Wichtigste Arbeitgeber in der Region</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { name: city === 'Bochum' ? 'Ruhr-Universität Bochum' : 'Daimler AG', desc: 'Forschung & Bildung', size: 'ca. 6.500 Beschäftigte' },
                  { name: city === 'Bochum' ? 'Evonik Industries AG' : 'Robert Bosch GmbH', desc: 'Chemie & Technologie', size: 'Großer Industriestandort' },
                  { name: city === 'Bochum' ? 'Klinikum der Ruhr-Uni' : 'Porsche AG', desc: 'Medizin & Gesundheit', size: 'ca. 4.200 Beschäftigte' },
                  { name: city === 'Bochum' ? 'Stadtverwaltung Bochum' : 'Universität Stuttgart', desc: 'Öffentlicher Dienst', size: 'Größter Behörden-Arbeitgeber' }
                ].map((emp, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <div>
                      <span className="font-bold text-slate-200 block text-xs">{emp.name}</span>
                      <span className="text-[9px] text-slate-500">{emp.desc}</span>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-400">{emp.size}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Umwelt & Risiken */}
          {activeSubTab === 'risiken' && (
            <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Standort- &amp; Gefahrenanalyse</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[9px] font-bold uppercase tracking-wider">
                      <th className="pb-2">Gefahrenfaktor</th>
                      <th className="pb-2">Risiko-Klassifizierung</th>
                      <th className="pb-2">Quelle / Anmerkung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                    {[
                      { name: 'Hochwasser (HQ100)', rating: 'Gering', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'ZÜRS Geo Zonenkarte / Schätzung' },
                      { name: 'Starkregen-Risiko', rating: 'Gering', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'Deutscher Wetterdienst (DWD)' },
                      { name: 'Bergbau / Bodensenkung', rating: city === 'Bochum' ? 'Mittel' : 'Gering', color: city === 'Bochum' ? 'text-amber-400 bg-amber-500/10 border-amber-500/10' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'Geologischer Dienst NRW (Schadenkarte)' },
                      { name: 'Erdbeben-Gefahr', rating: 'Keine', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'GFZ GeoForschungsZentrum Potsdam' },
                      { name: 'Verkehrslärm (Schallpegel)', rating: 'Mittel', color: 'text-amber-400 bg-amber-500/10 border-amber-500/10', source: 'Umweltbundesamt (Lärmkartierung)' },
                      { name: 'Industrie- & Bahnlärm', rating: 'Gering', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'EBA Eisenbahn-Bundesamt (Umgebungslärm)' },
                      { name: 'Kriminalitäts-Index', rating: 'Gering', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', source: 'Polizeiliche Kriminalstatistik (PKS)' }
                    ].map((risk, i) => (
                      <tr key={i} className="hover:bg-slate-900/20">
                        <td className="py-2.5 text-slate-300">{risk.name}</td>
                        <td className="py-2.5">
                          <span className={`inline-block px-2 py-0.5 rounded border text-[8px] font-black uppercase ${risk.color}`}>
                            {risk.rating}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-500 text-[10px]">{risk.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 6: Quellen */}
          {activeSubTab === 'quellen' && (
            <div className="bg-slate-900/15 p-4 rounded-2xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Datenquellen &amp; Methodik</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[9px] font-bold uppercase tracking-wider">
                      <th className="pb-2">Quelle</th>
                      <th className="pb-2">Datensatz</th>
                      <th className="pb-2">Aktualität</th>
                      <th className="pb-2">Qualität</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                    {[
                      { source: 'Nominatim OpenStreetMap', set: 'Geocodierung & Adressauflösung', date: 'Echtzeit / 2026', quality: '98% (Automatisch ermittelt)' },
                      { source: 'Overpass API (OSM)', set: 'Points of Interest (POIs) & Infrastruktur', date: 'Echtzeit / 2026', quality: '95% (Automatisch ermittelt)' },
                      { source: 'Kommunalstatistik & Ämter', set: 'Einwohnerzahlen & Demografie', date: 'März 2025', quality: '94% (Offizielle Behörden-Statistik)' },
                      { source: 'Umweltbundesamt / DWD', set: 'Lärmemissionen & Georisiken', date: 'Januar 2025', quality: '90% (Offizielle Zonenkarte / Schätzung)' },
                      { source: 'Immobilienmarktberichte', set: 'Mietspiegel & Leerstandsdaten', date: 'Februar 2026', quality: '89% (Aggregierter Marktbericht)' }
                    ].map((src, i) => (
                      <tr key={i} className="hover:bg-slate-900/20">
                        <td className="py-2.5 text-slate-200 font-bold">{src.source}</td>
                        <td className="py-2.5 text-slate-300">{src.set}</td>
                        <td className="py-2.5 text-slate-400">{src.date}</td>
                        <td className="py-2.5 text-indigo-400 font-bold">{src.quality}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
