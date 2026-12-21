"""Build both offline WebExtension ZIPs using only Python's standard library."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
COMMON = ('audio-engine.js', 'audio-transport.js', 'browser-api.js', 'background.js',
          'config.js', 'flock.js', 'environment.js', 'popup.html', 'popup.js', 'popup.css', 'credits.html',
          'LICENSE', 'SOUND-LICENSES.md', 'README.md', 'CHANGELOG.md', 'docs/living-flock.svg', 'docs/beyond-browser.svg')
TARGETS = {
    'chrome': ('manifest.json', ('audio.html', 'audio.js')),
    'firefox': ('manifests/firefox.json', ('firefox-background.html',)),
}

def build(out: Path):
    out.mkdir(parents=True, exist_ok=True)
    package = json.loads((ROOT / 'package.json').read_text())
    version = package['version']
    common = [ROOT / f for f in COMMON]
    common += sorted((ROOT / 'icons').glob('*.png'))
    common += sorted((ROOT / 'sounds').glob('*.ogg'))
    common += [ROOT / 'sounds/sources.json']
    for browser, (manifest, extra) in TARGETS.items():
        path = out / f'Gurr.js-v{version}-{browser}.zip'
        raw = (ROOT / manifest).read_bytes()
        meta = json.loads(raw)
        if meta['version'] != version:
            raise ValueError(f'{manifest}: version mismatch')
        with ZipFile(path, 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
            def add(name, data):
                info = ZipInfo(name, date_time=(2026, 12, 21, 0, 0, 0))
                info.compress_type = ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, data, compresslevel=6)
            add('manifest.json', raw)
            for f in common + [ROOT / x for x in extra]:
                add(f.relative_to(ROOT).as_posix(), f.read_bytes())
        with ZipFile(path) as z:
            assert z.testzip() is None
            assert len([n for n in z.namelist() if n.endswith('.ogg')]) == 40
        print(f'{path} ({path.stat().st_size:,} bytes)')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=ROOT / 'dist')
    build(parser.parse_args().out)
