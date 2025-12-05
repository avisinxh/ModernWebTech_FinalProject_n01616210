const fetch = require('node-fetch');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const Movie = require('../models/Movie');
const mongoose = require('mongoose');

const THUMB_W = parseInt(process.env.THUMB_WIDTH || '300', 10);
const THUMB_H = parseInt(process.env.THUMB_HEIGHT || '450', 10);
const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads');

async function ensureUploadDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

exports.seedInitialMovies = async () => {
  const count = await Movie.countDocuments();
  if (count > 0) return;
  try {
    // sample public API (no key required)
    const res = await fetch('https://api.sampleapis.com/movies/action');
    const arr = await res.json();
    await ensureUploadDir();
    const toInsert = arr.slice(0, 8).map((m, i) => ({
      name: m.title || m.name || `Sample ${i}`,
      description: m.plot || m.description || 'No description',
      year: m.year || 0,
      genres: m.genres || [],
      rating: m.rating ? Number(m.rating) : 0,
      thumbnail: m.posterURL || m.poster || '',
      seeded: true
    }));
    // save thumbnails as-is if URL exists; we store URL or blank
    await Movie.insertMany(toInsert);
    console.log('Seeded movies.');
  } catch (err) {
    console.error('Seed failed', err.message);
  }
};

exports.list = async (req, res) => {
  const movies = await Movie.find().sort({ createdAt: -1 }).lean();
  res.render('index', { movies });
};

exports.getAdd = (req, res) => res.render('movies/add', { errors: null, data: {} });

exports.postAdd = async (req, res) => {
  const { body, file } = req;
  // validation handled by middleware; assume validated
  const movie = new Movie({
    name: body.name,
    description: body.description,
    year: body.year ? Number(body.year) : undefined,
    genres: body.genres ? body.genres.split(',').map(s => s.trim()) : [],
    rating: body.rating ? Number(body.rating) : undefined,
    user: req.session.user.id

  });

  await ensureUploadDir();
  if (file) {
    const filename = `thumb-${Date.now()}${path.extname(file.originalname)}`;
    const out = path.join(UPLOAD_DIR, filename);
    // resize to required dims
    await sharp(file.buffer).resize(THUMB_W, THUMB_H).toFile(out);
    movie.thumbnail = `/public/uploads/${filename}`;
  } else {
    movie.thumbnail = body.thumbnail || ''; // if user provided URL
  }

  await movie.save();
  res.redirect('/');
};

exports.getDetails = async (req, res) => {
  const m = await Movie.findById(req.params.id).populate('user', 'username').lean();
  if (!m) return res.status(404).send('Not found');
  res.render('movies/details', { movie: m });
};

exports.getEdit = async (req, res) => {
  const m = await Movie.findById(req.params.id).lean();
  if (!m) return res.status(404).send('Not found');
  res.render('movies/edit', { errors: null, data: m });
};

exports.postEdit = async (req, res) => {
  const { body, file } = req;
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).send('Not found');
  // prevent editing seeded movies
  if (movie.seeded) return res.status(403).send('Seeded movies cannot be edited');
  movie.name = body.name;
  movie.description = body.description;
  movie.year = body.year ? Number(body.year) : undefined;
  movie.genres = body.genres ? body.genres.split(',').map(s => s.trim()) : [];
  movie.rating = body.rating ? Number(body.rating) : undefined;

  await ensureUploadDir();
  if (file) {
    const filename = `thumb-${Date.now()}${path.extname(file.originalname)}`;
    const out = path.join(UPLOAD_DIR, filename);
    await sharp(file.buffer).resize(THUMB_W, THUMB_H).toFile(out);
    movie.thumbnail = `/public/uploads/${filename}`;
  }

  await movie.save();
  res.redirect(`/movies/${movie._id}`);
};

exports.postDelete = async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ error: 'Not found' });
  if (movie.seeded) return res.status(403).json({ error: 'Seeded movies cannot be deleted' });
  await movie.deleteOne();

  res.json({ success: true });
};
