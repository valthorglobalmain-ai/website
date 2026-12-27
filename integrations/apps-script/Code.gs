// VALTHOR lead management. Runs as valthorglobalmain@gmail.com.
// Run setup() once, then deploy as a web app (execute as: Me).
var TZ = 'Asia/Kolkata';
var ROOT = 'VALTHOR GLOBAL — Business Operations';
var SUB = 'Website Leads & Enquiries';
var LEAD_STATUS = ['New','Contacted','Follow-up Required','Meeting Scheduled','Qualified','Proposal Sent','Negotiation','Converted','Lost','On Hold'];
var PARTNER_STATUS = ['New Application','Under Review','Shortlisted','Meeting Scheduled','Pilot Proposed','Agreement Pending','Active Partner','Rejected','Inactive'];
var PRIORITY = ['High','Medium','Low'];
var COMMON = ['Submission ID','Submission Date','Submission Time','Full Name','Company Name','Email Address','Phone Number','Website','City','State','Country','Industry','Service Interested In','Budget','Requirements','Message','Form Type','Source Page','UTM Source','UTM Medium','UTM Campaign','Consent Status','Lead Status','Priority','Assigned To','Next Follow-up Date','Last Contacted Date','Estimated Deal Value','Actual Deal Value','Email Notification Status','Internal Notes','All Submitted Fields'];
var PARTNER = ['Partnership ID','Applicant Name','Organization Name','Designation','Email','Mobile Number','Website','Portfolio URL','LinkedIn URL','Business Location','Industry','Core Expertise','Years of Experience','Team Size','Partnership Model','Services They Offer','Services They Require','Proposed Collaboration','Expected Deliverables','Preferred Timeline','Additional Information','Partnership Status','Evaluation Score','Meeting Date','Assigned Manager','Follow-up Date','Agreement Status','Internal Remarks'];
var PARTNER_COLS = PARTNER.concat(['Submission ID','Submission Date','Submission Time','Source Page','UTM Source','UTM Medium','UTM Campaign','Consent Status','Email Notification Status','All Submitted Fields']);
var FILES = {
  master: ['01 - VALTHOR Master Lead Tracker', 'Leads', COMMON.concat(['Partnership Model'])],
  enquiries: ['02 - Contact and Service Enquiries', 'Enquiries', COMMON],
  projects: ['03 - Project Requests', 'Requests', COMMON],
  assessments: ['04 - Assessment Results', 'Results', COMMON],
  partnerships: ['05 - Partnership Applications', 'Applications', PARTNER_COLS],
  careers: ['06 - Career Applications', 'Applications', COMMON],
  errors: ['07 - Submission Errors', 'Errors', ['Error ID','Time','Submission ID','Step','Message']]
};
// Columns the website may update on an existing row. Everything else belongs to staff.
var SYSTEM_UPDATES = ['Email Notification Status'];

function props() { return PropertiesService.getScriptProperties(); }

function folder(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function setup() {
  var dir = folder(folder(DriveApp.getRootFolder(), ROOT), SUB);
  Object.keys(FILES).forEach(function (key) {
    var spec = FILES[key], id = props().getProperty('file_' + key), book;
    if (id) return;
    book = SpreadsheetApp.create(spec[0]);
    book.setSpreadsheetTimeZone(TZ);
    DriveApp.getFileById(book.getId()).moveTo(dir);
    format(book.getSheets()[0].setName(spec[1]), spec[2]);
    if (key === 'errors') format(book.insertSheet('Mail Log'), ['Key','Sent At']);
    props().setProperty('file_' + key, book.getId());
  });
  dashboard();
  if (!props().getProperty('SECRET')) props().setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props().getProperty('CRON_SECRET')) props().setProperty('CRON_SECRET', Utilities.getUuid() + Utilities.getUuid());
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('retry').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('followUps').timeBased().atHour(9).everyDays(1).inTimezone(TZ).create();
  Logger.log('Folder: ' + dir.getUrl());
  Object.keys(FILES).forEach(function (k) { Logger.log(FILES[k][0] + ': ' + SpreadsheetApp.openById(props().getProperty('file_' + k)).getUrl()); });
}

function format(sheet, headers) {
  var rows = 1000, n = headers.length;
  if (sheet.getMaxColumns() < n) sheet.insertColumnsAfter(sheet.getMaxColumns(), n - sheet.getMaxColumns());
  var head = sheet.getRange(1, 1, 1, n);
  head.setValues([headers]).setBackground('#000000').setFontColor('#ffffff').setFontWeight('bold')
    .setBorder(null, null, true, null, null, null, '#d71920', SpreadsheetApp.BorderStyle.SOLID_THICK);
  var all = sheet.getRange(1, 1, rows, n);
  all.setWrap(true).setVerticalAlignment('top');
  var banding = all.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  banding.setHeaderRowColor('#000000').setFirstRowColor('#ffffff').setSecondRowColor('#f5f0f0');
  sheet.setFrozenRows(1);
  all.createFilter();
  sheet.setColumnWidths(1, n, 160);
  var rules = [];
  headers.forEach(function (h, i) {
    var col = sheet.getRange(2, i + 1, rows - 1, 1);
    var list = h === 'Lead Status' ? LEAD_STATUS : h === 'Partnership Status' ? PARTNER_STATUS : h === 'Priority' ? PRIORITY : null;
    if (list) col.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build());
    if (/Date$/.test(h)) col.setNumberFormat('yyyy-mm-dd');
    if (/Deal Value$/.test(h)) col.setNumberFormat('₹#,##,##0');
    if (/(Requirements|Message|All Submitted|Services They|Proposed|Deliverables|Notes|Remarks)/.test(h)) sheet.setColumnWidth(i + 1, 280);
    if (/Status$/.test(h) && list) {
      [['Converted','#d9ead3'],['Active Partner','#d9ead3'],['Lost','#eeeeee'],['Rejected','#eeeeee'],['New','#fce5cd'],['New Application','#fce5cd']].forEach(function (c) {
        rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(c[0]).setBackground(c[1]).setRanges([col]).build());
      });
    }
    if (h === 'Next Follow-up Date' || h === 'Follow-up Date') {
      var a1 = sheet.getRange(2, i + 1).getA1Notation().replace('2', '');
      rules.push(SpreadsheetApp.newConditionalFormatRule()
        .whenFormulaSatisfied('=AND(ISNUMBER($' + a1 + '2), $' + a1 + '2<TODAY())')
        .setBackground('#d71920').setFontColor('#ffffff').setRanges([col]).build());
    }
  });
  sheet.setConditionalFormatRules(rules);
  head.protect().setDescription('Column headers').setWarningOnly(true);
}

function dashboard() {
  var book = SpreadsheetApp.openById(props().getProperty('file_master'));
  if (book.getSheetByName('Dashboard')) return;
  var d = book.insertSheet('Dashboard', 0);
  function col(h) { var l = book.getSheetByName('Leads').getRange(1, FILES.master[2].indexOf(h) + 1).getA1Notation().replace('1', ''); return 'Leads!' + l + '2:' + l; }
  var id = col('Submission ID'), date = col('Submission Date'), status = col('Lead Status'), next = col('Next Follow-up Date'), type = col('Form Type'), service = col('Service Interested In'), source = col('UTM Source'), est = col('Estimated Deal Value'), act = col('Actual Deal Value');
  var open = status + ',"<>Converted",' + status + ',"<>Lost"';
  var metrics = [
    ['Total business enquiries', '=COUNTIF(' + id + ',"VAL-*")'],
    ["Today's enquiries", '=COUNTIF(' + date + ',TODAY())'],
    ['Last 7 days', '=COUNTIFS(' + date + ',">="&(TODAY()-6))'],
    ['This month', '=COUNTIFS(' + date + ',">="&(EOMONTH(TODAY(),-1)+1))'],
    ['Partnership applications', '=COUNTIF(' + type + ',"Partnership Application")'],
    ['Qualified leads', '=COUNTIF(' + status + ',"Qualified")'],
    ['Pending follow-ups', '=COUNTIFS(' + next + ',">="&TODAY(),' + open + ')'],
    ['Overdue follow-ups', '=COUNTIFS(' + next + ',"<"&TODAY(),' + next + ',">0",' + open + ')'],
    ['Meetings scheduled', '=COUNTIF(' + status + ',"Meeting Scheduled")'],
    ['Proposals sent', '=COUNTIF(' + status + ',"Proposal Sent")'],
    ['Converted clients', '=COUNTIF(' + status + ',"Converted")'],
    ['Conversion rate', '=IFERROR(B12/B2,0)'],
    ['Estimated pipeline value', '=SUMIFS(' + est + ',' + open + ')'],
    ['Converted deal value', '=SUMIFS(' + act + ',' + status + ',"Converted")'],
    ['Most requested service', '=IFERROR(INDEX(SORT(FILTER({UNIQUE(FILTER(' + service + ',' + service + '<>"")),COUNTIF(' + service + ',UNIQUE(FILTER(' + service + ',' + service + '<>"")))},TRUE),2,FALSE),1,1),"—")'],
    ['Top lead source', '=IFERROR(INDEX(SORT({UNIQUE(FILTER(' + source + ',' + source + '<>"")),COUNTIF(' + source + ',UNIQUE(FILTER(' + source + ',' + source + '<>"")))},2,FALSE),1,1),"Direct")'],
    ['Submission errors logged', 0]
  ];
  d.getRange(1, 1, 1, 2).setValues([['VALTHOR Dashboard', 'Value']]).setBackground('#000000').setFontColor('#ffffff').setFontWeight('bold');
  d.getRange(2, 1, metrics.length, 2).setValues(metrics);
  d.getRange('B13').setNumberFormat('0.0%');
  d.getRange('B14:B15').setNumberFormat('₹#,##,##0');
  d.setColumnWidth(1, 240).setColumnWidth(2, 180).setFrozenRows(1);
  d.getRange('D1').setFormula('=IFERROR(QUERY({ARRAYFORMULA(IF(ISNUMBER(' + date + '),TEXT(' + date + ',"yyyy-mm"),""))},"select Col1, count(Col1) where Col1<>\'\' group by Col1 label Col1 \'Month\', count(Col1) \'Leads\'",0),"Month")');
  d.getRange('G1').setFormula('=IFERROR(QUERY({' + service + '},"select Col1, count(Col1) where Col1 is not null group by Col1 label Col1 \'Service\', count(Col1) \'Leads\'",0),"Service")');
  d.getRange('J1').setFormula('=IFERROR(QUERY({ARRAYFORMULA(IF(' + id + '="","",IF(' + source + '="","Direct",' + source + ')))},"select Col1, count(Col1) where Col1<>\'\' group by Col1 label Col1 \'Source\', count(Col1) \'Leads\'",0),"Source")');
  d.getRange('M1:N5').setValues([['Stage','Leads'],['All leads',''],['Qualified or later',''],['Proposal or later',''],['Converted','']]);
  d.getRange('N2:N5').setFormulas([['=B2'], ['=SUM(COUNTIF(' + status + ',{"Qualified","Proposal Sent","Negotiation","Converted"}))'], ['=SUM(COUNTIF(' + status + ',{"Proposal Sent","Negotiation","Converted"}))'], ['=B12']]);
  var model = col('Partnership Model');
  d.getRange('P1').setFormula('=IFERROR(QUERY({' + model + '},"select Col1, count(Col1) where Col1 is not null group by Col1 label Col1 \'Partnership model\', count(Col1) \'Applications\'",0),"Partnership model")');
  [['Monthly lead growth','D1:E50',Charts.ChartType.LINE],['Leads by service','G1:H50',Charts.ChartType.BAR],['Leads by source','J1:K50',Charts.ChartType.PIE],['Conversion funnel','M1:N5',Charts.ChartType.BAR],['Partnership categories','P1:Q10',Charts.ChartType.COLUMN]].forEach(function (c, i) {
    d.insertChart(d.newChart().setChartType(c[2]).addRange(d.getRange(c[1])).setNumHeaders(1)
      .setOption('title', c[0]).setOption('colors', ['#d71920','#000000','#888888'])
      .setPosition(20 + Math.floor(i / 2) * 18, i % 2 ? 8 : 1, 0, 0).build());
  });
  d.protect().setDescription('Formulas').setWarningOnly(true);
}

// Stops spreadsheet formula injection: text that looks like a formula is stored as text.
function safe(v) {
  v = v == null ? '' : String(v).slice(0, 45000);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function sheetFor(key) {
  return SpreadsheetApp.openById(props().getProperty('file_' + key)).getSheetByName(FILES[key][1]);
}

function findRow(sheet, column, value) {
  if (sheet.getLastRow() < 2) return 0;
  var hit = sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(value).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

// Matches columns by header name, so staff may reorder or add columns.
function upsert(key, ref, values) {
  var sheet = sheetFor(key);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var row = findRow(sheet, headers.indexOf('Submission ID') + 1, ref);
  if (row) {
    SYSTEM_UPDATES.forEach(function (h) {
      var i = headers.indexOf(h);
      if (i >= 0 && values[h]) sheet.getRange(row, i + 1).setValue(safe(values[h]));
    });
    return;
  }
  var defaults = { 'Lead Status': 'New', 'Partnership Status': 'New Application' };
  sheet.appendRow(headers.map(function (h) { return safe(values[h] || defaults[h] || ''); }));
}

function mail(d) {
  var log = SpreadsheetApp.openById(props().getProperty('file_errors')).getSheetByName('Mail Log');
  if (findRow(log, 1, d.key)) return { ok: true };
  var left = MailApp.getRemainingDailyQuota();
  // The last 20 sends of the day are kept for team notifications.
  if (left < (d.customer ? 21 : 1)) return { ok: false, quota: true };
  var url = SpreadsheetApp.openById(props().getProperty('file_' + d.sheet)).getUrl();
  var message = {
    to: d.to, subject: d.subject, name: 'VALTHOR GLOBAL',
    body: d.text.split('{{SHEET_URL}}').join(url),
    htmlBody: d.html.split('{{SHEET_URL}}').join(url)
  };
  if (d.replyTo) message.replyTo = d.replyTo;
  MailApp.sendEmail(message);
  log.appendRow([d.key, new Date()]);
  return { ok: true };
}

function handle(action, d) {
  if (action === 'row') {
    upsert(d.sheet, d.ref, d.values);
    if (d.master) upsert('master', d.ref, d.values);
    return { ok: true };
  }
  if (action === 'mail') return mail(d);
  if (action === 'error') {
    var sheet = sheetFor('errors');
    if (!findRow(sheet, 1, d.id)) sheet.appendRow([d.id, d.created, d.ref, d.step, d.message].map(safe));
    var board = SpreadsheetApp.openById(props().getProperty('file_master')).getSheetByName('Dashboard');
    board.getRange('B18').setValue(sheet.getLastRow() - 1);
    return { ok: true };
  }
  if (action === 'health') return { ok: true, remaining: MailApp.getRemainingDailyQuota() };
  return { ok: false, error: 'Unknown action' };
}

function verify(body) {
  var secret = props().getProperty('SECRET');
  if (!secret || Math.abs(Date.now() - Number(body.ts)) > 300000) return false;
  var expected = Utilities.computeHmacSha256Signature(body.ts + '.' + body.payload, secret, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  return expected === body.sig;
}

function doPost(e) {
  var out;
  try {
    var body = JSON.parse(e.postData.contents);
    if (!verify(body)) out = { ok: false, error: 'Access denied' };
    else {
      var request = JSON.parse(body.payload);
      var lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try { out = handle(request.action, request.data); } finally { lock.releaseLock(); }
    }
  } catch (err) {
    console.error(err);
    out = { ok: false, error: 'Request failed' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Set the APP_URL script property to the website address to enable retries.
function retry() {
  var url = props().getProperty('APP_URL');
  if (!url) return;
  UrlFetchApp.fetch(url + '/api/cron/deliver', { method: 'post', headers: { Authorization: 'Bearer ' + props().getProperty('CRON_SECRET') }, muteHttpExceptions: true });
}

// Daily reminder of overdue follow-ups. Recipient: script property NOTIFY_TO.
function followUps() {
  var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), due = [];
  [['master', 'Next Follow-up Date', 'Lead Status'], ['partnerships', 'Follow-up Date', 'Partnership Status']].forEach(function (s) {
    var values = sheetFor(s[0]).getDataRange().getValues(), h = values.shift();
    values.forEach(function (r) {
      var when = r[h.indexOf(s[1])], status = r[h.indexOf(s[2])];
      if (when instanceof Date && Utilities.formatDate(when, TZ, 'yyyy-MM-dd') <= today && ['Converted','Lost','Rejected','Inactive'].indexOf(status) < 0)
        due.push(r[h.indexOf('Submission ID')] + ' — ' + status);
    });
  });
  if (due.length && MailApp.getRemainingDailyQuota() > 0)
    MailApp.sendEmail(props().getProperty('NOTIFY_TO') || 'valthorglobalmain@gmail.com', '[VALTHOR] ' + due.length + ' follow-ups due', due.join('\n'));
}
