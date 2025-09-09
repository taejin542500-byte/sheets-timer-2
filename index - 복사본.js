const { google } = require('googleapis');
const keys = require('./fluent-limiter-471602-c0-cd4bdd284674.json');  // 여기만 바꿈

const SPREADSHEET_ID = '1xiaIeQN-_IN1GsjUU9uv0NZ-caXYvmNrLkfq7dooFSU';
const SHEET_NAME = '리저 알림';

const INTERVAL = 1; // 1초

const auth = new google.auth.GoogleAuth({
  credentials: keys,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

function formatTime(date) {
  return date.toTimeString().split(' ')[0];
}

async function startTimers() {
  console.log('타이머 시작');

  const startTimed4 = 840;
  const startTimee4 = 900;

  const maxSteps = Math.ceil(Math.max(startTimed4, startTimee4) / INTERVAL);

  const now = new Date();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!C4`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[formatTime(now)]],
    },
  });

  let wroteRijeo = false;

  for (let step = 0; step <= maxSteps; step++) {
    const timeLeftd4 = Math.max(startTimed4 - step * INTERVAL, 0);
    const timeLefte4 = Math.max(startTimee4 - step * INTERVAL, 0);

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        valueInputOption: 'RAW',
        data: [
          { range: `${SHEET_NAME}!D4`, values: [[timeLeftd4]] },
          { range: `${SHEET_NAME}!E4`, values: [[timeLefte4]] },
        ],
      },
    });

    if (timeLeftd4 === 0 && !wroteRijeo) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!C9`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [["리저 ".repeat(14).trim()]],
        },
      });
      wroteRijeo = true;
    }

    if (timeLefte4 === 0 && wroteRijeo) {
      await sheets.spreadsheets.values.clear({
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!C9`,
      });
      wroteRijeo = false;
    }

    console.log(`진행중... D4:${timeLeftd4}초, E4:${timeLefte4}초`);

    await new Promise(resolve => setTimeout(resolve, INTERVAL * 1000));
  }

  console.log('타이머 완료');
}

startTimers().catch(console.error);
