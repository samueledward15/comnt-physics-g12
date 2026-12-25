"""Builds the chapter folders inside index.html from src/ch<N>-*.html.
Lessons without a source file show as 'Soon' rows; an old lesson (src/ch2-old-*.html) stays in the folder
until every new lesson that replaces it is built. Run: python3 src/build.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH = {
  1: dict(icon='battery', title="Ch 1 · Electric Current &amp; Ohm's Law", sub='{n} lessons · live circuits you can play with',
          lead='كل دائرة هنا شغالة بجد: دوس على المفتاح، حرّك الريوستات، وشوف التيار بيمشي. الشرح بالعامية، والأسئلة والمصطلحات بالإنجليزي زي الامتحان.',
          lessons=[  # (id, number, title, source file, book pages, old file it replaces)
    ('l11a', '1-1a', 'Electric Current &amp; Potential Difference', 'ch1-l11a.html', '14–21', None),
    ('l11b', '1-1b', 'Resistance, Ohm\'s Law &amp; Electric Power', 'ch1-l11b.html', '22–36', None),
    ('l12a', '1-2a', 'Resistors in Series &amp; Parallel', 'ch1-l12a.html', '37–47', None),
    ('l12b', '1-2b', 'Switches, Meters &amp; Lamps in Circuits', 'ch1-l12b.html', '48–63', None),
    ('l13', '1-3', 'Ohm\'s Law for the Closed Circuit', 'ch1-l13.html', '64–74', None),
    ('l14', '1-4', 'Kirchhoff\'s Laws', 'ch1-l14.html', '75–87', None)]),
  2: dict(icon='magnet', title='Ch 2 · Magnetic Effects of the Electric Current &amp; Measuring Instruments', sub='{n} lessons · live field maps you can play with',
          lead='كل خط مجال هنا محسوب بجد: حرّك السلك، اعكس التيار، واسحب البوصلة. الشرح بالعامية، والأسئلة والمصطلحات بالإنجليزي زي الامتحان.',
          lessons=[
    ('l21a', '2-1a', 'Magnetic Flux &amp; the Field of a Straight Wire', 'ch2-l21a.html', '89–100', 'ch2-old-l21.html'),
    ('l21b', '2-1b', 'Two Wires &amp; the Neutral Point', 'ch2-l21b.html', '101–107', 'ch2-old-l21.html'),
    ('l22a', '2-2a', 'The Circular Coil', 'ch2-l22a.html', '108–121', 'ch2-old-l22.html'),
    ('l22b', '2-2b', 'The Solenoid', 'ch2-l22b.html', '121–129', 'ch2-old-l22.html'),
    ('l23a', '2-3a', 'Magnetic Force on a Wire &amp; Between Wires', 'ch2-l23a.html', '130–143', 'ch2-old-l23.html'),
    ('l23b', '2-3b', 'Torque on a Coil &amp; the Dipole Moment', 'ch2-l23b.html', '144–149', 'ch2-old-l23.html'),
    ('l24a', '2-4a', 'The Galvanometer &amp; the Ammeter', 'ch2-l24a.html', '150–160', 'ch2-old-l24.html'),
    ('l24b', '2-4b', 'The Voltmeter &amp; the Ohmmeter', 'ch2-l24b.html', '161–171', 'ch2-old-l24.html')]),
  3: dict(icon='induction', title='Ch 3 · Electromagnetic Induction', sub='{n} lessons · live induction labs you can play with',
          lead='هنا المغناطيس هو اللي بيعمل كهربا: زقّه جوّه الملف، لف المولّد، وشوف الـ emf بتتولّد قدّامك. الشرح بالعامية، والأسئلة والمصطلحات بالإنجليزي زي الامتحان.',
          lessons=[
    ('l31a', '3-1a', 'Faraday\'s Law &amp; Lenz\'s Rule', 'ch3-l31a.html', '173–188', None),
    ('l31b', '3-1b', 'Induced emf in a Moving Straight Wire', 'ch3-l31b.html', '189–196', None),
    ('l32a', '3-2a', 'Mutual Induction', 'ch3-l32a.html', '197–205', None),
    ('l32b', '3-2b', 'Self Induction', 'ch3-l32b.html', '205–212', None),
    ('l33a', '3-3a', 'The AC Generator (Dynamo)', 'ch3-l33a.html', '214–230', None),
    ('l33b', '3-3b', 'Effective Value &amp; the DC Generator', 'ch3-l33b.html', '230–236', None),
    ('l34a', '3-4a', 'The Electric Transformer', 'ch3-l34a.html', '237–249', None),
    ('l34b', '3-4b', 'The DC Motor', 'ch3-l34b.html', '250–253', None)]),
  4: dict(icon='sine', title='Ch 4 · Alternating Current Circuits', sub='{n} lessons · live phasor labs you can play with',
          lead='التيار المتردد جوّه المقاومة والملف والمكثف: شوف الجهد والتيار بيلفّوا كمتجهات، وإمتى يسبق واحد التاني، وإزاي الدايرة توصل للرنين. الشرح بالعامية، والأسئلة والمصطلحات بالإنجليزي زي الامتحان.',
          lessons=[
    ('l41a', '4-1a', 'AC, the Hot-Wire Ammeter &amp; a Resistor', 'ch4-l41a.html', '255–260', None),
    ('l41b', '4-1b', 'The Inductor in an AC Circuit', 'ch4-l41b.html', '261–269', None),
    ('l41c', '4-1c', 'The Capacitor in an AC Circuit', 'ch4-l41c.html', '269–282', None),
    ('l42a', '4-2a', 'RL and RC Circuits', 'ch4-l42a.html', '283–294', None),
    ('l42b', '4-2b', 'The RLC Circuit', 'ch4-l42b.html', '295–302', None),
    ('l43', '4-3', 'The Resonant &amp; Oscillating Circuits', 'ch4-l43.html', '303–311', None)]),
}
ex = lambda f: os.path.exists(os.path.join(ROOT, 'src', f))
rd = lambda f: open(os.path.join(ROOT, 'src', f), encoding='utf8').read().rstrip() + '\n'
p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf8').read()
for n, c in CH.items():
    L = c['lessons']; body = []; olds_done = set()
    for lid, num, title, src, pages, old in L:
        if ex(src):
            body.append(f'    <!-- ===================== LESSON {num} · book p.{pages} ===================== -->\n' + rd(src))
        elif old and ex(old) and any(not ex(x[3]) for x in L if x[5] == old):   # the old lesson still covers this part
            if old not in olds_done: olds_done.add(old); body.append(f'    <!-- ===================== OLD LESSON ({old}) — kept until its replacements are built ===================== -->\n' + rd(old))
        else:
            body.append(f'    <article class="cl-unit" data-id="{lid}" data-num="{num}" data-title="{title}" data-soon></article>\n')
    shown = sum(ex(l[3]) for l in L) + len(olds_done)
    folder = f'''  <!-- CH{n}:START (generated by src/build.py — edit src/ch{n}-*.html, not this block) -->
  <section class="cl-folder" data-id="ch{n}" data-big data-icon="{c['icon']}"
           data-title="{c['title']}"
           data-sub="{c['sub'].format(n=shown + sum(1 for l in L if not ex(l[3]) and not (l[5] in olds_done)))}"
           data-lead="{c['lead']}">

{''.join(body)}  </section>
  <!-- CH{n}:END -->'''
    if f'<!-- CH{n}:START' in s:
        s = re.sub(rf'  <!-- CH{n}:START.*?<!-- CH{n}:END -->', lambda m: folder, s, flags=re.S)
    else:   # first run: replace the hand-inserted folder (up to the next chapter folder)
        a = s.index(f'  <section class="cl-folder" data-id="ch{n}"'); b = s.index(f'  <section class="cl-folder" data-id="ch{n + 1}"')
        s = s[:a] + folder + '\n\n' + s[b:]
    print(f'Chapter {n}: {sum(ex(l[3]) for l in L)}/{len(L)} new lessons built' + (f' · old kept: {", ".join(sorted(olds_done))}' if olds_done else ''))
open(p, 'w', encoding='utf8').write(s)
