import { describe, it, expect } from 'vitest';
import { PropertyInput } from '../../src/utils/types';
import { analyzeDocuments } from '../../src/utils/documentAnalysis';
import { extractModernisierungenFromText, parseTextLocally } from '../../src/utils/pdfParser';

describe('Document analysis semantic parsing tests', () => {
  const sampleInput: PropertyInput = {
    adresse: 'Helenenstraße 23, 44793 Bochum',
    kaufpreis: 317500,
    sanierung: 0,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 50000,
    zins: 3.5,
    tilgung: 2.0,
    flaeche: 206,
    baujahr: 1956,
    bodenrichtwert: 270,
    grundstuecksflaeche: 320,
    mieteM2: 8.50,
    steuersatz: 42,
    bewirtschaftung: 2000,
    mietspiegel: 11.50,
    kappungsgrenze: '15',
    objektTyp: 'MFH',
    zustand: 'gepflegt',
    energietraeger: 'Gas',
    einrichtung: 'normal',
    heizungsart: 'Gas',
    energiebedarf: 213.9,
    wohneinheiten: 4,
    bauweise: 'massiv',
    inventar: 'normal'
  };

  it('semantically identifies Schornsteinfegerbescheinigung and extracts its parameters', () => {
    const rawDocs = [
      { name: '16_Bescheinigung Schornsteinfeger.pdf', uploadedAt: new Date().toISOString() }
    ];
    
    const analyzed = analyzeDocuments(rawDocs, sampleInput);
    expect(analyzed.length).toBe(1);
    expect(analyzed[0].detectedType).toBe('CHIMNEY_SWEEP_CERTIFICATE');
    expect(analyzed[0].extractedFields.abgasverlust).toBe(6.0);
    expect(analyzed[0].findings.some(f => f.includes('Abgasverluste'))).toBe(true);
  });

  it('semantically identifies Exposé and extracts its parameters', () => {
    const rawDocs = [
      { name: 'Exposé_Helenenstraße.pdf', uploadedAt: new Date().toISOString() }
    ];
    
    const analyzed = analyzeDocuments(rawDocs, sampleInput);
    expect(analyzed.length).toBe(1);
    expect(analyzed[0].detectedType).toBe('EXPOSE');
    expect(analyzed[0].extractedFields.exposePreis).toBe(317500);
    expect(analyzed[0].extractedFields.exposeUnits).toBe(4);
  });

  it('accurately parses multi-unit Mietaufstellung and energy certificate from Exposé text', async () => {
    const { parseTextLocally } = await import('../../src/utils/pdfParser');
    
    const sampleExposeText = `
      Daten im Überblick
      Objekt-Nr. 19376
      Objekttyp Mehrfamilienhaus
      Wohnfläche ca. 401 m2
      Grundstücksgröße ca. 512 m2
      Anzahl Wohneinheiten 8
      Baujahr 1954
      Kaufpreis 499.000,00 €
      Käufer-Provision 3,98 % inkl. der gesetzlichen MwSt.
      mtl. Mieteinnahmen (Ist) 1.737,00 €
      mtl. Mieteinnahmen (Soll) 2.481,57 €
      Jahresmiete (Ist) 20.844,00 €
      Jahresmiete (Soll) 29.778,84 €
      Energieausweis Verbrauchsausweis
      Endenergieverbrauch 128,2 kWh/(m2a)
      Energieeffizienzklasse D
      Heizungsart Etagenheizung
      wesentlicher Energieträger Gas

      Mietaufstellung
      1 Wohnung EG links ca. 77,63 m² Selbstnutzung 474,32 € Selbstnutzung
      2 Wohnung EG rechts ca. 53,00 m² 325,00 € 325,00 € 01.03.2022
      3 Wohnung 1. OG links ca. 44,23 m² Selbstnutzung 270,25 € Selbstnutzung
      4 Wohnung 1. OG mitte ca. 36,39 m² 240,00 € 240,00 € 01.06.2023
      5 Wohnung 1. OG rechts ca. 54,41 m² 335,00 € 335,00 € 01.10.2024
      6 Wohnung 2. OG links ca. 44,07 m² 230,00 € 230,00 € 01.07.1969
      7 Wohnung 2. OG mitte ca. 36,38 m² 250,00 € 250,00 € 15.10.2024
      8 Wohnung 2. OG rechts ca. 54,58 m² 357,00 € 357,00 € 01.09.2025
    `;

    const parsed = parseTextLocally(sampleExposeText);

    expect(parsed.kaufpreis).toBe(499000);
    expect(parsed.flaeche).toBeCloseTo(401, 0);
    expect(parsed.wohneinheiten).toBe(8);
    expect(parsed.baujahr).toBe(1954);
    expect(parsed.makler).toBe(3.98);
    expect(parsed.istMieteMonatlich).toBe(1737);
    expect(parsed.sollMieteMonatlich).toBe(2481.57);
    expect(parsed.energiebedarf).toBe(128.2);
    expect(parsed.energieeffizienzklasse).toBe('D');
    expect(parsed.energieausweisTyp).toBe('Verbrauchsausweis');
    expect(parsed.einheitenListe).toHaveLength(8);
    expect(parsed.einheitenListe?.[0].lage).toBe('EG links');
    expect(parsed.einheitenListe?.[0].flaeche).toBe(77.63);
    expect(parsed.einheitenListe?.[0].istMiete).toBe(0);
    expect(parsed.einheitenListe?.[0].sollMiete).toBe(474.32);
    expect(parsed.einheitenListe?.[1].istMiete).toBe(325);
  });

  it('verifies clean Grundbuch upload produces Lastenfrei without hardcoded Helenenstraße debt', () => {
    const rawDocs = [
      { name: '2_Grundbuch.pdf', content: 'Amtsgericht Bochum Grundbuch von Bochum Blatt 9999. Bestandsverzeichnis Flur 10 Flurstück 50. Abteilung I: Eigentümer eingetragen. Abteilung II: Keine Eintragungen. Abteilung III: Keine Eintragung.' }
    ];

    const elsaInput: PropertyInput = {
      ...sampleInput,
      adresse: 'Elsaßstraße 14, 44793 Bochum',
      grundstuecksflaeche: 197,
      wohneinheiten: 7
    };

    const analyzed = analyzeDocuments(rawDocs, elsaInput);
    expect(analyzed.length).toBe(1);
    expect(analyzed[0].detectedType).toBe('LAND_REGISTER');
    expect(analyzed[0].extractedFields.grundschuldAbtIII).toBe(0);
    expect(analyzed[0].extractedFields.abtIIIBurdensExist).toBe(false);
    expect(analyzed[0].findings.some(f => f.includes('70.000'))).toBe(false);
    expect(analyzed[0].findings.some(f => f.includes('Lastenfrei'))).toBe(true);
    expect(analyzed[0].riskLevel).toBe('Gering');
  });

  it('accurately parses Elsaßstraße Fernwärme Energieausweis without false discrepancies', () => {
    const rawDocs = [
      { 
        name: '8_Energieausweis.pdf', 
        content: 'ENERGIEAUSWEIS für Wohngebäude. Adresse: Elsassstr. 14, 44793 Bochum. Baujahr Gebäude 1904. 7 Anzahl Wohnungen. Wesentliche Energieträger für Heizung: Fernwärme. Erfasster Energieverbrauch des Gebäudes. Endenergieverbrauch dieses Gebäudes 143,2 kWh/(m²·a).' 
      }
    ];

    const elsaInput: PropertyInput = {
      ...sampleInput,
      adresse: 'Elsaßstraße 14, 44793 Bochum',
      wohneinheiten: 7,
      energietraeger: 'Fernwärme',
      heizungsart: 'Fernwärme',
      energiebedarf: 143.2
    };

    const analyzed = analyzeDocuments(rawDocs, elsaInput);
    expect(analyzed.length).toBe(1);
    expect(analyzed[0].detectedType).toBe('ENERGY_CERTIFICATE');
    expect(analyzed[0].extractedFields.bedarf).toBe(143.2);
    expect(analyzed[0].extractedFields.klasse).toBe('E');
    expect(analyzed[0].extractedFields.traeger).toBe('Fernwärme');
    expect(analyzed[0].extractedFields.wohneinheitenEnergieausweis).toBe(7);
    expect(analyzed[0].findings.some(f => f.includes('Diskrepanz'))).toBe(false);
    expect(analyzed[0].findings.some(f => f.includes('Klasse G'))).toBe(false);
    expect(analyzed[0].findings.some(f => f.includes('Klasse E'))).toBe(true);
  });

  it('accurately extracts modernizations from text and leaves field empty if no data exists', () => {
    // Test text with modernizations (e.g. 13_Mordernisierungsmaßnahmen.pdf)
    const modText = `
      Übersicht der durchgeführten Modernisierungsmaßnahmen:
      2017: Dacheindeckung erneuert und Dämmung der obersten Geschossdecke
      2019 - Einbau neuer Kunststofffenster mit 3-fach Isolierverglasung
      2021: Erneuerung der Übergabestation für Fernwärme
    `;

    const extracted = extractModernisierungenFromText(modText);
    expect(extracted).toContain('2017: Dacheindeckung erneuert');
    expect(extracted).toContain('2019: Einbau neuer Kunststofffenster');
    expect(extracted).toContain('2021: Erneuerung der Übergabestation');

    // Text without modernizations must return strictly empty string (no demo fallbacks!)
    const emptyText = 'Reine Flurkarte des Flurstücks 14. Maßstab 1:500.';
    expect(extractModernisierungenFromText(emptyText)).toBe('');
    const parsed = parseTextLocally(emptyText);
    expect(parsed.modernisierungshistorie).toBeUndefined();
  });

  it('accurately extracts rental contract and unit data locally', () => {
    const contractText = `
      Wohnraummietvertrag
      Mietobjekt: Wohnung im 1. OG links
      Wohnfläche: ca. 63,69 m²
      Die monatliche Nettokaltmiete beträgt 450,00 Euro.
      Die Betriebskostenvorauszahlung beträgt monatlich 110,00 EUR.
      Die monatlich zu zahlende Gesamtmiete beträgt 560,00 Euro.
      Mietbeginn ist der 01.04.2021.
      Als Kaution werden 1.350,00 € vereinbart.
    `;

    const parsed = parseTextLocally(contractText);
    expect(parsed.istMieteMonatlich).toBe(450);
    expect(parsed.einheitenListe).toBeDefined();
    expect(parsed.einheitenListe!.length).toBe(1);

    const unit = parsed.einheitenListe![0];
    expect(unit.istMiete).toBe(450);
    expect(unit.nebenkosten).toBe(110);
    expect(unit.warmmiete).toBe(560);
    expect(unit.status).toBe('vermietet');
    expect(unit.kommentar).toBe('Vermietet');
  });
});
