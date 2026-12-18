# Da Podcast Generator a PodWave

**Ordine vincolante.** Prima costruire e verificare la piattaforma con dati sintetici e un pilota nativo. Migrare gli archivi reali solo in M8, dopo la fase 30. Eléctrico 28 rimane su Spotify e nel catalogo. Escluderlo da cancellazioni, cambi di origine, lotti e dismissioni, incluse le risorse condivise necessarie alla serie. La consultazione in sola lettura dei riferimenti esistenti serve a progettare i test. Lo storico non alimenta il collaudo preliminare. [Fasi e dipendenze](BUILD-PHASES.md)

## M8 · Censimento e preparazione del primo lotto

- Costruire l’elenco delle istanze partendo da server e backup, cartelle della regia, feed, pagine WordPress e directory esterne. Includere trasmissioni concluse, sospese, feed non più indicizzati e file fuori dal feed. Tenere separati programma WordPress, contenuto podcast, sorgente di importazione e istanza del generatore.
- Per ogni serie registrare identificativo interno, vecchi indirizzi del feed e relativi alias, pagina pubblica, ID WordPress, directory collegate e ID esterni. Per ogni episodio conservare GUID originale letterale, URL di pagina e audio, metadati, date, stagioni, numeri, note, immagini, categorie, durata, dimensioni e impronte. Catalogare anche bozze, ritiri e file orfani senza renderli pubblici.
- Verificare quali statistiche storiche si possono esportare. Conservare periodo e provenienza. Marcare come sconosciuti i periodi senza misure. Non ricostruire minuti ascoltati dai download.
- Copiare configurazioni, media e metadati in un archivio privato di recupero. Conservare separatamente i segreti. Provare il ripristino in isolamento.

**Esempio riproducibile.** Il [feed pubblico di Mitonauti](https://www.ormeradio.it/podcast/mitonauti/feed.xml) al controllo iniziale contiene 23 voci, 23 GUID distinti in forma di URL con parametro `name`, 23 indirizzi audio distinti e 4 voci senza stagione e numero. Il link RSS pubblico passa da [un alias](https://www.ormeradio.it/podcast/mitonauti/external.php?name=RSS). Verificare entrambi gli indirizzi. I dati del feed sono un campione da confrontare con i file sul server, non una prova di completezza.

## Eléctrico 28 · Spotify resta l’origine

Il collegamento [RSS del sito](https://www.ormeradio.it/podcast/electrico28/external.php?name=RSS) conduce al [feed Spotify/Anchor](https://anchor.fm/s/10ac3e820/podcast/rss). Alla prima verifica, 28 voci nell’amministrazione di Podcast Generator e 48 GUID distinti nel feed esterno. La differenza tra conteggi non misura le puntate mancanti. Una puntata con titolo «S2 E15» dichiara stagione 15. Conservare entrambi i valori e segnalare l’incongruenza. Il feed include anche riferimenti a trascrizioni.

1. Conservare l’istanza, i file, i GUID, gli URL pubblici, gli alias RSS e i collegamenti WordPress. Non modificare la distribuzione, gli account o i file su Spotify. Una serie esterna non si trasferisce implicitamente insieme a un’altra.
2. Aggiornare solo la rappresentazione interna del catalogo dal feed Spotify. Conservare la versione valida se la risposta è vuota, troncata o in errore. Mettere in revisione discrepanze e materiali locali senza corrispondenza. Non eliminare le voci assenti dal feed.
3. Identificare la serie tramite ID stabile e associazione all’origine. Impedire cancellazione e cambio origine sul server, anche se cambiano titolo o slug e anche nei processi pianificati. Se il lotto coinvolge dipendenze condivise necessarie, fermarlo prima della prima scrittura.
4. Provare la regola con dati fittizi, includendo un lotto misto e una richiesta diretta. Verificare che riferimenti, disponibilità e identità restino intatti. Una futura migrazione di Eléctrico 28 richiede una nuova decisione di Polo.

## M8 · Prove per ciascuna serie autorizzata

| Passaggio | Condizione per procedere |
| --- | --- |
| Simulazione riservata | Confrontare feed, archivio originario, media e WordPress. Spiegare ogni scarto. Risolvere GUID duplicati, rinomine, file mancanti e repliche. Ripetendo il lavoro non compaiono nuove puntate. |
| Importazione in staging | Confrontare insiemi di GUID e date, impronte, note, copertine e stati. Verificare risposte HTTP, richieste parziali e riproduzione. Nessuna pubblicazione o notifica verso l’esterno. |
| Prova di passaggio | Conservare gli URL esistenti dove possibile. Se il feed cambia, predisporre redirect permanente, riferimento al nuovo feed e verifica sulle directory secondo le [istruzioni Apple](https://podcasters.apple.com/support/837-change-the-rss-feed-url). Verificare anche i vecchi link di puntate, MP3 e immagini. Il GUID rimane invariato anche se è un URL. |
| Attivazione concordata | Fermare le scritture della singola istanza e gli importatori concorrenti. Catturare il delta, confrontare nuovamente e attivare un solo produttore di feed. Verificare WordPress, directory e ascolto da un abbonamento già esistente. Conservare il registro delle nuove uscite. |
| Recupero | In caso di perdita di dati, GUID cambiati, duplicati o audio indisponibile, sospendere il lotto, riconciliare il delta e ripristinare servizio e instradamento senza riemettere puntate. Provare anche il caso di redirect già memorizzati dai client. |
| Dismissione | Per ogni istanza autorizzata documentare esito, copertura e periodo di osservazione concordato. A inventario riconciliato disattivare processi, amministrazione e accessi superflui. Mantenere backup verificati e compatibilità degli URL su un servizio indipendente da Podcast Generator. Nessuna cancellazione automatica degli originali. |

Il passaggio termina con un esito per ogni serie, incluse le esclusioni. Verificare i collegamenti delle serie trasferite dopo la disattivazione delle sole istanze sostituite. Eléctrico 28 deve rimanere raggiungibile senza modifiche.
