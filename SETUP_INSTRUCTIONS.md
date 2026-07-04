# Setup Instructions

## Complete Step-by-Step Guide

### Prerequisites
- Google Account
- Google Sheet (blank or existing)
- 5 minutes

---

## Step 1: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **+ Blank** (or open existing sheet)
3. Name it "COT Dashboard"
4. Keep it open

---

## Step 2: Open Apps Script

1. In your sheet, click **Extensions** (top menu)
2. Select **Apps Script**
3. A new tab will open with the script editor

---

## Step 3: Add the Code

1. **Delete all existing code** (if any)
2. **Copy the entire code from `COT_Dashboard.gs`**
3. **Paste it into the editor**
4. Click **Save** (Ctrl+S)

---

## Step 4: First Test Run

1. At the top of the editor, find the dropdown that says **Select function**
2. Click dropdown and choose **`testCOTImport`**
3. Click the **Run** button (▶️ play icon)
4. **First time only**: You'll see "Authorization required"
   - Click **Review Permissions**
   - Select your Google account
   - Click **Allow**
5. Wait 10-30 seconds for it to complete
6. Look at the bottom section - should show **"SUCCESS"** in the logs

---

## Step 5: Check Your Dashboard

1. Go back to your Google Sheet tab
2. You should see new sheets created:
   - **COT Dashboard** (main dashboard)
   - **COT Raw Data** (raw CSV data)
3. Click on **"COT Dashboard"** sheet
4. You should see:
   - A title: "COT DASHBOARD"
   - A table with columns: CURRENCY, LONG, SHORT, NET, LONG%, SHORT%
   - 8 rows of currency data (AUD, EUR, GBP, NZD, CAD, CHF, JPY, USD)

---

## Step 6: Enable Automation

1. Back in Apps Script editor
2. In the function dropdown, select **`setupWeeklyTrigger`**
3. Click **Run**
4. You'll see "Trigger set!" in the logs
5. This sets it to run automatically every **Tuesday at 10 AM UTC**

✅ **You're done!** The script will now automatically update every Tuesday.

---

## Testing & Verification

### Verify Connection
```
Function: testConnection()
Expected Result: "Connection OK" in logs
```

### Manual Import Anytime
```
Function: testCOTImport()
Expected Result: "SUCCESS" in logs
```

### Check Trigger Status
1. In Apps Script, click **⏱️ Triggers** (left sidebar)
2. Should see one trigger: `importAndProcessCOT`
3. Should be set to "Weekly" on "Tuesday"

---

## Customization

### Change Update Frequency

**For Daily Updates:**
```
Function: setupDailyTrigger()
```
Runs every day at 10 AM UTC

**For Custom Time:**
Edit `setupWeeklyTrigger()` in code:
```javascript
.atHour(10)  // Change 10 to desired hour (0-23)
```

### Add/Remove Currencies

Edit the `CONFIG` object at the top:
```javascript
CURRENCIES: ["AUD", "EUR", "GBP", ...]
```
Add or remove currency codes as needed.

---

## Troubleshooting

### Error: "Unexpected end of input"
- **Solution**: Make sure you copied the ENTIRE file
- Delete and retry with fresh copy

### Error: "HTTP 403"
- **Solution**: CFTC server is blocking
- Script automatically retries 3 times
- Wait 5 minutes and try again
- Run: `testCOTImport()`

### No trigger running
- **Solution**: Run `setupWeeklyTrigger()` again
- Verify in **⏱️ Triggers** sidebar

### "No data received"
- **Solution**: 
  1. Run `testConnection()` first
  2. Check CFTC website is accessible
  3. Try `testCOTImport()` again

### Authorization Error
- **Solution**:
  1. Run any function
  2. Click **Review Permissions**
  3. Grant access to your account

---

## What the Script Does

### On Each Run:
1. ✅ Gets latest COT report date (last Tuesday)
2. ✅ Fetches CSV from CFTC with retry logic
3. ✅ Extracts currency position data
4. ✅ Creates professional dashboard
5. ✅ Stores raw data for reference
6. ✅ Color-codes based on sentiment (bullish/bearish)

### Automation:
- Runs every **Tuesday at 10 AM UTC**
- Automatically retries if network fails
- Falls back to TXT if CSV unavailable
- Handles 403 errors gracefully

---

## Next Steps

1. **Let it run** - Wait for Tuesday 10 AM for first automatic update
2. **Share the sheet** - Invite team members to view
3. **Analyze data** - Use for trading decisions
4. **Customize** - Modify colors, add more currencies, etc.

---

## Questions?

Check the **README.md** for:
- Feature list
- Dashboard explanation
- CFTC column reference
- FAQ

---

**You're all set!** 🎉
