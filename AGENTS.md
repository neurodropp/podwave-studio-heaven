# PodWave per Orme Radio

Alla ripresa leggi [handout](docs/HANDOUT.md), [PRD](docs/PRD.md) e la fase pertinente nel [piano](docs/BUILD-PHASES.md). Verifica su GitHub lo stato vivo di mappa, fase, dipendenze, PR e branch. Mostra una scheda di avvio in italiano. Al primo passaggio di brand ricorda a Polo di consegnare a Claude Design il [brief](docs/CLAUDE-DESIGN.md).

Per le skill di design e audio segui la preferenza di Polo descritta nell’handout. Chiedi la scelta esplicita nella chat e fase correnti prima di applicarle. Prima di 200.000 token prepara il passaggio, conservando prove e istruzioni di ripresa. Lavora su v2 tramite branch brevi. Il tag legacy identifica il riferimento storico.

## Agent skills

### Issue tracker

Usa [GitHub Issues](docs/agents/issue-tracker.md) per decisioni Wayfinder e fasi. Le skill locali sono in `.agents/skills/`. Se il client non le elenca, apri il relativo SKILL.md e segui le istruzioni nel contesto della richiesta.

### Domain docs

Il pilota usa un [glossario unico](GLOSSARY.md). Per le decisioni architetturali consulta [le regole di dominio](docs/agents/domain.md).
