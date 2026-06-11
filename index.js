'use strict';

const RPC = require('discord-rpc');
const clientId = '1513859244472926328'; // Replace with your application's client ID
const rpc = new RPC.Client({ transport: 'ipc' });

const HERO_LIST = [
    'Yi Sun Shin', 'Fanny', 'Lancelot', 'Hayabusa', 'Silvanna',
    'Ling', 'Tigreal', 'Suyou', 'Granger'
];

let currentActivity = 'idle'; 
let activityStartTime;
let selectedHero = null; // To store the hero for the current match

// Fungsi untuk mendapatkan angka acak (untuk membuat waktu tunggu natural)
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fungsi untuk mendapatkan level hero berdasarkan menit yang berlalu
function getHeroLevel(elapsedMinutes) {
    let level;
    if (elapsedMinutes < 1) { // 0-59 seconds
        level = getRandomInt(1, 1); // Level 1
    } else if (elapsedMinutes < 2) { // 1 min
        level = getRandomInt(1, 3); // Level 1-3
    } else if (elapsedMinutes < 4) { // 2-3 min
        level = getRandomInt(3, 5); // Level 3-5
    } else if (elapsedMinutes < 7) { // 4-6 min
        level = getRandomInt(5, 9); // Level 5-9
    } else if (elapsedMinutes < 10) { // 7-9 min
        level = getRandomInt(9, 13); // Level 9-13
    } else { // 10+ min
        level = getRandomInt(13, 15); // Level 13-15 (max)
    }
    return level;
}

async function setActivity() {
    if (!rpc) return;

    const now = Math.floor(Date.now() / 1000);
    if (!activityStartTime) {
        activityStartTime = now;
    }

    let details, state, largeImageText, smallImageKey, smallImageText, showTimestamp = true;

    switch (currentActivity) {
        case 'idle':
            details = 'Idle';
            state = 'Waiting in Lobby';
            largeImageText = 'Mobile Legends: Bang Bang';
            smallImageKey = 'mlbb_idle';
            smallImageText = 'Lobby';
            break;
        case 'finding':
            details = 'Ranked';
            state = 'Finding Match...';
            largeImageText = 'Mobile Legends: Bang Bang';
            smallImageKey = 'mlbb_idle';
            smallImageText = 'Searching';
            break;
        case 'drafting':
            details = 'Ranked';
            state = 'Draft Pick';
            largeImageText = 'Mobile Legends: Bang Bang';
            smallImageKey = 'mlbb_small';
            smallImageText = 'Banning & Picking';
            break;
        case 'playing':
            // Hero should be selected when entering playing state in cycleActivity
            if (!selectedHero) {
                selectedHero = HERO_LIST[getRandomInt(0, HERO_LIST.length - 1)]; // Fallback, should not happen
            }
            const elapsedSeconds = now - activityStartTime;
            const elapsedMinutes = Math.floor(elapsedSeconds / 60);
            const heroLevel = getHeroLevel(elapsedMinutes);

            details = 'Ranked';
            state = `${selectedHero} Level ${heroLevel}`;
            largeImageText = 'Mobile Legends: Bang Bang';
            smallImageKey = 'mlbb_small';
            smallImageText = 'Battling';
            break;
        case 'finishing':
            details = 'Ranked';
            state = 'Finishing Game';
            largeImageText = 'Mobile Legends: Bang Bang';
            smallImageKey = 'mlbb_small';
            smallImageText = 'Result Screen';
            showTimestamp = false; // Sembunyikan timer saat match selesai
            break;
    }

    const activityObj = {
        details: details,
        state: state,
        largeImageKey: 'mlbb_large',
        largeImageText: largeImageText,
        smallImageKey: smallImageKey,
        smallImageText: smallImageText,
        instance: false,
    };

    if (showTimestamp) {
        activityObj.startTimestamp = activityStartTime;
    }

    rpc.setActivity(activityObj).catch(console.error);
}

async function cycleActivity() {
    setActivity();

    let duration; // dalam hitungan detik
    switch (currentActivity) {
        case 'idle':
            duration = getRandomInt(120, 180); // Idle 2-3 menit
            break;
        case 'finding':
            duration = getRandomInt(10, 45); // Finding match 10-45 detik
            break;
        case 'drafting':
            duration = getRandomInt(60, 180); // Draft pick 1-3 menit
            break;
        case 'playing':
            duration = getRandomInt(12 * 60, 18 * 60); // Match 12-18 menit (dibuat acak agar natural)
            break;
        case 'finishing':
            duration = 30; // Finishing game 30 detik
            break;
    }

    console.log(`[Status] ${currentActivity} - Menunggu selama ${Math.floor(duration/60)} menit ${duration%60} detik...`);

    // Tunggu sesuai durasi
    await new Promise(resolve => setTimeout(resolve, duration * 1000));

    // Reset waktu dan lanjut ke status berikutnya
    activityStartTime = null; 
    
    switch (currentActivity) {
        case 'idle':
            currentActivity = 'finding';
            break;
        case 'finding':
            currentActivity = 'drafting';
            break;
        case 'drafting':
            currentActivity = 'playing';
            // Select hero here to ensure it's consistent for the match
            selectedHero = HERO_LIST[getRandomInt(0, HERO_LIST.length - 1)];
            break;
        case 'playing':
            currentActivity = 'finishing';
            selectedHero = null; // Reset selected hero after match
            break;
        case 'finishing':
            currentActivity = 'idle';
            break;
    }

    cycleActivity(); // Ulangi terus
}

rpc.on('ready', () => {
    console.log('Discord RPC connected! Memulai siklus game...');
    currentActivity = 'idle'; // Mulai dari idle saat pertama kali nyala
    cycleActivity();
});

rpc.login({ clientId }).catch(console.error);
