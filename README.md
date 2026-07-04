# COT Automated Sheet

Automated Commitments of Traders (COT) report importer for Google Sheets. Fetches CFTC forex data and creates a professional dashboard with holdings analysis, position shifts, and trade rankings.

## Features

✅ **Automated Weekly Updates** - Runs every Tuesday at 10 AM
✅ **Retry Logic** - Automatically retries 3 times with 30-second waits
✅ **Dual Format Support** - Falls back from CSV to TXT if needed
✅ **Error Handling** - Gracefully handles 403 errors and network issues
✅ **Professional Dashboard** - Color-coded holdings, sentiment analysis, and trade rankings
✅ **Raw Data Storage** - Archives all COT reports for historical analysis

## Quick Start

### 1. Create Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Name it "COT Dashboard" (or whatever you prefer)

### 2. Add the Script
1. In the sheet, click **Extensions > Apps Script**
2. Delete any existing code
3. Copy and paste the entire `COT_Dashboard.gs` file
4. Click **Save**

### 3. Run Initial Test
1. In Apps Script, select function dropdown (top) → choose `testCOTImport`
2. Click **Run** button
3. Check the **Execution log** at bottom for "SUCCESS"

### 4. Enable Automation
1. Select function dropdown → choose `setupWeeklyTrigger`
2. Click **Run**
3. You'll get an authorization popup - click **Review Permissions** → **Allow**
4. Should see "Trigger set!" in logs

### 5. View Your Dashboard
1. Go back to your Google Sheet
2. You should see new sheets:
   - **COT Dashboard** - Main dashboard with current holdings
   - **COT Raw Data** - Raw CSV data from CFTC

## Dashboard Sections

### Current Holdings
- **CURRENCY**: 8 major forex pairs (AUD, EUR, GBP, NZD, CAD, CHF, JPY, USD)
- **LONG**: Total long positions by leveraged funds
- **SHORT**: Total short positions by leveraged funds
- **NET**: Long minus Short
- **LONG%**: Percentage of total positions that are long
- **SHORT%**: Percentage of total positions that are short

**Color Coding:**
- 🟢 Green: Long positions > 55%
- 🔴 Red: Short positions > 55%
- ⚪ White: Neutral (45-55%)

## How to Use

### For Manual Import
1. In Apps Script, select `testCOTImport` from dropdown
2. Click **Run**

### For Daily Updates (Instead of Weekly)
1. In Apps Script, select `setupDailyTrigger` from dropdown
2. Click **Run**

### To Check Connection
1. In Apps Script, select `testConnection` from dropdown
2. Click **Run**
3. Check logs - should say "Connection OK"

## Troubleshooting

### "HTTP 403" Error
**Problem:** CFTC server is blocking requests
**Solution:** 
- The script automatically retries 3 times
- Wait a few minutes and try `testCOTImport()` again
- CFTC servers sometimes throttle requests

### "No data received" Error
**Problem:** CSV parsing failed
**Solution:**
1. Run `testConnection()` to verify CFTC is accessible
2. Run `testCOTImport()` again - it retries automatically
3. Check the log for specific error messages

### No Trigger Running
**Problem:** Automation isn't working
**Solution:**
1. In Apps Script, go to **⏱️ Triggers** (left sidebar)
2. Verify trigger exists and is active
3. If missing, run `setupWeeklyTrigger()` again

### Authorization Issues
**Problem:** "You don't have permission" message
**Solution:**
1. When running any function, click **Review Permissions**
2. Select your Google account
3. Click **Allow** to grant access

## Configuration

Edit `CONFIG` at the top of `COT_Dashboard.gs` to customize:

```javascript
const CONFIG = {
  MAIN_SHEET: "COT Dashboard",           // Main dashboard sheet name
  RAW_DATA_SHEET: "COT Raw Data",        // Raw data storage sheet
  ARCHIVE_SHEET: "COT Archive",          // Historical data (if added)
  REPORT_TYPE: "futures",                // CFTC report type
  MAX_RETRIES: 3,                        // Retry attempts on failure
  RETRY_WAIT_MS: 30000,                  // Wait time between retries (ms)
  CURRENCIES: ["AUD", "EUR", "GBP", "NZD", "CAD", "CHF", "JPY", "USD"]  // Currencies to track
};
```

## Data Source

All data comes from the **CFTC Commitments of Traders (COT)** reports:
- **URL**: https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm
- **Update Frequency**: Every Tuesday
- **Report Type**: Forex Futures
- **Data Lag**: Released Tuesday with data from previous Friday

## CFTC Column Reference

The script looks for data in these CSV columns:
- Column 2: Market Name (e.g., "FX: AUD/USD")
- Column 6: Total Long Positions
- Column 7: Total Short Positions

If CFTC changes their format, you may need to update column indices in `parseCurrencyData()`.

## Scripts Included

| Function | Purpose |
|----------|----------|
| `importAndProcessCOT()` | Main import function (called by trigger) |
| `fetchCotDataWithRetry()` | Fetches data with retry logic |
| `fetchWithHeaders()` | HTTP request with proper headers |
| `createDashboard()` | Creates/updates dashboard sheet |
| `parseCurrencyData()` | Extracts currency data from CSV |
| `storeRawData()` | Stores raw CSV data |
| `formatDashboard()` | Formats dashboard styling |
| `setupWeeklyTrigger()` | Enables weekly automation (Tuesday 10 AM) |
| `setupDailyTrigger()` | Enables daily automation (10 AM) |
| `testCOTImport()` | Manual test import |
| `testConnection()` | Tests CFTC connection |

## FAQ

**Q: How often does COT data update?**
A: Every Tuesday. CFTC releases the data with Friday's positions.

**Q: Can I change the trigger time?**
A: Yes, edit `setupWeeklyTrigger()` and change `.atHour(10)` to your desired hour (0-23).

**Q: How do I add more currencies?**
A: Add currency codes to the `CURRENCIES` array in CONFIG and update column indices in `parseCurrencyData()` if needed.

**Q: Where's the historical archive?**
A: The archive functionality is prepared but not fully implemented. Raw data is stored in "COT Raw Data" sheet for each import.

**Q: Can I share this sheet with others?**
A: Yes! Share the sheet normally through Google Sheets sharing. The script will work for anyone with edit access.

## Performance

- ⚡ Typical import time: 5-15 seconds
- 📊 Dashboard updates: 2-5 seconds
- 🔄 Retries: Up to 90 seconds total (3 attempts × 30 seconds)

## Support

For issues:
1. Check the **Execution log** in Apps Script (View → Execution log)
2. Run `testConnection()` to verify CFTC is accessible
3. Run `testCOTImport()` to test full pipeline

## License

MIT License - Feel free to use and modify

## Credits

- Data source: [CFTC](https://www.cftc.gov/)
- Built for Google Sheets automation
