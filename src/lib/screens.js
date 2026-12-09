// Which picture is on each screen in a room. The engineering room's monitor shows the project that is being read
// about; its laptop, the main site. Next door, the desktop shows Rahul presenting and the phone the main site.
export function screenPictures(room, state) {
  if (room === 'engineering') return { monitor: `/screens/${state.project}.webp`, laptop: '/screens/site.webp' }
  return { desktop: '/screens/presenting.webp', phone: '/screens/site-phone.webp' }
}
