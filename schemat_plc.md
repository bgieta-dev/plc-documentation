graph TD
    Start((Początek Cyklu OB1)) --> ReadInputs[Odczyt Wejść i Zegara RTC]
    ReadInputs --> Safety{Obwód Bezpieczeństwa: Zatrzymanie Awaryjne E-STOP & Reset}
    
    Safety -- E-STOP wciśnięty lub brak Resetu --> StopValves[Natychmiastowe odcięcie wyjść - Wszystkie zawory OFF]
    StopValves --> EndCycle
    
    Safety -- System Odblokowany --> ModeSwitch{Wybór Trybu Pracy - Przełącznik Auto/Manual}
    
    %% --- TRYB RĘCZNY ---
    ModeSwitch -- TRYB RĘCZNY --> ManualMode[Bezpośrednie Sterowanie Zaworami z Panelu HMI]
    ManualMode --> SetValveManual[Wysterowanie Cewki %Q według przycisku HMI]
    SetValveManual --> RunArchivieser

    %% --- TRYB AUTOMATYCZNY ---
    ModeSwitch -- TRYB AUTOMATYCZNY --> ReadHMI[Odczyt Nastaw Programu z HMI]
    
    subgraph Tryb Automatyczny: Walidacja i Zapis Receptury
        ReadHMI --> DaysFromHMIToByte[FC: DaysFromHMIToByte - Konwersja zaznaczonych dni tygodnia]
        DaysFromHMIToByte --> RecipeChecker[FC: RecipeChecker - Podstawowa walidacja wprowadzonych danych]
        RecipeChecker --> CheckOverlapTime[FC: CheckOverlapTime - Sprawdzenie kolizji czasowych]
        CheckOverlapTime --> CoveringProgramChecker[FC: CoveringProgramChecker - Walidacja pokrycia i limitu 1 włączonej strefy]
        
        CoveringProgramChecker --> IsValid{Czy wprowadzono poprawny i bezkolizyjny program?}
        IsValid -- NIE --> ErrorFlag[Ustaw flagę błędu errorOverlapPrograms / Zablokuj zapis]
        IsValid -- TAK --> SaveProgram[FC: SaveProgram - Zapis receptury do bazy danych DB]
        SaveProgram --> SetSuccess[Ustaw flagę sukcesu isSavedProperly]
    end

    subgraph Tryb Automatyczny: Wykonanie Watering
        SetSuccess --> AutoWatering[FC: Watering - Blok weryfikujący warunki dla 6 stref]
        ErrorFlag --> AutoWatering
        
        AutoWatering --> LogicCheck{Sprawdzenie Warunków: 1. Wilgotność mniejsza niż Setpoint, 2. Czas w okienku, 3. Zgodność dnia tygodnia}
        
        LogicCheck -- Warunki Spełnione --> SetValveAuto[Wysterowanie Cewki Zaworu %Q]
        LogicCheck -- Warunki Niespełnione --> ResetValveAuto[Wyłączenie Zaworu %Q]
    end

    SetValveAuto --> RunArchivieser
    ResetValveAuto --> RunArchivieser

    subgraph Archiwizacja Procesu
        RunArchivieser[FB: Archivieser - Zbieranie danych dla każdej strefy] --> DB_Archive[(DB: Archive - Bufor kołowy 8 pomiarów)]
    end

    DB_Archive --> EndCycle((Koniec Cyklu OB1))
