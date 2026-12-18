# PodWave Orme Radio · Architettura del pilota

Proposta di lavoro per [D5](https://github.com/neurodropp/podwave-studio-heaven/issues/6), 18 dicembre 2026. Si parte dall’hosting esistente per gli MP3 e dal piano Workers Free per l’applicazione. La scelta di produzione resta aperta fino alle verifiche sotto. Il budget iniziale proposto è zero canoni aggiuntivi. Nessun acquisto, modifica DNS o trasferimento di archivi fa parte della prova.

## Percorso di una puntata nativa

1. **Regia e studio.** Caricare nella sorgente protetta dell’hosting. Per lo studio provare un’autorizzazione di caricamento monouso, limitata a serie, scadenza e dimensione. Il browser invia il file direttamente all’hosting. Nessuna credenziale FTP nel browser o nel Worker.
2. **Acquisizione.** Provare sul server un piccolo processo PHP pianificato con Cron, separato da WordPress. Verificare che il file sia completo, leggere ID3 e calcolare le impronte del file e dell’audio a blocchi. Predisporre una copia pubblicabile indipendente dalla sorgente. Inviare all’API i soli metadati con firma, scadenza e identificativo univoco. Ripetere un invio dopo un errore deve restituire lo stesso esito. Eccezioni in revisione. Se tempi o isolamento sono insufficienti, provare l’elaborazione in regia su dati sintetici.
3. **Applicazione.** Servire catalogo e studio con Cloudflare Pages. Usare [Pages Functions sul runtime Workers](https://developers.cloudflare.com/pages/functions/pricing/) per autenticazione, API e pubblicazione. Provare [D1](https://developers.cloudflare.com/pages/functions/bindings/) per metadati, stato dei lavori e aggregati, con database separati per redazione e statistiche. Generare il feed alla pubblicazione e preservare l’ultima versione valida. Provare una copia statica del feed sull’hosting per garantirne la lettura anche a quota dinamica esaurita.
4. **Distribuzione.** Il feed, il player e WordPress puntano a URL HTTPS stabili dei file pubblicati sul sito di Orme Radio. Servire gli MP3 direttamente dall’hosting, senza proxy audio sul Worker. Verificare ripresa, ritiro e revoca delle copie in cache. Mantenere invariati URL e GUID storici. Eléctrico 28 mantiene origine, feed e audio su Spotify. In PodWave entra solo il catalogo.
5. **Misurazione.** Separare gli eventi dei player dalle richieste HTTP e dai report Spotify e Apple. Inviare gli eventi in gruppi e salvare riepiloghi per episodio, serie e publisher. Un clic o un redirect indica un tentativo. Senza log adeguati indicare «download filtrati non disponibili», mai zero. Applicare le [prove di misurazione](ANALYTICS-OSS.md) prima di abilitare la metrica.

## Dominio e limiti

Il 18 dicembre il [sottodominio pubblico](https://podcast.ormeradio.it/) rispondeva con una pagina che incorpora in un iframe il percorso storico `www.ormeradio.it/podcast/`. Verificare i percorsi effettivamente usati prima di ogni sostituzione. Per lo sviluppo usare un indirizzo isolato con dati sintetici e accesso limitato.

Un [dominio personalizzato di un Worker](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) richiede una zona Cloudflare attiva. [Pages consente un CNAME su un sottodominio con DNS esterni](https://developers.cloudflare.com/pages/configuration/custom-domains/). Verificare con Aruba la sostituzione del solo inoltro esistente e la possibilità di ripristinarlo. Solo nella finestra autorizzata della fase 30 registrare lo stato precedente, associare il sottodominio, verificare HTTPS, feed, player e accesso admin. In caso di errore ripristinare l’inoltro e verificare la pagina storica. Mantenere sito principale e posta invariati.

| Vincolo da misurare in staging | Effetto sul progetto |
| --- | --- |
| [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) consente 100.000 richieste dinamiche al giorno per account e 10 ms di CPU per richiesta HTTP. | Contare API, feed dinamici, eventi e altri progetti dello stesso account. Servire staticamente ciò che non richiede codice. Provare la saturazione con limiti simulati. |
| [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) consente 5 milioni di righe lette e 100.000 scritte al giorno. [Ogni database](https://developers.cloudflare.com/d1/platform/limits/) può occupare 500 MB. | Misurare letture e scritture incluse quelle degli indici. Separare i database aiuta a organizzare i dati, le quote giornaliere restano condivise. Limitare la conservazione dei dettagli e mantenere margine per pubblicare. |
| La [policy Aruba, §3](https://hosting.aruba.it/doc/jcr%3A94bf94ad-4cab-4386-a4de-988c05155eba/lang%3Ait/policy-utilizzo-servizi-aruba.pdf#page=3) distingue la pubblicazione del sito dal semplice deposito di file. | Confermare la distribuzione degli episodi pubblicati sul sito anche tramite feed esterni. Tenere le copie di sicurezza indipendenti fuori dallo spazio web. |
| Le [condizioni Cloudflare per la CDN](https://www.cloudflare.com/service-specific-terms-application-services/) prevedono restrizioni per file grandi e traffico prevalentemente audio. | Escludere la CDN Free dal percorso degli MP3. Se l’hosting non supera le prove, confrontare [R2 Standard](https://developers.cloudflare.com/r2/pricing/) includendo spazio, operazioni, log lato ascoltatore e backup. Nessun passaggio automatico a pagamento. |

## Prima di chiudere D5

Confermare uso consentito, possibilità di accedere ai log, metodo di backup indipendente, volumi e obiettivo di picco, budget e alternativa in caso di limiti. Registrare la decisione sullo stack del pilota prima di avviare 04 e 22. Le prove successive determinano l’idoneità alla produzione.

## Prove dopo la scelta dello stack del pilota

- **04 e 09** — misurare crescita mensile, picchi e volumi reali disponibili. In ambiente isolato pubblicare due volte lo stesso MP3 sintetico, anche oltre 100 MB. Verificare una sola puntata, interruzione, ripresa, HEAD, HTTP 206, ritiro e continuità del feed in caso di errore.
- **22 e 22A** — ottenere conferma dei campi esportabili, ritardo e copertura delle risposte dalla cache. Confrontare richieste interrotte, intervalli sovrapposti, bot e richieste complete con i dati noti. Se mancano elementi, esplicitare il limite e confrontare un’origine alternativa prima di accettare una riduzione dei requisiti.
- **28–30** — definire il picco di prova con i dati di traffico e la crescita attesa. Misurare latenza dello studio ed errori durante ascolti simultanei in staging. Ripristinare da copia indipendente MP3, database, configurazione e feed, verificare le impronte e provare il ritorno alla configurazione precedente. Nessuna migrazione prima di M8.
