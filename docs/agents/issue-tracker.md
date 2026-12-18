# GitHub Issues

Il tracker è [neurodropp/podwave-studio-heaven](https://github.com/neurodropp/podwave-studio-heaven/issues). Usa `gh` da questo clone. PRs as a request surface: no.

## Operazioni

- Verifica `gh repo view --json nameWithOwner,viewerPermission` e l'identità attiva. In presenza di più profili usa quello autorizzato per il comando corrente. Non stampare token. La repo è pubblica. Oscura credenziali, indirizzi privati, log identificabili e dati degli ascoltatori.
- Leggi con `gh issue view NUMERO --json title,body,state,labels,comments,assignees`. Crea con `gh issue create --title "Titolo" --body-file FILE --label ETICHETTA`. Aggiorna con `gh issue edit NUMERO --body-file FILE` dopo aver riletto il testo corrente. Usa `gh issue comment NUMERO --body-file FILE` per prove o esiti.
- Prima di creare cerca anche fra i chiusi. Titolo e URL identificano il lavoro nella comunicazione. Per le fasi usa `build-phase` e un riferimento al piano. Filtra anche `post-pilota` per le utilità finali. Le issue di fase restano aperte fino alla verifica descritta nell’handout.

## Wayfinding operations

La [mappa](https://github.com/neurodropp/podwave-studio-heaven/issues/1) porta `wayfinder:map`. I figli usano solo l’etichetta del tipo Wayfinder. Per nuovi tipi crea prima la rispettiva etichetta. Verifica le dipendenze native e aggiorna i riferimenti quando cambia una scelta.

```sh
gh api --paginate 'repos/{owner}/{repo}/issues/1/sub_issues?per_page=100' --jq '.[] | select(.state=="open" and (.assignees|length)==0 and .issue_dependencies_summary.blocked_by==0) | [.number,.title]'
gh api --paginate 'repos/{owner}/{repo}/issues?state=open&labels=build-phase&per_page=100&direction=asc' --jq '.[] | select((.assignees|length)==0 and .issue_dependencies_summary.blocked_by==0) | [.number,.title]'
```

Per una fase controlla i predecessori aperti con `gh api 'repos/{owner}/{repo}/issues/NUMERO/dependencies/blocked_by' --jq '.[] | select(.state=="open") | .title'`. Per i legami usa il campo numerico `id` del figlio o del blocco ottenuto con `gh api repos/{owner}/{repo}/issues/NUMERO --jq .id`.

```sh
gh api -X POST repos/{owner}/{repo}/issues/1/sub_issues -F sub_issue_id=ID_FIGLIO
gh api -X POST repos/{owner}/{repo}/issues/NUMERO/dependencies/blocked_by -F issue_id=ID_BLOCCO
```

Prendi in carico con `gh issue edit NUMERO --add-assignee @me` come prima scrittura. Riprendi prima i lavori già assegnati alla sessione precedente. Una decisione interattiva per sessione Wayfinder. Pubblica la risposta nel ticket, chiudilo con `gh issue close NUMERO` e aggiungi titolo collegato e sintesi sotto `## Decisions so far` nella mappa. Crea le nuove domande emerse e collega le dipendenze prima di ricalcolare la frontiera. Quando restano aree indefinite, chiariscile con Polo.
