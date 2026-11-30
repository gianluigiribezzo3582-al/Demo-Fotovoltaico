"""Crea dist/solardesk-demo.html: tutta la demo in un solo file, apribile con doppio clic."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
app = root / 'app'
css = (app / 'styles.css').read_text()
js = (app / 'data.js').read_text() + '\n' + (app / 'app.js').read_text()
icon = 'data:image/svg+xml;base64,' + base64.b64encode((app / 'icon.svg').read_bytes()).decode()
js = js.replace('src="icon.svg"', f'src="{icon}"')
html = f"""<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<title>SolarDesk Demo</title>
<link rel="icon" href="{icon}">
<style>
{css}
</style>
</head>
<body>
<div id="app"></div>
<div id="toasts" aria-live="polite"></div>
<script>
{js}
</script>
</body>
</html>
"""
out = root / 'dist' / 'solardesk-demo.html'
out.write_text(html)
print(out, len(html), 'bytes')
