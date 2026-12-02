"""Builds echo/echo-families.pdf: the write-up of the echo families (definitions, the carry law,
the depth theorem with its proof, the rules that follow, and the counts).

  python echo_pdf.py

Numbers in the tables are read from echo_census.json, echo_general.json and the two level scans,
so the PDF cannot drift from the computations.
"""
import json, os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether

HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda name: json.load(open(os.path.join(HERE, name)))
CEN, GEN, S16, S21 = J("echo_census.json"), J("echo_general.json"), J("echo_level_scan.json"), J("echo_level_scan_21.json")
F = "C:/Windows/Fonts/"
pdfmetrics.registerFont(TTFont("Body", F + "times.ttf")); pdfmetrics.registerFont(TTFont("Body-B", F + "timesbd.ttf"))
pdfmetrics.registerFont(TTFont("Body-I", F + "timesi.ttf")); pdfmetrics.registerFont(TTFont("Body-BI", F + "timesbi.ttf"))
pdfmetrics.registerFont(TTFont("Mono", F + "consola.ttf"))
pdfmetrics.registerFontFamily("Body", normal="Body", bold="Body-B", italic="Body-I", boldItalic="Body-BI")

INK = colors.HexColor("#1b1830"); MUTE = colors.HexColor("#5b5672"); RULE = colors.HexColor("#c9c4dc")
body = ParagraphStyle("body", fontName="Body", fontSize=10.6, leading=14.6, textColor=INK, alignment=TA_JUSTIFY, spaceAfter=6)
left = ParagraphStyle("left", parent=body, alignment=0)
h1 = ParagraphStyle("h1", fontName="Body-B", fontSize=14, leading=18, textColor=INK, spaceBefore=12, spaceAfter=6)
title = ParagraphStyle("title", fontName="Body-B", fontSize=23, leading=27, textColor=INK, spaceAfter=4)
sub = ParagraphStyle("sub", fontName="Body-I", fontSize=13, leading=17, textColor=MUTE, spaceAfter=10)
small = ParagraphStyle("small", parent=left, fontSize=9, leading=12, textColor=MUTE)
disp = ParagraphStyle("disp", parent=left, leftIndent=22, spaceBefore=2, spaceAfter=8)
stmt = ParagraphStyle("stmt", parent=body, leftIndent=10, rightIndent=6, borderPadding=(6, 8, 6, 8), backColor=colors.HexColor("#f2f0f7"), spaceBefore=6, spaceAfter=10)
cell = ParagraphStyle("cell", parent=left, fontSize=9.6, leading=12.4, spaceAfter=0)
cellb = ParagraphStyle("cellb", parent=cell, fontName="Body-B")
mono = ParagraphStyle("mono", fontName="Mono", fontSize=8.6, leading=11.6, textColor=INK, spaceAfter=6)

fmt = lambda n: format(n, ",")
def tidy(t):                      # smaller, less extreme subscripts and superscripts than the defaults
    return t.replace("<sub>", '<sub rise="2.2" size="7.4">').replace("<super>", '<super rise="4.2" size="7.4">')
P = lambda t, s=body: Paragraph(tidy(t), s)

def table(rows, widths, head=True):
    data = [[Paragraph(tidy(str(c)), cellb if (head and i == 0) else cell) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=widths, hAlign="LEFT", repeatRows=1 if head else 0)
    st = [("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.4, RULE), ("TOPPADDING", (0, 0), (-1, -1), 3.5),
          ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 8)]
    if head: st.append(("LINEBELOW", (0, 0), (-1, 0), 0.9, INK))
    t.setStyle(TableStyle(st)); return t

S = []
S += [P("Echo families", title), P("Which repeated bit patterns give level decimal digits", sub),
      P("Sebastian Richard Hagemeyer", ParagraphStyle("author", parent=left, fontSize=11.5, leading=15, spaceAfter=2)),
      P("2 December 2026. Companion to the page at sebastianhagemeyer.github.io/showcase/echo/", small), Spacer(1, 6)]

S += [P("1. In brief", h1),
      P("Take a whole number <i>k</i>, write it in binary, and repeat those bits for ever. Reading off the first <i>n</i> bits gives a number "
        "<i>r</i>(<i>n</i>). The sequence <i>r</i>(1), <i>r</i>(2), <i>r</i>(3), ... is the <b>family</b> of <i>k</i>. For <i>k</i> = 9, which is 1001 in "
        "binary, the family is 1, 2, 4, 9, 19, 38, 76, 153, 307, ..."),
      P("Fix a decimal place (the last digit, the second-last, and so on) and ask how often each digit from 0 to 9 appears there along the family. "
        "Because the bits repeat, the answer is an exact fraction. For most <i>k</i> every place is uneven. Each place is closer to level than the "
        "one before, but none is level. This note calls that an <b>echo</b>. For some <i>k</i> the echo stops after a few places, and for a few "
        "<i>k</i> every place is exactly level."),
      P("The findings:"),
      P("<b>(a) The carry law.</b> When a number is doubled, a digit of the result is even unless the digit on its right was 5 or more. So the share "
        "of even digits at one place equals the share of digits 0 to 4 at the place on its right. An echo is a lopsided carry handed up the number.", disp),
      P("<b>(b) One number decides.</b> Every family has a depth <i>w</i>, read off from its block of bits, and a single balance <i>D</i>. Past place "
        "<i>w</i> the family is level in every place when <i>D</i> = 0, and echoes for ever when it is not, each place exactly five times closer to "
        "level than the one before.", disp),
      P("<b>(c) Two everyday cases.</b> If neither the block's length nor its value is a multiple of 5, there is no echo after the last digit exactly "
        "when the last digit is 0 to 4 half the time. If the block's length is a multiple of 4 and its value is not a multiple of 5, there is no echo "
        "anywhere exactly when half its bits are ones.", disp),
      P("<b>(d) Counts.</b> Of the numbers from 1 to %s, %s have no echo anywhere, %s are level after the last digit, and %s echo. The theorem was "
        "checked against every one of them with no exception." % (fmt(CEN["top"]), fmt(CEN["cats"][0]["count"]), fmt(CEN["cats"][1]["count"]), fmt(CEN["cats"][6]["count"])), disp),
      P("Everything here was found by experiment first and proved afterwards. The proofs use only standard facts, chiefly that 2 is a primitive root "
        "modulo every power of 5. I do not claim the mathematics is new. I could not find these statements written down, and the list of numbers "
        "with no echo anywhere is not in the OEIS at the time of writing.")]

S += [P("2. Definitions", h1),
      P("Let <i>k</i> &ge; 1 have binary digits <i>b</i><sub>1</sub><i>b</i><sub>2</sub>...<i>b</i><sub><i>m</i></sub> with <i>b</i><sub>1</sub> = 1, and let "
        "<i>W</i> be the infinite word obtained by repeating them. Define <i>r</i>(0) = 0 and <i>r</i>(<i>n</i>+1) = 2<i>r</i>(<i>n</i>) + <i>W</i><sub><i>n</i>+1</sub>, "
        "so that <i>r</i>(<i>n</i>) is the number whose binary digits are the first <i>n</i> letters of <i>W</i>. Equivalently"),
      P("<i>r</i>(<i>n</i>) = floor( <i>k</i> &middot; 2<super><i>n</i></super> / (2<super><i>m</i></super> &minus; 1) ).", disp),
      P("The <b>block</b> is the shortest word whose repetition is <i>W</i>. Write <i>L</i> for its length and <i>P</i> for its value. For <i>k</i> = 153 = "
        "10011001 the block is 1001, so <i>L</i> = 4 and <i>P</i> = 9, and 153 has the same family as 9. In general <i>r</i>(<i>n</i>) = "
        "floor(<i>P</i> &middot; 2<super><i>n</i></super> / (2<super><i>L</i></super> &minus; 1))."),
      P("For <i>j</i> &ge; 1 let <i>d<sub>j</sub></i>(<i>n</i>) be the <i>j</i>-th decimal digit of <i>r</i>(<i>n</i>) counted from the right. The sequence "
        "<i>r</i>(<i>n</i>) mod 10<super><i>j</i></super> is periodic for <i>n</i> &ge; <i>j</i>, so each digit <i>d</i> has an exact frequency "
        "<i>f<sub>j</sub></i>(<i>d</i>) at place <i>j</i>. Place <i>j</i> is <b>level</b> if <i>f<sub>j</sub></i>(<i>d</i>) = 1/10 for all ten digits. "
        "The family has <b>no echo past place <i>t</i></b> if every place <i>j</i> &gt; <i>t</i> is level, and <b>no echo anywhere</b> if every place is level. "
        "Write <i>v</i><sub>5</sub>(<i>x</i>) for the number of times 5 divides <i>x</i>.")]

S += [P("3. The carry law", h1),
      P("<b>Lemma 1.</b> For all <i>n</i> &ge; 0 and <i>j</i> &ge; 1, the digit <i>d</i><sub><i>j</i>+1</sub>(<i>n</i>+1) is even exactly when "
        "<i>d<sub>j</sub></i>(<i>n</i>) &le; 4. Hence the frequency of even digits at place <i>j</i>+1 equals the frequency of the digits 0 to 4 at place <i>j</i>.", stmt),
      P("<i>Proof.</i> Write <i>r</i>(<i>n</i>) = 10<super><i>j</i></super><i>A</i> + 10<super><i>j</i>&minus;1</super><i>d</i> + <i>B</i> with 0 &le; <i>B</i> &lt; "
        "10<super><i>j</i>&minus;1</super> and <i>d</i> = <i>d<sub>j</sub></i>(<i>n</i>). Then <i>r</i>(<i>n</i>+1) = 2 &middot; 10<super><i>j</i></super><i>A</i> + "
        "10<super><i>j</i>&minus;1</super> &middot; 2<i>d</i> + (2<i>B</i> + <i>W</i><sub><i>n</i>+1</sub>). The last bracket is below 2 &middot; 10<super><i>j</i>&minus;1</super>, "
        "so it sends a carry <i>c</i> of 0 or 1 into place <i>j</i>, which then holds 2<i>d</i> + <i>c</i>. That sends a carry into place <i>j</i>+1 exactly when "
        "2<i>d</i> + <i>c</i> &ge; 10, which is exactly when <i>d</i> &ge; 5. Place <i>j</i>+1 holds the last digit of 2<i>A</i> plus that carry, so it is odd exactly "
        "when <i>d</i> &ge; 5. Averaging over one period gives the statement about frequencies. &#9632;")]

S += [P("4. The depth and the main theorem", h1),
      P("The <b>depth</b> of the family is"),
      P("<i>w</i> = <i>v</i><sub>5</sub>(<i>P</i>) if 4 divides <i>L</i>, &nbsp;&nbsp; and &nbsp;&nbsp; <i>w</i> = <i>v</i><sub>5</sub>(<i>P</i>) + 1 + <i>v</i><sub>5</sub>(<i>L</i>) otherwise.", disp),
      P("The <b>balance</b> <i>D</i> is the frequency, along the family, of the event <i>r</i>(<i>n</i>) mod 2 &middot; 5<super><i>w</i></super> &lt; 5<super><i>w</i></super>, minus 1/2. "
        "For <i>w</i> = 0 the event is \"<i>r</i>(<i>n</i>) is even\", so <i>D</i> = (zeros &minus; ones) / 2<i>L</i>, counting the bits of the block. For <i>w</i> = 1 the event is "
        "\"the last digit is 0 to 4\"."),
      P("<b>Theorem.</b> For every place <i>j</i> &gt; <i>w</i> and every digit <i>d</i>,<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;<i>f<sub>j</sub></i>(<i>d</i>) = 1/10 + (&minus;1)<super><i>d</i></super> &middot; <i>D</i> / 5<super><i>j</i>&minus;<i>w</i></super>.<br/>"
        "So past place <i>w</i> the five even digits are equally common, the five odd digits are equally common, every place is level when <i>D</i> = 0, "
        "and when <i>D</i> &ne; 0 every place is uneven with the unevenness shrinking by a factor of exactly 5 per place.", stmt),
      P("<i>Proof.</i> Let <i>M</i> = 2<super><i>L</i></super> &minus; 1 and write <i>P</i>/<i>M</i> = <i>p</i>/<i>q</i> in lowest terms. Then "
        "<i>r</i>(<i>n</i>) = (<i>p</i> &middot; 2<super><i>n</i></super> &minus; &rho;)/<i>q</i>, where &rho; = <i>p</i> &middot; 2<super><i>n</i></super> mod <i>q</i> "
        "depends only on the phase <i>s</i> = <i>n</i> mod <i>L</i>. Fix a place <i>j</i> &gt; <i>w</i> and a phase <i>s</i>, and let <i>n</i> run through the "
        "numbers &ge; <i>j</i> in that phase."),
      P("<i>Step 1, the power of 2.</i> Since <i>q</i> is odd and <i>n</i> &ge; <i>j</i>, <i>r</i>(<i>n</i>) &equiv; &minus;&rho;/<i>q</i> (mod 2<super><i>j</i></super>). "
        "So <i>r</i>(<i>n</i>) mod 2<super><i>j</i></super> is constant on the phase."),
      P("<i>Step 2, the power of 5.</i> Put <i>e</i> = <i>v</i><sub>5</sub>(<i>q</i>), <i>a</i> = <i>v</i><sub>5</sub>(<i>p</i>) and <i>c</i> = <i>v</i><sub>5</sub>(<i>L</i>). "
        "At most one of <i>e</i>, <i>a</i> is non-zero. Since 5 divides 2<super><i>L</i></super> &minus; 1 exactly when 4 divides <i>L</i>, and then "
        "<i>v</i><sub>5</sub>(<i>M</i>) = 1 + <i>c</i>, the depth is <i>w</i> = <i>a</i> + <i>c</i> + 1 &minus; <i>e</i> in both cases. Let <i>K</i> = <i>j</i> + <i>e</i>. "
        "Because 2 is a primitive root modulo 5<super><i>K</i></super>, the residue 2<super><i>n</i></super> mod 5<super><i>K</i></super> is fixed by "
        "<i>n</i> mod 4 &middot; 5<super><i>K</i>&minus;1</super>, and as <i>n</i> runs through the phase that residue of <i>n</i> runs evenly through the class of "
        "<i>s</i> modulo gcd(<i>L</i>, 4 &middot; 5<super><i>K</i>&minus;1</super>) = gcd(<i>L</i>, 4) &middot; 5<super><i>c</i></super> (here <i>K</i> &minus; 1 &ge; <i>c</i> because <i>j</i> &gt; <i>w</i>). The units congruent to 1 "
        "modulo 5<super><i>c</i>+1</super> are exactly the powers of 2 with exponent a multiple of 4 &middot; 5<super><i>c</i></super>. So 2<super><i>n</i></super> runs "
        "evenly over the numbers <i>u</i> = <i>u</i><sub>0</sub> + 5<super><i>c</i>+1</super><i>v</i>, where <i>u</i><sub>0</sub> comes from a fixed set of 4/gcd(<i>L</i>, 4) "
        "units and <i>v</i> is free. Substituting, with <i>q</i> = 5<super><i>e</i></super><i>q'</i>,"),
      P("<i>r</i>(<i>n</i>) &equiv; (1/<i>q'</i>) &middot; [ (<i>p</i><i>u</i><sub>0</sub> &minus; &rho;)/5<super><i>e</i></super> + (<i>p</i>/5<super><i>a</i></super>) &middot; 5<super><i>w</i></super> &middot; <i>v</i> ] "
        "&nbsp;&nbsp;(mod 5<super><i>j</i></super>).", disp),
      P("The coefficient of 5<super><i>w</i></super><i>v</i> is a unit. So, given the phase and the residue of <i>r</i>(<i>n</i>) modulo 5<super><i>w</i></super>, the residue "
        "of <i>r</i>(<i>n</i>) modulo 5<super><i>j</i></super> is spread evenly over all 5<super><i>j</i>&minus;<i>w</i></super> possibilities."),
      P("<i>Step 3, counting.</i> By Steps 1 and 2, given the phase and <i>c</i><sub>0</sub> = <i>r</i>(<i>n</i>) mod <i>S</i>, where <i>S</i> = 2<super><i>j</i></super> &middot; "
        "5<super><i>w</i></super>, the number <i>r</i>(<i>n</i>) mod 10<super><i>j</i></super> is spread evenly over the 5<super><i>j</i>&minus;<i>w</i></super> numbers below "
        "10<super><i>j</i></super> that are congruent to <i>c</i><sub>0</sub> modulo <i>S</i>. These are evenly spaced, <i>S</i> apart. Those with <i>j</i>-th digit <i>d</i> "
        "lie in an interval of length 10<super><i>j</i>&minus;1</super> = (<i>m</i> + 1/2)<i>S</i>, where 5<super><i>j</i>&minus;1&minus;<i>w</i></super> = 2<i>m</i> + 1. "
        "So the interval holds <i>m</i> or <i>m</i> + 1 of them, and it holds <i>m</i> + 1 exactly when (<i>c</i><sub>0</sub> &minus; <i>d</i> &middot; 10<super><i>j</i>&minus;1</super>) mod <i>S</i> "
        "&lt; <i>S</i>/2. As <i>d</i> &middot; 10<super><i>j</i>&minus;1</super> is congruent to 0 or <i>S</i>/2 modulo <i>S</i> according as <i>d</i> is even or odd, an even digit "
        "gets the extra one exactly when <i>c</i><sub>0</sub> &lt; <i>S</i>/2, and an odd digit exactly when <i>c</i><sub>0</sub> &ge; <i>S</i>/2."),
      P("<i>Step 4, looking back.</i> Dropping the last <i>j</i> &minus; 1 bits of <i>r</i>(<i>n</i>) gives <i>r</i>(<i>n</i> &minus; <i>j</i> + 1). So "
        "floor(<i>c</i><sub>0</sub> / 2<super><i>j</i>&minus;1</super>) = <i>r</i>(<i>n</i> &minus; <i>j</i> + 1) mod 2 &middot; 5<super><i>w</i></super>, and "
        "<i>c</i><sub>0</sub> &lt; <i>S</i>/2 exactly when that is below 5<super><i>w</i></super>. Along the family this happens with frequency 1/2 + <i>D</i>. Therefore "
        "<i>f<sub>j</sub></i>(<i>d</i>) = (<i>m</i> + 1/2 &plusmn; <i>D</i>) / 5<super><i>j</i>&minus;<i>w</i></super> = 1/10 &plusmn; <i>D</i>/5<super><i>j</i>&minus;<i>w</i></super>, "
        "with the plus sign for even <i>d</i>. &#9632;")]

S += [P("5. What follows", h1),
      P("<b>Rule 1 (no echo after the last digit).</b> Suppose neither <i>L</i> nor <i>P</i> is a multiple of 5. Then every place after the last is level exactly when the last "
        "digit is 0 to 4 half the time. Otherwise every place is uneven.", stmt),
      P("<i>Proof.</i> Here <i>w</i> is 0 or 1. If <i>w</i> = 1 this is the theorem. If <i>w</i> = 0, the theorem at <i>j</i> = 1 gives the share of the digits 0 to 4 as "
        "3(1/10 + <i>D</i>/5) + 2(1/10 &minus; <i>D</i>/5) = 1/2 + <i>D</i>/5, which is 1/2 exactly when <i>D</i> = 0. &#9632;"),
      P("<b>Rule 2 (no echo anywhere).</b> Suppose 4 divides <i>L</i> and 5 does not divide <i>P</i>. Then <i>w</i> = 0, and the family is level in every place exactly when "
        "the block has as many ones as zeros.", stmt),
      P("<b>The complete test.</b> A number has no echo anywhere exactly when its places 1 to <i>w</i> + 1 are all level. Place <i>w</i> + 1 is level exactly when <i>D</i> = 0, "
        "which settles every later place, so this is a finite check.", stmt),
      P("<b>When 5 does not divide <i>L</i>, Rule 2 gives every number with no echo anywhere.</b> If <i>w</i> &ge; 1, then by Step 2 the last digit is fixed by the phase and "
        "<i>u</i><sub>0</sub>, which make 4<i>L</i>/gcd(<i>L</i>, 4) equally likely pairs. Ten equally common digits would need that count to be a multiple of 10, so 5 would "
        "divide <i>L</i>. Hence <i>w</i> = 0, and Rule 2 applies.", stmt),
      P("<b>A necessary condition.</b> A level last digit is odd half the time, so the block of any number with no echo anywhere has as many ones as zeros.", stmt)]

g = GEN["byW"]; rows = [["Depth <i>w</i>", "Families", "<i>D</i> = 0", "of those, level past place <i>w</i>", "<i>D</i> &ne; 0", "of those, echo", "Exceptions"]]
deep_hidden = 0
for k in sorted(g, key=int):
    v = g[k]
    if int(k) >= GEN["places"]: deep_hidden += v["total"]; continue
    rows.append([k, fmt(v["total"]), fmt(v["balanced"]), fmt(v["balanced_level_past_w"]), fmt(v["unbalanced"]), fmt(v["unbalanced_echo"]), fmt(v["fails"])])
c = CEN["cats"]; names = {0: "No echo anywhere", 1: "Level after the last digit", 2: "Level after two places", 3: "Level after three places", 6: "Echo (uneven in all six places looked at)"}
rowsA = [["Result", "How many", "Share", "Smallest examples"]] + [[names[x["deep"]], fmt(x["count"]), "%.1f%%" % (100 * x["count"] / CEN["top"]), ", ".join(map(fmt, x["first"][:6]))] for x in c if x["count"]]
bl = S21["by_block_length"]; extra = S21["count"] - S21["rule_count"]
rowsC = [["Block length", "Numbers below 2<super>21</super> with no echo anywhere"]] + [[k, fmt(bl[k])] for k in sorted(bl, key=int)] + [["All", fmt(S21["count"])]]

S += [P("6. Counts", h1),
      P("Every number from 1 to %s was run through one whole loop of its last six digits, which gives exact shares." % fmt(CEN["top"])),
      table(rowsA, [62 * mm, 22 * mm, 18 * mm, 68 * mm]), Spacer(1, 8),
      P("The theorem against the same %s families, by depth. \"Exceptions\" counts families where any part of the theorem failed in the places past <i>w</i>: "
        "the even digits not sharing equally, the odd digits not sharing equally, the factor of 5 not exact, or the level and echo outcomes not matching <i>D</i>." % fmt(GEN["top"])),
      table(rows, [18 * mm, 20 * mm, 18 * mm, 36 * mm, 18 * mm, 26 * mm, 22 * mm]),
      P("%d further families have depth 6 or more, which six places cannot test." % deep_hidden, small), Spacer(1, 6),
      P("For the numbers with no echo anywhere I went further. Up to %s a brute-force check of six places finds %s, and they are exactly the %s that Rule 2 picks. "
        "Below 2<super>21</super> = 2,097,152 there are %s. Of these, %s come from Rule 2 and %s do not: they have 20-bit blocks whose value is a multiple of 5 "
        "(depth 1 or 2), and they pass the complete test. The smallest is 530,895 = 10000001100111001111." % (
            fmt(S16["top"]), fmt(S16["count"]), fmt(S16["rule_count"]), fmt(S21["count"]), fmt(S21["rule_count"]), fmt(extra))),
      table(rowsC, [40 * mm, 80 * mm]),
      P("Every one found so far has a block length that is a multiple of 4. I do not know whether that must be so.", small)]

S += [P("7. Three worked examples", h1),
      P("<b><i>k</i> = 9</b>, block 1001. <i>L</i> = 4 and 5 does not divide 9, so <i>w</i> = 0. Two ones and two zeros give <i>D</i> = 0. Every digit has share exactly 10% in every place."),
      P("<b><i>k</i> = 8</b>, block 1000. Again <i>w</i> = 0, but now <i>D</i> = (3 &minus; 1)/8 = 1/4. The theorem gives each even digit the share 1/10 + (1/4)/5<super><i>j</i></super> at "
        "place <i>j</i>: 15% in the last place, 11% in the second-last, 10.2%, 10.04% and so on. Those are the measured shares."),
      P("<b><i>k</i> = 666</b>, block 1010011010. <i>L</i> = 10 is not a multiple of 4, 5 does not divide 666 and 5 divides <i>L</i> once, so <i>w</i> = 0 + 1 + 1 = 2. Measured over a "
        "loop, <i>r</i>(<i>n</i>) mod 50 is below 25 with frequency 0.6, so <i>D</i> = 0.1. The theorem gives each even digit 1/10 + 0.1/5 = 12% in the third-last place, 10.4% "
        "in the fourth-last, and so on, which matches. The first two places are inside the depth and follow no simple pattern (the last digit is never 4, 7, 8 or 9).")]

rows8 = [["<i>k</i>", "Block", "<i>L</i>", "<i>w</i>", "Why"],
         ["9", "1001", "4", "0", "Rule 2: two ones, two zeros. No echo anywhere."],
         ["2222", "100010101110", "12", "0", "Rule 2: six ones, six zeros. No echo anywhere."],
         ["1, 3, 7", "1", "1", "1", "The family is 2<super><i>n</i></super> &minus; 1. Last digits 1, 3, 7, 5 in turn: two low, two high. Rule 1."],
         ["33", "100001", "6", "1", "Last digit is 0 to 4 exactly half the time. Rule 1."],
         ["333", "101001101", "9", "1", "Last digit is 0 to 4 exactly half the time. Rule 1."],
         ["8888", "10001010111000", "14", "1", "Last digit is 0 to 4 exactly half the time. Rule 1."]]
S += [P("8. The eight families that started this", h1),
      P("Among the families built from 1, 11, 111, ... up to 99999, eight had no echo. Each is explained by one of the two rules."),
      table(rows8, [20 * mm, 36 * mm, 10 * mm, 10 * mm, 94 * mm])]

S += [P("9. Limits and open points", h1),
      P("The statements are about base 10. The 5 in \"5 or more\" is half of ten, and the multiple of 4 is the length of the cycle of the powers of 2 modulo 5. "
        "Another base would have its own special numbers."),
      P("Inside the depth, that is at places 1 to <i>w</i>, the theorem says nothing and each family has to be looked at. This is why a family of depth 2 or more can have "
        "a perfectly balanced last digit and still echo."),
      P("I do not know whether a number with no echo anywhere must have a block length that is a multiple of 4. It is true for every one below 2<super>21</super>, and it is "
        "proved when 5 does not divide the block length."),
      P("None of this bears on prime numbers. In an earlier search the level families and the lopsided ones had the same share of primes.")]

terms = S16["level"]
data = ", ".join(map(str, terms)); data = data[:620].rsplit(",", 1)[0]
S += [P("10. The numbers with no echo anywhere", h1),
      P(data + ", ...", mono),
      P("There are %s below 2<super>16</super>, listed in the file b-file.txt beside the web page. The programs are tools/echo_scan.js, tools/echo_general.js, "
        "tools/echo_level_scan.js and tools/echo_oeis.py in the site's repository." % fmt(len(terms)), small)]

out = os.path.join(HERE, "..", "echo", "echo-families.pdf")
def footer(canvas, doc):
    canvas.saveState(); canvas.setFont("Body", 8.5); canvas.setFillColor(MUTE)
    canvas.drawString(22 * mm, 12 * mm, "Echo families"); canvas.drawRightString(A4[0] - 22 * mm, 12 * mm, "Page %d" % doc.page); canvas.restoreState()
doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=22 * mm, rightMargin=22 * mm, topMargin=20 * mm, bottomMargin=20 * mm,
                        title="Echo families: which repeated bit patterns give level decimal digits", author="Sebastian Richard Hagemeyer", subject="Decimal digits of repeated binary patterns")
doc.build(S, onFirstPage=footer, onLaterPages=footer)
print("wrote", os.path.normpath(out))
