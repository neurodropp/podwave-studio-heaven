# PodWave × Orme Radio · Brief per Claude Design

**Promemoria per Polo alla fase 01.** Passa a Claude Design la sezione «Testo da consegnare» con quattro allegati. Includi il [logo PodWave originale](legacy/podwave.svg), il [riferimento Orme Radio](https://www.ormeradio.it/wp-content/uploads/2020/06/Copia-di-logo_orme-radio_B.png), la [dashboard](legacy/podwave-dashboard.png) e la [home](legacy/podwave-home.png). Le schermate contengono dati dimostrativi. La parte «Analytics Disabled» è un limite della vecchia versione. Annotare nella [decisione sull’identità](https://github.com/neurodropp/podwave-studio-heaven/issues/2) la direzione scelta e dove trovare i file restituiti.

## Testo da consegnare

Crea un design system per PodWave, lo strumento con cui la redazione di Orme Radio pubblica e segue le sue trasmissioni. Stiamo riprogettando il prodotto da zero per questa sola emittente. Lo studio è riservato alla redazione. Il catalogo serve a trovare e ascoltare le puntate. Usa l’italiano in tutte le schermate.

### La pagina iniziale è il catalogo

All’indirizzo principale mostra direttamente tutti i podcast pubblicati di Orme Radio. Nessuna landing page promozionale. Devono essere subito visibili le trasmissioni, con copertina, titolo e accesso alle puntate, e il pulsante «Accesso admin» che apre l’autenticazione riservata. Mantienilo raggiungibile anche sul telefono. Mostra ricerca e navigazione di un catalogo ampio, il caso senza risultati e quello senza pubblicazioni. Chi ascolta può farlo senza autenticarsi. Le statistiche editoriali sono private. Mostra le differenze tra amministratore che configura e importa, redazione che prepara e pubblica e utente che può soltanto consultare le statistiche.

### Due marchi su tutte le superfici

**Scelta confermata.** Mostra insieme PodWave e Orme Radio nello studio, nel catalogo e nel player, anche quando è incorporato in WordPress. Entrambi devono essere riconoscibili su telefono e desktop. Mantieni distinte le due identità.

**Gerarchia da provare.** Nello studio dai precedenza a PodWave e mostra Orme Radio come editore. Nel catalogo prova «I podcast di Orme Radio» con la firma di PodWave accanto. Nel player dai priorità al titolo della puntata e al comando «Ascolta». Riserva alle due firme uno spazio visibile anche a riposo. Prova il player largo 320 px con un titolo su più righe. Se lo spazio si riduce, disponi i marchi su una riga dedicata e mantieni comodi i comandi audio.

### Come leggere i quattro allegati

- **podwave.svg** è il marchio di partenza. Conserva il carattere del lettering inclinato in bianco e nero. Mostra come funziona anche a dimensioni ridotte.
- **orme-radio-riferimento.png** proviene dal [sito di Orme Radio](https://www.ormeradio.it/wp-content/uploads/2020/06/Copia-di-logo_orme-radio_B.png). Usalo come riferimento visivo. Verifica il contrasto delle lettere bianche e indica per quali fondi occorre una variante ufficiale. Conserva le proporzioni e i colori del marchio. Segnala quali sorgenti servono per la versione definitiva.
- **podwave-dashboard.png** mostra il fondo chiaro, la navigazione compatta, le copertine quadrate e le azioni rapide. Valuta Inter, il rosa per «Aggiungi episodio» e il blu per «Crea podcast». Orme Radio è già configurata. Elimina la gestione di altri publisher, il saluto dimostrativo e il riquadro «Analytics Disabled». Metti in evidenza ciò che la redazione deve controllare.
- **podwave-home.png** dà un riferimento per tipografia e spaziature. Ripensa la home come catalogo di ascolto. Evita inviti alla registrazione, piani commerciali e promesse promozionali.

Allinea copertine, titoli e azioni su una griglia comune. Nello studio mostra la puntata che richiede attenzione e l’azione utile per risolvere il problema. Nel catalogo rendi subito raggiungibile l’ascolto. Mantieni coerenti etichette e comandi tra catalogo ed embed.

### Percorsi da mostrare

Progetta questi percorsi, su desktop e telefono.

1. Un ascoltatore trova una trasmissione, ascolta una puntata, scorre le note e si iscrive. Sulla pagina WordPress del programma mostra l’elenco con player e la convivenza con la diretta. Il titolo può aprire un dettaglio con descrizione e player, come in Orme Academy. Evita la creazione di un articolo per ogni puntata.
2. Un amministratore crea una serie, associa una cartella, vede l’anteprima di ciò che verrà importato e attiva la scansione.
   Mostra anche Eléctrico 28, che rimane su Spotify. In questo caso si vede l’ultimo aggiornamento dal feed e si può riprovare la sincronizzazione. Escludi i comandi di pubblicazione locale, cancellazione e cambio origine. Se il feed è indisponibile, mantieni il catalogo visibile con l’ora dell’ultimo aggiornamento riuscito.
3. Una puntata arriva dalla regia. Mostra il percorso automatico riuscito, il caso di un MP3 privo di titolo e un conflitto fra una nuova versione del file e una replica intenzionale.
4. Un operatore aggiunge una puntata manualmente, controlla il feed e distingue lo stato WordPress da quello di Apple e Spotify.
5. Il responsabile entra con «Accesso admin». Dalla panoramica di Orme Radio apre una trasmissione, sceglie una puntata e confronta due episodi a sette giorni dall’uscita. Al ritorno ritrova periodo e canali selezionati.

### Tre viste riservate delle statistiche

Mostra tutte e tre le viste su desktop e telefono. Usa dati dimostrativi coerenti tra loro, con almeno due trasmissioni e più episodi ciascuna.

- **Dashboard admin · Orme Radio.** Tendenza complessiva, ore ascoltate sui player PodWave, download filtrati, confronti con il periodo precedente e contributo di ciascun podcast. Affianca Spotify e Apple con periodo e copertura. Distingui le serie su server esterno, per le quali i download locali possono essere indisponibili.
- **Podcast.** Andamento della serie, classifica delle puntate, confronto a pari giorni dalla pubblicazione, pubblico nuovo e di ritorno, follower, impressioni e conversione dove disponibili. Distingui riproduzioni Spotify e valori combinati di riproduzioni e download.
- **Episodio.** Avvii, tempo attivo, durata media, completamento e curva di ascolto. Permetti di passare dal punto di calo al minuto corrispondente della puntata.

Affianca un esempio con download dal server e riproduzioni Spotify potenzialmente sovrapposti. Evita un totale che li sommi. Distingui zero, dato non disponibile, sotto soglia e in ritardo. Mostra la definizione della metrica, la fonte, l’ultimo aggiornamento e come si corregge un’importazione. I dettagli delle metriche sono proposte da validare.

### Cosa consegnare per lo sviluppo

1. **Identità.** Logotipo vettoriale e varianti, icona, favicon, regole di utilizzo e testi di esempio per studio, catalogo e player.
2. **Design system.** Definisci colori per funzione con valori e contrasti, scala tipografica, spaziature e regole responsive. Consegna i valori con nomi riutilizzabili e indica dove si applicano.
3. **Componenti.** Mostra i componenti condivisi nei cinque percorsi, con varianti, stati vuoti, caricamento, errori, focus da tastiera e controlli audio. Documenta selezione, pressione, passaggio del puntatore e comandi disabilitati. Distingui con parole e segnali visivi l’esito dell’importazione, lo stato della puntata e la conferma di ciascun canale.
4. **Schermate annotate.** Mostra come si recupera da un caricamento interrotto o da un audio indisponibile. Precisane il messaggio e l’azione per riprovare. Includi titoli lunghi, grandi cataloghi, copertina mancante e dati incompleti. Per la revisione affianca desktop e telefono in tre casi verificabili. Un caricamento riesce, un doppione rimanda all’episodio esistente e un ascoltatore avvia una puntata senza sovrapporla alla diretta.
5. **File.** Includi sorgenti modificabili ed esportazioni, con formati e vincoli d’uso di font e asset. Elenca le decisioni ancora da approvare.

## Criterio di rientro

Nella fase 02 confrontare i flussi con Polo, raccogliere file sorgenti ed esportazioni, registrare le scelte approvate e verificare la disponibilità degli asset per lo sviluppo. Inserire in repo solo materiali autorizzati alla pubblicazione.
