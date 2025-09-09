const express = require('express');
const app = express();
const port = 3000;

const { google } = require('googleapis');
const keys = require('./fluent-limiter-471602-c0-cd4bdd284674.json');

let intervalId = null; // 현재 실행 중인 타이머 ID 저장
let wroteRijeo = false;
let startTime = null;

app.get('/start', async (req, res) => {
  console.log('⏱️ /start 호출됨');

  // 기존 타이머가 있으면 멈춤
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log('⏹️ 기존 타이머 중단');
  }

  wroteRijeo = false;
  startTime = null;

  const auth = new google.auth.GoogleAuth({
    credentials: keys,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  const spreadsheetId = '1xiaIeQN-_IN1GsjUU9uv0NZ-caXYvmNrLkfq7dooFSU';
  const sheetName = '리저 알림';

  const startTimed4 = 840;
  const startTimee4 = 900;
  const interval = 1; // 1초마다
  const delay = interval * 1000;

  let step = 0;
  let maxSteps = Math.ceil(Math.max(startTimed4, startTimee4) / interval);

  // 최초 시작 시간 기록 (C4)
  if (!startTime) {
    startTime = new Date();
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!C4`,
      valueInputOption: 'RAW',
      requestBody: { values: [[formatTime(startTime)]] },
    });
  }

  intervalId = setInterval(async () => {
    try {
      const timeLeftD4 = Math.max(startTimed4 - step * interval, 0);
      const timeLeftE4 = Math.max(startTimee4 - step * interval, 0);

      // D4, E4 업데이트
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        requestBody: {
          data: [
            { range: `${sheetName}!D4`, values: [[timeLeftD4]] },
            { range: `${sheetName}!E4`, values: [[timeLeftE4]] },
          ],
          valueInputOption: 'RAW',
        },
      });

      // E4가 0일 때 "리저" 표시
      if (timeLeftD4 === 0 && !wroteRijeo) {
        await sheets.spreadsheets.values.update({
          spreadsheetId,
          range: `${sheetName}!C9`,
          valueInputOption: 'RAW',
          requestBody: { values: [['리저 '.repeat(14).trim()]] },
        });
        wroteRijeo = true;
      }

      // D4가 0일 때 "리저" 제거
      if (timeLeftE4 === 0 && wroteRijeo) {
        await sheets.spreadsheets.values.update({
          spreadsheetId,
          range: `${sheetName}!C9`,
          valueInputOption: 'RAW',
          requestBody: { values: [['']] },
        });
        wroteRijeo = false;
      }

      step++;
      if (step > maxSteps) {
        clearInterval(intervalId);
        intervalId = null;
        console.log('✅ 타이머 완료');
      }
    } catch (error) {
      console.error('타이머 동작 중 오류:', error);
      clearInterval(intervalId);
      intervalId = null;
    }
  }, delay);

  res.send('타이머 시작됨!');
});

app.listen(port, () => {
  console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
});

function formatTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function pad(n) {
  return n < 10 ? '0' + n : n;
}
