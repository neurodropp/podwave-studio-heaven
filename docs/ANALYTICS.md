# Statistiche di Orme Radio

**Perimetro confermato.** Ogni puntata e ogni trasmissione hanno il proprio dettaglio. La dashboard admin riunisce tutti i podcast. L’accesso è riservato. [Piano e prove](BUILD-PHASES.md) · [Decisione sulle fonti](https://github.com/neurodropp/podwave-studio-heaven/issues/7)

**Prima iterazione.** Player PodWave e WordPress, server audio e CDN, Spotify for Creators e Apple Podcasts Connect. Nella seconda iterazione valutare YouTube, Amazon Music e le altre directory, separatamente per serie.

**Due casi reali.** Spotify mostra «Riproduzioni» per Germi e «Riproduzioni e download» per Eléctrico 28. Conservare il valore combinato come tale se manca il dettaglio. Vietato sommarlo a download o riproduzioni potenzialmente inclusi. Per Eléctrico 28 Spotify resta l’origine. Il player incorporato, se autorizzato e osservabile, misura la propria sessione. I log del server PodWave non coprono l’audio erogato da altri. Indicare il dato non disponibile.

## Verifica di riuso

Nel [confronto delle alternative](ANALYTICS-OSS.md) ogni componente copre una funzione specifica. Per il player usare [gli intervalli riprodotti del browser](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played) come controllo della copertura. Misurare separatamente il tempo attivo. Eventi e report passano attraverso adattatori indipendenti, con identificatori stabili, coda limitata e riesecuzione senza duplicati. Un malfunzionamento della raccolta non interrompe la riproduzione.

**Prima prova OPAWG.** Eseguire `python3 tools/check_opawg.py` dalla radice. Lo [script](../tools/check_opawg.py) legge solo quattro JSON pubblici dalla [revisione fissata](https://github.com/opawg/user-agents-v2/tree/988ea1cbe0c9bb4e7cfae470d2054e96b8bce802) e verifica i relativi SHA-256 prima di usare le regole. Con i quattro file già presenti usare `--offline CARTELLA`. Nessun log o dato dell’emittente viene trasmesso.

Risultato iniziale con Python 3, 992 regole compilate e 1.525 esempi del progetto superati. Superati anche cinque casi sintetici, inclusa la distinzione tra cache di Spotify e app. Il risultato misura la compatibilità con gli esempi. Per valutare la precisione effettiva occorre un campione indipendente, con conteggi attesi, falsi positivi, falsi negativi e sconosciuti separati. Un client sconosciuto resta tale. Identificare un’app non dimostra l’ascolto.

## Struttura proposta per il pilota

Usare inizialmente l’archivio dati e il processo pianificato del progetto se superano la prova di carico. Tenere separati i dati editoriali e le statistiche con permessi distinti. Introdurre ulteriori servizi solo se le prove mostrano un limite misurabile.

| Ingresso | Chiave per gestire le ripetizioni | Limite da rispettare |
| --- | --- | --- |
| Eventi del player | ID evento univoco. Raggruppare per sessione, puntata e revisione. | Un ID di sessione non identifica una persona. Limitare la durata della coda ed esplicitare eventuali perdite. |
| Log sui byte serviti | ID della richiesta lato client, origine del log e versione del file. | Separare richieste reali e riempimenti della cache. Deduplicare i download in un passaggio distinto. |
| Report Spotify e Apple | Fonte, account, ID esterno, metrica e versione, intervallo, fuso e segmenti. | Non ripartire un dato di serie sulle singole puntate. A parità di chiave una correzione sostituisce il valore precedente. |

Acquisire e convalidare ciascun lotto in isolamento. Registrare data di copertura, scarti e versione del calcolo. Aggiornare insieme gli aggregati interessati e lo stato del lotto, mantenendo visibile l’ultima versione completa in caso di errore. Un nuovo tentativo riparte dall’ultimo lotto confermato. I grafici e i CSV usano la stessa interrogazione autorizzata. Se la fonte manca, il resto della dashboard continua a funzionare.

**Prova di recupero.** Interrompere un’importazione dopo la lettura e prima della conferma. Ripeterla due volte e confrontare i tre livelli con un’esecuzione pulita. Correggere una sola giornata, poi simulare il guasto del processo di analisi durante la pubblicazione. Verificare che gli altri giorni restino invariati, il ritardo sia visibile e l’episodio raggiunga ugualmente il feed.

## Cosa deve poter decidere la redazione

Le metriche e le soglie seguenti sono proposte da collaudare. Ogni grafico ha una tabella equivalente, con unità e denominatore leggibili anche da telefono e tastiera.

| Vista | Prima domanda | Come mostrarlo | Approfondimento |
| --- | --- | --- | --- |
| Orme Radio | Quali programmi stanno crescendo e quanto ascolto generano? | Totali del periodo per fonte, variazione sul periodo precedente e serie temporale. Tabella ordinabile con una riga per podcast e contributo alle ore PodWave. Includere anche serie senza dati. | Selettore per fonte, provenienza e serie. Distingui episodi usciti nel periodo dagli ascolti dell’intero archivio. Indica quante serie copre ciascuna fonte. |
| Podcast | Una nuova puntata supera le uscite precedenti a parità di giorni online? | Curve cumulative a 24 ore, 7 e 28 giorni dalla pubblicazione, dove la risoluzione dei dati lo consente. Evidenzia la mediana delle ultime 10 puntate confrontabili e la numerosità. | Tabella per episodio, durata, data, ascolti per canale, tempo, completamento e download. Pubblico nuovo e di ritorno, follower e scoperta in pannelli per fonte. |
| Episodio | Dove si perde l’attenzione? | Andamento dal lancio e curva per minuto con passaggio al punto audio. Riporta avvii, sessioni da 30 s, ore attive, durata media, copertura e completamento. | Confronta catalogo ed embed, evidenzia salti e riascolti. Separa le revisioni di durata diversa. Affianca le metriche esterne effettivamente disponibili. |

**Filtri.** Proposta iniziale di 28 giorni conclusi, con 7, 90, intervallo libero e storico. Confronto col periodo precedente di pari durata. Conservare il fuso originale e indicare Europe/Rome per i dati locali. Mai spezzare un aggregato giornaliero esterno in ore presunte. Una puntata di tre giorni resta fuori dalla classifica a sette giorni. Con base precedente zero mostrare il delta assoluto. Mantenere i filtri nella navigazione e nell’export CSV, segnalando quelli incompatibili.

## Definizioni da provare sui player PodWave

| Indicatore | Regola proposta |
| --- | --- |
| Avvio e ascolto a 30 s | Un avvio per sessione e puntata quando l’audio avanza realmente. Un ascolto qualificato al raggiungimento di 30 secondi attivi cumulati nella sessione. Separare le puntate più brevi. Una ripresa dopo pausa non genera un altro avvio. |
| Tempo attivo | Somma del tempo reale di riproduzione, esclusi pausa, caricamento e salto. A velocità doppia 60 s reali equivalgono a 120 s di contenuto. I riascolti aumentano il tempo attivo. |
| Durata media | Secondi attivi divisi per sessioni avviate valide. Per aggregare ricalcolare il rapporto dai totali, evitando la media delle medie. |
| Copertura e completamento | Unione degli intervalli di contenuto effettivamente riprodotti divisa per la durata della revisione. Proposta di completamento al 95% di copertura. Tasso sulle sessioni avviate con durata valida. Saltare alla fine non basta. |
| Curva di ascolto | Per ogni intervallo mostrare quante sessioni avviate lo hanno ascoltato almeno una volta sul totale degli avvii validi. Un calo può essere un salto. Distinguere l’ultimo punto ascoltato delle sessioni concluse da una pausa o dalla perdita di connessione. |
| Consegne e download filtrati | Contare separatamente richieste, byte e download secondo un metodo versionato. Ricostruire gli intervalli di byte e filtrare HEAD, sonde, bot, duplicati e cache. Dichiarare i buchi nei log. Confrontare con le [linee guida IAB](https://iabtechlab.com/standards/podcast-measurement-guidelines/) senza dichiarare certificazioni. |

Prima della raccolta definire scadenza della sessione, segnalazione periodica, limite alle lacune, preferenze, conservazione, aggregazione minima e permessi di lettura ed export. Evitare identificatori persistenti tra servizi. L’ascolto pubblico rimane disponibile con misurazione facoltativa disattivata. Geografia, app e dispositivo solo in forma aggregata quando la fonte lo permette. Escludere anteprime dello studio, test e diretta radio.

## Fonti e modalità di acquisizione

| Fonte | Prova disponibile | Strategia |
| --- | --- | --- |
| Player PodWave e WordPress | Da implementare. L’embed deve emettere un solo flusso di eventi anche se il sito ospita la diretta. | Eventi con ID univoco, sessione, episodio, revisione, superficie, istante, posizione e velocità. Riordinare e deduplicare dopo perdita di rete. |
| Server audio e CDN | Servono log di origine e cache per una serie reale. | Automatizzare solo se i campi coprono le richieste. Una consegna tramite RSS non dimostra l’ascolto e non rivela il completamento. |
| Spotify for Creators | Osservate in sola lettura le sezioni Panoramica, Pubblico, Scoperte ed Engagement, le tendenze a sette giorni, il dettaglio episodio e i comandi Esporta. [Definizioni](https://support.spotify.com/us/creators/article/analytics-glossary/) e [download CSV](https://support.spotify.com/us/creators/article/downloading-your-shows-analytics-data/). | Iniziare dai CSV per grafico, con anteprima e mappatura. Verificare unità, colonne ed effettiva disponibilità per lo show ospitato altrove. [Riproduzioni da 30 s](https://support.spotify.com/us/creators/article/overview-analytics/), pubblico, ore, follower, completamento, ritorno settimanale e [impressioni e conversione](https://support.spotify.com/us/creators/article/discovery-analytics/) restano misure Spotify. |
| Apple Podcasts Connect | [Analytics](https://podcasters.apple.com/support/5392-listener-analytics) comprende ascoltatori, follower, riproduzioni, tempo e consumo medio. Coinvolgimento a 20 minuti o 40% della puntata. [Soglia di cinque utenti e ritardo fino a 72 ore](https://podcasters.apple.com/support/841-data-requirements). | Verificare i permessi sulla serie. I [report per abbonamenti](https://podcasters.apple.com/support/5548-subscription-listening-reports) richiedono verifica di idoneità. Se manca un file utilizzabile, inserire gli aggregati assistiti con periodo, fonte e controllo sul pannello. |
| YouTube | [API di analisi](https://developers.google.com/youtube/analytics/reference/reports/query) per il canale autorizzato. | Associare ID video e puntata. Verificare [visualizzazioni, minuti e durata media](https://developers.google.com/youtube/analytics/metrics) e disponibilità della curva. Separare i video dagli ascolti audio. |
| Amazon Music e altri aggregatori | [Amazon Music for Podcasters](https://podcasters.amazon.com/frequently-asked-questions) distingue avvii, riproduzioni da 60 secondi cumulati nella giornata, ascoltatori e follower. | Verificare per ogni servizio rivendicazione, accessi e formato. Scegliere API autorizzata, export, dato assistito o sola evidenza delle consegne. Indicare quali fonti restano senza copertura. |

## Riconciliazione e collaudo

Usare ID stabile di trasmissione e puntata, GUID, ID esterno e storico delle associazioni. Se il titolo è l’unico indizio chiedere conferma. Conservare fonte, definizione e versione, perimetro, dimensioni, periodo, fuso, valore, unità, copertura, ultimo aggiornamento e lotto. Ricaricando lo stesso intervallo sostituire i valori corretti e conservare la traccia della modifica. Mettere in revisione intervalli sovrapposti non scomponibili. Non sommare livelli già aggregati, follower cumulati, unici per giorno o unici di piattaforme diverse.

**Campione sintetico di accettazione.** Una serie ha 8 completamenti su 10 avvii e 2 ore attive, un’altra 9 su 90 e 3 ore. La dashboard mostra 5 ore e 17 completamenti su 100, pari al 17%. Con 500 download e 300 riproduzioni Spotify mostrare due valori separati. Un report Apple sotto soglia non vale zero. Rieseguire un import, correggere un dato, rimuovere un permesso e controllare tabella, grafico ed export. Distinguere dato assente, sotto soglia, parziale, in ritardo, errore e zero reale.

**Verifica ancora necessaria.** Validare un CSV reale per grafico Spotify, un intervallo Apple sul medesimo episodio e un esempio di log con cache. Nessun dato privato degli account o dei singoli ascoltatori entra nel repository pubblico.
