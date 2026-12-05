# -*- coding: utf-8 -*-
"""런웨이 — AI에게 건네는 드로잉 규칙 (1관 · 규칙으로 그리는 캐릭터 공통 장).

python3 build/runway.py
  - build/runway_series.json 을 읽어 runway.html 을 만든다(그림이 없으면 '그림 준비 중' 자리).
  - docs/RUNWAY_RULES.md · docs/runway_rules.json · docs/runway_jobs.jsonl(그림 요청문 원본)을 다시 쓴다.
  - index.html · practice/index.html 에 런웨이 바로가기를 넣는다(이미 있으면 바꾼다).
페이지에 실린 프롬프트 = 그림을 실제로 만든 프롬프트(docs/runway_jobs.jsonl)와 같은 함수에서 나온다.
build.py 로 목차를 다시 만들었다면 이 스크립트를 한 번 더 돌린다.
"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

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


def has_img(key):
    return os.path.exists(os.path.join(ROOT, "assets", "img", key + ".webp"))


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
    return D.get("judging", {}).get(st, {}).get(m)


def score(st, m):
    j = marks(st, m)
    if not j:
        return None
    vals = j.get("rules", []) + [j.get("fixed"), j.get("base")]
    if any(v not in MARK for v in vals):
        return None
    return sum(MARK[v][2] for v in vals)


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
html:lang(zh) body,html:lang(ja) body{word-break:normal;line-break:strict}body{overflow-wrap:anywhere}
footer{border-top:1px solid var(--rule);padding:24px 0 40px;font-size:14px;color:var(--muted)}
"""

JS = """
document.querySelectorAll('.cp').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.t).innerText;
var done=function(){b.textContent='복사했습니다';setTimeout(function(){b.textContent='복사'},1500)};
if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,function(){})}else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}})});
"""



from runway_ui import LANGS, LANG_LABEL, NAMES, U, BASE, FIXED
TRS = {}
_tp = os.path.join(ROOT, "build", "runway_i18n.json")
if os.path.exists(_tp):
    TRS = json.load(open(_tp, encoding="utf-8"))


class Page:
    def __init__(self, lang):
        self.l = lang
        self.u = U[lang]
        self.n = NAMES[lang]
        self.c = TRS.get(lang, {}) if lang != "ko" else {}

    def t(self, k, **kw):
        base = dict(self.n)
        base.update(short=self.short(), theme=self.C("theme", D["theme"]), stage=self.C("stage", D["stage"]))
        base.update(kw)
        return self.u[k].format(**base)

    def C(self, k, ko):
        v = self.c.get(k)
        return v if v else ko

    def short(self):
        return self.C("short", D["short"])

    def rule(self, m, i):
        r = (self.c.get("rules") or {}).get(m)
        return r[i] if r else D["rules"][m][i][0]

    def outfit(self, m):
        return (self.c.get("outfit") or {}).get(m) or D["outfit_ko"][m]

    def part_name(self, i):
        p = self.c.get("parts")
        return p[i] if p else D["parts"][i][1]

    def href(self, f):
        if self.l == "ko":
            return f
        b, ext = os.path.splitext(f)
        alt = f"{b}.{self.l}{ext}"
        return alt if os.path.exists(os.path.join(ROOT, alt)) else f

    def fname(self):
        return "runway.html" if self.l == "ko" else f"runway.{self.l}.html"


def face(P, k, size=56):
    f = FACE.get(k, f"{k}_e13")
    return f'<img class="fc" src="assets/chars/{f}.webp" alt="{E(P.n[k])}" width="{size}" height="{size}" loading="lazy">'


def say(P, k, text):
    return f'<div class="say">{face(P, k, 44)}<p><b>{E(P.n[k])}</b> {text}</p></div>'


def art(P, key, alt, ar="2/3", cap=None):
    c = f"<figcaption>{cap}</figcaption>" if cap else ""
    if has_img(key):
        return f'<figure class="rw-art" data-img="{key}"><img src="assets/img/{key}.webp" alt="{E(alt)}" loading="lazy" decoding="async">{c}</figure>'
    return (f'<figure class="rw-art" data-img="{key}"><div class="ph" style="aspect-ratio:{ar}" role="img" aria-label="{E(alt)}">'
            f'<b>{E(P.u["ph"])}</b><span>{E(key)}</span></div>{c}</figure>')


def cell(P, v):
    if v in MARK:
        s = MARK[v][0]
        w = P.u[{"o": "m_o", "~": "m_t", "x": "m_x"}[v]]
        cls = {"o": "o", "~": "t", "x": "x"}[v]
        return f'<td class="mk mk-{cls}" title="{E(w)}">{s}<small>{E(w)}</small></td>'
    return f'<td class="mk mk-w" title="{E(P.u["wait"])}">—</td>'


def judge_table(P, m):
    rows = []
    labels = [P.t("rule_n", n=i + 1) for i in range(3)] + [P.u["fixed"], P.u["base_h"].split(" — ")[0]]
    fx = D["chars"][m][1] if P.l == "ko" else FIXED[P.l][m]
    texts = [P.rule(m, i) for i in range(3)] + [fx, P.u["base_txt"]]
    for i, (lab, tx) in enumerate(zip(labels, texts)):
        c = []
        for st in ("s1", "s2"):
            j = marks(st, m) or {}
            v = (j.get("rules", [None] * 3) + [j.get("fixed"), j.get("base")])[i] if j else None
            c.append(cell(P, v))
        rows.append(f"<tr><th>{E(lab)}</th><td class='rt'>{E(tx)}</td>{''.join(c)}</tr>")
    tot = []
    for st in ("s1", "s2"):
        sc = score(st, m)
        tot.append(f"<td class='mk'><b>{sc}</b>/10</td>" if sc is not None else f"<td class='mk mk-w'>{E(P.u['wait_score'])}</td>")
    rows.append(f"<tr class='tot'><th>{E(P.u['total'])}</th><td class='rt'>{E(P.u['scoring'])}</td>{''.join(tot)}</tr>")
    return (f'<div class="tbl"><table class="judge"><caption>{face(P, m, 28)} {E(P.t("tbl_cap", name=P.n[m]))}</caption>'
            f'<thead><tr><th></th><th>{E(P.u["col_line"])}</th><th>{E(P.u["set1"])}</th><th>{E(P.u["set2"])}</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>')


def prompt_box(P, pid, title, text):
    return (f'<details class="pr"><summary>{E(title)}</summary><pre id="{pid}">{E(text)}</pre>'
            f'<button class="cp" type="button" data-t="{pid}">{E(P.u["copy"])}</button></details>')


def lang_menu(P):
    items = []
    for l in LANGS:
        f = "runway.html" if l == "ko" else f"runway.{l}.html"
        cur = ' aria-current="true" style="font-weight:700"' if l == P.l else ""
        items.append(f'<a href="{f}" hreflang="{l}"{cur}>{LANG_LABEL[l]}</a>')
    return '<span class="lm">' + " ".join(items) + "</span>"


def build_page(lang="ko"):
    P = Page(lang)
    S = D
    N = P.n
    part_links = " · ".join(f'<a href="{P.href(f)}">{E(P.part_name(i))}</a>' for i, (f, _) in enumerate(S["parts"]))
    o = []
    o.append(f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(P.u['title'])} · {E(P.short())}</title>
<meta name="description" content="{E(P.t('desc'))}">
<meta property="og:title" content="{E(P.u['title'])} · {E(P.short())}">
<meta property="og:image" content="assets/img/runway_cover.webp">
{''.join(f'<link rel="alternate" hreflang="{l}" href="{"runway.html" if l == "ko" else f"runway.{l}.html"}">' for l in LANGS)}
<style>{CSS}.lm{{margin-left:auto;display:flex;gap:8px;font-size:13px}}</style></head><body>
<nav class="rw"><div class="in"><a class="brand" href="{P.href('index.html')}">{E(P.u['nav_toc'])}</a><a href="#summary">{E(P.u['nav_sum'])}</a><a href="#cards">{E(P.u['nav_cards'])}</a><a href="#set1">{E(P.u['nav_s1'])}</a><a href="#judge">{E(P.u['nav_judge'])}</a><a href="#set2">{E(P.u['nav_s2'])}</a><a href="#final">{E(P.u['nav_final'])}</a><a href="#closing">{E(P.u['nav_close'])}</a>{lang_menu(P)}</div></nav>
<div class="cover">{art(P, 'runway_cover', P.t('cover_alt'), '16/9')}</div>
<header class="hero"><div class="wrap"><span class="kicker">{E(P.u['kicker'])}</span>
<h1>{E(P.u['title'])}</h1>
<p class="lead">{P.t('lead', short=E(P.short()), theme=E(P.C('theme', S['theme'])))}</p>
<p class="byline">{E(P.u['by'])} · <a href="https://adminmrobo.github.io/who_am_i/who_am_i.html">{E(P.u['about'])}</a> · {DATE} · v{VERSION}</p></div></header>""")

    o.append(f"""<section id="summary"><div class="wrap"><div class="three"><h2>{E(P.u['sum_h'])}</h2><ul>
<li>{P.u['sum1']}</li><li>{P.u['sum2']}</li><li>{P.u['sum3']}</li></ul>
<p class="gloss">{P.t('gloss')}</p></div></div></section>""")

    o.append(f"""<section id="stage"><div class="wrap"><h2>{E(P.t('stage_h'))}</h2>
{say(P, 'doctor', P.t('d_doc', short=E(P.short())))}
{say(P, 'haru', P.u['d_haru'])}{say(P, 'sia', P.u['d_sia'])}{say(P, 'moa', P.u['d_moa'])}
{say(P, 'teacher', P.u['d_teacher'])}{say(P, 'jupanbot', P.u['d_jup'])}{say(P, 'fruitfly', P.u['d_fly'])}
</div></section>""")

    cards = []
    for m in MODELS:
        fx = S["chars"][m][1] if lang == "ko" else FIXED[lang][m]
        lis = "".join(f'<li>{E(P.rule(m, i))}<span class="en">{E(r[1])}</span></li>' for i, r in enumerate(S["rules"][m]))
        cards.append(f"""<article class="rcard {m}"><header>{face(P, m)}<div><b>{E(P.t('card', name=N[m], role=P.u['role_' + m]))}</b><small>{E(P.u['sub_' + m])} · {E(P.u['outfit'])}: {E(P.outfit(m))}</small></div></header>
<ol>{lis}</ol><p class="src">{E(P.u['fixed'])}: {E(fx)}</p></article>""")
    bl = [b[0] for b in S["baseline"]] if lang == "ko" else BASE[lang]
    o.append(f"""<section id="cards"><div class="wrap"><h2>{E(P.u['cards_h'])}</h2>
<p>{P.t('cards_p', parts=part_links)}</p>
<div class="cards">{''.join(cards)}</div>
<div class="panel"><b>{E(P.u['base_h'])}</b><ol>{''.join(f'<li>{E(b)}</li>' for b in bl)}</ol></div></div></section>""")

    def gallery(st):
        figs = []
        for m in MODELS:
            act = (P.c.get("actual") or {}).get(f"{st}_{m}") if lang != "ko" else (S.get("actual") or {}).get(f"{st}_{m}")
            sname = P.u["set_" + st]
            cap = f"<b>{E(N[m])}</b> · {E(sname)}" + (f" — {E(act)}" if act else "")
            figs.append(art(P, f"runway_{st}_{m}", P.t("img_alt", name=N[m], outfit=P.outfit(m), set=sname), "2/3", cap))
        return f'<div class="gal">{"".join(figs)}</div>'

    def prompts(st):
        return "".join(prompt_box(P, f"p_{st}_{m}", P.t("p_title", name=N[m], set=P.u["set" + st[1]]), prompt(m, st)) for m in MODELS)

    o.append(f"""<section id="set1"><div class="wrap"><h2>{E(P.u['s1_h'])}</h2><p>{E(P.u['s1_p'])}</p>
{gallery('s1')}{prompts('s1')}</div></section>""")

    cmts = (S.get("comments") or {}) if lang == "ko" else (P.c.get("comments") or {})

    def cm(k, role):
        t = cmts.get(k)
        return say(P, k, f"<i>{E(P.u[role])}</i> — " + (E(t) if t else E(P.u["no_comment"])))
    o.append(f"""<section id="judge"><div class="wrap"><h2>{E(P.u['judge_h'])}</h2><p>{E(P.t('judge_p'))}</p>
<div class="tbls">{''.join(judge_table(P, m) for m in MODELS)}</div>
{cm('x1', 'j_x1')}{cm('x2', 'j_x2')}{cm('x3', 'j_x3')}{cm('teacher', 'j_teacher')}
<div class="limit">{P.u['limit']}</div></div></section>""")

    weak = P.c.get("weak") or S["weak"]
    o.append(f"""<section id="set2"><div class="wrap"><h2>{E(P.u['s2_h'])}</h2>
{say(P, 'teacher', E(P.u['s2_teacher']))}
<div class="panel"><ol>{''.join(f'<li>{E(w)}</li>' for w in weak)}<li>{E(P.u['s2_last'])}</li></ol></div>
<p>{E(P.u['s2_p'])}</p>{gallery('s2')}{prompts('s2')}</div></section>""")

    fin = []
    for m in MODELS:
        f = final_of(m)
        st = f or "s2"
        badge = (f'<span class="badge win">{E(P.t("badge_win", set=P.u["set" + f[1]]))}</span>' if f
                 else f'<span class="badge wait">{E(P.u["badge_wait"])}</span>')
        sc1, sc2 = score("s1", m), score("s2", m)
        why = P.t("why_scores", a=sc1, b=sc2) if sc1 is not None and sc2 is not None else P.u["why_wait"]
        fin.append(f'<h3>{face(P, m, 32)} {E(N[m])}{badge}</h3><p class="muted">{E(why)}</p>' +
                   prompt_box(P, f"p_final_{m}", P.t("p_final", name=N[m]), prompt(m, st)))
    o.append(f"""<section id="final"><div class="wrap"><h2>{E(P.u['final_h'])}</h2><p>{E(P.u['final_p'])}</p>
{''.join(fin)}</div></section>""")

    dl_md = "docs/RUNWAY_RULES.md"
    o.append(f"""<section id="closing"><div class="wrap"><h2>{E(P.u['close_h'])}</h2>
{say(P, 'doctor', P.u['c_doc1'])}{say(P, 'jupanbot', E(P.u['c_jup']))}{say(P, 'fruitfly', E(P.u['c_fly']))}{say(P, 'doctor', E(P.u['c_doc2']))}
<div class="panel"><b>{E(P.u['steps_h'])}</b><ol><li>{P.u['step1']}</li><li>{E(P.u['step2'])}</li><li>{P.u['step3']}</li><li>{E(P.u['step4'])}</li></ol>
<p>{E(P.u['dl'])}: <a href="docs/runway_rules.json" download>runway_rules.json</a> · <a href="{dl_md}">RUNWAY_RULES.md</a></p></div>
<div class="next"><a href="{P.href('index.html')}">{E(P.u['next_toc'])}</a><a href="{P.href('practice/index.html')}">{E(P.u['next_practice'])}</a><a href="https://adminmrobo.github.io/adminmrobo-structure_first_drawing_lab/runway_all.html">{E(P.u['next_all'])}</a></div>
</div></section>""")

    o.append(f"""<footer><div class="wrap">
<p>{P.t('foot1', parts=part_links)}</p><p>{E(P.u['foot2'])}</p>
<p>{E(P.t('foot3'))} <a href="https://github.com/adminmrobo/fruitfly-lab-expressions">fruitfly-lab-expressions</a>.</p>
<p>{E(P.u['by'])} · <a href="https://adminmrobo.github.io/who_am_i/who_am_i.html">{E(P.u['about'])}</a> · {DATE} · v{VERSION} · <a href="https://github.com/adminmrobo/{S['repo']}">{E(P.u['repo'])}</a></p>
</div></footer><script>{JS.replace("'복사했습니다'", json.dumps(P.u['copied'])).replace("'복사'", json.dumps(P.u['copy']))}</script></body></html>""")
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
 "en": ("Final chapter · Hall 1", "Runway — Drawing Rules to Hand to AI", "Haru, Sia and Moa hand their rule cards to an image AI, draw twice, get judged, and pass the final prompts to you."),
 "zh": ("最终章 · 第1馆", "T台 — 交给AI的绘画规则", "Haru、Sia、Moa把规则卡交给图像AI，画两次并接受评审，最后把定稿提示词交给你。"),
 "ja": ("最終章 · 1館共通", "ランウェイ — AIに渡す作画ルール", "ハル・シア・モアがルールカードを画像AIに渡し、2回描いて審査を受け、最終プロンプトをあなたに渡します。"),
 "uz": ("Yakuniy bob · 1-zal", "Podium — sun'iy intellektga beriladigan chizish qoidalari", "Haru, Sia va Moa qoida kartalarini rasm AI'ga beradi, ikki marta chizib baholanadi va yakuniy promptlarni sizga topshiradi."),
 "ru": ("Последняя глава · Зал 1", "Подиум — правила рисования для ИИ", "Хару, Сия и Моа передают карточки правил ИИ, рисуют дважды, проходят оценку и передают вам итоговые промпты."),
 "vi": ("Chương cuối · Sảnh 1", "Sàn diễn — Quy tắc vẽ trao cho AI", "Haru, Sia và Moa trao thẻ quy tắc cho AI tạo ảnh, vẽ hai lần, được chấm điểm rồi trao prompt cuối cùng cho bạn."),
}


def link_block(pre, lang="ko"):
    k, t, d = LINK_TX[lang]
    return (f'{LINK_START}<section id="runway-link" style="padding:24px 0"><div style="max-width:1080px;margin:0 auto;padding:0 18px">'
            f'<a href="{pre}{'runway.html' if lang == 'ko' or not os.path.exists(os.path.join(ROOT, f'runway.{lang}.html')) else f'runway.{lang}.html'}" style="display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;border:2px solid #0f8f84;border-radius:16px;padding:14px 16px;text-decoration:none;color:inherit;background:#f6fbfa">'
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
    for lg in LANGS:
        if lg != "ko" and lg not in TRS:
            continue
        open(os.path.join(ROOT, "runway.html" if lg == "ko" else f"runway.{lg}.html"), "w", encoding="utf-8").write(build_page(lg))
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
