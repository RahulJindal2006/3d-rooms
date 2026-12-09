/** A sentence from the main site, where **the figure that matters** is marked: that part is set a weight heavier. */
export default function Rich({ text }) {
  return text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}
