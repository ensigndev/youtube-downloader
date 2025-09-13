const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs-extra');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://pagead2.googlesyndication.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://pagead2.googlesyndication.com", "https://www.googletagmanager.com"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      frameSrc: ["'self'", "https://googleads.g.doubleclick.net"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use(limiter);
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create downloads directory
const downloadsDir = path.join(__dirname, 'downloads');
fs.ensureDirSync(downloadsDir);

// Helper function to get yt-dlp command
const getYtDlpCommand = () => {
    // Try different possible locations for yt-dlp
    const possiblePaths = [
        'yt-dlp',
        'yt-dlp.exe',
        path.join(__dirname, 'node_modules', '.bin', 'yt-dlp'),
        path.join(__dirname, 'node_modules', '.bin', 'yt-dlp.exe')
    ];
    
    // For now, use the system yt-dlp
    return 'yt-dlp';
};

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get video info
app.post('/api/info', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate YouTube URL
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    if (!youtubeRegex.test(url)) {
      return res.status(400).json({ error: 'Please provide a valid YouTube URL' });
    }

    // Get video info using yt-dlp command
    const ytDlpCmd = getYtDlpCommand();
    const infoCommand = `"${ytDlpCmd}" --dump-json --no-playlist "${url}"`;
    
    console.log('Executing command:', infoCommand);
    const { stdout } = await execAsync(infoCommand);
    const info = JSON.parse(stdout);
    
    // Filter and format the data - only show formats that are likely to work
    const formats = info.formats ? info.formats.filter(f => 
      (f.vcodec !== 'none' || f.acodec !== 'none') &&
      f.url && // Must have a URL
      !f.url.includes('manifest') && // Skip manifest URLs
      f.height && f.height <= 1080 // Limit to reasonable quality
    ).map(f => ({
      format_id: f.format_id,
      ext: f.ext,
      height: f.height,
      width: f.width,
      vcodec: f.vcodec,
      acodec: f.acodec,
      filesize: f.filesize,
      quality: f.quality,
      fps: f.fps,
      abr: f.abr
    })) : [];
    
    res.json({
      title: info.title || 'Unknown Title',
      duration: info.duration || 0,
      thumbnail: info.thumbnail || '',
      formats: formats,
      uploader: info.uploader || 'Unknown Uploader'
    });
  } catch (error) {
    console.error('Error getting video info:', error);
    res.status(500).json({ error: 'Failed to get video information. Please check the URL and try again.' });
  }
});

// Download video
app.post('/api/download', async (req, res) => {
  try {
    const { url, format } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    if (!youtubeRegex.test(url)) {
      return res.status(400).json({ error: 'Please provide a valid YouTube URL' });
    }

    const timestamp = Date.now();
    const outputTemplate = path.join(downloadsDir, `%(title)s_${timestamp}.%(ext)s`);
    
    // Build yt-dlp command with better options
    const ytDlpCmd = getYtDlpCommand();
    let downloadCommand = `"${ytDlpCmd}" --no-playlist -o "${outputTemplate}"`;
    
    // Add options to handle YouTube's recent changes
    downloadCommand += ` --extractor-args "youtube:player_client=web"`;
    downloadCommand += ` --no-check-certificate`;
    downloadCommand += ` --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"`;
    
    if (format) {
      // Try the selected format first, then fallback to available formats
      downloadCommand += ` -f "${format}/best[height<=720]/best[height<=480]/best"`;
    } else {
      // Use more reliable format selection
      downloadCommand += ` -f "best[height<=720]/best[height<=480]/best"`;
    }
    
    downloadCommand += ` "${url}"`;
    
    console.log('Download command:', downloadCommand);
    
    // Try multiple download approaches
    let downloadSuccess = false;
    let stdout = '';
    let stderr = '';
    
    try {
      // First attempt with selected format
      const result = await execAsync(downloadCommand, { 
        timeout: 60000, // 60 second timeout
        maxBuffer: 1024 * 1024 * 10 // 10MB buffer
      });
      stdout = result.stdout;
      stderr = result.stderr;
      downloadSuccess = true;
    } catch (error) {
      console.log('First download attempt failed, trying fallback...');
      
      // Fallback: try without specific format
      const fallbackCommand = `"${ytDlpCmd}" --no-playlist -o "${outputTemplate}" --extractor-args "youtube:player_client=web" --no-check-certificate --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" -f "best[height<=720]/best" "${url}"`;
      
      try {
        const fallbackResult = await execAsync(fallbackCommand, { 
          timeout: 60000,
          maxBuffer: 1024 * 1024 * 10
        });
        stdout = fallbackResult.stdout;
        stderr = fallbackResult.stderr;
        downloadSuccess = true;
        console.log('Fallback download successful');
      } catch (fallbackError) {
        console.log('Fallback also failed, trying basic download...');
        
        // Last resort: basic download
        const basicCommand = `"${ytDlpCmd}" --no-playlist -o "${outputTemplate}" -f "best" "${url}"`;
        
        try {
          const basicResult = await execAsync(basicCommand, { 
            timeout: 60000,
            maxBuffer: 1024 * 1024 * 10
          });
          stdout = basicResult.stdout;
          stderr = basicResult.stderr;
          downloadSuccess = true;
          console.log('Basic download successful');
        } catch (basicError) {
          throw new Error(`All download attempts failed. Last error: ${basicError.message}`);
        }
      }
    }
    
    console.log('Download stdout:', stdout);
    if (stderr) console.log('Download stderr:', stderr);
    
    // Find the downloaded file
    const files = await fs.readdir(downloadsDir);
    const downloadedFile = files.find(file => file.includes(timestamp.toString()));
    
    if (downloadedFile) {
      const filePath = path.join(downloadsDir, downloadedFile);
      
      // Check if file exists and has content
      const stats = await fs.stat(filePath);
      if (stats.size > 0) {
        res.download(filePath, (err) => {
          if (err) {
            console.error('Download error:', err);
            res.status(500).json({ error: 'Failed to send file' });
          } else {
            // Clean up file after download
            setTimeout(() => {
              fs.remove(filePath).catch(console.error);
            }, 10000);
          }
        });
      } else {
        res.status(500).json({ error: 'Downloaded file is empty' });
      }
    } else {
      res.status(500).json({ error: 'Download failed - file not found' });
    }
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: `Download failed: ${error.message}` });
  }
});

// Privacy Policy
app.get('/privacy', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'privacy.html'));
});

// Terms of Service
app.get('/terms', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'terms.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
