const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const puppeteerWorker = require('./workers/puppeteerWorker');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/sample_target', express.static(path.join(__dirname, 'sample_target')));

const upload = multer({ dest: path.join(__dirname, 'uploads') });

app.post('/upload', upload.single('file'), (req, res) => {
  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const json = xlsx.utils.sheet_to_json(sheet, { defval: '' });
    const id = Date.now().toString();
    fs.writeFileSync(path.join(__dirname, 'uploads', id + '.json'), JSON.stringify(json));
    res.json({ ok: true, id, preview: json.slice(0, 20) });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.post('/start', async (req, res) => {
  const { id, config } = req.body;
  try {
    const json = JSON.parse(fs.readFileSync(path.join(__dirname, 'uploads', id + '.json')));
    const results = await puppeteerWorker.runBatch(json, config);

    const createCsvWriter = require('csv-writer').createObjectCsvWriter;
    const outputPath = path.join(__dirname, 'outputs', id + '-result.csv');
    const header = Object.keys(results[0] || {}).map(k => ({ id: k, title: k }));
    const csvWriter = createCsvWriter({ path: outputPath, header });
    await csvWriter.writeRecords(results);

    res.json({ ok: true, download: `/outputs/${path.basename(outputPath)}` });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.use('/outputs', express.static(path.join(__dirname, 'outputs')));

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('🚀 auto-boq running on port', PORT));
