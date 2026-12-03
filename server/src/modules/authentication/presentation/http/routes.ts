//login routes

import { Router } from 'express';

const router = Router();

router.post('/login', (req, res) => {
  // Handle login logic here
  res.send('Login route');
});

export default router;

router.post('/register', (req, res) => {});

//verify code route
router.post('/verify-code', (req, res) => {});
