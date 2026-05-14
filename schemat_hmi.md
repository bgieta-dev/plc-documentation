graph TD
    User((Operator))

    subgraph Panel_HMI [Panel Operatorski SIMATIC KTP700]
        User --> HMI_Main[Ekran Glowny: Podglad Stanu]
        HMI_Main --> HMI_Menu[Menu Glowne]
        HMI_Menu --> ModeSelect{Wybor Trybu Pracy}
        
        ModeSelect -- Manual --> HMI_Manual[Tryb Manualny]
        HMI_Manual --> HMI_Manual_Action[Wybor strefy i sterowanie START/STOP]
        
        ModeSelect -- Auto --> HMI_ProgramSelect[Wybor Programu dla Strefy 1-6]
        HMI_ProgramSelect --> HMI_ZoneEdit[Edycja Parametrow Strefy]
        
        HMI_ZoneEdit --> HMI_ValidationWait[Oczekiwanie na Walidacje]
        HMI_ValidationWait -.-> PLC_Logic((Logika PLC))
        PLC_Logic -.-> HMI_Feedback{Informacja Zwrotna}
        
        HMI_Feedback -- Blad --> HMI_Alarm[Komunikat Bledu]
        HMI_Feedback -- Sukces --> HMI_Success[Zapisano Poprawnie]
    end

    subgraph Komunikacja_PLC [Komunikacja PLC]
        HMI_Manual_Action --> PLC_Mem{Pamiec PLC}
        HMI_ZoneEdit --> PLC_Mem
        PLC_Mem --> HMI_Main
    end

    subgraph Aplikacja_Webowa [Serwer Web AWP]
        UserWeb((Uzytkownik Zdalny)) --> Web_Index[Dashboard Live]
        
        Web_Index --> JS_Logic[Skrypt myJS.js]
        
        JS_Logic --> API_Tags[JSON API Tags]
        
        API_Tags <--> PLC_Mem
    end
