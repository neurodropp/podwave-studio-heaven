# Da Podcast Generator a PodWave

**Mandato.** Trasferire tutte le trasmissioni e tutto lo storico di Orme Radio. PodWave raccoglie il catalogo completo. Ogni serie ha una sola origine di pubblicazione. Per Eléctrico 28 rimane Spotify. Le procedure di cambio feed e di hosting si applicano solo alle serie effettivamente trasferite. Simulare prima su una serie esistente e provare il ritorno alla configurazione precedente. Ogni intervento in produzione richiede la finestra concordata. [Fasi e dipendenze](BUILD-PHASES.md)

## Cosa censire prima del trasferimento

- Costruire l’elenco delle istanze partendo da server e backup, cartelle della regia, feed, pagine WordPress e directory esterne. Includere trasmissioni concluse, sospese, feed non più indicizzati e file fuori dal feed. Tenere separati programma WordPress, contenuto podcast, sorgente di importazione e istanza del generatore.
- Per ogni serie registrare identificativo interno, vecchi indirizzi del feed e relativi alias, pagina pubblica, ID WordPress, directory collegate e ID esterni. Per ogni episodio conservare GUID originale letterale, URL di pagina e audio, metadati, date, stagioni, numeri, note, immagini, categorie, durata, dimensioni e impronte. Catalogare anche bozze, ritiri e file orfani senza renderli pubblici.
- Verificare quali statistiche storiche si possono esportare. Conservare periodo e provenienza. Marcare come sconosciuti i periodi senza misure. Non ricostruire minuti ascoltati dai download.
- Copiare configurazioni, media e metadati in un archivio privato di recupero. Conservare separatamente i segreti. Provare il ripristino in isolamento.

**Esempio riproducibile.** Il [feed pubblico di Mitonauti](https://www.ormeradio.it/podcast/mitonauti/feed.xml) al controllo iniziale contiene 23 voci, 23 GUID distinti in forma di URL con parametro `name`, 23 indirizzi audio distinti e 4 voci senza stagione e numero. Il link RSS pubblico passa da [un alias](https://www.ormeradio.it/podcast/mitonauti/external.php?name=RSS). Verificare entrambi gli indirizzi. I dati del feed sono un campione da confrontare con i file sul server, non una prova di completezza.

## Eléctrico 28 · Spotify resta l’origine

Il collegamento [RSS del sito](https://www.ormeradio.it/podcast/electrico28/external.php?name=RSS) conduce al [feed Spotify/Anchor](https://anchor.fm/s/10ac3e820/podcast/rss). Alla prima verifica, 28 voci nell’amministrazione di Podcast Generator e 48 GUID distinti nel feed esterno. La differenza tra conteggi non misura le puntate mancanti. Una puntata con titolo «S2 E15» dichiara stagione 15. Conservare entrambi i valori e segnalare l’incongruenza. Il feed include anche riferimenti a trascrizioni.

1. Acquisire separatamente i due inventari. Identificare corrispondenze certe, candidati, voci solo locali e voci solo Spotify. Usare gli ID e le impronte disponibili. Un titolo o un numero da solo non autorizza la fusione.
2. Associare il catalogo pubblico al feed Spotify. Importare nell’archivio privato le voci locali non riconciliate, incluse le risorse che dipendono ancora dal generatore. Verificare che ogni riferimento rimanga disponibile dopo lo spegnimento.
3. Aggiornare le puntate dal feed esterno senza produrre un feed parallelo, scrivere su Spotify o inviare nuovamente la serie alle directory. Conservare il percorso RSS storico verso Spotify anche dopo lo spegnimento. Non applicare il trasferimento di hosting a questa serie.
4. Per verificare la pubblicazione nativa usare una serie di prova distinta e una serie reale concordata prima del rilascio. Il campione Mitonauti permette di provare il recupero dei GUID storici.

## Prove per ciascuna serie

| Passaggio | Condizione per procedere |
| --- | --- |
| Simulazione riservata | Confrontare feed, archivio originario, media e WordPress. Spiegare ogni scarto. Risolvere GUID duplicati, rinomine, file mancanti e repliche. Ripetendo il lavoro non compaiono nuove puntate. |
| Importazione in staging | Confrontare insiemi di GUID e date, impronte, note, copertine e stati. Verificare risposte HTTP, richieste parziali e riproduzione. Nessuna pubblicazione o notifica verso l’esterno. |
| Prova di passaggio | Conservare gli URL esistenti dove possibile. Se il feed cambia, predisporre redirect permanente, riferimento al nuovo feed e verifica sulle directory secondo le [istruzioni Apple](https://podcasters.apple.com/support/837-change-the-rss-feed-url). Verificare anche i vecchi link di puntate, MP3 e immagini. Il GUID rimane invariato anche se è un URL. |
| Attivazione concordata | Fermare le scritture della singola istanza e gli importatori concorrenti. Catturare il delta, confrontare nuovamente e attivare un solo produttore di feed. Verificare WordPress, directory e ascolto da un abbonamento già esistente. Conservare il registro delle nuove uscite. |
| Recupero | In caso di perdita di dati, GUID cambiati, duplicati o audio indisponibile, sospendere il lotto, riconciliare il delta e ripristinare servizio e instradamento senza riemettere puntate. Provare anche il caso di redirect già memorizzati dai client. |
| Dismissione | Per ogni istanza documentare esito, copertura e periodo di osservazione concordato. A inventario riconciliato disattivare processi, amministrazione e accessi superflui. Mantenere backup verificati e compatibilità degli URL su un servizio indipendente da Podcast Generator. Nessuna cancellazione automatica degli originali. |

Il passaggio termina quando ogni serie ha una destinazione verificata, tutti gli scarti hanno un esito approvato e la pubblicazione, l’ascolto e i link storici funzionano a generatore spento.
