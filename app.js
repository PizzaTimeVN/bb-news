// App State
const state = {
    currentSource: 'dantri',
    articles: [],
    currentArticle: null
};

// RSS Feed URLs - Updated with better sources
const RSS_FEEDS = {
    // Tiếng Việt - Using full-text when available
    dantri: 'https://dantri.com.vn/rss/trang-chu.rss',
    vov: 'https://vov.vn/rss/trang-chu.rss',
    
    // Tiếng Anh - Known full-text RSS feeds
    hackernews: 'https://hnrss.org/frontpage?description=0&count=30',
    lobsters: 'https://lobste.rs/rss',
    reddit_news: 'https://www.reddit.com/r/news/.rss',
    
    // Tech news with good content
    techcrunch: 'https://techcrunch.com/feed/',
    arstechnica: 'https://feeds.arstechnica.com/arstechnica/index',
    theverge: 'https://www.theverge.com/rss/index.xml',
    
    // General news
    reuters: 'https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best',
    aljazeera: 'https://www.aljazeera.com/xml/rss/all.xml'
};

// Source names
const SOURCE_NAMES = {
    // Tiếng Việt
    dantri: 'Dân Trí',
    vov: 'VOV',
    
    // Tiếng Anh - Tech & Community
    hackernews: 'Hacker News',
    lobsters: 'Lobsters',
    reddit_news: 'Reddit News',
    
    // Tech
    techcrunch: 'TechCrunch',
    arstechnica: 'Ars Technica',
    theverge: 'The Verge',
    
    // General
    reuters: 'Reuters',
    aljazeera: 'Al Jazeera'
};

// DOM Elements
const loading = document.getElementById('loading');
const newsList = document.getElementById('newsList');
const articleModal = document.getElementById('articleModal');
const articleContent = document.getElementById('articleContent');
const refreshBtn = document.getElementById('refreshBtn');
const closeModalBtn = document.getElementById('closeModal');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadNews();
});

// Event Listeners
function initializeEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const source = e.target.dataset.source;
            switchSource(source);
        });
    });

    // Refresh button
    refreshBtn.addEventListener('click', () => {
        loadNews();
    });

    // Close modal
    closeModalBtn.addEventListener('click', () => {
        closeArticle();
    });
}

// Switch news source
function switchSource(source) {
    if (state.currentSource === source) return;
    
    state.currentSource = source;
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.source === source);
    });
    
    loadNews();
}

// Load news from RSS feed
async function loadNews() {
    showLoading(true);
    newsList.innerHTML = '';
    
    try {
        const rssUrl = RSS_FEEDS[state.currentSource];
        
        // Use rss2json API to convert RSS to JSON
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&api_key=YOUR_API_KEY&count=50`;
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error('Không thể tải tin tức');
        }
        
        const data = await response.json();
        
        if (data.status !== 'ok') {
            throw new Error('Lỗi khi xử lý RSS feed');
        }
        
        state.articles = data.items.map(item => {
            // Get the longest content available
            let content = '';
            
            // Try to get full content from different fields
            if (item.content && item.content.length > item.description?.length) {
                content = item.content;
            } else if (item.description) {
                content = item.description;
            } else if (item.summary) {
                content = item.summary;
            }
            
            // For Hacker News and similar, the link might be the main content
            const title = stripHtml(item.title);
            const description = stripHtml(item.description || item.content || '');
            
            return {
                title: title,
                description: description,
                link: item.link,
                pubDate: item.pubDate,
                content: cleanContent(content),
                source: state.currentSource,
                fullTextAvailable: content.length > 500 // Flag if we have substantial content
            };
        });
        
        displayNews();
        
    } catch (error) {
        console.error('Error loading news:', error);
        showError('Không thể tải tin tức. Vui lòng thử lại sau.');
    } finally {
        showLoading(false);
    }
}

// Clean and prepare content for display
function cleanContent(html) {
    if (!html) return '';
    
    // Remove images but keep the text
    let cleaned = html.replace(/<img[^>]*>/gi, '');
    cleaned = cleaned.replace(/<figure[^>]*>.*?<\/figure>/gi, '');
    cleaned = cleaned.replace(/<picture[^>]*>.*?<\/picture>/gi, '');
    
    // Remove iframes and embedded content
    cleaned = cleaned.replace(/<iframe[^>]*>.*?<\/iframe>/gi, '');
    cleaned = cleaned.replace(/<video[^>]*>.*?<\/video>/gi, '');
    cleaned = cleaned.replace(/<audio[^>]*>.*?<\/audio>/gi, '');
    
    // Keep paragraphs and basic formatting
    cleaned = cleaned.replace(/<script[^>]*>.*?<\/script>/gi, '');
    cleaned = cleaned.replace(/<style[^>]*>.*?<\/style>/gi, '');
    
    return cleaned;
}

// Display news list
function displayNews() {
    newsList.innerHTML = '';
    
    if (state.articles.length === 0) {
        newsList.innerHTML = '<div class="error-message">Không có tin tức nào</div>';
        return;
    }
    
    state.articles.forEach((article, index) => {
        const newsItem = createNewsItem(article, index);
        newsList.appendChild(newsItem);
    });
}

// Create news item element
function createNewsItem(article, index) {
    const div = document.createElement('div');
    div.className = 'news-item';
    
    const timeAgo = getTimeAgo(article.pubDate);
    
    div.innerHTML = `
        <div class="news-title">${article.title}</div>
        <div class="news-description">${truncateText(article.description, 150)}</div>
        <div class="news-meta">
            <span class="news-source">${SOURCE_NAMES[article.source]}</span>
            <span class="news-time">${timeAgo}</span>
        </div>
    `;
    
    div.addEventListener('click', () => {
        openArticle(index);
    });
    
    return div;
}

// Open article in modal
async function openArticle(index) {
    const article = state.articles[index];
    state.currentArticle = article;
    
    const timeAgo = getTimeAgo(article.pubDate);
    
    // Show loading state
    articleContent.innerHTML = `
        <div class="article-header">
            <h1 class="article-title">${article.title}</h1>
            <div class="article-meta">
                <span class="article-source">${SOURCE_NAMES[article.source]}</span>
                <span class="article-time">${timeAgo}</span>
            </div>
        </div>
        <div class="article-body">
            <div style="text-align: center; padding: 40px; color: #999;">
                Đang tải nội dung đầy đủ...
            </div>
        </div>
    `;
    
    articleModal.classList.add('show');
    document.body.style.overflow = 'hidden';
    
    // Try to fetch full content using our serverless function
    try {
        const apiUrl = `/api/extract?url=${encodeURIComponent(article.link)}&source=${article.source}`;
        const response = await fetch(apiUrl);
        
        if (response.ok) {
            const data = await response.json();
            
            articleContent.innerHTML = `
                <div class="article-header">
                    <h1 class="article-title">${article.title}</h1>
                    <div class="article-meta">
                        <span class="article-source">${SOURCE_NAMES[article.source]}</span>
                        <span class="article-time">${timeAgo}</span>
                    </div>
                </div>
                <div class="article-body">
                    ${formatArticleContentFromText(data.content)}
                </div>
                <div class="article-link">
                    <a href="${article.link}" target="_blank" rel="noopener noreferrer">
                        📄 Xem bài gốc trên ${SOURCE_NAMES[article.source]}
                    </a>
                </div>
            `;
        } else {
            throw new Error('Failed to extract content');
        }
    } catch (error) {
        console.error('Error fetching full article:', error);
        
        // Fallback to RSS content
        const hasFullContent = article.content && article.content.length > 500;
        const contentWarning = !hasFullContent ? `
            <div style="background: #2a2a2a; padding: 15px; border-radius: 6px; margin-bottom: 20px; border-left: 3px solid #ff9800;">
                ℹ️ <strong>Nội dung tóm tắt</strong><br>
                Không thể tải bài đầy đủ. Nhấn vào link bên dưới để xem trên trang gốc.
            </div>
        ` : '';
        
        articleContent.innerHTML = `
            <div class="article-header">
                <h1 class="article-title">${article.title}</h1>
                <div class="article-meta">
                    <span class="article-source">${SOURCE_NAMES[article.source]}</span>
                    <span class="article-time">${timeAgo}</span>
                </div>
            </div>
            <div class="article-body">
                ${contentWarning}
                ${formatArticleContent(article.content)}
            </div>
            <div class="article-link">
                <a href="${article.link}" target="_blank" rel="noopener noreferrer">
                    📄 Xem bài gốc trên ${SOURCE_NAMES[article.source]}
                </a>
            </div>
        `;
    }
}

// Close article modal
function closeArticle() {
    articleModal.classList.remove('show');
    document.body.style.overflow = '';
    state.currentArticle = null;
}

// Format article content from plain text
function formatArticleContentFromText(text) {
    if (!text) return '<p>Nội dung không có sẵn.</p>';
    
    // Split by double newlines to create paragraphs
    const paragraphs = text.split('\n\n').filter(p => p.trim().length > 0);
    
    return paragraphs.map(p => `<p>${p.trim()}</p>`).join('');
}

// Format article content
function formatArticleContent(content) {
    if (!content) return '<p>Nội dung không có sẵn. Vui lòng nhấn vào link bên dưới để xem bài gốc.</p>';
    
    // Split into paragraphs
    let formatted = content.replace(/\n\n+/g, '</p><p>');
    formatted = '<p>' + formatted + '</p>';
    
    return formatted;
}

// Utility Functions
function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength).trim() + '...';
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    const intervals = {
        'năm': 31536000,
        'tháng': 2592000,
        'tuần': 604800,
        'ngày': 86400,
        'giờ': 3600,
        'phút': 60
    };
    
    for (let [name, secondsInInterval] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInInterval);
        if (interval >= 1) {
            return `${interval} ${name} trước`;
        }
    }
    
    return 'Vừa xong';
}

function showLoading(show) {
    loading.classList.toggle('show', show);
}

function showError(message) {
    newsList.innerHTML = `<div class="error-message">${message}</div>`;
}

// Handle back button on modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && articleModal.classList.contains('show')) {
        closeArticle();
    }
});
