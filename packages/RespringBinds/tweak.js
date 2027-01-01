(function(){
    log('[RespringBinds] loaded');
    var lockCount = 0, lockTimer = null;
    var lastLock = 0, lastUp = 0, lastDown = 0;
    var W = 650;

    function doRespring() {
        log('[RespringBinds] respring');
        var FB = cls('FBSystemService');
        if (FB) FB.call('sharedInstance').call('exitAndRelaunch:', true);
        lockCount = 0; lastLock = lastUp = lastDown = 0;
    }

    function onLock() {
        var now = Date.now();
        lastLock = now;
        lockCount++;
        if (lockTimer) clearTimeout(lockTimer);

        if (lockCount === 2 && pref('bind_lock2')) return doRespring();
        if (lockCount === 3 && pref('bind_lock3')) return doRespring();

        if (now - lastUp < W && pref('bind_lock_volup')) return doRespring();
        if (now - lastDown < W && pref('bind_lock_voldown')) return doRespring();
        if (now - lastDown < W && now - lastUp < W && pref('bind_lock_voldown_volup')) return doRespring();

        lockTimer = setTimeout(function(){ lockCount = 0; }, 800);
    }

    function onUp() {
        var now = Date.now(); lastUp = now;
        if (now - lastDown < W && pref('bind_voldown_volup')) return doRespring();
        if (now - lastLock < W && pref('bind_lock_volup')) return doRespring();
        if (now - lastLock < W && now - lastDown < W && pref('bind_lock_voldown_volup')) return doRespring();
    }

    function onDown() {
        var now = Date.now(); lastDown = now;
        if (now - lastLock < W && pref('bind_lock_voldown')) return doRespring();
        if (now - lastLock < W && now - lastUp < W && pref('bind_lock_voldown_volup')) return doRespring();
    }

    hook('SBVolumeControl', 'increaseVolume', function(self, orig) { orig.call(self); onUp(); });
    hook('SBVolumeControl', 'decreaseVolume', function(self, orig) { orig.call(self); onDown(); });
    hook('SpringBoard', '_simulateLockButtonPress', function(self, orig) { onLock(); orig.call(self); });
})();
