const express = require('express');
const path = require('path');
const app = express();
const port = 3001;

// Serve static files from the build directory
app.use(express.static(path.join(__dirname, 'build')));

// Handle client-side routing - send all requests to index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(port, () => {
    console.log(`🚀 LinguaLearn app is running at http://localhost:${port}`);
    console.log('📱 Open this URL in your browser to view the app');
});
