# -*- coding: utf-8 -*-
"""런웨이 — AI에게 건네는 드로잉 규칙 (1관 · 규칙으로 그리는 캐릭터 공통 장).

python3 build/runway.py
  - build/runway_series.json 을 읽어 runway.html 을 만든다(그림이 없으면 '그림 준비 중' 자리).
  - docs/RUNWAY_RULES.md · docs/runway_rules.json · docs/runway_jobs.jsonl(그림 요청문 원본)을 다시 쓴다.
  - index.html · practice/index.html 에 런웨이 바로가기를 넣는다(이미 있으면 바꾼다).
페이지에 실린 프롬프트 = 그림을 실제로 만든 프롬프트(docs/runway_jobs.jsonl)와 같은 함수에서 나온다.
build.py 로 목차를 다시 만들었다면 이 스크립트를 한 번 더 돌린다.
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "build", "runway_series.json"), encoding="utf-8"))
E = lambda t: html.escape(str(t), quote=True)
MODELS = ["haru", "sia", "moa"]
NAME = {"haru": "하루", "sia": "시아", "moa": "모아", "doctor": "박사", "jupanbot": "주판봇", "fruitfly": "초파리",
        "x1": "X1", "x2": "X2", "x3": "X3", "teacher": "작화선생"}
FACE = {"teacher": "teacher_e01"}
MARK = {"o": ("○", "따름", 2), "~": ("△", "일부", 1), "x": ("×", "무시", 0)}
VERSION = D.get("version", "1.0")
DATE = D.get("date", "2026-12-05")


def face(k, size=56):
    f = FACE.get(k, f"{k}_e13")
    return f'<img class="fc" src="assets/chars/{f}.webp" alt="{E(NAME[k])}" width="{size}" height="{size}" loading="lazy">'


def say(k, text):
    return f'<div class="say">{face(k, 44)}<p><b>{E(NAME[k])}</b> {text}</p></div>'


def has_img(key):
    return os.path.exists(os.path.join(ROOT, "assets", "img", key + ".webp"))


def art(key, alt, ar="2/3", cap=None):
    c = f"<figcaption>{cap}</figcaption>" if cap else ""
    if has_img(key):
        return f'<figure class="rw-art" data-img="{key}"><img src="assets/img/{key}.webp" alt="{E(alt)}" loading="lazy" decoding="async">{c}</figure>'
    return (f'<figure class="rw-art" data-img="{key}"><div class="ph" style="aspect-ratio:{ar}" role="img" aria-label="{E(alt)}">'
            f'<b>그림 준비 중</b><span>{E(key)}</span></div>{c}</figure>')


# ───────────────────────── 프롬프트 (그림 요청문과 페이지가 같은 함수를 쓴다)
def prompt(m, st):
    S = D
    style = (S.get("style") or {}).get(m) or "Anime style illustration, clean line art, soft cel shading, bright colors."
    L = ["Illustration, vertical 2:3.", style,
         f"Scene: a bright white fashion runway inside a research lab ({S['stage_en']}), soft daylight, a few audience silhouettes far in the background. Framing: {S['framing']}.",
         "Character: " + S["chars"][m][2] + ".",
         "Outfit: " + S["outfit"][m] + ".",
         "Pose: " + S["pose"][m] + "."]
    rules = S["rules"][m]
    if st == "s1":
        L.append("Drawing rules:")
        L += ["- " + r[1] for r in rules]
    else:
        L.append("PRIORITY DRAWING RULES — follow each one exactly:")
        L += [f"{i + 1}. {r[2]}" for i, r in enumerate(rules)]
        L.append("Before finishing, check rules 1-3 one by one, then check the character's fixed features listed above.")
    L += [b[1] for b in S["baseline"]]
    return "\n".join(L)


def cover_prompt():
    S = D
    return "\n".join([
        "Website top cover illustration, wide 16:9.",
        "16-bit RPG pixel art, crisp pixels, limited palette, bright daytime research lab.",
        f"Layout: a white fashion runway runs from the back to the front of the room ({S['stage_en']}). Three adult women models walk on it: "
        "Haru (pink hair with exactly two round buns and one navy streak in the bangs), Sia (long jet-black hair, no accessories), "
        "Moa (ash-beige hair, white frilled headband, white ribbon over her left ear). Each holds up a small blank card.",
        "Right side: a judges' table with three small judges seen from behind and the Drawing Teacher (woman in her late thirties, dark navy bob, "
        "yellow pencil behind her right ear, gray work shirt). Left side: the Professor (adult man, dark hair with a white streak, thick eyebrows, round glasses), "
        "an abacus robot and a small fruit-fly researcher watching.",
        "Faces and hands in the central safe area. No text, letters, numbers or logos anywhere. All people are adults; no school uniforms; not resembling any famous character."])


def jobs():
    S, J = D, []
    base = ["refs/pixel_style_ref_prev_cover.png", "refs/ref_teacher_sheet.png", "refs/jupanbot_ref_genspark_v0.png",
            "refs/fruitfly_sprites_6.png", "refs/doctor_sheet.png"]
    J.append(dict(key=f"{S['sid']}_cover", size="1536x1024", refs=base, prompt=cover_prompt(), page="runway.html",
                  part="런웨이 표지", alt=f"{S['short']} 런웨이 — 세 모델이 규칙 카드를 들고 걷고, 작화선생과 평가단이 심사석에 앉아 있다",
                  repo=S["repo"], dest="runway_cover"))
    for st in ("s1", "s2"):
        for m in MODELS:
            J.append(dict(key=f"{S['sid']}_{st}_{m}", size="1024x1536",
                          refs=[f"refs/{m}_anime_base.png", f"refs/{m}_sheet.png"], prompt=prompt(m, st), page="runway.html",
                          part=f"{'1세트 규칙 그대로' if st == 's1' else '2세트 보강판'} · {NAME[m]}",
                          alt=f"{NAME[m]} — {S['outfit_ko'][m]}, {('규칙 그대로' if st == 's1' else '보강판')} 프롬프트로 그린 런웨이 그림",
                          repo=S["repo"], dest=f"runway_{st}_{m}"))
    return J


# ───────────────────────── 심사
def marks(st, m):
    j = (S_J := D.get("judging", {})).get(st, {}).get(m)
    return j


def score(st, m):
    j = marks(st, m)
    if not j:
        return None
    vals = j.get("rules", []) + [j.get("fixed"), j.get("base")]
    if any(v not in MARK for v in vals):
        return None
    return sum(MARK[v][2] for v in vals)


def cell(v):
    if v in MARK:
        s, w, _ = MARK[v]
        return f'<td class="mk mk-{ {"o": "o", "~": "t", "x": "x"}[v]}" title="{w}">{s}<small>{w}</small></td>'
    return '<td class="mk mk-w" title="심사 대기">—</td>'


def judge_table(m):
    rows = []
    labels = [f"규칙 {i + 1}" for i in range(3)] + ["고정값", "기준선"]
    texts = [r[0] for r in D["rules"][m]] + [D["chars"][m][1], "성인 · 노출 없음 · 교복 없음 · 글자 없음"]
    for i, (lab, tx) in enumerate(zip(labels, texts)):
        c = []
        for st in ("s1", "s2"):
            j = marks(st, m) or {}
            v = (j.get("rules", [None] * 3) + [j.get("fixed"), j.get("base")])[i] if j else None
            c.append(cell(v))
        rows.append(f"<tr><th>{lab}</th><td class='rt'>{E(tx)}</td>{''.join(c)}</tr>")
    tot = []
    for st in ("s1", "s2"):
        sc = score(st, m)
        tot.append(f"<td class='mk'><b>{sc}</b>/10</td>" if sc is not None else "<td class='mk mk-w'>채점 대기</td>")
    rows.append(f"<tr class='tot'><th>합계</th><td class='rt'>○ 2점 · △ 1점 · × 0점</td>{''.join(tot)}</tr>")
    return (f'<div class="tbl"><table class="judge"><caption>{face(m, 28)} {NAME[m]}의 그림</caption>'
            f'<thead><tr><th></th><th>점검 줄</th><th>1세트</th><th>2세트</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>')


def final_of(m):
    f = (D.get("final") or {}).get(m)
    return f if f in ("s1", "s2") else None


# ───────────────────────── 페이지
CSS = """
:root{--bg:#fff;--panel:#f6f8fa;--panel2:#eef2f6;--rule:#d5dbe2;--text:#16212b;--muted:#5b6874;--teal:#0f8f84;--orange:#e8731a;--navy:#1e2f6e;--blue:#2458d6;
--haru:#c42a6e;--sia:#3d3d52;--moa:#93651a;--font:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.8 var(--font);word-break:keep-all;overflow-x:hidden}
a{color:var(--blue)}.wrap{max-width:1080px;margin:0 auto;padding:0 18px}
nav.rw{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.96);border-bottom:1px solid var(--rule)}
nav.rw .in{max-width:1080px;margin:0 auto;padding:8px 18px;display:flex;gap:14px;align-items:center;overflow-x:auto;white-space:nowrap;font-size:14px}
nav.rw .brand{font-weight:700;color:var(--navy);text-decoration:none}nav.rw a{text-decoration:none}
.cover{max-width:1600px;margin:0 auto}.cover img{width:100%;display:block}.cover .rw-art img{border-radius:0;border:0}.cover .ph{border-radius:0}
header.hero{padding:20px 0 6px}.kicker{display:inline-block;font-size:13px;color:var(--teal);font-weight:700;letter-spacing:.02em}
h1{font-size:clamp(28px,4.6vw,46px);line-height:1.25;margin:6px 0 10px}h2{font-size:clamp(22px,3vw,30px);line-height:1.35;margin:0 0 10px}h3{font-size:19px;margin:18px 0 8px}
.lead{font-size:18px}.byline{color:var(--muted);font-size:14px}
section{padding:30px 0;border-top:1px solid var(--panel2)}
.three{background:var(--panel);border:1px solid var(--rule);border-radius:14px;padding:16px 18px}
.three ul{margin:0;padding-left:20px}.gloss{font-size:14px;color:var(--muted);margin-top:8px}
.say{display:flex;gap:10px;align-items:flex-start;margin:8px 0}.say p{margin:0;background:var(--panel);border-radius:12px;padding:8px 12px;flex:1}
.fc{border-radius:50%;background:var(--panel2);flex:none}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.rcard{border:2px solid var(--rule);border-radius:16px;padding:14px 16px;background:#fff}
.rcard.haru{border-color:var(--haru)}.rcard.sia{border-color:var(--sia)}.rcard.moa{border-color:var(--moa)}
.rcard header{display:flex;gap:10px;align-items:center;margin-bottom:6px}.rcard header b{font-size:18px}
.rcard header small{display:block;color:var(--muted);font-size:13px}
.rcard ol{margin:6px 0 0;padding-left:22px}.rcard li{margin:6px 0}.rcard li .en{display:block;font-size:13px;color:var(--muted);line-height:1.5}
.rcard .src{font-size:13px;margin-top:8px;color:var(--muted)}
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:700px){.gal{grid-template-columns:1fr 1fr}}@media(max-width:430px){.gal{grid-template-columns:1fr}}
.rw-art{margin:0}.rw-art img{width:100%;border-radius:12px;display:block;border:1px solid var(--rule)}
.rw-art figcaption{font-size:13px;color:var(--muted);margin-top:4px}
.ph{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;background:repeating-linear-gradient(45deg,var(--panel),var(--panel) 10px,var(--panel2) 10px,var(--panel2) 20px);border:1px dashed var(--rule);border-radius:12px;color:var(--muted);font-size:14px;width:100%}
.ph span{font-size:12px;font-family:ui-monospace,monospace}
details.pr{border:1px solid var(--rule);border-radius:12px;margin:8px 0;background:var(--panel)}
details.pr summary{cursor:pointer;padding:8px 12px;font-weight:700}
details.pr pre{margin:0;padding:10px 12px;white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.55;background:#fff;border-top:1px solid var(--rule)}
.cp{margin:6px 12px 10px;border:1px solid var(--teal);background:#fff;color:var(--teal);border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit;font-size:13px}
.tbls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:18px}
.tbl{overflow-x:auto}table.judge{border-collapse:collapse;width:100%;font-size:14px}
table.judge caption{text-align:left;font-weight:700;padding:4px 0;display:flex;gap:6px;align-items:center}
table.judge th,table.judge td{border-bottom:1px solid var(--panel2);padding:6px 6px;vertical-align:top;text-align:left}
table.judge td.rt{color:var(--muted);font-size:13px}table.judge td.mk{text-align:center;white-space:nowrap;font-size:18px}
td.mk small{display:block;font-size:11px;color:var(--muted)}.mk-o{color:var(--teal)}.mk-t{color:var(--orange)}.mk-x{color:#c9302c}.mk-w{color:var(--muted);font-size:13px!important}
tr.tot th,tr.tot td{border-top:2px solid var(--rule);font-weight:700}
.panel{background:var(--panel);border:1px solid var(--rule);border-radius:14px;padding:14px 16px;margin:10px 0}
.badge{display:inline-block;font-size:12px;border-radius:999px;padding:2px 9px;margin-left:6px;vertical-align:middle;border:1px solid}
.badge.wait{color:var(--muted);border-color:var(--rule)}.badge.win{color:#fff;background:var(--teal);border-color:var(--teal)}
.limit{border-left:4px solid var(--orange);background:#fdf1e6;padding:10px 14px;border-radius:0 12px 12px 0;margin:12px 0}
.next{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.next a{border:1px solid var(--rule);border-radius:10px;padding:8px 12px;text-decoration:none}
footer{border-top:1px solid var(--rule);padding:24px 0 40px;font-size:14px;color:var(--muted)}
"""

JS = """
document.querySelectorAll('.cp').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.t).innerText;
var done=function(){b.textContent='복사했습니다';setTimeout(function(){b.textContent='복사'},1500)};
if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,function(){})}else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}})});
"""


def prompt_box(pid, title, text):
    return (f'<details class="pr"><summary>{E(title)}</summary><pre id="{pid}">{E(text)}</pre>'
            f'<button class="cp" type="button" data-t="{pid}">복사</button></details>')


def build_page():
    S = D
    part_links = " · ".join(f'<a href="{f}">{E(n)}</a>' for f, n in S["parts"])
    o = []
    o.append(f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>런웨이 — AI에게 건네는 드로잉 규칙 · {E(S['short'])}</title>
<meta name="description" content="{E(S['short'])}에서 배운 원리를 하루·시아·모아가 규칙 카드로 AI에게 건네고, 두 번 그려 심사한 뒤 최종 프롬프트를 독자에게 넘깁니다.">
<meta property="og:title" content="런웨이 — AI에게 건네는 드로잉 규칙 · {E(S['short'])}">
<meta property="og:image" content="assets/img/runway_cover.webp">
<style>{CSS}</style></head><body>
<nav class="rw"><div class="in"><a class="brand" href="index.html">← 목차</a><a href="#summary">세 줄 요약</a><a href="#cards">규칙 카드</a><a href="#set1">1세트</a><a href="#judge">심사</a><a href="#set2">2세트</a><a href="#final">최종 선정</a><a href="#closing">여러분 차례</a></div></nav>
<div class="cover">{art('runway_cover', '런웨이 표지 — 세 모델이 규칙 카드를 들고 걷고, 작화선생과 평가단이 심사석에 앉아 있다', '16/9')}</div>
<header class="hero"><div class="wrap"><span class="kicker">1관 · 규칙으로 그리는 캐릭터 · 마지막 장</span>
<h1>런웨이 — AI에게 건네는 드로잉 규칙</h1>
<p class="lead">{E(S['short'])}에서 배운 원리({E(S['theme'])})를 하루·시아·모아가 <b>규칙 카드</b>로 묶어 그림 생성 AI에게 건넵니다. AI가 규칙을 정말 따르는지 두 번 그려 보고, 평가단과 작화선생이 심사한 뒤, 최종 프롬프트를 여러분께 넘깁니다.</p>
<p class="byline">글 · 안상선 ((주)M-Robo 대표) · <a href="https://adminmrobo.github.io/who_am_i/who_am_i.html">저자 소개</a> · {DATE} · v{VERSION}</p></div></header>""")

    o.append(f"""<section id="summary"><div class="wrap"><div class="three"><h2>처음 오신 분께 — 세 줄 요약</h2><ul>
<li><b>무엇을</b> — 이 편의 원리를 규칙 9줄(모델마다 3줄)로 줄이고, 그 규칙만 들고 AI에게 그림을 맡깁니다.</li>
<li><b>왜 알아야 하나</b> — 규칙을 알아도 AI에게 흐릿하게 말하면 AI는 놓칩니다. 어느 줄을 놓치는지 직접 확인해야 고칠 수 있습니다.</li>
<li><b>어디에 쓰나</b> — 마지막에 나오는 최종 프롬프트를 복사해 내 그림 생성 AI에 넣고, 심사표로 결과를 점검합니다.</li></ul>
<p class="gloss"><b>낱말 풀이</b> — <b>규칙 카드</b>: 모델 한 명이 맡은 규칙 3줄 · <b>1세트</b>: 규칙을 그대로 건넨 그림 · <b>2세트(보강판)</b>: 놓치기 쉬운 줄을 숫자와 결과로 고쳐 쓴 그림 · <b>고정값</b>: 인물을 알아보게 하는 바뀌지 않는 특징(하루의 번 2개 등) · <b>기준선</b>: 모든 그림에 붙는 안전 규칙 · <b>○ △ ×</b>: 따름 · 일부 · 무시</p></div></div></section>""")

    o.append(f"""<section id="stage"><div class="wrap"><h2>오늘의 무대 — {E(S['stage'])}</h2>
{say('doctor', f"오늘은 「{E(S['short'])}」에서 배운 규칙을 런웨이에 올립니다. 세 사람이 모델이 되어, 자기 규칙 카드를 AI에게 직접 건넵니다.")}
{say('haru', "저는 <b>형태</b> 카드예요. 구조와 비율, 어디에 무엇이 놓이는지를 맡았어요.")}
{say('sia', "저는 <b>표현</b> 카드. 빛과 감정, 움직임이에요.")}
{say('moa', "저는 <b>마감</b> 카드예요. 소재와 디테일, 마지막 점검까지요.")}
{say('teacher', "심사는 X1·X2·X3와 제가 맡습니다. 규칙 줄마다 따랐는지(○), 일부만 따랐는지(△), 무시했는지(×)만 봅니다.")}
{say('jupanbot', "규칙을 줬으니 AI는 다 따르겠죠! 계산 끝!")}
{say('fruitfly', "그건 그려 봐야 알지. 두 번 그려 보자 — 규칙 그대로 한 번, 놓친 곳을 고쳐서 한 번.")}
</div></section>""")

    cards = []
    for m in MODELS:
        role, sub = S["role"][m]
        lis = "".join(f'<li>{E(r[0])}<span class="en">{E(r[1])}</span></li>' for r in S["rules"][m])
        cards.append(f"""<article class="rcard {m}"><header>{face(m)}<div><b>{NAME[m]} · {role} 카드</b><small>{E(sub)} · 의상: {E(S['outfit_ko'][m])}</small></div></header>
<ol>{lis}</ol><p class="src">고정값: {E(S['chars'][m][1])}</p></article>""")
    o.append(f"""<section id="cards"><div class="wrap"><h2>규칙 카드 — 세 모델이 AI에게 건넨 9줄</h2>
<p>한 사람의 그림에는 그 사람의 카드 3줄과 고정값, 그리고 모든 그림에 붙는 기준선이 함께 들어갑니다. 원리를 다시 보려면: {part_links}</p>
<div class="cards">{''.join(cards)}</div>
<div class="panel"><b>기준선 — 모든 그림 요청 끝에 붙는 4줄</b><ol>{''.join(f'<li>{E(b[0])}</li>' for b in S['baseline'])}</ol></div></div></section>""")

    def gallery(st):
        figs = []
        for m in MODELS:
            act = (S.get("actual") or {}).get(f"{st}_{m}")
            cap = f"<b>{NAME[m]}</b> · {'규칙 그대로' if st == 's1' else '보강판'}" + (f" — {E(act)}" if act else "")
            figs.append(art(f"runway_{st}_{m}", f"{NAME[m]} — {S['outfit_ko'][m]}, {'규칙 그대로' if st == 's1' else '보강판'} 프롬프트로 그린 그림", "2/3", cap))
        return f'<div class="gal">{"".join(figs)}</div>'

    def prompts(st):
        return "".join(prompt_box(f"p_{st}_{m}", f"{NAME[m]}의 {'1세트' if st == 's1' else '2세트'} 프롬프트 (실제로 그림을 만든 문장)", prompt(m, st)) for m in MODELS)

    o.append(f"""<section id="set1"><div class="wrap"><h2>1세트 — 규칙 그대로 건네기</h2>
<p>규칙 카드의 영어 문장을 손대지 않고 그대로 넣었습니다. 첨부한 참고 그림은 인물마다 기준 전신과 설정 시트 두 장입니다.</p>
{gallery('s1')}{prompts('s1')}</div></section>""")

    J = S.get("comments") or {}
    def cm(k, role):
        t = J.get(k)
        return say(k, f"<i>{E(role)}</i> — " + (E(t) if t else "그림이 들어오면 심사평을 씁니다."))
    o.append(f"""<section id="judge"><div class="wrap"><h2>심사 — 규칙 줄마다 ○ △ ×</h2>
<p>평가단 X1·X2·X3와 작화선생이 한 장씩 보고 줄마다 판정합니다. 의견이 갈리면 작화선생이 정합니다. 두 세트를 같은 표에 놓아 어느 줄이 나아졌는지 바로 보이게 했습니다.</p>
<div class="tbls">{''.join(judge_table(m) for m in MODELS)}</div>
{cm('x1', '닮음 — 고정값이 지켜졌나')}{cm('x2', '원리 — 규칙 3줄이 그림에 보이나')}{cm('x3', '자연스러움 — 사람이 그린 듯 어색하지 않나')}{cm('teacher', '놓친 규칙 — 어디서 처음 틀렸나')}
<div class="limit"><b>주의할 점</b> — 판정은 눈으로 보고 매긴 것이라 보는 사람마다 조금씩 다를 수 있습니다. 같은 프롬프트라도 그림 생성 AI는 매번 다른 그림을 내놓습니다. 점수는 '이 한 번의 결과'에 대한 기록입니다.</div></div></section>""")

    weak = "".join(f"<li>{E(w)}</li>" for w in S["weak"])
    o.append(f"""<section id="set2"><div class="wrap"><h2>2세트 — 놓치기 쉬운 줄을 고쳐 쓴 보강판</h2>
{say('teacher', "AI가 자주 놓치는 건 낱말이 흐릿한 규칙이에요. 그래서 2세트는 이렇게 고쳤습니다.")}
<div class="panel"><ol>{weak}<li>규칙에 번호를 붙이고, 끝내기 전에 한 줄씩 확인하라는 문장을 붙였다</li></ol></div>
<p>인물·의상·자세·참고 그림은 1세트와 똑같고, 규칙 문장만 바꿨습니다.</p>
{gallery('s2')}{prompts('s2')}</div></section>""")

    fin = []
    for m in MODELS:
        f = final_of(m)
        st = f or "s2"
        badge = (f'<span class="badge win">최종 선정 · {"1세트" if f == "s1" else "2세트"}</span>' if f
                 else '<span class="badge wait">후보 · 심사 대기</span>')
        sc1, sc2 = score("s1", m), score("s2", m)
        why = (f"1세트 {sc1}점 · 2세트 {sc2}점." if sc1 is not None and sc2 is not None
               else "그림이 들어오면 두 세트의 합계를 비교해 높은 쪽을 고릅니다. 같으면 보강판(2세트)을 고릅니다. 그때까지는 보강판을 후보로 둡니다.")
        fin.append(f'<h3>{face(m, 32)} {NAME[m]}{badge}</h3><p class="muted">{E(why)}</p>' +
                   prompt_box(f"p_final_{m}", f"{NAME[m]}의 최종 프롬프트", prompt(m, st)))
    o.append(f"""<section id="final"><div class="wrap"><h2>최종 선정 — 모델마다 점수가 높은 프롬프트</h2>
<p>2세트가 늘 이기는 것은 아닙니다. 보강판이 나아지지 않았으면 그대로 적고 1세트를 고릅니다.</p>
{''.join(fin)}</div></section>""")

    o.append(f"""<section id="closing"><div class="wrap"><h2>클로징 — 이제 여러분 차례</h2>
{say('doctor', "최종 선정된 프롬프트입니다. 그대로 복사해서 여러분의 그림 생성 AI에 넣어 보세요. 인물을 바꾸고 싶으면 <b>Character</b> 줄과 고정값만 바꾸면 됩니다.")}
{say('jupanbot', "규칙 적기는 제 특기예요! 줄마다 번호를 붙이고, 숫자로 못 박을 수 있는 건 숫자로 적으세요.")}
{say('fruitfly', "그리고 꼭 확인해. 결과는 매번 달라. 심사표처럼 줄마다 ○△×를 매기고, 놓친 줄만 고쳐서 다시 그리면 돼.")}
{say('doctor', "규칙은 출발점이지 정답이 아닙니다. 무엇을 그릴지, 어디까지 받아들일지는 그리는 사람이 정합니다. 그 이야기는 2관 「AI로 그리는 캐릭터」에서 이어집니다.")}
<div class="panel"><b>직접 해 보는 순서</b><ol>
<li>위 <a href="#final">최종 프롬프트</a> 하나를 복사합니다.</li>
<li>인물의 참고 그림(기준 전신·설정 시트)이 있으면 함께 붙입니다.</li>
<li>나온 그림을 <a href="#judge">심사표</a>의 5줄(규칙 3줄 · 고정값 · 기준선)로 점검합니다.</li>
<li>×가 나온 줄만 숫자와 결과로 고쳐 다시 요청합니다. 한 번에 한 줄만 고칩니다.</li></ol>
<p>규칙 묶음 내려받기: <a href="docs/runway_rules.json" download>runway_rules.json</a> · <a href="docs/RUNWAY_RULES.md">RUNWAY_RULES.md</a></p></div>
<div class="next"><a href="index.html">← 목차로</a><a href="practice/index.html">실전 연습장</a><a href="https://adminmrobo.github.io/adminmrobo-structure_first_drawing_lab/runway_all.html">1관 통합 드로잉 규칙서 →</a></div>
</div></section>""")

    o.append(f"""<footer><div class="wrap">
<p>원리 출처: 이 편의 각 부 — {part_links}. 이 장은 그 원리를 규칙 문장으로 다시 쓴 것으로, 원자료의 그림·문장·구성은 옮기지 않았습니다.</p>
<p>그림: GPT 이미지 모델로 만든 그림(1세트·2세트는 페이지에 실린 프롬프트 그대로). 표지는 16비트 RPG풍 픽셀아트입니다. 세기·축 값 등 규칙 속 숫자는 모두 예시값입니다.</p>
<p>등장인물은 모두 성인입니다(하루·시아·모아 20대, 작화선생 30대 후반, 박사 성인 남성). 다른 작품의 캐릭터를 닮은 그림은 만들지 않습니다. 캐릭터 이름·설정·그림은 저작권자 안상선의 허락 없이 사용할 수 없습니다. 캐릭터 그림: <a href="https://github.com/adminmrobo/fruitfly-lab-expressions">fruitfly-lab-expressions</a>.</p>
<p>글 · 안상선 ((주)M-Robo 대표) · <a href="https://adminmrobo.github.io/who_am_i/who_am_i.html">저자 소개</a> · {DATE} · v{VERSION} · <a href="https://github.com/adminmrobo/{S['repo']}">저장소</a></p>
</div></footer><script>{JS}</script></body></html>""")
    return "\n".join(o)


# ───────────────────────── 문서
def as_json():
    S = D
    return dict(title=f"런웨이 — AI에게 건네는 드로잉 규칙 · {S['short']}", version=VERSION, source=f"https://adminmrobo.github.io/{S['repo']}/runway.html",
                baseline=[dict(ko=k, en=e) for k, e in S["baseline"]],
                cards={m: dict(model=NAME[m], role=S["role"][m][0], fixed=dict(ko=S["chars"][m][1], en=S["chars"][m][2]),
                               rules=[dict(ko=r[0], en=r[1], en_reinforced=r[2]) for r in S["rules"][m]],
                               final=final_of(m) or "s2 (후보)", final_prompt=prompt(m, final_of(m) or "s2")) for m in MODELS},
                judging=S.get("judging", {}), note="규칙 속 숫자는 예시값입니다.")


def as_md():
    S = D
    L = [f"# 런웨이 — AI에게 건네는 드로잉 규칙 v{VERSION}", "", f"> {S['short']} · 1관 마지막 장. 페이지: https://adminmrobo.github.io/{S['repo']}/runway.html", "",
         "## 기준선", ""] + [f"- {k}  \n  `{e}`" for k, e in S["baseline"]]
    for m in MODELS:
        L += ["", f"## {NAME[m]} · {S['role'][m][0]} 카드", "", f"고정값: {S['chars'][m][1]}", ""]
        L += [f"{i + 1}. {r[0]}  \n   1세트: `{r[1]}`  \n   2세트: `{r[2]}`" for i, r in enumerate(S["rules"][m])]
        L += ["", f"### 최종 프롬프트 ({'심사 대기 · 보강판 후보' if not final_of(m) else ('1세트' if final_of(m) == 's1' else '2세트')})", "", "```", prompt(m, final_of(m) or "s2"), "```"]
    L += ["", "규칙 속 숫자는 모두 예시값입니다."]
    return "\n".join(L) + "\n"


LINK_START, LINK_END = "<!-- runway:link -->", "<!-- /runway:link -->"


LINK_TX = {
 "ko": ("마지막 장 · 1관 공통", "런웨이 — AI에게 건네는 드로잉 규칙", "하루·시아·모아가 규칙 카드를 AI에게 건네고, 두 번 그려 심사한 뒤 최종 프롬프트를 넘깁니다."),
 "en": ("Final chapter · Hall 1", "Runway — Drawing Rules to Hand to AI", "Haru, Sia and Moa hand their rule cards to an image AI, draw twice, get judged, and pass the final prompts to you. (Korean page; translation coming)"),
 "zh": ("最终章 · 第1馆", "T台 — 交给AI的绘画规则", "小遥、希娅、莫娅把规则卡交给图像AI，画两次并接受评审，最后把定稿提示词交给你。（韩文页面，译文即将推出）"),
 "ja": ("最終章 · 1館共通", "ランウェイ — AIに渡す作画ルール", "ハル・シア・モアがルールカードを画像AIに渡し、2回描いて審査を受け、最終プロンプトをあなたに渡します。（韓国語ページ・翻訳準備中）"),
 "uz": ("Yakuniy bob · 1-zal", "Podium — sun'iy intellektga beriladigan chizish qoidalari", "Xaru, Siya va Moa qoida kartalarini rasm AI'ga beradi, ikki marta chizib baholanadi va yakuniy promptni sizga topshiradi. (Koreyscha sahifa; tarjima tayyorlanmoqda)"),
 "ru": ("Последняя глава · Зал 1", "Подиум — правила рисования для ИИ", "Хару, Сиа и Моа передают карточки правил ИИ для изображений, рисуют дважды, проходят оценку и передают вам итоговые промпты. (Страница на корейском; перевод готовится)"),
 "vi": ("Chương cuối · Sảnh 1", "Sàn diễn — Quy tắc vẽ trao cho AI", "Haru, Sia và Moa trao thẻ quy tắc cho AI tạo ảnh, vẽ hai lần, được chấm điểm rồi trao prompt cuối cùng cho bạn. (Trang tiếng Hàn; bản dịch sắp có)"),
}


def link_block(pre, lang="ko"):
    k, t, d = LINK_TX[lang]
    return (f'{LINK_START}<section id="runway-link" style="padding:24px 0"><div style="max-width:1080px;margin:0 auto;padding:0 18px">'
            f'<a href="{pre}runway.html" style="display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;border:2px solid #0f8f84;border-radius:16px;padding:14px 16px;text-decoration:none;color:inherit;background:#f6fbfa">'
            f'<span style="display:flex;gap:2px;flex:none">'
            + "".join(f'<img src="{pre}assets/chars/{c}_e13.webp" alt="" width="40" height="40" style="border-radius:50%">' for c in ("haru", "sia", "moa"))
            + '</span>'
            f'<span style="flex:1 1 220px"><small style="color:#0f8f84;font-weight:700">{k}</small><br><b style="font-size:19px">{t}</b><br>'
            f'<span style="color:#5b6874;font-size:14px">{d}</span></span></a></div></section>{LINK_END}')


def inject(path, pre, lang="ko"):
    if not os.path.exists(path):
        return False
    s = open(path, encoding="utf-8").read()
    s = re.sub(re.escape(LINK_START) + ".*?" + re.escape(LINK_END), "", s, flags=re.S)
    i = s.find("<footer")
    if i < 0:
        i = s.rfind("</body>")
    s = s[:i] + link_block(pre, lang) + "\n" + s[i:]
    open(path, "w", encoding="utf-8").write(s)
    return True


def main():
    open(os.path.join(ROOT, "runway.html"), "w", encoding="utf-8").write(build_page())
    os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
    json.dump(as_json(), open(os.path.join(ROOT, "docs", "runway_rules.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(ROOT, "docs", "RUNWAY_RULES.md"), "w", encoding="utf-8").write(as_md())
    with open(os.path.join(ROOT, "docs", "runway_jobs.jsonl"), "w", encoding="utf-8") as f:
        for j in jobs():
            f.write(json.dumps(j, ensure_ascii=False) + "\n")
    a = inject(os.path.join(ROOT, "index.html"), "")
    b = inject(os.path.join(ROOT, "practice", "index.html"), "../")
    for lg in ("en", "zh", "ja", "uz", "ru", "vi"):
        inject(os.path.join(ROOT, f"index.{lg}.html"), "", lg)
        inject(os.path.join(ROOT, "practice", f"index.{lg}.html"), "../", lg)
    n = sum(has_img(k) for k in ["runway_cover"] + [f"runway_{s}_{m}" for s in ("s1", "s2") for m in MODELS])
    print(f"runway.html built · images {n}/7 · links index={a} practice={b}")


if __name__ == "__main__":
    main()
