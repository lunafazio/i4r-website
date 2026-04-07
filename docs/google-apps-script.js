/**
 * Google Apps Script — auto-sync Google Sheet → Sanity via webhook
 *
 * SETUP:
 * 1. Open your Google Sheet → Extensions → Apps Script
 * 2. Replace the default code with this file's contents
 * 3. Go to Project Settings (gear icon) → Script Properties → Add:
 *    - WEBHOOK_URL: your API endpoint (e.g. https://yoursite.vercel.app/api/sync-reports)
 *    - SYNC_SECRET: same value as SYNC_API_SECRET in your .env.local
 * 4. Go to Triggers (clock icon) → Add Trigger:
 *    - Function: onSheetChange
 *    - Event source: From spreadsheet
 *    - Event type: On change
 *    - Save and authorize when prompted
 */

function onSheetChange() {
  var props = PropertiesService.getScriptProperties()
  var webhookUrl = props.getProperty("WEBHOOK_URL")
  var syncSecret = props.getProperty("SYNC_SECRET")

  if (!webhookUrl || !syncSecret) {
    Logger.log("ERROR: WEBHOOK_URL or SYNC_SECRET not set in Script Properties")
    return
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("report")
  if (!sheet) {
    Logger.log("ERROR: Sheet tab 'report' not found")
    return
  }

  var data = sheet.getDataRange().getValues()
  if (data.length < 2) return // Only header, no data

  // Find column indices from header row
  var headers = data[0].map(function (h) {
    return String(h).trim().toLowerCase()
  })
  var seriesIdx = headers.indexOf("series")
  var titleIdx = headers.indexOf("title")
  var statusIdx = headers.indexOf("replicationstatus")
  var linkIdx = headers.indexOf("link")

  // Build rows array (skip header)
  var rows = []
  for (var i = 1; i < data.length; i++) {
    var title = String(data[i][titleIdx] || "").trim()
    if (!title) continue
    rows.push({
      series: String(data[i][seriesIdx] || ""),
      title: title,
      replicationStatus: String(data[i][statusIdx] || ""),
      link: String(data[i][linkIdx] || ""),
    })
  }

  if (rows.length === 0) return

  var payload = JSON.stringify({ rows: rows })

  var options = {
    method: "post",
    contentType: "application/json",
    headers: { "x-sync-secret": syncSecret },
    payload: payload,
    muteHttpExceptions: true,
  }

  var response = UrlFetchApp.fetch(webhookUrl, options)
  Logger.log("Sync response: " + response.getResponseCode() + " " + response.getContentText())
}
