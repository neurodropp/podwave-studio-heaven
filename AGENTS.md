# PodWave per Orme Radio

Alla ripresa leggi [handout](docs/HANDOUT.md), [PRD](docs/PRD.md) e la fase pertinente nel [piano](docs/BUILD-PHASES.md). Verifica su GitHub lo stato vivo di mappa, fase, dipendenze, PR e branch. Mostra una scheda di avvio in italiano. Al primo passaggio di brand ricorda a Polo di consegnare a Claude Design il [brief](docs/CLAUDE-DESIGN.md) con i due marchi e le due schermate.

Per le skill di design e audio segui la preferenza di Polo descritta nell’handout. Chiedi la scelta esplicita nella chat e fase correnti prima di applicarle. Prima di 200.000 token prepara il passaggio, conservando prove e istruzioni di ripresa.

## Ramo esclusivo Orme Radio

Usa branch brevi da e verso `podwave-ormeradio`. Riparti da zero per applicazione, architettura, schema dati e dipendenze. Dal tag `legacy` conserva solo l’impostazione grafica documentata in `docs/legacy/`. Per costruire l’interfaccia usa il design system elaborato da Claude Design e validato con Polo in fase 02. Prima costruire e verificare la piattaforma con dati sintetici e un pilota nativo. Migrare gli archivi reali solo in M8, dopo la fase 30. Eléctrico 28 rimane su Spotify e nel catalogo. Escluderlo da cancellazioni, cambi di origine, lotti e dismissioni, incluse le risorse condivise necessarie alla serie. Per le statistiche confronta prima le soluzioni open source con prove ripetibili. Segui il [piano di migrazione](docs/MIGRATION.md).

## Agent skills

### Issue tracker

Usa [GitHub Issues](docs/agents/issue-tracker.md) per decisioni Wayfinder e fasi. Le skill locali sono in `.agents/skills/`. Se il client non le elenca, apri il relativo SKILL.md e segui le istruzioni nel contesto della richiesta.

### Domain docs

Il pilota usa un [glossario unico](GLOSSARY.md). Per le decisioni architetturali consulta [le regole di dominio](docs/agents/domain.md).
