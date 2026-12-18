# MoneyMate — Personal Finance Dashboard

MoneyMate is a responsive, browser-based income and expense tracker. Add and organize daily transactions, review your balance, understand spending by category, and export your history without creating an account.

## Features

- Dashboard totals for income, expenses, and current balance in Indian Rupees (₹).
- Validated transaction form with description, amount, type, category, and date; category options change to match the selected type.
- Transaction history ordered newest first, with confirmed deletion.
- Search by description and filter by type, category, or date.
- LocalStorage persistence for transactions and theme preference.
- Light and dark themes.
- Category-wise expense bars and financial insights: transaction count, top expense category, and income spent.
- CSV download of all recorded transactions.
- Responsive layouts, keyboard focus indicators, semantic elements, and screen-reader labels.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Browser LocalStorage and DOM APIs

No frameworks, build tools, or dependencies are required.

## Project files

```text
index.html
style.css
script.js
README.md
```

## Run locally in VS Code

1. Download or clone this repository and open its project folder in VS Code (`File` → `Open Folder...`).
2. Make sure `index.html`, `style.css`, and `script.js` are in the same folder.
3. Open `index.html` in a browser. You can also install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server** to reload automatically while editing.
4. Add a transaction using the form. It appears in the activity list and updates the dashboard and analysis. Refresh the page to confirm that browser storage retained your data.

The page uses a Google Fonts stylesheet when an internet connection is available; system sans-serif fonts are used as a fallback.

## Upload to GitHub

Open the VS Code terminal in the project folder and run the following commands. Replace `YOUR-USERNAME` with your GitHub username and create an empty GitHub repository named `moneymate` first.

```bash
git init
git add index.html style.css script.js README.md
git commit -m "Build MoneyMate finance tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/moneymate.git
git push -u origin main
```

If Git asks for your identity, configure it once with `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

## Deploy with GitHub Pages

1. Push the project to the `main` branch of your GitHub repository.
2. Open the repository on GitHub and select **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then click **Save**.
5. Wait for the deployment to finish. Your site will be available at `https://YOUR-USERNAME.github.io/moneymate/` (replace the username with yours).

## Screenshots

Add screenshots of the dashboard here after running the application, for example:

```text
<img width="1877" height="896" alt="image" src="https://github.com/user-attachments/assets/5d7b3f13-955f-4389-98b9-385ff0b7778f" />
<img width="1870" height="901" alt="image" src="https://github.com/user-attachments/assets/dedcf2fc-aa22-4e13-803f-3a76c1e12b1e" />
light mode
<img width="1827" height="892" alt="image" src="https://github.com/user-attachments/assets/83ebfca9-66f4-4245-a526-7d64df2cd717" />



```

## AI tools

AI assistance helped plan and generate the initial interface, styling, and application logic. Review, test, and adapt the code so you understand and can explain the project.

## JavaScript viva notes

- **`loadTransactions()` / `saveTransactions()`** — Read and write the transaction array as JSON in LocalStorage. Saved records are checked before being used; storage failures are reported in the console and with an on-screen message.
- **`calculateTotals()` / `renderSummary()`** — Use `reduce()` to total income and expenses, count each transaction type, and update the dashboard balance.
- **`getFilteredTransactions()` / `sortLatestFirst()`** — Apply the search text and type, category, and date filters, then sort by transaction date and creation time.
- **`renderTransactions()` / `buildTableRow()` / `buildTransactionCard()`** — Render the filtered history as a desktop table and mobile cards. User-provided text is HTML-escaped before insertion.
- **`readFormValues()` / `validateForm()` / `handleFormSubmit()`** — Read the form, validate required fields and positive amounts against the selected transaction type, show accessible field errors, then save valid entries and refresh the dashboard.
- **`askForDeleteConfirmation()` / `handleTransactionClick()`** — Confirm a delete, remove the selected transaction, persist the change, and refresh the summary and insights.
- **`getExpenseBreakdown()` / `renderChart()` / `renderInsights()`** — Group expenses by category, draw proportional bars, and calculate the highest spending category and percentage of income spent.
- **`escapeCsvValue()` / `exportTransactions()`** — Escape CSV fields and create a browser download containing the full transaction history.
- **`getPreferredTheme()` / `applyTheme()` / `toggleTheme()`** — Select and apply light or dark mode and save the user's preference in LocalStorage.
- **`loadSampleData()`** — Add a small set of clearly identified sample transactions so the dashboard can be explored before entering personal data.

All transaction data is stored in this browser on this device. Clearing browser site data removes it; CSV export can be used to keep a separate copy.
