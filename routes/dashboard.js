/**
 * Owns: dashboard page rendering and all /api/tasks + /api/commitments endpoints.
 * Does NOT own: database pool construction, authentication, or landing page.
 */
const { Router } = require('express');
const { buildThemeCSS, buildAnalyticsSnippet } = require('../lib/landing-context');
const tasks = require('../db/tasks');
const commitments = require('../db/commitments');

const router = Router();

// ── Dashboard page ─────────────────────────────────────────────────────────

router.get('/', async (req, res) => {
  try {
    const [allTasks, allCommitments, taskStats, commitStats] = await Promise.all([
      tasks.getAllTasks(),
      commitments.getAllCommitments(),
      tasks.getTaskStats(),
      commitments.getCommitmentStats()
    ]);

    res.render('dashboard', {
      themeCSS: buildThemeCSS(),
      analyticsSnippet: buildAnalyticsSnippet(process.env.POLSIA_ANALYTICS_SLUG || ''),
      tasks: allTasks,
      commitments: allCommitments,
      taskStats,
      commitStats
    });
  } catch (err) {
    console.error('Dashboard render error:', err.message);
    res.status(500).send('Failed to load dashboard');
  }
});

// ── Tasks API ──────────────────────────────────────────────────────────────

router.post('/api/tasks', async (req, res) => {
  const { title, priority } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  try {
    const task = await tasks.createTask({ title: title.trim(), priority });
    res.status(201).json(task);
  } catch (err) {
    console.error('Create task error:', err.message);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

router.patch('/api/tasks/:id/complete', async (req, res) => {
  try {
    const task = await tasks.completeTask(parseInt(req.params.id, 10));
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    console.error('Complete task error:', err.message);
    res.status(500).json({ error: 'Failed to complete task' });
  }
});

router.delete('/api/tasks/:id', async (req, res) => {
  try {
    await tasks.deleteTask(parseInt(req.params.id, 10));
    res.status(204).end();
  } catch (err) {
    console.error('Delete task error:', err.message);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ── Commitments API ────────────────────────────────────────────────────────

router.post('/api/commitments', async (req, res) => {
  const { title, description, due_date, made_by } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  try {
    const commitment = await commitments.createCommitment({
      title: title.trim(),
      description,
      due_date: due_date || null,
      made_by: made_by || 'christophe'
    });
    res.status(201).json(commitment);
  } catch (err) {
    console.error('Create commitment error:', err.message);
    res.status(500).json({ error: 'Failed to create commitment' });
  }
});

router.patch('/api/commitments/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'delivered', 'missed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const commitment = await commitments.updateCommitmentStatus(
      parseInt(req.params.id, 10),
      status
    );
    if (!commitment) return res.status(404).json({ error: 'Commitment not found' });
    res.json(commitment);
  } catch (err) {
    console.error('Update commitment error:', err.message);
    res.status(500).json({ error: 'Failed to update commitment' });
  }
});

router.delete('/api/commitments/:id', async (req, res) => {
  try {
    await commitments.deleteCommitment(parseInt(req.params.id, 10));
    res.status(204).end();
  } catch (err) {
    console.error('Delete commitment error:', err.message);
    res.status(500).json({ error: 'Failed to delete commitment' });
  }
});

module.exports = router;
