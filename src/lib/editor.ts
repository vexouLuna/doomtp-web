// The bot's own expression editor (a web component in /static/editor/editor.js, served by the bot on this origin).
// It upgrades the <textarea> it wraps once the script loads; until then, or without it, that is an ordinary text box.
const EDITOR_SRC = '/static/editor/editor.js'

export function loadEditor() {
  if (customElements.get('dtb-editor') || document.querySelector(`script[src="${EDITOR_SRC}"]`)) return
  const script = document.createElement('script')
  script.src = EDITOR_SRC
  script.defer = true
  document.head.appendChild(script)
}
