# Pronostici Serie A — guida al deploy gratuito

## Struttura del progetto
- `index.html` — la app (front-end), mostra i pronostici
- `api/serie-a.js` — il proxy serverless che parla con Football-Data.org (nasconde la tua API key ed evita il blocco CORS)
- `manifest.json` — rende l'app installabile sulla schermata home (PWA)
- `sw.js` — service worker: mette in cache la app così si apre anche offline o con connessione debole
- `icons/` — icone dell'app generate per manifest e schermata home

## Come funziona la PWA
Una volta pubblicato il sito (es. su Vercel, insieme al proxy), chi lo apre da Chrome/Edge su Android vedrà un banner "Installa" in alto nella pagina: un tap e l'app compare come icona sulla home, si apre a schermo intero senza barra del browser. Su iPhone (Safari) l'installazione va fatta manualmente: Condividi → "Aggiungi a Home".

## Passi

1. **Ottieni una API key gratuita**
   Registrati su https://www.football-data.org/client/register — è gratis, non serve carta di credito.
   Copia la key che ti viene mostrata (X-Auth-Token).

2. **Carica questo progetto su GitHub**
   Crea un nuovo repository (anche privato) e caricaci dentro tutti i file di questa cartella.

3. **Collega il repository a Vercel**
   Vai su https://vercel.com, accedi con GitHub, clicca "Add New Project" e seleziona il repository appena creato. Vercel riconosce automaticamente la cartella `api/` come funzione serverless: non serve nessuna configurazione aggiuntiva.

4. **Aggiungi la API key come variabile d'ambiente**
   Nel progetto su Vercel: Settings → Environment Variables →
   - Nome: `FOOTBALL_DATA_TOKEN`
   - Valore: la key ottenuta al passo 1
   Poi rifai il deploy (Vercel te lo chiede automaticamente, o clicca "Redeploy").

5. **Collega la app al proxy**
   Dopo il deploy Vercel ti dà un indirizzo tipo `https://tuoprogetto.vercel.app`.
   Apri `index.html`, trova la riga:
   ```js
   const PROXY_URL = "";
   ```
   e sostituiscila con:
   ```js
   const PROXY_URL = "https://tuoprogetto.vercel.app/api/serie-a";
   ```
   Salva, ricarica `index.html` (anche solo aprendolo nel browser, o ripubblicandolo) e i pronostici useranno partite e classifica reali di Serie A.

## Note
- Il piano gratuito di Football-Data.org aggiorna i dati con un piccolo ritardo (non è in tempo reale) — va benissimo per pronostici pre-partita.
- Limite di 10 richieste al minuto: più che sufficiente per un'app personale, dato che il proxy fa 2 chiamate ogni volta che qualcuno apre la pagina.
- Se in futuro vuoi trasformarla in una vera app installabile sul telefono (PWA), possiamo aggiungere un manifest e un service worker — fammelo sapere.
