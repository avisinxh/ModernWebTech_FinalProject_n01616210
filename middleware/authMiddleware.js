const Movie = require('../models/Movie');

exports.ensureLoggedIn = (req, res, next) => {
  if (req.session && req.session.user) return next();
  return res.redirect('/login');
};

exports.ensureOwner = async (req, res, next) => {
  if (!req.session || !req.session.user) return res.redirect('/login');
  const movie = await Movie.findById(req.params.id).select('user seeded').lean();
  if (!movie) return res.status(404).send('Not found');
  if (movie.seeded) return res.status(403).send('Not permitted');
  if (movie.user && movie.user.toString() !== req.session.user.id.toString()) {
    return res.status(403).send('Not owner');
  }
  next();
};
