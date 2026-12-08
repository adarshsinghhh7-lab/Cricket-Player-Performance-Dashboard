import { LEGENDS_DATA } from '../data/legends';
import { ACTIVE_STARS_DATA } from '../data/activeStars';
import { SQUAD_ROSTERS } from '../data/squadRosters';
import { TEAMS, TEAM_BY_ID } from '../data/teams';
import { ALL_TIME_RECORDS, SEASON_2026_LEADERS } from '../data/records';
import { DATA_PROVENANCE } from '../data/metadata';
import photoManifest from '../data/photoManifest.json';

function normalizePlayer(raw) {
  const image = photoManifest[raw.id] || raw.image || null;
  const battingStats = {
    matches: raw.battingStats?.matches ?? null,
    innings: raw.battingStats?.innings ?? null,
    runs: raw.battingStats?.runs ?? null,
    highestScore: raw.battingStats?.highestScore ?? 'N/A',
    average: raw.battingStats?.average ?? null,
    strikeRate: raw.battingStats?.strikeRate ?? null,
    hundreds: raw.battingStats?.hundreds ?? null,
    fifties: raw.battingStats?.fifties ?? null,
    fours: raw.battingStats?.fours ?? null,
    sixes: raw.battingStats?.sixes ?? null,
  };
  const bowlingStats = {
    wickets: raw.bowlingStats?.wickets ?? null,
    average: raw.bowlingStats?.average ?? null,
    economy: raw.bowlingStats?.economy ?? null,
    strikeRate: raw.bowlingStats?.strikeRate ?? null,
    bestFigures: raw.bowlingStats?.bestFigures ?? 'N/A',
    fiveWickets: raw.bowlingStats?.fiveWickets ?? null,
  };
  const fieldingStats = {
    catches: raw.fieldingStats?.catches ?? null,
    stumpings: raw.fieldingStats?.stumpings ?? null,
  };

  const teamCode = raw.currentTeam || raw.team || 'Hall of Legends';
  const teamObj = TEAM_BY_ID[teamCode] || null;

  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.fullName || raw.name,
    image,
    nationality: raw.nationality || 'India',
    role: raw.role || 'Batter',
    battingStyle: raw.battingStyle || 'Right-handed',
    bowlingStyle: raw.bowlingStyle || 'N/A',
    currentTeam: teamCode,
    teamName: teamObj ? teamObj.name : teamCode === 'Hall of Legends' ? 'IPL Hall of Legends' : teamCode,
    jerseyNumber: raw.jerseyNumber ?? null,
    isLegend: Boolean(raw.isLegend),
    isActive2026: raw.isActive2026 !== undefined ? Boolean(raw.isActive2026) : Boolean(teamObj),
    featuredLegend: Boolean(raw.featuredLegend),
    legendEra: raw.legendEra || null,
    legendTitle: raw.legendTitle || null,
    seasonsPlayed: raw.seasonsPlayed || (teamObj ? 'IPL 2026 Squad' : 'N/A'),
    teamsRepresented:
      raw.teamsRepresented ||
      (teamObj ? [{ team: teamObj.id, name: teamObj.name, years: '2026' }] : []),
    battingStats,
    bowlingStats,
    fieldingStats,
    season2026Stats: raw.season2026Stats || null,
    seasonWise: raw.seasonWise || [],
    timeline:
      raw.timeline ||
      (teamObj
        ? [{ year: '2026', event: `Member of the ${teamObj.name} squad for the IPL 2026 season.` }]
        : []),
    records: raw.records || [],
    memorablePerformances: raw.memorablePerformances || [],
    captaincyRecord: raw.captaincyRecord || null,
    biography:
      raw.biography ||
      `${raw.name} is a ${raw.nationality || ''} ${raw.role?.toLowerCase() || 'cricketer'} representing ${
        teamObj ? teamObj.name : 'IPL cricket'
      } in the IPL 2026 season.`.trim(),
  };
}

// Build unified deduplicated player map: Legends -> Active Stars -> Squad Rosters
const playerMap = new Map();

for (const legend of LEGENDS_DATA) {
  playerMap.set(legend.id, normalizePlayer(legend));
}

for (const star of ACTIVE_STARS_DATA) {
  if (playerMap.has(star.id)) {
    const existing = playerMap.get(star.id);
    playerMap.set(star.id, normalizePlayer({ ...existing, ...star, isLegend: existing.isLegend || star.isLegend }));
  } else {
    playerMap.set(star.id, normalizePlayer(star));
  }
}

for (const squadPlayer of SQUAD_ROSTERS) {
  if (playerMap.has(squadPlayer.id)) {
    const existing = playerMap.get(squadPlayer.id);
    playerMap.set(
      squadPlayer.id,
      normalizePlayer({
        ...existing,
        currentTeam: squadPlayer.team,
        isActive2026: true,
        battingStats: existing.battingStats?.runs !== null ? existing.battingStats : squadPlayer.battingStats,
        bowlingStats: existing.bowlingStats?.wickets !== null ? existing.bowlingStats : squadPlayer.bowlingStats,
        season2026Stats: existing.season2026Stats || squadPlayer.season2026Stats || null,
      })
    );
  } else {
    playerMap.set(
      squadPlayer.id,
      normalizePlayer({
        ...squadPlayer,
        currentTeam: squadPlayer.team,
        isActive2026: true,
      })
    );
  }
}

const ALL_PLAYERS = Array.from(playerMap.values());

export function getAllPlayers() {
  return ALL_PLAYERS;
}

export function getPlayerById(id) {
  return playerMap.get(id) || null;
}

export function getLegends() {
  return ALL_PLAYERS.filter((p) => p.isLegend);
}

export function getActive2026Players() {
  return ALL_PLAYERS.filter((p) => p.isActive2026);
}

export function getPlayersByTeam(teamId) {
  return ALL_PLAYERS.filter((p) => p.currentTeam === teamId && p.isActive2026);
}

export function getFilterOptions() {
  const nationalities = Array.from(new Set(ALL_PLAYERS.map((p) => p.nationality))).sort();
  const roles = ['Batter', 'Bowler', 'All-Rounder', 'Wicketkeeper-Batter'];
  const battingStyles = ['Right-handed', 'Left-handed'];
  const bowlingStyles = Array.from(
    new Set(ALL_PLAYERS.map((p) => p.bowlingStyle).filter((b) => b && b !== 'N/A'))
  ).sort();
  return { nationalities, roles, battingStyles, bowlingStyles, teams: TEAMS };
}

export function filterAndSortPlayers({
  search = '',
  team = 'ALL',
  nationality = 'ALL',
  role = 'ALL',
  battingStyle = 'ALL',
  bowlingStyle = 'ALL',
  scope = 'ALL', // ALL | ACTIVE_2026 | LEGENDS
  sortBy = 'runs',
  sortDir = 'desc',
} = {}) {
  const q = search.trim().toLowerCase();

  const filtered = ALL_PLAYERS.filter((p) => {
    if (scope === 'ACTIVE_2026' && !p.isActive2026) return false;
    if (scope === 'LEGENDS' && !p.isLegend) return false;
    if (team !== 'ALL' && p.currentTeam !== team) return false;
    if (nationality !== 'ALL' && p.nationality !== nationality) return false;
    if (role !== 'ALL' && p.role !== role) return false;
    if (battingStyle !== 'ALL' && p.battingStyle !== battingStyle) return false;
    if (bowlingStyle !== 'ALL' && p.bowlingStyle !== bowlingStyle) return false;
    if (q) {
      const hay = `${p.name} ${p.fullName} ${p.teamName} ${p.currentTeam} ${p.role} ${p.nationality}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const getMetric = (p) => {
    switch (sortBy) {
      case 'runs':
        return p.battingStats.runs ?? -1;
      case 'wickets':
        return p.bowlingStats.wickets ?? -1;
      case 'average':
        return p.battingStats.average ?? -1;
      case 'strikeRate':
        return p.battingStats.strikeRate ?? -1;
      case 'matches':
        return p.battingStats.matches ?? -1;
      case 'name':
        return p.name;
      default:
        return p.battingStats.runs ?? -1;
    }
  };

  filtered.sort((a, b) => {
    const valA = getMetric(a);
    const valB = getMetric(b);
    if (sortBy === 'name') {
      return sortDir === 'asc' ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
    }
    // Always keep N/A (-1) at bottom regardless of asc/desc
    if (valA === -1 && valB === -1) return a.name.localeCompare(b.name);
    if (valA === -1) return 1;
    if (valB === -1) return -1;
    return sortDir === 'asc' ? valA - valB : valB - valA;
  });

  return filtered;
}

export function globalSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return { players: [], teams: [], records: [], seasons: [] };

  const players = ALL_PLAYERS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.fullName.toLowerCase().includes(q) ||
      p.currentTeam.toLowerCase().includes(q) ||
      p.teamName.toLowerCase().includes(q)
  ).slice(0, 8);

  const teams = TEAMS.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.shortName.toLowerCase().includes(q) ||
      t.city.toLowerCase().includes(q)
  );

  const allRecords = [
    ...ALL_TIME_RECORDS.batting.map((r) => ({ ...r, category: 'Batting Record' })),
    ...ALL_TIME_RECORDS.bowling.map((r) => ({ ...r, category: 'Bowling Record' })),
    ...ALL_TIME_RECORDS.teamAndFielding.map((r) => ({ ...r, category: 'Team & Fielding Record' })),
  ];
  const records = allRecords.filter(
    (r) => r.label.toLowerCase().includes(q) || r.playerName.toLowerCase().includes(q)
  ).slice(0, 5);

  const seasonsList = [
    { year: '2026', title: 'IPL 2026 — Champions: Royal Challengers Bengaluru', path: '/teams?season=2026' },
    { year: '2025', title: 'IPL 2025 — Champions: Royal Challengers Bengaluru', path: '/teams?season=2025' },
    { year: 'All-Time', title: 'IPL All-Time Archive (2008–2026)', path: '/statistics' },
  ];
  const seasons = seasonsList.filter((s) => s.title.toLowerCase().includes(q) || s.year.toLowerCase().includes(q));

  return { players, teams, records, seasons };
}

export function getAllTeams() {
  return TEAMS;
}

export function getTeamById(id) {
  return TEAM_BY_ID[id] || null;
}

export function getProvenance() {
  return DATA_PROVENANCE;
}

export function getRecords() {
  return ALL_TIME_RECORDS;
}

export function getSeason2026Leaders() {
  return SEASON_2026_LEADERS;
}
