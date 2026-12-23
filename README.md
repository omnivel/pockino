# Pockino

A pocket money and savings tracker for students. Record what you get and spend, see where it goes, and find out how much to save each day for something you want.

Built for the IAIB 2026 "BUILD - Financial Literacy" problem statement (MoneyWise: Pocket Money and Savings Tracker).

**Live app:** https://omnivel.github.io/pockino/

## Screenshots

| Home | Smart alerts | Add an entry |
|---|---|---|
| ![Home screen](screenshots/phone-home.png) | ![Smart alerts](screenshots/phone-alerts.png) | ![Form for adding an entry](screenshots/phone-add.png) |

| History | Savings goal | Hindi |
|---|---|---|
| ![History with search and filters](screenshots/phone-history.png) | ![Goal progress](screenshots/phone-goal.png) | ![The app in Hindi](screenshots/phone-hindi.png) |

![Pockino on a laptop](screenshots/laptop-home.png)

## The six required features

| | Feature | In Pockino |
|---|---|---|
| F1 | Add an entry | Date, money in or out, category, amount and an optional note. Blank or negative amounts, future dates and impossible dates are refused. |
| F2 | Saved history | Every entry, newest first. Saved in the browser, so it stays after a refresh. |
| F3 | Edit and delete | Totals, charts, goal progress and alerts update at once. Delete can be undone. |
| F4 | Filter and search | Search box, plus filters for type, month and category. |
| F5 | Goal and dashboard | Money received, money spent, balance, two charts and a progress bar for each goal. |
| F6 | Smart alerts | For example, "Save ₹55 a day to reach your goal in 20 days" and "Food & snacks is 45% of your spending". Also compares this week with the last one and notices days without entries. |

## Extras

- Quick add: type "samosa 30" or "बस 20 कल", speak it, or paste a UPI SMS
- Monthly limits, money score, logging streak and spending calendar
- "Can I afford it?" and "What if I spend less?"
- Udhaar, auto-save and repeating entries
- English, Hindi and Hinglish, dark mode and PIN lock
- Backup, restore and CSV export
- AI questions and bill scan. These need the user's own Gemini API key. No key is stored in this repository.

## How the numbers work

- **Balance** = money received − spending − money moved to goals, adjusted for udhaar
- **Daily amount** = amount still needed ÷ days left, rounded up to a full rupee
- **Category share** = category spending ÷ all spending
- **This week** = today and the 6 days before it

## Run it

Open `index.html` in a browser. There is nothing to install. The steps for the browser test are at the top of `tests/app.test.js`.

## Code

| File | What it does |
|---|---|
| `js/core.js` | Saved data, dates, money and totals |
| `js/views.js` | Home, history and goals screens |
| `js/forms.js` | Forms, checks, edit and filters |
| `js/alerts.js` | Smart alerts and notifications |
| `js/quick-add.js` | Quick add, UPI SMS and repeating entries |
| `js/insights.js`, `js/tools.js` | Score, calendar, forecasts, udhaar and month report |
| `js/ai.js` | Optional Gemini questions and bill scan |
| `js/privacy.js`, `js/settings.js`, `js/backup.js` | Voice input, undo, PIN, profile, sample data and backup |
| `js/translations.js`, `js/languages.js` | Hindi and Hinglish |

Data is stored with `localStorage`. There is no login or server.

## Tools used

- **Claude** and **Claude Code** (AI tools by Anthropic): helped write, fix and test the code and this README
- **Gemini API** by Google: optional AI feature inside the app
- **HTML, CSS and JavaScript**, with no framework or chart library
- **Inter** font from Google Fonts
- **Prettier** for code formatting
- **Playwright** for browser tests and screenshots

The sample data is fictional.
