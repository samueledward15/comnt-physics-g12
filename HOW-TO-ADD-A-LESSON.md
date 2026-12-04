# إزاي تضيف درس في 5 خطوات

> القالب كله HTML عادي. مش محتاج تبني حاجة ولا تسطّب حاجة: تعدّل `index.html` وترفع.

## 1. اعمل مادة جديدة من القالب
على GitHub افتح `comnt-template` ← **Use this template** ← سمّي الريبو، مثلًا `comnt-physics-3sec`.
وبعدها في Vercel اعمل Import للريبو، ومن غير أي build settings.

## 2. اختار الكيت وظبّط الصفحة الرئيسية
في `index.html`:
```html
<body data-kit="physics">          <!-- core | physics | bio | engineering -->
<span class="cl-app">فيزياء 3 ث</span>   <!-- اسم المادة جنب اللوجو -->
<main id="course"
      data-title="فيزياء تالتة ثانوي"
      data-eyebrow="ثانوية عامة · الجزء الأول"
      data-lead="جملة قصيرة بتعرّف بالمادة."
      data-store="comnt:physics-3sec">   <!-- اسم فريد لكل مادة عشان التقدّم ما يتلخبطش -->
```
وغيّر كمان `<title>` و`manifest.webmanifest` (الاسم).

## 3. اعمل الفولدرات
كل `cl-folder` بيظهر كارت في الصفحة الرئيسية، والفولدرات ممكن تبقى جوه بعض:
```html
<section class="cl-folder" data-id="ch1" data-big data-icon="📂"
         data-title="الفصل الأول: الكهربية" data-sub="5 دروس">
  <section class="cl-folder" data-id="l1" data-icon="⚡" data-title="الدرس الأول">…</section>
  …
</section>
<section class="cl-folder" data-id="ch2" data-soon data-title="الفصل التاني"></section>
```

## 4. اكتب الدرس
كل `cl-unit` درس، وكل `<section data-step>` شاشة واحدة بتظهر خطوة خطوة:
```html
<article class="cl-unit" data-id="l1" data-num="1-1" data-title="شدة التيار"
         data-teaser="سؤال الدرس في سطر">
  <section data-step="hook">…</section>
  <section data-step="goals">…</section>
  <section data-step="concept">…</section>
  …
</article>
```
**الترتيب الثابت** (✅ = لازم يكون موجود):
`hook ✅ · goals ✅ · predict · explore · concept ✅ · example ✅ · try ✅ · irl · khamseena · trap ✅ · summary ✅ · challenge · quiz ✅` وخطوة `comment` بتتضاف لوحدها في الآخر.

- أي خطوة تقدر تديها اسم خاص: `data-title="معمل النسيان"`.
- المكونات وشكلها والكود بتاعها في صفحة **`components.html`**. افتحها وانسخ منها.
- ألوان الأقلام: 🟡 `cl-formula` قوانين وإجابات · 🔴 `cl-warn` تحذيرات · 🟢 `cl-check` تأكيد · 🟠 `cl-trapbox` فخاخ.
- الشرح بالعامية، والأسئلة بالفصحى، والأرقام والرموز والوحدات بالإنجليزي.

## 5. اربطها بالموقع الرئيسي
في ريبو `comnt-academy` ضيف كارت في `data/catalog.json` (`status: "live"` و`url`).

---
### ملاحظات للمعامل
- المعمل جوه `<div class="cl-lab">` ومعاه `<script>` عادي.
- لو المعمل بيرسم على canvas، ابدأ الرسم لما خطوته تظهر:
  `document.addEventListener('comnt:step', e => { if (e.detail.step === 'l1-explore') start(); });`
- رقم الخطوة (الـ id) بيتعمل لوحده: `رقم-الدرس-نوع-الخطوة`، زي `l1-explore`.

### لما تحدّث ملفات `comnt/`
زوّد رقم `?v=` في `index.html` (مثلًا `comnt-nav.js?v=2`) عشان الأجهزة اللي مسطّبة التطبيق تاخد النسخة الجديدة.
