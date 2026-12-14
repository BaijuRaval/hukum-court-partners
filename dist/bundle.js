(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SFX_VOLUMES = {
    card_deal: 0.36,
    card_play: 0.65,
    trump_play: 0.72,
    trick_win: 0.65,
    trick_lose: 0.55,
    invalid: 0.55,
    round_win: 0.75,
    round_lose: 0.65,
    ui_click: 0.45
  };
  var AudioManager = class {
    bgm = null;
    sfx = /* @__PURE__ */ new Map();
    unlocked = false;
    muted = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(initialMuted);
    }
    init() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_parlor.mp3"],
        loop: true,
        volume: 0.24,
        preload: true
      });
      Object.keys(SFX_VOLUMES).forEach((name) => {
        this.sfx.set(
          name,
          new import_howler.Howl({
            src: [`assets/audio/${name}.wav`],
            volume: SFX_VOLUMES[name],
            preload: true
          })
        );
      });
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const ctx = import_howler.Howler.ctx;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      this.startBgm();
    }
    startBgm() {
      if (!this.bgm || this.bgmStarted) return;
      this.bgmStarted = true;
      if (!this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(name, rateJitter = 0) {
      if (this.muted || !this.unlocked) return;
      const howl = this.sfx.get(name);
      if (!howl) return;
      try {
        const id = howl.play();
        if (rateJitter > 0) {
          const rate = 1 + (Math.random() * 2 - 1) * rateJitter;
          howl.rate(rate, id);
        }
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/types.ts
  var SUITS = ["spades", "hearts", "clubs", "diamonds"];
  var RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  var SUIT_SYMBOL = {
    spades: "\u2660",
    hearts: "\u2665",
    diamonds: "\u2666",
    clubs: "\u2663"
  };
  var SUIT_LABEL = {
    spades: "Spades",
    hearts: "Hearts",
    diamonds: "Diamonds",
    clubs: "Clubs"
  };
  var SUIT_COLOR = {
    spades: "#18212b",
    hearts: "#c42432",
    diamonds: "#c42432",
    clubs: "#18212b"
  };
  var RANK_LABEL = {
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
    9: "9",
    10: "10",
    11: "J",
    12: "Q",
    13: "K",
    14: "A"
  };
  function seatToTeam(seat) {
    return seat === 0 || seat === 2 ? "A" : "B";
  }
  function partnerOf(seat) {
    return (seat + 2) % 4;
  }
  function nextSeat(seat) {
    return (seat + 1) % 4;
  }

  // src/cardRenderer.ts
  var spriteCache = /* @__PURE__ */ new Map();
  var cachedDpr = 1;
  var MAX_CACHE_ENTRIES = 320;
  function clearCardSpriteCache() {
    spriteCache.clear();
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
  function drawSuitIcon(ctx, suit, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color ?? SUIT_COLOR[suit];
    const s = size * 0.5;
    ctx.beginPath();
    if (suit === "hearts") {
      ctx.moveTo(0, s * 0.88);
      ctx.bezierCurveTo(-s * 1.15, s * 0.12, -s * 1.05, -s * 0.92, -s * 0.45, -s * 0.92);
      ctx.bezierCurveTo(-s * 0.1, -s * 0.92, 0, -s * 0.55, 0, -s * 0.42);
      ctx.bezierCurveTo(0, -s * 0.55, s * 0.1, -s * 0.92, s * 0.45, -s * 0.92);
      ctx.bezierCurveTo(s * 1.05, -s * 0.92, s * 1.15, s * 0.12, 0, s * 0.88);
      ctx.closePath();
      ctx.fill();
    } else if (suit === "diamonds") {
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.3, -s * 0.3, s * 0.82, 0);
      ctx.quadraticCurveTo(s * 0.3, s * 0.3, 0, s);
      ctx.quadraticCurveTo(-s * 0.3, s * 0.3, -s * 0.82, 0);
      ctx.quadraticCurveTo(-s * 0.3, -s * 0.3, 0, -s);
      ctx.closePath();
      ctx.fill();
    } else if (suit === "spades") {
      ctx.moveTo(0, -s * 0.98);
      ctx.bezierCurveTo(s * 1.08, -s * 0.12, s * 1.05, s * 0.58, s * 0.42, s * 0.58);
      ctx.bezierCurveTo(s * 0.18, s * 0.58, s * 0.08, s * 0.4, 0.06, s * 0.34);
      ctx.lineTo(s * 0.28, s * 0.96);
      ctx.lineTo(-s * 0.28, s * 0.96);
      ctx.lineTo(-0.06, s * 0.34);
      ctx.bezierCurveTo(-s * 0.08, s * 0.4, -s * 0.18, s * 0.58, -s * 0.42, s * 0.58);
      ctx.bezierCurveTo(-s * 1.05, s * 0.58, -s * 1.08, -s * 0.12, 0, -s * 0.98);
      ctx.closePath();
      ctx.fill();
    } else {
      const r = s * 0.44;
      ctx.arc(0, -s * 0.42, r, 0, Math.PI * 2);
      ctx.arc(-s * 0.45, s * 0.16, r, 0, Math.PI * 2);
      ctx.arc(s * 0.45, s * 0.16, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.05);
      ctx.lineTo(s * 0.28, s * 0.95);
      ctx.lineTo(-s * 0.28, s * 0.95);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  function drawCrown(ctx, cx, cy, w, h, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, h * 0.45);
    ctx.lineTo(-w * 0.5, -h * 0.25);
    ctx.lineTo(-w * 0.22, h * 0.08);
    ctx.lineTo(0, -h * 0.45);
    ctx.lineTo(w * 0.22, h * 0.08);
    ctx.lineTo(w * 0.5, -h * 0.25);
    ctx.lineTo(w * 0.5, h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function renderCardSprite(card, w, h, faceUp, isHukum, highlight, dimmed, cardBackImg, dpr) {
    const pad = highlight === "winner" || highlight === "selected" ? 26 : highlight === "hovered" ? 20 : 12;
    const logicalW = w + pad * 2;
    const logicalH = h + pad * 2;
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.ceil(logicalW * dpr));
    off.height = Math.max(1, Math.ceil(logicalH * dpr));
    const ctx = off.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.translate(logicalW * 0.5, logicalH * 0.5);
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const radius = Math.max(5, Math.min(12, w * 0.1));
    if (highlight === "winner") {
      ctx.shadowColor = "rgba(247, 206, 91, 0.92)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 0;
    } else if (highlight === "selected") {
      ctx.shadowColor = "rgba(255, 214, 96, 0.88)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
    } else if (highlight === "hovered") {
      ctx.shadowColor = "rgba(247, 211, 108, 0.62)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
    } else if (highlight === "playable") {
      ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
    } else {
      ctx.shadowColor = "rgba(0, 0, 0, 0.34)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
    }
    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    if (!faceUp || !card) {
      ctx.fillStyle = "#101d3b";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.save();
      roundRectPath(ctx, -halfW + 1.5, -halfH + 1.5, w - 3, h - 3, Math.max(3, radius - 1));
      ctx.clip();
      if (cardBackImg && cardBackImg.complete && cardBackImg.naturalWidth > 0) {
        ctx.drawImage(cardBackImg, -halfW + 1, -halfH + 1, w - 2, h - 2);
      } else {
        ctx.fillStyle = "#15254d";
        ctx.fillRect(-halfW, -halfH, w, h);
        ctx.strokeStyle = "#d4af57";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-halfW + 5, -halfH + 5, w - 10, h - 10);
      }
      ctx.restore();
      roundRectPath(ctx, -halfW, -halfH, w, h, radius);
      ctx.strokeStyle = "rgba(244, 236, 214, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      return { canvas: off, pad, logicalW, logicalH };
    }
    const grad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    grad.addColorStop(0, "#fffdf8");
    grad.addColorStop(0.65, "#faf4e6");
    grad.addColorStop(1, "#efe5cf");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    if (highlight === "winner") {
      ctx.strokeStyle = "#f4c752";
      ctx.lineWidth = 3.5;
    } else if (highlight === "selected") {
      ctx.strokeStyle = "#ffd86b";
      ctx.lineWidth = 3.2;
    } else if (highlight === "hovered") {
      ctx.strokeStyle = "#f0c457";
      ctx.lineWidth = 2.4;
    } else if (isHukum) {
      ctx.strokeStyle = "#d6a53a";
      ctx.lineWidth = 2.2;
    } else {
      ctx.strokeStyle = "#c2b69e";
      ctx.lineWidth = 1.25;
    }
    ctx.stroke();
    if (isHukum) {
      roundRectPath(ctx, -halfW + 4, -halfH + 4, w - 8, h - 8, Math.max(2, radius - 3));
      ctx.strokeStyle = "rgba(214, 165, 58, 0.52)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    const color = SUIT_COLOR[card.suit];
    const rankStr = RANK_LABEL[card.rank];
    const baseFontSize = Math.max(16, Math.round(w * 0.255));
    const fontSize = rankStr.length > 1 ? Math.round(baseFontSize * 0.84) : baseFontSize;
    const padX = Math.max(6, w * 0.095);
    const padY = Math.max(6, h * 0.065);
    ctx.fillStyle = color;
    ctx.font = `700 ${fontSize}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const indexX = -halfW + padX + baseFontSize * 0.42;
    ctx.fillText(rankStr, indexX, -halfH + padY);
    drawSuitIcon(
      ctx,
      card.suit,
      indexX,
      -halfH + padY + baseFontSize * 1.18,
      baseFontSize * 0.82,
      color
    );
    if (isHukum) {
      drawCrown(
        ctx,
        halfW - padX - 6,
        -halfH + padY + 8,
        Math.max(12, w * 0.15),
        Math.max(9, w * 0.11),
        "#d49e2a"
      );
    }
    ctx.save();
    ctx.rotate(Math.PI);
    ctx.fillStyle = color;
    ctx.font = `700 ${fontSize}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(rankStr, indexX, -halfH + padY);
    drawSuitIcon(
      ctx,
      card.suit,
      indexX,
      -halfH + padY + baseFontSize * 1.18,
      baseFontSize * 0.82,
      color
    );
    ctx.restore();
    if (card.rank >= 11 && card.rank <= 13) {
      const frameW = w * 0.54;
      const frameH = h * 0.52;
      roundRectPath(ctx, -frameW * 0.5, -frameH * 0.5, frameW, frameH, 6);
      ctx.fillStyle = card.suit === "hearts" || card.suit === "diamonds" ? "rgba(196, 36, 50, 0.07)" : "rgba(24, 33, 43, 0.07)";
      ctx.fill();
      ctx.strokeStyle = "rgba(196, 155, 65, 0.6)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawCrown(ctx, 0, -frameH * 0.26, w * 0.28, h * 0.11, "#c8952e");
      drawSuitIcon(ctx, card.suit, 0, frameH * 0.06, w * 0.38, color);
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.max(16, Math.round(w * 0.22))}px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(rankStr, 0, frameH * 0.36);
    } else if (card.rank === 14) {
      drawSuitIcon(ctx, card.suit, 0, 0, w * 0.56, color);
      if (isHukum) {
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(214, 165, 58, 0.52)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    } else {
      drawSuitIcon(ctx, card.suit, 0, 0, w * 0.45, color);
    }
    if (dimmed) {
      roundRectPath(ctx, -halfW, -halfH, w, h, radius);
      ctx.fillStyle = "rgba(14, 24, 22, 0.4)";
      ctx.fill();
    }
    return { canvas: off, pad, logicalW, logicalH };
  }
  function drawCard(ctx, card, opts) {
    const {
      x,
      y,
      w,
      h,
      rotation = 0,
      scale = 1,
      scaleX = 1,
      alpha = 1,
      faceUp = true,
      isHukum = false,
      highlight = "none",
      dimmed = false,
      cardBackImg = null,
      dpr = 1
    } = opts;
    if (dpr !== cachedDpr) {
      spriteCache.clear();
      cachedDpr = dpr;
    }
    const isBack = !faceUp || !card;
    const imgReady = cardBackImg && cardBackImg.complete && cardBackImg.naturalWidth > 0 ? 1 : 0;
    const cacheW = Math.max(24, Math.round(w));
    const cacheH = Math.max(34, Math.round(h));
    const key = isBack ? `B|${cacheW}x${cacheH}|${highlight}|${imgReady}` : `F|${card.id}|${cacheW}x${cacheH}|${isHukum ? 1 : 0}|${highlight}|${dimmed ? 1 : 0}`;
    let sprite = spriteCache.get(key);
    if (!sprite) {
      if (spriteCache.size >= MAX_CACHE_ENTRIES) {
        spriteCache.clear();
      }
      sprite = renderCardSprite(
        card,
        cacheW,
        cacheH,
        faceUp,
        isHukum,
        highlight,
        dimmed,
        cardBackImg,
        dpr
      );
      spriteCache.set(key, sprite);
    }
    const drawScaleX = w / cacheW * scale * scaleX;
    const drawScaleY = h / cacheH * scale;
    ctx.save();
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (rotation !== 0) ctx.rotate(rotation);
    if (drawScaleX !== 1 || drawScaleY !== 1) ctx.scale(drawScaleX, drawScaleY);
    ctx.drawImage(
      sprite.canvas,
      -sprite.logicalW * 0.5,
      -sprite.logicalH * 0.5,
      sprite.logicalW,
      sprite.logicalH
    );
    ctx.restore();
  }

  // src/platform.ts
  var STORAGE_KEY = "hukum_court_partners_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    roundsPlayed: 0,
    teamAWins: 0,
    teamBWins: 0,
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      roundsPlayed: Number.isFinite(obj.roundsPlayed) ? Math.max(0, Math.floor(obj.roundsPlayed)) : 0,
      teamAWins: Number.isFinite(obj.teamAWins) ? Math.max(0, Math.floor(obj.teamAWins)) : 0,
      teamBWins: Number.isFinite(obj.teamBWins) ? Math.max(0, Math.floor(obj.teamBWins)) : 0,
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(raw);
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
    try {
      const rawStr = window.localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        return sanitizeSave(JSON.parse(rawStr));
      }
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (mem) {
        try {
          return sanitizeSave(JSON.parse(mem));
        } catch {
          return { ...DEFAULT_SAVE };
        }
      }
    }
    return { ...DEFAULT_SAVE };
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(STORAGE_KEY, clean);
        return;
      } catch {
      }
    }
    const serialized = JSON.stringify(clean);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      memoryFallback.set(STORAGE_KEY, serialized);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
        { intervalMs: 15e3 }
      );
    }
    return () => {
    };
  }

  // src/rules.ts
  function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({
          id: `${suit}_${rank}`,
          suit,
          rank
        });
      }
    }
    return deck;
  }
  function shuffleDeck(deck, rng = Math.random) {
    const arr = [...deck];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  function sortHand(hand, hukumSuit) {
    const baseOrder = ["spades", "hearts", "clubs", "diamonds"];
    const suitOrder = hukumSuit ? [...baseOrder.filter((s) => s !== hukumSuit), hukumSuit] : baseOrder;
    const orderMap = /* @__PURE__ */ new Map();
    suitOrder.forEach((s, idx) => orderMap.set(s, idx));
    return [...hand].sort((a, b) => {
      const sa = orderMap.get(a.suit) ?? 0;
      const sb = orderMap.get(b.suit) ?? 0;
      if (sa !== sb) return sa - sb;
      return b.rank - a.rank;
    });
  }
  function getLegalCards(hand, leadSuit) {
    if (!leadSuit) return [...hand];
    const matching = hand.filter((c) => c.suit === leadSuit);
    return matching.length > 0 ? matching : [...hand];
  }
  function isLegalPlay(card, hand, leadSuit) {
    if (!leadSuit) return true;
    if (card.suit === leadSuit) return true;
    return !hand.some((c) => c.suit === leadSuit);
  }
  function cardBeats(challenger, currentBest, leadSuit, hukumSuit) {
    const challengerTrump = challenger.suit === hukumSuit;
    const bestTrump = currentBest.suit === hukumSuit;
    if (challengerTrump && !bestTrump) return true;
    if (!challengerTrump && bestTrump) return false;
    if (challengerTrump && bestTrump) return challenger.rank > currentBest.rank;
    const challengerLead = challenger.suit === leadSuit;
    const bestLead = currentBest.suit === leadSuit;
    if (challengerLead && !bestLead) return true;
    if (!challengerLead && bestLead) return false;
    if (challengerLead && bestLead) return challenger.rank > currentBest.rank;
    return false;
  }
  function evaluateTrickWinner(trick, hukumSuit) {
    if (trick.length === 0) return null;
    const leadSuit = trick[0].card.suit;
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
      if (cardBeats(trick[i].card, best.card, leadSuit, hukumSuit)) {
        best = trick[i];
      }
    }
    return best;
  }
  function chooseAiCard(seat, hand, trick, hukumSuit, playedCardIds) {
    const leadSuit = trick.length > 0 ? trick[0].card.suit : null;
    const legal = getLegalCards(hand, leadSuit);
    if (legal.length === 1) {
      return legal[0];
    }
    if (trick.length === 0) {
      return chooseLeadCard(legal, hukumSuit, playedCardIds);
    }
    const currentWinner = evaluateTrickWinner(trick, hukumSuit);
    const myTeam = seatToTeam(seat);
    const partnerSeat = partnerOf(seat);
    const partnerIsWinning = currentWinner.seat === partnerSeat && seatToTeam(currentWinner.seat) === myTeam;
    const isLastToPlay = trick.length === 3;
    const followingSuit = legal[0].suit === leadSuit;
    if (followingSuit) {
      const asc = [...legal].sort((a, b) => a.rank - b.rank);
      const winners = asc.filter(
        (c) => cardBeats(c, currentWinner.card, leadSuit, hukumSuit)
      );
      if (partnerIsWinning) {
        const partnerSafe = isLastToPlay || currentWinner.card.suit === hukumSuit || currentWinner.card.rank >= 13;
        if (partnerSafe) {
          return asc[0];
        }
        const highWinner = winners.find((c) => c.rank >= 13);
        return highWinner ?? asc[0];
      }
      if (winners.length > 0) {
        if (isLastToPlay) {
          return winners[0];
        }
        return trick.length === 2 ? winners[winners.length - 1] : winners[0];
      }
      return asc[0];
    }
    const trumps = legal.filter((c) => c.suit === hukumSuit).sort((a, b) => a.rank - b.rank);
    const nonTrumps = legal.filter((c) => c.suit !== hukumSuit).sort((a, b) => a.rank - b.rank);
    if (partnerIsWinning) {
      const partnerSafe = isLastToPlay || currentWinner.card.suit === hukumSuit || currentWinner.card.rank >= 12;
      if (partnerSafe && nonTrumps.length > 0) {
        return chooseSloughCard(nonTrumps);
      }
    }
    const winningTrumps = trumps.filter(
      (c) => cardBeats(c, currentWinner.card, leadSuit, hukumSuit)
    );
    if (winningTrumps.length > 0 && !partnerIsWinning) {
      return winningTrumps[0];
    }
    if (nonTrumps.length > 0) {
      return chooseSloughCard(nonTrumps);
    }
    return trumps[0];
  }
  function chooseLeadCard(hand, hukumSuit, playedCardIds) {
    const nonTrumpAces = hand.filter((c) => c.suit !== hukumSuit && c.rank === 14);
    if (nonTrumpAces.length > 0) {
      return nonTrumpAces[0];
    }
    const masterKings = hand.filter(
      (c) => c.suit !== hukumSuit && c.rank === 13 && playedCardIds.has(`${c.suit}_14`)
    );
    if (masterKings.length > 0) {
      return masterKings[0];
    }
    const trumps = hand.filter((c) => c.suit === hukumSuit).sort((a, b) => b.rank - a.rank);
    if (trumps.length >= 3 && trumps[0].rank === 14) {
      return trumps[0];
    }
    const bySuit = /* @__PURE__ */ new Map();
    for (const c of hand) {
      if (c.suit === hukumSuit) continue;
      const list = bySuit.get(c.suit) ?? [];
      list.push(c);
      bySuit.set(c.suit, list);
    }
    let bestSuitCards = null;
    for (const list of bySuit.values()) {
      if (!bestSuitCards || list.length > bestSuitCards.length) {
        bestSuitCards = list;
      }
    }
    if (bestSuitCards && bestSuitCards.length > 0) {
      const sorted = [...bestSuitCards].sort((a, b) => a.rank - b.rank);
      return sorted[0];
    }
    return trumps[0].rank >= 13 ? trumps[0] : trumps[trumps.length - 1];
  }
  function chooseSloughCard(nonTrumps) {
    const sorted = [...nonTrumps].sort((a, b) => a.rank - b.rank);
    return sorted[0];
  }

  // src/game.ts
  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }
  function easeOutQuart(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 4);
  }
  function easeInOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  function easeInOutQuad(t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  }
  var HukumGame = class {
    canvas;
    ctx;
    audio;
    feltImg;
    cardBackImg;
    feltCacheCanvas = null;
    layout;
    dpr = 1;
    rafId = 0;
    lastTimestamp = 0;
    paused = false;
    animTime = 0;
    // Game State (hands won only — no points)
    screen = "title";
    phase = "idle";
    roundNumber = 1;
    handNumber = 1;
    hands = [[], [], [], []];
    dealtCounts = [0, 0, 0, 0];
    hukumSuit = null;
    trumpIndicatorCard = null;
    currentTurn = 0;
    roundStarter = 0;
    trick = [];
    trickWinnerSeat = null;
    teamAHands = 0;
    teamBHands = 0;
    seatWonHands = [0, 0, 0, 0];
    displayedSeatWonHands = [0, 0, 0, 0];
    roundWinner = null;
    playedCardIds = /* @__PURE__ */ new Set();
    // Timers & Smooth Animations
    phaseTimer = 0;
    trickResolveElapsed = 0;
    aiThinkTimer = 0;
    flyingCards = [];
    handCardVisuals = /* @__PURE__ */ new Map();
    playerHitRects = [];
    hoveredCardId = null;
    selectedCardIndex = -1;
    shakeCardId = null;
    shakeTimer = 0;
    // Persistence
    saveData = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = () => {
    };
    // Hardware gamepad edge detection
    prevGamepadButtons = [];
    // DOM overlay elements
    dom = {
      titleOverlay: document.getElementById("title-overlay"),
      startBtn: document.getElementById("btn-start"),
      titleRecord: document.getElementById("title-record"),
      roundOverlay: document.getElementById("round-overlay"),
      roundTitle: document.getElementById("round-title"),
      roundSubtitle: document.getElementById("round-subtitle"),
      roundHandsA: document.getElementById("round-hands-a"),
      roundHandsB: document.getElementById("round-hands-b"),
      roundRecord: document.getElementById("round-record"),
      nextRoundBtn: document.getElementById("btn-next-round"),
      leaveOverlay: document.getElementById("leave-overlay"),
      keepBtn: document.getElementById("btn-keep-playing"),
      quitBtn: document.getElementById("btn-quit-title")
    };
    resizeHandler;
    constructor(canvas, feltImg, cardBackImg) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.feltImg = feltImg;
      this.cardBackImg = cardBackImg;
      this.audio = new AudioManager(false);
      this.audio.init();
      this.layout = this.computeLayout(window.innerWidth, window.innerHeight);
      this.resizeHandler = () => this.handleResize();
      this.bindEvents();
      this.handleResize();
      void loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateRecordDisplays();
        this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      });
    }
    startLoop() {
      this.lastTimestamp = performance.now();
      const step = (now) => {
        this.rafId = requestAnimationFrame(step);
        const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        if (!this.paused) {
          this.pollGamepad();
          this.update(rawDt);
        }
        this.render();
      };
      this.rafId = requestAnimationFrame(step);
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.resizeHandler);
      this.unsubscribeAutoSave();
    }
    showTitle() {
      this.screen = "title";
      this.phase = "idle";
      this.paused = false;
      this.lastTimestamp = performance.now();
      this.dom.leaveOverlay.classList.add("hidden");
      this.dom.roundOverlay.classList.add("hidden");
      this.dom.titleOverlay.classList.remove("hidden");
      this.updateRecordDisplays();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
      this.lastTimestamp = performance.now();
    }
    sim(seconds) {
      const dt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < steps; i++) {
        this.update(dt);
      }
      this.render();
    }
    getState() {
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      return {
        screen: this.screen,
        score: this.teamAHands,
        lives: Math.max(0, 13 - this.teamBHands),
        player: {
          seat: 0,
          cardsRemaining: this.hands[0].length,
          isTurn: this.phase === "awaiting_play" && this.currentTurn === 0,
          selectedCardId: this.selectedCardIndex >= 0 ? this.hands[0][this.selectedCardIndex]?.id ?? null : null
        },
        round: this.roundNumber,
        handNumber: this.handNumber,
        phase: this.phase,
        hukumSuit: this.hukumSuit,
        leadSuit,
        currentTurn: this.currentTurn,
        teamAHands: this.teamAHands,
        teamBHands: this.teamBHands,
        seatWonHands: [
          this.seatWonHands[0],
          this.seatWonHands[1],
          this.seatWonHands[2],
          this.seatWonHands[3]
        ],
        remainingCards: [
          this.hands[0].length,
          this.hands[1].length,
          this.hands[2].length,
          this.hands[3].length
        ],
        trickCardsPlayed: this.trick.length,
        roundWinner: this.roundWinner
      };
    }
    playFirstLegalCard() {
      if (this.screen !== "playing" || this.phase !== "awaiting_play" || this.currentTurn !== 0) {
        return false;
      }
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      const legal = getLegalCards(this.hands[0], leadSuit);
      if (legal.length === 0) return false;
      this.playCard(0, legal[0]);
      return true;
    }
    bindEvents() {
      window.addEventListener("resize", this.resizeHandler);
      const unlockOnce = () => {
        this.audio.unlock();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      this.dom.startBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click");
        this.startNewRound(true);
      });
      history.replaceState({ root: true }, "");
      window.addEventListener("popstate", () => {
        if (this.screen === "title") return;
        if (this.screen === "playing") {
          if (this.dom.leaveOverlay.classList.contains("hidden")) {
            this.dom.leaveOverlay.classList.remove("hidden");
            this.pause();
          } else {
            this.dom.leaveOverlay.classList.add("hidden");
            this.resume();
          }
          history.pushState({ app: true }, "");
          return;
        }
        this.showTitle();
      });
      this.dom.keepBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click");
        this.dom.leaveOverlay.classList.add("hidden");
        this.resume();
      });
      this.dom.quitBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click");
        this.showTitle();
      });
      this.dom.nextRoundBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click");
        this.roundNumber += 1;
        this.roundStarter = nextSeat(this.roundStarter);
        this.startNewRound(false);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const pt = this.getCanvasPoint(e);
        const hit = this.hitTestPlayerCard(pt.x, pt.y);
        this.hoveredCardId = hit ? hit.card.id : null;
        this.canvas.style.cursor = hit && this.phase === "awaiting_play" && this.currentTurn === 0 ? hit.legal ? "pointer" : "not-allowed" : "default";
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoveredCardId = null;
        this.canvas.style.cursor = "default";
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlock();
        if (this.screen !== "playing" || this.phase !== "awaiting_play" || this.currentTurn !== 0) {
          return;
        }
        const pt = this.getCanvasPoint(e);
        const hit = this.hitTestPlayerCard(pt.x, pt.y);
        if (!hit) {
          return;
        }
        this.handleHumanCardClick(hit.card);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          void persistSaveData(this.saveData);
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlock();
          this.audio.playSfx("ui_click");
          this.startNewRound(true);
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.playSfx("ui_click");
          this.roundNumber += 1;
          this.roundStarter = nextSeat(this.roundStarter);
          this.startNewRound(false);
          return;
        }
        if (this.screen === "playing" && this.phase === "awaiting_play" && this.currentTurn === 0) {
          const hand = this.hands[0];
          if (hand.length === 0) return;
          if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            e.preventDefault();
            this.selectedCardIndex = this.selectedCardIndex < 0 ? 0 : (this.selectedCardIndex + 1) % hand.length;
            this.hoveredCardId = hand[this.selectedCardIndex].id;
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            e.preventDefault();
            this.selectedCardIndex = this.selectedCardIndex <= 0 ? hand.length - 1 : this.selectedCardIndex - 1;
            this.hoveredCardId = hand[this.selectedCardIndex].id;
          } else if (e.key === "Escape") {
            this.hoveredCardId = null;
            this.selectedCardIndex = -1;
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (this.selectedCardIndex >= 0 && this.selectedCardIndex < hand.length) {
              this.handleHumanCardClick(hand[this.selectedCardIndex]);
            } else {
              this.playFirstLegalCard();
            }
          }
        }
      });
    }
    pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (this.screen === "title" && justPressed(0)) {
        this.audio.unlock();
        this.startNewRound(true);
      } else if (this.screen === "gameover" && justPressed(0)) {
        this.roundNumber += 1;
        this.roundStarter = nextSeat(this.roundStarter);
        this.startNewRound(false);
      } else if (this.screen === "playing" && this.phase === "awaiting_play" && this.currentTurn === 0) {
        const hand = this.hands[0];
        if (hand.length > 0) {
          if (justPressed(15)) {
            this.selectedCardIndex = this.selectedCardIndex < 0 ? 0 : (this.selectedCardIndex + 1) % hand.length;
            this.hoveredCardId = hand[this.selectedCardIndex].id;
          } else if (justPressed(14)) {
            this.selectedCardIndex = this.selectedCardIndex <= 0 ? hand.length - 1 : this.selectedCardIndex - 1;
            this.hoveredCardId = hand[this.selectedCardIndex].id;
          } else if (justPressed(0)) {
            const card = this.selectedCardIndex >= 0 && this.selectedCardIndex < hand.length ? hand[this.selectedCardIndex] : getLegalCards(hand, this.trick[0]?.card.suit ?? null)[0];
            if (card) this.handleHumanCardClick(card);
          }
        }
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    hitTestPlayerCard(x, y) {
      for (let i = this.playerHitRects.length - 1; i >= 0; i--) {
        const r = this.playerHitRects[i];
        const dx = x - r.cx;
        const dy = y - r.cy;
        const cos = Math.cos(-r.rot);
        const sin = Math.sin(-r.rot);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        if (Math.abs(lx) <= r.w * 0.52 && Math.abs(ly) <= r.h * 0.52) {
          return r;
        }
      }
      return null;
    }
    rebuildFeltCache(w, h) {
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.floor(w * this.dpr));
      off.height = Math.max(1, Math.floor(h * this.dpr));
      const fctx = off.getContext("2d");
      fctx.scale(this.dpr, this.dpr);
      if (this.feltImg.complete && this.feltImg.naturalWidth > 0) {
        const imgRatio = this.feltImg.naturalWidth / this.feltImg.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        fctx.drawImage(this.feltImg, ox, oy, drawW, drawH);
      } else {
        const grad = fctx.createRadialGradient(
          w * 0.5,
          h * 0.48,
          40,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        grad.addColorStop(0, "#176646");
        grad.addColorStop(0.6, "#0d432e");
        grad.addColorStop(1, "#061f16");
        fctx.fillStyle = grad;
        fctx.fillRect(0, 0, w, h);
      }
      this.feltCacheCanvas = off;
    }
    handleResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(w * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(h * this.dpr));
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      clearCardSpriteCache();
      this.layout = this.computeLayout(w, h);
      this.rebuildFeltCache(w, h);
      this.snapHandCardVisuals();
      this.render();
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 640;
      const isPortrait = h > w * 1.1;
      const topSafe = isPortrait ? 48 : compact ? 12 : 22;
      const hukumH = isPortrait ? 42 : compact ? 32 : 44;
      const hukumW = isPortrait ? Math.min(220, w - 32) : compact ? 190 : 228;
      const hukumBottomMargin = isPortrait ? 16 : compact ? 5 : 10;
      const hukumHandGap = isPortrait ? 14 : compact ? 7 : 12;
      const bottomHukumReserve = hukumBottomMargin + hukumH + hukumHandGap;
      const usableH = Math.max(220, h - topSafe - bottomHukumReserve);
      const playerCardW = Math.max(
        54,
        Math.min(
          100,
          Math.min(
            w * (isPortrait ? 0.195 : 0.1),
            usableH * (isPortrait ? 0.19 : compact ? 0.175 : 0.165)
          )
        )
      );
      const playerCardH = Math.round(playerCardW * 1.4);
      const trickCardW = Math.max(
        52,
        Math.min(
          98,
          Math.min(
            w * (isPortrait ? 0.165 : 0.095),
            usableH * (isPortrait ? 0.17 : 0.16)
          )
        )
      );
      const trickCardH = Math.round(trickCardW * 1.4);
      const smallCardW = Math.round(playerCardW * (isPortrait ? 0.5 : 0.54));
      const smallCardH = Math.round(playerCardH * (isPortrait ? 0.5 : 0.54));
      const pileCardW = Math.round(smallCardW * 0.86);
      const pileCardH = Math.round(smallCardH * 0.86);
      const centerX = w * 0.5;
      const centerY = topSafe + usableH * (isPortrait ? 0.39 : 0.36);
      const trickOffsetX = Math.min(w * 0.15, trickCardW * 0.9);
      const trickOffsetY = Math.min(usableH * 0.095, trickCardH * 0.38);
      const sideMargin = Math.max(smallCardH * 0.5 + 8, w * (isPortrait ? 0.08 : 0.055));
      const seatAnchor = {
        0: { x: centerX, y: h - bottomHukumReserve - playerCardH * 0.5 },
        1: { x: sideMargin, y: centerY },
        2: { x: centerX, y: topSafe + smallCardH * 0.44 + (compact ? 4 : 8) },
        3: { x: w - sideMargin, y: centerY }
      };
      const oppStep = compact ? 9 : 13;
      const partnerHalfW = 6 * oppStep + smallCardW * 0.5;
      const sideStep = oppStep * 0.85;
      const sideFanHalfH = Math.min(6 * sideStep, usableH * 0.18) + smallCardW * 0.5;
      const playerRowStepY = Math.round(
        playerCardH * (isPortrait ? 0.58 : compact ? 0.48 : 0.52)
      );
      const hukumPos = {
        x: centerX,
        y: h - hukumBottomMargin - hukumH * 0.5,
        w: hukumW,
        h: hukumH
      };
      const wonPilePos = {
        // Seat 0 (You, Bottom): cleanly clear of the 2-row hand
        0: isPortrait ? {
          x: w - pileCardW * 0.5 - 18,
          y: seatAnchor[0].y - playerRowStepY - playerCardH * 0.5 - pileCardH * 0.5 - 12,
          rot: 0
        } : {
          x: Math.min(w - pileCardW * 0.5 - 22, centerX + Math.min(w * 0.36, playerCardW * 4)),
          y: seatAnchor[0].y - playerRowStepY * 0.5,
          rot: 0
        },
        // Seat 1 (P2, Left): directly in front of P2's hand (inward in landscape, above fan in narrow portrait)
        1: isPortrait ? {
          x: Math.max(pileCardW * 0.5 + 16, sideMargin + 10),
          y: Math.max(
            topSafe + smallCardH + pileCardH * 0.5 + 14,
            seatAnchor[1].y - sideFanHalfH - pileCardH * 0.5 - 12
          ),
          rot: 0
        } : {
          x: sideMargin + smallCardH * 0.5 + pileCardH * 0.5 + (compact ? 16 : 26),
          y: centerY,
          rot: Math.PI * 0.5
        },
        // Seat 2 (P3, Top): directly beside P3's hand on the right (symmetric with Hukum plaque on left)
        2: {
          x: Math.min(
            w - pileCardW * 0.5 - 16,
            centerX + partnerHalfW + pileCardW * 0.5 + (isPortrait ? 14 : compact ? 18 : 24)
          ),
          y: seatAnchor[2].y + smallCardH * 0.16,
          rot: 0
        },
        // Seat 3 (P4, Right): directly in front of P4's hand (mirror of P2)
        3: isPortrait ? {
          x: Math.min(w - pileCardW * 0.5 - 16, w - sideMargin - 10),
          y: Math.max(
            topSafe + smallCardH + pileCardH * 0.5 + 14,
            seatAnchor[3].y - sideFanHalfH - pileCardH * 0.5 - 12
          ),
          rot: 0
        } : {
          x: w - (sideMargin + smallCardH * 0.5 + pileCardH * 0.5 + (compact ? 16 : 26)),
          y: centerY,
          rot: -Math.PI * 0.5
        }
      };
      return {
        w,
        h,
        topSafe,
        playerCardW,
        playerCardH,
        trickCardW,
        trickCardH,
        smallCardW,
        smallCardH,
        pileCardW,
        pileCardH,
        centerX,
        centerY,
        compact,
        isPortrait,
        seatAnchor,
        hukumPos,
        trickSlot: {
          0: { x: centerX, y: centerY + trickOffsetY, rot: -0.02 },
          1: { x: centerX - trickOffsetX, y: centerY, rot: 0.05 },
          2: { x: centerX, y: centerY - trickOffsetY, rot: 0.02 },
          3: { x: centerX + trickOffsetX, y: centerY, rot: -0.05 }
        },
        wonPilePos
      };
    }
    getPlayerRowStepY() {
      const { playerCardH, isPortrait, compact } = this.layout;
      return Math.round(playerCardH * (isPortrait ? 0.58 : compact ? 0.48 : 0.52));
    }
    getPlayerCardTarget(index, total, card, isMyTurn, legal) {
      const { w, playerCardW, playerCardH, seatAnchor, compact, isPortrait } = this.layout;
      const useTwoRows = total > 7;
      const topCount = useTwoRows ? Math.ceil(total / 2) : 0;
      const isTopRow = useTwoRows && index < topCount;
      const rowIndex = isTopRow ? index : index - topCount;
      const rowCount = useTwoRows ? isTopRow ? topCount : total - topCount : total;
      const horizontalPad = isPortrait ? 18 : compact ? 28 : 110;
      const maxFanWidth = Math.min(w - horizontalPad, playerCardW * 6.8);
      const idealStep = playerCardW * (isPortrait ? 0.72 : 0.82);
      const step = rowCount > 1 ? Math.min(idealStep, (maxFanWidth - playerCardW) / (rowCount - 1)) : 0;
      const totalW = step * (rowCount - 1);
      const startX = seatAnchor[0].x - totalW * 0.5;
      const rowStepY = this.getPlayerRowStepY();
      const baseY = isTopRow ? seatAnchor[0].y - rowStepY : seatAnchor[0].y;
      const norm = rowCount > 1 ? rowIndex / (rowCount - 1) * 2 - 1 : 0;
      const isHovered = this.hoveredCardId === card.id;
      const x = startX + rowIndex * step;
      const archY = norm * norm * (compact ? 4 : 7);
      let y = baseY + archY;
      const rot = norm * (compact ? 0.035 : 0.05);
      let scale = 1;
      if (isMyTurn && legal) {
        y -= isHovered ? 14 : 6;
        if (isHovered) scale = 1.03;
      } else if (isHovered && !isMyTurn) {
        y -= 6;
      }
      return { x, y, rot, scale };
    }
    snapHandCardVisuals() {
      const hand = this.phase === "dealing" ? this.hands[0].slice(0, this.dealtCounts[0]) : this.hands[0];
      const isMyTurn = this.phase === "awaiting_play" && this.currentTurn === 0;
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      this.handCardVisuals.clear();
      for (let i = 0; i < hand.length; i++) {
        const card = hand[i];
        const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
        this.handCardVisuals.set(
          card.id,
          this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal)
        );
      }
    }
    updatePlayerHandVisuals(dt) {
      const hand = this.phase === "dealing" ? this.hands[0].slice(0, this.dealtCounts[0]) : this.hands[0];
      const isMyTurn = this.phase === "awaiting_play" && this.currentTurn === 0;
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      const smooth = 1 - Math.exp(-16 * dt);
      const activeIds = /* @__PURE__ */ new Set();
      for (let i = 0; i < hand.length; i++) {
        const card = hand[i];
        activeIds.add(card.id);
        const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
        const target = this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal);
        const cur = this.handCardVisuals.get(card.id);
        if (!cur) {
          this.handCardVisuals.set(card.id, { ...target });
        } else {
          cur.x += (target.x - cur.x) * smooth;
          cur.y += (target.y - cur.y) * smooth;
          cur.rot += (target.rot - cur.rot) * smooth;
          cur.scale += (target.scale - cur.scale) * smooth;
        }
      }
      for (const id of this.handCardVisuals.keys()) {
        if (!activeIds.has(id)) {
          this.handCardVisuals.delete(id);
        }
      }
    }
    startNewRound(resetRoundCounter = false) {
      if (resetRoundCounter) {
        this.roundNumber = 1;
        this.roundStarter = 0;
      }
      this.screen = "playing";
      if (history.state && history.state.root) history.pushState({ app: true }, "");
      this.dom.titleOverlay.classList.add("hidden");
      this.dom.roundOverlay.classList.add("hidden");
      this.layout = this.computeLayout(window.innerWidth, window.innerHeight);
      this.teamAHands = 0;
      this.teamBHands = 0;
      this.seatWonHands = [0, 0, 0, 0];
      this.displayedSeatWonHands = [0, 0, 0, 0];
      this.handNumber = 1;
      this.trick = [];
      this.trickWinnerSeat = null;
      this.roundWinner = null;
      this.playedCardIds.clear();
      this.flyingCards = [];
      this.handCardVisuals.clear();
      this.hoveredCardId = null;
      this.selectedCardIndex = -1;
      this.trickResolveElapsed = 0;
      const deck = shuffleDeck(createDeck());
      this.trumpIndicatorCard = deck[51];
      this.hukumSuit = this.trumpIndicatorCard.suit;
      const rawHands = [[], [], [], []];
      for (let i = 0; i < 52; i++) {
        rawHands[i % 4].push(deck[i]);
      }
      this.hands = [
        sortHand(rawHands[0], this.hukumSuit),
        sortHand(rawHands[1], this.hukumSuit),
        sortHand(rawHands[2], this.hukumSuit),
        sortHand(rawHands[3], this.hukumSuit)
      ];
      this.dealtCounts = [0, 0, 0, 0];
      const { centerX, centerY, seatAnchor, smallCardW, smallCardH, playerCardW, compact } = this.layout;
      const oppStep = compact ? 9 : 13;
      for (let i = 0; i < 52; i++) {
        const seat = i % 4;
        const cardOrderInSeat = Math.floor(i / 4);
        const anchor = seatAnchor[seat];
        let endX = anchor.x;
        let endY = anchor.y;
        let endRot = 0;
        let endScale = 1;
        if (seat === 0) {
          const target = this.getPlayerCardTarget(
            cardOrderInSeat,
            13,
            this.hands[0][cardOrderInSeat],
            false,
            true
          );
          endX = target.x;
          endY = target.y;
          endRot = target.rot;
          endScale = playerCardW / smallCardW;
        } else if (seat === 2) {
          const offset = cardOrderInSeat - 6;
          endX = anchor.x + offset * oppStep;
          endY = anchor.y;
          endRot = offset * 0.025;
        } else if (seat === 1) {
          const offset = cardOrderInSeat - 6;
          endX = anchor.x;
          endY = anchor.y + offset * (oppStep * 0.85);
          endRot = Math.PI * 0.5 + offset * 0.02;
        } else {
          const offset = cardOrderInSeat - 6;
          endX = anchor.x;
          endY = anchor.y + offset * (oppStep * 0.85);
          endRot = -Math.PI * 0.5 - offset * 0.02;
        }
        const dealtCardForSeat0 = seat === 0 ? this.hands[0][cardOrderInSeat] : deck[i];
        this.flyingCards.push({
          card: dealtCardForSeat0,
          faceUp: false,
          baseW: smallCardW,
          baseH: smallCardH,
          startX: centerX,
          startY: centerY,
          startRot: 0,
          startScale: 1,
          endX,
          endY,
          endRot,
          endScale,
          arcHeight: compact ? 14 : 22,
          easing: "outQuart",
          elapsed: 0,
          duration: 0.24,
          delay: i * 0.017,
          arrived: false,
          onArrive: () => {
            this.dealtCounts[seat] = Math.min(13, this.dealtCounts[seat] + 1);
            if (seat === 0) {
              this.handCardVisuals.set(dealtCardForSeat0.id, {
                x: endX,
                y: endY,
                rot: endRot,
                scale: 1
              });
            }
            if (i % 4 === 0) {
              this.audio.playSfx("card_deal", 0.08);
            }
          }
        });
      }
      this.phase = "dealing";
      this.phaseTimer = 1.2;
      this.currentTurn = this.roundStarter;
    }
    handleHumanCardClick(card) {
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      if (!isLegalPlay(card, this.hands[0], leadSuit)) {
        this.shakeCardId = card.id;
        this.shakeTimer = 0.32;
        this.audio.playSfx("invalid");
        if (navigator.vibrate) {
          try {
            navigator.vibrate(18);
          } catch {
          }
        }
        return;
      }
      this.playCard(0, card);
    }
    playCard(seat, card) {
      const hand = this.hands[seat];
      const idx = hand.findIndex((c) => c.id === card.id);
      if (idx === -1) return;
      const { trickCardW, trickCardH, playerCardW, smallCardW, compact } = this.layout;
      let startX = this.layout.seatAnchor[seat].x;
      let startY = this.layout.seatAnchor[seat].y;
      let startRot = seat === 1 ? Math.PI * 0.5 : seat === 3 ? -Math.PI * 0.5 : 0;
      let startScale = smallCardW / trickCardW;
      if (seat === 0) {
        const vis = this.handCardVisuals.get(card.id);
        if (vis) {
          startX = vis.x;
          startY = vis.y;
          startRot = vis.rot;
          startScale = playerCardW / trickCardW * vis.scale;
        } else {
          const hit = this.playerHitRects.find((r) => r.card.id === card.id);
          if (hit) {
            startX = hit.cx;
            startY = hit.cy;
            startRot = hit.rot;
            startScale = playerCardW / trickCardW;
          }
        }
      }
      hand.splice(idx, 1);
      this.playedCardIds.add(card.id);
      this.hoveredCardId = null;
      this.selectedCardIndex = -1;
      const slot = this.layout.trickSlot[seat];
      const isTrumpPlay = this.hukumSuit !== null && card.suit === this.hukumSuit && this.trick.length > 0 && this.trick[0].card.suit !== this.hukumSuit;
      this.audio.playSfx(isTrumpPlay ? "trump_play" : "card_play", 0.05);
      if (seat === 0 && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
        }
      }
      const playEntry = { seat, card };
      this.flyingCards.push({
        card,
        faceUp: true,
        baseW: trickCardW,
        baseH: trickCardH,
        startX,
        startY,
        startRot,
        startScale,
        endX: slot.x,
        endY: slot.y,
        endRot: slot.rot,
        endScale: 1,
        arcHeight: compact ? 18 : 28,
        easing: "outQuart",
        elapsed: 0,
        duration: 0.28,
        delay: 0,
        arrived: false,
        onArrive: () => {
          this.trick.push(playEntry);
          this.onCardArrivedInTrick();
        }
      });
      if (this.trick.length + 1 < 4) {
        this.currentTurn = nextSeat(seat);
        if (this.currentTurn !== 0) {
          this.aiThinkTimer = 0.44;
        }
      } else {
        this.phase = "trick_resolve";
        this.phaseTimer = 99;
        this.trickResolveElapsed = 0;
      }
    }
    onCardArrivedInTrick() {
      if (this.trick.length < 4) {
        return;
      }
      const winner = evaluateTrickWinner(this.trick, this.hukumSuit);
      if (!winner) return;
      this.trickWinnerSeat = winner.seat;
      this.seatWonHands[winner.seat] += 1;
      const winningTeam = seatToTeam(winner.seat);
      if (winningTeam === "A") {
        this.teamAHands += 1;
        this.audio.playSfx("trick_win");
      } else {
        this.teamBHands += 1;
        this.audio.playSfx("trick_lose");
      }
      this.phase = "trick_resolve";
      this.phaseTimer = 0.78;
      this.trickResolveElapsed = 0;
    }
    startTrickCollection() {
      const winnerSeat = this.trickWinnerSeat ?? 0;
      const target = this.layout.wonPilePos[winnerSeat];
      const { trickCardW, trickCardH, pileCardW, compact } = this.layout;
      const endScale = pileCardW / trickCardW;
      const collected = [...this.trick];
      this.trick = [];
      const lastIdx = collected.length - 1;
      collected.forEach((play, i) => {
        const slot = this.layout.trickSlot[play.seat];
        this.flyingCards.push({
          card: play.card,
          faceUp: true,
          flipToBack: true,
          baseW: trickCardW,
          baseH: trickCardH,
          startX: slot.x,
          startY: slot.y,
          startRot: slot.rot,
          startScale: 1,
          endX: target.x,
          endY: target.y,
          endRot: target.rot + (i - 1.5) * 0.05,
          endScale,
          arcHeight: compact ? 16 : 24,
          easing: "inOutCubic",
          elapsed: 0,
          duration: 0.42,
          delay: i * 0.032,
          arrived: false,
          onArrive: i === lastIdx ? () => {
            this.displayedSeatWonHands[winnerSeat] = this.seatWonHands[winnerSeat];
          } : void 0
        });
      });
      this.phase = "trick_collect";
      this.phaseTimer = 0.56;
    }
    finishHandAndContinue() {
      if (this.handNumber >= 13) {
        this.completeRound();
        return;
      }
      this.handNumber += 1;
      this.currentTurn = this.trickWinnerSeat ?? 0;
      this.trickWinnerSeat = null;
      this.phase = "awaiting_play";
      if (this.currentTurn !== 0) {
        this.aiThinkTimer = 0.48;
      }
    }
    completeRound() {
      this.phase = "round_over";
      this.screen = "gameover";
      this.roundWinner = this.teamAHands >= 7 ? "A" : "B";
      this.saveData.roundsPlayed += 1;
      if (this.roundWinner === "A") {
        this.saveData.teamAWins += 1;
        this.audio.playSfx("round_win");
      } else {
        this.saveData.teamBWins += 1;
        this.audio.playSfx("round_lose");
      }
      void persistSaveData(this.saveData);
      const isTeamAWin = this.roundWinner === "A";
      this.dom.roundTitle.textContent = isTeamAWin ? "You won" : "Opponent won";
      this.dom.roundTitle.className = isTeamAWin ? "modal-title win" : "modal-title lose";
      this.dom.roundSubtitle.textContent = isTeamAWin ? `You & Player 3 won ${this.teamAHands} of 13 hands.` : `Opponents won ${this.teamBHands} of 13 hands.`;
      this.dom.roundHandsA.textContent = `${this.teamAHands} Hands`;
      this.dom.roundHandsB.textContent = `${this.teamBHands} Hands`;
      this.updateRecordDisplays();
      this.dom.roundOverlay.classList.remove("hidden");
    }
    update(dt) {
      this.animTime += dt;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) this.shakeCardId = null;
      }
      for (let i = this.flyingCards.length - 1; i >= 0; i--) {
        const fc = this.flyingCards[i];
        if (fc.delay > 0) {
          fc.delay -= dt;
          continue;
        }
        fc.elapsed += dt;
        if (fc.elapsed >= fc.duration) {
          if (!fc.arrived) {
            fc.arrived = true;
            fc.onArrive?.();
          }
          this.flyingCards.splice(i, 1);
        }
      }
      if (this.screen !== "playing") return;
      this.updatePlayerHandVisuals(dt);
      if (this.phase === "dealing") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0 && this.flyingCards.length === 0) {
          this.dealtCounts = [13, 13, 13, 13];
          this.phase = "trump_reveal";
          this.phaseTimer = 1.15;
          this.audio.playSfx("trump_play");
        }
      } else if (this.phase === "trump_reveal") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.phase = "awaiting_play";
          if (this.currentTurn !== 0) {
            this.aiThinkTimer = 0.45;
          }
        }
      } else if (this.phase === "awaiting_play") {
        if (this.currentTurn !== 0 && this.flyingCards.length === 0) {
          this.aiThinkTimer -= dt;
          if (this.aiThinkTimer <= 0) {
            const seat = this.currentTurn;
            const hand = this.hands[seat];
            if (hand.length > 0 && this.hukumSuit) {
              const chosen = chooseAiCard(
                seat,
                hand,
                this.trick,
                this.hukumSuit,
                this.playedCardIds
              );
              this.playCard(seat, chosen);
            }
          }
        }
      } else if (this.phase === "trick_resolve") {
        if (this.flyingCards.length === 0 && this.trick.length === 4) {
          this.trickResolveElapsed += dt;
          this.phaseTimer -= dt;
          if (this.phaseTimer <= 0) {
            this.startTrickCollection();
          }
        }
      } else if (this.phase === "trick_collect") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0 && this.flyingCards.length === 0) {
          this.finishHandAndContinue();
        }
      }
    }
    updateRecordDisplays() {
      const rec = this.saveData.roundsPlayed > 0 ? `Rounds Won \xB7 You ${this.saveData.teamAWins} \u2013 ${this.saveData.teamBWins} Opponents` : "You & Partner vs Opponents \xB7 Win 7+ Hands";
      this.dom.titleRecord.textContent = rec;
      this.dom.roundRecord.textContent = `Rounds Won: You ${this.saveData.teamAWins} \u2013 ${this.saveData.teamBWins} Opponents`;
    }
    // ==================== RENDERING ====================
    render() {
      const ctx = this.ctx;
      const { w, h } = this.layout;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawTableBackground(ctx, w, h);
      if (this.screen === "title") {
        this.drawTitleShowcase(ctx);
        ctx.restore();
        return;
      }
      this.drawTableHukumIndicator(ctx);
      this.drawDealingDeck(ctx);
      this.drawWonHandPiles(ctx);
      this.drawTurnGlow(ctx);
      this.drawOpponentHands(ctx);
      this.drawCenterTrick(ctx);
      this.drawPlayerHand(ctx);
      this.drawFlyingCards(ctx);
      if (this.phase === "trump_reveal" && this.trumpIndicatorCard && this.hukumSuit) {
        this.drawTrumpRevealOverlay(ctx);
      }
      ctx.restore();
    }
    drawTableBackground(ctx, w, h) {
      if (this.feltCacheCanvas) {
        ctx.drawImage(this.feltCacheCanvas, 0, 0, w, h);
      } else {
        ctx.fillStyle = "#0d432e";
        ctx.fillRect(0, 0, w, h);
      }
    }
    drawTitleShowcase(ctx) {
      const { centerX, centerY, playerCardW, playerCardH } = this.layout;
      const showcaseCards = [
        { id: "s_a", suit: "spades", rank: 14 },
        { id: "h_k", suit: "hearts", rank: 13 },
        { id: "d_q", suit: "diamonds", rank: 12 },
        { id: "c_j", suit: "clubs", rank: 11 },
        { id: "s_10", suit: "spades", rank: 10 }
      ];
      const fanY = centerY + Math.min(165, this.layout.h * 0.28);
      showcaseCards.forEach((c, idx) => {
        const offset = idx - 2;
        const sway = Math.sin(this.animTime * 1.4 + idx * 0.6) * 4;
        drawCard(ctx, c, {
          x: centerX + offset * (playerCardW * 0.58),
          y: fanY + Math.abs(offset) * 10 + sway,
          w: playerCardW,
          h: playerCardH,
          rotation: offset * 0.12,
          scale: 0.98,
          faceUp: true,
          isHukum: idx === 0,
          alpha: 0.92,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      });
    }
    /**
     * Draws a crisp, always-visible horizontal Hukum (trump suit) plaque
     * centered cleanly below the bottom player's hand.
     */
    drawTableHukumIndicator(ctx) {
      if (!this.hukumSuit || this.phase === "dealing") return;
      const { x, y, w, h } = this.layout.hukumPos;
      const suit = this.hukumSuit;
      const isRed = suit === "hearts" || suit === "diamonds";
      const isCompactLandscape = this.layout.compact && !this.layout.isPortrait;
      ctx.save();
      ctx.translate(x, y);
      const halfW = w * 0.5;
      const halfH = h * 0.5;
      const radius = Math.min(14, h * 0.44);
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      roundRectPath(ctx, -halfW, -halfH, w, h, radius);
      const bgGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
      bgGrad.addColorStop(0, "rgba(18, 48, 35, 0.96)");
      bgGrad.addColorStop(1, "rgba(9, 24, 18, 0.98)");
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.restore();
      roundRectPath(ctx, -halfW, -halfH, w, h, radius);
      ctx.strokeStyle = "#e8bf5a";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      roundRectPath(ctx, -halfW + 3, -halfH + 3, w - 6, h - 6, Math.max(4, radius - 2.5));
      ctx.strokeStyle = "rgba(232, 191, 90, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const labelFont = `700 ${isCompactLandscape ? 10 : 12}px "Poppins", sans-serif`;
      const suitFont = `700 ${isCompactLandscape ? 12 : 14}px "Poppins", sans-serif`;
      const tileSize = Math.round(h - (isCompactLandscape ? 10 : 12));
      const gap = isCompactLandscape ? 8 : 10;
      ctx.font = labelFont;
      const labelW = ctx.measureText("HUKUM").width;
      ctx.font = suitFont;
      const suitName = SUIT_LABEL[suit];
      const suitW = ctx.measureText(suitName).width;
      const totalContentW = labelW + gap + tileSize + gap + suitW;
      let cursorX = -totalContentW * 0.5;
      ctx.fillStyle = "#f5d680";
      ctx.font = labelFont;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("HUKUM", cursorX, 0.5);
      cursorX += labelW + gap;
      const tileCenterX = cursorX + tileSize * 0.5;
      roundRectPath(
        ctx,
        cursorX,
        -tileSize * 0.5,
        tileSize,
        tileSize,
        isCompactLandscape ? 5 : 7
      );
      const tileGrad = ctx.createLinearGradient(0, -tileSize * 0.5, 0, tileSize * 0.5);
      tileGrad.addColorStop(0, "#fffdf7");
      tileGrad.addColorStop(1, "#efe4cc");
      ctx.fillStyle = tileGrad;
      ctx.fill();
      ctx.strokeStyle = "#d6a53a";
      ctx.lineWidth = 1.3;
      ctx.stroke();
      drawSuitIcon(
        ctx,
        suit,
        tileCenterX,
        0,
        tileSize * 0.68,
        isRed ? "#c42432" : "#18212b"
      );
      cursorX += tileSize + gap;
      ctx.fillStyle = "#fff5dc";
      ctx.font = suitFont;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(suitName, cursorX, 0.5);
      ctx.restore();
    }
    /**
     * Subtle diegetic felt glow behind the active player's hand (or trick winner's seat)
     * so turn order is clear without any text stat pills.
     */
    drawTurnGlow(ctx) {
      let highlightSeat = null;
      let isWinnerGlow = false;
      if (this.phase === "awaiting_play") {
        highlightSeat = this.currentTurn;
      } else if ((this.phase === "trick_resolve" || this.phase === "trick_collect") && this.trickWinnerSeat !== null) {
        highlightSeat = this.trickWinnerSeat;
        isWinnerGlow = true;
      }
      if (highlightSeat === null) return;
      const { w, seatAnchor, playerCardW, playerCardH, smallCardW, smallCardH, compact } = this.layout;
      const anchor = seatAnchor[highlightSeat];
      const oppStep = compact ? 9 : 13;
      const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 4.4);
      let gx = anchor.x;
      let gy = anchor.y;
      let rx = 100;
      let ry = 60;
      if (highlightSeat === 0) {
        gx = anchor.x;
        gy = anchor.y - playerCardH * 0.08;
        rx = Math.min(w * 0.42, playerCardW * 4.2);
        ry = playerCardH * 0.85;
      } else if (highlightSeat === 2) {
        rx = 6 * oppStep + smallCardW * 1.15;
        ry = smallCardH * 0.9;
      } else {
        rx = smallCardH * 0.9;
        ry = 6 * (oppStep * 0.85) + smallCardW * 1.15;
      }
      const r = Math.max(rx, ry);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(rx / r, ry / r);
      const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
      if (isWinnerGlow) {
        grad.addColorStop(0, `rgba(104, 232, 160, ${0.34 * pulse})`);
        grad.addColorStop(0.55, `rgba(104, 232, 160, ${0.14 * pulse})`);
        grad.addColorStop(1, "rgba(104, 232, 160, 0)");
      } else {
        grad.addColorStop(0, `rgba(246, 206, 92, ${0.36 * pulse})`);
        grad.addColorStop(0.55, `rgba(246, 206, 92, ${0.14 * pulse})`);
        grad.addColorStop(1, "rgba(246, 206, 92, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawDealingDeck(ctx) {
      if (this.phase !== "dealing") return;
      const pendingInDeck = this.flyingCards.filter((fc) => fc.delay > 0).length;
      if (pendingInDeck <= 0) return;
      const { centerX, centerY, smallCardW, smallCardH } = this.layout;
      const layers = Math.min(5, Math.ceil(pendingInDeck / 10));
      for (let i = 0; i < layers; i++) {
        drawCard(ctx, null, {
          x: centerX - i * 0.8,
          y: centerY - i * 1.4,
          w: smallCardW,
          h: smallCardH,
          faceUp: false,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
    }
    /**
     * Draws each player's won-hand stack directly in front of the player who won those hands.
     */
    drawWonHandPiles(ctx) {
      const { wonPilePos, pileCardW, pileCardH, compact } = this.layout;
      const seats = [0, 1, 2, 3];
      for (const seat of seats) {
        const count = this.displayedSeatWonHands[seat];
        if (count <= 0) continue;
        const pos = wonPilePos[seat];
        const team = seatToTeam(seat);
        const teamColor = team === "A" ? "#4bd48b" : "#e86a58";
        ctx.save();
        const visibleStacks = Math.min(count, 13);
        for (let i = 0; i < visibleStacks; i++) {
          const dx = (i - (visibleStacks - 1) * 0.5) * (compact ? 2.2 : 3);
          const dy = -i * (compact ? 1.5 : 2);
          const jitterRot = (i % 2 === 0 ? 1 : -1) * 0.05 + (i - visibleStacks * 0.5) * 0.012;
          drawCard(ctx, null, {
            x: pos.x + dx,
            y: pos.y + dy,
            w: pileCardW,
            h: pileCardH,
            rotation: pos.rot + jitterRot,
            faceUp: false,
            cardBackImg: this.cardBackImg,
            dpr: this.dpr
          });
        }
        const badgeLabel = `${count}`;
        const r = compact ? 11 : 13;
        const bx = pos.x;
        const by = pos.y - Math.min(visibleStacks, 6) * (compact ? 1.2 : 1.5);
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(8, 24, 18, 0.92)";
        ctx.fill();
        ctx.strokeStyle = teamColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fff5d8";
        ctx.font = `700 ${compact ? 11 : 13}px "Poppins", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeLabel, bx, by + 0.5);
        ctx.restore();
      }
    }
    drawOpponentHands(ctx) {
      const { smallCardW, smallCardH, seatAnchor, compact } = this.layout;
      const step = compact ? 9 : 13;
      const count2 = this.phase === "dealing" ? this.dealtCounts[2] : this.hands[2].length;
      for (let i = 0; i < count2; i++) {
        const offset = i - (count2 - 1) * 0.5;
        drawCard(ctx, null, {
          x: seatAnchor[2].x + offset * step,
          y: seatAnchor[2].y,
          w: smallCardW,
          h: smallCardH,
          rotation: offset * 0.025,
          faceUp: false,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
      const count1 = this.phase === "dealing" ? this.dealtCounts[1] : this.hands[1].length;
      for (let i = 0; i < count1; i++) {
        const offset = i - (count1 - 1) * 0.5;
        drawCard(ctx, null, {
          x: seatAnchor[1].x,
          y: seatAnchor[1].y + offset * (step * 0.85),
          w: smallCardW,
          h: smallCardH,
          rotation: Math.PI * 0.5 + offset * 0.02,
          faceUp: false,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
      const count3 = this.phase === "dealing" ? this.dealtCounts[3] : this.hands[3].length;
      for (let i = 0; i < count3; i++) {
        const offset = i - (count3 - 1) * 0.5;
        drawCard(ctx, null, {
          x: seatAnchor[3].x,
          y: seatAnchor[3].y + offset * (step * 0.85),
          w: smallCardW,
          h: smallCardH,
          rotation: -Math.PI * 0.5 - offset * 0.02,
          faceUp: false,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
    }
    drawCenterTrick(ctx) {
      const { trickCardW, trickCardH, trickSlot } = this.layout;
      const currentWinner = this.trick.length > 0 && this.hukumSuit ? evaluateTrickWinner(this.trick, this.hukumSuit) : null;
      const winEase = easeOutCubic(Math.min(1, this.trickResolveElapsed / 0.24));
      for (const play of this.trick) {
        const slot = trickSlot[play.seat];
        const isWinner = this.phase === "trick_resolve" && currentWinner?.seat === play.seat;
        drawCard(ctx, play.card, {
          x: slot.x,
          y: slot.y - (isWinner ? 7 * winEase : 0),
          w: trickCardW,
          h: trickCardH,
          rotation: slot.rot,
          scale: isWinner ? 1 + 0.07 * winEase : 1,
          faceUp: true,
          isHukum: play.card.suit === this.hukumSuit,
          highlight: isWinner ? "winner" : "none",
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
    }
    drawPlayerHand(ctx) {
      const hand = this.phase === "dealing" ? this.hands[0].slice(0, this.dealtCounts[0]) : this.hands[0];
      this.playerHitRects = [];
      if (hand.length === 0) return;
      const { playerCardW, playerCardH } = this.layout;
      const isMyTurn = this.phase === "awaiting_play" && this.currentTurn === 0;
      const leadSuit = this.trick.length > 0 ? this.trick[0].card.suit : null;
      for (let i = 0; i < hand.length; i++) {
        const card = hand[i];
        const legal = isMyTurn ? isLegalPlay(card, hand, leadSuit) : true;
        const isHovered = this.hoveredCardId === card.id;
        let vis = this.handCardVisuals.get(card.id);
        if (!vis) {
          vis = this.getPlayerCardTarget(i, hand.length, card, isMyTurn, legal);
          this.handCardVisuals.set(card.id, { ...vis });
        }
        let cx = vis.x;
        const cy = vis.y;
        const rot = vis.rot;
        if (this.shakeCardId === card.id && this.shakeTimer > 0) {
          cx += Math.sin(this.shakeTimer * 48) * 8;
        }
        drawCard(ctx, card, {
          x: cx,
          y: cy,
          w: playerCardW,
          h: playerCardH,
          rotation: rot,
          scale: vis.scale,
          faceUp: true,
          isHukum: card.suit === this.hukumSuit,
          highlight: isHovered && isMyTurn && legal ? "hovered" : isMyTurn && legal ? "playable" : "none",
          dimmed: isMyTurn && !legal,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
        this.playerHitRects.push({
          card,
          index: i,
          cx,
          cy,
          w: playerCardW,
          h: playerCardH,
          rot,
          legal
        });
      }
    }
    drawFlyingCards(ctx) {
      for (const fc of this.flyingCards) {
        if (fc.delay > 0) continue;
        const rawT = Math.max(0, Math.min(1, fc.elapsed / fc.duration));
        const t = fc.easing === "inOutCubic" ? easeInOutCubic(rawT) : easeOutQuart(rawT);
        const x = fc.startX + (fc.endX - fc.startX) * t;
        const arcY = -Math.sin(t * Math.PI) * fc.arcHeight;
        const y = fc.startY + (fc.endY - fc.startY) * t + arcY;
        const rot = fc.startRot + (fc.endRot - fc.startRot) * t;
        const scale = fc.startScale + (fc.endScale - fc.startScale) * t;
        let faceUp = fc.faceUp;
        let scaleX = 1;
        if (fc.flipToBack) {
          const cosFlip = Math.cos(rawT * Math.PI);
          faceUp = cosFlip >= 0;
          scaleX = Math.max(0.06, Math.abs(cosFlip));
        }
        drawCard(ctx, fc.card, {
          x,
          y,
          w: fc.baseW,
          h: fc.baseH,
          rotation: rot,
          scale,
          scaleX,
          faceUp,
          isHukum: faceUp && fc.card.suit === this.hukumSuit,
          cardBackImg: this.cardBackImg,
          dpr: this.dpr
        });
      }
    }
    drawTrumpRevealOverlay(ctx) {
      const { centerX, centerY, trickCardW, trickCardH } = this.layout;
      const suit = this.hukumSuit;
      const card = this.trumpIndicatorCard;
      const progress = 1 - this.phaseTimer / 1.15;
      const scaleIn = easeOutCubic(Math.min(1, progress * 3));
      const fadeOut = progress > 0.78 ? 1 - easeInOutQuad((progress - 0.78) / 0.22) : 1;
      ctx.save();
      ctx.globalAlpha = fadeOut;
      const plateW = Math.min(this.layout.w - 36, 340);
      const plateH = trickCardH + 88;
      roundRectPath(ctx, centerX - plateW * 0.5, centerY - plateH * 0.5, plateW, plateH, 18);
      ctx.fillStyle = "rgba(10, 26, 20, 0.94)";
      ctx.fill();
      ctx.strokeStyle = "#e8bf5a";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "#f5d680";
      ctx.font = '700 15px "Poppins", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("HUKUM (TRUMP SUIT)", centerX, centerY - plateH * 0.5 + 26);
      drawCard(ctx, card, {
        x: centerX,
        y: centerY - 2,
        w: trickCardW,
        h: trickCardH,
        scale: (0.8 + scaleIn * 0.2) * 0.96,
        faceUp: true,
        isHukum: true,
        highlight: "winner",
        cardBackImg: this.cardBackImg,
        dpr: this.dpr
      });
      const isRed = suit === "hearts" || suit === "diamonds";
      ctx.fillStyle = isRed ? "#ff7c87" : "#fff6dc";
      ctx.font = '700 24px "Poppins", sans-serif';
      ctx.fillText(
        `${SUIT_SYMBOL[suit]} ${SUIT_LABEL[suit]}`,
        centerX,
        centerY + plateH * 0.5 - 24
      );
      ctx.restore();
    }
  };

  // src/main.ts
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
      img.src = src;
    });
  }
  async function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element");
    }
    const fontsReady = document.fonts ? Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]) : Promise.resolve();
    const [feltImg, cardBackImg] = await Promise.all([
      loadImage("assets/table_felt.png"),
      loadImage("assets/card_back.jpg"),
      fontsReady
    ]);
    const game = new HukumGame(canvas, feltImg, cardBackImg);
    game.startLoop();
    window.game = {
      get state() {
        return game.getState();
      },
      sim(seconds) {
        game.sim(seconds);
      },
      pause() {
        game.pause();
      },
      resume() {
        game.resume();
      },
      playLegalCard() {
        return game.playFirstLegalCard();
      },
      startRound() {
        game.startNewRound(false);
      }
    };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      void bootstrap();
    });
  } else {
    void bootstrap();
  }
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvY2FyZFJlbmRlcmVyLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvcnVsZXMudHMiLCAiLi4vc3JjL2dhbWUudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY2FyZF9kZWFsJ1xuICB8ICdjYXJkX3BsYXknXG4gIHwgJ3RydW1wX3BsYXknXG4gIHwgJ3RyaWNrX3dpbidcbiAgfCAndHJpY2tfbG9zZSdcbiAgfCAnaW52YWxpZCdcbiAgfCAncm91bmRfd2luJ1xuICB8ICdyb3VuZF9sb3NlJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFNGWF9WT0xVTUVTOiBSZWNvcmQ8U2Z4TmFtZSwgbnVtYmVyPiA9IHtcbiAgY2FyZF9kZWFsOiAwLjM2LFxuICBjYXJkX3BsYXk6IDAuNjUsXG4gIHRydW1wX3BsYXk6IDAuNzIsXG4gIHRyaWNrX3dpbjogMC42NSxcbiAgdHJpY2tfbG9zZTogMC41NSxcbiAgaW52YWxpZDogMC41NSxcbiAgcm91bmRfd2luOiAwLjc1LFxuICByb3VuZF9sb3NlOiAwLjY1LFxuICB1aV9jbGljazogMC40NSxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeCA9IG5ldyBNYXA8U2Z4TmFtZSwgSG93bD4oKTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZShpbml0aWFsTXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9wYXJsb3IubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjI0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIChPYmplY3Qua2V5cyhTRlhfVk9MVU1FUykgYXMgU2Z4TmFtZVtdKS5mb3JFYWNoKChuYW1lKSA9PiB7XG4gICAgICB0aGlzLnNmeC5zZXQoXG4gICAgICAgIG5hbWUsXG4gICAgICAgIG5ldyBIb3dsKHtcbiAgICAgICAgICBzcmM6IFtgYXNzZXRzL2F1ZGlvLyR7bmFtZX0ud2F2YF0sXG4gICAgICAgICAgdm9sdW1lOiBTRlhfVk9MVU1FU1tuYW1lXSxcbiAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgY3R4ID0gSG93bGVyLmN0eDtcbiAgICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnbSB8fCB0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBhdXRvcGxheSBlcnJvcnMgYmVmb3JlIGdlc3R1cmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChuYW1lOiBTZnhOYW1lLCByYXRlSml0dGVyID0gMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgaG93bCA9IHRoaXMuc2Z4LmdldChuYW1lKTtcbiAgICBpZiAoIWhvd2wpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaWQgPSBob3dsLnBsYXkoKTtcbiAgICAgIGlmIChyYXRlSml0dGVyID4gMCkge1xuICAgICAgICBjb25zdCByYXRlID0gMSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogcmF0ZUppdHRlcjtcbiAgICAgICAgaG93bC5yYXRlKHJhdGUsIGlkKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU3VpdCA9ICdzcGFkZXMnIHwgJ2hlYXJ0cycgfCAnZGlhbW9uZHMnIHwgJ2NsdWJzJztcblxuLy8gMi4uMTAsIDExPUosIDEyPVEsIDEzPUssIDE0PUFcbmV4cG9ydCB0eXBlIFJhbmsgPSAyIHwgMyB8IDQgfCA1IHwgNiB8IDcgfCA4IHwgOSB8IDEwIHwgMTEgfCAxMiB8IDEzIHwgMTQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FyZCB7XG4gIGlkOiBzdHJpbmc7XG4gIHN1aXQ6IFN1aXQ7XG4gIHJhbms6IFJhbms7XG59XG5cbi8vIDAgPSBQbGF5ZXIgMSAoQm90dG9tLCBIdW1hbiwgVGVhbSBBKVxuLy8gMSA9IFBsYXllciAyIChMZWZ0LCBBSSwgVGVhbSBCKVxuLy8gMiA9IFBsYXllciAzIChUb3AsIEFJIFBhcnRuZXIsIFRlYW0gQSlcbi8vIDMgPSBQbGF5ZXIgNCAoUmlnaHQsIEFJLCBUZWFtIEIpXG5leHBvcnQgdHlwZSBTZWF0SW5kZXggPSAwIHwgMSB8IDIgfCAzO1xuXG5leHBvcnQgdHlwZSBUZWFtID0gJ0EnIHwgJ0InO1xuXG5leHBvcnQgdHlwZSBTY3JlZW5TdGF0ZSA9ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgdHlwZSBSb3VuZFBoYXNlID1cbiAgfCAnaWRsZSdcbiAgfCAnZGVhbGluZydcbiAgfCAndHJ1bXBfcmV2ZWFsJ1xuICB8ICdhd2FpdGluZ19wbGF5J1xuICB8ICd0cmlja19yZXNvbHZlJ1xuICB8ICd0cmlja19jb2xsZWN0J1xuICB8ICdyb3VuZF9vdmVyJztcblxuZXhwb3J0IGludGVyZmFjZSBUcmlja1BsYXkge1xuICBzZWF0OiBTZWF0SW5kZXg7XG4gIGNhcmQ6IENhcmQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIHJvdW5kc1BsYXllZDogbnVtYmVyO1xuICB0ZWFtQVdpbnM6IG51bWJlcjtcbiAgdGVhbUJXaW5zOiBudW1iZXI7XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGVTdGF0ZSB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIHBsYXllcjoge1xuICAgIHNlYXQ6IFNlYXRJbmRleDtcbiAgICBjYXJkc1JlbWFpbmluZzogbnVtYmVyO1xuICAgIGlzVHVybjogYm9vbGVhbjtcbiAgICBzZWxlY3RlZENhcmRJZDogc3RyaW5nIHwgbnVsbDtcbiAgfTtcbiAgcm91bmQ6IG51bWJlcjtcbiAgaGFuZE51bWJlcjogbnVtYmVyO1xuICBwaGFzZTogUm91bmRQaGFzZTtcbiAgaHVrdW1TdWl0OiBTdWl0IHwgbnVsbDtcbiAgbGVhZFN1aXQ6IFN1aXQgfCBudWxsO1xuICBjdXJyZW50VHVybjogU2VhdEluZGV4O1xuICB0ZWFtQUhhbmRzOiBudW1iZXI7XG4gIHRlYW1CSGFuZHM6IG51bWJlcjtcbiAgc2VhdFdvbkhhbmRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgcmVtYWluaW5nQ2FyZHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdO1xuICB0cmlja0NhcmRzUGxheWVkOiBudW1iZXI7XG4gIHJvdW5kV2lubmVyOiBUZWFtIHwgbnVsbDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVIYW5kbGVTdGF0ZTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBwbGF5TGVnYWxDYXJkPygpOiBib29sZWFuO1xuICBzdGFydFJvdW5kPygpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICAgIHBpbGxvd2ZvcnQ/OiB7XG4gICAgICBzdG9yYWdlPzoge1xuICAgICAgICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUPjtcbiAgICAgICAgc2V0KGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IFByb21pc2U8dm9pZD47XG4gICAgICAgIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIG9uQXV0b1NhdmU/OiAoXG4gICAgICAgICAgY2FsbGJhY2s6ICgpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxuICAgICAgICAgIG9wdGlvbnM/OiB7IGludGVydmFsTXM/OiBudW1iZXIgfVxuICAgICAgICApID0+ICgpID0+IHZvaWQ7XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHM/OiAoY29uZmlnOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBTVUlUUzogcmVhZG9ubHkgU3VpdFtdID0gWydzcGFkZXMnLCAnaGVhcnRzJywgJ2NsdWJzJywgJ2RpYW1vbmRzJ107XG5leHBvcnQgY29uc3QgUkFOS1M6IHJlYWRvbmx5IFJhbmtbXSA9IFsyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxMywgMTRdO1xuXG5leHBvcnQgY29uc3QgU1VJVF9TWU1CT0w6IFJlY29yZDxTdWl0LCBzdHJpbmc+ID0ge1xuICBzcGFkZXM6ICdcdTI2NjAnLFxuICBoZWFydHM6ICdcdTI2NjUnLFxuICBkaWFtb25kczogJ1x1MjY2NicsXG4gIGNsdWJzOiAnXHUyNjYzJyxcbn07XG5cbmV4cG9ydCBjb25zdCBTVUlUX0xBQkVMOiBSZWNvcmQ8U3VpdCwgc3RyaW5nPiA9IHtcbiAgc3BhZGVzOiAnU3BhZGVzJyxcbiAgaGVhcnRzOiAnSGVhcnRzJyxcbiAgZGlhbW9uZHM6ICdEaWFtb25kcycsXG4gIGNsdWJzOiAnQ2x1YnMnLFxufTtcblxuZXhwb3J0IGNvbnN0IFNVSVRfQ09MT1I6IFJlY29yZDxTdWl0LCBzdHJpbmc+ID0ge1xuICBzcGFkZXM6ICcjMTgyMTJiJyxcbiAgaGVhcnRzOiAnI2M0MjQzMicsXG4gIGRpYW1vbmRzOiAnI2M0MjQzMicsXG4gIGNsdWJzOiAnIzE4MjEyYicsXG59O1xuXG5leHBvcnQgY29uc3QgUkFOS19MQUJFTDogUmVjb3JkPFJhbmssIHN0cmluZz4gPSB7XG4gIDI6ICcyJyxcbiAgMzogJzMnLFxuICA0OiAnNCcsXG4gIDU6ICc1JyxcbiAgNjogJzYnLFxuICA3OiAnNycsXG4gIDg6ICc4JyxcbiAgOTogJzknLFxuICAxMDogJzEwJyxcbiAgMTE6ICdKJyxcbiAgMTI6ICdRJyxcbiAgMTM6ICdLJyxcbiAgMTQ6ICdBJyxcbn07XG5cbmV4cG9ydCBjb25zdCBTRUFUX05BTUVTOiBSZWNvcmQ8U2VhdEluZGV4LCBzdHJpbmc+ID0ge1xuICAwOiAnUGxheWVyIDEgKFlvdSknLFxuICAxOiAnUGxheWVyIDInLFxuICAyOiAnUGxheWVyIDMgKFBhcnRuZXIpJyxcbiAgMzogJ1BsYXllciA0Jyxcbn07XG5cbmV4cG9ydCBjb25zdCBTRUFUX1NIT1JUX05BTUVTOiBSZWNvcmQ8U2VhdEluZGV4LCBzdHJpbmc+ID0ge1xuICAwOiAnWW91JyxcbiAgMTogJ1AyIFx1MDBCNyBXZXN0JyxcbiAgMjogJ1AzIFx1MDBCNyBQYXJ0bmVyJyxcbiAgMzogJ1A0IFx1MDBCNyBFYXN0Jyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBzZWF0VG9UZWFtKHNlYXQ6IFNlYXRJbmRleCk6IFRlYW0ge1xuICByZXR1cm4gc2VhdCA9PT0gMCB8fCBzZWF0ID09PSAyID8gJ0EnIDogJ0InO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGFydG5lck9mKHNlYXQ6IFNlYXRJbmRleCk6IFNlYXRJbmRleCB7XG4gIHJldHVybiAoKHNlYXQgKyAyKSAlIDQpIGFzIFNlYXRJbmRleDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5leHRTZWF0KHNlYXQ6IFNlYXRJbmRleCk6IFNlYXRJbmRleCB7XG4gIHJldHVybiAoKHNlYXQgKyAxKSAlIDQpIGFzIFNlYXRJbmRleDtcbn1cbiIsICJpbXBvcnQgeyBDYXJkLCBSQU5LX0xBQkVMLCBTVUlUX0NPTE9SLCBTdWl0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FyZERyYXdPcHRpb25zIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICByb3RhdGlvbj86IG51bWJlcjtcbiAgc2NhbGU/OiBudW1iZXI7XG4gIHNjYWxlWD86IG51bWJlcjtcbiAgYWxwaGE/OiBudW1iZXI7XG4gIGZhY2VVcD86IGJvb2xlYW47XG4gIGlzSHVrdW0/OiBib29sZWFuO1xuICBoaWdobGlnaHQ/OiAnbm9uZScgfCAncGxheWFibGUnIHwgJ2hvdmVyZWQnIHwgJ3NlbGVjdGVkJyB8ICd3aW5uZXInO1xuICBkaW1tZWQ/OiBib29sZWFuO1xuICBjYXJkQmFja0ltZz86IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBkcHI/OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDYWNoZWRTcHJpdGUge1xuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwYWQ6IG51bWJlcjtcbiAgbG9naWNhbFc6IG51bWJlcjtcbiAgbG9naWNhbEg6IG51bWJlcjtcbn1cblxuY29uc3Qgc3ByaXRlQ2FjaGUgPSBuZXcgTWFwPHN0cmluZywgQ2FjaGVkU3ByaXRlPigpO1xubGV0IGNhY2hlZERwciA9IDE7XG5jb25zdCBNQVhfQ0FDSEVfRU5UUklFUyA9IDMyMDtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyQ2FyZFNwcml0ZUNhY2hlKCk6IHZvaWQge1xuICBzcHJpdGVDYWNoZS5jbGVhcigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm91bmRSZWN0UGF0aChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcjogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4ociwgdyAqIDAuNSwgaCAqIDAuNSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyh4ICsgcmFkaXVzLCB5KTtcbiAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZGl1cywgeSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHJhZGl1cyk7XG4gIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcmFkaXVzKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZGl1cywgeSArIGgpO1xuICBjdHgubGluZVRvKHggKyByYWRpdXMsIHkgKyBoKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcmFkaXVzKTtcbiAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkaXVzKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHJhZGl1cywgeSk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRyYXdTdWl0SWNvbihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHN1aXQ6IFN1aXQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHNpemU6IG51bWJlcixcbiAgY29sb3I/OiBzdHJpbmdcbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvciA/PyBTVUlUX0NPTE9SW3N1aXRdO1xuXG4gIGNvbnN0IHMgPSBzaXplICogMC41O1xuICBjdHguYmVnaW5QYXRoKCk7XG5cbiAgaWYgKHN1aXQgPT09ICdoZWFydHMnKSB7XG4gICAgY3R4Lm1vdmVUbygwLCBzICogMC44OCk7XG4gICAgY3R4LmJlemllckN1cnZlVG8oLXMgKiAxLjE1LCBzICogMC4xMiwgLXMgKiAxLjA1LCAtcyAqIDAuOTIsIC1zICogMC40NSwgLXMgKiAwLjkyKTtcbiAgICBjdHguYmV6aWVyQ3VydmVUbygtcyAqIDAuMSwgLXMgKiAwLjkyLCAwLCAtcyAqIDAuNTUsIDAsIC1zICogMC40Mik7XG4gICAgY3R4LmJlemllckN1cnZlVG8oMCwgLXMgKiAwLjU1LCBzICogMC4xLCAtcyAqIDAuOTIsIHMgKiAwLjQ1LCAtcyAqIDAuOTIpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKHMgKiAxLjA1LCAtcyAqIDAuOTIsIHMgKiAxLjE1LCBzICogMC4xMiwgMCwgcyAqIDAuODgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICB9IGVsc2UgaWYgKHN1aXQgPT09ICdkaWFtb25kcycpIHtcbiAgICBjdHgubW92ZVRvKDAsIC1zKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhzICogMC4zLCAtcyAqIDAuMywgcyAqIDAuODIsIDApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHMgKiAwLjMsIHMgKiAwLjMsIDAsIHMpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1zICogMC4zLCBzICogMC4zLCAtcyAqIDAuODIsIDApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1zICogMC4zLCAtcyAqIDAuMywgMCwgLXMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICB9IGVsc2UgaWYgKHN1aXQgPT09ICdzcGFkZXMnKSB7XG4gICAgY3R4Lm1vdmVUbygwLCAtcyAqIDAuOTgpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKHMgKiAxLjA4LCAtcyAqIDAuMTIsIHMgKiAxLjA1LCBzICogMC41OCwgcyAqIDAuNDIsIHMgKiAwLjU4KTtcbiAgICBjdHguYmV6aWVyQ3VydmVUbyhzICogMC4xOCwgcyAqIDAuNTgsIHMgKiAwLjA4LCBzICogMC40LCAwLjA2LCBzICogMC4zNCk7XG4gICAgY3R4LmxpbmVUbyhzICogMC4yOCwgcyAqIDAuOTYpO1xuICAgIGN0eC5saW5lVG8oLXMgKiAwLjI4LCBzICogMC45Nik7XG4gICAgY3R4LmxpbmVUbygtMC4wNiwgcyAqIDAuMzQpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKC1zICogMC4wOCwgcyAqIDAuNCwgLXMgKiAwLjE4LCBzICogMC41OCwgLXMgKiAwLjQyLCBzICogMC41OCk7XG4gICAgY3R4LmJlemllckN1cnZlVG8oLXMgKiAxLjA1LCBzICogMC41OCwgLXMgKiAxLjA4LCAtcyAqIDAuMTIsIDAsIC1zICogMC45OCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gY2x1YnNcbiAgICBjb25zdCByID0gcyAqIDAuNDQ7XG4gICAgY3R4LmFyYygwLCAtcyAqIDAuNDIsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKC1zICogMC40NSwgcyAqIDAuMTYsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKHMgKiAwLjQ1LCBzICogMC4xNiwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgLXMgKiAwLjA1KTtcbiAgICBjdHgubGluZVRvKHMgKiAwLjI4LCBzICogMC45NSk7XG4gICAgY3R4LmxpbmVUbygtcyAqIDAuMjgsIHMgKiAwLjk1KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdDcm93bihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICBjb2xvcjogc3RyaW5nXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtdyAqIDAuNSwgaCAqIDAuNDUpO1xuICBjdHgubGluZVRvKC13ICogMC41LCAtaCAqIDAuMjUpO1xuICBjdHgubGluZVRvKC13ICogMC4yMiwgaCAqIDAuMDgpO1xuICBjdHgubGluZVRvKDAsIC1oICogMC40NSk7XG4gIGN0eC5saW5lVG8odyAqIDAuMjIsIGggKiAwLjA4KTtcbiAgY3R4LmxpbmVUbyh3ICogMC41LCAtaCAqIDAuMjUpO1xuICBjdHgubGluZVRvKHcgKiAwLjUsIGggKiAwLjQ1KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiByZW5kZXJDYXJkU3ByaXRlKFxuICBjYXJkOiBDYXJkIHwgbnVsbCxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIGZhY2VVcDogYm9vbGVhbixcbiAgaXNIdWt1bTogYm9vbGVhbixcbiAgaGlnaGxpZ2h0OiAnbm9uZScgfCAncGxheWFibGUnIHwgJ2hvdmVyZWQnIHwgJ3NlbGVjdGVkJyB8ICd3aW5uZXInLFxuICBkaW1tZWQ6IGJvb2xlYW4sXG4gIGNhcmRCYWNrSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCxcbiAgZHByOiBudW1iZXJcbik6IENhY2hlZFNwcml0ZSB7XG4gIGNvbnN0IHBhZCA9XG4gICAgaGlnaGxpZ2h0ID09PSAnd2lubmVyJyB8fCBoaWdobGlnaHQgPT09ICdzZWxlY3RlZCdcbiAgICAgID8gMjZcbiAgICAgIDogaGlnaGxpZ2h0ID09PSAnaG92ZXJlZCdcbiAgICAgICAgPyAyMFxuICAgICAgICA6IDEyO1xuICBjb25zdCBsb2dpY2FsVyA9IHcgKyBwYWQgKiAyO1xuICBjb25zdCBsb2dpY2FsSCA9IGggKyBwYWQgKiAyO1xuXG4gIGNvbnN0IG9mZiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICBvZmYud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwobG9naWNhbFcgKiBkcHIpKTtcbiAgb2ZmLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChsb2dpY2FsSCAqIGRwcikpO1xuICBjb25zdCBjdHggPSBvZmYuZ2V0Q29udGV4dCgnMmQnKSE7XG4gIGN0eC5zY2FsZShkcHIsIGRwcik7XG4gIGN0eC50cmFuc2xhdGUobG9naWNhbFcgKiAwLjUsIGxvZ2ljYWxIICogMC41KTtcblxuICBjb25zdCBoYWxmVyA9IHcgKiAwLjU7XG4gIGNvbnN0IGhhbGZIID0gaCAqIDAuNTtcbiAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTIsIHcgKiAwLjEpKTtcblxuICAvLyBCYWtlIGRyb3Agc2hhZG93IC8gZ2xvdyBvbmNlIGludG8gdGhlIGNhY2hlZCBvZmZzY3JlZW4gYml0bWFwXG4gIGlmIChoaWdobGlnaHQgPT09ICd3aW5uZXInKSB7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjQ3LCAyMDYsIDkxLCAwLjkyKSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAyMjtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDA7XG4gIH0gZWxzZSBpZiAoaGlnaGxpZ2h0ID09PSAnc2VsZWN0ZWQnKSB7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjU1LCAyMTQsIDk2LCAwLjg4KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAyMDtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDg7XG4gIH0gZWxzZSBpZiAoaGlnaGxpZ2h0ID09PSAnaG92ZXJlZCcpIHtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgyNDcsIDIxMSwgMTA4LCAwLjYyKSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDU7XG4gIH0gZWxzZSBpZiAoaGlnaGxpZ2h0ID09PSAncGxheWFibGUnKSB7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwgMCwgMCwgMC40MiknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSA1O1xuICB9IGVsc2Uge1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuMzQpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSAzO1xuICB9XG5cbiAgcm91bmRSZWN0UGF0aChjdHgsIC1oYWxmVywgLWhhbGZILCB3LCBoLCByYWRpdXMpO1xuXG4gIGlmICghZmFjZVVwIHx8ICFjYXJkKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTAxZDNiJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIC1oYWxmVyArIDEuNSwgLWhhbGZIICsgMS41LCB3IC0gMywgaCAtIDMsIE1hdGgubWF4KDMsIHJhZGl1cyAtIDEpKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIGlmIChjYXJkQmFja0ltZyAmJiBjYXJkQmFja0ltZy5jb21wbGV0ZSAmJiBjYXJkQmFja0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKGNhcmRCYWNrSW1nLCAtaGFsZlcgKyAxLCAtaGFsZkggKyAxLCB3IC0gMiwgaCAtIDIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNTI1NGQnO1xuICAgICAgY3R4LmZpbGxSZWN0KC1oYWxmVywgLWhhbGZILCB3LCBoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDRhZjU3JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgtaGFsZlcgKyA1LCAtaGFsZkggKyA1LCB3IC0gMTAsIGggLSAxMCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgLWhhbGZXLCAtaGFsZkgsIHcsIGgsIHJhZGl1cyk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ0LCAyMzYsIDIxNCwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgcmV0dXJuIHsgY2FudmFzOiBvZmYsIHBhZCwgbG9naWNhbFcsIGxvZ2ljYWxIIH07XG4gIH1cblxuICAvLyBGcm9udCBmYWNlIHBhcGVyIGdyYWRpZW50XG4gIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoLWhhbGZXLCAtaGFsZkgsIGhhbGZXLCBoYWxmSCk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZGY4Jyk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjZmFmNGU2Jyk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZWZlNWNmJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICBjdHguZmlsbCgpO1xuXG4gIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG4gIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgY3R4LnNoYWRvd09mZnNldFkgPSAwO1xuXG4gIHJvdW5kUmVjdFBhdGgoY3R4LCAtaGFsZlcsIC1oYWxmSCwgdywgaCwgcmFkaXVzKTtcbiAgaWYgKGhpZ2hsaWdodCA9PT0gJ3dpbm5lcicpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y0Yzc1Mic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgfSBlbHNlIGlmIChoaWdobGlnaHQgPT09ICdzZWxlY3RlZCcpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZDg2Yic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgfSBlbHNlIGlmIChoaWdobGlnaHQgPT09ICdob3ZlcmVkJykge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjBjNDU3JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICB9IGVsc2UgaWYgKGlzSHVrdW0pIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Q2YTUzYSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgfSBlbHNlIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2MyYjY5ZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gIH1cbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGlmIChpc0h1a3VtKSB7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIC1oYWxmVyArIDQsIC1oYWxmSCArIDQsIHcgLSA4LCBoIC0gOCwgTWF0aC5tYXgoMiwgcmFkaXVzIC0gMykpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxNCwgMTY1LCA1OCwgMC41MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgY29uc3QgY29sb3IgPSBTVUlUX0NPTE9SW2NhcmQuc3VpdF07XG4gIGNvbnN0IHJhbmtTdHIgPSBSQU5LX0xBQkVMW2NhcmQucmFua107XG5cbiAgY29uc3QgYmFzZUZvbnRTaXplID0gTWF0aC5tYXgoMTYsIE1hdGgucm91bmQodyAqIDAuMjU1KSk7XG4gIGNvbnN0IGZvbnRTaXplID0gcmFua1N0ci5sZW5ndGggPiAxID8gTWF0aC5yb3VuZChiYXNlRm9udFNpemUgKiAwLjg0KSA6IGJhc2VGb250U2l6ZTtcbiAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDYsIHcgKiAwLjA5NSk7XG4gIGNvbnN0IHBhZFkgPSBNYXRoLm1heCg2LCBoICogMC4wNjUpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Zm9udFNpemV9cHggXCJQb3BwaW5zXCIsIHNhbnMtc2VyaWZgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY29uc3QgaW5kZXhYID0gLWhhbGZXICsgcGFkWCArIGJhc2VGb250U2l6ZSAqIDAuNDI7XG4gIGN0eC5maWxsVGV4dChyYW5rU3RyLCBpbmRleFgsIC1oYWxmSCArIHBhZFkpO1xuICBkcmF3U3VpdEljb24oXG4gICAgY3R4LFxuICAgIGNhcmQuc3VpdCxcbiAgICBpbmRleFgsXG4gICAgLWhhbGZIICsgcGFkWSArIGJhc2VGb250U2l6ZSAqIDEuMTgsXG4gICAgYmFzZUZvbnRTaXplICogMC44MixcbiAgICBjb2xvclxuICApO1xuXG4gIGlmIChpc0h1a3VtKSB7XG4gICAgZHJhd0Nyb3duKFxuICAgICAgY3R4LFxuICAgICAgaGFsZlcgLSBwYWRYIC0gNixcbiAgICAgIC1oYWxmSCArIHBhZFkgKyA4LFxuICAgICAgTWF0aC5tYXgoMTIsIHcgKiAwLjE1KSxcbiAgICAgIE1hdGgubWF4KDksIHcgKiAwLjExKSxcbiAgICAgICcjZDQ5ZTJhJ1xuICAgICk7XG4gIH1cblxuICAvLyBCb3R0b20tcmlnaHQgaW52ZXJ0ZWQgY29ybmVyIGluZGV4XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5yb3RhdGUoTWF0aC5QSSk7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Zm9udFNpemV9cHggXCJQb3BwaW5zXCIsIHNhbnMtc2VyaWZgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KHJhbmtTdHIsIGluZGV4WCwgLWhhbGZIICsgcGFkWSk7XG4gIGRyYXdTdWl0SWNvbihcbiAgICBjdHgsXG4gICAgY2FyZC5zdWl0LFxuICAgIGluZGV4WCxcbiAgICAtaGFsZkggKyBwYWRZICsgYmFzZUZvbnRTaXplICogMS4xOCxcbiAgICBiYXNlRm9udFNpemUgKiAwLjgyLFxuICAgIGNvbG9yXG4gICk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gQ2VudGVyIGVtYmxlbVxuICBpZiAoY2FyZC5yYW5rID49IDExICYmIGNhcmQucmFuayA8PSAxMykge1xuICAgIGNvbnN0IGZyYW1lVyA9IHcgKiAwLjU0O1xuICAgIGNvbnN0IGZyYW1lSCA9IGggKiAwLjUyO1xuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAtZnJhbWVXICogMC41LCAtZnJhbWVIICogMC41LCBmcmFtZVcsIGZyYW1lSCwgNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBjYXJkLnN1aXQgPT09ICdoZWFydHMnIHx8IGNhcmQuc3VpdCA9PT0gJ2RpYW1vbmRzJ1xuICAgICAgICA/ICdyZ2JhKDE5NiwgMzYsIDUwLCAwLjA3KSdcbiAgICAgICAgOiAncmdiYSgyNCwgMzMsIDQzLCAwLjA3KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxOTYsIDE1NSwgNjUsIDAuNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgZHJhd0Nyb3duKGN0eCwgMCwgLWZyYW1lSCAqIDAuMjYsIHcgKiAwLjI4LCBoICogMC4xMSwgJyNjODk1MmUnKTtcbiAgICBkcmF3U3VpdEljb24oY3R4LCBjYXJkLnN1aXQsIDAsIGZyYW1lSCAqIDAuMDYsIHcgKiAwLjM4LCBjb2xvcik7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTYsIE1hdGgucm91bmQodyAqIDAuMjIpKX1weCBcIlBvcHBpbnNcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQocmFua1N0ciwgMCwgZnJhbWVIICogMC4zNik7XG4gIH0gZWxzZSBpZiAoY2FyZC5yYW5rID09PSAxNCkge1xuICAgIGRyYXdTdWl0SWNvbihjdHgsIGNhcmQuc3VpdCwgMCwgMCwgdyAqIDAuNTYsIGNvbG9yKTtcbiAgICBpZiAoaXNIdWt1bSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCB3ICogMC4zNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE0LCAxNjUsIDU4LCAwLjUyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBkcmF3U3VpdEljb24oY3R4LCBjYXJkLnN1aXQsIDAsIDAsIHcgKiAwLjQ1LCBjb2xvcik7XG4gIH1cblxuICBpZiAoZGltbWVkKSB7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIC1oYWxmVywgLWhhbGZILCB3LCBoLCByYWRpdXMpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNCwgMjQsIDIyLCAwLjQpJztcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgcmV0dXJuIHsgY2FudmFzOiBvZmYsIHBhZCwgbG9naWNhbFcsIGxvZ2ljYWxIIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkcmF3Q2FyZChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGNhcmQ6IENhcmQgfCBudWxsLFxuICBvcHRzOiBDYXJkRHJhd09wdGlvbnNcbik6IHZvaWQge1xuICBjb25zdCB7XG4gICAgeCxcbiAgICB5LFxuICAgIHcsXG4gICAgaCxcbiAgICByb3RhdGlvbiA9IDAsXG4gICAgc2NhbGUgPSAxLFxuICAgIHNjYWxlWCA9IDEsXG4gICAgYWxwaGEgPSAxLFxuICAgIGZhY2VVcCA9IHRydWUsXG4gICAgaXNIdWt1bSA9IGZhbHNlLFxuICAgIGhpZ2hsaWdodCA9ICdub25lJyxcbiAgICBkaW1tZWQgPSBmYWxzZSxcbiAgICBjYXJkQmFja0ltZyA9IG51bGwsXG4gICAgZHByID0gMSxcbiAgfSA9IG9wdHM7XG5cbiAgaWYgKGRwciAhPT0gY2FjaGVkRHByKSB7XG4gICAgc3ByaXRlQ2FjaGUuY2xlYXIoKTtcbiAgICBjYWNoZWREcHIgPSBkcHI7XG4gIH1cblxuICAvLyBRdWFudGl6ZSBjYWNoZWQgYml0bWFwIGRpbWVuc2lvbnMgc2xpZ2h0bHkgdG8gYXZvaWQgY2FjaGUgY2h1cm4gZHVyaW5nIHNtb290aCBzaXplIHR3ZWVuc1xuICBjb25zdCBpc0JhY2sgPSAhZmFjZVVwIHx8ICFjYXJkO1xuICBjb25zdCBpbWdSZWFkeSA9IGNhcmRCYWNrSW1nICYmIGNhcmRCYWNrSW1nLmNvbXBsZXRlICYmIGNhcmRCYWNrSW1nLm5hdHVyYWxXaWR0aCA+IDAgPyAxIDogMDtcbiAgY29uc3QgY2FjaGVXID0gTWF0aC5tYXgoMjQsIE1hdGgucm91bmQodykpO1xuICBjb25zdCBjYWNoZUggPSBNYXRoLm1heCgzNCwgTWF0aC5yb3VuZChoKSk7XG4gIGNvbnN0IGtleSA9IGlzQmFja1xuICAgID8gYEJ8JHtjYWNoZVd9eCR7Y2FjaGVIfXwke2hpZ2hsaWdodH18JHtpbWdSZWFkeX1gXG4gICAgOiBgRnwke2NhcmQuaWR9fCR7Y2FjaGVXfXgke2NhY2hlSH18JHtpc0h1a3VtID8gMSA6IDB9fCR7aGlnaGxpZ2h0fXwke2RpbW1lZCA/IDEgOiAwfWA7XG5cbiAgbGV0IHNwcml0ZSA9IHNwcml0ZUNhY2hlLmdldChrZXkpO1xuICBpZiAoIXNwcml0ZSkge1xuICAgIGlmIChzcHJpdGVDYWNoZS5zaXplID49IE1BWF9DQUNIRV9FTlRSSUVTKSB7XG4gICAgICBzcHJpdGVDYWNoZS5jbGVhcigpO1xuICAgIH1cbiAgICBzcHJpdGUgPSByZW5kZXJDYXJkU3ByaXRlKFxuICAgICAgY2FyZCxcbiAgICAgIGNhY2hlVyxcbiAgICAgIGNhY2hlSCxcbiAgICAgIGZhY2VVcCxcbiAgICAgIGlzSHVrdW0sXG4gICAgICBoaWdobGlnaHQsXG4gICAgICBkaW1tZWQsXG4gICAgICBjYXJkQmFja0ltZyxcbiAgICAgIGRwclxuICAgICk7XG4gICAgc3ByaXRlQ2FjaGUuc2V0KGtleSwgc3ByaXRlKTtcbiAgfVxuXG4gIGNvbnN0IGRyYXdTY2FsZVggPSAodyAvIGNhY2hlVykgKiBzY2FsZSAqIHNjYWxlWDtcbiAgY29uc3QgZHJhd1NjYWxlWSA9IChoIC8gY2FjaGVIKSAqIHNjYWxlO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGlmIChhbHBoYSAhPT0gMSkgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gIGlmIChyb3RhdGlvbiAhPT0gMCkgY3R4LnJvdGF0ZShyb3RhdGlvbik7XG4gIGlmIChkcmF3U2NhbGVYICE9PSAxIHx8IGRyYXdTY2FsZVkgIT09IDEpIGN0eC5zY2FsZShkcmF3U2NhbGVYLCBkcmF3U2NhbGVZKTtcbiAgY3R4LmRyYXdJbWFnZShcbiAgICBzcHJpdGUuY2FudmFzLFxuICAgIC1zcHJpdGUubG9naWNhbFcgKiAwLjUsXG4gICAgLXNwcml0ZS5sb2dpY2FsSCAqIDAuNSxcbiAgICBzcHJpdGUubG9naWNhbFcsXG4gICAgc3ByaXRlLmxvZ2ljYWxIXG4gICk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnaHVrdW1fY291cnRfcGFydG5lcnNfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgcm91bmRzUGxheWVkOiAwLFxuICB0ZWFtQVdpbnM6IDAsXG4gIHRlYW1CV2luczogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICByb3VuZHNQbGF5ZWQ6IE51bWJlci5pc0Zpbml0ZShvYmoucm91bmRzUGxheWVkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLnJvdW5kc1BsYXllZCEpKSA6IDAsXG4gICAgdGVhbUFXaW5zOiBOdW1iZXIuaXNGaW5pdGUob2JqLnRlYW1BV2lucykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai50ZWFtQVdpbnMhKSkgOiAwLFxuICAgIHRlYW1CV2luczogTnVtYmVyLmlzRmluaXRlKG9iai50ZWFtQldpbnMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmoudGVhbUJXaW5zISkpIDogMCxcbiAgICBtdXRlZDogdHlwZW9mIG9iai5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gb2JqLm11dGVkIDogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmF3KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAocmF3U3RyKSB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3U3RyKSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChtZW0pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShtZW0pKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gZmFsbCB0aHJvdWdoXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KGNsZWFuKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTUwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCB7XG4gIENhcmQsXG4gIFJBTktTLFxuICBTVUlUUyxcbiAgU2VhdEluZGV4LFxuICBTdWl0LFxuICBUcmlja1BsYXksXG4gIHBhcnRuZXJPZixcbiAgc2VhdFRvVGVhbSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWNrKCk6IENhcmRbXSB7XG4gIGNvbnN0IGRlY2s6IENhcmRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHN1aXQgb2YgU1VJVFMpIHtcbiAgICBmb3IgKGNvbnN0IHJhbmsgb2YgUkFOS1MpIHtcbiAgICAgIGRlY2sucHVzaCh7XG4gICAgICAgIGlkOiBgJHtzdWl0fV8ke3Jhbmt9YCxcbiAgICAgICAgc3VpdCxcbiAgICAgICAgcmFuayxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gZGVjaztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNodWZmbGVEZWNrKGRlY2s6IENhcmRbXSwgcm5nOiAoKSA9PiBudW1iZXIgPSBNYXRoLnJhbmRvbSk6IENhcmRbXSB7XG4gIGNvbnN0IGFyciA9IFsuLi5kZWNrXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3Iocm5nKCkgKiAoaSArIDEpKTtcbiAgICBjb25zdCB0bXAgPSBhcnJbaV07XG4gICAgYXJyW2ldID0gYXJyW2pdO1xuICAgIGFycltqXSA9IHRtcDtcbiAgfVxuICByZXR1cm4gYXJyO1xufVxuXG4vKipcbiAqIFNvcnRzIGEgcGxheWVyJ3MgaGFuZCBjbGVhbmx5IGJ5IHN1aXQgKHB1dHRpbmcgSHVrdW0gdHJ1bXAgc3VpdCBvbiB0aGUgcmlnaHRcbiAqIGZvciBpbnN0YW50IHZpc3VhbCBjbGFyaXR5LCBhbmQgYWx0ZXJuYXRpbmcgYmxhY2svcmVkIHN1aXRzKSBhbmQgZGVzY2VuZGluZyByYW5rLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc29ydEhhbmQoaGFuZDogQ2FyZFtdLCBodWt1bVN1aXQ6IFN1aXQgfCBudWxsKTogQ2FyZFtdIHtcbiAgY29uc3QgYmFzZU9yZGVyOiBTdWl0W10gPSBbJ3NwYWRlcycsICdoZWFydHMnLCAnY2x1YnMnLCAnZGlhbW9uZHMnXTtcbiAgY29uc3Qgc3VpdE9yZGVyID0gaHVrdW1TdWl0XG4gICAgPyBbLi4uYmFzZU9yZGVyLmZpbHRlcigocykgPT4gcyAhPT0gaHVrdW1TdWl0KSwgaHVrdW1TdWl0XVxuICAgIDogYmFzZU9yZGVyO1xuXG4gIGNvbnN0IG9yZGVyTWFwID0gbmV3IE1hcDxTdWl0LCBudW1iZXI+KCk7XG4gIHN1aXRPcmRlci5mb3JFYWNoKChzLCBpZHgpID0+IG9yZGVyTWFwLnNldChzLCBpZHgpKTtcblxuICByZXR1cm4gWy4uLmhhbmRdLnNvcnQoKGEsIGIpID0+IHtcbiAgICBjb25zdCBzYSA9IG9yZGVyTWFwLmdldChhLnN1aXQpID8/IDA7XG4gICAgY29uc3Qgc2IgPSBvcmRlck1hcC5nZXQoYi5zdWl0KSA/PyAwO1xuICAgIGlmIChzYSAhPT0gc2IpIHJldHVybiBzYSAtIHNiO1xuICAgIHJldHVybiBiLnJhbmsgLSBhLnJhbms7XG4gIH0pO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIHN1YnNldCBvZiBjYXJkcyBpbiBgaGFuZGAgdGhhdCBhcmUgbGVnYWwgdG8gcGxheSBnaXZlbiBgbGVhZFN1aXRgLlxuICogUnVsZTogTXVzdCBmb2xsb3cgbGVhZFN1aXQgaWYgYWJsZTsgb3RoZXJ3aXNlIGFueSBjYXJkIGlzIGxlZ2FsLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGVnYWxDYXJkcyhoYW5kOiBDYXJkW10sIGxlYWRTdWl0OiBTdWl0IHwgbnVsbCk6IENhcmRbXSB7XG4gIGlmICghbGVhZFN1aXQpIHJldHVybiBbLi4uaGFuZF07XG4gIGNvbnN0IG1hdGNoaW5nID0gaGFuZC5maWx0ZXIoKGMpID0+IGMuc3VpdCA9PT0gbGVhZFN1aXQpO1xuICByZXR1cm4gbWF0Y2hpbmcubGVuZ3RoID4gMCA/IG1hdGNoaW5nIDogWy4uLmhhbmRdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNMZWdhbFBsYXkoY2FyZDogQ2FyZCwgaGFuZDogQ2FyZFtdLCBsZWFkU3VpdDogU3VpdCB8IG51bGwpOiBib29sZWFuIHtcbiAgaWYgKCFsZWFkU3VpdCkgcmV0dXJuIHRydWU7XG4gIGlmIChjYXJkLnN1aXQgPT09IGxlYWRTdWl0KSByZXR1cm4gdHJ1ZTtcbiAgcmV0dXJuICFoYW5kLnNvbWUoKGMpID0+IGMuc3VpdCA9PT0gbGVhZFN1aXQpO1xufVxuXG4vKipcbiAqIENvbXBhcmVzIGNhcmQgQiBhZ2FpbnN0IGN1cnJlbnQgd2lubmluZyBjYXJkIEEgaW4gYSB0cmljay5cbiAqIFJldHVybnMgdHJ1ZSBpZiBCIGJlYXRzIEEuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjYXJkQmVhdHMoXG4gIGNoYWxsZW5nZXI6IENhcmQsXG4gIGN1cnJlbnRCZXN0OiBDYXJkLFxuICBsZWFkU3VpdDogU3VpdCxcbiAgaHVrdW1TdWl0OiBTdWl0XG4pOiBib29sZWFuIHtcbiAgY29uc3QgY2hhbGxlbmdlclRydW1wID0gY2hhbGxlbmdlci5zdWl0ID09PSBodWt1bVN1aXQ7XG4gIGNvbnN0IGJlc3RUcnVtcCA9IGN1cnJlbnRCZXN0LnN1aXQgPT09IGh1a3VtU3VpdDtcblxuICBpZiAoY2hhbGxlbmdlclRydW1wICYmICFiZXN0VHJ1bXApIHJldHVybiB0cnVlO1xuICBpZiAoIWNoYWxsZW5nZXJUcnVtcCAmJiBiZXN0VHJ1bXApIHJldHVybiBmYWxzZTtcbiAgaWYgKGNoYWxsZW5nZXJUcnVtcCAmJiBiZXN0VHJ1bXApIHJldHVybiBjaGFsbGVuZ2VyLnJhbmsgPiBjdXJyZW50QmVzdC5yYW5rO1xuXG4gIC8vIE5laXRoZXIgaXMgdHJ1bXA6IG9ubHkgbGVhZCBzdWl0IGNhcmRzIGNhbiB3aW5cbiAgY29uc3QgY2hhbGxlbmdlckxlYWQgPSBjaGFsbGVuZ2VyLnN1aXQgPT09IGxlYWRTdWl0O1xuICBjb25zdCBiZXN0TGVhZCA9IGN1cnJlbnRCZXN0LnN1aXQgPT09IGxlYWRTdWl0O1xuICBpZiAoY2hhbGxlbmdlckxlYWQgJiYgIWJlc3RMZWFkKSByZXR1cm4gdHJ1ZTtcbiAgaWYgKCFjaGFsbGVuZ2VyTGVhZCAmJiBiZXN0TGVhZCkgcmV0dXJuIGZhbHNlO1xuICBpZiAoY2hhbGxlbmdlckxlYWQgJiYgYmVzdExlYWQpIHJldHVybiBjaGFsbGVuZ2VyLnJhbmsgPiBjdXJyZW50QmVzdC5yYW5rO1xuXG4gIHJldHVybiBmYWxzZTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgdGhlIGN1cnJlbnQgd2lubmluZyBwbGF5IGluIGEgKHBhcnRpYWwgb3IgY29tcGxldGUpIHRyaWNrLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVUcmlja1dpbm5lcihcbiAgdHJpY2s6IFRyaWNrUGxheVtdLFxuICBodWt1bVN1aXQ6IFN1aXRcbik6IFRyaWNrUGxheSB8IG51bGwge1xuICBpZiAodHJpY2subGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgbGVhZFN1aXQgPSB0cmlja1swXS5jYXJkLnN1aXQ7XG4gIGxldCBiZXN0ID0gdHJpY2tbMF07XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgdHJpY2subGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoY2FyZEJlYXRzKHRyaWNrW2ldLmNhcmQsIGJlc3QuY2FyZCwgbGVhZFN1aXQsIGh1a3VtU3VpdCkpIHtcbiAgICAgIGJlc3QgPSB0cmlja1tpXTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGJlc3Q7XG59XG5cbi8qKlxuICogU21hcnQgcGFydG5lcnNoaXAgQUkgZm9yIFBsYXllcnMgMiwgMywgYW5kIDQuXG4gKiAtIEZvbGxvd3Mgc3VpdCBzdHJpY3RseS5cbiAqIC0gTGVhZHMgc3Ryb25nIHdpbm5lcnMgb3Igc2FmZSBsb3cgY2FyZHMgZnJvbSBsb25nIG5vbi10cnVtcCBzdWl0cy5cbiAqIC0gUGxheXMgbG93IHdoZW4gcGFydG5lciBpcyBhbHJlYWR5IHdpbm5pbmcgc2VjdXJlbHkuXG4gKiAtIFdpbnMgY2hlYXBseSB3aGVuIG9wcG9uZW50cyBhcmUgd2lubmluZyAob3IgdHJ1bXBzIHdpdGggbG93ZXN0IHdpbm5pbmcgSHVrdW0gd2hlbiB2b2lkKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNob29zZUFpQ2FyZChcbiAgc2VhdDogU2VhdEluZGV4LFxuICBoYW5kOiBDYXJkW10sXG4gIHRyaWNrOiBUcmlja1BsYXlbXSxcbiAgaHVrdW1TdWl0OiBTdWl0LFxuICBwbGF5ZWRDYXJkSWRzOiBSZWFkb25seVNldDxzdHJpbmc+XG4pOiBDYXJkIHtcbiAgY29uc3QgbGVhZFN1aXQgPSB0cmljay5sZW5ndGggPiAwID8gdHJpY2tbMF0uY2FyZC5zdWl0IDogbnVsbDtcbiAgY29uc3QgbGVnYWwgPSBnZXRMZWdhbENhcmRzKGhhbmQsIGxlYWRTdWl0KTtcblxuICBpZiAobGVnYWwubGVuZ3RoID09PSAxKSB7XG4gICAgcmV0dXJuIGxlZ2FsWzBdO1xuICB9XG5cbiAgLy8gQ2FzZSAxOiBMZWFkaW5nIHRoZSB0cmlja1xuICBpZiAodHJpY2subGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIGNob29zZUxlYWRDYXJkKGxlZ2FsLCBodWt1bVN1aXQsIHBsYXllZENhcmRJZHMpO1xuICB9XG5cbiAgY29uc3QgY3VycmVudFdpbm5lciA9IGV2YWx1YXRlVHJpY2tXaW5uZXIodHJpY2ssIGh1a3VtU3VpdCkhO1xuICBjb25zdCBteVRlYW0gPSBzZWF0VG9UZWFtKHNlYXQpO1xuICBjb25zdCBwYXJ0bmVyU2VhdCA9IHBhcnRuZXJPZihzZWF0KTtcbiAgY29uc3QgcGFydG5lcklzV2lubmluZyA9XG4gICAgY3VycmVudFdpbm5lci5zZWF0ID09PSBwYXJ0bmVyU2VhdCAmJiBzZWF0VG9UZWFtKGN1cnJlbnRXaW5uZXIuc2VhdCkgPT09IG15VGVhbTtcbiAgY29uc3QgaXNMYXN0VG9QbGF5ID0gdHJpY2subGVuZ3RoID09PSAzO1xuXG4gIGNvbnN0IGZvbGxvd2luZ1N1aXQgPSBsZWdhbFswXS5zdWl0ID09PSBsZWFkU3VpdDtcblxuICAvLyBDYXNlIDI6IEZvbGxvd2luZyB0aGUgbGVhZCBzdWl0XG4gIGlmIChmb2xsb3dpbmdTdWl0KSB7XG4gICAgY29uc3QgYXNjID0gWy4uLmxlZ2FsXS5zb3J0KChhLCBiKSA9PiBhLnJhbmsgLSBiLnJhbmspO1xuICAgIGNvbnN0IHdpbm5lcnMgPSBhc2MuZmlsdGVyKChjKSA9PlxuICAgICAgY2FyZEJlYXRzKGMsIGN1cnJlbnRXaW5uZXIuY2FyZCwgbGVhZFN1aXQhLCBodWt1bVN1aXQpXG4gICAgKTtcblxuICAgIGlmIChwYXJ0bmVySXNXaW5uaW5nKSB7XG4gICAgICAvLyBJZiB3ZSBhcmUgbGFzdCB0byBwbGF5LCBvciBwYXJ0bmVyIGhvbGRzIGFuIEFjZS9LaW5nL1RydW1wLCBwbGF5IGxvd2VzdFxuICAgICAgY29uc3QgcGFydG5lclNhZmUgPVxuICAgICAgICBpc0xhc3RUb1BsYXkgfHxcbiAgICAgICAgY3VycmVudFdpbm5lci5jYXJkLnN1aXQgPT09IGh1a3VtU3VpdCB8fFxuICAgICAgICBjdXJyZW50V2lubmVyLmNhcmQucmFuayA+PSAxMztcbiAgICAgIGlmIChwYXJ0bmVyU2FmZSkge1xuICAgICAgICByZXR1cm4gYXNjWzBdO1xuICAgICAgfVxuICAgICAgLy8gUGFydG5lcidzIGxlYWQgbWlnaHQgYmUgYmVhdGVuIGJ5IDR0aCBzZWF0OiBvdmVydGFrZSBvbmx5IHdpdGggYSB2ZXJ5IGhpZ2ggY2FyZCAoQS9LKVxuICAgICAgY29uc3QgaGlnaFdpbm5lciA9IHdpbm5lcnMuZmluZCgoYykgPT4gYy5yYW5rID49IDEzKTtcbiAgICAgIHJldHVybiBoaWdoV2lubmVyID8/IGFzY1swXTtcbiAgICB9XG5cbiAgICAvLyBPcHBvbmVudCBpcyBjdXJyZW50bHkgd2lubmluZ1xuICAgIGlmICh3aW5uZXJzLmxlbmd0aCA+IDApIHtcbiAgICAgIC8vIDR0aCBzZWF0OiB3aW4gYXMgY2hlYXBseSBhcyBwb3NzaWJsZS4gMm5kLzNyZCBzZWF0OiB3aW4gaGlnaCBpZiAzcmQsIG9yIGNoZWFwZXN0IHN0cm9uZyB3aW5uZXJcbiAgICAgIGlmIChpc0xhc3RUb1BsYXkpIHtcbiAgICAgICAgcmV0dXJuIHdpbm5lcnNbMF07XG4gICAgICB9XG4gICAgICByZXR1cm4gdHJpY2subGVuZ3RoID09PSAyID8gd2lubmVyc1t3aW5uZXJzLmxlbmd0aCAtIDFdIDogd2lubmVyc1swXTtcbiAgICB9XG5cbiAgICAvLyBDYW5ub3QgYmVhdCBjdXJyZW50IHdpbm5lcjogcGxheSBsb3dlc3QgY2FyZCBvZiBsZWFkIHN1aXRcbiAgICByZXR1cm4gYXNjWzBdO1xuICB9XG5cbiAgLy8gQ2FzZSAzOiBWb2lkIGluIGxlYWQgc3VpdCAoY2FuIHRydW1wIG9yIHNsb3VnaClcbiAgY29uc3QgdHJ1bXBzID0gbGVnYWxcbiAgICAuZmlsdGVyKChjKSA9PiBjLnN1aXQgPT09IGh1a3VtU3VpdClcbiAgICAuc29ydCgoYSwgYikgPT4gYS5yYW5rIC0gYi5yYW5rKTtcbiAgY29uc3Qgbm9uVHJ1bXBzID0gbGVnYWxcbiAgICAuZmlsdGVyKChjKSA9PiBjLnN1aXQgIT09IGh1a3VtU3VpdClcbiAgICAuc29ydCgoYSwgYikgPT4gYS5yYW5rIC0gYi5yYW5rKTtcblxuICBpZiAocGFydG5lcklzV2lubmluZykge1xuICAgIC8vIERvbid0IHdhc3RlIHRydW1wIG9uIHBhcnRuZXIncyB3aW5uaW5nIHRyaWNrOyBzaGVkIGxvd2VzdCBvZmYtc3VpdCBjYXJkXG4gICAgY29uc3QgcGFydG5lclNhZmUgPVxuICAgICAgaXNMYXN0VG9QbGF5IHx8XG4gICAgICBjdXJyZW50V2lubmVyLmNhcmQuc3VpdCA9PT0gaHVrdW1TdWl0IHx8XG4gICAgICBjdXJyZW50V2lubmVyLmNhcmQucmFuayA+PSAxMjtcbiAgICBpZiAocGFydG5lclNhZmUgJiYgbm9uVHJ1bXBzLmxlbmd0aCA+IDApIHtcbiAgICAgIHJldHVybiBjaG9vc2VTbG91Z2hDYXJkKG5vblRydW1wcyk7XG4gICAgfVxuICB9XG5cbiAgLy8gVHJ5IHRvIHdpbiB3aXRoIHRoZSBsb3dlc3QgSHVrdW0gY2FyZCB0aGF0IGJlYXRzIHRoZSBjdXJyZW50IGJlc3RcbiAgY29uc3Qgd2lubmluZ1RydW1wcyA9IHRydW1wcy5maWx0ZXIoKGMpID0+XG4gICAgY2FyZEJlYXRzKGMsIGN1cnJlbnRXaW5uZXIuY2FyZCwgbGVhZFN1aXQhLCBodWt1bVN1aXQpXG4gICk7XG4gIGlmICh3aW5uaW5nVHJ1bXBzLmxlbmd0aCA+IDAgJiYgIXBhcnRuZXJJc1dpbm5pbmcpIHtcbiAgICByZXR1cm4gd2lubmluZ1RydW1wc1swXTtcbiAgfVxuXG4gIC8vIE90aGVyd2lzZSBzaGVkIGxvd2VzdCBub24tdHJ1bXAsIG9yIGxvd2VzdCB0cnVtcCBpZiBoYW5kIGlzIGFsbCB0cnVtcHNcbiAgaWYgKG5vblRydW1wcy5sZW5ndGggPiAwKSB7XG4gICAgcmV0dXJuIGNob29zZVNsb3VnaENhcmQobm9uVHJ1bXBzKTtcbiAgfVxuICByZXR1cm4gdHJ1bXBzWzBdO1xufVxuXG5mdW5jdGlvbiBjaG9vc2VMZWFkQ2FyZChcbiAgaGFuZDogQ2FyZFtdLFxuICBodWt1bVN1aXQ6IFN1aXQsXG4gIHBsYXllZENhcmRJZHM6IFJlYWRvbmx5U2V0PHN0cmluZz5cbik6IENhcmQge1xuICAvLyAxLiBMZWFkIGFuIEFjZSBvZiBhIG5vbi10cnVtcCBzdWl0IGZpcnN0IChndWFyYW50ZWVkIHdpbm5lciB1bmxlc3MgdHJ1bXBlZClcbiAgY29uc3Qgbm9uVHJ1bXBBY2VzID0gaGFuZC5maWx0ZXIoKGMpID0+IGMuc3VpdCAhPT0gaHVrdW1TdWl0ICYmIGMucmFuayA9PT0gMTQpO1xuICBpZiAobm9uVHJ1bXBBY2VzLmxlbmd0aCA+IDApIHtcbiAgICByZXR1cm4gbm9uVHJ1bXBBY2VzWzBdO1xuICB9XG5cbiAgLy8gMi4gTGVhZCBhIEtpbmcgb2YgYSBub24tdHJ1bXAgc3VpdCBpZiBpdHMgQWNlIGhhcyBhbHJlYWR5IGJlZW4gcGxheWVkXG4gIGNvbnN0IG1hc3RlcktpbmdzID0gaGFuZC5maWx0ZXIoXG4gICAgKGMpID0+XG4gICAgICBjLnN1aXQgIT09IGh1a3VtU3VpdCAmJlxuICAgICAgYy5yYW5rID09PSAxMyAmJlxuICAgICAgcGxheWVkQ2FyZElkcy5oYXMoYCR7Yy5zdWl0fV8xNGApXG4gICk7XG4gIGlmIChtYXN0ZXJLaW5ncy5sZW5ndGggPiAwKSB7XG4gICAgcmV0dXJuIG1hc3RlcktpbmdzWzBdO1xuICB9XG5cbiAgLy8gMy4gSWYgaG9sZGluZyBBY2Ugb2YgSHVrdW0gYW5kIGF0IGxlYXN0IDMgdHJ1bXBzLCBwdWxsIHRydW1wc1xuICBjb25zdCB0cnVtcHMgPSBoYW5kXG4gICAgLmZpbHRlcigoYykgPT4gYy5zdWl0ID09PSBodWt1bVN1aXQpXG4gICAgLnNvcnQoKGEsIGIpID0+IGIucmFuayAtIGEucmFuayk7XG4gIGlmICh0cnVtcHMubGVuZ3RoID49IDMgJiYgdHJ1bXBzWzBdLnJhbmsgPT09IDE0KSB7XG4gICAgcmV0dXJuIHRydW1wc1swXTtcbiAgfVxuXG4gIC8vIDQuIExlYWQgYSBsb3ctdG8tbWlkIGNhcmQgZnJvbSBsb25nZXN0IG5vbi10cnVtcCBzdWl0XG4gIGNvbnN0IGJ5U3VpdCA9IG5ldyBNYXA8U3VpdCwgQ2FyZFtdPigpO1xuICBmb3IgKGNvbnN0IGMgb2YgaGFuZCkge1xuICAgIGlmIChjLnN1aXQgPT09IGh1a3VtU3VpdCkgY29udGludWU7XG4gICAgY29uc3QgbGlzdCA9IGJ5U3VpdC5nZXQoYy5zdWl0KSA/PyBbXTtcbiAgICBsaXN0LnB1c2goYyk7XG4gICAgYnlTdWl0LnNldChjLnN1aXQsIGxpc3QpO1xuICB9XG5cbiAgbGV0IGJlc3RTdWl0Q2FyZHM6IENhcmRbXSB8IG51bGwgPSBudWxsO1xuICBmb3IgKGNvbnN0IGxpc3Qgb2YgYnlTdWl0LnZhbHVlcygpKSB7XG4gICAgaWYgKCFiZXN0U3VpdENhcmRzIHx8IGxpc3QubGVuZ3RoID4gYmVzdFN1aXRDYXJkcy5sZW5ndGgpIHtcbiAgICAgIGJlc3RTdWl0Q2FyZHMgPSBsaXN0O1xuICAgIH1cbiAgfVxuXG4gIGlmIChiZXN0U3VpdENhcmRzICYmIGJlc3RTdWl0Q2FyZHMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi5iZXN0U3VpdENhcmRzXS5zb3J0KChhLCBiKSA9PiBhLnJhbmsgLSBiLnJhbmspO1xuICAgIHJldHVybiBzb3J0ZWRbMF07XG4gIH1cblxuICAvLyA1LiBPbmx5IHRydW1wcyBsZWZ0OiBsZWFkIGhpZ2hlc3QgaWYgaXQncyBBY2UvS2luZywgb3RoZXJ3aXNlIGxvd2VzdFxuICByZXR1cm4gdHJ1bXBzWzBdLnJhbmsgPj0gMTMgPyB0cnVtcHNbMF0gOiB0cnVtcHNbdHJ1bXBzLmxlbmd0aCAtIDFdO1xufVxuXG5mdW5jdGlvbiBjaG9vc2VTbG91Z2hDYXJkKG5vblRydW1wczogQ2FyZFtdKTogQ2FyZCB7XG4gIC8vIFByZWZlciBzaGVkZGluZyBsb3dlc3QgY2FyZCAoYXZvaWQgYnJlYWtpbmcgaGlnaCBzaW5nbGV0b25zIGlmIHBvc3NpYmxlKVxuICBjb25zdCBzb3J0ZWQgPSBbLi4ubm9uVHJ1bXBzXS5zb3J0KChhLCBiKSA9PiBhLnJhbmsgLSBiLnJhbmspO1xuICByZXR1cm4gc29ydGVkWzBdO1xufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgY2xlYXJDYXJkU3ByaXRlQ2FjaGUsIGRyYXdDYXJkLCBkcmF3U3VpdEljb24sIHJvdW5kUmVjdFBhdGggfSBmcm9tICcuL2NhcmRSZW5kZXJlcic7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBjaG9vc2VBaUNhcmQsXG4gIGNyZWF0ZURlY2ssXG4gIGV2YWx1YXRlVHJpY2tXaW5uZXIsXG4gIGdldExlZ2FsQ2FyZHMsXG4gIGlzTGVnYWxQbGF5LFxuICBzaHVmZmxlRGVjayxcbiAgc29ydEhhbmQsXG59IGZyb20gJy4vcnVsZXMnO1xuaW1wb3J0IHtcbiAgQ2FyZCxcbiAgR2FtZUhhbmRsZVN0YXRlLFxuICBSb3VuZFBoYXNlLFxuICBTVUlUX0xBQkVMLFxuICBTVUlUX1NZTUJPTCxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxuICBTZWF0SW5kZXgsXG4gIFN1aXQsXG4gIFRlYW0sXG4gIFRyaWNrUGxheSxcbiAgbmV4dFNlYXQsXG4gIHNlYXRUb1RlYW0sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmx5aW5nQ2FyZCB7XG4gIGNhcmQ6IENhcmQ7XG4gIGZhY2VVcDogYm9vbGVhbjtcbiAgZmxpcFRvQmFjaz86IGJvb2xlYW47XG4gIGJhc2VXOiBudW1iZXI7XG4gIGJhc2VIOiBudW1iZXI7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgc3RhcnRSb3Q6IG51bWJlcjtcbiAgc3RhcnRTY2FsZTogbnVtYmVyO1xuICBlbmRYOiBudW1iZXI7XG4gIGVuZFk6IG51bWJlcjtcbiAgZW5kUm90OiBudW1iZXI7XG4gIGVuZFNjYWxlOiBudW1iZXI7XG4gIGFyY0hlaWdodDogbnVtYmVyO1xuICBlYXNpbmc6ICdvdXRRdWFydCcgfCAnaW5PdXRDdWJpYyc7XG4gIGVsYXBzZWQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgZGVsYXk6IG51bWJlcjtcbiAgb25BcnJpdmU/OiAoKSA9PiB2b2lkO1xuICBhcnJpdmVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQ2FyZEhpdFJlY3Qge1xuICBjYXJkOiBDYXJkO1xuICBpbmRleDogbnVtYmVyO1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIGxlZ2FsOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgSGFuZENhcmRWaXN1YWwge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUYWJsZUxheW91dCB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICB0b3BTYWZlOiBudW1iZXI7XG4gIHBsYXllckNhcmRXOiBudW1iZXI7XG4gIHBsYXllckNhcmRIOiBudW1iZXI7XG4gIHRyaWNrQ2FyZFc6IG51bWJlcjtcbiAgdHJpY2tDYXJkSDogbnVtYmVyO1xuICBzbWFsbENhcmRXOiBudW1iZXI7XG4gIHNtYWxsQ2FyZEg6IG51bWJlcjtcbiAgcGlsZUNhcmRXOiBudW1iZXI7XG4gIHBpbGVDYXJkSDogbnVtYmVyO1xuICBjZW50ZXJYOiBudW1iZXI7XG4gIGNlbnRlclk6IG51bWJlcjtcbiAgc2VhdEFuY2hvcjogUmVjb3JkPFNlYXRJbmRleCwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9PjtcbiAgaHVrdW1Qb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH07XG4gIHRyaWNrU2xvdDogUmVjb3JkPFNlYXRJbmRleCwgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcm90OiBudW1iZXIgfT47XG4gIHdvblBpbGVQb3M6IFJlY29yZDxTZWF0SW5kZXgsIHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJvdDogbnVtYmVyIH0+O1xuICBjb21wYWN0OiBib29sZWFuO1xuICBpc1BvcnRyYWl0OiBib29sZWFuO1xufVxuXG5mdW5jdGlvbiBlYXNlT3V0Q3ViaWModDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgcmV0dXJuIDEgLSBNYXRoLnBvdygxIC0gYywgMyk7XG59XG5cbmZ1bmN0aW9uIGVhc2VPdXRRdWFydCh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICByZXR1cm4gMSAtIE1hdGgucG93KDEgLSBjLCA0KTtcbn1cblxuZnVuY3Rpb24gZWFzZUluT3V0Q3ViaWModDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHQpKTtcbiAgcmV0dXJuIGMgPCAwLjUgPyA0ICogYyAqIGMgKiBjIDogMSAtIE1hdGgucG93KC0yICogYyArIDIsIDMpIC8gMjtcbn1cblxuZnVuY3Rpb24gZWFzZUluT3V0UXVhZCh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICByZXR1cm4gYyA8IDAuNSA/IDIgKiBjICogYyA6IDEgLSBNYXRoLnBvdygtMiAqIGMgKyAyLCAyKSAvIDI7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWt1bUdhbWUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcblxuICBwcml2YXRlIGZlbHRJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZEJhY2tJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgZmVsdENhY2hlQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGF5b3V0OiBUYWJsZUxheW91dDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgLy8gR2FtZSBTdGF0ZSAoaGFuZHMgd29uIG9ubHkgXHUyMDE0IG5vIHBvaW50cylcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogUm91bmRQaGFzZSA9ICdpZGxlJztcbiAgcHJpdmF0ZSByb3VuZE51bWJlciA9IDE7XG4gIHByaXZhdGUgaGFuZE51bWJlciA9IDE7XG4gIHByaXZhdGUgaGFuZHM6IFtDYXJkW10sIENhcmRbXSwgQ2FyZFtdLCBDYXJkW11dID0gW1tdLCBbXSwgW10sIFtdXTtcbiAgcHJpdmF0ZSBkZWFsdENvdW50czogW251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gPSBbMCwgMCwgMCwgMF07XG4gIHByaXZhdGUgaHVrdW1TdWl0OiBTdWl0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdHJ1bXBJbmRpY2F0b3JDYXJkOiBDYXJkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudFR1cm46IFNlYXRJbmRleCA9IDA7XG4gIHByaXZhdGUgcm91bmRTdGFydGVyOiBTZWF0SW5kZXggPSAwO1xuICBwcml2YXRlIHRyaWNrOiBUcmlja1BsYXlbXSA9IFtdO1xuICBwcml2YXRlIHRyaWNrV2lubmVyU2VhdDogU2VhdEluZGV4IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGVhbUFIYW5kcyA9IDA7XG4gIHByaXZhdGUgdGVhbUJIYW5kcyA9IDA7XG4gIHByaXZhdGUgc2VhdFdvbkhhbmRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwLCAwXTtcbiAgcHJpdmF0ZSBkaXNwbGF5ZWRTZWF0V29uSGFuZHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzAsIDAsIDAsIDBdO1xuICBwcml2YXRlIHJvdW5kV2lubmVyOiBUZWFtIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxheWVkQ2FyZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIC8vIFRpbWVycyAmIFNtb290aCBBbmltYXRpb25zXG4gIHByaXZhdGUgcGhhc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgdHJpY2tSZXNvbHZlRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgYWlUaGlua1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBmbHlpbmdDYXJkczogRmx5aW5nQ2FyZFtdID0gW107XG4gIHByaXZhdGUgaGFuZENhcmRWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIEhhbmRDYXJkVmlzdWFsPigpO1xuICBwcml2YXRlIHBsYXllckhpdFJlY3RzOiBDYXJkSGl0UmVjdFtdID0gW107XG4gIHByaXZhdGUgaG92ZXJlZENhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBzaGFrZUNhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG5cbiAgLy8gUGVyc2lzdGVuY2VcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcblxuICAvLyBIYXJkd2FyZSBnYW1lcGFkIGVkZ2UgZGV0ZWN0aW9uXG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBET00gb3ZlcmxheSBlbGVtZW50c1xuICBwcml2YXRlIGRvbSA9IHtcbiAgICB0aXRsZU92ZXJsYXk6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhLFxuICAgIHN0YXJ0QnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdGl0bGVSZWNvcmQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmQnKSEsXG4gICAgcm91bmRPdmVybGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtb3ZlcmxheScpISxcbiAgICByb3VuZFRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtdGl0bGUnKSEsXG4gICAgcm91bmRTdWJ0aXRsZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvdW5kLXN1YnRpdGxlJykhLFxuICAgIHJvdW5kSGFuZHNBOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtaGFuZHMtYScpISxcbiAgICByb3VuZEhhbmRzQjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvdW5kLWhhbmRzLWInKSEsXG4gICAgcm91bmRSZWNvcmQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1yZWNvcmQnKSEsXG4gICAgbmV4dFJvdW5kQnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcm91bmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBmZWx0SW1nOiBIVE1MSW1hZ2VFbGVtZW50LFxuICAgIGNhcmRCYWNrSW1nOiBIVE1MSW1hZ2VFbGVtZW50XG4gICkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuICAgIHRoaXMuZmVsdEltZyA9IGZlbHRJbWc7XG4gICAgdGhpcy5jYXJkQmFja0ltZyA9IGNhcmRCYWNrSW1nO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcbiAgICB0aGlzLmF1ZGlvLmluaXQoKTtcblxuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmQgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBzdGFydHVwXG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZVJlY29yZERpc3BsYXlzKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZURhdGEpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBzdGVwID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHN0ZXApO1xuICAgICAgY29uc3QgcmF3RHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IG5vdztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgICAgICB0aGlzLnVwZGF0ZShyYXdEdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShzdGVwKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAxIC8gNjA7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBkdCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy51cGRhdGUoZHQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlKCk6IEdhbWVIYW5kbGVTdGF0ZSB7XG4gICAgY29uc3QgbGVhZFN1aXQgPSB0aGlzLnRyaWNrLmxlbmd0aCA+IDAgPyB0aGlzLnRyaWNrWzBdLmNhcmQuc3VpdCA6IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy50ZWFtQUhhbmRzLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIDEzIC0gdGhpcy50ZWFtQkhhbmRzKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWF0OiAwLFxuICAgICAgICBjYXJkc1JlbWFpbmluZzogdGhpcy5oYW5kc1swXS5sZW5ndGgsXG4gICAgICAgIGlzVHVybjogdGhpcy5waGFzZSA9PT0gJ2F3YWl0aW5nX3BsYXknICYmIHRoaXMuY3VycmVudFR1cm4gPT09IDAsXG4gICAgICAgIHNlbGVjdGVkQ2FyZElkOlxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSW5kZXggPj0gMFxuICAgICAgICAgICAgPyAodGhpcy5oYW5kc1swXVt0aGlzLnNlbGVjdGVkQ2FyZEluZGV4XT8uaWQgPz8gbnVsbClcbiAgICAgICAgICAgIDogbnVsbCxcbiAgICAgIH0sXG4gICAgICByb3VuZDogdGhpcy5yb3VuZE51bWJlcixcbiAgICAgIGhhbmROdW1iZXI6IHRoaXMuaGFuZE51bWJlcixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgaHVrdW1TdWl0OiB0aGlzLmh1a3VtU3VpdCxcbiAgICAgIGxlYWRTdWl0LFxuICAgICAgY3VycmVudFR1cm46IHRoaXMuY3VycmVudFR1cm4sXG4gICAgICB0ZWFtQUhhbmRzOiB0aGlzLnRlYW1BSGFuZHMsXG4gICAgICB0ZWFtQkhhbmRzOiB0aGlzLnRlYW1CSGFuZHMsXG4gICAgICBzZWF0V29uSGFuZHM6IFtcbiAgICAgICAgdGhpcy5zZWF0V29uSGFuZHNbMF0sXG4gICAgICAgIHRoaXMuc2VhdFdvbkhhbmRzWzFdLFxuICAgICAgICB0aGlzLnNlYXRXb25IYW5kc1syXSxcbiAgICAgICAgdGhpcy5zZWF0V29uSGFuZHNbM10sXG4gICAgICBdLFxuICAgICAgcmVtYWluaW5nQ2FyZHM6IFtcbiAgICAgICAgdGhpcy5oYW5kc1swXS5sZW5ndGgsXG4gICAgICAgIHRoaXMuaGFuZHNbMV0ubGVuZ3RoLFxuICAgICAgICB0aGlzLmhhbmRzWzJdLmxlbmd0aCxcbiAgICAgICAgdGhpcy5oYW5kc1szXS5sZW5ndGgsXG4gICAgICBdLFxuICAgICAgdHJpY2tDYXJkc1BsYXllZDogdGhpcy50cmljay5sZW5ndGgsXG4gICAgICByb3VuZFdpbm5lcjogdGhpcy5yb3VuZFdpbm5lcixcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlGaXJzdExlZ2FsQ2FyZCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYXdhaXRpbmdfcGxheScgfHwgdGhpcy5jdXJyZW50VHVybiAhPT0gMCkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBsZWFkU3VpdCA9IHRoaXMudHJpY2subGVuZ3RoID4gMCA/IHRoaXMudHJpY2tbMF0uY2FyZC5zdWl0IDogbnVsbDtcbiAgICBjb25zdCBsZWdhbCA9IGdldExlZ2FsQ2FyZHModGhpcy5oYW5kc1swXSwgbGVhZFN1aXQpO1xuICAgIGlmIChsZWdhbC5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnBsYXlDYXJkKDAsIGxlZ2FsWzBdKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBvbmNlOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5kb20uc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zdGFydE5ld1JvdW5kKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kb20ubmV4dFJvdW5kQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMucm91bmROdW1iZXIgKz0gMTtcbiAgICAgIHRoaXMucm91bmRTdGFydGVyID0gbmV4dFNlYXQodGhpcy5yb3VuZFN0YXJ0ZXIpO1xuICAgICAgdGhpcy5zdGFydE5ld1JvdW5kKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAndG91Y2gnKSByZXR1cm47XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmhpdFRlc3RQbGF5ZXJDYXJkKHB0LngsIHB0LnkpO1xuICAgICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gaGl0ID8gaGl0LmNhcmQuaWQgOiBudWxsO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID1cbiAgICAgICAgaGl0ICYmIHRoaXMucGhhc2UgPT09ICdhd2FpdGluZ19wbGF5JyAmJiB0aGlzLmN1cnJlbnRUdXJuID09PSAwXG4gICAgICAgICAgPyBoaXQubGVnYWxcbiAgICAgICAgICAgID8gJ3BvaW50ZXInXG4gICAgICAgICAgICA6ICdub3QtYWxsb3dlZCdcbiAgICAgICAgICA6ICdkZWZhdWx0JztcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2F3YWl0aW5nX3BsYXknIHx8IHRoaXMuY3VycmVudFR1cm4gIT09IDApIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldENhbnZhc1BvaW50KGUpO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5oaXRUZXN0UGxheWVyQ2FyZChwdC54LCBwdC55KTtcbiAgICAgIGlmICghaGl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5oYW5kbGVIdW1hbkNhcmRDbGljayhoaXQuY2FyZCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1JvdW5kKHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMucm91bmROdW1iZXIgKz0gMTtcbiAgICAgICAgdGhpcy5yb3VuZFN0YXJ0ZXIgPSBuZXh0U2VhdCh0aGlzLnJvdW5kU3RhcnRlcik7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSb3VuZChmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2F3YWl0aW5nX3BsYXknICYmIHRoaXMuY3VycmVudFR1cm4gPT09IDApIHtcbiAgICAgICAgY29uc3QgaGFuZCA9IHRoaXMuaGFuZHNbMF07XG4gICAgICAgIGlmIChoYW5kLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4ID1cbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSW5kZXggPCAwID8gMCA6ICh0aGlzLnNlbGVjdGVkQ2FyZEluZGV4ICsgMSkgJSBoYW5kLmxlbmd0aDtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBoYW5kW3RoaXMuc2VsZWN0ZWRDYXJkSW5kZXhdLmlkO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA9XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4IDw9IDAgPyBoYW5kLmxlbmd0aCAtIDEgOiB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4IC0gMTtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBoYW5kW3RoaXMuc2VsZWN0ZWRDYXJkSW5kZXhdLmlkO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA9IC0xO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSW5kZXggPj0gMCAmJiB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4IDwgaGFuZC5sZW5ndGgpIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlSHVtYW5DYXJkQ2xpY2soaGFuZFt0aGlzLnNlbGVjdGVkQ2FyZEluZGV4XSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMucGxheUZpcnN0TGVnYWxDYXJkKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICghbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zdGFydE5ld1JvdW5kKHRydWUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYganVzdFByZXNzZWQoMCkpIHtcbiAgICAgIHRoaXMucm91bmROdW1iZXIgKz0gMTtcbiAgICAgIHRoaXMucm91bmRTdGFydGVyID0gbmV4dFNlYXQodGhpcy5yb3VuZFN0YXJ0ZXIpO1xuICAgICAgdGhpcy5zdGFydE5ld1JvdW5kKGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2F3YWl0aW5nX3BsYXknICYmXG4gICAgICB0aGlzLmN1cnJlbnRUdXJuID09PSAwXG4gICAgKSB7XG4gICAgICBjb25zdCBoYW5kID0gdGhpcy5oYW5kc1swXTtcbiAgICAgIGlmIChoYW5kLmxlbmd0aCA+IDApIHtcbiAgICAgICAgaWYgKGp1c3RQcmVzc2VkKDE1KSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSW5kZXggPVxuICAgICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA8IDAgPyAwIDogKHRoaXMuc2VsZWN0ZWRDYXJkSW5kZXggKyAxKSAlIGhhbmQubGVuZ3RoO1xuICAgICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IGhhbmRbdGhpcy5zZWxlY3RlZENhcmRJbmRleF0uaWQ7XG4gICAgICAgIH0gZWxzZSBpZiAoanVzdFByZXNzZWQoMTQpKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA9XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4IDw9IDAgPyBoYW5kLmxlbmd0aCAtIDEgOiB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4IC0gMTtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBoYW5kW3RoaXMuc2VsZWN0ZWRDYXJkSW5kZXhdLmlkO1xuICAgICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgICAgY29uc3QgY2FyZCA9XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4ID49IDAgJiYgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA8IGhhbmQubGVuZ3RoXG4gICAgICAgICAgICAgID8gaGFuZFt0aGlzLnNlbGVjdGVkQ2FyZEluZGV4XVxuICAgICAgICAgICAgICA6IGdldExlZ2FsQ2FyZHMoaGFuZCwgdGhpcy50cmlja1swXT8uY2FyZC5zdWl0ID8/IG51bGwpWzBdO1xuICAgICAgICAgIGlmIChjYXJkKSB0aGlzLmhhbmRsZUh1bWFuQ2FyZENsaWNrKGNhcmQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYi5wcmVzc2VkKSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc1BvaW50KGU6IFBvaW50ZXJFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRUZXN0UGxheWVyQ2FyZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IENhcmRIaXRSZWN0IHwgbnVsbCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGxheWVySGl0UmVjdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnBsYXllckhpdFJlY3RzW2ldO1xuICAgICAgY29uc3QgZHggPSB4IC0gci5jeDtcbiAgICAgIGNvbnN0IGR5ID0geSAtIHIuY3k7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcygtci5yb3QpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oLXIucm90KTtcbiAgICAgIGNvbnN0IGx4ID0gZHggKiBjb3MgLSBkeSAqIHNpbjtcbiAgICAgIGNvbnN0IGx5ID0gZHggKiBzaW4gKyBkeSAqIGNvcztcbiAgICAgIGlmIChNYXRoLmFicyhseCkgPD0gci53ICogMC41MiAmJiBNYXRoLmFicyhseSkgPD0gci5oICogMC41Mikge1xuICAgICAgICByZXR1cm4gcjtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRGZWx0Q2FjaGUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBvZmYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBvZmYud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHcgKiB0aGlzLmRwcikpO1xuICAgIG9mZi5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGggKiB0aGlzLmRwcikpO1xuICAgIGNvbnN0IGZjdHggPSBvZmYuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgZmN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgaWYgKHRoaXMuZmVsdEltZy5jb21wbGV0ZSAmJiB0aGlzLmZlbHRJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmZlbHRJbWcubmF0dXJhbFdpZHRoIC8gdGhpcy5mZWx0SW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB3IC8gaDtcbiAgICAgIGxldCBkcmF3VyA9IHc7XG4gICAgICBsZXQgZHJhd0ggPSBoO1xuICAgICAgbGV0IG94ID0gMDtcbiAgICAgIGxldCBveSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIG95ID0gKGggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGZjdHguZHJhd0ltYWdlKHRoaXMuZmVsdEltZywgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gZmN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdyAqIDAuNSxcbiAgICAgICAgaCAqIDAuNDgsXG4gICAgICAgIDQwLFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC41LFxuICAgICAgICBNYXRoLm1heCh3LCBoKSAqIDAuNzJcbiAgICAgICk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzE3NjY0NicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAnIzBkNDMyZScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNjFmMTYnKTtcbiAgICAgIGZjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGZjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgdGhpcy5mZWx0Q2FjaGVDYW52YXMgPSBvZmY7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih3ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGggKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7d31weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7aH1weGA7XG4gICAgY2xlYXJDYXJkU3ByaXRlQ2FjaGUoKTtcbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh3LCBoKTtcbiAgICB0aGlzLnJlYnVpbGRGZWx0Q2FjaGUodywgaCk7XG4gICAgdGhpcy5zbmFwSGFuZENhcmRWaXN1YWxzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IFRhYmxlTGF5b3V0IHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDUwMCB8fCB3IDwgNjQwO1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdyAqIDEuMTtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDQ4IDogY29tcGFjdCA/IDEyIDogMjI7XG5cbiAgICAvLyBSZXNlcnZlIGNsZWFuIGJvdHRvbSBzdHJpcCBmb3IgdGhlIGhvcml6b250YWwgSHVrdW0gcGxhcXVlIGJlbG93IHRoZSAyLXJvdyBwbGF5ZXIgaGFuZFxuICAgIGNvbnN0IGh1a3VtSCA9IGlzUG9ydHJhaXQgPyA0MiA6IGNvbXBhY3QgPyAzMiA6IDQ0O1xuICAgIGNvbnN0IGh1a3VtVyA9IGlzUG9ydHJhaXQgPyBNYXRoLm1pbigyMjAsIHcgLSAzMikgOiBjb21wYWN0ID8gMTkwIDogMjI4O1xuICAgIGNvbnN0IGh1a3VtQm90dG9tTWFyZ2luID0gaXNQb3J0cmFpdCA/IDE2IDogY29tcGFjdCA/IDUgOiAxMDtcbiAgICBjb25zdCBodWt1bUhhbmRHYXAgPSBpc1BvcnRyYWl0ID8gMTQgOiBjb21wYWN0ID8gNyA6IDEyO1xuICAgIGNvbnN0IGJvdHRvbUh1a3VtUmVzZXJ2ZSA9IGh1a3VtQm90dG9tTWFyZ2luICsgaHVrdW1IICsgaHVrdW1IYW5kR2FwO1xuXG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDIyMCwgaCAtIHRvcFNhZmUgLSBib3R0b21IdWt1bVJlc2VydmUpO1xuXG4gICAgY29uc3QgcGxheWVyQ2FyZFcgPSBNYXRoLm1heChcbiAgICAgIDU0LFxuICAgICAgTWF0aC5taW4oXG4gICAgICAgIDEwMCxcbiAgICAgICAgTWF0aC5taW4oXG4gICAgICAgICAgdyAqIChpc1BvcnRyYWl0ID8gMC4xOTUgOiAwLjEpLFxuICAgICAgICAgIHVzYWJsZUggKiAoaXNQb3J0cmFpdCA/IDAuMTkgOiBjb21wYWN0ID8gMC4xNzUgOiAwLjE2NSlcbiAgICAgICAgKVxuICAgICAgKVxuICAgICk7XG4gICAgY29uc3QgcGxheWVyQ2FyZEggPSBNYXRoLnJvdW5kKHBsYXllckNhcmRXICogMS40KTtcblxuICAgIGNvbnN0IHRyaWNrQ2FyZFcgPSBNYXRoLm1heChcbiAgICAgIDUyLFxuICAgICAgTWF0aC5taW4oXG4gICAgICAgIDk4LFxuICAgICAgICBNYXRoLm1pbihcbiAgICAgICAgICB3ICogKGlzUG9ydHJhaXQgPyAwLjE2NSA6IDAuMDk1KSxcbiAgICAgICAgICB1c2FibGVIICogKGlzUG9ydHJhaXQgPyAwLjE3IDogMC4xNilcbiAgICAgICAgKVxuICAgICAgKVxuICAgICk7XG4gICAgY29uc3QgdHJpY2tDYXJkSCA9IE1hdGgucm91bmQodHJpY2tDYXJkVyAqIDEuNCk7XG5cbiAgICBjb25zdCBzbWFsbENhcmRXID0gTWF0aC5yb3VuZChwbGF5ZXJDYXJkVyAqIChpc1BvcnRyYWl0ID8gMC41IDogMC41NCkpO1xuICAgIGNvbnN0IHNtYWxsQ2FyZEggPSBNYXRoLnJvdW5kKHBsYXllckNhcmRIICogKGlzUG9ydHJhaXQgPyAwLjUgOiAwLjU0KSk7XG5cbiAgICBjb25zdCBwaWxlQ2FyZFcgPSBNYXRoLnJvdW5kKHNtYWxsQ2FyZFcgKiAwLjg2KTtcbiAgICBjb25zdCBwaWxlQ2FyZEggPSBNYXRoLnJvdW5kKHNtYWxsQ2FyZEggKiAwLjg2KTtcblxuICAgIGNvbnN0IGNlbnRlclggPSB3ICogMC41O1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BTYWZlICsgdXNhYmxlSCAqIChpc1BvcnRyYWl0ID8gMC4zOSA6IDAuMzYpO1xuXG4gICAgY29uc3QgdHJpY2tPZmZzZXRYID0gTWF0aC5taW4odyAqIDAuMTUsIHRyaWNrQ2FyZFcgKiAwLjkpO1xuICAgIGNvbnN0IHRyaWNrT2Zmc2V0WSA9IE1hdGgubWluKHVzYWJsZUggKiAwLjA5NSwgdHJpY2tDYXJkSCAqIDAuMzgpO1xuXG4gICAgY29uc3Qgc2lkZU1hcmdpbiA9IE1hdGgubWF4KHNtYWxsQ2FyZEggKiAwLjUgKyA4LCB3ICogKGlzUG9ydHJhaXQgPyAwLjA4IDogMC4wNTUpKTtcblxuICAgIGNvbnN0IHNlYXRBbmNob3I6IFJlY29yZDxTZWF0SW5kZXgsIHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSB7XG4gICAgICAwOiB7IHg6IGNlbnRlclgsIHk6IGggLSBib3R0b21IdWt1bVJlc2VydmUgLSBwbGF5ZXJDYXJkSCAqIDAuNSB9LFxuICAgICAgMTogeyB4OiBzaWRlTWFyZ2luLCB5OiBjZW50ZXJZIH0sXG4gICAgICAyOiB7IHg6IGNlbnRlclgsIHk6IHRvcFNhZmUgKyBzbWFsbENhcmRIICogMC40NCArIChjb21wYWN0ID8gNCA6IDgpIH0sXG4gICAgICAzOiB7IHg6IHcgLSBzaWRlTWFyZ2luLCB5OiBjZW50ZXJZIH0sXG4gICAgfTtcblxuICAgIGNvbnN0IG9wcFN0ZXAgPSBjb21wYWN0ID8gOSA6IDEzO1xuICAgIGNvbnN0IHBhcnRuZXJIYWxmVyA9IDYgKiBvcHBTdGVwICsgc21hbGxDYXJkVyAqIDAuNTtcbiAgICBjb25zdCBzaWRlU3RlcCA9IG9wcFN0ZXAgKiAwLjg1O1xuICAgIGNvbnN0IHNpZGVGYW5IYWxmSCA9IE1hdGgubWluKDYgKiBzaWRlU3RlcCwgdXNhYmxlSCAqIDAuMTgpICsgc21hbGxDYXJkVyAqIDAuNTtcbiAgICBjb25zdCBwbGF5ZXJSb3dTdGVwWSA9IE1hdGgucm91bmQoXG4gICAgICBwbGF5ZXJDYXJkSCAqIChpc1BvcnRyYWl0ID8gMC41OCA6IGNvbXBhY3QgPyAwLjQ4IDogMC41MilcbiAgICApO1xuXG4gICAgLy8gQWx3YXlzLXZpc2libGUgSHVrdW0gaW5kaWNhdG9yIHBsYXF1ZSBjZW50ZXJlZCBjbGVhbmx5IGJlbG93IHRoZSBib3R0b20gcGxheWVyJ3MgMi1yb3cgaGFuZFxuICAgIGNvbnN0IGh1a3VtUG9zID0ge1xuICAgICAgeDogY2VudGVyWCxcbiAgICAgIHk6IGggLSBodWt1bUJvdHRvbU1hcmdpbiAtIGh1a3VtSCAqIDAuNSxcbiAgICAgIHc6IGh1a3VtVyxcbiAgICAgIGg6IGh1a3VtSCxcbiAgICB9O1xuXG4gICAgLy8gV29uLWhhbmQgc3RhY2tzIHBvc2l0aW9uZWQgZGlyZWN0bHkgaW4gZnJvbnQgb2YgZWFjaCByZXNwZWN0aXZlIHBsYXllclxuICAgIGNvbnN0IHdvblBpbGVQb3M6IFJlY29yZDxTZWF0SW5kZXgsIHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJvdDogbnVtYmVyIH0+ID0ge1xuICAgICAgLy8gU2VhdCAwIChZb3UsIEJvdHRvbSk6IGNsZWFubHkgY2xlYXIgb2YgdGhlIDItcm93IGhhbmRcbiAgICAgIDA6IGlzUG9ydHJhaXRcbiAgICAgICAgPyB7XG4gICAgICAgICAgICB4OiB3IC0gcGlsZUNhcmRXICogMC41IC0gMTgsXG4gICAgICAgICAgICB5OiBzZWF0QW5jaG9yWzBdLnkgLSBwbGF5ZXJSb3dTdGVwWSAtIHBsYXllckNhcmRIICogMC41IC0gcGlsZUNhcmRIICogMC41IC0gMTIsXG4gICAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgfVxuICAgICAgICA6IHtcbiAgICAgICAgICAgIHg6IE1hdGgubWluKHcgLSBwaWxlQ2FyZFcgKiAwLjUgLSAyMiwgY2VudGVyWCArIE1hdGgubWluKHcgKiAwLjM2LCBwbGF5ZXJDYXJkVyAqIDQuMCkpLFxuICAgICAgICAgICAgeTogc2VhdEFuY2hvclswXS55IC0gcGxheWVyUm93U3RlcFkgKiAwLjUsXG4gICAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgfSxcbiAgICAgIC8vIFNlYXQgMSAoUDIsIExlZnQpOiBkaXJlY3RseSBpbiBmcm9udCBvZiBQMidzIGhhbmQgKGlud2FyZCBpbiBsYW5kc2NhcGUsIGFib3ZlIGZhbiBpbiBuYXJyb3cgcG9ydHJhaXQpXG4gICAgICAxOiBpc1BvcnRyYWl0XG4gICAgICAgID8ge1xuICAgICAgICAgICAgeDogTWF0aC5tYXgocGlsZUNhcmRXICogMC41ICsgMTYsIHNpZGVNYXJnaW4gKyAxMCksXG4gICAgICAgICAgICB5OiBNYXRoLm1heChcbiAgICAgICAgICAgICAgdG9wU2FmZSArIHNtYWxsQ2FyZEggKyBwaWxlQ2FyZEggKiAwLjUgKyAxNCxcbiAgICAgICAgICAgICAgc2VhdEFuY2hvclsxXS55IC0gc2lkZUZhbkhhbGZIIC0gcGlsZUNhcmRIICogMC41IC0gMTJcbiAgICAgICAgICAgICksXG4gICAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgfVxuICAgICAgICA6IHtcbiAgICAgICAgICAgIHg6IHNpZGVNYXJnaW4gKyBzbWFsbENhcmRIICogMC41ICsgcGlsZUNhcmRIICogMC41ICsgKGNvbXBhY3QgPyAxNiA6IDI2KSxcbiAgICAgICAgICAgIHk6IGNlbnRlclksXG4gICAgICAgICAgICByb3Q6IE1hdGguUEkgKiAwLjUsXG4gICAgICAgICAgfSxcbiAgICAgIC8vIFNlYXQgMiAoUDMsIFRvcCk6IGRpcmVjdGx5IGJlc2lkZSBQMydzIGhhbmQgb24gdGhlIHJpZ2h0IChzeW1tZXRyaWMgd2l0aCBIdWt1bSBwbGFxdWUgb24gbGVmdClcbiAgICAgIDI6IHtcbiAgICAgICAgeDogTWF0aC5taW4oXG4gICAgICAgICAgdyAtIHBpbGVDYXJkVyAqIDAuNSAtIDE2LFxuICAgICAgICAgIGNlbnRlclggKyBwYXJ0bmVySGFsZlcgKyBwaWxlQ2FyZFcgKiAwLjUgKyAoaXNQb3J0cmFpdCA/IDE0IDogY29tcGFjdCA/IDE4IDogMjQpXG4gICAgICAgICksXG4gICAgICAgIHk6IHNlYXRBbmNob3JbMl0ueSArIHNtYWxsQ2FyZEggKiAwLjE2LFxuICAgICAgICByb3Q6IDAsXG4gICAgICB9LFxuICAgICAgLy8gU2VhdCAzIChQNCwgUmlnaHQpOiBkaXJlY3RseSBpbiBmcm9udCBvZiBQNCdzIGhhbmQgKG1pcnJvciBvZiBQMilcbiAgICAgIDM6IGlzUG9ydHJhaXRcbiAgICAgICAgPyB7XG4gICAgICAgICAgICB4OiBNYXRoLm1pbih3IC0gcGlsZUNhcmRXICogMC41IC0gMTYsIHcgLSBzaWRlTWFyZ2luIC0gMTApLFxuICAgICAgICAgICAgeTogTWF0aC5tYXgoXG4gICAgICAgICAgICAgIHRvcFNhZmUgKyBzbWFsbENhcmRIICsgcGlsZUNhcmRIICogMC41ICsgMTQsXG4gICAgICAgICAgICAgIHNlYXRBbmNob3JbM10ueSAtIHNpZGVGYW5IYWxmSCAtIHBpbGVDYXJkSCAqIDAuNSAtIDEyXG4gICAgICAgICAgICApLFxuICAgICAgICAgICAgcm90OiAwLFxuICAgICAgICAgIH1cbiAgICAgICAgOiB7XG4gICAgICAgICAgICB4OiB3IC0gKHNpZGVNYXJnaW4gKyBzbWFsbENhcmRIICogMC41ICsgcGlsZUNhcmRIICogMC41ICsgKGNvbXBhY3QgPyAxNiA6IDI2KSksXG4gICAgICAgICAgICB5OiBjZW50ZXJZLFxuICAgICAgICAgICAgcm90OiAtTWF0aC5QSSAqIDAuNSxcbiAgICAgICAgICB9LFxuICAgIH07XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICB0b3BTYWZlLFxuICAgICAgcGxheWVyQ2FyZFcsXG4gICAgICBwbGF5ZXJDYXJkSCxcbiAgICAgIHRyaWNrQ2FyZFcsXG4gICAgICB0cmlja0NhcmRILFxuICAgICAgc21hbGxDYXJkVyxcbiAgICAgIHNtYWxsQ2FyZEgsXG4gICAgICBwaWxlQ2FyZFcsXG4gICAgICBwaWxlQ2FyZEgsXG4gICAgICBjZW50ZXJYLFxuICAgICAgY2VudGVyWSxcbiAgICAgIGNvbXBhY3QsXG4gICAgICBpc1BvcnRyYWl0LFxuICAgICAgc2VhdEFuY2hvcixcbiAgICAgIGh1a3VtUG9zLFxuICAgICAgdHJpY2tTbG90OiB7XG4gICAgICAgIDA6IHsgeDogY2VudGVyWCwgeTogY2VudGVyWSArIHRyaWNrT2Zmc2V0WSwgcm90OiAtMC4wMiB9LFxuICAgICAgICAxOiB7IHg6IGNlbnRlclggLSB0cmlja09mZnNldFgsIHk6IGNlbnRlclksIHJvdDogMC4wNSB9LFxuICAgICAgICAyOiB7IHg6IGNlbnRlclgsIHk6IGNlbnRlclkgLSB0cmlja09mZnNldFksIHJvdDogMC4wMiB9LFxuICAgICAgICAzOiB7IHg6IGNlbnRlclggKyB0cmlja09mZnNldFgsIHk6IGNlbnRlclksIHJvdDogLTAuMDUgfSxcbiAgICAgIH0sXG4gICAgICB3b25QaWxlUG9zLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFBsYXllclJvd1N0ZXBZKCk6IG51bWJlciB7XG4gICAgY29uc3QgeyBwbGF5ZXJDYXJkSCwgaXNQb3J0cmFpdCwgY29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgcmV0dXJuIE1hdGgucm91bmQocGxheWVyQ2FyZEggKiAoaXNQb3J0cmFpdCA/IDAuNTggOiBjb21wYWN0ID8gMC40OCA6IDAuNTIpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxheWVyQ2FyZFRhcmdldChcbiAgICBpbmRleDogbnVtYmVyLFxuICAgIHRvdGFsOiBudW1iZXIsXG4gICAgY2FyZDogQ2FyZCxcbiAgICBpc015VHVybjogYm9vbGVhbixcbiAgICBsZWdhbDogYm9vbGVhblxuICApOiBIYW5kQ2FyZFZpc3VhbCB7XG4gICAgY29uc3QgeyB3LCBwbGF5ZXJDYXJkVywgcGxheWVyQ2FyZEgsIHNlYXRBbmNob3IsIGNvbXBhY3QsIGlzUG9ydHJhaXQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHVzZVR3b1Jvd3MgPSB0b3RhbCA+IDc7XG4gICAgY29uc3QgdG9wQ291bnQgPSB1c2VUd29Sb3dzID8gTWF0aC5jZWlsKHRvdGFsIC8gMikgOiAwO1xuICAgIGNvbnN0IGlzVG9wUm93ID0gdXNlVHdvUm93cyAmJiBpbmRleCA8IHRvcENvdW50O1xuICAgIGNvbnN0IHJvd0luZGV4ID0gaXNUb3BSb3cgPyBpbmRleCA6IGluZGV4IC0gdG9wQ291bnQ7XG4gICAgY29uc3Qgcm93Q291bnQgPSB1c2VUd29Sb3dzID8gKGlzVG9wUm93ID8gdG9wQ291bnQgOiB0b3RhbCAtIHRvcENvdW50KSA6IHRvdGFsO1xuXG4gICAgY29uc3QgaG9yaXpvbnRhbFBhZCA9IGlzUG9ydHJhaXQgPyAxOCA6IGNvbXBhY3QgPyAyOCA6IDExMDtcbiAgICBjb25zdCBtYXhGYW5XaWR0aCA9IE1hdGgubWluKHcgLSBob3Jpem9udGFsUGFkLCBwbGF5ZXJDYXJkVyAqIDYuOCk7XG4gICAgY29uc3QgaWRlYWxTdGVwID0gcGxheWVyQ2FyZFcgKiAoaXNQb3J0cmFpdCA/IDAuNzIgOiAwLjgyKTtcbiAgICBjb25zdCBzdGVwID1cbiAgICAgIHJvd0NvdW50ID4gMSA/IE1hdGgubWluKGlkZWFsU3RlcCwgKG1heEZhbldpZHRoIC0gcGxheWVyQ2FyZFcpIC8gKHJvd0NvdW50IC0gMSkpIDogMDtcbiAgICBjb25zdCB0b3RhbFcgPSBzdGVwICogKHJvd0NvdW50IC0gMSk7XG4gICAgY29uc3Qgc3RhcnRYID0gc2VhdEFuY2hvclswXS54IC0gdG90YWxXICogMC41O1xuICAgIGNvbnN0IHJvd1N0ZXBZID0gdGhpcy5nZXRQbGF5ZXJSb3dTdGVwWSgpO1xuICAgIGNvbnN0IGJhc2VZID0gaXNUb3BSb3cgPyBzZWF0QW5jaG9yWzBdLnkgLSByb3dTdGVwWSA6IHNlYXRBbmNob3JbMF0ueTtcblxuICAgIGNvbnN0IG5vcm0gPSByb3dDb3VudCA+IDEgPyAocm93SW5kZXggLyAocm93Q291bnQgLSAxKSkgKiAyIC0gMSA6IDA7XG4gICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQ2FyZElkID09PSBjYXJkLmlkO1xuXG4gICAgY29uc3QgeCA9IHN0YXJ0WCArIHJvd0luZGV4ICogc3RlcDtcbiAgICBjb25zdCBhcmNoWSA9IG5vcm0gKiBub3JtICogKGNvbXBhY3QgPyA0IDogNyk7XG4gICAgbGV0IHkgPSBiYXNlWSArIGFyY2hZO1xuICAgIGNvbnN0IHJvdCA9IG5vcm0gKiAoY29tcGFjdCA/IDAuMDM1IDogMC4wNSk7XG4gICAgbGV0IHNjYWxlID0gMTtcblxuICAgIGlmIChpc015VHVybiAmJiBsZWdhbCkge1xuICAgICAgeSAtPSBpc0hvdmVyZWQgPyAxNCA6IDY7XG4gICAgICBpZiAoaXNIb3ZlcmVkKSBzY2FsZSA9IDEuMDM7XG4gICAgfSBlbHNlIGlmIChpc0hvdmVyZWQgJiYgIWlzTXlUdXJuKSB7XG4gICAgICB5IC09IDY7XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgeCwgeSwgcm90LCBzY2FsZSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzbmFwSGFuZENhcmRWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmQgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2RlYWxpbmcnXG4gICAgICAgID8gdGhpcy5oYW5kc1swXS5zbGljZSgwLCB0aGlzLmRlYWx0Q291bnRzWzBdKVxuICAgICAgICA6IHRoaXMuaGFuZHNbMF07XG4gICAgY29uc3QgaXNNeVR1cm4gPSB0aGlzLnBoYXNlID09PSAnYXdhaXRpbmdfcGxheScgJiYgdGhpcy5jdXJyZW50VHVybiA9PT0gMDtcbiAgICBjb25zdCBsZWFkU3VpdCA9IHRoaXMudHJpY2subGVuZ3RoID4gMCA/IHRoaXMudHJpY2tbMF0uY2FyZC5zdWl0IDogbnVsbDtcblxuICAgIHRoaXMuaGFuZENhcmRWaXN1YWxzLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoYW5kLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYXJkID0gaGFuZFtpXTtcbiAgICAgIGNvbnN0IGxlZ2FsID0gaXNNeVR1cm4gPyBpc0xlZ2FsUGxheShjYXJkLCBoYW5kLCBsZWFkU3VpdCkgOiB0cnVlO1xuICAgICAgdGhpcy5oYW5kQ2FyZFZpc3VhbHMuc2V0KFxuICAgICAgICBjYXJkLmlkLFxuICAgICAgICB0aGlzLmdldFBsYXllckNhcmRUYXJnZXQoaSwgaGFuZC5sZW5ndGgsIGNhcmQsIGlzTXlUdXJuLCBsZWdhbClcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXJIYW5kVmlzdWFscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZCA9XG4gICAgICB0aGlzLnBoYXNlID09PSAnZGVhbGluZydcbiAgICAgICAgPyB0aGlzLmhhbmRzWzBdLnNsaWNlKDAsIHRoaXMuZGVhbHRDb3VudHNbMF0pXG4gICAgICAgIDogdGhpcy5oYW5kc1swXTtcbiAgICBjb25zdCBpc015VHVybiA9IHRoaXMucGhhc2UgPT09ICdhd2FpdGluZ19wbGF5JyAmJiB0aGlzLmN1cnJlbnRUdXJuID09PSAwO1xuICAgIGNvbnN0IGxlYWRTdWl0ID0gdGhpcy50cmljay5sZW5ndGggPiAwID8gdGhpcy50cmlja1swXS5jYXJkLnN1aXQgOiBudWxsO1xuXG4gICAgY29uc3Qgc21vb3RoID0gMSAtIE1hdGguZXhwKC0xNiAqIGR0KTtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaGFuZC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2FyZCA9IGhhbmRbaV07XG4gICAgICBhY3RpdmVJZHMuYWRkKGNhcmQuaWQpO1xuXG4gICAgICBjb25zdCBsZWdhbCA9IGlzTXlUdXJuID8gaXNMZWdhbFBsYXkoY2FyZCwgaGFuZCwgbGVhZFN1aXQpIDogdHJ1ZTtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0UGxheWVyQ2FyZFRhcmdldChpLCBoYW5kLmxlbmd0aCwgY2FyZCwgaXNNeVR1cm4sIGxlZ2FsKTtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuaGFuZENhcmRWaXN1YWxzLmdldChjYXJkLmlkKTtcbiAgICAgIGlmICghY3VyKSB7XG4gICAgICAgIHRoaXMuaGFuZENhcmRWaXN1YWxzLnNldChjYXJkLmlkLCB7IC4uLnRhcmdldCB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN1ci54ICs9ICh0YXJnZXQueCAtIGN1ci54KSAqIHNtb290aDtcbiAgICAgICAgY3VyLnkgKz0gKHRhcmdldC55IC0gY3VyLnkpICogc21vb3RoO1xuICAgICAgICBjdXIucm90ICs9ICh0YXJnZXQucm90IC0gY3VyLnJvdCkgKiBzbW9vdGg7XG4gICAgICAgIGN1ci5zY2FsZSArPSAodGFyZ2V0LnNjYWxlIC0gY3VyLnNjYWxlKSAqIHNtb290aDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIHRoaXMuaGFuZENhcmRWaXN1YWxzLmtleXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB0aGlzLmhhbmRDYXJkVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1JvdW5kKHJlc2V0Um91bmRDb3VudGVyID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAocmVzZXRSb3VuZENvdW50ZXIpIHtcbiAgICAgIHRoaXMucm91bmROdW1iZXIgPSAxO1xuICAgICAgdGhpcy5yb3VuZFN0YXJ0ZXIgPSAwO1xuICAgIH1cblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZG9tLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmRvbS5yb3VuZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICB0aGlzLnRlYW1BSGFuZHMgPSAwO1xuICAgIHRoaXMudGVhbUJIYW5kcyA9IDA7XG4gICAgdGhpcy5zZWF0V29uSGFuZHMgPSBbMCwgMCwgMCwgMF07XG4gICAgdGhpcy5kaXNwbGF5ZWRTZWF0V29uSGFuZHMgPSBbMCwgMCwgMCwgMF07XG4gICAgdGhpcy5oYW5kTnVtYmVyID0gMTtcbiAgICB0aGlzLnRyaWNrID0gW107XG4gICAgdGhpcy50cmlja1dpbm5lclNlYXQgPSBudWxsO1xuICAgIHRoaXMucm91bmRXaW5uZXIgPSBudWxsO1xuICAgIHRoaXMucGxheWVkQ2FyZElkcy5jbGVhcigpO1xuICAgIHRoaXMuZmx5aW5nQ2FyZHMgPSBbXTtcbiAgICB0aGlzLmhhbmRDYXJkVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJbmRleCA9IC0xO1xuICAgIHRoaXMudHJpY2tSZXNvbHZlRWxhcHNlZCA9IDA7XG5cbiAgICBjb25zdCBkZWNrID0gc2h1ZmZsZURlY2soY3JlYXRlRGVjaygpKTtcbiAgICB0aGlzLnRydW1wSW5kaWNhdG9yQ2FyZCA9IGRlY2tbNTFdO1xuICAgIHRoaXMuaHVrdW1TdWl0ID0gdGhpcy50cnVtcEluZGljYXRvckNhcmQuc3VpdDtcblxuICAgIGNvbnN0IHJhd0hhbmRzOiBbQ2FyZFtdLCBDYXJkW10sIENhcmRbXSwgQ2FyZFtdXSA9IFtbXSwgW10sIFtdLCBbXV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1MjsgaSsrKSB7XG4gICAgICByYXdIYW5kc1tpICUgNF0ucHVzaChkZWNrW2ldKTtcbiAgICB9XG5cbiAgICB0aGlzLmhhbmRzID0gW1xuICAgICAgc29ydEhhbmQocmF3SGFuZHNbMF0sIHRoaXMuaHVrdW1TdWl0KSxcbiAgICAgIHNvcnRIYW5kKHJhd0hhbmRzWzFdLCB0aGlzLmh1a3VtU3VpdCksXG4gICAgICBzb3J0SGFuZChyYXdIYW5kc1syXSwgdGhpcy5odWt1bVN1aXQpLFxuICAgICAgc29ydEhhbmQocmF3SGFuZHNbM10sIHRoaXMuaHVrdW1TdWl0KSxcbiAgICBdO1xuICAgIHRoaXMuZGVhbHRDb3VudHMgPSBbMCwgMCwgMCwgMF07XG5cbiAgICBjb25zdCB7IGNlbnRlclgsIGNlbnRlclksIHNlYXRBbmNob3IsIHNtYWxsQ2FyZFcsIHNtYWxsQ2FyZEgsIHBsYXllckNhcmRXLCBjb21wYWN0IH0gPVxuICAgICAgdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgb3BwU3RlcCA9IGNvbXBhY3QgPyA5IDogMTM7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDUyOyBpKyspIHtcbiAgICAgIGNvbnN0IHNlYXQgPSAoaSAlIDQpIGFzIFNlYXRJbmRleDtcbiAgICAgIGNvbnN0IGNhcmRPcmRlckluU2VhdCA9IE1hdGguZmxvb3IoaSAvIDQpO1xuICAgICAgY29uc3QgYW5jaG9yID0gc2VhdEFuY2hvcltzZWF0XTtcbiAgICAgIGxldCBlbmRYID0gYW5jaG9yLng7XG4gICAgICBsZXQgZW5kWSA9IGFuY2hvci55O1xuICAgICAgbGV0IGVuZFJvdCA9IDA7XG4gICAgICBsZXQgZW5kU2NhbGUgPSAxO1xuXG4gICAgICBpZiAoc2VhdCA9PT0gMCkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFBsYXllckNhcmRUYXJnZXQoXG4gICAgICAgICAgY2FyZE9yZGVySW5TZWF0LFxuICAgICAgICAgIDEzLFxuICAgICAgICAgIHRoaXMuaGFuZHNbMF1bY2FyZE9yZGVySW5TZWF0XSxcbiAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICB0cnVlXG4gICAgICAgICk7XG4gICAgICAgIGVuZFggPSB0YXJnZXQueDtcbiAgICAgICAgZW5kWSA9IHRhcmdldC55O1xuICAgICAgICBlbmRSb3QgPSB0YXJnZXQucm90O1xuICAgICAgICBlbmRTY2FsZSA9IHBsYXllckNhcmRXIC8gc21hbGxDYXJkVztcbiAgICAgIH0gZWxzZSBpZiAoc2VhdCA9PT0gMikge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBjYXJkT3JkZXJJblNlYXQgLSA2O1xuICAgICAgICBlbmRYID0gYW5jaG9yLnggKyBvZmZzZXQgKiBvcHBTdGVwO1xuICAgICAgICBlbmRZID0gYW5jaG9yLnk7XG4gICAgICAgIGVuZFJvdCA9IG9mZnNldCAqIDAuMDI1O1xuICAgICAgfSBlbHNlIGlmIChzZWF0ID09PSAxKSB7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IGNhcmRPcmRlckluU2VhdCAtIDY7XG4gICAgICAgIGVuZFggPSBhbmNob3IueDtcbiAgICAgICAgZW5kWSA9IGFuY2hvci55ICsgb2Zmc2V0ICogKG9wcFN0ZXAgKiAwLjg1KTtcbiAgICAgICAgZW5kUm90ID0gTWF0aC5QSSAqIDAuNSArIG9mZnNldCAqIDAuMDI7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBjYXJkT3JkZXJJblNlYXQgLSA2O1xuICAgICAgICBlbmRYID0gYW5jaG9yLng7XG4gICAgICAgIGVuZFkgPSBhbmNob3IueSArIG9mZnNldCAqIChvcHBTdGVwICogMC44NSk7XG4gICAgICAgIGVuZFJvdCA9IC1NYXRoLlBJICogMC41IC0gb2Zmc2V0ICogMC4wMjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGVhbHRDYXJkRm9yU2VhdDAgPSBzZWF0ID09PSAwID8gdGhpcy5oYW5kc1swXVtjYXJkT3JkZXJJblNlYXRdIDogZGVja1tpXTtcblxuICAgICAgdGhpcy5mbHlpbmdDYXJkcy5wdXNoKHtcbiAgICAgICAgY2FyZDogZGVhbHRDYXJkRm9yU2VhdDAsXG4gICAgICAgIGZhY2VVcDogZmFsc2UsXG4gICAgICAgIGJhc2VXOiBzbWFsbENhcmRXLFxuICAgICAgICBiYXNlSDogc21hbGxDYXJkSCxcbiAgICAgICAgc3RhcnRYOiBjZW50ZXJYLFxuICAgICAgICBzdGFydFk6IGNlbnRlclksXG4gICAgICAgIHN0YXJ0Um90OiAwLFxuICAgICAgICBzdGFydFNjYWxlOiAxLFxuICAgICAgICBlbmRYLFxuICAgICAgICBlbmRZLFxuICAgICAgICBlbmRSb3QsXG4gICAgICAgIGVuZFNjYWxlLFxuICAgICAgICBhcmNIZWlnaHQ6IGNvbXBhY3QgPyAxNCA6IDIyLFxuICAgICAgICBlYXNpbmc6ICdvdXRRdWFydCcsXG4gICAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAwLjI0LFxuICAgICAgICBkZWxheTogaSAqIDAuMDE3LFxuICAgICAgICBhcnJpdmVkOiBmYWxzZSxcbiAgICAgICAgb25BcnJpdmU6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLmRlYWx0Q291bnRzW3NlYXRdID0gTWF0aC5taW4oMTMsIHRoaXMuZGVhbHRDb3VudHNbc2VhdF0gKyAxKTtcbiAgICAgICAgICBpZiAoc2VhdCA9PT0gMCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kQ2FyZFZpc3VhbHMuc2V0KGRlYWx0Q2FyZEZvclNlYXQwLmlkLCB7XG4gICAgICAgICAgICAgIHg6IGVuZFgsXG4gICAgICAgICAgICAgIHk6IGVuZFksXG4gICAgICAgICAgICAgIHJvdDogZW5kUm90LFxuICAgICAgICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoaSAlIDQgPT09IDApIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2FyZF9kZWFsJywgMC4wOCk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdkZWFsaW5nJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAxLjI7XG4gICAgdGhpcy5jdXJyZW50VHVybiA9IHRoaXMucm91bmRTdGFydGVyO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIdW1hbkNhcmRDbGljayhjYXJkOiBDYXJkKTogdm9pZCB7XG4gICAgY29uc3QgbGVhZFN1aXQgPSB0aGlzLnRyaWNrLmxlbmd0aCA+IDAgPyB0aGlzLnRyaWNrWzBdLmNhcmQuc3VpdCA6IG51bGw7XG4gICAgaWYgKCFpc0xlZ2FsUGxheShjYXJkLCB0aGlzLmhhbmRzWzBdLCBsZWFkU3VpdCkpIHtcbiAgICAgIHRoaXMuc2hha2VDYXJkSWQgPSBjYXJkLmlkO1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gMC4zMjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW52YWxpZCcpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGxheUNhcmQoMCwgY2FyZCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlDYXJkKHNlYXQ6IFNlYXRJbmRleCwgY2FyZDogQ2FyZCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmQgPSB0aGlzLmhhbmRzW3NlYXRdO1xuICAgIGNvbnN0IGlkeCA9IGhhbmQuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSBjYXJkLmlkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB0cmlja0NhcmRXLCB0cmlja0NhcmRILCBwbGF5ZXJDYXJkVywgc21hbGxDYXJkVywgY29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgbGV0IHN0YXJ0WCA9IHRoaXMubGF5b3V0LnNlYXRBbmNob3Jbc2VhdF0ueDtcbiAgICBsZXQgc3RhcnRZID0gdGhpcy5sYXlvdXQuc2VhdEFuY2hvcltzZWF0XS55O1xuICAgIGxldCBzdGFydFJvdCA9IHNlYXQgPT09IDEgPyBNYXRoLlBJICogMC41IDogc2VhdCA9PT0gMyA/IC1NYXRoLlBJICogMC41IDogMDtcbiAgICBsZXQgc3RhcnRTY2FsZSA9IHNtYWxsQ2FyZFcgLyB0cmlja0NhcmRXO1xuXG4gICAgaWYgKHNlYXQgPT09IDApIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuaGFuZENhcmRWaXN1YWxzLmdldChjYXJkLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgc3RhcnRYID0gdmlzLng7XG4gICAgICAgIHN0YXJ0WSA9IHZpcy55O1xuICAgICAgICBzdGFydFJvdCA9IHZpcy5yb3Q7XG4gICAgICAgIHN0YXJ0U2NhbGUgPSAocGxheWVyQ2FyZFcgLyB0cmlja0NhcmRXKSAqIHZpcy5zY2FsZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMucGxheWVySGl0UmVjdHMuZmluZCgocikgPT4gci5jYXJkLmlkID09PSBjYXJkLmlkKTtcbiAgICAgICAgaWYgKGhpdCkge1xuICAgICAgICAgIHN0YXJ0WCA9IGhpdC5jeDtcbiAgICAgICAgICBzdGFydFkgPSBoaXQuY3k7XG4gICAgICAgICAgc3RhcnRSb3QgPSBoaXQucm90O1xuICAgICAgICAgIHN0YXJ0U2NhbGUgPSBwbGF5ZXJDYXJkVyAvIHRyaWNrQ2FyZFc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBoYW5kLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMucGxheWVkQ2FyZElkcy5hZGQoY2FyZC5pZCk7XG4gICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZEluZGV4ID0gLTE7XG5cbiAgICBjb25zdCBzbG90ID0gdGhpcy5sYXlvdXQudHJpY2tTbG90W3NlYXRdO1xuICAgIGNvbnN0IGlzVHJ1bXBQbGF5ID1cbiAgICAgIHRoaXMuaHVrdW1TdWl0ICE9PSBudWxsICYmXG4gICAgICBjYXJkLnN1aXQgPT09IHRoaXMuaHVrdW1TdWl0ICYmXG4gICAgICB0aGlzLnRyaWNrLmxlbmd0aCA+IDAgJiZcbiAgICAgIHRoaXMudHJpY2tbMF0uY2FyZC5zdWl0ICE9PSB0aGlzLmh1a3VtU3VpdDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeChpc1RydW1wUGxheSA/ICd0cnVtcF9wbGF5JyA6ICdjYXJkX3BsYXknLCAwLjA1KTtcbiAgICBpZiAoc2VhdCA9PT0gMCAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTApO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHBsYXlFbnRyeTogVHJpY2tQbGF5ID0geyBzZWF0LCBjYXJkIH07XG5cbiAgICB0aGlzLmZseWluZ0NhcmRzLnB1c2goe1xuICAgICAgY2FyZCxcbiAgICAgIGZhY2VVcDogdHJ1ZSxcbiAgICAgIGJhc2VXOiB0cmlja0NhcmRXLFxuICAgICAgYmFzZUg6IHRyaWNrQ2FyZEgsXG4gICAgICBzdGFydFgsXG4gICAgICBzdGFydFksXG4gICAgICBzdGFydFJvdCxcbiAgICAgIHN0YXJ0U2NhbGUsXG4gICAgICBlbmRYOiBzbG90LngsXG4gICAgICBlbmRZOiBzbG90LnksXG4gICAgICBlbmRSb3Q6IHNsb3Qucm90LFxuICAgICAgZW5kU2NhbGU6IDEsXG4gICAgICBhcmNIZWlnaHQ6IGNvbXBhY3QgPyAxOCA6IDI4LFxuICAgICAgZWFzaW5nOiAnb3V0UXVhcnQnLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjI4LFxuICAgICAgZGVsYXk6IDAsXG4gICAgICBhcnJpdmVkOiBmYWxzZSxcbiAgICAgIG9uQXJyaXZlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudHJpY2sucHVzaChwbGF5RW50cnkpO1xuICAgICAgICB0aGlzLm9uQ2FyZEFycml2ZWRJblRyaWNrKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMudHJpY2subGVuZ3RoICsgMSA8IDQpIHtcbiAgICAgIHRoaXMuY3VycmVudFR1cm4gPSBuZXh0U2VhdChzZWF0KTtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRUdXJuICE9PSAwKSB7XG4gICAgICAgIHRoaXMuYWlUaGlua1RpbWVyID0gMC40NDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waGFzZSA9ICd0cmlja19yZXNvbHZlJztcbiAgICAgIHRoaXMucGhhc2VUaW1lciA9IDk5O1xuICAgICAgdGhpcy50cmlja1Jlc29sdmVFbGFwc2VkID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQ2FyZEFycml2ZWRJblRyaWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRyaWNrLmxlbmd0aCA8IDQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3aW5uZXIgPSBldmFsdWF0ZVRyaWNrV2lubmVyKHRoaXMudHJpY2ssIHRoaXMuaHVrdW1TdWl0ISk7XG4gICAgaWYgKCF3aW5uZXIpIHJldHVybjtcblxuICAgIHRoaXMudHJpY2tXaW5uZXJTZWF0ID0gd2lubmVyLnNlYXQ7XG4gICAgdGhpcy5zZWF0V29uSGFuZHNbd2lubmVyLnNlYXRdICs9IDE7XG4gICAgY29uc3Qgd2lubmluZ1RlYW0gPSBzZWF0VG9UZWFtKHdpbm5lci5zZWF0KTtcblxuICAgIGlmICh3aW5uaW5nVGVhbSA9PT0gJ0EnKSB7XG4gICAgICB0aGlzLnRlYW1BSGFuZHMgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHJpY2tfd2luJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVhbUJIYW5kcyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0cmlja19sb3NlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICd0cmlja19yZXNvbHZlJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjc4O1xuICAgIHRoaXMudHJpY2tSZXNvbHZlRWxhcHNlZCA9IDA7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VHJpY2tDb2xsZWN0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHdpbm5lclNlYXQgPSB0aGlzLnRyaWNrV2lubmVyU2VhdCA/PyAwO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMubGF5b3V0LndvblBpbGVQb3Nbd2lubmVyU2VhdF07XG4gICAgY29uc3QgeyB0cmlja0NhcmRXLCB0cmlja0NhcmRILCBwaWxlQ2FyZFcsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGVuZFNjYWxlID0gcGlsZUNhcmRXIC8gdHJpY2tDYXJkVztcblxuICAgIGNvbnN0IGNvbGxlY3RlZCA9IFsuLi50aGlzLnRyaWNrXTtcbiAgICB0aGlzLnRyaWNrID0gW107XG5cbiAgICBjb25zdCBsYXN0SWR4ID0gY29sbGVjdGVkLmxlbmd0aCAtIDE7XG4gICAgY29sbGVjdGVkLmZvckVhY2goKHBsYXksIGkpID0+IHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLmxheW91dC50cmlja1Nsb3RbcGxheS5zZWF0XTtcbiAgICAgIHRoaXMuZmx5aW5nQ2FyZHMucHVzaCh7XG4gICAgICAgIGNhcmQ6IHBsYXkuY2FyZCxcbiAgICAgICAgZmFjZVVwOiB0cnVlLFxuICAgICAgICBmbGlwVG9CYWNrOiB0cnVlLFxuICAgICAgICBiYXNlVzogdHJpY2tDYXJkVyxcbiAgICAgICAgYmFzZUg6IHRyaWNrQ2FyZEgsXG4gICAgICAgIHN0YXJ0WDogc2xvdC54LFxuICAgICAgICBzdGFydFk6IHNsb3QueSxcbiAgICAgICAgc3RhcnRSb3Q6IHNsb3Qucm90LFxuICAgICAgICBzdGFydFNjYWxlOiAxLFxuICAgICAgICBlbmRYOiB0YXJnZXQueCxcbiAgICAgICAgZW5kWTogdGFyZ2V0LnksXG4gICAgICAgIGVuZFJvdDogdGFyZ2V0LnJvdCArIChpIC0gMS41KSAqIDAuMDUsXG4gICAgICAgIGVuZFNjYWxlLFxuICAgICAgICBhcmNIZWlnaHQ6IGNvbXBhY3QgPyAxNiA6IDI0LFxuICAgICAgICBlYXNpbmc6ICdpbk91dEN1YmljJyxcbiAgICAgICAgZWxhcHNlZDogMCxcbiAgICAgICAgZHVyYXRpb246IDAuNDIsXG4gICAgICAgIGRlbGF5OiBpICogMC4wMzIsXG4gICAgICAgIGFycml2ZWQ6IGZhbHNlLFxuICAgICAgICBvbkFycml2ZTpcbiAgICAgICAgICBpID09PSBsYXN0SWR4XG4gICAgICAgICAgICA/ICgpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLmRpc3BsYXllZFNlYXRXb25IYW5kc1t3aW5uZXJTZWF0XSA9IHRoaXMuc2VhdFdvbkhhbmRzW3dpbm5lclNlYXRdO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICA6IHVuZGVmaW5lZCxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5waGFzZSA9ICd0cmlja19jb2xsZWN0JztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjU2O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hIYW5kQW5kQ29udGludWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaGFuZE51bWJlciA+PSAxMykge1xuICAgICAgdGhpcy5jb21wbGV0ZVJvdW5kKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5oYW5kTnVtYmVyICs9IDE7XG4gICAgdGhpcy5jdXJyZW50VHVybiA9IHRoaXMudHJpY2tXaW5uZXJTZWF0ID8/IDA7XG4gICAgdGhpcy50cmlja1dpbm5lclNlYXQgPSBudWxsO1xuICAgIHRoaXMucGhhc2UgPSAnYXdhaXRpbmdfcGxheSc7XG4gICAgaWYgKHRoaXMuY3VycmVudFR1cm4gIT09IDApIHtcbiAgICAgIHRoaXMuYWlUaGlua1RpbWVyID0gMC40ODtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlUm91bmQoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdyb3VuZF9vdmVyJztcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5yb3VuZFdpbm5lciA9IHRoaXMudGVhbUFIYW5kcyA+PSA3ID8gJ0EnIDogJ0InO1xuXG4gICAgdGhpcy5zYXZlRGF0YS5yb3VuZHNQbGF5ZWQgKz0gMTtcbiAgICBpZiAodGhpcy5yb3VuZFdpbm5lciA9PT0gJ0EnKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnRlYW1BV2lucyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyb3VuZF93aW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zYXZlRGF0YS50ZWFtQldpbnMgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncm91bmRfbG9zZScpO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIGNvbnN0IGlzVGVhbUFXaW4gPSB0aGlzLnJvdW5kV2lubmVyID09PSAnQSc7XG4gICAgdGhpcy5kb20ucm91bmRUaXRsZS50ZXh0Q29udGVudCA9IGlzVGVhbUFXaW4gPyAnWW91IHdvbicgOiAnT3Bwb25lbnQgd29uJztcbiAgICB0aGlzLmRvbS5yb3VuZFRpdGxlLmNsYXNzTmFtZSA9IGlzVGVhbUFXaW4gPyAnbW9kYWwtdGl0bGUgd2luJyA6ICdtb2RhbC10aXRsZSBsb3NlJztcbiAgICB0aGlzLmRvbS5yb3VuZFN1YnRpdGxlLnRleHRDb250ZW50ID0gaXNUZWFtQVdpblxuICAgICAgPyBgWW91ICYgUGxheWVyIDMgd29uICR7dGhpcy50ZWFtQUhhbmRzfSBvZiAxMyBoYW5kcy5gXG4gICAgICA6IGBPcHBvbmVudHMgd29uICR7dGhpcy50ZWFtQkhhbmRzfSBvZiAxMyBoYW5kcy5gO1xuICAgIHRoaXMuZG9tLnJvdW5kSGFuZHNBLnRleHRDb250ZW50ID0gYCR7dGhpcy50ZWFtQUhhbmRzfSBIYW5kc2A7XG4gICAgdGhpcy5kb20ucm91bmRIYW5kc0IudGV4dENvbnRlbnQgPSBgJHt0aGlzLnRlYW1CSGFuZHN9IEhhbmRzYDtcbiAgICB0aGlzLnVwZGF0ZVJlY29yZERpc3BsYXlzKCk7XG4gICAgdGhpcy5kb20ucm91bmRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuc2hha2VUaW1lciA9PT0gMCkgdGhpcy5zaGFrZUNhcmRJZCA9IG51bGw7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmx5aW5nQ2FyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZjID0gdGhpcy5mbHlpbmdDYXJkc1tpXTtcbiAgICAgIGlmIChmYy5kZWxheSA+IDApIHtcbiAgICAgICAgZmMuZGVsYXkgLT0gZHQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZmMuZWxhcHNlZCArPSBkdDtcbiAgICAgIGlmIChmYy5lbGFwc2VkID49IGZjLmR1cmF0aW9uKSB7XG4gICAgICAgIGlmICghZmMuYXJyaXZlZCkge1xuICAgICAgICAgIGZjLmFycml2ZWQgPSB0cnVlO1xuICAgICAgICAgIGZjLm9uQXJyaXZlPy4oKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmZseWluZ0NhcmRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy51cGRhdGVQbGF5ZXJIYW5kVmlzdWFscyhkdCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RlYWxpbmcnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDAgJiYgdGhpcy5mbHlpbmdDYXJkcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgdGhpcy5kZWFsdENvdW50cyA9IFsxMywgMTMsIDEzLCAxM107XG4gICAgICAgIHRoaXMucGhhc2UgPSAndHJ1bXBfcmV2ZWFsJztcbiAgICAgICAgdGhpcy5waGFzZVRpbWVyID0gMS4xNTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0cnVtcF9wbGF5Jyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHJ1bXBfcmV2ZWFsJykge1xuICAgICAgdGhpcy5waGFzZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYXdhaXRpbmdfcGxheSc7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRUdXJuICE9PSAwKSB7XG4gICAgICAgICAgdGhpcy5haVRoaW5rVGltZXIgPSAwLjQ1O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYXdhaXRpbmdfcGxheScpIHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRUdXJuICE9PSAwICYmIHRoaXMuZmx5aW5nQ2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuYWlUaGlua1RpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5haVRoaW5rVGltZXIgPD0gMCkge1xuICAgICAgICAgIGNvbnN0IHNlYXQgPSB0aGlzLmN1cnJlbnRUdXJuO1xuICAgICAgICAgIGNvbnN0IGhhbmQgPSB0aGlzLmhhbmRzW3NlYXRdO1xuICAgICAgICAgIGlmIChoYW5kLmxlbmd0aCA+IDAgJiYgdGhpcy5odWt1bVN1aXQpIHtcbiAgICAgICAgICAgIGNvbnN0IGNob3NlbiA9IGNob29zZUFpQ2FyZChcbiAgICAgICAgICAgICAgc2VhdCxcbiAgICAgICAgICAgICAgaGFuZCxcbiAgICAgICAgICAgICAgdGhpcy50cmljayxcbiAgICAgICAgICAgICAgdGhpcy5odWt1bVN1aXQsXG4gICAgICAgICAgICAgIHRoaXMucGxheWVkQ2FyZElkc1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHRoaXMucGxheUNhcmQoc2VhdCwgY2hvc2VuKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0cmlja19yZXNvbHZlJykge1xuICAgICAgaWYgKHRoaXMuZmx5aW5nQ2FyZHMubGVuZ3RoID09PSAwICYmIHRoaXMudHJpY2subGVuZ3RoID09PSA0KSB7XG4gICAgICAgIHRoaXMudHJpY2tSZXNvbHZlRWxhcHNlZCArPSBkdDtcbiAgICAgICAgdGhpcy5waGFzZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0VHJpY2tDb2xsZWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0cmlja19jb2xsZWN0Jykge1xuICAgICAgdGhpcy5waGFzZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwICYmIHRoaXMuZmx5aW5nQ2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoSGFuZEFuZENvbnRpbnVlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSZWNvcmREaXNwbGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCByZWMgPVxuICAgICAgdGhpcy5zYXZlRGF0YS5yb3VuZHNQbGF5ZWQgPiAwXG4gICAgICAgID8gYFJvdW5kcyBXb24gXHUwMEI3IFlvdSAke3RoaXMuc2F2ZURhdGEudGVhbUFXaW5zfSBcdTIwMTMgJHt0aGlzLnNhdmVEYXRhLnRlYW1CV2luc30gT3Bwb25lbnRzYFxuICAgICAgICA6ICdZb3UgJiBQYXJ0bmVyIHZzIE9wcG9uZW50cyBcdTAwQjcgV2luIDcrIEhhbmRzJztcbiAgICB0aGlzLmRvbS50aXRsZVJlY29yZC50ZXh0Q29udGVudCA9IHJlYztcbiAgICB0aGlzLmRvbS5yb3VuZFJlY29yZC50ZXh0Q29udGVudCA9IGBSb3VuZHMgV29uOiBZb3UgJHt0aGlzLnNhdmVEYXRhLnRlYW1BV2luc30gXHUyMDEzICR7dGhpcy5zYXZlRGF0YS50ZWFtQldpbnN9IE9wcG9uZW50c2A7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBSRU5ERVJJTkcgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd1RhYmxlQmFja2dyb3VuZChjdHgsIHcsIGgpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZVNob3djYXNlKGN0eCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1RhYmxlSHVrdW1JbmRpY2F0b3IoY3R4KTtcbiAgICB0aGlzLmRyYXdEZWFsaW5nRGVjayhjdHgpO1xuICAgIHRoaXMuZHJhd1dvbkhhbmRQaWxlcyhjdHgpO1xuICAgIHRoaXMuZHJhd1R1cm5HbG93KGN0eCk7XG4gICAgdGhpcy5kcmF3T3Bwb25lbnRIYW5kcyhjdHgpO1xuICAgIHRoaXMuZHJhd0NlbnRlclRyaWNrKGN0eCk7XG4gICAgdGhpcy5kcmF3UGxheWVySGFuZChjdHgpO1xuICAgIHRoaXMuZHJhd0ZseWluZ0NhcmRzKGN0eCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RydW1wX3JldmVhbCcgJiYgdGhpcy50cnVtcEluZGljYXRvckNhcmQgJiYgdGhpcy5odWt1bVN1aXQpIHtcbiAgICAgIHRoaXMuZHJhd1RydW1wUmV2ZWFsT3ZlcmxheShjdHgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYWJsZUJhY2tncm91bmQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mZWx0Q2FjaGVDYW52YXMpIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5mZWx0Q2FjaGVDYW52YXMsIDAsIDAsIHcsIGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwZDQzMmUnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlU2hvd2Nhc2UoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGNlbnRlclgsIGNlbnRlclksIHBsYXllckNhcmRXLCBwbGF5ZXJDYXJkSCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgc2hvd2Nhc2VDYXJkczogQ2FyZFtdID0gW1xuICAgICAgeyBpZDogJ3NfYScsIHN1aXQ6ICdzcGFkZXMnLCByYW5rOiAxNCB9LFxuICAgICAgeyBpZDogJ2hfaycsIHN1aXQ6ICdoZWFydHMnLCByYW5rOiAxMyB9LFxuICAgICAgeyBpZDogJ2RfcScsIHN1aXQ6ICdkaWFtb25kcycsIHJhbms6IDEyIH0sXG4gICAgICB7IGlkOiAnY19qJywgc3VpdDogJ2NsdWJzJywgcmFuazogMTEgfSxcbiAgICAgIHsgaWQ6ICdzXzEwJywgc3VpdDogJ3NwYWRlcycsIHJhbms6IDEwIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IGZhblkgPSBjZW50ZXJZICsgTWF0aC5taW4oMTY1LCB0aGlzLmxheW91dC5oICogMC4yOCk7XG4gICAgc2hvd2Nhc2VDYXJkcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9mZnNldCA9IGlkeCAtIDI7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuNCArIGlkeCAqIDAuNikgKiA0O1xuICAgICAgZHJhd0NhcmQoY3R4LCBjLCB7XG4gICAgICAgIHg6IGNlbnRlclggKyBvZmZzZXQgKiAocGxheWVyQ2FyZFcgKiAwLjU4KSxcbiAgICAgICAgeTogZmFuWSArIE1hdGguYWJzKG9mZnNldCkgKiAxMCArIHN3YXksXG4gICAgICAgIHc6IHBsYXllckNhcmRXLFxuICAgICAgICBoOiBwbGF5ZXJDYXJkSCxcbiAgICAgICAgcm90YXRpb246IG9mZnNldCAqIDAuMTIsXG4gICAgICAgIHNjYWxlOiAwLjk4LFxuICAgICAgICBmYWNlVXA6IHRydWUsXG4gICAgICAgIGlzSHVrdW06IGlkeCA9PT0gMCxcbiAgICAgICAgYWxwaGE6IDAuOTIsXG4gICAgICAgIGNhcmRCYWNrSW1nOiB0aGlzLmNhcmRCYWNrSW1nLFxuICAgICAgICBkcHI6IHRoaXMuZHByLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogRHJhd3MgYSBjcmlzcCwgYWx3YXlzLXZpc2libGUgaG9yaXpvbnRhbCBIdWt1bSAodHJ1bXAgc3VpdCkgcGxhcXVlXG4gICAqIGNlbnRlcmVkIGNsZWFubHkgYmVsb3cgdGhlIGJvdHRvbSBwbGF5ZXIncyBoYW5kLlxuICAgKi9cbiAgcHJpdmF0ZSBkcmF3VGFibGVIdWt1bUluZGljYXRvcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5odWt1bVN1aXQgfHwgdGhpcy5waGFzZSA9PT0gJ2RlYWxpbmcnKSByZXR1cm47XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLmxheW91dC5odWt1bVBvcztcbiAgICBjb25zdCBzdWl0ID0gdGhpcy5odWt1bVN1aXQ7XG4gICAgY29uc3QgaXNSZWQgPSBzdWl0ID09PSAnaGVhcnRzJyB8fCBzdWl0ID09PSAnZGlhbW9uZHMnO1xuICAgIGNvbnN0IGlzQ29tcGFjdExhbmRzY2FwZSA9IHRoaXMubGF5b3V0LmNvbXBhY3QgJiYgIXRoaXMubGF5b3V0LmlzUG9ydHJhaXQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG5cbiAgICBjb25zdCBoYWxmVyA9IHcgKiAwLjU7XG4gICAgY29uc3QgaGFsZkggPSBoICogMC41O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKDE0LCBoICogMC40NCk7XG5cbiAgICAvLyBTb2Z0IGdyb3VuZGluZyBzaGFkb3cgb24gdGhlIGZlbHRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNDgpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMztcbiAgICByb3VuZFJlY3RQYXRoKGN0eCwgLWhhbGZXLCAtaGFsZkgsIHcsIGgsIHJhZGl1cyk7XG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KC1oYWxmVywgLWhhbGZILCBoYWxmVywgaGFsZkgpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgsIDQ4LCAzNSwgMC45NiknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDksIDI0LCAxOCwgMC45OCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENyaXNwIGdvbGQgb3V0ZXIgYW5kIHN1YnRsZSBpbm5lciB0cmltXG4gICAgcm91bmRSZWN0UGF0aChjdHgsIC1oYWxmVywgLWhhbGZILCB3LCBoLCByYWRpdXMpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZThiZjVhJztcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAtaGFsZlcgKyAzLCAtaGFsZkggKyAzLCB3IC0gNiwgaCAtIDYsIE1hdGgubWF4KDQsIHJhZGl1cyAtIDIuNSkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMiwgMTkxLCA5MCwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE1lYXN1cmUgaG9yaXpvbnRhbCBlbGVtZW50cyB0byBjZW50ZXIgdGhlbSBjbGVhbmx5IGluc2lkZSB0aGUgcGxhcXVlXG4gICAgY29uc3QgbGFiZWxGb250ID0gYDcwMCAke2lzQ29tcGFjdExhbmRzY2FwZSA/IDEwIDogMTJ9cHggXCJQb3BwaW5zXCIsIHNhbnMtc2VyaWZgO1xuICAgIGNvbnN0IHN1aXRGb250ID0gYDcwMCAke2lzQ29tcGFjdExhbmRzY2FwZSA/IDEyIDogMTR9cHggXCJQb3BwaW5zXCIsIHNhbnMtc2VyaWZgO1xuICAgIGNvbnN0IHRpbGVTaXplID0gTWF0aC5yb3VuZChoIC0gKGlzQ29tcGFjdExhbmRzY2FwZSA/IDEwIDogMTIpKTtcbiAgICBjb25zdCBnYXAgPSBpc0NvbXBhY3RMYW5kc2NhcGUgPyA4IDogMTA7XG5cbiAgICBjdHguZm9udCA9IGxhYmVsRm9udDtcbiAgICBjb25zdCBsYWJlbFcgPSBjdHgubWVhc3VyZVRleHQoJ0hVS1VNJykud2lkdGg7XG4gICAgY3R4LmZvbnQgPSBzdWl0Rm9udDtcbiAgICBjb25zdCBzdWl0TmFtZSA9IFNVSVRfTEFCRUxbc3VpdF07XG4gICAgY29uc3Qgc3VpdFcgPSBjdHgubWVhc3VyZVRleHQoc3VpdE5hbWUpLndpZHRoO1xuXG4gICAgY29uc3QgdG90YWxDb250ZW50VyA9IGxhYmVsVyArIGdhcCArIHRpbGVTaXplICsgZ2FwICsgc3VpdFc7XG4gICAgbGV0IGN1cnNvclggPSAtdG90YWxDb250ZW50VyAqIDAuNTtcblxuICAgIC8vIExlZnQ6IFwiSFVLVU1cIiBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZDY4MCc7XG4gICAgY3R4LmZvbnQgPSBsYWJlbEZvbnQ7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdIVUtVTScsIGN1cnNvclgsIDAuNSk7XG4gICAgY3Vyc29yWCArPSBsYWJlbFcgKyBnYXA7XG5cbiAgICAvLyBDZW50ZXI6IEl2b3J5IG1pbmktY2FyZCBtZWRhbGxpb24gZm9yIG1heGltdW0gc3VpdCBjb250cmFzdFxuICAgIGNvbnN0IHRpbGVDZW50ZXJYID0gY3Vyc29yWCArIHRpbGVTaXplICogMC41O1xuICAgIHJvdW5kUmVjdFBhdGgoXG4gICAgICBjdHgsXG4gICAgICBjdXJzb3JYLFxuICAgICAgLXRpbGVTaXplICogMC41LFxuICAgICAgdGlsZVNpemUsXG4gICAgICB0aWxlU2l6ZSxcbiAgICAgIGlzQ29tcGFjdExhbmRzY2FwZSA/IDUgOiA3XG4gICAgKTtcbiAgICBjb25zdCB0aWxlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAtdGlsZVNpemUgKiAwLjUsIDAsIHRpbGVTaXplICogMC41KTtcbiAgICB0aWxlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZkZjcnKTtcbiAgICB0aWxlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlZmU0Y2MnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdGlsZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Q2YTUzYSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBkcmF3U3VpdEljb24oXG4gICAgICBjdHgsXG4gICAgICBzdWl0LFxuICAgICAgdGlsZUNlbnRlclgsXG4gICAgICAwLFxuICAgICAgdGlsZVNpemUgKiAwLjY4LFxuICAgICAgaXNSZWQgPyAnI2M0MjQzMicgOiAnIzE4MjEyYidcbiAgICApO1xuICAgIGN1cnNvclggKz0gdGlsZVNpemUgKyBnYXA7XG5cbiAgICAvLyBSaWdodDogU3VpdCBuYW1lXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNWRjJztcbiAgICBjdHguZm9udCA9IHN1aXRGb250O1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChzdWl0TmFtZSwgY3Vyc29yWCwgMC41KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvKipcbiAgICogU3VidGxlIGRpZWdldGljIGZlbHQgZ2xvdyBiZWhpbmQgdGhlIGFjdGl2ZSBwbGF5ZXIncyBoYW5kIChvciB0cmljayB3aW5uZXIncyBzZWF0KVxuICAgKiBzbyB0dXJuIG9yZGVyIGlzIGNsZWFyIHdpdGhvdXQgYW55IHRleHQgc3RhdCBwaWxscy5cbiAgICovXG4gIHByaXZhdGUgZHJhd1R1cm5HbG93KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgbGV0IGhpZ2hsaWdodFNlYXQ6IFNlYXRJbmRleCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBpc1dpbm5lckdsb3cgPSBmYWxzZTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXdhaXRpbmdfcGxheScpIHtcbiAgICAgIGhpZ2hsaWdodFNlYXQgPSB0aGlzLmN1cnJlbnRUdXJuO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICAodGhpcy5waGFzZSA9PT0gJ3RyaWNrX3Jlc29sdmUnIHx8IHRoaXMucGhhc2UgPT09ICd0cmlja19jb2xsZWN0JykgJiZcbiAgICAgIHRoaXMudHJpY2tXaW5uZXJTZWF0ICE9PSBudWxsXG4gICAgKSB7XG4gICAgICBoaWdobGlnaHRTZWF0ID0gdGhpcy50cmlja1dpbm5lclNlYXQ7XG4gICAgICBpc1dpbm5lckdsb3cgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChoaWdobGlnaHRTZWF0ID09PSBudWxsKSByZXR1cm47XG5cbiAgICBjb25zdCB7IHcsIHNlYXRBbmNob3IsIHBsYXllckNhcmRXLCBwbGF5ZXJDYXJkSCwgc21hbGxDYXJkVywgc21hbGxDYXJkSCwgY29tcGFjdCB9ID1cbiAgICAgIHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFuY2hvciA9IHNlYXRBbmNob3JbaGlnaGxpZ2h0U2VhdF07XG4gICAgY29uc3Qgb3BwU3RlcCA9IGNvbXBhY3QgPyA5IDogMTM7XG4gICAgY29uc3QgcHVsc2UgPSAwLjc4ICsgMC4yMiAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjQpO1xuXG4gICAgbGV0IGd4ID0gYW5jaG9yLng7XG4gICAgbGV0IGd5ID0gYW5jaG9yLnk7XG4gICAgbGV0IHJ4ID0gMTAwO1xuICAgIGxldCByeSA9IDYwO1xuXG4gICAgaWYgKGhpZ2hsaWdodFNlYXQgPT09IDApIHtcbiAgICAgIGd4ID0gYW5jaG9yLng7XG4gICAgICBneSA9IGFuY2hvci55IC0gcGxheWVyQ2FyZEggKiAwLjA4O1xuICAgICAgcnggPSBNYXRoLm1pbih3ICogMC40MiwgcGxheWVyQ2FyZFcgKiA0LjIpO1xuICAgICAgcnkgPSBwbGF5ZXJDYXJkSCAqIDAuODU7XG4gICAgfSBlbHNlIGlmIChoaWdobGlnaHRTZWF0ID09PSAyKSB7XG4gICAgICByeCA9IDYgKiBvcHBTdGVwICsgc21hbGxDYXJkVyAqIDEuMTU7XG4gICAgICByeSA9IHNtYWxsQ2FyZEggKiAwLjk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJ4ID0gc21hbGxDYXJkSCAqIDAuOTtcbiAgICAgIHJ5ID0gNiAqIChvcHBTdGVwICogMC44NSkgKyBzbWFsbENhcmRXICogMS4xNTtcbiAgICB9XG5cbiAgICBjb25zdCByID0gTWF0aC5tYXgocngsIHJ5KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoZ3gsIGd5KTtcbiAgICBjdHguc2NhbGUocnggLyByLCByeSAvIHIpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgciAqIDAuMDgsIDAsIDAsIHIpO1xuICAgIGlmIChpc1dpbm5lckdsb3cpIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDEwNCwgMjMyLCAxNjAsICR7MC4zNCAqIHB1bHNlfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDEwNCwgMjMyLCAxNjAsICR7MC4xNCAqIHB1bHNlfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwNCwgMjMyLCAxNjAsIDApJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0NiwgMjA2LCA5MiwgJHswLjM2ICogcHVsc2V9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoMjQ2LCAyMDYsIDkyLCAkezAuMTQgKiBwdWxzZX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDYsIDIwNiwgOTIsIDApJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWFsaW5nRGVjayhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZGVhbGluZycpIHJldHVybjtcbiAgICBjb25zdCBwZW5kaW5nSW5EZWNrID0gdGhpcy5mbHlpbmdDYXJkcy5maWx0ZXIoKGZjKSA9PiBmYy5kZWxheSA+IDApLmxlbmd0aDtcbiAgICBpZiAocGVuZGluZ0luRGVjayA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCB7IGNlbnRlclgsIGNlbnRlclksIHNtYWxsQ2FyZFcsIHNtYWxsQ2FyZEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGxheWVycyA9IE1hdGgubWluKDUsIE1hdGguY2VpbChwZW5kaW5nSW5EZWNrIC8gMTApKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxheWVyczsgaSsrKSB7XG4gICAgICBkcmF3Q2FyZChjdHgsIG51bGwsIHtcbiAgICAgICAgeDogY2VudGVyWCAtIGkgKiAwLjgsXG4gICAgICAgIHk6IGNlbnRlclkgLSBpICogMS40LFxuICAgICAgICB3OiBzbWFsbENhcmRXLFxuICAgICAgICBoOiBzbWFsbENhcmRILFxuICAgICAgICBmYWNlVXA6IGZhbHNlLFxuICAgICAgICBjYXJkQmFja0ltZzogdGhpcy5jYXJkQmFja0ltZyxcbiAgICAgICAgZHByOiB0aGlzLmRwcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBEcmF3cyBlYWNoIHBsYXllcidzIHdvbi1oYW5kIHN0YWNrIGRpcmVjdGx5IGluIGZyb250IG9mIHRoZSBwbGF5ZXIgd2hvIHdvbiB0aG9zZSBoYW5kcy5cbiAgICovXG4gIHByaXZhdGUgZHJhd1dvbkhhbmRQaWxlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd29uUGlsZVBvcywgcGlsZUNhcmRXLCBwaWxlQ2FyZEgsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHNlYXRzOiBTZWF0SW5kZXhbXSA9IFswLCAxLCAyLCAzXTtcblxuICAgIGZvciAoY29uc3Qgc2VhdCBvZiBzZWF0cykge1xuICAgICAgY29uc3QgY291bnQgPSB0aGlzLmRpc3BsYXllZFNlYXRXb25IYW5kc1tzZWF0XTtcbiAgICAgIGlmIChjb3VudCA8PSAwKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcG9zID0gd29uUGlsZVBvc1tzZWF0XTtcbiAgICAgIGNvbnN0IHRlYW0gPSBzZWF0VG9UZWFtKHNlYXQpO1xuICAgICAgY29uc3QgdGVhbUNvbG9yID0gdGVhbSA9PT0gJ0EnID8gJyM0YmQ0OGInIDogJyNlODZhNTgnO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuXG4gICAgICAvLyBEcmF3IG9uZSBzdGFnZ2VyZWQgZmFjZS1kb3duIGNhcmQgcGFja2V0IHBlciB3b24gaGFuZCBpbiBmcm9udCBvZiB0aGlzIHBsYXllclxuICAgICAgY29uc3QgdmlzaWJsZVN0YWNrcyA9IE1hdGgubWluKGNvdW50LCAxMyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHZpc2libGVTdGFja3M7IGkrKykge1xuICAgICAgICBjb25zdCBkeCA9IChpIC0gKHZpc2libGVTdGFja3MgLSAxKSAqIDAuNSkgKiAoY29tcGFjdCA/IDIuMiA6IDMpO1xuICAgICAgICBjb25zdCBkeSA9IC1pICogKGNvbXBhY3QgPyAxLjUgOiAyKTtcbiAgICAgICAgY29uc3Qgaml0dGVyUm90ID0gKGkgJSAyID09PSAwID8gMSA6IC0xKSAqIDAuMDUgKyAoaSAtIHZpc2libGVTdGFja3MgKiAwLjUpICogMC4wMTI7XG4gICAgICAgIGRyYXdDYXJkKGN0eCwgbnVsbCwge1xuICAgICAgICAgIHg6IHBvcy54ICsgZHgsXG4gICAgICAgICAgeTogcG9zLnkgKyBkeSxcbiAgICAgICAgICB3OiBwaWxlQ2FyZFcsXG4gICAgICAgICAgaDogcGlsZUNhcmRILFxuICAgICAgICAgIHJvdGF0aW9uOiBwb3Mucm90ICsgaml0dGVyUm90LFxuICAgICAgICAgIGZhY2VVcDogZmFsc2UsXG4gICAgICAgICAgY2FyZEJhY2tJbWc6IHRoaXMuY2FyZEJhY2tJbWcsXG4gICAgICAgICAgZHByOiB0aGlzLmRwcixcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyaXNwIGNvbXBhY3QgY291bnQgYmFkZ2UgYW5jaG9yZWQgb24gdGhlIHdvbi1oYW5kIHN0YWNrXG4gICAgICBjb25zdCBiYWRnZUxhYmVsID0gYCR7Y291bnR9YDtcbiAgICAgIGNvbnN0IHIgPSBjb21wYWN0ID8gMTEgOiAxMztcbiAgICAgIGNvbnN0IGJ4ID0gcG9zLng7XG4gICAgICBjb25zdCBieSA9IHBvcy55IC0gTWF0aC5taW4odmlzaWJsZVN0YWNrcywgNikgKiAoY29tcGFjdCA/IDEuMiA6IDEuNSk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoYngsIGJ5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMjQsIDE4LCAwLjkyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGVhbUNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjVkOCc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxM31weCBcIlBvcHBpbnNcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoYmFkZ2VMYWJlbCwgYngsIGJ5ICsgMC41KTtcblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcHBvbmVudEhhbmRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBzbWFsbENhcmRXLCBzbWFsbENhcmRILCBzZWF0QW5jaG9yLCBjb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzdGVwID0gY29tcGFjdCA/IDkgOiAxMztcblxuICAgIC8vIFNlYXQgMiAoVG9wIC0gUGFydG5lcilcbiAgICBjb25zdCBjb3VudDIgPSB0aGlzLnBoYXNlID09PSAnZGVhbGluZycgPyB0aGlzLmRlYWx0Q291bnRzWzJdIDogdGhpcy5oYW5kc1syXS5sZW5ndGg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDI7IGkrKykge1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gaSAtIChjb3VudDIgLSAxKSAqIDAuNTtcbiAgICAgIGRyYXdDYXJkKGN0eCwgbnVsbCwge1xuICAgICAgICB4OiBzZWF0QW5jaG9yWzJdLnggKyBvZmZzZXQgKiBzdGVwLFxuICAgICAgICB5OiBzZWF0QW5jaG9yWzJdLnksXG4gICAgICAgIHc6IHNtYWxsQ2FyZFcsXG4gICAgICAgIGg6IHNtYWxsQ2FyZEgsXG4gICAgICAgIHJvdGF0aW9uOiBvZmZzZXQgKiAwLjAyNSxcbiAgICAgICAgZmFjZVVwOiBmYWxzZSxcbiAgICAgICAgY2FyZEJhY2tJbWc6IHRoaXMuY2FyZEJhY2tJbWcsXG4gICAgICAgIGRwcjogdGhpcy5kcHIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTZWF0IDEgKExlZnQgLSBXZXN0KVxuICAgIGNvbnN0IGNvdW50MSA9IHRoaXMucGhhc2UgPT09ICdkZWFsaW5nJyA/IHRoaXMuZGVhbHRDb3VudHNbMV0gOiB0aGlzLmhhbmRzWzFdLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50MTsgaSsrKSB7XG4gICAgICBjb25zdCBvZmZzZXQgPSBpIC0gKGNvdW50MSAtIDEpICogMC41O1xuICAgICAgZHJhd0NhcmQoY3R4LCBudWxsLCB7XG4gICAgICAgIHg6IHNlYXRBbmNob3JbMV0ueCxcbiAgICAgICAgeTogc2VhdEFuY2hvclsxXS55ICsgb2Zmc2V0ICogKHN0ZXAgKiAwLjg1KSxcbiAgICAgICAgdzogc21hbGxDYXJkVyxcbiAgICAgICAgaDogc21hbGxDYXJkSCxcbiAgICAgICAgcm90YXRpb246IE1hdGguUEkgKiAwLjUgKyBvZmZzZXQgKiAwLjAyLFxuICAgICAgICBmYWNlVXA6IGZhbHNlLFxuICAgICAgICBjYXJkQmFja0ltZzogdGhpcy5jYXJkQmFja0ltZyxcbiAgICAgICAgZHByOiB0aGlzLmRwcixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlYXQgMyAoUmlnaHQgLSBFYXN0KVxuICAgIGNvbnN0IGNvdW50MyA9IHRoaXMucGhhc2UgPT09ICdkZWFsaW5nJyA/IHRoaXMuZGVhbHRDb3VudHNbM10gOiB0aGlzLmhhbmRzWzNdLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50MzsgaSsrKSB7XG4gICAgICBjb25zdCBvZmZzZXQgPSBpIC0gKGNvdW50MyAtIDEpICogMC41O1xuICAgICAgZHJhd0NhcmQoY3R4LCBudWxsLCB7XG4gICAgICAgIHg6IHNlYXRBbmNob3JbM10ueCxcbiAgICAgICAgeTogc2VhdEFuY2hvclszXS55ICsgb2Zmc2V0ICogKHN0ZXAgKiAwLjg1KSxcbiAgICAgICAgdzogc21hbGxDYXJkVyxcbiAgICAgICAgaDogc21hbGxDYXJkSCxcbiAgICAgICAgcm90YXRpb246IC1NYXRoLlBJICogMC41IC0gb2Zmc2V0ICogMC4wMixcbiAgICAgICAgZmFjZVVwOiBmYWxzZSxcbiAgICAgICAgY2FyZEJhY2tJbWc6IHRoaXMuY2FyZEJhY2tJbWcsXG4gICAgICAgIGRwcjogdGhpcy5kcHIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDZW50ZXJUcmljayhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdHJpY2tDYXJkVywgdHJpY2tDYXJkSCwgdHJpY2tTbG90IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjdXJyZW50V2lubmVyID1cbiAgICAgIHRoaXMudHJpY2subGVuZ3RoID4gMCAmJiB0aGlzLmh1a3VtU3VpdFxuICAgICAgICA/IGV2YWx1YXRlVHJpY2tXaW5uZXIodGhpcy50cmljaywgdGhpcy5odWt1bVN1aXQpXG4gICAgICAgIDogbnVsbDtcbiAgICBjb25zdCB3aW5FYXNlID0gZWFzZU91dEN1YmljKE1hdGgubWluKDEsIHRoaXMudHJpY2tSZXNvbHZlRWxhcHNlZCAvIDAuMjQpKTtcblxuICAgIGZvciAoY29uc3QgcGxheSBvZiB0aGlzLnRyaWNrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdHJpY2tTbG90W3BsYXkuc2VhdF07XG4gICAgICBjb25zdCBpc1dpbm5lciA9XG4gICAgICAgIHRoaXMucGhhc2UgPT09ICd0cmlja19yZXNvbHZlJyAmJlxuICAgICAgICBjdXJyZW50V2lubmVyPy5zZWF0ID09PSBwbGF5LnNlYXQ7XG5cbiAgICAgIGRyYXdDYXJkKGN0eCwgcGxheS5jYXJkLCB7XG4gICAgICAgIHg6IHNsb3QueCxcbiAgICAgICAgeTogc2xvdC55IC0gKGlzV2lubmVyID8gNyAqIHdpbkVhc2UgOiAwKSxcbiAgICAgICAgdzogdHJpY2tDYXJkVyxcbiAgICAgICAgaDogdHJpY2tDYXJkSCxcbiAgICAgICAgcm90YXRpb246IHNsb3Qucm90LFxuICAgICAgICBzY2FsZTogaXNXaW5uZXIgPyAxICsgMC4wNyAqIHdpbkVhc2UgOiAxLFxuICAgICAgICBmYWNlVXA6IHRydWUsXG4gICAgICAgIGlzSHVrdW06IHBsYXkuY2FyZC5zdWl0ID09PSB0aGlzLmh1a3VtU3VpdCxcbiAgICAgICAgaGlnaGxpZ2h0OiBpc1dpbm5lciA/ICd3aW5uZXInIDogJ25vbmUnLFxuICAgICAgICBjYXJkQmFja0ltZzogdGhpcy5jYXJkQmFja0ltZyxcbiAgICAgICAgZHByOiB0aGlzLmRwcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYXllckhhbmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdkZWFsaW5nJ1xuICAgICAgICA/IHRoaXMuaGFuZHNbMF0uc2xpY2UoMCwgdGhpcy5kZWFsdENvdW50c1swXSlcbiAgICAgICAgOiB0aGlzLmhhbmRzWzBdO1xuXG4gICAgdGhpcy5wbGF5ZXJIaXRSZWN0cyA9IFtdO1xuICAgIGlmIChoYW5kLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBwbGF5ZXJDYXJkVywgcGxheWVyQ2FyZEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGlzTXlUdXJuID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdhd2FpdGluZ19wbGF5JyAmJiB0aGlzLmN1cnJlbnRUdXJuID09PSAwO1xuICAgIGNvbnN0IGxlYWRTdWl0ID0gdGhpcy50cmljay5sZW5ndGggPiAwID8gdGhpcy50cmlja1swXS5jYXJkLnN1aXQgOiBudWxsO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoYW5kLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYXJkID0gaGFuZFtpXTtcbiAgICAgIGNvbnN0IGxlZ2FsID0gaXNNeVR1cm4gPyBpc0xlZ2FsUGxheShjYXJkLCBoYW5kLCBsZWFkU3VpdCkgOiB0cnVlO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQ2FyZElkID09PSBjYXJkLmlkO1xuXG4gICAgICBsZXQgdmlzID0gdGhpcy5oYW5kQ2FyZFZpc3VhbHMuZ2V0KGNhcmQuaWQpO1xuICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgdmlzID0gdGhpcy5nZXRQbGF5ZXJDYXJkVGFyZ2V0KGksIGhhbmQubGVuZ3RoLCBjYXJkLCBpc015VHVybiwgbGVnYWwpO1xuICAgICAgICB0aGlzLmhhbmRDYXJkVmlzdWFscy5zZXQoY2FyZC5pZCwgeyAuLi52aXMgfSk7XG4gICAgICB9XG5cbiAgICAgIGxldCBjeCA9IHZpcy54O1xuICAgICAgY29uc3QgY3kgPSB2aXMueTtcbiAgICAgIGNvbnN0IHJvdCA9IHZpcy5yb3Q7XG5cbiAgICAgIGlmICh0aGlzLnNoYWtlQ2FyZElkID09PSBjYXJkLmlkICYmIHRoaXMuc2hha2VUaW1lciA+IDApIHtcbiAgICAgICAgY3ggKz0gTWF0aC5zaW4odGhpcy5zaGFrZVRpbWVyICogNDgpICogODtcbiAgICAgIH1cblxuICAgICAgZHJhd0NhcmQoY3R4LCBjYXJkLCB7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdzogcGxheWVyQ2FyZFcsXG4gICAgICAgIGg6IHBsYXllckNhcmRILFxuICAgICAgICByb3RhdGlvbjogcm90LFxuICAgICAgICBzY2FsZTogdmlzLnNjYWxlLFxuICAgICAgICBmYWNlVXA6IHRydWUsXG4gICAgICAgIGlzSHVrdW06IGNhcmQuc3VpdCA9PT0gdGhpcy5odWt1bVN1aXQsXG4gICAgICAgIGhpZ2hsaWdodDpcbiAgICAgICAgICBpc0hvdmVyZWQgJiYgaXNNeVR1cm4gJiYgbGVnYWxcbiAgICAgICAgICAgID8gJ2hvdmVyZWQnXG4gICAgICAgICAgICA6IGlzTXlUdXJuICYmIGxlZ2FsXG4gICAgICAgICAgICAgID8gJ3BsYXlhYmxlJ1xuICAgICAgICAgICAgICA6ICdub25lJyxcbiAgICAgICAgZGltbWVkOiBpc015VHVybiAmJiAhbGVnYWwsXG4gICAgICAgIGNhcmRCYWNrSW1nOiB0aGlzLmNhcmRCYWNrSW1nLFxuICAgICAgICBkcHI6IHRoaXMuZHByLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGxheWVySGl0UmVjdHMucHVzaCh7XG4gICAgICAgIGNhcmQsXG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjeCxcbiAgICAgICAgY3ksXG4gICAgICAgIHc6IHBsYXllckNhcmRXLFxuICAgICAgICBoOiBwbGF5ZXJDYXJkSCxcbiAgICAgICAgcm90LFxuICAgICAgICBsZWdhbCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZseWluZ0NhcmRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmYyBvZiB0aGlzLmZseWluZ0NhcmRzKSB7XG4gICAgICBpZiAoZmMuZGVsYXkgPiAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJhd1QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBmYy5lbGFwc2VkIC8gZmMuZHVyYXRpb24pKTtcbiAgICAgIGNvbnN0IHQgPSBmYy5lYXNpbmcgPT09ICdpbk91dEN1YmljJyA/IGVhc2VJbk91dEN1YmljKHJhd1QpIDogZWFzZU91dFF1YXJ0KHJhd1QpO1xuXG4gICAgICBjb25zdCB4ID0gZmMuc3RhcnRYICsgKGZjLmVuZFggLSBmYy5zdGFydFgpICogdDtcbiAgICAgIGNvbnN0IGFyY1kgPSAtTWF0aC5zaW4odCAqIE1hdGguUEkpICogZmMuYXJjSGVpZ2h0O1xuICAgICAgY29uc3QgeSA9IGZjLnN0YXJ0WSArIChmYy5lbmRZIC0gZmMuc3RhcnRZKSAqIHQgKyBhcmNZO1xuICAgICAgY29uc3Qgcm90ID0gZmMuc3RhcnRSb3QgKyAoZmMuZW5kUm90IC0gZmMuc3RhcnRSb3QpICogdDtcbiAgICAgIGNvbnN0IHNjYWxlID0gZmMuc3RhcnRTY2FsZSArIChmYy5lbmRTY2FsZSAtIGZjLnN0YXJ0U2NhbGUpICogdDtcblxuICAgICAgbGV0IGZhY2VVcCA9IGZjLmZhY2VVcDtcbiAgICAgIGxldCBzY2FsZVggPSAxO1xuICAgICAgaWYgKGZjLmZsaXBUb0JhY2spIHtcbiAgICAgICAgY29uc3QgY29zRmxpcCA9IE1hdGguY29zKHJhd1QgKiBNYXRoLlBJKTtcbiAgICAgICAgZmFjZVVwID0gY29zRmxpcCA+PSAwO1xuICAgICAgICBzY2FsZVggPSBNYXRoLm1heCgwLjA2LCBNYXRoLmFicyhjb3NGbGlwKSk7XG4gICAgICB9XG5cbiAgICAgIGRyYXdDYXJkKGN0eCwgZmMuY2FyZCwge1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB3OiBmYy5iYXNlVyxcbiAgICAgICAgaDogZmMuYmFzZUgsXG4gICAgICAgIHJvdGF0aW9uOiByb3QsXG4gICAgICAgIHNjYWxlLFxuICAgICAgICBzY2FsZVgsXG4gICAgICAgIGZhY2VVcCxcbiAgICAgICAgaXNIdWt1bTogZmFjZVVwICYmIGZjLmNhcmQuc3VpdCA9PT0gdGhpcy5odWt1bVN1aXQsXG4gICAgICAgIGNhcmRCYWNrSW1nOiB0aGlzLmNhcmRCYWNrSW1nLFxuICAgICAgICBkcHI6IHRoaXMuZHByLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJ1bXBSZXZlYWxPdmVybGF5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBjZW50ZXJYLCBjZW50ZXJZLCB0cmlja0NhcmRXLCB0cmlja0NhcmRIIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzdWl0ID0gdGhpcy5odWt1bVN1aXQhO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnRydW1wSW5kaWNhdG9yQ2FyZCE7XG4gICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gdGhpcy5waGFzZVRpbWVyIC8gMS4xNTtcbiAgICBjb25zdCBzY2FsZUluID0gZWFzZU91dEN1YmljKE1hdGgubWluKDEsIHByb2dyZXNzICogMykpO1xuICAgIGNvbnN0IGZhZGVPdXQgPSBwcm9ncmVzcyA+IDAuNzggPyAxIC0gZWFzZUluT3V0UXVhZCgocHJvZ3Jlc3MgLSAwLjc4KSAvIDAuMjIpIDogMTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gZmFkZU91dDtcblxuICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWluKHRoaXMubGF5b3V0LncgLSAzNiwgMzQwKTtcbiAgICBjb25zdCBwbGF0ZUggPSB0cmlja0NhcmRIICsgODg7XG4gICAgcm91bmRSZWN0UGF0aChjdHgsIGNlbnRlclggLSBwbGF0ZVcgKiAwLjUsIGNlbnRlclkgLSBwbGF0ZUggKiAwLjUsIHBsYXRlVywgcGxhdGVILCAxOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAyNiwgMjAsIDAuOTQpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZThiZjVhJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZDY4MCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDE1cHggXCJQb3BwaW5zXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdIVUtVTSAoVFJVTVAgU1VJVCknLCBjZW50ZXJYLCBjZW50ZXJZIC0gcGxhdGVIICogMC41ICsgMjYpO1xuXG4gICAgZHJhd0NhcmQoY3R4LCBjYXJkLCB7XG4gICAgICB4OiBjZW50ZXJYLFxuICAgICAgeTogY2VudGVyWSAtIDIsXG4gICAgICB3OiB0cmlja0NhcmRXLFxuICAgICAgaDogdHJpY2tDYXJkSCxcbiAgICAgIHNjYWxlOiAoMC44ICsgc2NhbGVJbiAqIDAuMikgKiAwLjk2LFxuICAgICAgZmFjZVVwOiB0cnVlLFxuICAgICAgaXNIdWt1bTogdHJ1ZSxcbiAgICAgIGhpZ2hsaWdodDogJ3dpbm5lcicsXG4gICAgICBjYXJkQmFja0ltZzogdGhpcy5jYXJkQmFja0ltZyxcbiAgICAgIGRwcjogdGhpcy5kcHIsXG4gICAgfSk7XG5cbiAgICBjb25zdCBpc1JlZCA9IHN1aXQgPT09ICdoZWFydHMnIHx8IHN1aXQgPT09ICdkaWFtb25kcyc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzUmVkID8gJyNmZjdjODcnIDogJyNmZmY2ZGMnO1xuICAgIGN0eC5mb250ID0gJzcwMCAyNHB4IFwiUG9wcGluc1wiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgJHtTVUlUX1NZTUJPTFtzdWl0XX0gJHtTVUlUX0xBQkVMW3N1aXRdfWAsXG4gICAgICBjZW50ZXJYLFxuICAgICAgY2VudGVyWSArIHBsYXRlSCAqIDAuNSAtIDI0XG4gICAgKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBIdWt1bUdhbWUgfSBmcm9tICcuL2dhbWUnO1xuXG5mdW5jdGlvbiBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQ+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICB9KTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBhbmQgcmFzdGVyIHRleHR1cmVzIHdpdGhvdXQgYmxvY2tpbmcgaW5kZWZpbml0ZWx5XG4gIGNvbnN0IGZvbnRzUmVhZHkgPSBkb2N1bWVudC5mb250c1xuICAgID8gUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSlcbiAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gIGNvbnN0IFtmZWx0SW1nLCBjYXJkQmFja0ltZ10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgbG9hZEltYWdlKCdhc3NldHMvdGFibGVfZmVsdC5wbmcnKSxcbiAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9jYXJkX2JhY2suanBnJyksXG4gICAgZm9udHNSZWFkeSxcbiAgXSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBIdWt1bUdhbWUoY2FudmFzLCBmZWx0SW1nLCBjYXJkQmFja0ltZyk7XG4gIGdhbWUuc3RhcnRMb29wKCk7XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWUuZ2V0U3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGdhbWUuc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgcGxheUxlZ2FsQ2FyZCgpIHtcbiAgICAgIHJldHVybiBnYW1lLnBsYXlGaXJzdExlZ2FsQ2FyZCgpO1xuICAgIH0sXG4gICAgc3RhcnRSb3VuZCgpIHtcbiAgICAgIGdhbWUuc3RhcnROZXdSb3VuZChmYWxzZSk7XG4gICAgfSxcbiAgfTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICAgIHZvaWQgYm9vdHN0cmFwKCk7XG4gIH0pO1xufSBlbHNlIHtcbiAgdm9pZCBib290c3RyYXAoKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsY0FBYSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUt2QixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPLFFBQVFDO0FBR25CLGlCQUFLLFdBQVc7QUFHaEIsaUJBQUssa0JBQWtCLENBQUM7QUFDeEIsaUJBQUssZ0JBQWdCO0FBR3JCLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxhQUFjLE9BQU8sV0FBVyxlQUFlLE9BQU8sWUFBYSxPQUFPLFlBQVk7QUFHM0YsaUJBQUssYUFBYTtBQUNsQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssTUFBTTtBQUdYLGlCQUFLLGFBQWE7QUFHbEIsaUJBQUssT0FBTztBQUVaLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFFBQVEsU0FBUyxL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
