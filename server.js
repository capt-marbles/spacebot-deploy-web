const express = require('express');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('.'));

// Store deployments in memory (use DB in production)
const deployments = new Map();

app.post('/api/deploy', async (req, res) => {
  const { anthropicKey, telegramToken } = req.body;
  
  if (!anthropicKey || !telegramToken) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const deploymentId = `spacebot-${Date.now()}`;
  
  try {
    // Call the CLI
    const cliPath = path.join(__dirname, '..', 'spacebot-cli', 'dist', 'index.js');
    
    const deployment = spawn('node', [
      cliPath,
      '--token', process.env.HETZNER_TOKEN,
      '--anthropic', anthropicKey,
      '--telegram', telegramToken,
      '--name', deploymentId
    ], {
      cwd: path.join(__dirname, '..', 'spacebot-cli')
    });
    
    let output = '';
    
    deployment.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    deployment.stderr.on('data', (data) => {
      output += data.toString();
    });
    
    deployment.on('close', (code) => {
      if (code === 0) {
        // Extract IP from output
        const ipMatch = output.match(/URL: http:\/\/(\d+\.\d+\.\d+\.\d+)/);
        const botMatch = output.match(/Telegram: @(\w+)/);
        
        deployments.set(deploymentId, {
          ip: ipMatch ? ipMatch[1] : 'unknown',
          anthropicKey: anthropicKey.substring(0, 10) + '...',
          created: new Date()
        });
        
        res.json({
          success: true,
          url: ipMatch ? `http://${ipMatch[1]}:19898` : 'unknown',
          botUsername: 'your-bot' // User needs to start chat to get username
        });
      } else {
        res.status(500).json({ error: 'Deployment failed', details: output });
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/deployments', (req, res) => {
  res.json(Array.from(deployments.entries()));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Spacebot Deploy Web running on http://localhost:${PORT}`);
});
