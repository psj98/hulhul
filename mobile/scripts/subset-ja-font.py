# 일본어 글꼴을 자주 쓰는 글자(가나·JIS 1수준 한자 약 3천 자·기호)와 앱에 쓴 글자만 남겨 줄여요 (굵기마다 3.3MB → 약 1.6MB). 목록에 없는 드문 한자는 폰 기본 글꼴로 보여요
# 다시 만들기 (mobile 폴더에서): python3 scripts/subset-ja-font.py   (pip install fonttools 필요)
import glob, subprocess
chars = set(chr(c) for c in range(0x20, 0x7F))
for hi in range(0xA1, 0xD0):  # EUC-JP 1~47구: 기호·전각 영숫자·가나·JIS 1수준 한자
    for lo in range(0xA1, 0xFF):
        try: chars.add(bytes([hi, lo]).decode('euc_jp'))
        except UnicodeDecodeError: pass
for f in glob.glob('app/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts*', recursive=True):
    chars |= set(open(f, encoding='utf-8').read())
chars |= set('ー〜・「」『』（）！？、。…々〇')
open('/tmp/ja-chars.txt', 'w', encoding='utf-8').write(''.join(sorted(c for c in chars if c.isprintable())))
for w in ['400Regular', '800ExtraBold']:
    src = f'node_modules/@expo-google-fonts/m-plus-rounded-1c/{w}/MPLUSRounded1c_{w}.ttf'
    subprocess.run(['pyftsubset', src, '--text-file=/tmp/ja-chars.txt', '--layout-features=*', '--no-hinting', f'--output-file=assets/fonts/MPLUSRounded1c_{w}.ttf'], check=True)
