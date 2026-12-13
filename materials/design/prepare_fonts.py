from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from fontTools import subset
from fontTools.ttLib import TTFont

items = [
    ('greatvibes', 'GreatVibes-Regular.ttf', 'great-vibes'),
    ('cormorantgaramond', 'CormorantGaramond%5Bwght%5D.ttf', 'cormorant-garamond'),
]
root = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
out = Path('public/fonts')
alphabet = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'
punctuation = ' ·‘’ʼ“”„«»—–‑…№'
characters = ''.join(map(chr, range(32,127))) + alphabet + alphabet.lower() + punctuation

def build(item):
    family, name, stem = item
    result = out / (stem + '.woff2')
    with TemporaryDirectory() as tmp:
        source = Path(tmp) / 'source.ttf'
        source.write_bytes(urlopen(f'{root}{family}/{name}', timeout=15).read())
        subset.main([str(source), '--output-file=' + str(result), '--flavor=woff2',
                     '--text=' + characters, '--layout-features=kern,liga,clig,calt,locl,mark,mkmk,lnum,tnum'])
    cmap = TTFont(result).getBestCmap()
    assert all(ord(letter) in cmap for letter in alphabet + alphabet.lower() + '’ʼ')
    print(result, result.stat().st_size)

with ThreadPoolExecutor() as executor:
    list(executor.map(build, items))
