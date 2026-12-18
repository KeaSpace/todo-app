

export function getRelativeDayLabel(dateString) {
  const inputDate = new Date(dateString);
  const now = new Date();

  // Strip the time (hours, minutes, seconds) so we compare calendar days accurately
  const targetDay = new Date(
    inputDate.getFullYear(),
    inputDate.getMonth(),
    inputDate.getDate()
  );
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Calculate the difference in full days
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((targetDay - today) / msPerDay);

  if (diffDays < 0 || (inputDate.getTime() - now.getTime())<0 ) return "Outdated"; 
  if (diffDays === 0 && (inputDate.getTime() - now.getTime())>=0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  return "Next days"; // or `In ${diffDays} days`
}



export function timeAgo(timestamp) {
  const now = Date.now();
  const diffSeconds = Math.floor((now - timestamp) / 1000);

  // If the timestamp is in the future or within the last minute
  if (diffSeconds < 60) return "now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays < 30) return `${diffWeeks}w ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffDays < 365) return `${diffMonths}mo ago`;

  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears}y ago`;
}
