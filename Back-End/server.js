require('dotenv').config();

const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'Front-End')));

const supabase = createClient(
  process.env.SUPABASE_PROJECT_URL,
  process.env.SUPABASE_PROJECT_KEY
);

app.get('/api/trending', async (req, res) => {
  try {
    const response = await fetch(
      'https://rss.applemarketingtools.com/api/v2/us/music/most-played/12/songs.json'
    );

    if (!response.ok) {
      return res.status(500).json({ error: 'Failed to load songs.' });
    }

    const data = await response.json();
    res.json(data.feed.results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load songs.' });
  }
});

app.get('/api/search', async (req, res) => {
  const term = req.query.term;

  if (!term) {
    return res.status(400).json({ error: 'Search term is required.' });
  }

  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10`
    );

    if (!response.ok) {
      return res.status(500).json({ error: 'Search failed.' });
    }

    const data = await response.json();
    res.json(data.results);
  } catch (error) {
    res.status(500).json({ error: 'Search failed.' });
  }
});

app.get('/api/ratings', async (req, res) => {
  const { data, error } = await supabase
    .from('ratings')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Could not load ratings.' });
  }

  res.json(data);
});

app.post('/api/ratings', async (req, res) => {
  const { song, artist, rating, comment } = req.body;
  const score = Number(rating);

  if (
    typeof song !== 'string' || !song.trim() ||
    typeof artist !== 'string' || !artist.trim() ||
    !Number.isInteger(score) || score < 1 || score > 5
  ) {
    return res.status(400).json({ error: 'Invalid rating information.' });
  }

  const { data, error } = await supabase
    .from('ratings')
    .insert([{
      song: song.trim(),
      artist: artist.trim(),
      rating: score,
      comment: typeof comment === 'string' ? comment.trim() : ''
    }])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: 'Could not save rating.' });
  }

  res.status(201).json(data);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});