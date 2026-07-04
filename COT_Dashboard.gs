const CONFIG = {
  MAIN_SHEET: "COT Dashboard",
  RAW_DATA_SHEET: "COT Raw Data",
  ARCHIVE_SHEET: "COT Archive",
  REPORT_TYPE: "futures",
  MAX_RETRIES: 3,
  RETRY_WAIT_MS: 30000,
  CURRENCIES: ["AUD", "EUR", "GBP", "NZD", "CAD", "CHF", "JPY", "USD"]
};

function importAndProcessCOT() {
  try {
    Logger.log("Starting COT import...");
    const cotDate = getLatestCotReportDate();
    Logger.log("Target date: " + cotDate);
    
    const csvData = fetchCotDataWithRetry(cotDate);
    if (!csvData || csvData.length === 0) throw new Error("No data received");
    
    Logger.log("Data fetched: " + csvData.length + " rows");
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    storeRawData(ss, csvData, cotDate);
    createDashboard(ss, csvData, cotDate);
    
    Logger.log("SUCCESS");
  } catch (error) {
    Logger.log("ERROR: " + error);
  }
}

function fetchCotDataWithRetry(cotDate) {
  let lastError = "";
  
  for (let attempt = 1; attempt <= CONFIG.MAX_RETRIES; attempt++) {
    try {
      Logger.log("Attempt " + attempt + "/" + CONFIG.MAX_RETRIES);
      
      let url = constructCotUrl(cotDate, "csv");
      let response = fetchWithHeaders(url);
      
      if (response.code === 200) {
        Logger.log("CSV success");
        return Utilities.parseCsv(response.content);
      }
      
      url = constructCotUrl(cotDate, "txt");
      response = fetchWithHeaders(url);
      
      if (response.code === 200) {
        Logger.log("TXT success");
        return Utilities.parseCsv(response.content);
      }
      
      lastError = "HTTP " + response.code;
      
      if (attempt < CONFIG.MAX_RETRIES) {
        Logger.log("Waiting 30 seconds...");
        Utilities.sleep(CONFIG.RETRY_WAIT_MS);
      }
    } catch (error) {
      lastError = error.toString();
      Logger.log("Attempt failed: " + lastError);
      if (attempt < CONFIG.MAX_RETRIES) Utilities.sleep(CONFIG.RETRY_WAIT_MS);
    }
  }
  
  throw new Error("Failed after " + CONFIG.MAX_RETRIES + " attempts");
}

function fetchWithHeaders(url) {
  try {
    const options = {
      method: "get",
      headers: {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
      muteHttpExceptions: true,
      timeout: 30000
    };
    const response = UrlFetchApp.fetch(url, options);
    return {code: response.getResponseCode(), content: response.getContentText()};
  } catch (error) {
    return {code: 0, content: ""};
  }
}

function storeRawData(ss, csvData, cotDate) {
  let sheet = ss.getSheetByName(CONFIG.RAW_DATA_SHEET);
  if (!sheet) sheet = ss.insertSheet(CONFIG.RAW_DATA_SHEET);
  sheet.clear();
  if (csvData.length > 0) sheet.getRange(1, 1, csvData.length, csvData[0].length).setValues(csvData);
}

function createDashboard(ss, csvData, cotDate) {
  let sheet = ss.getSheetByName(CONFIG.MAIN_SHEET);
  if (!sheet) sheet = ss.insertSheet(CONFIG.MAIN_SHEET, 0);
  else sheet.clear();
  
  const currencyData = parseCurrencyData(csvData);
  sheet.getRange(1, 1, 1, 6).merge().setValue("COT DASHBOARD");
  sheet.getRange(1, 1).setBackground("#FFE699").setFontWeight("bold").setFontSize(14);
  
  sheet.getRange(3, 1, 1, 6).merge().setValue("HOLDINGS");
  sheet.getRange(3, 1).setBackground("#92D050").setFontWeight("bold");
  sheet.getRange(4, 1, 1, 6).setValues([["CURRENCY", "LONG", "SHORT", "NET", "LONG%", "SHORT%"]]);
  sheet.getRange(4, 1, 1, 6).setBackground("#D9E1F2").setFontWeight("bold");
  
  let row = 5;
  for (let i = 0; i < CONFIG.CURRENCIES.length; i++) {
    const curr = CONFIG.CURRENCIES[i];
    const data = currencyData[curr] || {};
    const long = data.totalLong || 0;
    const short = data.totalShort || 0;
    const net = long - short;
    const total = long + short;
    const longPct = total > 0 ? ((long / total) * 100).toFixed(1) : 0;
    const shortPct = total > 0 ? ((short / total) * 100).toFixed(1) : 0;
    
    sheet.getRange(row, 1, 1, 6).setValues([[curr, long, short, net, longPct + "%", shortPct + "%"]]);
    row++;
  }
  
  formatDashboard(sheet);
}

function parseCurrencyData(csvData) {
  const data = {};
  for (let i = 0; i < CONFIG.CURRENCIES.length; i++) {
    data[CONFIG.CURRENCIES[i]] = {totalLong: 0, totalShort: 0};
  }
  
  for (let i = 1; i < csvData.length; i++) {
    try {
      const row = csvData[i];
      const market = String(row[2] || "").toUpperCase();
      for (let j = 0; j < CONFIG.CURRENCIES.length; j++) {
        const curr = CONFIG.CURRENCIES[j];
        if (market.indexOf(curr) >= 0) {
          data[curr].totalLong += parseInt(row[6]) || 0;
          data[curr].totalShort += parseInt(row[7]) || 0;
        }
      }
    } catch (e) {}
  }
  return data;
}

function formatDashboard(sheet) {
  for (let i = 1; i <= 6; i++) sheet.setColumnWidth(i, 120);
  sheet.setFrozenRows(4);
}

function getLatestCotReportDate() {
  const today = new Date();
  const day = today.getDay();
  let back = (day + 5) % 7;
  if (back === 0 && today.getHours() < 17) back = 7;
  const lastTues = new Date(today.getTime() - back * 24 * 60 * 60 * 1000);
  const y = lastTues.getFullYear();
  const m = ("0" + (lastTues.getMonth() + 1)).slice(-2);
  const d = ("0" + lastTues.getDate()).slice(-2);
  return y + m + d;
}

function constructCotUrl(dateStr, format) {
  const y = dateStr.substring(0, 4);
  const ext = format === "csv" ? "csv" : "txt";
  return "https://www.cftc.gov/files/dea/cotarchives/" + y + "/" + CONFIG.REPORT_TYPE + "/deacot" + dateStr + "." + ext;
}

function setupWeeklyTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "importAndProcessCOT") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("importAndProcessCOT").timeBased().everyWeeks(1).onWeekDay(ScriptApp.WeekDay.TUESDAY).atHour(10).create();
  Logger.log("Trigger set!");
}

function setupDailyTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "importAndProcessCOT") ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("importAndProcessCOT").timeBased().everyDays(1).atHour(10).create();
  Logger.log("Daily trigger set!");
}

function testCOTImport() {
  importAndProcessCOT();
}

function testConnection() {
  const url = "https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm";
  const response = fetchWithHeaders(url);
  if (response.code === 200) {
    Logger.log("Connection OK");
  } else {
    Logger.log("Connection failed: " + response.code);
  }
}