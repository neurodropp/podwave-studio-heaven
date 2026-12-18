# PodWave per Orme Radio

Questo ramo, `podwave-ormeradio`, è dedicato alla redazione di Orme Radio. L’obiettivo è pubblicare una puntata una sola volta dalla regia al catalogo, al feed e alla pagina WordPress, poi misurarne gli ascolti.

La pagina pubblica apre il catalogo con «Accesso admin». Lo studio include [statistiche per radio, podcast ed episodio](docs/ANALYTICS.md). Il [piano di migrazione](docs/MIGRATION.md) rimanda il passaggio dello storico alla milestone M8. Eléctrico 28 rimane su Spotify e nel catalogo. Il [confronto open source](docs/ANALYTICS-OSS.md) documenta cosa riusare per le metriche.

## Da dove partire

- Consulta la [mappa Wayfinder](https://github.com/neurodropp/podwave-studio-heaven/issues/1) per le decisioni aperte e il [piano](docs/BUILD-PHASES.md) per dipendenze e prove.
- Leggi il [PRD](docs/PRD.md), il [glossario](GLOSSARY.md) e l’[handout operativo](docs/HANDOUT.md).
- Per il design system consegna a Claude Design il [brief](docs/CLAUDE-DESIGN.md), il [logo PodWave](docs/legacy/podwave.svg), il [riferimento Orme Radio](https://www.ormeradio.it/wp-content/uploads/2020/06/Copia-di-logo_orme-radio_B.png), la [dashboard](docs/legacy/podwave-dashboard.png) e la [home](docs/legacy/podwave-home.png).

L’applicazione si costruisce da zero. Del [prototipo storico](https://github.com/neurodropp/podwave-studio-heaven/tree/legacy) restano come riferimenti visivi solo il logo e le due schermate. Prima di implementare l’interfaccia, validare con Polo il design system restituito da Claude Design. La fase 04 definirà lo stack e i comandi per avviare il progetto.
