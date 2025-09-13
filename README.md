# YouTube Video Downloader with Google AdSense Integration

A modern, responsive YouTube video downloader with Google AdSense integration that meets AdSense approval requirements.

## Features

- 🎥 **Fast YouTube Downloads** - Download videos in multiple formats and qualities
- 📱 **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- 🔒 **Privacy Focused** - No data collection, temporary file storage
- 💰 **AdSense Ready** - Optimized for Google AdSense approval
- ⚡ **High Performance** - Built with modern web technologies
- 🎨 **Beautiful UI** - Modern, user-friendly interface

## AdSense Compliance Features

- ✅ Privacy Policy and Terms of Service pages
- ✅ Proper content structure and navigation
- ✅ Mobile-responsive design
- ✅ Fast loading times
- ✅ User-friendly interface
- ✅ Legal disclaimers and copyright notices
- ✅ Contact information
- ✅ Proper ad placement and integration

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Python (for yt-dlp)

## Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd youtube-downloader-adsense
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install yt-dlp**
   ```bash
   # On Windows (using pip)
   pip install yt-dlp
   
   # On macOS (using brew)
   brew install yt-dlp
   
   # On Linux (using apt)
   sudo apt install yt-dlp
   ```

4. **Configure AdSense (Optional)**
   - Replace `ca-pub-XXXXXXXXXXXXXXXX` with your AdSense publisher ID
   - Replace `XXXXXXXXXX` with your ad slot IDs
   - Update contact information in privacy.html and terms.html

## Usage

1. **Start the server**
   ```bash
   npm start
   ```

2. **Open your browser**
   Navigate to `http://localhost:3000`

3. **Download videos**
   - Paste a YouTube URL
   - Select your preferred format
   - Click download

## Development

For development with auto-restart:

```bash
npm run dev
```

## Project Structure

```
youtube-downloader-adsense/
├── public/
│   ├── index.html          # Main application page
│   ├── privacy.html        # Privacy policy (AdSense requirement)
│   ├── terms.html          # Terms of service (AdSense requirement)
│   ├── styles.css          # Main stylesheet
│   └── script.js           # Frontend JavaScript
├── downloads/              # Temporary download storage
├── server.js              # Express server
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## AdSense Integration

The application includes:

- **Header Ad Banner** - Above the main content
- **Sidebar Ads** - Rectangle format ads
- **Footer Ad Banner** - Below the main content
- **Responsive Ads** - Automatically adjust to screen size

### AdSense Setup

1. Sign up for Google AdSense
2. Get your publisher ID and ad slot IDs
3. Replace the placeholder values in `public/index.html`:
   - `ca-pub-XXXXXXXXXXXXXXXX` → Your publisher ID
   - `XXXXXXXXXX` → Your ad slot IDs

## Legal Compliance

### Privacy Policy
- Comprehensive privacy policy covering data collection
- GDPR compliance considerations
- Cookie usage disclosure
- Third-party service integration details

### Terms of Service
- Clear usage guidelines
- Copyright and intellectual property notices
- User responsibilities and limitations
- Service availability disclaimers

## Security Features

- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS protection
- Helmet.js security headers
- Temporary file cleanup

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This tool is for educational and personal use only. Users are responsible for ensuring they have the right to download any content. The developers are not responsible for any copyright infringement or misuse of this tool.

## Support

For support or questions:
- Email: support@your-domain.com
- Website: https://your-domain.com

## Changelog

### v1.0.0
- Initial release
- YouTube video downloading functionality
- Google AdSense integration
- Privacy policy and terms of service
- Responsive design
- Security features
