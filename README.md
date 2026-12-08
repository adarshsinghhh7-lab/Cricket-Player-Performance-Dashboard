# Criclytics — IPL & Cricket Performance Analytics

Criclytics is a responsive IPL statistics dashboard for exploring player performance, franchise standings, season leaders, career records, and the players who shaped the league.

The app uses curated data bundled with the project. It is an analytics and archive experience, not a live-score service.

## Screenshots

Desktop captures of the main screens and features:

| Home dashboard | Player directory |
| --- | --- |
| ![Home dashboard](public/images/screenshots/home.png) | ![Player directory with search and filters](public/images/screenshots/players.png) |

| Player profile | Teams and standings |
| --- | --- |
| ![Virat Kohli player profile](public/images/screenshots/player-profile.png) | ![IPL teams and standings](public/images/screenshots/teams.png) |

| Franchise profile | Hall of Legends |
| --- | --- |
| ![Royal Challengers Bengaluru franchise profile](public/images/screenshots/team-profile.png) | ![Hall of Legends archive](public/images/screenshots/legends.png) |

| Player comparison | Statistics and leaderboards |
| --- | --- |
| ![Head-to-head player comparison](public/images/screenshots/compare.png) | ![IPL statistics and leaderboards](public/images/screenshots/statistics.png) |

## Features

- **Home dashboard:** Season highlights, all-time milestones, featured players, franchise summaries, and performance leaderboards.
- **Player directory:** Search and sort player records; filter by franchise, nationality, role, batting style, bowling style, or active/legend scope.
- **Player profiles:** Career batting, bowling, and fielding statistics, season-by-season performance, and links to the player's franchise and comparison view.
- **Franchise standings:** IPL 2025 and 2026 points tables, net run rate visualization, and franchise summaries.
- **Franchise profiles:** Squad lists, role filters, season selectors, and team performance summaries.
- **Player comparisons:** Compare two players or add a third, using career totals, normalized skill radar charts, and season-by-season trends. Selected players are shareable through URL query parameters.
- **Statistics and leaderboards:** Explore batting, bowling, and all-time record categories with sortable tables, filters, and charts.
- **Hall of Legends:** Browse historical IPL profiles, career milestones, and featured archival content.
- **Global search:** Find players, teams, seasons, and records from the navigation bar. Press `/` to focus the search field.

## Data

The app includes IPL player and franchise records spanning 2008–2026, including season snapshots and historical career statistics. Data is bundled locally in `src/data/` and accessed through `src/services/cricketDataService.js`; the app does not fetch live match data from an API.

The interface attributes its data to the [Official IPL Portal](https://www.iplt20.com/), [ESPNcricinfo](https://www.espncricinfo.com/), [Cricbuzz](https://www.cricbuzz.com/), and [Wikimedia Commons](https://commons.wikimedia.org/). Records without a verified value are shown as N/A rather than estimated.

## Tech stack

- React 18
- Vite 6
- React Router 6
- Tailwind CSS 3
- Recharts
- Phosphor Icons

## Getting started

### Requirements

- Node.js and npm

### Install and run

```bash
git clone https://github.com/adarshsinghhh7-lab/Cricket-Player-Performance-Dashboard.git
cd Cricket-Player-Performance-Dashboard
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

### Production build

```bash
npm run build
npm run preview
```

## Main routes

| Route | Screen |
| --- | --- |
| `/` | Home dashboard |
| `/players` | Player directory |
| `/players/:id` | Player profile |
| `/teams` | Franchise standings and team directory |
| `/teams/:teamId` | Franchise profile |
| `/compare` | Player comparison |
| `/statistics` | Statistics and leaderboards |
| `/legends` | Hall of Legends |

## Project structure

```text
public/
  images/          Stadium, player, and README screenshot assets
src/
  components/      Shared navigation, badges, avatars, and attribution
  data/            Bundled player, team, and record data
  layouts/         Shared page layout
  pages/           Dashboard and feature screens
  services/        Cricket data queries and filtering
  styles/          Global styles
  utils/           Formatting helpers
```
