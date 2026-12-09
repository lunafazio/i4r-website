/**
 * I4R — Google Sheet → website sync
 *
 * Paste this into the sheet's Extensions → Apps Script as the ONLY script file
 * (it replaces both google-apps-script.js and i4r-sync-tools.js).
 *
 * ── Setup ──────────────────────────────────────────────────────────────────
 * 1. Project Settings (gear) → Script Properties → add:
 *      WEBHOOK_URL   https://www.i4replication.org/api/sync-reports
 *      SYNC_SECRET   the same value as SYNC_API_SECRET on Vercel
 * 2. Reload the spreadsheet. An "I4R Sync" menu appears next to Help.
 * 3. Run I4R Sync → "Fill in missing IDs" once. This adds a reportId column
 *    and matches every existing row to the report already on the site, so
 *    nothing is duplicated.
 * 4. Run I4R Sync → "Publish everything" once and read the summary.
 * 5. Only then: Triggers (clock icon) → Add Trigger → function `onSheetChange`,
 *    source "From spreadsheet", type "On change".
 *
 * ── Why there is a reportId column ─────────────────────────────────────────
 * A report used to be identified by its title. Renaming a title therefore
 * created a second report and orphaned the first, and reports added by hand in
 * Studio could never be matched at all. reportId is assigned once and never
 * changes, so titles can be corrected freely. Do not edit or reorder that
 * column by hand.
 */

var SHEET_NAME = "report"
var ID_HEADER = "reportId"
var SANITY_PROJECT = "2minl84f"
var SANITY_DATASET = "production"
var DEBOUNCE_KEY = "LAST_SYNC_HASH"

// ── Menu ─────────────────────────────────────────────────────────────────────

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("I4R Sync")
    .addItem("Publish selected rows", "syncSelectedRows")
    .addItem("Publish everything", "syncEverything")
    .addSeparator()
    .addItem("Fill in missing IDs", "fillInMissingIds")
    .addItem("Check setup", "checkSetup")
    .addToUi()
}

// ── The automatic trigger ────────────────────────────────────────────────────

/**
 * Installed trigger. Runs with no UI, so it must never call SpreadsheetApp.getUi().
 * Everything it does goes to the execution log (Apps Script → Executions).
 */
function onSheetChange() {
  var lock = LockService.getScriptLock()
  if (!lock.tryLock(10000)) {
    Logger.log("Another sync is already running; skipping this one.")
    return
  }
  try {
    var sheet = getReportSheet_()
    if (!sheet) {
      Logger.log('ERROR: no tab named "' + SHEET_NAME + '"')
      return
    }

    // Assigning ids writes to the sheet, which fires this trigger again. The
    // content hash below is what stops that becoming a loop: the second firing
    // sees the same content and returns without posting.
    fillIds_(sheet)

    var rows = readRows_(sheet)
    if (!rows.length) return

    var hash = hashRows_(rows)
    var props = PropertiesService.getScriptProperties()
    if (props.getProperty(DEBOUNCE_KEY) === hash) {
      Logger.log("Nothing changed since the last sync; skipping.")
      return
    }

    var res = postRows_(rows, true)
    Logger.log(describe_(res))
    if (res.code === 200) props.setProperty(DEBOUNCE_KEY, hash)
  } finally {
    lock.releaseLock()
  }
}

// ── Menu actions ─────────────────────────────────────────────────────────────

function fillInMissingIds() {
  var ui = SpreadsheetApp.getUi()
  var sheet = getReportSheet_()
  if (!sheet) {
    ui.alert("Wrong sheet", 'No tab named "' + SHEET_NAME + '".', ui.ButtonSet.OK)
    return
  }
  var r = fillIds_(sheet)
  ui.alert(
    "IDs filled in",
    r.assigned +
      " row(s) were given an ID.\n" +
      r.matched +
      " of those matched a report already on the site, so they will be updated rather than duplicated.\n" +
      r.created +
      " are new reports.\n\n" +
      (r.alreadyHad + " row(s) already had an ID and were left alone."),
    ui.ButtonSet.OK
  )
}

function syncEverything() {
  var ui = SpreadsheetApp.getUi()
  var sheet = getReportSheet_()
  if (!sheet) return
  if (
    ui.alert(
      "Publish every row?",
      "This sends all rows to the live website. Existing reports are updated in place; nothing is duplicated and nothing is deleted.",
      ui.ButtonSet.OK_CANCEL
    ) !== ui.Button.OK
  )
    return

  fillIds_(sheet)
  var rows = readRows_(sheet)
  var res = postRows_(rows, true)
  if (res.code === 200) {
    PropertiesService.getScriptProperties().setProperty(DEBOUNCE_KEY, hashRows_(rows))
  }
  ui.alert(res.code === 200 ? "Done" : "Failed (" + res.code + ")", describe_(res), ui.ButtonSet.OK)
}

function syncSelectedRows() {
  var ui = SpreadsheetApp.getUi()
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet()
  if (sheet.getName() !== SHEET_NAME) {
    ui.alert("Wrong tab", 'Switch to the "' + SHEET_NAME + '" tab first.', ui.ButtonSet.OK)
    return
  }
  var range = sheet.getActiveRange()
  if (!range) {
    ui.alert("Nothing selected", "Click a cell in the row you want to publish.", ui.ButtonSet.OK)
    return
  }

  fillIds_(sheet)

  var first = Math.max(range.getRow(), 2)
  var last = range.getRow() + range.getNumRows() - 1
  if (last < 2) {
    ui.alert("That is the header row", "Select a row containing a report.", ui.ButtonSet.OK)
    return
  }

  var all = readRows_(sheet)
  var rows = all.filter(function (r) {
    return r.sheetRow >= first && r.sheetRow <= last
  })
  if (!rows.length) {
    ui.alert("No titles found", "The selected rows have no title.", ui.ButtonSet.OK)
    return
  }

  var titles = rows
    .map(function (r) {
      return "• " + r.title
    })
    .join("\n")
  if (
    ui.alert("Publish " + rows.length + " report(s)?", titles + "\n\nThis writes to the live website.", ui.ButtonSet.OK_CANCEL) !==
    ui.Button.OK
  )
    return

  // complete:false — a partial payload cannot tell the server which documents
  // are orphans, so it must not try.
  var res = postRows_(rows, false)
  ui.alert(res.code === 200 ? "Published" : "Failed (" + res.code + ")", describe_(res), ui.ButtonSet.OK)
}

function checkSetup() {
  var ui = SpreadsheetApp.getUi()
  var props = PropertiesService.getScriptProperties()
  var url = props.getProperty("WEBHOOK_URL")
  var secret = props.getProperty("SYNC_SECRET")
  var sheet = getReportSheet_()

  var lines = []
  lines.push((url ? "OK   " : "MISSING   ") + "WEBHOOK_URL" + (url ? " = " + url : ""))
  lines.push((secret ? "OK   " : "MISSING   ") + "SYNC_SECRET" + (secret ? " is set" : ""))
  lines.push((sheet ? "OK   " : "MISSING   ") + 'tab "' + SHEET_NAME + '"')

  if (sheet) {
    var rows = readRows_(sheet)
    var noId = rows.filter(function (r) {
      return !r.reportId
    }).length
    lines.push("     " + rows.length + " rows with a title")
    lines.push((noId ? "TODO " : "OK   ") + noId + " rows still need an ID")
  }

  var triggers = ScriptApp.getProjectTriggers().filter(function (t) {
    return t.getHandlerFunction() === "onSheetChange"
  })
  lines.push((triggers.length ? "OK   " : "MISSING   ") + "automatic trigger on onSheetChange")

  ui.alert("Setup", lines.join("\n"), ui.ButtonSet.OK)
}

// ── Sheet helpers ────────────────────────────────────────────────────────────

function getReportSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
}

function headerIndexes_(sheet) {
  var headers = sheet
    .getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1))
    .getValues()[0]
    .map(function (h) {
      return String(h).trim().toLowerCase()
    })
  return {
    headers: headers,
    reportId: headers.indexOf(ID_HEADER.toLowerCase()),
    series: headers.indexOf("series"),
    title: headers.indexOf("title"),
    status: headers.indexOf("replicationstatus"),
    link: headers.indexOf("link"),
    keywords: headers.indexOf("keywords"),
  }
}

/** Adds the reportId column if it is not there yet, and returns its index. */
function ensureIdColumn_(sheet) {
  var idx = headerIndexes_(sheet)
  if (idx.reportId !== -1) return idx.reportId
  var col = sheet.getLastColumn() + 1
  sheet.getRange(1, col).setValue(ID_HEADER)
  return col - 1
}

function readRows_(sheet) {
  var idx = headerIndexes_(sheet)
  if (idx.title === -1) return []
  var lastRow = sheet.getLastRow()
  if (lastRow < 2) return []
  var values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues()
  var out = []
  for (var i = 0; i < values.length; i++) {
    var title = String(values[i][idx.title] || "").trim()
    if (!title) continue
    var row = {
      sheetRow: i + 2,
      reportId: idx.reportId === -1 ? "" : String(values[i][idx.reportId] || "").trim(),
      series: String(values[i][idx.series] || "").trim(),
      title: title,
      replicationStatus: idx.status === -1 ? "" : String(values[i][idx.status] || "").trim(),
      link: idx.link === -1 ? "" : String(values[i][idx.link] || "").trim(),
    }
    // Only sent when the sheet has a keywords column. Leaving the field out tells
    // the site to keep the keywords it already has; an empty string clears them.
    if (idx.keywords !== -1) row.keywords = String(values[i][idx.keywords] || "").trim()
    out.push(row)
  }
  return out
}

// ── Assigning IDs ────────────────────────────────────────────────────────────

function slugify_(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function safeId_(slug) {
  var clean = slug.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  return "report-" + clean.slice(0, 121).replace(/[-.]$/, "")
}

/**
 * Gives every row without a reportId one.
 *
 * A row whose report already exists on the site gets that document's real id,
 * so publishing updates it instead of creating a twin. This is why step 3 of
 * the setup has to run before the first publish.
 */
function fillIds_(sheet) {
  var col = ensureIdColumn_(sheet)
  var lastRow = sheet.getLastRow()
  if (lastRow < 2) return { assigned: 0, matched: 0, created: 0, alreadyHad: 0 }

  var idx = headerIndexes_(sheet)
  var values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues()

  var blanks = []
  var alreadyHad = 0
  for (var i = 0; i < values.length; i++) {
    var title = String(values[i][idx.title] || "").trim()
    if (!title) continue
    var current = String(values[i][col] || "").trim()
    if (current) {
      alreadyHad++
      continue
    }
    blanks.push({ i: i, title: title })
  }
  if (!blanks.length) return { assigned: 0, matched: 0, created: 0, alreadyHad: alreadyHad }

  var live = fetchLiveReports_()
  var matched = 0
  var created = 0
  var writes = []
  var used = {}

  for (var j = 0; j < blanks.length; j++) {
    var slug = slugify_(blanks[j].title)
    var guess = safeId_(slug)
    var id = ""
    if (live.ids[guess]) id = guess
    else if (live.slugs[slug]) id = live.slugs[slug]

    if (id) matched++
    else {
      id = guess
      // Two new rows with the same title would otherwise get the same id.
      var n = 2
      while (used[id]) id = guess.slice(0, 118) + "-" + n++
      created++
    }
    used[id] = true
    writes.push({ row: blanks[j].i + 2, id: id })
  }

  for (var k = 0; k < writes.length; k++) {
    sheet.getRange(writes[k].row, col + 1).setValue(writes[k].id)
  }
  SpreadsheetApp.flush()

  return { assigned: writes.length, matched: matched, created: created, alreadyHad: alreadyHad }
}

/** Reads the published reports straight from Sanity. No token needed. */
function fetchLiveReports_() {
  var query = encodeURIComponent('*[_type=="replicationReport"]{_id,"s":slug.current}')
  var url =
    "https://" + SANITY_PROJECT + ".apicdn.sanity.io/v2024-01-01/data/query/" + SANITY_DATASET + "?query=" + query
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true })
  var ids = {}
  var slugs = {}
  if (res.getResponseCode() !== 200) {
    Logger.log("WARNING: could not read Sanity (" + res.getResponseCode() + "). New IDs will be generated for every blank row.")
    return { ids: ids, slugs: slugs }
  }
  var docs = JSON.parse(res.getContentText()).result || []
  for (var i = 0; i < docs.length; i++) {
    ids[docs[i]._id] = true
    if (docs[i].s) slugs[docs[i].s] = docs[i]._id
  }
  return { ids: ids, slugs: slugs }
}

// ── Posting ──────────────────────────────────────────────────────────────────

function hashRows_(rows) {
  var s = rows
    .map(function (r) {
      // Every field the site stores. A field left out here means an edit to it
      // alone looks like "no change" and is never published by onSheetChange.
      return [r.reportId, r.series, r.title, r.replicationStatus, r.link, r.keywords || ""].join("\u0001")
    })
    .join("\u0002")
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s)
  return bytes
    .map(function (b) {
      return ((b & 0xff) + 0x100).toString(16).slice(1)
    })
    .join("")
}

function postRows_(rows, complete) {
  var props = PropertiesService.getScriptProperties()
  var url = props.getProperty("WEBHOOK_URL")
  var secret = props.getProperty("SYNC_SECRET")
  if (!url || !secret) {
    return { code: 0, body: "WEBHOOK_URL or SYNC_SECRET is not set in Script Properties." }
  }

  var res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: { "x-sync-secret": secret },
    payload: JSON.stringify({ rows: rows, complete: !!complete }),
    muteHttpExceptions: true,
  })
  return { code: res.getResponseCode(), body: res.getContentText() }
}

/** Turns the server's reply into something a person can act on. */
function describe_(res) {
  if (res.code !== 200) {
    return "The website rejected the sync.\n\nHTTP " + res.code + "\n" + res.body
  }
  var d
  try {
    d = JSON.parse(res.body)
  } catch (e) {
    return "Unexpected reply:\n" + res.body
  }

  var lines = []
  lines.push(d.written + " report(s) written from " + d.received + " row(s) sent.")

  if (d.skipped && d.skipped.length) {
    lines.push("")
    lines.push(d.skipped.length + " row(s) were NOT published:")
    for (var i = 0; i < Math.min(d.skipped.length, 10); i++) {
      var s = d.skipped[i]
      lines.push("  row " + (s.sheetRow || "?") + " — " + s.reason)
    }
    if (d.skipped.length > 10) lines.push("  …and " + (d.skipped.length - 10) + " more")
  }

  if (d.unknownJournals && d.unknownJournals.length) {
    lines.push("")
    lines.push("Journals not yet in the website's list: " + d.unknownJournals.join(", "))
    lines.push("They still appear on the site, but add them to the schema so the filter is tidy.")
  }

  if (d.rowsMissingId) {
    lines.push("")
    lines.push(d.rowsMissingId + " row(s) had no reportId. Run 'Fill in missing IDs'.")
  }

  if (d.orphans && d.orphans.length) {
    lines.push("")
    lines.push(d.orphans.length + " report(s) are on the site with no row in this sheet:")
    for (var k = 0; k < Math.min(d.orphans.length, 10); k++) lines.push("  " + d.orphans[k].title)
    lines.push("Nothing is ever deleted automatically — remove them in Studio if they should go.")
  }

  lines.push("")
  lines.push("Allow up to 60 seconds, then reload the reports page.")
  return lines.join("\n")
}
