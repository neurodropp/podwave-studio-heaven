# Riprendere PodWave in una nuova chat

**Punto di partenza · 18 dicembre 2026.** Il mandato è progettare e collaudare PodWave per il solo publisher Orme Radio. Il codice al tag [legacy](https://github.com/neurodropp/podwave-studio-heaven/tree/legacy) documenta il precedente prototipo. Il ramo di integrazione è `podwave-ormeradio`. La denominazione pubblica è PodWave. Prima di lavorare verificare sempre il ramo attivo, le modifiche locali e lo stato GitHub.

**Ripartenza da zero.** Il ramo è esclusivo di Orme Radio. Progettare nuovamente flussi, codice, schema dati, migrazioni, configurazione e dipendenze. Il logo e le due schermate in [docs/legacy](legacy/) sono i soli riferimenti grafici del prototipo. Passarli con il brief a Claude Design, poi validare con Polo il design system in fase 02 prima di implementare le interfacce. Prima costruire e verificare la piattaforma con dati sintetici e un pilota nativo. Migrare gli archivi reali solo in M8, dopo la fase 30. Eléctrico 28 rimane su Spotify e nel catalogo. Escluderlo da cancellazioni, cambi di origine, lotti e dismissioni, incluse le risorse condivise necessarie alla serie. Per le statistiche consultare il [confronto open source](ANALYTICS-OSS.md) e ripetere la verifica OPAWG. Leggere il [piano di migrazione](MIGRATION.md) e le [specifiche delle statistiche](ANALYTICS.md).

## Messaggio pronto per la nuova chat

> Riprendiamo PodWave sul ramo `podwave-ormeradio`, da zero con la sola impostazione grafica di Legacy. Leggi AGENTS.md, docs/HANDOUT.md, docs/PRD.md e docs/BUILD-PHASES.md. Usa Wayfinder di Matt Pocock già installato nel progetto, apri la mappa GitHub e mostrami la fase avviabile con i blocchi e la prova finale. Se siamo all’inizio, parti dalla fase 01 e ricordami di passare il brief, i due marchi e le due schermate a Claude Design. Fammi solo le domande necessarie. Dopo ogni fase verifica, correggi e riprova, aggiorna GitHub e continua con il primo lavoro sbloccato. Prepara l’handoff prima di esaurire il contesto.

## 1. Orientamento

[PRD](PRD.md) · [Piano e prove](BUILD-PHASES.md) · [Mappa Wayfinder](https://github.com/neurodropp/podwave-studio-heaven/issues/1) · [Fasi aperte](https://github.com/neurodropp/podwave-studio-heaven/issues?q=is%3Aissue%20is%3Aopen%20label%3Abuild-phase) · [Brief Claude Design](CLAUDE-DESIGN.md)

```sh
git status --short --branch
git remote -v
git fetch origin --tags
gh repo view --json nameWithOwner,viewerPermission
gh issue view 1 --comments
gh issue list --state open --label build-phase --limit 60
gh api 'repos/{owner}/{repo}/milestones?state=all' --jq '.[] | [.title,.open_issues,.closed_issues]'
```

Per le scritture verifica il profilo autorizzato sulla repo. Se il profilo corrente ha solo lettura, usa quello del proprietario limitatamente al comando. Le [istruzioni del tracker](agents/issue-tracker.md) includono le query per trovare le decisioni e le fasi avviabili. Se il clone è su un altro computer, verificare che sia stato selezionato `podwave-ormeradio` prima di cercare i documenti.

La scheda di avvio in chat soddisfa la richiesta di mostrare la mappa all’apertura. Ricalcolarla a ogni ripresa. Esempio del primo avvio:

| Voce | Situazione iniziale |
| --- | --- |
| Destinazione | Pubblicare e misurare una puntata di Orme Radio dalla cartella alla pagina WordPress. |
| Fase | [Preparare il passaggio a Claude Design](https://github.com/neurodropp/podwave-studio-heaven/issues/10) |
| Input di Polo | Consegnare il pacchetto a Claude Design e scegliere l’identità da mantenere. |
| Prova | Brief, SVG PodWave, PNG di Orme Radio e schermate apribili. Collegare l’esito alla decisione di brand. |
| Lavoro autonomo | La verifica delle fonti statistiche può anticipare l’implementazione quando le sue dipendenze sono risolte. |

## 2. Usare Wayfinder

La copia di progetto viene da [mattpocock/skills, revisione 61703f8](https://github.com/mattpocock/skills/tree/61703f8f71d668e40369940cc95e0d758d02e67b). I file sono sotto `.agents/skills/` con [licenza MIT](../.agents/skills/LICENSE) e collegamenti da `.claude/skills/`. Per il primo uso in un nuovo client controllare il caricamento delle skill, in particolare su Windows se i collegamenti simbolici sono disattivati. Se serve, leggere direttamente [Wayfinder](../.agents/skills/wayfinder/SKILL.md) e i suoi riferimenti. Una nuova installazione serve solo se mancano i file.

Invocazione esplicita, in un client che espone i comandi slash:

```text
/wayfinder https://github.com/neurodropp/podwave-studio-heaven/issues/1
```

In Codex è sufficiente anche chiedere «Usa la skill wayfinder del progetto e apri la mappa del pilota». La mappa è una issue con domande figlie e dipendenze. Mostrare il titolo della domanda e la proposta consigliata. Per quelle interattive usare grilling e domain-modeling. **Una decisione interattiva per sessione Wayfinder.** L’esito è una scelta confermata da Polo con un commento di risoluzione e un rimando nella mappa. Le ipotesi del PRD restano proposte fino a quel momento. Se emerge un’altra domanda, collegarla alle sole fasi effettivamente bloccate. Se c’è un lavoro indipendente avviabile, proseguire.

La pianificazione e la costruzione hanno registri diversi. Le 40 issue `build-phase` rappresentano risultati verificabili. I blocchi nativi indicano le dipendenze effettive. L’ordine numerico è la sequenza preferita a parità di condizioni. Ogni fase ha una prova e un risultato consultabile. Le fasi 31–33 si svolgono dopo il pilota. Le fasi 30A e 30B coprono migrazione completa e dismissione del generatore.

## 3. Ciclo di una fase

1. **Riprendere.** Controllare prima l’eventuale fase già assegnata e la sua PR. Leggere solo le sezioni pertinenti del PRD, i commenti recenti, il glossario e le decisioni collegate. Mostrare la scheda iniziale con l’obiettivo e la verifica.
2. **Chiarire.** Se la scelta cambia il prodotto, presentare a Polo il caso concreto e la risposta consigliata. Se la decisione è già documentata, applicarla. Prendere in carico l’issue libera e indicare come riprodurre lo scenario.
3. **Costruire.** Per il codice partire da `origin/podwave-ormeradio` aggiornato su un branch breve, per esempio `codex/15-deduplica`. Realizzare il comportamento completo della fase, comprese migrazioni e gestione degli errori. Per una consegna di design o di ricerca produrre l’artefatto indicato nella prova.
4. **Verificare.** Eseguire i controlli previsti dal progetto e la prova della issue. Per modifiche all’interfaccia verificare browser desktop e mobile, tastiera e stati di errore. Per ingresso e pubblicazione provare anche interruzione, concorrenza e ripetizione. Riportare comandi, dati di prova e risultati effettivi. Segnalare le verifiche esterne ancora impossibili.
5. **Correggere e riprovare.** Se una prova fallisce, riprodurre il problema, correggerlo e rieseguire la verifica e le regressioni interessate. Lasciare aperta la fase finché manca una prova necessaria. Se dipende da un terzo, registrare chi deve intervenire e quale riscontro serve.
6. **Versionare.** Rivedere il diff rispetto alla specifica. Commit mirati, push del branch e PR verso `podwave-ormeradio` con riferimento all’issue, evidenze, rischi e ripristino se opportuno. Verificare l’integrazione prima di chiudere una fase di codice. Con `podwave-ormeradio` diverso dal ramo predefinito verificare esplicitamente la chiusura. Per fasi documentali allegare invece esito e link.
7. **Continuare.** Aggiornare lo stato GitHub, ricalcolare i blocchi e ripartire dal primo lavoro disponibile. Tenere traccia delle scelte in sospeso. La pubblicazione in produzione è una fase dedicata, con finestra e autorizzazione da concordare.

## 4. Contesto e passaggio tra chat

Obiettivo operativo di Polo, restare sotto 200.000 token per chat. Controllare il consumo quando il client lo espone e usare la soglia del client se inferiore. Come margine proposto preparare il passaggio attorno a 150.000 token o prima di una fase lunga. Se manca un contatore affidabile, fare un punto di ripresa a ogni fase e aprire una nuova chat in anticipo. La compattazione riduce il contesto attivo, mentre il totale già consumato nella chat può continuare a crescere.

Prima della compattazione o del cambio chat, aggiornare l’issue corrente. Richiamare la skill [handoff](../.agents/skills/handoff/SKILL.md), che scrive una nota temporanea locale datata. Mantenere le informazioni durevoli su GitHub senza segreti. Nei client che li supportano, eseguire in ordine i comandi seguenti.

```text
/handoff Ripresa PodWave, fase corrente, decisioni aperte e prove da completare
/compact Conserva obiettivo, branch, issue, prove, decisioni e prossima azione
```

Se il client non espone un comando, produrre lo stesso riepilogo in chat e ripartire dal messaggio iniziale. Nella nuova chat verificare i cambiamenti intercorsi. Modello di nota da copiare nell’issue:

```text
Data e fase · titolo e link
Branch, commit, PR e modifiche locali ancora da salvare
Decisioni confermate · collegamenti
Prove riuscite · comandi ed esito
Prove pendenti o fallite · passi per riprodurre
Input necessario e motivo · eventuale blocco
Prossima azione concreta · file o schermata da aprire
Skill suggerite e autorizzazioni da richiedere nella nuova chat
```

## 5. Brand e strumenti

Al primo avvio consegnare a Polo il [brief](CLAUDE-DESIGN.md) e i quattro allegati elencati al suo interno. La [decisione sui marchi](https://github.com/neurodropp/podwave-studio-heaven/issues/2) riguarda anche il player incorporato. In ogni fase grafica consultare l’indice anti-ai-slop del Mac e proporre le skill pertinenti con un beneficio concreto. Per esempio, Taste Skill per la composizione e Impeccable per percorsi e stati. Chiedere prima la scelta esplicita per la fase e la chat correnti. L’installazione da sola non esprime consenso. In assenza di scelta usare strumenti ordinari. Per Earshot, Real SFX e Openverse applicare la stessa preferenza e consultare sound-effects-kit. La verifica tecnica degli MP3 segue il contratto ID3 del progetto.

Per modificare il tracker o il lessico, aggiornare i file in `docs/agents/`. Per dubbi sui termini consultare [GLOSSARY.md](../GLOSSARY.md). Per le integrazioni esterne controllare documentazione ufficiale e permessi effettivi della serie pilota.
