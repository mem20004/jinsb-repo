(function(){
    log('[IslandStats] loaded');
    var win = null, label = null, timer = null;

    function getStats() {
        var cpu = 0, ram = 0;
        try {
            var fm = cls('NSFileManager').call('defaultManager');
            var cpuData = fm.call('contentsAtPath:', '/proc/stat');
            if (cpuData) {
                var s = cpuData.toString();
                var line = s.split('\n')[0].trim().split(/\s+/);
                var idle = parseInt(line[4] || '0'), total = 0;
                for (var i = 1; i < line.length; i++) total += parseInt(line[i] || '0');
                cpu = total ? Math.round(100 * (total - idle) / total) : 0;
            }
            var memData = fm.call('contentsAtPath:', '/proc/meminfo');
            if (memData) {
                var m = memData.toString();
                var mt = /MemTotal:\s+(\d+)/.exec(m), ma = /MemAvailable:\s+(\d+)/.exec(m);
                if (mt && ma) ram = Math.round(100 * (1 - parseInt(ma[1]) / parseInt(mt[1])));
            }
        } catch(e) {}
        return { cpu: cpu, ram: ram };
    }

    function createOverlay() {
        var screen = cls('UIScreen').call('mainScreen');
        var bounds = screen.call('bounds');
        var w = bounds.call('size').call('width');
        var h = bounds.call('size').call('height');

        var UIWindow = cls('UIWindow');
        win = UIWindow.call('alloc').call('initWithFrame:', bounds);
        win.call('setWindowLevel:', 10000);
        win.call('setUserInteractionEnabled:', false);
        win.call('setBackgroundColor:', cls('UIColor').call('clearColor'));

        var UILabel = cls('UILabel');
        label = UILabel.call('alloc').call('initWithFrame:', { origin: { x: w/2 - 55, y: 4 }, size: { width: 110, height: 18 } });
        label.call('setTextAlignment:', 1);
        label.call('setFont:', cls('UIFont').call('monospacedSystemFontOfSize:weight:', 10, 0.5));
        label.call('setTextColor:', cls('UIColor').call('whiteColor'));
        label.call('setBackgroundColor:', cls('UIColor').call('colorWithWhite:alpha:', 0, 0.75));
        label.call('layer').call('setCornerRadius:', 6);
        label.call('setClipsToBounds:', true);
        label.call('setText:', 'CPU -- | RAM --');

        win.call('addSubview:', label);
        win.call('setHidden:', false);
    }

    function update() {
        if (!label) return;
        if (!pref('enabled')) { win.call('setHidden:', true); return; }
        win.call('setHidden:', false);
        var st = getStats(), txt = [];
        if (pref('show_cpu')) txt.push('CPU ' + st.cpu + '%');
        if (pref('show_ram')) txt.push('RAM ' + st.ram + '%');
        label.call('setText:', txt.join(' | ') || '--');
    }

    hook('SpringBoard', 'applicationDidFinishLaunching:', function(self, orig, app) {
        orig.call(self, app);
        after(2.0, function(){
            createOverlay();
            update();
            timer = setInterval(update, 2000);
        });
    });
})();
