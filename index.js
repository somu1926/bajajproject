require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

function buildUserId() {
  const fullName = (process.env.FULL_NAME || 'john doe')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_');
  const dob = process.env.DOB || '17091999';
  return `${fullName}_${dob}`;
}

function isIntegerString(s) {
  return /^-?\d+$/.test(s);
}

app.post('/bfhl', (req, res) => {
  try {
    const payload = req.body;
    if (!payload || !Array.isArray(payload.data)) {
      return res.status(400).json({
        is_success: false,
        message: 'Invalid request: body must be JSON with a top-level "data" array'
      });
    }

    const data = payload.data;
    const even_numbers = [];
    const odd_numbers = [];
    const alphabets = [];
    const special_characters = [];
    let sum = 0;
    const letterChars = [];

    data.forEach(item => {
      const s = String(item);
      for (const ch of s) {
        if (/[A-Za-z]/.test(ch)) letterChars.push(ch);
      }

      if (isIntegerString(s)) {
        const n = parseInt(s, 10);
        sum += n;
        if (n % 2 === 0) even_numbers.push(String(s));
        else odd_numbers.push(String(s));
      } else if (/^[A-Za-z]+$/.test(s)) {
        alphabets.push(s.toUpperCase());
      } else {
        special_characters.push(s);
      }
    });

    const reversedLetters = letterChars.reverse();
    const concatArr = reversedLetters.map((ch, idx) =>
      idx % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()
    );
    const concat_string = concatArr.join('');

    const response = {
      is_success: true,
      user_id: buildUserId(),
      email: process.env.EMAIL || 'john@xyz.com',
      roll_number: process.env.ROLL_NUMBER || 'ABCD123',
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: String(sum),
      concat_string
    };

    return res.status(200).json(response);
  } catch (err) {
    console.error('Error in /bfhl:', err);
    return res.status(500).json({ is_success: false, message: 'Internal server error' });
  }
});

app.get('/bfhl', (req, res) => {
  res.json({
    operation_code: 1
  });
});


app.get('/', (req, res) => res.send('BFHL API is running. POST to /bfhl'));

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
