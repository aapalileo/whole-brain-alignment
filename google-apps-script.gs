/**
 * Brain Dominance Test - Google Sheet writer + admin reader
 * Paste into Extensions > Apps Script of your Google Sheet, then Deploy as a Web app
 * (Execute as: Me, Who has access: Anyone).
 *
 * IMPORTANT: change ADMIN_KEY below to your own secret before deploying. The admin page
 * uses it to read results; anyone without it cannot pull the data.
 */

var ADMIN_KEY = "changeme";

var HEADERS = [
  "Timestamp","Organization","Your name","Your role / title","Industry",
  "Personal Primary","Personal Secondary","Personal Tertiary","Personal Fourth",
  "Org Primary","Org Secondary","Org Tertiary","Org Fourth",
  "Personal Analyst %","Personal Builder %","Personal Connector %","Personal Dreamer %",
  "Org Analyst %","Org Builder %","Org Connector %","Org Dreamer %",
  "Raw answers (JSON)"
];

function doPost(e){
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Responses");
    if (!sheet) sheet = ss.insertSheet("Responses");
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    var data = {};
    try { data = JSON.parse(e.postData.contents); } catch (err) {}

    var row = HEADERS.map(function(h){ return (data[h] !== undefined && data[h] !== null) ? data[h] : ""; });
    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ok:true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false, error:String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// The admin page reads results via JSONP: doGet(?callback=fn&key=SECRET)
function doGet(e){
  var cb = (e && e.parameter) ? e.parameter.callback : null;
  if (!cb) {
    return ContentService.createTextOutput("Brain Dominance Test endpoint is live.");
  }
  var out;
  if (!e.parameter.key || e.parameter.key !== ADMIN_KEY) {
    out = {ok:false, error:"unauthorized"};
  } else {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Responses");
    var rows = [];
    if (sheet && sheet.getLastRow() > 1) {
      var v = sheet.getDataRange().getValues();
      var head = v[0];
      for (var i = 1; i < v.length; i++) {
        var o = {};
        for (var j = 0; j < head.length; j++) { o[head[j]] = v[i][j]; }
        rows.push(o);
      }
    }
    out = {ok:true, rows:rows};
  }
  return ContentService.createTextOutput(cb + "(" + JSON.stringify(out) + ")")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
