import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON and form bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    console.log('Hello World!');
});

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server listening on http://localhost:${PORT}`);
});