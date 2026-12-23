/* 11 Dec 2026: Language picker. To add a language, add one entry to LANGS (English text|translation per line). */
(() => {
  const parse = (t) =>
    Object.fromEntries(
      t
        .trim()
        .split("\n")
        .map((l) => {
          const i = l.indexOf("|");
          return [l.slice(0, i), l.slice(i + 1)];
        }),
    );
  const LANGS = {
    en: { n: "English", e: "English", sr: "en-IN", d: {} },
    hi: {
      n: "हिन्दी",
      e: "Hindi",
      sr: "hi-IN",
      d: parse(`Pocket money, in focus|पॉकेट मनी, एक नज़र में
Overview|ओवरव्यू
Transactions|लेन-देन
Savings goals|बचत लक्ष्य
Insights|इनसाइट्स
Budget & tools|बजट और टूल
Small steps add up.|छोटे कदम जुड़कर बड़े बनते हैं.
A little clarity with your money today can make tomorrow easier.|आज पैसों की थोड़ी समझ कल को आसान बना सकती है.
Notifications|सूचनाएँ
Profile|प्रोफ़ाइल
Profile and settings|प्रोफ़ाइल और सेटिंग्स
Your money overview|आपके पैसों का सार
Good to see you.|आपसे मिलकर अच्छा लगा.
Add transaction|लेन-देन जोड़ें
Quick add|झटपट जोड़ें
Speak an entry|बोलकर एंट्री करें
Add|जोड़ें
You are viewing sample data.|आप नमूना डेटा देख रहे हैं.
Remove sample|नमूना हटाएँ
Money received|मिले पैसे
All time|हमेशा
Total expenses|कुल खर्च
Across all spending categories|सभी खर्च श्रेणियों में
Available balance|उपलब्ध बैलेंस
After expenses, savings & udhaar|खर्च, बचत और उधार के बाद
Saved so far|अब तक की बचत
Contributions to your goals|आपके लक्ष्यों में योगदान
Money score|मनी स्कोर
Money movement|पैसों का आना-जाना
Your income and spending over time|समय के साथ आपकी आय और खर्च
Last 7 days|पिछले 7 दिन
Last 30 days|पिछले 30 दिन
Spending|खर्च
Spending categories|खर्च की श्रेणियाँ
Where your money goes|आपका पैसा कहाँ जाता है
This month|इस महीने
Details|विवरण
Spending by category|श्रेणी के अनुसार खर्च
Total spent|कुल खर्च किया
Recent transactions|हाल के लेन-देन
Your latest money activity|आपकी ताज़ा गतिविधि
View all|सभी देखें
Savings goal|बचत लक्ष्य
Keep moving towards what matters|जो ज़रूरी है उसकी ओर बढ़ते रहें
Your activity|आपकी गतिविधि
Keep track of every amount received, spent or saved.|मिली, खर्च की या बचाई गई हर रकम का हिसाब रखें.
Search transactions…|लेन-देन खोजें…
All activity|सारी गतिविधि
Expenses|खर्च
Month|महीना
All months|सभी महीने
All categories|सभी श्रेणियाँ
Transaction|लेन-देन
Category|श्रेणी
Date|तारीख़
Type|प्रकार
Amount|रकम
Plan ahead|आगे की योजना
Give your savings a purpose, a target and a date.|अपनी बचत को मकसद, लक्ष्य और तारीख़ दें.
New goal|नया लक्ष्य
Understand your habits|अपनी आदतें समझें
Ask AI about your money|AI से अपने पैसों के बारे में पूछें
Ask|पूछें
Scan a bill|बिल स्कैन करें
Average expense|औसत खर्च
Top category|शीर्ष श्रेणी
Savings rate|बचत दर
Spending calendar|खर्च कैलेंडर
What if I spend less?|अगर मैं कम खर्च करूँ तो?
Category to cut|कटौती की श्रेणी
Cut by|कितनी कटौती
Month report|मासिक रिपोर्ट
This month’s limits|इस महीने की सीमाएँ
Udhaar|उधार
Friend’s name|दोस्त का नाम
Amount ₹|रकम ₹
I lent|मैंने उधार दिया
I borrowed|मैंने उधार लिया
Can I afford it?|क्या मैं इसे खरीद सकता हूँ?
Price (₹)|कीमत (₹)
Goal autopilot|लक्ष्य ऑटोपायलट
Auto-save from new money received|नए पैसों से अपने-आप बचत
Off|बंद
Home|होम
Activity|गतिविधि
Goals|लक्ष्य
Budget|बजट
Close|बंद करें
Received|मिला
Expense|खर्च
Save|बचाएँ
What was it for?|यह किसलिए था?
Amount (₹)|रकम (₹)
Repeat automatically|अपने-आप दोहराएँ
No|नहीं
Every week|हर हफ़्ते
Every month|हर महीने
Cancel|रद्द करें
Save transaction|लेन-देन सहेजें
Create a savings goal|बचत लक्ष्य बनाएँ
Goal name|लक्ष्य का नाम
Target amount (₹)|लक्ष्य रकम (₹)
Target date|लक्ष्य तारीख़
Create goal|लक्ष्य बनाएँ
Add to your savings|अपनी बचत में जोड़ें
Amount to save (₹)|बचाने की रकम (₹)
Add contribution|योगदान जोड़ें
Make Pockino yours and keep your data safe.|Pockino को अपना बनाएँ और डेटा सुरक्षित रखें.
Your details|आपकी जानकारी
Your name|आपका नाम
Shown in your greeting|अभिवादन में दिखेगा
Add name|नाम जोड़ें
Advanced features|एडवांस्ड फ़ीचर
Score, charts, budgets and AI|स्कोर, चार्ट, बजट और AI
Appearance & privacy|दिखावट और प्राइवेसी
Dark mode|डार्क मोड
Easier on the eyes at night|रात में आँखों को आराम
Hide amounts|रकम छिपाएँ
Blur money values on screen|स्क्रीन पर रकम धुंधली करें
Set PIN lock|PIN लॉक लगाएँ
Ask for a PIN when you open the app|ऐप खोलते समय PIN माँगें
Language|भाषा
Choose app language|ऐप की भाषा चुनें
Everything in the app switches to the language you pick.|ऐप की हर चीज़ आपकी चुनी भाषा में बदल जाएगी.
Money|पैसे
Monthly limits|मासिक सीमाएँ
Set a spending limit for each category|हर श्रेणी के लिए खर्च सीमा तय करें
Automatic entries|ऑटोमैटिक एंट्री
Data & backup|डेटा और बैकअप
Load sample data|नमूना डेटा लोड करें
Fill the app with example entries to explore|ऐप को उदाहरण एंट्री से भरें
Share monthly report|मासिक रिपोर्ट शेयर करें
Send this month’s summary|इस महीने का सार भेजें
Export CSV|CSV एक्सपोर्ट करें
Open your activity in a spreadsheet|अपनी गतिविधि स्प्रेडशीट में खोलें
Download backup|बैकअप डाउनलोड करें
Save a copy of all your data|अपने सारे डेटा की कॉपी सहेजें
Restore backup|बैकअप रिस्टोर करें
Load a backup file|बैकअप फ़ाइल लोड करें
Start fresh|नए सिरे से शुरू करें
Delete all data on this device|इस डिवाइस का सारा डेटा मिटाएँ
Pockino is locked|Pockino लॉक है
Unlock|अनलॉक करें
Add your name below|नीचे अपना नाम जोड़ें
Add an entry to get your score.|स्कोर पाने के लिए एक एंट्री जोड़ें.
Add your pocket money to get started.|शुरू करने के लिए अपना पॉकेट मनी जोड़ें.
samosa 30, or paste UPI SMS|समोसा 30, या UPI SMS पेस्ट करें
Try “bus 20 yesterday” or “+500 pocket money”|आज़माएँ “बस 20 कल” या “+500 पॉकेट मनी”`),
      p: [
        [
          /^Good (morning|afternoon|evening)(?:, (.*))?$/,
          (m) =>
            "शुभ " +
            { morning: "प्रभात", afternoon: "दोपहर", evening: "संध्या" }[m[1]] +
            (m[2] ? ", " + m[2] : ""),
        ],
        [
          /^Money score: (.*)$/,
          (m) =>
            "मनी स्कोर: " +
            ({ strong: "बहुत बढ़िया", "getting there": "सुधार हो रहा है", "just starting": "अभी शुरुआत" }[m[1]] ||
              m[1]),
        ],
        [/^Logging streak: (\d+) days?$/, (m) => "लगातार एंट्री: " + m[1] + " दिन"],
      ],
    },
    hg: {
      n: "Hinglish",
      e: "Hindi in English letters",
      lc: "hi-Latn",
      sr: "en-IN",
      d: parse(`Pocket money, in focus|Pocket money, ek nazar me
Transactions|Len-den
Savings goals|Bachat goals
Budget & tools|Budget aur tools
Small steps add up.|Chhote kadam jud kar bade ban jaate hain.
A little clarity with your money today can make tomorrow easier.|Aaj paison ki thodi samajh kal ko aasan bana sakti hai.
Profile and settings|Profile aur settings
Your money overview|Aapke paison ka hisaab
Good to see you.|Aapse mil kar achha laga.
Add transaction|Len-den jodo
Quick add|Jhatpat add
Speak an entry|Bol kar entry karo
You are viewing sample data.|Aap sample data dekh rahe ho.
Remove sample|Sample hatao
Money received|Mile paise
All time|Hamesha
Total expenses|Kul kharch
Across all spending categories|Saari kharch categories me
After expenses, savings & udhaar|Kharch, bachat aur udhaar ke baad
Saved so far|Ab tak ki bachat
Contributions to your goals|Aapke goals me yogdaan
Money movement|Paison ka aana-jaana
Your income and spending over time|Samay ke saath aapki income aur kharch
Last 7 days|Pichhle 7 din
Last 30 days|Pichhle 30 din
Spending|Kharch
Spending categories|Kharch ki categories
Where your money goes|Aapka paisa kahan jaata hai
This month|Is mahine
Spending by category|Category ke hisaab se kharch
Total spent|Kul kharch kiya
Recent transactions|Haal ke len-den
Your latest money activity|Aapki taza activity
View all|Sab dekho
Savings goal|Bachat goal
Keep moving towards what matters|Jo zaroori hai uski taraf badhte raho
Your activity|Aapki activity
Keep track of every amount received, spent or saved.|Mile, kharch kiye ya bachaye har amount ka hisaab rakho.
Search transactions…|Len-den khojo…
All activity|Saari activity
Expenses|Kharch
Month|Mahina
All months|Saare mahine
All categories|Saari categories
Transaction|Len-den
Date|Tareekh
Plan ahead|Aage ki planning
Give your savings a purpose, a target and a date.|Apni bachat ko maksad, target aur tareekh do.
New goal|Naya goal
Understand your habits|Apni aadatein samjho
Ask AI about your money|AI se apne paison ke baare me pucho
Ask|Pucho
Scan a bill|Bill scan karo
Average expense|Average kharch
Savings rate|Bachat rate
Spending calendar|Kharch calendar
What if I spend less?|Agar main kam kharch karun to?
Category to cut|Kaunsi category me katauti
Cut by|Kitni katauti
Month report|Mahine ki report
This month’s limits|Is mahine ki limits
Friend’s name|Dost ka naam
I lent|Maine udhaar diya
I borrowed|Maine udhaar liya
Can I afford it?|Kya main ise kharid sakta hoon?
Auto-save from new money received|Naye paison se apne-aap bachat
Off|Band
Close|Band karo
Received|Mila
Expense|Kharch
Save|Bachao
What was it for?|Ye kis liye tha?
Repeat automatically|Apne-aap repeat karo
No|Nahi
Every week|Har hafte
Every month|Har mahine
Save transaction|Len-den save karo
Create a savings goal|Bachat goal banao
Goal name|Goal ka naam
Target date|Target tareekh
Create goal|Goal banao
Add to your savings|Apni bachat me jodo
Amount to save (₹)|Bachane ka amount (₹)
Add contribution|Yogdaan jodo
Make Pockino yours and keep your data safe.|Pockino ko apna banao aur data safe rakho.
Your details|Aapki details
Your name|Aapka naam
Shown in your greeting|Greeting me dikhega
Add name|Naam jodo
Appearance & privacy|Look aur privacy
Easier on the eyes at night|Raat me aankhon ko aaram
Hide amounts|Amount chhupao
Blur money values on screen|Screen par amount blur karo
Set PIN lock|PIN lock lagao
Ask for a PIN when you open the app|App kholte time PIN maango
Language|Bhasha
Choose app language|App ki bhasha chuno
Everything in the app switches to the language you pick.|App me sab kuch aapki chuni hui bhasha me badal jaayega.
Money|Paise
Monthly limits|Mahine ki limits
Set a spending limit for each category|Har category ke liye kharch limit set karo
Data & backup|Data aur backup
Load sample data|Sample data load karo
Fill the app with example entries to explore|App ko example entries se bharo
Share monthly report|Monthly report share karo
Send this month’s summary|Is mahine ka summary bhejo
Export CSV|CSV export karo
Open your activity in a spreadsheet|Apni activity spreadsheet me kholo
Download backup|Backup download karo
Save a copy of all your data|Apne saare data ki copy save karo
Restore backup|Backup restore karo
Load a backup file|Backup file load karo
Start fresh|Naye sire se shuru karo
Delete all data on this device|Is device ka saara data mita do
Pockino is locked|Pockino locked hai
Add your name below|Neeche apna naam jodo
Add an entry to get your score.|Score paane ke liye ek entry jodo.
Add your pocket money to get started.|Shuru karne ke liye apna pocket money jodo.
samosa 30, or paste UPI SMS|samosa 30, ya UPI SMS paste karo
Try “bus 20 yesterday” or “+500 pocket money”|Try karo “bus 20 kal” ya “+500 pocket money”`),
      p: [
        [
          /^Money score: (.*)$/,
          (m) =>
            "Money score: " +
            ({
              strong: "ekdum badhiya",
              "getting there": "sudhar ho raha hai",
              "just starting": "abhi shuruaat",
            }[m[1]] || m[1]),
        ],
        [/^Logging streak: (\d+) days?$/, (m) => "Logging streak: " + m[1] + " din"],
      ],
    },
  };
  // Adds the rows from translations.js to Hindi and Hinglish.
  EXTRA_TRANSLATIONS.forEach(([english, hindiText, hinglishText]) => {
    [
      [LANGS.hi, hindiText],
      [LANGS.hg, hinglishText],
    ].forEach(([lang, text]) => {
      if (!text) return;
      if (!/\{\}|\(s\)/.test(english)) return (lang.d[english] = text);
      const pattern = english
        .replace(/[.*+?^$()|[\]\\]/g, "\\$&")
        .replace(/\\\(s\\\)/g, "s?")
        .replace(/\{\}/g, "(.+?)");
      lang.p.push([new RegExp("^" + pattern + "$"), (m) => text.replace(/\{(\d)\}/g, (_, n) => tr(m[n]))]);
    });
  });
  let cur = "en";
  const q = (x) => document.querySelector(x);
  const tx = new WeakMap(),
    at = new WeakMap(),
    ATTR = ["placeholder", "title", "aria-label"];
  const tr = (v) => {
    // HTML may wrap a sentence over two lines, so compare with single spaces.
    const k = v.trim().replace(/\s+/g, " "),
      L = LANGS[cur];
    let done = L.d[k];
    if (!done)
      for (const [re, f] of L.p || []) {
        const m = k.match(re);
        if (m) {
          done = f(m);
          break;
        }
      }
    return done ? v.match(/^\s*/)[0] + done + v.match(/\s*$/)[0] : v;
  };
  window.translate = tr;
  function fixT(n) {
    const r = tx.get(n),
      base = r && n.data === r.t ? r.o : n.data,
      t = tr(base);
    tx.set(n, { o: base, t });
    if (n.data !== t) n.data = t;
  }
  function fixE(e) {
    const m = at.get(e) || {};
    for (const a of ATTR) {
      const v = e.getAttribute(a);
      if (v == null) continue;
      const r = m[a],
        base = r && v === r.t ? r.o : v,
        t = tr(base);
      m[a] = { o: base, t };
      if (v !== t) e.setAttribute(a, t);
    }
    at.set(e, m);
  }
  function walk(n) {
    if (n.nodeType === 3) {
      fixT(n);
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) {
      fixE(n);
      n.childNodes.forEach(walk);
    }
  }
  new MutationObserver((ms) => {
    if (cur === "en") return;
    for (const m of ms) {
      if (m.type === "characterData") fixT(m.target);
      else if (m.type === "attributes") fixE(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTR,
  });
  function paintList() {
    q("#langList").innerHTML = Object.entries(LANGS)
      .map(
        ([k, l]) =>
          '<button class="set-row" type="button" data-lang="' +
          k +
          '"><span class="set-tx"><b>' +
          l.n +
          "</b><small>" +
          l.e +
          '</small></span><span class="set-val">' +
          (k === cur ? "✓" : "") +
          "</span></button>",
      )
      .join("");
  }
  function setLang(k, save) {
    if (!LANGS[k]) k = "en";
    cur = k;
    document.documentElement.lang = LANGS[k].lc || k;
    window.PK_SR = LANGS[k].sr;
    render(); // dates are written in the chosen language
    walk(document.body);
    q("#langState").textContent = LANGS[k].n;
    paintList();
    if (save)
      try {
        localStorage.setItem("pockino-lang", k);
      } catch (e) {}
  }
  q("#langBtn").addEventListener("click", () => {
    paintList();
    q("#langModal").classList.add("open");
  });
  q("#langList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    setLang(b.dataset.lang, true);
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
    q("#langModal").classList.remove("open");
  });
  let saved = "en";
  try {
    saved = localStorage.getItem("pockino-lang") || "en";
  } catch (e) {}
  setLang(saved, false);
})();
