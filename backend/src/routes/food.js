const express = require('express');
const router = express.Router();

// Looks up whether the logged-in user is a 'donor' or an 'ngo'
async function getRole(req) {
  const { data } = await req.db
    .from('profiles')
    .select('role')
    .eq('id', req.user.id)
    .single();
  return data ? data.role : null;
}

// GET /api/food -> all food that is still available and not expired
router.get('/', async (req, res) => {
  const { data, error } = await req.db
    .from('food_posts')
    .select('*, donor:profiles!food_posts_donor_id_fkey(full_name, phone)')
    .eq('status', 'available')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// GET /api/food/mine -> posts I created or claimed, with both people's details
router.get('/mine', async (req, res) => {
  const { data, error } = await req.db
    .from('food_posts')
    .select(
      '*, donor:profiles!food_posts_donor_id_fkey(full_name, phone), claimer:profiles!food_posts_claimed_by_fkey(full_name, phone)'
    )
    .or(`donor_id.eq.${req.user.id},claimed_by.eq.${req.user.id}`)
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// POST /api/food -> create a new food post (donors only)
router.post('/', async (req, res) => {
  if ((await getRole(req)) !== 'donor') {
    return res.status(403).json({ error: 'Only donors can post food' });
  }

  const { title, description, quantity, food_type, pickup_address, expires_at, image_url } = req.body;

  if (!title || !quantity || !pickup_address || !expires_at) {
    return res.status(400).json({ error: 'title, quantity, pickup_address and expires_at are required' });
  }

  const { data, error } = await req.db
    .from('food_posts')
    .insert({
      donor_id: req.user.id,
      title,
      description,
      quantity,
      food_type: food_type || 'veg',
      pickup_address,
      expires_at,
      image_url: image_url || null,
    })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

// POST /api/food/:id/claim -> an NGO claims food
router.post('/:id/claim', async (req, res) => {
  if ((await getRole(req)) !== 'ngo') {
    return res.status(403).json({ error: 'Only NGOs can claim food' });
  }

  const { data, error } = await req.db
    .from('food_posts')
    .update({ status: 'claimed', claimed_by: req.user.id })
    .eq('id', req.params.id)
    .eq('status', 'available')
    .select()
    .single();

  if (error || !data) {
    return res.status(409).json({ error: 'This food was already claimed or does not exist' });
  }
  res.json(data);
});

// POST /api/food/:id/collected -> the donor confirms the NGO picked it up
router.post('/:id/collected', async (req, res) => {
  const { data, error } = await req.db
    .from('food_posts')
    .update({ status: 'collected', collected_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .eq('donor_id', req.user.id)
    .eq('status', 'claimed')
    .select()
    .single();

  if (error || !data) {
    return res.status(409).json({ error: 'Only your claimed posts can be marked as collected' });
  }
  res.json(data);
});

// DELETE /api/food/:id -> delete my own post
router.delete('/:id', async (req, res) => {
  const { error } = await req.db.from('food_posts').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;