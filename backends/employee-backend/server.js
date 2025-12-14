const express = require('express');
require('dotenv').config();
const app = express();
app.use(express.json());

app.post('/attendance', (req, res) => res.json({ success: true }));
app.post('/leave', (req, res) => res.json({ success: true }));
app.get('/salary', (req, res) => res.json(['Basic: 30000', 'HRA: 10000', 'Bonus: 5000']));
app.get('/notifications', (req, res) => res.json(['Payslip generated', 'Leave approved']));
app.get('/payslip', (req, res) => res.send('PDF generation here'));

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
