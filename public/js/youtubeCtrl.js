let player;

window.initYouTubePlayer = function() {
    player = new YT.Player('player', {
        height: '360',
        width: '640',
        videoId: 'XqZsoesa55w', // Baby Shark Dance - kids friendly
        playerVars: {
            'controls': 0,
            'disablekb': 1,
            'rel': 0,
            'autoplay': 0,
            'mute': 1
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange
        }
    });
    window.player = player;
};

function onPlayerReady(event) {
    console.log('YouTube player ready');
    // Video starts paused (locked)
    if (window.gameState && window.gameState.isLocked) {
        event.target.pauseVideo();
    }
}

function onPlayerStateChange(event) {
    // If video starts playing while locked, force pause
    if (event.data === YT.PlayerState.PLAYING && window.gameState && window.gameState.isLocked) {
        player.pauseVideo();
    }
}