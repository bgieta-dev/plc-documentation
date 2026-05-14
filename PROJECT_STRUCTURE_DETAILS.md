# Szczegóły techniczne projektu PLC - Monitoring Wilgotności

Dokumentacja techniczna wydobyta z analizy plików binarnych projektu (`PEData.plf`, `XRef.db`, `RtData.plf`).

## 1. Konfiguracja Sprzętowa
- **PLC:** Siemens SIMATIC S7-1200 CPU.
- **HMI:** SIMATIC KTP700 Basic PN (800x480px, wersja 15.1.0.0).
- **Protokół:** PROFINET / S7-Communication.

## 2. Architektura Oprogramowania (LAD)
Program napisany w 100% w języku drabinkowym (**LAD**).
- **OB1 (Main):** Główna pętla, dekompozycja czasu RTC, wyzwalanie sekwencji.
- **FC Watering:** Główny blok sterujący (6 instancji/wywołań).
- **FC SaveProgram:** Zapisywanie receptur do pamięci nieulotnej.
- **FC SetProgramChecker:** Walidacja konfliktów czasowych (Overlap detection).
- **FB Archivieser:** Obsługa bufora kołowego danych dla wykresów.

## 3. Struktury Danych (DB & UDT)
### DB "Archive"
Przechowuje historię 8 ostatnich pomiarów dla każdej strefy.
- `S1`: Array[0..7] of Int
- `S2`: Array[0..7] of Int
- ... (analogicznie do S6)

### DB "ZonesParameters" (oparty na UDT "ZoneParameters")
Zawiera nastawy dla każdej strefy:
- `SetProgramNumber`: Int (numer programu)
- `Hour`, `Minute`: Int (czas startu)
- `ZoneNumber`: Int
- `Days`: Byte/Word (maska dni tygodnia)
- `Humidity`: Int (setpoint wilgotności)
- `Time`: Time (czas trwania podlewania)

## 4. Mapowanie Tagów i Przestrzeni Adresowej
### Wyjścia (Q) - Cewki elektrozaworów:
- `%Q0.0` do `%Q0.5` - Sekcje 1-6.

### Markery (M) i Flagi:
- `%M10.0` - `%M10.6`: Statusy stref.
- `%M115.0` - `%M119.0`: Flagi błędów i walidacji.
- `errorOverlapPrograms`: Flaga konfliktu harmonogramu.
- `isSavedProperly`: Potwierdzenie zapisu danych.

### Wejścia (I):
- `%I0.0`, `%I0.1`: Prawdopodobnie przyciski fizyczne lub czujniki binarne.
- `ActualHumidityZone1` do `ActualHumidityZone6`: Skalowane wartości wilgotności.

## 5. Algorytmy i Optymalizacje
- **Logika Sterowania:** Koniunkcja (Wilgotność < Setpoint) AND (Czas w oknie TOD) AND (Dzień aktywny w masce).
- **Optymalizacja CMP:** Zastąpienie kaskadowych połączeń cewek pomocniczych bezpośrednimi blokami porównania `CMP`, co skróciło kod i przyspieszyło cykl sterownika.
- **Histereza:** Realizowana programowo w LAD.

## 6. Serwer Web i API
- **Technologia:** Siemens AWP (Automation Web Programming).
- **Endpoint:** `archiveData.htm` (zwraca JSON z danymi z DB "Archive").
- **Frontend:** HTML5, jQuery 2.2.0, Chart.js (wykresy 10s interwał).
- **Bezpieczeństwo:** Domyślny użytkownik `admin`.

## 7. Statystyki Projektu
- **Zajętość pamięci:** ~12% Work Memory.
- **Czas cyklu:** 2-4 ms (standard).
- **Ostatnia kompilacja:** 2026-05-13.
