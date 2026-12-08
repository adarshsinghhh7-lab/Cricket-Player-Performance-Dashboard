export function formatStat(val, decimals = null) {
  if (val === null || val === undefined || val === '') return 'N/A';
  if (typeof val === 'number') {
    if (Number.isNaN(val)) return 'N/A';
    if (decimals !== null) return val.toFixed(decimals);
    return val.toLocaleString('en-IN');
  }
  return String(val);
}

export function formatNrr(nrr) {
  if (nrr === null || nrr === undefined) return 'N/A';
  const sign = nrr > 0 ? '+' : '';
  return `${sign}${nrr.toFixed(3)}`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export function buildComparisonDiff(valA, valB, lowerIsBetter = false) {
  if (typeof valA !== 'number' || typeof valB !== 'number') {
    return { diffText: 'N/A', leader: null };
  }
  const diff = valA - valB;
  if (Math.abs(diff) < 0.001) return { diffText: 'Equal', leader: 'tie' };
  const absDiff = Number.isInteger(valA) && Number.isInteger(valB) ? Math.abs(diff).toLocaleString('en-IN') : Math.abs(diff).toFixed(2);
  const aLeads = lowerIsBetter ? diff < 0 : diff > 0;
  return {
    diffText: `${aLeads ? '+' : '-'}${absDiff}`,
    leader: aLeads ? 'A' : 'B',
  };
}
