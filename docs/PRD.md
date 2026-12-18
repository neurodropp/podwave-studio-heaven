# PodWave per Orme Radio

**Specifica di prodotto · bozza operativa 0.3 · 18 dicembre 2026**

Il primo rilascio serve una redazione, un publisher e molti podcast su [podcast.ormeradio.it](https://podcast.ormeradio.it). Un operatore deposita un MP3 nella cartella della trasmissione gestita direttamente o lo aggiunge dallo studio. PodWave riconosce la puntata, la pubblica una volta sola, aggiorna il feed e la fa comparire nella pagina WordPress collegata. La redazione confronta il rendimento della puntata tra i canali di ascolto.

[40 fasi e 9 milestone](BUILD-PHASES.md) · [Mappa delle decisioni](https://github.com/neurodropp/podwave-studio-heaven/issues/1) · [Handout](HANDOUT.md) · [Glossario](../GLOSSARY.md)

**Vincolo per `podwave-ormeradio`.** Il ramo serve esclusivamente Orme Radio. L’applicazione si riprogetta da zero. Di Legacy si conserva soltanto l’impostazione grafica da passare a Claude Design. Il design system validato in fase 02 guiderà studio, catalogo, player e integrazione WordPress. Prima costruire e verificare la piattaforma con dati sintetici e un pilota nativo. Migrare gli archivi reali solo in M8, dopo la fase 30. Eléctrico 28 rimane su Spotify e nel catalogo. Escluderlo da cancellazioni, cambi di origine, lotti e dismissioni, incluse le risorse condivise necessarie alla serie. La [procedura di migrazione](MIGRATION.md) separa il recupero dei contenuti dalla riscrittura del software.

## 1. Identità e prima esperienza

Il prodotto si chiama **PodWave**. Orme Radio è l’editore. [Entrambi i marchi](https://github.com/neurodropp/podwave-studio-heaven/issues/2) compaiono nello studio, nel catalogo e nel player, anche incorporato in WordPress e su telefono. La gerarchia visiva si verifica con Polo in fase 02. Lo [studio Legacy](legacy/podwave-dashboard.png) e la [home Legacy](legacy/podwave-home.png) documentano il punto di partenza. Recuperare il marchio inclinato in bianco e nero, la tipografia Inter, le superfici chiare, la navigazione compatta, le copertine quadrate e la distinzione tra azioni rosa per gli episodi e blu per i podcast come riferimenti per la revisione.

**All’avvio ricordare a Polo di portare il materiale in Claude Design.** Il [brief pronto per la consegna](CLAUDE-DESIGN.md) richiede asset di brand, voce e testi, componenti, flussi pubblici e amministrativi, stati ed esempi responsive. Polo sceglie la direzione e indica quali file usare prima della realizzazione visiva. I colori e i testi finali restano da validare.

**Testo di lavoro per il brand** — «PodWave. Pubblica una puntata e seguila dalla regia all’ascolto.» Sul catalogo proporre «I podcast di Orme Radio». Nello studio preferire azioni esplicite come «Aggiungi episodio», «Controlla cartella» e «Rivedi i dati». Per un doppione mostrare «Questa puntata è già in archivio» con il collegamento all’episodio. Queste formule sono proposte da discutere in fase 01.

## 2. Perimetro e criteri di successo

| Persona | Risultato che deve poter ottenere |
| --- | --- |
| Redazione | Creare una serie, associare la cartella, pubblicare o programmare un MP3, controllare gli errori e correggere una puntata. |
| Responsabile | Configurare ingressi, accessi e distribuzione, controllare l’esito di ogni sincronizzazione e confrontare gli ascolti. L’amministratore configura e importa. La redazione prepara e pubblica. Il ruolo di sola lettura consulta le statistiche. |
| Ascoltatore | Trovare una trasmissione, ascoltare da telefono o computer e iscriversi tramite feed o piattaforma. |
| Gestore WordPress | Collegare una pagina al podcast una volta e ricevere lì nuovi episodi, correzioni e ritiri. |

**Prova decisiva.** Preparare due serie in staging. Inserire un MP3 nella prima cartella, ripetere la scansione, caricarlo anche dallo studio e simulare un riavvio. Devono esistere esattamente un episodio, un GUID, una voce RSS, una voce API e una sola voce nella pagina WordPress corretta. La seconda serie resta vuota. Riprodurre il file da web ed embed e verificare la provenienza delle metriche.

**Soglie proposte per il pilota.** Su ingressi validi e servizi raggiungibili, scansione ogni 5 minuti, pagina e feed pronti entro 10 minuti dal segnale di fine trasferimento, WordPress allineato entro 15 minuti dalla pubblicazione. Misurare i tre tempi separatamente. Concordare dimensione massima, picco simultaneo, prestazioni del player e obiettivi di ripristino dopo l’inventario. I tempi delle directory esterne sono osservati separatamente.

## 3. Modello editoriale e schermate

**Publisher → Podcast → Episodio.** Il publisher Orme Radio è preconfigurato. Nel pilota lo studio consente di gestire le serie e le puntate. Il nome del publisher, il dominio e le destinazioni appartengono alla configurazione dell’installazione. Un’identità stabile distingue ciascuna entità anche dopo rinomina, cambio di slug o spostamento dei file.

| Oggetto | Informazioni da gestire |
| --- | --- |
| Publisher | Nome pubblico, marchio, descrizione, sito e contatti pubblicabili distinti dai contatti interni. |
| Podcast | Titolo, slug, descrizione breve ed estesa, copertina, lingua, categorie, autore, copyright, esplicito, ordine episodico o seriale, contatto per verifica, URL feed e piattaforme, regole della cartella e pagina WordPress. |
| Episodio | Podcast, titolo, descrizione e note, data e fuso, eventuale stagione e numero, tipo, esplicito, crediti, copertina propria o ereditata, stato, GUID e collegamento al file corrente. |
| File e acquisizione | Provenienza, percorso riservato, dimensione in byte, durata in secondi, formato, impronte, tag originali, revisione, stato ed errori. |
| Distribuzione e metriche | ID esterni e URL per canale, aggiornamenti, fonte, periodo, unità e definizione della misura. |

**Studio riservato.** Accesso autenticato e permessi controllati sul server. La home mostra nuove puntate, elementi da rivedere, errori, ultimo controllo delle cartelle e azioni rapide. Scheda serie con impostazioni, episodi filtrabili, distribuzione, collegamento WordPress e statistiche. Scheda episodio con anteprima audio, origine dei valori, correzione, programmazione, pubblicazione, sostituzione e ritiro. Registrare autore e data delle operazioni sensibili. Nessuna registrazione aperta nel pilota.

**Catalogo pubblico.** La radice di podcast.ormeradio.it apre direttamente il catalogo di tutti i podcast pubblicati, senza landing promozionale. Copertina e titolo portano alle puntate. Il pulsante «Accesso admin» apre l’autenticazione dello studio anche su telefono. Ricerca, pagina serie con elenco paginato e iscrizione, pagina episodio con note, condivisione e player sono accessibili senza login. Escludere bozze, ritiri e statistiche riservate anche dalle risposte pubbliche. Comandi per avvio, pausa, posizione, durata, volume e velocità. Verificare tastiera, focus, etichette, contrasto, telefono, rete lenta e sorgente indisponibile. Evitare avvio automatico e sovrapposizioni con il flusso live di WordPress.

### Origine della serie

Il catalogo riunisce serie gestite da PodWave e serie sincronizzate da un feed esterno. Per **Eléctrico 28** l’origine resta Spotify. Importare e aggiornare le voci, conservare link e GUID, mostrare la provenienza e l’ultimo aggiornamento. Disabilitare caricamento, pubblicazione locale, invio alle directory, generazione di un secondo feed e cancellazione della serie. Un feed vuoto, parziale o in errore lascia disponibile l’ultima versione valida. Applicare le regole anche lato server, nelle operazioni massive e nel recupero.

## 4. Dal computer alla pubblicazione

Il percorso seguente riguarda le serie pubblicate da PodWave. Dopo l’anteprima iniziale, attivare l’automatismo per serie solo su MP3 completi, con tag validi e senza conflitti. Inviare le eccezioni in revisione.

1. Il programma di trasferimento esistente, inizialmente Cobian se compatibile, carica sulla destinazione FTP. Per ciascuna serie l’amministratore configura e prova un percorso univoco. Proposta iniziale, una cartella per serie come `/Podcast/Germi/`, con anno facoltativo e ricorsione esplicita. Rifiutare percorsi sovrapposti che assegnerebbero lo stesso file a due serie. Preferire SFTP o FTPS se disponibili. Se il volume è locale al server, permetterne la lettura diretta.
2. **Prima scansione controllata.** Censire lo storico e classificare nuovi, già presenti e ambigui prima di attivare l’automatismo. Prima di M8 usare solo archivi sintetici per queste prove. In M8 importare lo storico autorizzato e collegare le corrispondenze verificate. Marcare come già acquisiti i file riconciliati. Conservare il risultato del censimento. Un semplice confronto con la data odierna perde file trasferiti in ritardo.
3. Il server esegue un job anche senza visite al sito. L’operatore può avviarlo a mano. Registrare inizio, ultimo successo, prossima esecuzione, file trovati, importati, ignorati e sospesi. Un errore su una serie permette alle altre di procedere.
4. **Fine trasferimento.** Preferire un file temporaneo rinominato a fine upload o un segnale di completamento. Dove assente, controllare stabilità su più passaggi e integrità del flusso MP3. Una pausa di rete può simulare un file stabile. In caso di dubbio trattenere il file, riprovare e segnalare. Ignorare file temporanei ed estensioni estranee. Verificare il formato effettivo.
5. Il caricamento manuale e quello da cartella passano dagli stessi controlli. Leggere tag e dati tecnici, rilevare conflitti, mostrare anteprima e conservare la provenienza. Un file valido con i campi necessari segue la regola di pubblicazione della serie. Prevedere anche l’ingresso in bozza.
6. Preparare una copia pubblicabile indipendente dalla cartella d’arrivo, verificarne integrità e raggiungibilità, registrare l’episodio e aggiornare sito, API e RSS. Dopo la pubblicazione notificare WordPress. Se una destinazione fallisce, mostrare cosa manca e riprovare solo il passo necessario. La rimozione del file FTP lascia disponibile la versione pubblicata.

### Politica anti-duplicati proposta

La cartella stabilisce l’appartenenza al podcast. L’identità editoriale, l’impronta del contenuto audio e l’impronta del file completo risolvono problemi diversi. Registrare identificatore sorgente affidabile, quando disponibile, SHA-256 del file, impronta dei dati audio al netto dei tag, percorso e cronologia. Il nome, la data o il numero da soli sono indizi deboli.

| Caso | Esito atteso |
| --- | --- |
| Stesso file, rinomina, nuovo invio, doppio clic o FTP e manuale simultanei nella stessa serie | Vincolo persistente e acquisizione atomica. Una sola creazione, con rimando all’esistente per gli altri tentativi. |
| Audio identico e tag diversi | Proporre la revisione dei metadati preservando le modifiche redazionali e il GUID. |
| Stesso percorso o ID sorgente, audio diverso | Sospendere la pubblicazione automatica e offrire sostituzione o nuova puntata motivata. |
| Ricodifica, numero ripetuto o somiglianza ambigua | Segnalare candidato al confronto. Un hash diverso dopo ricodifica non prova che sia una nuova puntata. |
| Stesso contenuto in altra serie o replica voluta | Mostrare il conflitto e richiedere la scelta editoriale prevista. Una replica deliberata ha identità e URL enclosure propri. |
| File ritirato, ignorato o già censito ricompare | Conservare la decisione nel registro. Ripubblicazione soltanto per scelta editoriale. |
| Arresto dopo creazione ma prima del feed, o due job sovrapposti | Riprendere dal registro, serializzare gli aggiornamenti della serie e verificare che la versione più recente prevalga. |

**Stati.** Tenere separati esito dell’acquisizione (in trasferimento, in analisi, duplicato, in revisione, errore, acquisito), stato editoriale (bozza, programmato, pubblicato, ritirato) ed esito per canale (in attesa, aggiornato, errore, da verificare). Lo studio distingue sempre pubblicazione locale e conferma della piattaforma. Un processo di recupero intercetta sincronizzazioni perse senza ricreare l’episodio.

### Contratto ID3 da concordare prima dell’importatore

Le corrispondenze seguenti sono ipotesi da provare con file reali prodotti dalla regia e con il futuro plugin Audition. Preparare esempi ID3v2.3 e v2.4, conservando i valori originali per diagnosi. Definire versione del contratto e precedenza per ogni campo.

| Campo | Candidato MP3 | Fallback proposto |
| --- | --- | --- |
| Titolo | TIT2 | Nome del file normalizzato secondo uno schema concordato. Titolo ambiguo in revisione. |
| Trasmissione e autore | TALB, TPE1, TPE2 | Associazione cartella o scelta manuale e crediti della serie. Segnalare discrepanze. |
| Descrizione | COMM o campo concordato | Testo modello della serie se approvato, altrimenti revisione quando richiesto. |
| Stagione, numero, ID editoriale | TRCK e campi TXXX concordati | Schema del nome o dati manuali. Numerazione facoltativa dove compatibile. |
| Data | TDRC o campi compatibili con la versione | Distinguere registrazione e uscita. Usare regola della serie in Europe/Rome. Chiedere revisione se incerta. |
| Artwork ed esplicito | APIC e campo concordato | Ereditare i valori approvati della serie. |
| Durata, bitrate e peso | Misura dal file | Un file illeggibile resta in errore con indicazione del problema. |

Una correzione manuale prevale sulle successive scansioni. Sanificare testi e immagini incorporati. Conservare le date con fuso esplicito e gestire le ore ambigue al cambio legale. Il plugin per Audition adotterà lo stesso contratto.

## 5. RSS, piattaforme e continuità

Per le serie gestite direttamente produrre un feed RSS 2.0 pubblico HTTPS per serie con namespace necessari, XML UTF-8 valido, campi di canale e puntata, artwork, categorie ammesse, date con fuso e un enclosure per episodio con URL univoco, lunghezza effettiva in byte e tipo `audio/mpeg`. Il GUID resta stabile anche se cambiano titolo, numero o file. Verificare HEAD e richieste parziali, compreso lo spostamento nel player. Rendere visibili solo episodi pubblicati alla data corrente e disponibili. [Requisiti Apple](https://podcasters.apple.com/support/823-podcast-requirements)

Sostituire il feed solo dopo una validazione positiva. Mostrare l’ultima versione valida e l’eventuale errore nello studio. In caso di ritiro urgente, bloccare subito l’erogazione controllata del file e invalidare le copie in cache. Verificare separatamente feed, pagine e destinazioni che ospitano copie esterne.

**Distribuzione guidata.** Per Apple Podcasts, Spotify e gli altri aggregatori fornire URL copiabile, controlli tecnici, percorso per invio o rivendicazione, stato, URL pubblico, ultima verifica e azione successiva. Dopo l’associazione iniziale la piattaforma legge gli aggiornamenti RSS con i propri tempi. Mantenere separati i controlli automatizzabili e i passaggi che richiedono l’account del titolare. [Apple Podcasts Connect](https://podcasters.apple.com/support/897-submit-a-show) · [Spotify for Creators](https://support.spotify.com/se/creators/article/adding-a-new-show-to-your-spotify-for-creators-account/)

**Archivio.** In M8 provare una serie autorizzata, poi estendere il passaggio per lotti anche alle serie terminate. Dismettere solo le istanze sostituite e prive di dipendenze protette. Il sito ha già un [catalogo WordPress](https://www.ormeradio.it/podcasts/). Verificare quali episodi e feed sono in uso prima della migrazione. Conservare i GUID già distribuiti e prevedere redirect permanenti se cambiano gli indirizzi dei feed. Provare il ritorno alla configurazione precedente su una serie campione. Nel Legacy il generatore statico compone il GUID col numero e scrive una lunghezza audio pari a zero. Il secondo generatore omette la lunghezza. Coprire entrambi i casi in regressione. [Migrazione feed Apple](https://podcasters.apple.com/support/837-change-the-rss-feed-url)

## 6. Plugin WordPress e app mobile

Creare un plugin PodWave indipendente dal componente a pagamento del tema. Configurare la relazione tra ID del podcast e ID della pagina o del contenuto WordPress, inclusi tipi personalizzati. Il percorso `/trasmissioni/nome/` è illustrativo. Esistono anche [pagine sotto /shows/](https://www.ormeradio.it/shows/una-canzone-per-te/). Verificare il tipo effettivo in staging.

- La pagina del programma mostra un elenco con player. Collegare il tipo WordPress `shows` o la pagina esistente al podcast. Conservare gli URL dei contenuti storici `podcast`. Nessun nuovo articolo automatico. Il titolo può aprire il dettaglio della puntata con descrizione e player, come in Orme Academy. WordPress memorizza i dati di visualizzazione e lascia l’MP3 al servizio audio.
- Prima sincronizzazione dell’intero catalogo disponibile tramite API paginata o RSS completo. Usare l’ID stabile per inserire o aggiornare. Preferire un controllo periodico affidabile e una notifica HTTP firmata per accelerare. Verificare firma, validità temporale e identificatore evento. Rileggere lo stato corrente da PodWave. Riconciliare ritiri e modifiche anche a notifiche perse.
- Mostrare ultima sincronizzazione, errore e riprova. Conservare l’ultima lista valida durante guasti temporanei. Una risposta parziale o un episodio uscito dalla finestra RSS non autorizzano la cancellazione. Per orari prevedibili usare uno scheduler di sistema. [WordPress, cron](https://developer.wordpress.org/plugins/cron/)
- Esporre un contratto di lettura versionato per la futura app Orme Radio. Elenco serie, dettaglio, episodi paginati, modifiche e ritiri, ID, titolo, descrizione, immagini, durata, date e URL audio. Applicare gli stessi filtri di visibilità del catalogo. Escludere credenziali, bozze, log e percorsi privati. Verificare con un client indipendente. Eventuali comandi editoriali da mobile richiederanno una scelta successiva.

## 7. Analytics unificate

**Riuso prima dello sviluppo.** Verificare [i componenti open source](ANALYTICS-OSS.md) con lo stesso campione di riferimento. Preferire le soluzioni che riducono la manutenzione e superano le prove di precisione, compatibilità, accessibilità e riservatezza. Isolare la raccolta dalla pubblicazione. Un guasto alle statistiche lascia operativi studio, player, feed e WordPress.

**Requisito di rilascio.** La dashboard admin aggrega l’intero catalogo di Orme Radio. Ogni podcast ha una vista della serie e ogni episodio ha un dettaglio. Navigando tra i tre livelli si mantengono periodo e filtri compatibili. Le viste e gli export richiedono un’autorizzazione sul server. Il [piano di misurazione](ANALYTICS.md) distingue requisiti, proposte e fonti da verificare.

La domanda della redazione è «Come sta andando questa puntata rispetto alle altre, dove viene ascoltata e quando le persone smettono di seguirla?». Dare priorità alla verificabilità delle fonti fin dall’inizio. Esporre livelli publisher, serie ed episodio, intervallo, canale e confronto a pari giorni dall’uscita. Nel primo rilascio includere i player PodWave e WordPress, il server audio, Spotify e Apple. Altri aggregatori nella seconda iterazione. Proporre 7, 28 e 90 giorni, confronto con periodo precedente ed esportazione CSV della vista.

| Fonte | Misure desiderate | Prova di disponibilità |
| --- | --- | --- |
| Player PodWave, embed WordPress e futura app | Avvii effettivi, sessioni, tempo attivo, avanzamento, completamento, abbandono e provenienza | Eventi di play, pausa, seek, avanzamento e fine con ID univoci. Saltare alla fine non equivale ad aver ascoltato l’intera puntata. |
| Server e CDN | Consegne audio, download filtrati, byte, app e area geografica dove attendibili | Verificare campi e copertura dei log, incluse cache e richieste parziali. Escludere bot, HEAD e duplicati secondo metodo documentato. [Linee guida IAB](https://iabtechlab.com/standards/podcast-measurement-guidelines/) |
| Spotify for Creators | Riproduzioni, pubblico, tempo e altre misure disponibili per serie ospitate altrove | Provare l’import CSV con un export autorizzato. Registrare soglia e definizione della fonte. Valutare integrazioni automatiche ufficiali. [Analytics Spotify](https://support.spotify.com/us/creators/article/overview-analytics/) |
| Apple Podcasts Connect | Ascoltatori, ascoltatori coinvolti, riproduzioni, follower e consumo, dove disponibili | Verificare accessi e report per la serie reale. Prevedere inserimento assistito degli aggregati se manca un export idoneo. Distinguere dati sotto soglia e periodi senza attività. [Analytics Apple](https://podcasters.apple.com/support/5392-listener-analytics) |

Ogni valore espone fonte, definizione, unità, periodo, fuso, ultimo aggiornamento e copertura. Conservare per ogni importazione l’identità della serie o puntata esterna e la granularità. Una seconda importazione dello stesso periodo aggiorna le misure già acquisite. Mostrare in anteprima righe ambigue ed errori. Mantenere separati zero, dato assente, dato sotto soglia e dato in ritardo.

**Esempio di accettazione.** Con 500 download dell’host e 300 riproduzioni Spotify, mostrare entrambe le misure nelle rispettive sezioni. Le fonti possono sovrapporsi. Sommare solo grandezze compatibili senza doppio conteggio. Le persone uniche tra piattaforme e la sincronizzazione automatica completa dipendono da dati oggi da verificare. Il report di rilascio deve indicare quali integrazioni sono automatiche, assistite o indisponibili.

## 8. Esercizio e collaudo

- **Infrastruttura.** Installazione HTTPS sul sottodominio, database, storage e processi pianificati con ambienti separati. Provare [Cloudflare Pages e Functions su Workers Free, con MP3 serviti direttamente dal sito di Orme Radio](INFRASTRUCTURE.md). Scegliere lo stack in base al server reale e ai requisiti del pilota. Creare da zero configurazione, schema, migrazioni e manifesti delle dipendenze. Confrontare storage esistente e R2 con dominio audio dedicato misurando costi, cache e accesso ai log. Verificare che un picco di ascolti lasci lo studio utilizzabile. [Cache R2](https://developers.cloudflare.com/cache/interaction-cloudflare-products/r2/)
- **Accessi e dati.** Credenziali sul server, permessi minimi, protezione delle operazioni amministrative e autenticazione delle notifiche. Minimizzare i dati degli ascoltatori e definire durata di conservazione, informativa e preferenze prima della raccolta. Verificare i diritti di distribuzione on demand dei materiali in palinsesto.
- **Recupero.** Backup e ripristino provati di catalogo, media, mappature, identificativi, registro delle acquisizioni e configurazione. Monitorare scansioni ferme, errori RSS, URL audio irraggiungibili, ritardi WordPress e fonti statistiche ferme. Assegnare al responsabile una procedura di verifica e ripresa.
- **Consegna.** Allegare alla fase 30 una prova end-to-end reale autorizzata, riscontri delle piattaforme, verifica di ascolto mobile e desktop, risultato del ripristino, limiti residui e piano di ritorno. Le fasi 30A e 30B avviano la migrazione delle serie autorizzate e verificano la dismissione selettiva.

## 9. Dopo il pilota

**Strumenti di regia.** Definire con Polo il plugin Adobe Audition per velocizzare scrittura e validazione dei tag, verificando prima le capacità della versione installata. Su Windows pianificare la conversione da `Trasmissioni/<serie>/<anno>/` a `Podcast/<serie>/`, MP3 da 320 a 128 kbps, preservando originali, tag e artwork. Scrivere prima in un file temporaneo, verificare e poi rendere disponibile. Confrontare l’invio incrementale di Cobian con gli eventuali requisiti per un uploader PodWave.

**Evoluzioni da deliberare.** App Orme Radio, pacchetto installabile autonomamente, servizio gestito per publisher esterni, registrazione, catalogo comune e discovery. Valutare queste evoluzioni fuori dal ramo dedicato a Orme Radio. Prima dell’apertura a terzi valutare separazione dei dati, quote, abusi, diritti, moderazione, segnalazioni e privacy. La scelta della forma di distribuzione resta aperta.

Le decisioni ancora necessarie per il pilota sono collegate alle fasi nel [piano operativo](BUILD-PHASES.md). Le proposte tecniche diventano vincoli dopo la relativa decisione con Polo.
