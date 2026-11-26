const express = require('express');
const router = express.Router();
const User = require('../models/User');


router.get('/register', (req, res) => {
    res.render('register', { error: null });
});


router.post('/register', async (req, res) => {
    try {
        const { username, email, password, password2 } = req.body;

        if (!username || !email || !password) {
            return res.render('register', { error: 'Minden mező kitöltése kötelező!' });
        }
        if (password !== password2) {
            return res.render('register', { error: 'A két jelszó nem egyezik!' });
        }

        const existing = await User.findOne({ $or: [{ email }, { username }] });
        if (existing) {
            return res.render('register', { error: 'Ez a felhasználónév vagy e-mail cím már foglalt!' });
        }

        const newUser = new User({
            username,
            email,
            password,
            role: 'regisztralt'
        });
        await newUser.save();

        req.session.user = {
            id: newUser._id,
            username: newUser.username,
            role: newUser.role
        };

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('register', { error: 'Hiba történt a regisztráció során.' });
    }
});


router.get('/login', (req, res) => {
    res.render('login', { error: null });
});


router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || !(await user.comparePassword(password))) {
            return res.render('login', { error: 'Hibás e-mail cím vagy jelszó!' });
        }

        req.session.user = {
            id: user._id,
            username: user.username,
            role: user.role
        };

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('login', { error: 'Hiba történt a bejelentkezés során.' });
    }
});


router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;