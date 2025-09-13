// DOM Elements
const videoUrlInput = document.getElementById('videoUrl');
const downloadBtn = document.getElementById('downloadBtn');
const y2mateBtn = document.getElementById('y2mateBtn');
const savefromBtn = document.getElementById('savefromBtn');
const directBtn = document.getElementById('directBtn');

// Event Listeners
downloadBtn.addEventListener('click', handleDownload);
y2mateBtn.addEventListener('click', () => openDownloader('y2mate'));
savefromBtn.addEventListener('click', () => openDownloader('savefrom'));
directBtn.addEventListener('click', () => openDownloader('direct'));

videoUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleDownload();
    }
});

// Handle download
function handleDownload() {
    const url = videoUrlInput.value.trim();
    
    if (!url) {
        showError('Please enter a YouTube URL');
        return;
    }

    // Validate YouTube URL
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    if (!youtubeRegex.test(url)) {
        showError('Please enter a valid YouTube URL');
        return;
    }

    // Show download options
    showDownloadOptions(url);
}

// Show download options
function showDownloadOptions(url) {
    const options = document.querySelector('.download-options');
    options.style.display = 'block';
    options.scrollIntoView({ behavior: 'smooth' });
    
    // Store URL for download buttons
    window.currentVideoUrl = url;
}

// Open downloader
function openDownloader(service) {
    const url = window.currentVideoUrl || videoUrlInput.value.trim();
    
    if (!url) {
        showError('Please enter a YouTube URL first');
        return;
    }

    let downloadUrl = '';
    
    switch(service) {
        case 'y2mate':
            downloadUrl = `https://www.y2mate.com/en/search/${encodeURIComponent(url)}`;
            break;
        case 'savefrom':
            downloadUrl = `https://savefrom.net/${url}`;
            break;
        case 'direct':
            downloadUrl = `https://www.y2mate.com/en/search/${encodeURIComponent(url)}`;
            break;
        default:
            downloadUrl = `https://www.y2mate.com/en/search/${encodeURIComponent(url)}`;
    }
    
    // Open in new tab
    window.open(downloadUrl, '_blank');
    
    // Show success message
    showSuccess(`Opening ${service} downloader...`);
}

// Utility functions
function showError(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff4444;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(255, 68, 68, 0.3);
        z-index: 1000;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    errorDiv.textContent = message;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(errorDiv);
    
    // Remove after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
        style.remove();
    }, 5000);
}

function showSuccess(message) {
    // Create success notification
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
        z-index: 1000;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    successDiv.textContent = message;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(successDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        successDiv.remove();
        style.remove();
    }, 3000);
}

// Initialize AdSense ads
document.addEventListener('DOMContentLoaded', function() {
    // Push ads to AdSense
    (adsbygoogle = window.adsbygoogle || []).push({});
});