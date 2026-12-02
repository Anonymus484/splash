# Splash

Modul für Foundry VTT (ab v14). Zeigt beim Laden der Welt einen Ladebildschirm mit Phasen-Anzeige. Beschleunigt außerdem das Laden und hilft, wenn dabei etwas hakt.

## Installation

1. In Foundry unter „Module“ → „Modul installieren“ öffnen.
2. Im Feld „Manifest-URL“ eintragen: `https://github.com/Anonymus484/splash/releases/latest/download/module.json`
3. Modul in der Welt aktivieren.

Die Modul-ID ist `splash` (früher `foundry-splash`). Bestehende Einstellungen der alten ID werden beim ersten Start übernommen.

## Ladebildschirm

- Phasen-Anzeige mit Balken und wechselnden Ladesätzen.
- Hintergrund: Bild der Welt, eigenes Bild oder nur Farbverlauf.
- Optionaler Röhren-Effekt (Scanlines, Flackern).
- Eigener Titel, Untertitel, Schlusstext und eigene Ladesätze.
- Fängt Ladefehler von Modulen ab und versucht, ein gescheitertes ES-Modul erneut zu laden.

### Themen

Das Thema wählt automatisch passend zum Spielsystem. Alternativ lässt es sich in den Moduleinstellungen festlegen.

| Thema | Systeme |
| --- | --- |
| D&D 5e | `dnd5e` |
| Pathfinder | `pf2e` |
| Shadowrun | `shadowrun5e` |
| Warhammer 40k | `impmal`, `wrath-and-glory` |
| Neutral | alle übrigen Systeme |

Neues Thema: Datei `themes/<name>.mjs` anlegen und in `scripts/splash.js` eintragen.

## Ladezeit verkürzen

Alle Funktionen sind in den Moduleinstellungen einzeln abschaltbar.

| Funktion | Wirkung |
| --- | --- |
| Schriften vorladen | Fordert alle Schriftdateien gleichzeitig beim Seitenaufruf an. |
| Templates vorladen | Fordert Handlebars-Templates schon beim Verbindungsaufbau an. |
| Ordnerbaum bei Bedarf | Baut den Ordnerbaum großer Compendium-Packs erst beim ersten Öffnen. |

## Diagnose

- **Ladeanalyse in der Konsole** (Client-Einstellung): Zeigt nach dem Start Dauer der Ladephasen, langsamste Dateien je Modul und Ruckler. Später abrufbar mit `splashLadeanalyse()` in der Browser-Konsole (F12).
- **Ladeberichte** (nur Spielleiter): Tabelle in den Moduleinstellungen. Zeigt je Spieler, wie lange die letzten Ladevorgänge dauerten und welche Fehler auftraten.

## Weitere Funktionen

- **Fenster beim Neuladen behalten** (Client): Öffnet Dokumentfenster nach dem Neuladen wieder, mit Position, Größe und bei Journalen Seite und Ansicht.
- **Esc-Sperre für Fenster** (Client): Schloss in der Titelleiste. Esc schließt gesperrte Fenster nicht, das X schon.
- **Spielleiter lädt** (Spaßfunktion): Banner in Pause-Optik, sichtbar für alle Clients.
  - `Umschalt + L`: ein/aus.
  - `Strg + Umschalt + L`: mit eigenem Spruch.
  - Die Berechtigung lässt sich pro Rolle und Benutzer festlegen. Spieler brauchen dafür einen Spielleiter online.

## Mitwirkende

Mitentwickelt mit [Claude](https://claude.com/claude-code) (Anthropic).
