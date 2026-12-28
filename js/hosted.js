/* On the website, the plain address opens the new room. The classic look is still there at index.html?classic.
   Opened from disk, index.html is always the classic look. */
if (location.protocol.startsWith('http') && !location.search.includes('classic')) location.replace('room.html');
