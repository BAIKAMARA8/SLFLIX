const SUPABASE_URL = 'https://nferraozvfggyxlbsppo.supabase.co'; 
const SUPABASE_KEY = 'sb_publishable_WJYQ97C8H1FfVEkCqWlIcQ_ntuQO3Us';
const TMDB_KEY = '729792fe9a5158a25c636273a292acd3'; 
const ADMIN_PASS = "232";

const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let allMovies = [];
let isAdmin = false;

// --- ADMIN ACCESS (Shift + A) ---
window.addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key.toLowerCase() === 'a') {
        if (prompt("ADMIN ACCESS:") === ADMIN_PASS) {
            isAdmin = !isAdmin;
            document.getElementById('admin-panel').classList.toggle('hidden');
            document.getElementById('admin-status').innerText = isAdmin ? "ADMIN MODE" : "SYSTEM SECURE";
            renderGrid(allMovies);
        }
    }
});

// --- INITIALIZE SLFLIX ---
async function init() {
    setTimeout(() => { document.getElementById('splash')?.remove(); }, 1200);
    try {
        // Fetch your uploaded movies
        const { data } = await _supabase.from('movies').select('*');
        allMovies = data || [];

        // Fetch Trending from TMDB
        const tmdb = await fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_KEY}`).then(r => r.json());
        const tmdbItems = tmdb.results.map(m => ({
            id: m.id, title: m.title, poster: `https://image.tmdb.org/t/p/w500${m.poster_path}`, category: 'Global'
        }));

        renderGrid([...allMovies, ...tmdbItems]);
    } catch (e) { console.error("Sync Error:", e); }
}

function renderGrid(items) {
    const grid = document.getElementById('movie-grid');
    if(!grid) return;
    grid.innerHTML = items.map(m => `
        <div class="relative group rounded-xl overflow-hidden bg-[#111] border border-white/5">
            <div onclick='openMedia(${JSON.stringify(m).replace(/'/g, "&apos;")})' class="cursor-pointer">
                <img src="${m.poster || m.poster_url}" class="w-full aspect-[2/3] object-cover opacity-80 group-hover:opacity-100 transition-opacity">
                <div class="absolute inset-0 bg-gradient-to-t from-black p-3 flex flex-col justify-end">
                    <p class="text-[7px] text-[#00F2FF] font-bold uppercase">${m.category || 'Movie'}</p>
                    <h4 class="font-bold text-[10px] uppercase truncate">${m.title}</h4>
                </div>
            </div>
            <div class="absolute top-2 left-2 flex gap-2">
                <button onclick="addLike('${m.id}')" class="bg-black/60 p-1.5 rounded-md text-[10px]">❤️</button>
                <button onclick="addComment('${m.id}')" class="bg-black/60 p-1.5 rounded-md text-[10px]">💬</button>
            </div>
            ${isAdmin && m.category !== 'Global' ? `<button onclick="deleteMovie('${m.id}')" class="absolute top-2 right-2 bg-red-600 p-1 rounded-md text-[10px]">✕</button>` : ''}
        </div>`).join('');
}

// --- SAFE DATABASE ACTIONS ---

async function addLike(id) {
    try {
        const { error } = await _supabase.from('likes').insert([{ movie_id: String(id) }]);
        if (error) throw error;
        alert("Saved to SLFLIX Favorites! ❤️");
    } catch (err) {
        console.error("Like Error:", err.message);
        alert("Action failed. Please ensure your VPN is ON.");
    }
}

async function addComment(id) {
    const msg = prompt("Add a comment to SLFLIX:");
    if(!msg) return;
    try {
        const { error } = await _supabase.from('comments').insert([{ movie_id: String(id), comment: msg }]);
        if (error) throw error;
        alert("Comment Published! 💬");
    } catch (err) {
        alert("Could not post comment. Check your VPN.");
    }
}

async function uploadMovie() {
    const title = document.getElementById('up-title').value;
    const video = document.getElementById('up-video').value;
    const poster = document.getElementById('up-poster').value;
    const cat = document.getElementById('up-category').value;

    const { error } = await _supabase.from('movies').insert([{
        title, poster, video_1080: video.replace('dl=0', 'raw=1'), category: cat
    }]);
    if(error) alert(error.message); else location.reload();
}

async function deleteMovie(id) {
    if(confirm("Delete this content?")) { 
        await _supabase.from('movies').delete().eq('id', id); 
        location.reload(); 
    }
}

function openMedia(m) {
    const container = document.getElementById('player-container');
    document.getElementById('playing-title').innerText = m.title;
    document.getElementById('player-overlay').classList.remove('hidden');
    if (m.video_1080) {
        container.innerHTML = `<video src="${m.video_1080}" controls autoplay class="w-full max-h-[80vh]"></video>`;
    } else {
        container.innerHTML = `<div class="text-center"><p class="mb-4 text-white/50 text-xs">Link not yet added by Admin.</p><a href="https://www.youtube.com/results?search_query=${m.title}+trailer" target="_blank" class="bg-[#00F2FF] text-black px-8 py-3 rounded-full font-bold text-xs">WATCH TRAILER</a></div>`;
    }
}

function closePlayer() { 
    document.getElementById('player-overlay').classList.add('hidden'); 
    document.getElementById('player-container').innerHTML = ''; 
}

init();