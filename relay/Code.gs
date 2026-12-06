/**
 * CHN Parts desk: mail relay for chnpartss@gmail.com (Google Apps Script web app).
 * Lets the desk read the shop inbox and reply to customers without each person signing in to Gmail.
 *
 * Safety rules, enforced here:
 *  - Every call must carry the secret key below.
 *  - Reading: inbox threads only (search is forced to start with in:inbox).
 *  - Sending: only as a reply to a message that a customer sent to this mailbox,
 *    so it can only go back to the address that wrote in. No new mails to other addresses.
 *  - The desk sends only after a person presses Approve.
 *
 * Setup: see the README in the repository (Settings page of the desk has the same steps).
 */
const SECRET = 'CHANGE-ME-to-a-long-random-word';

function doGet() {
  return ContentService.createTextOutput('CHN Parts mail relay is running.');
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ error: 'bad request' }); }
  if (!req || SECRET.indexOf('CHANGE-ME') === 0 || req.secret !== SECRET) return out({ error: 'not allowed' });
  try {
    var me = Session.getEffectiveUser().getEmail().toLowerCase();
    if (req.action === 'profile') return out({ email: me });

    if (req.action === 'threads') {
      var q = 'in:inbox ' + String(req.q || 'newer_than:30d').replace(/\bin:\S+/g, '');
      var ts = GmailApp.search(q, 0, Math.min(Number(req.max) || 15, 30));
      return out({ threads: ts.map(function (t) { return { id: t.getId() }; }) });
    }

    if (req.action === 'thread') {
      var t = GmailApp.getThreadById(String(req.id));
      if (!t) return out({ error: 'not found' });
      if (!t.isInInbox()) return out({ error: 'not in the inbox' });
      return out({ messages: t.getMessages().map(function (m) {
        return { id: m.getId(), sender: m.getFrom(), subject: m.getSubject(), date: m.getDate().toISOString(),
          plaintextBody: m.getPlainBody().slice(0, 20000), rfcId: m.getHeader('Message-ID'),
          viewUrl: 'https://mail.google.com/mail/u/0/#all/' + t.getId() };
      }) });
    }

    if (req.action === 'reply') {
      var m = GmailApp.getMessageById(String(req.messageId));
      if (!m) return out({ error: 'not found' });
      var from = (m.getFrom().match(/<([^>]+)>/) || [null, m.getFrom()])[1].trim().toLowerCase();
      if (from === me) return out({ error: 'can only reply to a customer mail' });
      if (m.getDate().getTime() < Date.now() - 60 * 24 * 3600 * 1000) return out({ error: 'the customer mail is older than 60 days' });
      var opts = {};
      if (req.attachment && req.attachment.content) {
        opts.attachments = [Utilities.newBlob(Utilities.base64Decode(req.attachment.content), req.attachment.mimeType || 'application/pdf', req.attachment.filename || 'document.pdf')];
      }
      m.reply(String(req.body || ''), opts);   // goes only to the sender of that message, in the same thread
      return out({ ok: true });
    }
    return out({ error: 'unknown action' });
  } catch (err) {
    return out({ error: String(err && err.message || err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
