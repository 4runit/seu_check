"""매일 한 번 GitHub Actions가 실행. 표준 라이브러리만 씀.
사용: python3 tools/update.py <data 가지 폴더>
- 보유 목록: FFXIV Collect (비밀 값 CHAR_ID가 있을 때만)
- 새로 추가된 업적과 수집품: FFXIV Collect, 한국어 이름은 한국어 게임 데이터에 있으면 사용
- 이벤트: 일본 로드스톤의 토픽스
- 패션체크: Game8의 이번 주 표에서 기간, 주제, 장비 이름만. 한국어 이름은 게임 데이터
한 곳이 실패해도 나머지는 갱신하고, 실패한 부분은 전날 내용을 그대로 둠."""
import csv, datetime, hashlib, html, io, json, os, pathlib, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) / 'auto.json'
KINDS = ['achievements', 'mounts', 'minions', 'hairstyles', 'orchestrions', 'fashions', 'facewear', 'relics']
API = 'https://ffxivcollect.com/api/'
KO = 'https://raw.githubusercontent.com/Ra-Workspace/ffxiv-datamining-ko/master/csv/'
LODE = 'https://jp.finalfantasyxiv.com/lodestone/topics/'
NOW = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
failed = []


def get(url):
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; ff14-checklist)'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode('utf-8-sig')
        except Exception as e:
            last = type(e).__name__ + ' ' + str(getattr(e, 'code', ''))
            time.sleep(3 * (i + 1))
    # 주소에 캐릭터 번호가 들어갈 수 있으므로 기록에 주소를 남기지 않음
    raise RuntimeError(last)


def part(name, fn, *a):
    try:
        return fn(*a)
    except Exception as e:
        failed.append(name)
        print(f'::warning::{name} 갱신 실패: {type(e).__name__} {e}')


# ---- 보유 목록 ----
def owned(cid, old):
    out = {}
    get(f'{API}characters/{cid}?latest=1')
    for k in KINDS:
        ids = part('보유 ' + k, lambda: sorted(x['id'] for x in json.loads(get(f'{API}characters/{cid}/{k}/owned'))))
        before = old.get(k)
        if ids is not None and before and len(ids) < len(before) * .9:
            print(f'::warning::{k} 보유 수가 갑자기 줄어 전날 내용을 유지함 ({len(before)} -> {len(ids)})')
            ids = None
        if ids is None:
            ids = before
        if ids is not None:
            out[k] = ids
    return out


# ---- 새 항목 ----
SRC = {'Achievement': '업적', 'Trial': '토벌전', 'Quest': '퀘스트', 'PvP': 'PvP', 'Cosmic Exploration': '우주 개척', 'Event': '이벤트', 'Allied Society': '우호부족', 'Wondrous Tails': '공상 수첩', 'Raid': '레이드', 'Occult Crescent': '초승달 섬', 'Island Sanctuary': '무인도 개척', 'Gold Saucer': '골드 소서', 'Deep Dungeon': '딥 던전', 'V&C Dungeon': '특수 던전', 'Skybuilders': '이슈가르드 부흥', 'FATE': '돌발 임무', 'Purchase': '상점', 'Treasure Hunt': '보물찾기', 'Hunts': '마물 사냥', 'Bozja': '보즈야', 'Chaotic Raid': '멸 연합 레이드', 'Eureka': '에우레카', 'Crafting': '제작', 'Gathering': '채집', 'Other': '기타', 'Dungeon': '던전', 'Voyages': '탐사', 'Venture': '집사'}
_csv = {}


def ko(name):
    if name not in _csv:
        rows = list(csv.reader(io.StringIO(get(KO + name + '.csv'))))
        _csv[name] = rows[1], {int(r[0]): r for r in rows[3:] if r and r[0].isdigit()}
    return _csv[name]


def ko_name(k, x):
    try:
        if k in ('mounts', 'minions'):
            r = ko('Mount' if k == 'mounts' else 'Companion')[1].get(x['id'])
            return r[1].strip() if r else ''
        if k == 'orchestrions':
            r = ko('Orchestrion')[1].get(x['id'])
            return r[1].strip() if r else ''
        head, items = ko('Item')
        r = items.get(x.get('item_id'))
        return r[head.index('Name')].split('카탈로그: ')[-1].strip() if r else ''
    except Exception:
        return ''


def buy(x):
    t, gil, kinds = set(), 0, []
    if x.get('tradeable'):
        t.add('m')
    for s in x.get('sources') or []:
        text, kind = s.get('text') or '', s.get('type')
        g = re.search(r'([\d,]+) Gil\b', text)
        if g:
            n = int(g[1].replace(',', ''))
            gil = min(gil or n, n)
        elif kind not in ('Event', 'Premium') and re.search(r'(?:^| - )[\d,]+ [A-Za-z]', text):
            t.add('x')
        store = kind == 'Premium' and 'Online Store' in text
        if store:
            t.add('o')
        kinds.append('온라인 스토어' if store else '구매 특전' if kind == 'Premium' else SRC.get(kind, '기타'))
    if gil:
        t.add('g')
    return ''.join(c for c in 'mgxo' if c in t), gil, ', '.join(dict.fromkeys(kinds))


def new_rows(k):
    mine = json.loads((ROOT / f'data/{k}.json').read_text(encoding='utf-8'))
    have = {r[0] for r in mine}
    every = json.loads(get(API + k))['results']
    fresh = [x for x in every if x['id'] not in have]
    if len(fresh) > 1500 or len(every) < len(have) * .9:
        raise RuntimeError('목록 크기가 이상함')
    rows = []
    if k == 'achievements':
        by = {r[0]: r for r in mine}
        names = {x['category']['id']: by[x['id']][4:6] for x in every if x['id'] in by}
        kinds = {x['type']['id']: by[x['id']][4] for x in every if x['id'] in by}
        head, table = ko('Achievement') if fresh else ([], {})
        n = head.index('Name') if fresh else 0
        for x in fresh:
            r = table.get(x['id'])
            t = [r[n].strip(), re.sub(r'\s+', ' ', r[n + 1]).strip()] if r and r[n].strip() else [x['name'], x['description']]
            c = names.get(x['category']['id']) or [kinds.get(x['type']['id'], '기타'), x['category']['name']]
            rows.append([x['id'], *t, x['points'], *c, '', x['patch'], 0, x['icon']])
        return rows
    cats = {}
    if k == 'orchestrions':
        by = {r[0]: r for r in mine}
        cats = {x['category']['id']: by[x['id']][8] for x in every if x['id'] in by}
    for x in fresh:
        row = [x['id'], ko_name(k, x) or x['name'], x['patch'], 0, *buy(x), x.get('image') or x['icon']]
        if k == 'orchestrions':
            row[7] = -1
            row += [cats.get(x['category']['id'], x['category']['name']), '', '']
        else:
            row += ['', '']
        rows.append(row)
    return rows


# ---- 이벤트 ----
NAMES = [('星芒祭', '별빛축제', '🎄'), ('降神祭', '강신제', '🎍'), ('ヴァレンティオン', '발렌티온데이', '💝'), ('プリンセスデー', '프린세스데이', '🎎'), ('エッグハント', '알 사냥 축제', '🥚'), ('新生祭', '신생제', '🎂'), ('紅蓮祭', '불꽃축제', '🎆'), ('守護天節', '수호천절', '🎃'), ('ゴールドソーサー・フェスティバル', '골드 소서 페스티벌', '🎰'), ('モグモグ★コレクション', '모그모그★컬렉션', '🐾'), ('無料ログインキャンペーン', '무료 로그인 캠페인', '🎮'), ('スクリーンショットキャンペーン', '스크린샷 캠페인', '📷')]
# 표에 없는 게임 안 행사는 일본어 제목 그대로 넣음. 상품, 매장, SNS 추첨은 뺌
MAYBE = re.compile('コラボ|キャンペーン|開催')
SKIP = re.compile('フォロー|グッズ|GOODS|SHOP|カフェ|e-STORE|ストア|再販|セール|予約|発売|アニバーサリー|放送|PLL|LIVE|出展|コンテスト|ランキング|サントラ|オーケストラ|コンサート|ファンフェス|アイテム|抽選|当たる|結果|発表|公開|終了|まもなく')
D1 = r'(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日\s*（.）\s*(?:(\d{1,2}):(\d{2}))?\s*頃?'
PERIOD = re.compile(D1 + r'\s*[～〜~\-－―]\s*' + D1.replace(r'(\d{4})年', r'(?:(\d{4})年)?'))


def plain(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<(script|style)\b.*?</\1>|<[^>]+>', ' ', h, flags=re.S)))


def period(text):
    m = PERIOD.search(text)
    if not m:
        return None
    y1, m1, d1, h1, n1, y2, m2, d2, h2, n2 = m.groups()
    y2 = int(y2 or (int(y1) + (int(m2) < int(m1))))
    a = f'{int(y1)}-{int(m1):02}-{int(d1):02}' + (f' {int(h1):02}:{n1}' if h1 else '')
    b = f'{y2}-{int(m2):02}-{int(d2):02} ' + (f'{int(h2):02}:{n2}' if h2 else '23:59')
    datetime.date.fromisoformat(a[:10]), datetime.date.fromisoformat(b[:10])
    return a, b


def events():
    page = get(LODE)
    blocks = page.split('<li class="news__list--topics')[1:]
    if not blocks:
        raise RuntimeError('로드스톤 화면 구조가 바뀜')
    out = []
    for b in blocks:
        m = re.search(r'news__list--title"><a href="(/lodestone/topics/detail/[0-9a-f]+)">(.*?)</a>', b, re.S)
        if not m:
            continue
        title, link = plain(m[2]).strip(), 'https://jp.finalfantasyxiv.com' + m[1]
        hit = next(((n, e) for j, n, e in NAMES if j in title), None)
        if SKIP.search(title) and not (hit and not re.search('結果|発表|終了|グッズ', title)):
            continue
        if not hit and not MAYBE.search(title):
            continue
        p = period(plain(b))
        if not p:
            for u in [link] + re.findall(r'href="(https://(?:sqex\.to/|jp\.finalfantasyxiv\.com/lodestone/special/)[^"]+)"', b)[:2]:
                p = part('이벤트 기간', lambda: period(plain(get(html.unescape(u))) + ' ' + html.unescape(get(html.unescape(u)))))
                if p:
                    break
        if p:
            name, emoji = hit or (re.sub(r'^「(.+?)」.*', r'\1', title)[:30], '🎉')
            out.append([name, *p, link, emoji])
        else:
            print('기간을 찾지 못한 이벤트:', title)
    return out


# ---- 패션체크 ----
G8 = 'https://game8.jp/ff14/360622'
XIV = 'https://v2.xivapi.com/api/search?'
# 부위: 한국어, 아이템 분류 번호 (ItemUICategory)
SLOT = {'頭': ('머리', 34), '胴': ('몸통', 35), '手': ('손', 37), '脚': ('다리', 36), '足': ('발', 38), '首': ('목걸이', 40), '耳': ('귀걸이', 41), '腕': ('팔찌', 42), '指': ('반지', 43)}
HOW = {'交換': '교환', 'クエスト報酬': '퀘스트 보상', '製作': '제작', 'マーケット': '장터', 'マケボ': '장터', 'ショップ': '상점', 'NPC販売': '상점', 'ドロップ': '전리품', 'ダンジョン': '던전'}


missed = []  # 접속 문제로 이름을 못 찾은 것. 있으면 다음 날 다시 찾음


def find_ja(sheet, name, exact=True, cat=0):
    q = urllib.parse.urlencode({'query': f'+Name{"=" if exact else "~"}"{name}"' + (f' +ItemUICategory={cat}' if cat else ''), 'sheets': sheet, 'language': 'ja', 'limit': 100,
                                'fields': 'Name'})
    return json.loads(get(XIV + q))['results']


def ko_word(sheet, ja):
    """주제와 힌트의 한국어. 한국 서버에 아직 없으면 일본어 그대로"""
    try:
        hit = find_ja(sheet, ja)
        r = hit and ko(sheet)[1].get(hit[0]['row_id'])
        return (r[1].strip() if r else '') or ja
    except Exception:
        missed.append(ja)
        return ja


def ko_items(ja, cat):
    """장비 이름 하나를 [한국어, 일본어] 목록으로. 〇〇(역할 이름 자리)나 RE(...)처럼 줄여 쓴 이름은 맞는 장비를 모두 찾음"""
    try:
        hit = [x for x in find_ja('Item', ja, cat=cat) if x['fields']['Name'] == ja]
        if not hit:
            short = re.sub(r'[(（].*', '', ja).strip()
            m = re.match(r'(.+?)(?:[〇◯○]+|(?=RE$))(.*)', short)
            if m:
                tail = '|'.join(re.escape(t) for t in re.split('[/／]', m[2]))
                hit = [x for x in find_ja('Item', m[1], False, cat) if re.fullmatch(re.escape(m[1]) + f'.*(?:{tail})', x['fields']['Name'])]
        head, items = ko('Item')
        n, out = head.index('Name'), []
        for x in hit:
            r = items.get(x['row_id'])
            out.append([(r[n].strip() if r else '') or x['fields']['Name'], x['fields']['Name']])
        return out or [[ja, ja]]
    except Exception:
        missed.append(ja)
        return [[ja, ja]]


def cells(row):
    return re.findall(r'<t[hd]\b[^>]*>(.*?)</t[hd]>', row, re.S)


def tables(part_html):
    return [[cells(tr) for tr in re.findall(r'<tr\b.*?</tr>', t, re.S)] for t in re.findall(r'<table\b.*?</table>', part_html, re.S)]


def fashion(old):
    page = get(G8)
    a, b = page.find('id="hl_1"'), page.find('id="hl_3"')
    ts = tables(page[a:b]) if 0 <= a < b else []
    when = theme = None
    slots, best = [], {}
    for t in ts:
        head = [plain(c).strip() for c in t[0]] if t else []
        if head[:1] == ['審査期間']:
            when = period(plain(t[0][1]).replace('(', '（').replace(')', '）'))
        elif head == ['お題'] and len(t) > 1:
            theme = plain(t[1][0]).strip()
        elif head == ['テーマ', '部位', '装備'] and not slots:
            slots = [[plain(c[1]).strip(), plain(c[0]).strip(), [x for x in (plain(i).strip() for i in re.split(r'<br\s*/?>', c[2])) if x]] for c in t[1:] if len(c) == 3]
        elif head[:1] == ['部位'] and len(head) == 2:
            for c in t[1:]:
                m = re.search(r'<b\b[^>]*>(.*?)</b>', c[1], re.S) if len(c) == 2 else None
                tag = re.search(r'a-label-tag[^>]*>(.*?)</span>', c[1], re.S) if m else None
                if m:
                    best[plain(c[0]).strip()] = plain(m[1]).strip(), HOW.get(plain(tag[1]).strip(), '') if tag else ''
    if not when or not theme or not slots:
        raise RuntimeError('Game8 화면 구조가 바뀜')
    src = [theme, slots, best]
    key = hashlib.sha1(json.dumps([when, src], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
    if (old or {}).get('key') == key:
        return old
    part('한국어 아이템 이름', ko, 'Item')
    ask = {(ja, SLOT.get(p, (p, 0))[1]) for p, _, names in slots for ja in names + ([best[p][0]] if p in best else [])}
    with ThreadPoolExecutor(6) as pool:
        found = dict(zip(ask, pool.map(lambda a: ko_items(*a), ask)))
    out = []
    for p, hint, names in slots:
        name, cat = SLOT.get(p, (p, 0))
        items, (pick, how) = [], best.get(p, ('', ''))
        for ja in names:
            for x in found[ja, cat]:
                if x not in items:
                    items.append(x)
        # 추천 장비는 맨 앞에 두고 입수 방법을 붙임
        if pick:
            mine = found[pick, cat]
            items = [[*x, how or '추천'] for x in mine] + [x for x in items if x not in mine]
        out.append([name, ko_word('FashionCheckThemeCategory', hint), items])
    return {'start': when[0], 'end': when[1], 'theme': ko_word('FashionCheckWeeklyTheme', theme), 'slots': out, 'link': G8, 'key': '' if missed else key}


def main():
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    new = {'asof': NOW.strftime('%Y-%m-%d'), 'own': old.get('own', {}), 'new': dict(old.get('new', {})), 'ev': old.get('ev', [])}
    cid = os.environ.get('CHAR_ID', '').strip()
    if cid:
        new['own'] = part('보유 목록', owned, cid, new['own']) or new['own']
    else:
        print('::warning::CHAR_ID가 없어 보유 목록은 건너뜀')
    for k in KINDS[:-1]:
        rows = part('새 항목 ' + k, new_rows, k)
        if rows is not None:
            new['new'][k] = rows
    ev = part('이벤트', events)
    if ev is not None:
        now = NOW.strftime('%Y-%m-%d %H:%M')
        merged = {e[0]: e for e in new['ev'] + ev[::-1]}
        new['ev'] = [e for e in merged.values() if e[2] >= now]
    fc = part('패션체크', fashion, old.get('fc')) or old.get('fc')
    if fc:
        new['fc'] = fc
    # 처음 실패한 날을 적어 두어, 며칠 이어지면 홈페이지가 주인에게 알림
    new['fail'] = {k: old.get('fail', {}).get(k, new['asof']) for k in failed}
    OUT.write_text(json.dumps(new, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print({k: len(v) for k, v in new['own'].items()}, {k: len(v) for k, v in new['new'].items()}, '이벤트', len(new['ev']), '실패', failed)
    if len(failed) >= 5:
        sys.exit('여러 곳을 갱신하지 못함')


if __name__ == '__main__':
    main()
