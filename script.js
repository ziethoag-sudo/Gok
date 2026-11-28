// Thay bằng User ID Discord của bạn (và nhớ join discord.gg/lanyard)
const DISCORD_USER_ID = '963028835480248390';
// true = tên lớn trên web tự đổi theo tên hiển thị Discord (hiện đang là "Goc")
const SYNC_DISPLAY_NAME = false;

const playlist = [
    { src: 'music/01-bounce.mp3', title: 'bounce (i just wanna dance)', artist: 'фрози', art: 'music/01-bounce.jpg' },
    { src: 'music/02-until-i-found-you.mp3', title: 'Until I Found You (Em Beihold Version)', artist: 'Stephen Sanchez · Em Beihold', art: 'music/02-until-i-found-you.jpg' },
    { src: 'music/03-otsukare-summer.mp3', title: 'おつかれSUMMER', artist: 'Tomoyuki Tanaka Masayuki Kumahara · Tomoyuki Tanaka', art: 'music/03-otsukare-summer.jpg' },
    { src: 'music/04-discopled.mp3', title: 'discopled', artist: 'Zachz Winner', art: 'music/04-discopled.jpg' },
    { src: 'music/05-one-of-the-girl.mp3', title: 'One Of The Girl', artist: 'The Weeknd', art: 'music/05-one-of-the-girl.jpg' },
    { src: 'music/06-feels.mp3', title: 'Feels', artist: 'Calvin Harris · Pharrell Williams · Katy Perry · Big Sean', art: 'music/06-feels.jpg' },
    { src: 'music/07-tip-toe.mp3', title: 'Tip Toe', artist: 'HYBS', art: 'music/07-tip-toe.jpg' },
    { src: 'music/08-we-dont-talk-anymore.mp3', title: 'We Dont Talk Anymore', artist: 'Charlie Puth · Selena Gomez', art: 'music/08-we-dont-talk-anymore.jpg' },
    { src: 'music/09-underdog.mp3', title: 'Underdog', artist: 'Eve', art: 'music/09-underdog.jpg' },
    { src: 'music/10-love-for-you.mp3', title: 'Love For You', artist: 'ovg!', art: 'music/10-love-for-you.jpg' },
];

const PLACEHOLDER_ART = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8853ff"/><stop offset="1" stop-color="#25d0ff"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><text x="100" y="125" font-size="80" text-anchor="middle" fill="white">♪</text></svg>'
);
const DEFAULT_AVATAR = 'https://cdn.discordapp.com/embed/avatars/0.png';

let hasEntered = false;

document.addEventListener('DOMContentLoaded', () => {
    initIntroScreen();
    preventZoom();
});

function preventZoom() {
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.keyCode === 187 || e.keyCode === 189 || e.keyCode === 61)) {
            e.preventDefault();
            return false;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === '0' || e.keyCode === 48)) {
            e.preventDefault();
            return false;
        }
    });
    
    document.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            return false;
        }
    }, { passive: false });
}

function initIntroScreen() {
    const introScreen = document.getElementById('introScreen');
    const mainContent = document.getElementById('mainContent');
    const bgMusic = document.getElementById('bgMusic');
    const bgMusicTitle = document.getElementById('bgMusicTitle');
    const bgMusicArtist = document.getElementById('bgMusicArtist');
    const bgMusicArt = document.getElementById('bgMusicArt');
    const bgMusicToggle = document.getElementById('bgMusicToggle');
    const bgMusicIndicator = document.querySelector('.bg-music-indicator');
    const bgProgressFill = document.getElementById('bgProgressFill');
    const bgProgressBar = document.getElementById('bgProgressBar');
    const bgProgressThumb = document.getElementById('bgProgressThumb');
    const bgCurrentTime = document.getElementById('bgCurrentTime');
    const bgTotalTime = document.getElementById('bgTotalTime');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeBtn = document.getElementById('volumeBtn');
    const volumeHigh = volumeBtn.querySelector('.volume-high');
    const volumeMuted = volumeBtn.querySelector('.volume-muted');
    const playIcon = bgMusicToggle.querySelector('.play-icon');
    const pauseIcon = bgMusicToggle.querySelector('.pause-icon');
    
    let currentSongIndex = 0;
    let isDragging = false;
    let lastVolume = 0.2;
    let previousSongIndex = -1;
    let recentlyPlayed = [];
    const maxRecentlyPlayed = 7;
    
    // Audio error handling
    bgMusic.addEventListener('error', (e) => {
        console.error('Audio load error:', e);
        console.error('Error code:', bgMusic.error?.code);
    });
    
    bgMusic.addEventListener('play', () => {
        console.log('Audio playback started');
    });
    
    bgMusic.addEventListener('pause', () => {
        console.log('Audio paused');
    });
    
    function formatTimeSeconds(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    bgMusicArt.onerror = () => {
        if (bgMusicArt.src !== PLACEHOLDER_ART) bgMusicArt.src = PLACEHOLDER_ART;
    };

    function updateSongUI(song) {
        bgMusicTitle.textContent = song.title;
        bgMusicArtist.textContent = song.artist;
        bgMusicArt.src = song.art || PLACEHOLDER_ART;
    }
    
    function updateProgress() {
        if (bgMusic.duration && !isDragging) {
            const percent = (bgMusic.currentTime / bgMusic.duration) * 100;
            bgProgressFill.style.width = percent + '%';
            bgProgressThumb.style.left = percent + '%';
            bgCurrentTime.textContent = formatTimeSeconds(bgMusic.currentTime);
            bgTotalTime.textContent = formatTimeSeconds(bgMusic.duration);
        }
    }
    
    function playSong(index, isRandom = false) {
        console.log('playSong called with index:', index);
        if (isRandom) {
            let randomIndex;
            let attempts = 0;
            const maxAttempts = 50;
            
            do {
                randomIndex = Math.floor(Math.random() * playlist.length);
                attempts++;
            } while (
                (randomIndex === currentSongIndex || recentlyPlayed.includes(randomIndex)) 
                && playlist.length > 1 
                && attempts < maxAttempts
            );
            
            if (currentSongIndex >= 0) {
                previousSongIndex = currentSongIndex;
                recentlyPlayed.push(currentSongIndex);
                if (recentlyPlayed.length > maxRecentlyPlayed) {
                    recentlyPlayed.shift();
                }
            }
            currentSongIndex = randomIndex;
        } else {
            if (currentSongIndex >= 0) {
                previousSongIndex = currentSongIndex;
                recentlyPlayed.push(currentSongIndex);
                if (recentlyPlayed.length > maxRecentlyPlayed) {
                    recentlyPlayed.shift();
                }
            }
            currentSongIndex = index;
            if (currentSongIndex < 0) currentSongIndex = playlist.length - 1;
            if (currentSongIndex >= playlist.length) currentSongIndex = 0;
        }
        
        const song = playlist[currentSongIndex];
        console.log('Playing song:', song.title, 'URL:', song.src);
        bgMusic.src = song.src;
        bgMusic.volume = volumeSlider.value / 100;
        bgMusic.play().then(() => {
            console.log('Audio play succeeded');
        }).catch(error => {
            console.error('Playback error:', error);
        });
        updateSongUI(song);
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
        bgMusicIndicator.style.display = 'flex';
    }
    
    function seekTo(e) {
        if (!bgMusic.duration || isNaN(bgMusic.duration)) return;
        const rect = bgProgressBar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const newTime = percent * bgMusic.duration;
        if (!isNaN(newTime)) {
            bgMusic.currentTime = newTime;
            bgProgressFill.style.width = (percent * 100) + '%';
            bgProgressThumb.style.left = (percent * 100) + '%';
            bgCurrentTime.textContent = formatTimeSeconds(newTime);
        }
    }
    
    introScreen.addEventListener('click', () => {
        console.log('Intro screen clicked!');
        if (hasEntered) return;
        hasEntered = true;
        
        introScreen.classList.add('hidden');
        mainContent.classList.add('visible');
        
        console.log('Calling playSong(0, false)');
        playSong(0, false);
        
        setTimeout(() => {
            initParticles();
            initCursorGlow();
            initSpotifyNowPlaying();
            initTopTracks();
            initDiscordPresence(DISCORD_USER_ID);
        }, 100);
    });
    
    bgMusicToggle.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play().catch(error => {
                console.error('Playback error:', error);
            });
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            bgMusicIndicator.style.display = 'flex';
        } else {
            bgMusic.pause();
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            bgMusicIndicator.style.display = 'none';
        }
    });
    
    prevBtn.addEventListener('click', () => {
        if (bgMusic.currentTime > 3) {
            bgMusic.currentTime = 0;
        } else {
            if (previousSongIndex >= 0) {
                const temp = currentSongIndex;
                currentSongIndex = previousSongIndex;
                previousSongIndex = temp;
                const song = playlist[currentSongIndex];
                bgMusic.src = song.src;
                bgMusic.volume = volumeSlider.value / 100;
                bgMusic.play().catch(error => {
                    console.error('Playback error:', error);
                });
                updateSongUI(song);
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
                bgMusicIndicator.style.display = 'flex';
            } else {
                playSong(currentSongIndex - 1);
            }
        }
    });
    
    nextBtn.addEventListener('click', () => {
        playSong(currentSongIndex + 1, false);
    });
    
    bgProgressBar.addEventListener('click', seekTo);
    
    bgProgressBar.addEventListener('mousedown', (e) => {
        isDragging = true;
        seekTo(e);
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            seekTo(e);
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    bgMusic.addEventListener('timeupdate', updateProgress);
    bgMusic.addEventListener('loadedmetadata', updateProgress);

    let failCount = 0;
    bgMusic.addEventListener('playing', () => { failCount = 0; });
    bgMusic.addEventListener('error', () => {
        if (bgMusic.src.includes('soundhelix.com')) return;
        failCount++;
        if (failCount < playlist.length) {
            playSong(currentSongIndex + 1, false); // bài lỗi -> sang bài kế
        } else {
            // không bài nào phát được -> nhạc demo tạm
            updateSongUI({ title: 'SoundHelix Song 1', artist: 'demo (chưa có file nhạc)', art: '' });
            bgMusic.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
            bgMusic.play().catch(() => {});
        }
    });
    
    bgMusic.addEventListener('ended', () => {
        playSong(currentSongIndex + 1, false);
    });
    
    volumeSlider.addEventListener('input', (e) => {
        const volume = e.target.value / 100;
        bgMusic.volume = volume;
        lastVolume = volume > 0 ? volume : lastVolume;
        updateVolumeIcon(volume);
    });
    
    volumeBtn.addEventListener('click', () => {
        if (bgMusic.volume > 0) {
            lastVolume = bgMusic.volume;
            bgMusic.volume = 0;
            volumeSlider.value = 0;
            updateVolumeIcon(0);
        } else {
            bgMusic.volume = lastVolume;
            volumeSlider.value = lastVolume * 100;
            updateVolumeIcon(lastVolume);
        }
    });
    
    function updateVolumeIcon(volume) {
        if (volume === 0) {
            volumeHigh.style.display = 'none';
            volumeMuted.style.display = 'block';
        } else {
            volumeHigh.style.display = 'block';
            volumeMuted.style.display = 'none';
        }
    }
}

function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    
    const particles = [];
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speedX: (Math.random() - 0.5) * 0.3,
            speedY: (Math.random() - 0.5) * 0.3,
            opacity: Math.random() * 0.5 + 0.1
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            if (particle.x < 0) particle.x = canvas.width;
            if (particle.x > canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = canvas.height;
            if (particle.y > canvas.height) particle.y = 0;
            
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
            ctx.fill();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

function initCursorGlow() {
    const glow = document.getElementById('cursorGlow');
    if (!glow) return;
    
    const zoom = 1.2;
    
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / zoom;
        const y = e.clientY / zoom;
        glow.style.left = x + 'px';
        glow.style.top = y + 'px';
        glow.style.opacity = '0.3';
    });
    
    document.body.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
    });
}

function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

async function initSpotifyNowPlaying() {
    const nowPlayingSection = document.getElementById('nowPlaying');
    const albumArt = document.getElementById('albumArt');
    const trackName = document.querySelector('.now-playing-track');
    const artistName = document.getElementById('artistName');
    const progressFill = document.getElementById('progressFill');
    const currentTimeEl = document.getElementById('currentTime');
    const totalTimeEl = document.getElementById('totalTime');
    const trackLink = document.getElementById('trackLink');
    const nowPlayingContent = document.querySelector('.now-playing-content');
    const listeningIndicator = document.querySelector('.listening-indicator');
    
    let currentProgress = 0;
    let duration = 0;
    let isPlaying = false;
    let lastFetchTime = 0;
    let progressInterval = null;
    
    function updateProgressUI() {
        if (!isPlaying || duration === 0) return;
        
        const elapsed = Date.now() - lastFetchTime;
        const estimatedProgress = Math.min(currentProgress + elapsed, duration);
        
        const percent = (estimatedProgress / duration) * 100;
        progressFill.style.width = percent + '%';
        currentTimeEl.textContent = formatTime(estimatedProgress);
    }
    
    function startProgressAnimation() {
        if (progressInterval) clearInterval(progressInterval);
        progressInterval = setInterval(updateProgressUI, 1000);
    }
    
    async function fetchNowPlaying() {
        try {
            const response = await fetch('https://generator.ryuu.lol/api/spotify/now-playin');
            const data = await response.json();
            
            if (data.playing && data.track) {
                nowPlayingSection.style.display = 'block';
                nowPlayingContent.style.display = 'flex';
                listeningIndicator.style.display = 'flex';
                
                albumArt.src = data.track.album_art;
                trackName.textContent = data.track.name;
                artistName.textContent = data.track.artists.join(', ');
                trackLink.href = data.track.spotify_url;
                totalTimeEl.textContent = formatTime(data.track.duration_ms);
                
                currentProgress = data.track.progress_ms;
                duration = data.track.duration_ms;
                isPlaying = true;
                lastFetchTime = Date.now();
                
                updateProgressUI();
                startProgressAnimation();
            } else {
                isPlaying = false;
                if (progressInterval) clearInterval(progressInterval);
                nowPlayingSection.style.display = 'none';
            }
        } catch (error) {
            isPlaying = false;
            if (progressInterval) clearInterval(progressInterval);
            nowPlayingSection.style.display = 'none';
        }
    }
    
    fetchNowPlaying();
    setInterval(fetchNowPlaying, 15000);
}

async function initTopTracks() {
    const spotifyTracks = document.getElementById('spotifyTracks');
    const skeletons = ['skeleton1', 'skeleton2', 'skeleton3', 'skeleton4', 'skeleton5'];
    
    try {
        const response = await fetch('https://generator.ryuu.lol/api/spotify/top-track');
        const data = await response.json();
        
        if (data.tracks && data.tracks.length > 0) {
            data.tracks.slice(0, 5).forEach((track, index) => {
                const trackId = track.spotify_url.split('/track/')[1]?.split('?')[0];
                if (!trackId) return;
                
                const skeleton = document.getElementById(skeletons[index]);
                if (skeleton) skeleton.classList.add('hidden');
                
                const iframe = document.createElement('iframe');
                iframe.style.borderRadius = '12px';
                iframe.src = `https://open.spotify.com/embed/track/${trackId}?theme=0`;
                iframe.width = '100%';
                iframe.height = '80';
                iframe.frameBorder = '0';
                iframe.allowFullscreen = true;
                iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
                iframe.loading = 'lazy';
                iframe.className = 'loaded';
                
                iframe.addEventListener('load', () => {
                    iframe.style.opacity = '1';
                });
                
                spotifyTracks.appendChild(iframe);
            });
        } else {
            skeletons.forEach(id => {
                const skeleton = document.getElementById(id);
                if (skeleton) skeleton.classList.add('hidden');
            });
        }
    } catch (error) {
        console.error('Failed to load top tracks:', error);
        skeletons.forEach(id => {
            const skeleton = document.getElementById(id);
            if (skeleton) skeleton.classList.add('hidden');
        });
    }
}



function initDiscordPresence(userId) {
    const $ = (id) => document.getElementById(id);
    const box = $('discordStatus');
    if (!box || !userId) return;

    const dot = $('discordDot');
    const statusText = $('discordStatusText');
    const custom = $('discordCustom');
    const act = $('discordActivity');
    const actImg = $('discordActivityImg');
    const actType = $('discordActivityType');
    const actName = $('discordActivityName');
    const actDetails = $('discordActivityDetails');
    const actState = $('discordActivityState');
    const actTime = $('discordActivityTime');
    const handle = $('discordHandle');
    const handleName = $('discordUsername');
    const tagBox = $('discordTag');
    const tagBadge = $('discordTagBadge');
    const tagText = $('discordTagText');
    const decoration = $('avatarDecoration');
    const avatarEl = document.querySelector('.avatar');
    const nameEl = document.querySelector('.username');

    const labels = { online: 'online', idle: 'idle', dnd: 'do not disturb', offline: 'offline' };
    const typeLabels = { 0: 'Playing', 1: 'Streaming', 2: 'Listening to', 3: 'Watching', 5: 'Competing in' };
    let ws, heartbeat;
    let activityStart = null;

    if (avatarEl) {
        avatarEl.onerror = () => { if (avatarEl.src !== DEFAULT_AVATAR) avatarEl.src = DEFAULT_AVATAR; };
    }

    // đồng hồ "đã chơi bao lâu"
    function tick() {
        if (!activityStart) { actTime.textContent = ''; return; }
        const sec = Math.max(0, Math.floor((Date.now() - activityStart) / 1000));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        const mm = String(m).padStart(2, '0');
        const ss = String(s).padStart(2, '0');
        actTime.textContent = (h > 0 ? h + ':' + mm : m) + ':' + ss + ' elapsed';
    }
    setInterval(tick, 1000);

    function activityImage(a, presence) {
        if (a.id === 'spotify:1' && presence.spotify) return presence.spotify.album_art_url;
        const img = a.assets && a.assets.large_image;
        if (!img) return '';
        if (img.startsWith('mp:')) return 'https://media.discordapp.net/' + img.replace('mp:', '');
        return `https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png`;
    }

    function renderUser(du) {
        if (!du) return;

        // Avatar
        if (du.avatar && avatarEl) {
            const ext = du.avatar.startsWith('a_') ? 'gif' : 'png';
            const url = `https://cdn.discordapp.com/avatars/${du.id}/${du.avatar}.${ext}?size=256`;
            if (avatarEl.src !== url) avatarEl.src = url;
        }

        // Khung avatar (avatar decoration)
        if (du.avatar_decoration_data && du.avatar_decoration_data.asset) {
            decoration.src = `https://cdn.discordapp.com/avatar-decoration-presets/${du.avatar_decoration_data.asset}.png?size=240&passthrough=true`;
            decoration.style.display = 'block';
        } else {
            decoration.style.display = 'none';
        }

        // Tên hiển thị
        if (SYNC_DISPLAY_NAME && nameEl && (du.global_name || du.display_name)) {
            nameEl.textContent = du.global_name || du.display_name;
        }

        // @username + clan tag
        if (du.username) {
            handleName.textContent = '@' + du.username;
            handle.style.display = 'flex';
        }
        const pg = du.primary_guild;
        if (pg && pg.tag && pg.identity_enabled !== false) {
            tagText.textContent = pg.tag;
            if (pg.badge && pg.identity_guild_id) {
                tagBadge.src = `https://cdn.discordapp.com/clan-badges/${pg.identity_guild_id}/${pg.badge}.png?size=32`;
                tagBadge.style.display = 'block';
                tagBadge.onerror = () => { tagBadge.style.display = 'none'; };
            } else {
                tagBadge.style.display = 'none';
            }
            tagBox.style.display = 'inline-flex';
        } else {
            tagBox.style.display = 'none';
        }
    }

    function renderCustomStatus(cs) {
        custom.textContent = '';
        if (!cs || !(cs.state || cs.emoji)) { custom.style.display = 'none'; return; }

        if (cs.emoji) {
            if (cs.emoji.id) {
                const img = document.createElement('img');
                img.alt = cs.emoji.name || '';
                img.src = `https://cdn.discordapp.com/emojis/${cs.emoji.id}.${cs.emoji.animated ? 'gif' : 'png'}?size=48`;
                custom.appendChild(img);
            } else if (cs.emoji.name) {
                custom.appendChild(document.createTextNode(cs.emoji.name));
            }
        }
        if (cs.state) custom.appendChild(document.createTextNode(cs.state));
        custom.style.display = 'flex';
    }

    function render(p) {
        box.style.display = 'block';
        renderUser(p.discord_user);

        const s = p.discord_status || 'offline';
        dot.className = 'discord-dot ' + s;
        statusText.textContent = labels[s] || s;

        const activities = p.activities || [];
        renderCustomStatus(activities.find(a => a.type === 4));

        // Hoạt động đang làm (game, app, Spotify...)
        const a = activities.find(x => x.type !== 4);
        if (a) {
            const src = activityImage(a, p);
            actImg.style.display = src ? 'block' : 'none';
            if (src) actImg.src = src;
            actType.textContent = typeLabels[a.type] || '';
            actName.textContent = a.name;
            actDetails.textContent = a.details || '';
            actState.textContent = a.state || '';
            activityStart = (a.type !== 2 && a.timestamps && a.timestamps.start) ? a.timestamps.start : null;
            tick();
            act.style.display = 'flex';
        } else {
            activityStart = null;
            act.style.display = 'none';
        }
    }

    function connect() {
        ws = new WebSocket('wss://api.lanyard.rest/socket');

        ws.onmessage = (e) => {
            const msg = JSON.parse(e.data);
            if (msg.op === 1) {
                ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }));
                heartbeat = setInterval(() => ws.send(JSON.stringify({ op: 3 })), msg.d.heartbeat_interval);
            } else if (msg.op === 0) {
                render(msg.d);
            }
        };

        ws.onclose = () => {
            clearInterval(heartbeat);
            setTimeout(connect, 5000);
        };
    }

    connect();
}
