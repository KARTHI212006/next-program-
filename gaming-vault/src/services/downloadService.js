// Steam-like Download Manager Service

const DOWNLOADS_KEY = 'gaming-vault-active-downloads';

export const getDownloads = () => {
    try {
        return JSON.parse(localStorage.getItem(DOWNLOADS_KEY) || '[]');
    } catch (e) {
        return [];
    }
};

export const saveDownloads = (downloads) => {
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(downloads));
    window.dispatchEvent(new Event('downloads-updated'));
};

export const startDownload = (game) => {
    const downloads = getDownloads();
    let existing = downloads.find(d => d.id === game.id);
    if (!existing) {
        existing = {
            id: game.id,
            title: game.title,
            image: game.image,
            totalSizeGB: (Math.random() * 40 + 15).toFixed(1), // e.g. 45.5 GB
            progress: 0,
            speedMB: (Math.random() * 15 + 25).toFixed(1), // e.g. 35.4 MB/s
            status: 'downloading', // 'downloading' | 'paused' | 'completed'
            etaSeconds: 120
        };
        downloads.push(existing);
    } else {
        existing.status = 'downloading';
    }
    saveDownloads(downloads);
    return existing;
};

export const togglePauseDownload = (gameId) => {
    const downloads = getDownloads();
    const target = downloads.find(d => d.id === gameId);
    if (target) {
        target.status = target.status === 'downloading' ? 'paused' : 'downloading';
        saveDownloads(downloads);
    }
    return downloads;
};

export const cancelDownload = (gameId) => {
    const downloads = getDownloads().filter(d => d.id !== gameId);
    saveDownloads(downloads);
    return downloads;
};
