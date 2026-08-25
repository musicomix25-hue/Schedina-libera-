// Proxy serverless per Football-Data.org — gira su Vercel (piano gratuito)
// Nasconde la API key e aggira il blocco CORS del browser.
//
// Endpoint esposto: /api/serie-a
// Ritorna: le prossime partite di Serie A con le statistiche squadra
// necessarie per calcolare il pronostico (classifica -> forza attacco/difesa approssimata).

export default async function handler(req, res) {
  // Permette alla tua pagina di chiamare questo endpoint
  res.setHeader("Access-Control-Allow-Origin", "*");

  const token = process.env.FOOTBALL_DATA_TOKEN;
  if (!token) {
    return res.status(500).json({
      error: "Manca FOOTBALL_DATA_TOKEN nelle variabili d'ambiente di Vercel.",
    });
  }

  const SERIE_A_ID = "SA"; // codice competizione Football-Data.org per la Serie A

  try {
    const headers = { "X-Auth-Token": token };

    // 1) Prossime partite in programma
    const matchesResp = await fetch(
      `https://api.football-data.org/v4/competitions/${SERIE_A_ID}/matches?status=SCHEDULED`,
      { headers }
    );
    if (!matchesResp.ok) {
      const errBody = await matchesResp.text();
      return res.status(matchesResp.status).json({ error: "Errore da Football-Data.org (matches)", details: errBody });
    }
    const matchesData = await matchesResp.json();

    // 2) Classifica attuale (usata come proxy della "forza" di ogni squadra)
    const standingsResp = await fetch(
      `https://api.football-data.org/v4/competitions/${SERIE_A_ID}/standings`,
      { headers }
    );
    if (!standingsResp.ok) {
      const errBody = await standingsResp.text();
      return res.status(standingsResp.status).json({ error: "Errore da Football-Data.org (standings)", details: errBody });
    }
    const standingsData = await standingsResp.json();

    const table = standingsData.standings?.[0]?.table || [];

    // Prende le prossime 8 partite in calendario
    const upcoming = (matchesData.matches || []).slice(0, 8).map((m) => {
      const home = table.find((t) => t.team.id === m.homeTeam.id);
      const away = table.find((t) => t.team.id === m.awayTeam.id);
      return {
        homeTeam: m.homeTeam.name,
        awayTeam: m.awayTeam.name,
        utcDate: m.utcDate,
        homeStats: home
          ? {
              posizione: home.position,
              golFatti: home.goalsFor,
              golSubiti: home.goalsAgainst,
              punti: home.points,
              partiteGiocate: home.playedGames,
            }
          : null,
        awayStats: away
          ? {
              posizione: away.position,
              golFatti: away.goalsFor,
              golSubiti: away.goalsAgainst,
              punti: away.points,
              partiteGiocate: away.playedGames,
            }
          : null,
      };
    });

    return res.status(200).json({ matches: upcoming });
  } catch (err) {
    return res.status(500).json({ error: "Errore nel proxy", details: String(err) });
  }
}
