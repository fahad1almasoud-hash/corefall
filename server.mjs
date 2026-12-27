import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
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

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports, module) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports, module) {
    "use strict";
    var { websocketMask, websocketUnmask } = __require("http");
    var {
      types: { isAnyArrayBuffer }
    } = __require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports, module) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports, module) {
    "use strict";
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports, module) {
    "use strict";
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports, module) {
    "use strict";
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var {
      types: { isUint8Array }
    } = __require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports, module) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function push2(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push2(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push2(params, header.slice(start, end), true);
            if (code === 44) {
              push2(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push2(params, paramName, value);
            if (code === 44) {
              push2(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push2(offers, token, params);
      } else {
        if (paramName === void 0) {
          push2(params, token, true);
        } else if (mustUnescape) {
          push2(params, paramName, token.replace(/\\/g, ""));
        } else {
          push2(params, paramName, token);
        }
        push2(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var https = __require("https");
    var http2 = __require("http");
    var net = __require("net");
    var querystring = __require("querystring");
    var tls = __require("tls");
    var { randomBytes, createHash } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL } = __require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade2 = res.headers.upgrade;
        if (upgrade2 === void 0 || upgrade2.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports, module) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var http2 = __require("http");
    var { Duplex } = __require("stream");
    var { createHash } = __require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade2 = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade2 === void 0 || upgrade2.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// server/node.ts
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// shared/data/parts.ts
var SLOTS = ["head", "face", "optics", "sensor", "torso", "plating", "core", "cooling", "shieldgen", "armL", "armR", "legs", "back", "frame", "protocol"];
var slotKind = (s) => s === "armL" || s === "armR" ? "arm" : s;
var L = [];
var P = (kind, id, en, ar, lvl, cost, rar, mass, s, look = {}) => L.push({ id, kind, n: [en, ar], lvl, cost, rar, mass, s, look });
P("head", "hd_warden", "Warden Helm", "\u062E\u0648\u0630\u0629 \u0627\u0644\u062D\u0627\u0631\u0633", 1, 0, 0, 0.6, { hpHead: 220 }, { t: "warden" });
P("head", "hd_falcon", "Falcon Crest", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0635\u0642\u0631", 1, 350, 1, 0.45, { hpHead: 180, det: 20, aim: 0.03 }, { t: "falcon" });
P("head", "hd_bastion", "Bastion Dome", "\u0642\u0628\u0629 \u0627\u0644\u062D\u0635\u0646", 4, 900, 2, 1.1, { hpHead: 380, armor: 4 }, { t: "dome" });
P("head", "hd_viper", "Viper Wedge", "\u0631\u0623\u0633 \u0627\u0644\u0623\u0641\u0639\u0649", 3, 750, 2, 0.4, { hpHead: 160, stealth: 0.08, spd: 0.4 }, { t: "wedge" });
P("head", "hd_oracle", "Oracle Array", "\u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0639\u0631\u0651\u0627\u0641", 7, 1900, 3, 0.7, { hpHead: 230, det: 60, crit: 0.02 }, { t: "oracle" });
P("head", "hd_kaiser", "Horned Marshal", "\u0627\u0644\u0645\u0627\u0631\u0634\u0627\u0644 \u0627\u0644\u0645\u0642\u0631\u0651\u0646", 10, 3200, 4, 0.9, { hpHead: 320, str: 6, aim: 0.03 }, { t: "horn" });
P("face", "fc_open", "Mouth Grille", "\u0634\u0628\u0643 \u0627\u0644\u0641\u0645", 1, 0, 0, 0.05, {}, { t: "grille" });
P("face", "fc_mask", "Battle Mask", "\u0642\u0646\u0627\u0639 \u0627\u0644\u0645\u0639\u0631\u0643\u0629", 1, 250, 1, 0.12, { hpHead: 60 }, { t: "mask" });
P("face", "fc_visor", "Full Visor", "\u0648\u0627\u0642\u064D \u0643\u0627\u0645\u0644", 3, 500, 2, 0.1, { hpHead: 30, aim: 0.02 }, { t: "visor" });
P("face", "fc_jaw", "Ram Jaw", "\u0641\u0643 \u0627\u0644\u0643\u0628\u0634", 5, 800, 2, 0.25, { hpHead: 80, str: 3 }, { t: "jaw" });
P("face", "fc_filter", "Dust Filter", "\u0645\u0631\u0634\u0651\u062D \u0627\u0644\u063A\u0628\u0627\u0631", 4, 650, 2, 0.15, { hpHead: 35, cool: 2 }, { t: "filter" });
P("optics", "op_twin", "Twin Optics", "\u0639\u062F\u0633\u062A\u0627\u0646", 1, 0, 0, 0.05, { det: 0 }, { t: "twin" });
P("optics", "op_mono", "Cyclops Lens", "\u0639\u062F\u0633\u0629 \u0623\u062D\u0627\u062F\u064A\u0629", 2, 400, 1, 0.08, { aim: 0.06, det: -10 }, { t: "mono" });
P("optics", "op_band", "Panoramic Band", "\u0634\u0631\u064A\u0637 \u0628\u0627\u0646\u0648\u0631\u0627\u0645\u064A", 3, 600, 2, 0.08, { det: 35 }, { t: "band" });
P("optics", "op_quad", "Quad Tracker", "\u0645\u062A\u062A\u0628\u0651\u0639 \u0631\u0628\u0627\u0639\u064A", 6, 1400, 3, 0.1, { aim: 0.04, crit: 0.025 }, { t: "quad" });
P("optics", "op_split", "Split Reticle", "\u0639\u062F\u0633\u0627\u062A \u0645\u062C\u0632\u0651\u0623\u0629", 9, 2400, 4, 0.1, { aim: 0.08, crit: 0.02, det: 15 }, { t: "split" });
P("sensor", "sn_none", "Bare Mounts", "\u0628\u0644\u0627 \u0647\u0648\u0627\u0626\u064A", 1, 0, 0, 0, {}, { t: "none" });
P("sensor", "sn_whip", "Whip Antenna", "\u0647\u0648\u0627\u0626\u064A \u0633\u0648\u0637\u064A", 1, 200, 0, 0.05, { det: 25 }, { t: "whip" });
P("sensor", "sn_fin", "Comms Fins", "\u0632\u0639\u0627\u0646\u0641 \u0627\u062A\u0635\u0627\u0644", 3, 500, 1, 0.1, { det: 15, shreg: 1.5 }, { t: "fin" });
P("sensor", "sn_dish", "Tracking Dish", "\u0637\u0628\u0642 \u062A\u062A\u0628\u0651\u0639", 5, 1e3, 2, 0.2, { det: 70, stealth: -0.05 }, { t: "dish" });
P("sensor", "sn_halo", "Halo Ring", "\u062D\u0644\u0642\u0629 \u0627\u0644\u0647\u0627\u0644\u0629", 9, 2300, 4, 0.15, { det: 45, reg: 1.5 }, { t: "halo" });
P("torso", "to_mk1", "Mk-I Foundry Frame", "\u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u0635\u0647\u0631 \u0627\u0644\u0623\u0648\u0644", 1, 0, 0, 4, { hpTorso: 600, hpCore: 380 }, { t: "std", w: 1, d: 1 });
P("torso", "to_slim", "Whippet Spine", "\u0627\u0644\u0639\u0645\u0648\u062F \u0627\u0644\u062E\u0641\u064A\u0641", 2, 600, 1, 2.8, { hpTorso: 460, hpCore: 330, spd: 0.8, stealth: 0.05 }, { t: "slim", w: 0.84, d: 0.82 });
P("torso", "to_heavy", "Citadel Bulkhead", "\u062D\u0627\u062C\u0632 \u0627\u0644\u0642\u0644\u0639\u0629", 4, 1300, 2, 6.4, { hpTorso: 900, hpCore: 460, armor: 8 }, { t: "heavy", w: 1.2, d: 1.22 });
P("torso", "to_aero", "Aero Monocoque", "\u0647\u064A\u0643\u0644 \u0627\u0646\u0633\u064A\u0627\u0628\u064A", 6, 1700, 3, 3.1, { hpTorso: 520, hpCore: 350, acc: 3, fly: 0.12 }, { t: "aero", w: 0.95, d: 0.95 });
P("torso", "to_siege", "Siege Hull", "\u0628\u062F\u0646 \u0627\u0644\u062D\u0635\u0627\u0631", 9, 3e3, 4, 7.4, { hpTorso: 1040, hpCore: 520, armor: 10, spd: -0.8 }, { t: "siege", w: 1.28, d: 1.32 });
P("plating", "pl_bare", "Exposed Frame", "\u0647\u064A\u0643\u0644 \u0645\u0643\u0634\u0648\u0641", 1, 0, 0, 0, { spd: 0.7, cool: 2 }, { t: 0 });
P("plating", "pl_light", "Composite Skin", "\u063A\u0644\u0627\u0641 \u0645\u0631\u0643\u0651\u0628", 1, 0, 0, 1, { armor: 14 }, { t: 1 });
P("plating", "pl_ablat", "Ablative Tiles", "\u0628\u0644\u0627\u0637 \u0645\u0633\u062A\u0647\u0644\u0643", 3, 700, 1, 1.8, { armor: 22, hpTorso: 40 }, { t: 2 });
P("plating", "pl_heavy", "Rolled Alloy", "\u0633\u0628\u064A\u0643\u0629 \u0645\u062F\u0631\u0641\u0644\u0629", 5, 1400, 2, 3.6, { armor: 36, hpTorso: 90, spd: -0.5 }, { t: 3 });
P("plating", "pl_react", "Reactive Blocks", "\u062F\u0631\u0648\u0639 \u062A\u0641\u0627\u0639\u0644\u064A\u0629", 8, 2600, 3, 3.2, { armor: 40, block: 0.06 }, { t: 4 });
P("core", "co_fission", "Fission Cell", "\u062E\u0644\u064A\u0629 \u0627\u0646\u0634\u0637\u0627\u0631", 1, 0, 0, 0.8, { en: 110, reg: 13 }, { c: 0 });
P("core", "co_fusion", "Fusion Lantern", "\u0641\u0627\u0646\u0648\u0633 \u0627\u0644\u0627\u0646\u062F\u0645\u0627\u062C", 3, 900, 2, 1, { en: 140, reg: 15 }, { c: 1 });
P("core", "co_flux", "Flux Turbine", "\u062A\u0648\u0631\u0628\u064A\u0646 \u0627\u0644\u062A\u062F\u0641\u0651\u0642", 4, 1100, 2, 0.7, { en: 95, reg: 20 }, { c: 2 });
P("core", "co_dense", "Dense Capacitor", "\u0645\u0643\u062B\u0651\u0641 \u0643\u062B\u064A\u0641", 6, 1600, 3, 1.5, { en: 210, reg: 11 }, { c: 3 });
P("core", "co_star", "Captive Star", "\u0627\u0644\u0646\u062C\u0645 \u0627\u0644\u0623\u0633\u064A\u0631", 10, 3600, 4, 1.4, { en: 180, reg: 19, hpCore: 40 }, { c: 4 });
P("core", "co_null", "Null Heart", "\u0642\u0644\u0628 \u0627\u0644\u0639\u062F\u0645", 14, 5200, 6, 0.9, { en: 150, reg: 24, hpCore: -40, crit: 0.02 }, { c: 5 });
P("cooling", "cl_vent", "Passive Vents", "\u0641\u062A\u062D\u0627\u062A \u062A\u0647\u0648\u064A\u0629", 1, 0, 0, 0.2, { cool: 14 }, { t: 0 });
P("cooling", "cl_fan", "Forced Air", "\u0645\u0631\u0627\u0648\u062D \u062F\u0641\u0639", 2, 450, 1, 0.4, { cool: 20 }, { t: 1 });
P("cooling", "cl_liquid", "Liquid Loop", "\u062A\u0628\u0631\u064A\u062F \u0633\u0627\u0626\u0644", 5, 1200, 2, 0.8, { cool: 28 }, { t: 2 });
P("cooling", "cl_cryo", "Cryo Jacket", "\u0633\u062A\u0631\u0629 \u062A\u062C\u0645\u064A\u062F", 9, 2500, 4, 0.9, { cool: 36, reg: 1 }, { t: 3 });
P("shieldgen", "sg_none", "No Emitter", "\u0628\u0644\u0627 \u062F\u0631\u0639 \u0637\u0627\u0642\u0629", 1, 0, 0, 0, { spd: 0.4 }, { t: 0 });
P("shieldgen", "sg_basic", "Halden Emitter", "\u0628\u0627\u0639\u062B \u0647\u0627\u0644\u062F\u0646", 1, 0, 0, 0.5, { shield: 160, shreg: 16 }, { t: 1 });
P("shieldgen", "sg_quick", "Quickcharge Emitter", "\u0628\u0627\u0639\u062B \u0633\u0631\u064A\u0639 \u0627\u0644\u0634\u062D\u0646", 4, 1e3, 2, 0.5, { shield: 130, shreg: 32 }, { t: 2 });
P("shieldgen", "sg_wall", "Rampart Emitter", "\u0628\u0627\u0639\u062B \u0627\u0644\u0633\u0648\u0631", 7, 2e3, 3, 1.2, { shield: 280, shreg: 14 }, { t: 3 });
P("arm", "ar_std", "Standard Arm", "\u0630\u0631\u0627\u0639 \u0642\u064A\u0627\u0633\u064A\u0629", 1, 0, 0, 1.2, { hpArm: 260, str: 8 }, { t: "std" });
P("arm", "ar_light", "Reflex Arm", "\u0630\u0631\u0627\u0639 \u062E\u0627\u0637\u0641\u0629", 2, 400, 1, 0.8, { hpArm: 190, str: 5, aim: 0.03, spd: 0.2 }, { t: "light" });
P("arm", "ar_heavy", "Heavy Combat Arm", "\u0630\u0631\u0627\u0639 \u0642\u062A\u0627\u0644 \u062B\u0642\u064A\u0644\u0629", 3, 800, 2, 2.2, { hpArm: 400, str: 14, stab: 0.08 }, { t: "heavy" });
P("arm", "ar_claw", "Ripper Claw", "\u0645\u062E\u0644\u0628 \u0645\u0645\u0632\u0651\u0642", 4, 950, 2, 1.5, { hpArm: 280, str: 17, climb: 1 }, { t: "claw" });
P("arm", "ar_hydra", "Hydraulic Piledriver", "\u0630\u0631\u0627\u0639 \u0647\u064A\u062F\u0631\u0648\u0644\u064A\u0643\u064A\u0629", 6, 1500, 3, 2.4, { hpArm: 340, str: 24 }, { t: "hydra" });
P("arm", "ar_gyro", "Gyro-Stabilised Arm", "\u0630\u0631\u0627\u0639 \u0628\u0645\u0648\u0627\u0632\u0646 \u062C\u064A\u0631\u0648\u0633\u0643\u0648\u0628\u064A", 7, 1800, 3, 1.4, { hpArm: 270, str: 8, stab: 0.2, aim: 0.05 }, { t: "gyro" });
P("arm", "ar_shield", "Bulwark Arm", "\u0630\u0631\u0627\u0639 \u0627\u0644\u062A\u0631\u0633", 5, 1200, 2, 2.3, { hpArm: 430, str: 10, block: 0.12 }, { t: "shield" });
P("legs", "lg_std", "Standard Legs", "\u0623\u0631\u062C\u0644 \u0642\u064A\u0627\u0633\u064A\u0629", 1, 0, 0, 3, { hpLegs: 480, spd: 13, acc: 34, jump: 15.5, load: 17, climb: 1 }, { t: "std" });
P("legs", "lg_light", "Runner Legs", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0639\u062F\u0651\u0627\u0621", 2, 500, 1, 2, { hpLegs: 360, spd: 15.5, acc: 46, jump: 16.5, load: 13, climb: 1 }, { t: "light" });
P("legs", "lg_heavy", "Anvil Legs", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0633\u0646\u062F\u0627\u0646", 3, 900, 2, 5, { hpLegs: 760, spd: 11.5, acc: 26, jump: 13, load: 28, stab: 0.1 }, { t: "heavy" });
P("legs", "lg_jump", "Hydraulic Springers", "\u0623\u0631\u062C\u0644 \u0642\u0641\u0632 \u0647\u064A\u062F\u0631\u0648\u0644\u064A\u0643\u064A\u0629", 4, 1100, 2, 3, { hpLegs: 430, spd: 13, acc: 36, jump: 23, load: 16, climb: 1 }, { t: "jump" });
P("legs", "lg_rev", "Reverse-Joint Legs", "\u0623\u0631\u062C\u0644 \u0628\u0645\u0641\u0635\u0644 \u0639\u0643\u0633\u064A", 6, 1600, 3, 2.6, { hpLegs: 400, spd: 16, acc: 44, jump: 20, load: 15 }, { t: "rev" });
P("legs", "lg_armor", "Greave Legs", "\u0623\u0631\u062C\u0644 \u0645\u062F\u0631\u0651\u0639\u0629", 7, 1900, 3, 4.4, { hpLegs: 880, spd: 12.3, acc: 28, jump: 14, load: 24, armor: 6 }, { t: "armor" });
P("legs", "lg_sprint", "Afterburn Sprinters", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0633\u0631\u0639\u0629 \u0627\u0644\u0642\u0635\u0648\u0649", 9, 2600, 4, 2.5, { hpLegs: 390, spd: 18, acc: 52, jump: 17, load: 14, en: 10 }, { t: "sprint" });
P("back", "bk_none", "Clean Spine", "\u0638\u0647\u0631 \u062E\u0627\u0644\u064D", 1, 0, 0, 0, { hpBack: 160, spd: 0.4 }, { t: "none" });
P("back", "bk_jet", "Jump Pack", "\u062D\u0642\u064A\u0628\u0629 \u0642\u0641\u0632 \u0646\u0641\u0651\u0627\u062B", 1, 0, 0, 1, { hpBack: 200, jet: 44 }, { t: "jet" });
P("back", "bk_boost", "Rocket Boosters", "\u0645\u0639\u0632\u0651\u0632\u0627\u062A \u0635\u0627\u0631\u0648\u062E\u064A\u0629", 3, 800, 2, 1.4, { hpBack: 210, jet: 58, acc: 6 }, { t: "boost" });
P("back", "bk_wing", "Raptor Flight Rig", "\u0623\u062C\u0646\u062D\u0629 \u0637\u064A\u0631\u0627\u0646", 6, 1900, 3, 1.6, { hpBack: 200, jet: 48, fly: 1 }, { t: "wing" });
P("back", "bk_armor", "Turtleback Plate", "\u062F\u0631\u0639 \u0638\u0647\u0631", 3, 700, 1, 2, { hpBack: 520, armor: 6 }, { t: "armor" });
P("back", "bk_gen", "Auxiliary Generator", "\u0645\u0648\u0644\u0651\u062F \u0645\u0633\u0627\u0639\u062F", 4, 1e3, 2, 1.2, { hpBack: 220, en: 45, reg: 4 }, { t: "gen" });
P("back", "bk_cool", "Radiator Stack", "\u0645\u0634\u0639\u0651\u0627\u062A \u062A\u0628\u0631\u064A\u062F", 4, 1e3, 2, 1, { hpBack: 200, cool: 14 }, { t: "cool" });
P("back", "bk_radar", "Longwatch Radar", "\u0631\u0627\u062F\u0627\u0631 \u0628\u0639\u064A\u062F \u0627\u0644\u0645\u062F\u0649", 5, 1200, 2, 0.8, { hpBack: 190, det: 130, aim: 0.02 }, { t: "radar" });
P("back", "bk_cloak", "Mirage Weave", "\u0646\u0633\u064A\u062C \u0627\u0644\u0633\u0631\u0627\u0628", 8, 2400, 4, 0.7, { hpBack: 170, stealth: 0.3 }, { t: "cloak" });
P("frame", "fr_sport", "Sirocco Coupe", "\u0633\u064A\u0631\u0648\u0643\u0648 \u0631\u064A\u0627\u0636\u064A\u0629", 1, 0, 0, 1.5, { tf: 0.95 }, { v: "car", top: 62, acc: 24, turn: 2.3, grip: 5.5, armor: 0, shell: "sport" });
P("frame", "fr_offroad", "Dune Marauder", "\u063A\u0627\u0632\u064A\u0629 \u0627\u0644\u0643\u062B\u0628\u0627\u0646", 1, 0, 0, 1.8, { tf: 1, hpLegs: 40 }, { v: "car", top: 50, acc: 26, turn: 2.2, grip: 7.5, armor: 6, shell: "offroad", rough: 1 });
P("frame", "fr_bike", "Razorline Bike", "\u062F\u0631\u0627\u062C\u0629 \u0631\u064A\u0632\u0631\u0644\u0627\u064A\u0646", 3, 700, 1, 0.8, { tf: 0.7 }, { v: "car", top: 68, acc: 32, turn: 2.9, grip: 6, armor: -6, shell: "bike" });
P("frame", "fr_truck", "Atlas Hauler", "\u0634\u0627\u062D\u0646\u0629 \u0623\u0637\u0644\u0633", 3, 900, 2, 3.4, { tf: 1.35, hpTorso: 80 }, { v: "car", top: 44, acc: 15, turn: 1.6, grip: 6.5, armor: 16, shell: "truck" });
P("frame", "fr_apc", "Ironback APC", "\u0645\u062F\u0631\u0651\u0639\u0629 \u0623\u064A\u0631\u0648\u0646\u0628\u0627\u0643", 5, 1500, 2, 3.2, { tf: 1.25, armor: 3 }, { v: "car", top: 42, acc: 18, turn: 1.9, grip: 8, armor: 26, shell: "apc", rough: 1 });
P("frame", "fr_race", "Vector GT", "\u0641\u064A\u0643\u062A\u0648\u0631 \u0644\u0644\u0633\u0628\u0627\u0642", 6, 1800, 3, 1.2, { tf: 0.85 }, { v: "car", top: 78, acc: 33, turn: 2.5, grip: 7, armor: -4, shell: "race" });
P("frame", "fr_hover", "Glasswind Skimmer", "\u062D\u0648\u0651\u0627\u0645\u0629 \u063A\u0644\u0627\u0633\u0648\u064A\u0646\u062F", 8, 2500, 4, 1.4, { tf: 0.8 }, { v: "hover", top: 60, acc: 28, turn: 2.6, grip: 2.4, armor: 0, shell: "hover", rough: 1 });
P("frame", "fr_heli", "Kestrel Rotorcraft", "\u0645\u0631\u0648\u062D\u064A\u0629 \u0643\u064A\u0633\u062A\u0631\u064A\u0644", 7, 2300, 3, 1.8, { tf: 1.2 }, { v: "heli", top: 42, acc: 17, turn: 2.2, grip: 2, armor: 0, shell: "heli" });
P("frame", "fr_jet", "Shahin Interceptor", "\u0645\u0642\u0627\u062A\u0644\u0629 \u0634\u0627\u0647\u064A\u0646", 9, 3400, 4, 1.6, { tf: 1.05 }, { v: "jet", top: 92, acc: 30, turn: 1.7, grip: 3, armor: -4, shell: "jet" });
var HD = (id, en, ar, lvl, cost, rar, s, h, c, e) => P("head", id, en, ar, lvl, cost, rar, 0.6, s, { t: "sig", h, c, e });
HD("hd_barq", "Barq Bolt Helm", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0628\u0631\u0642", 2, 500, 2, { hpHead: 190, spd: 0.4, det: 15 }, "angular", "bolt", "fins");
HD("hd_raad", "Raad War Crown", "\u062A\u0627\u062C \u0627\u0644\u0631\u0639\u062F", 4, 900, 3, { hpHead: 330, str: 4 }, "crown", "blades", "cyl");
HD("hd_layth", "Layth Mane", "\u0644\u0628\u062F\u0629 \u0627\u0644\u0644\u064A\u062B", 4, 900, 3, { hpHead: 280, str: 6 }, "lion", "mane", "none");
HD("hd_aqrab", "Aqrab Carapace", "\u0642\u0634\u0631\u0629 \u0627\u0644\u0639\u0642\u0631\u0628", 5, 1100, 3, { hpHead: 230, stealth: 0.08, crit: 0.02 }, "insect", "pincer", "none");
HD("hd_tariq", "Tariq Desert Hood", "\u0644\u062B\u0627\u0645 \u0637\u0627\u0631\u0642", 1, 250, 1, { hpHead: 210, cool: 3 }, "hood", "band", "disc");
HD("hd_najma", "Najma Star Visor", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0646\u062C\u0645\u0629", 3, 700, 2, { hpHead: 175, aim: 0.05 }, "sleek", "star", "wings");
HD("hd_jabal", "Jabal Rampart", "\u062E\u0648\u0630\u0629 \u0627\u0644\u062C\u0628\u0644", 5, 1200, 3, { hpHead: 430, armor: 5 }, "block", "none", "cyl");
HD("hd_sarab", "Sarab Veil", "\u0646\u0642\u0627\u0628 \u0627\u0644\u0633\u0631\u0627\u0628", 7, 1600, 3, { hpHead: 180, stealth: 0.12 }, "hood", "crescent", "none");
HD("hd_mitraqa", "Hardhat Mk-9", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0639\u0645\u0644", 3, 600, 1, { hpHead: 300, str: 5 }, "hardhat", "lampc", "ear");
HD("hd_isar", "Isar Aviator", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0637\u064A\u0651\u0627\u0631", 6, 1300, 3, { hpHead: 200, fly: 0.05, det: 30 }, "aviator", "none", "ear");
HD("hd_namir", "Namir Stalker", "\u0642\u0646\u0627\u0639 \u0627\u0644\u0646\u0645\u0631", 6, 1400, 3, { hpHead: 220, spd: 0.6, crit: 0.02 }, "cat", "none", "none");
HD("hd_tufan", "Tufan Tidemask", "\u0642\u0646\u0627\u0639 \u0627\u0644\u0637\u0648\u0641\u0627\u0646", 5, 1100, 2, { hpHead: 240, cool: 5 }, "finhelm", "fin", "gill");
HD("hd_shihab", "Shihab Comet", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0634\u0647\u0627\u0628", 6, 1300, 3, { hpHead: 185, spd: 0.7 }, "sleek", "comet", "fins");
HD("hd_zalam", "Zalam Void Skull", "\u062C\u0645\u062C\u0645\u0629 \u0627\u0644\u0638\u0644\u0627\u0645", 9, 2400, 4, { hpHead: 260, crit: 0.03, stealth: 0.05 }, "skull", "spikes", "none");
HD("hd_dira", "Dir Sentinel", "\u062E\u0648\u0630\u0629 \u0627\u0644\u062F\u0631\u0639", 3, 700, 2, { hpHead: 320, shreg: 2 }, "knight", "none", "disc");
HD("hd_jamr", "Jamr Fire Marshal", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0625\u0637\u0641\u0627\u0621", 4, 850, 2, { hpHead: 290, cool: 6 }, "hardhat", "siren", "cyl");
HD("hd_thalj", "Thalj Frostcrown", "\u062A\u0627\u062C \u0627\u0644\u062B\u0644\u062C", 7, 1700, 3, { hpHead: 240, cool: 10 }, "crown", "ice", "none");
HD("hd_dheeb", "Dheeb Howler", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0630\u064A\u0628", 5, 1100, 3, { hpHead: 230, det: 40, spd: 0.3 }, "wolf", "none", "none");
HD("hd_tinneen", "Tinneen Wyrmhelm", "\u062E\u0648\u0630\u0629 \u0627\u0644\u062A\u0646\u0651\u064A\u0646", 10, 3200, 4, { hpHead: 320, str: 5, fly: 0.05 }, "dragon", "antler", "none");
HD("hd_rex", "Tyrant Maw", "\u0641\u0643 \u0627\u0644\u0637\u0627\u063A\u064A\u0629", 9, 2700, 4, { hpHead: 400, str: 9 }, "rex", "spikes", "none");
HD("hd_bawsala", "Bawsala Surveyor", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0628\u0648\u0635\u0644\u0629", 4, 900, 2, { hpHead: 210, det: 70 }, "aviator", "radar", "ear");
HD("hd_shifa", "Shifa Medic", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0634\u0641\u0627\u0621", 3, 700, 2, { hpHead: 220, repair: 0.25 }, "round", "siren", "disc");
HD("hd_qatira", "Qatira Stackhead", "\u0631\u0623\u0633 \u0627\u0644\u0642\u0627\u0637\u0631\u0629", 7, 1800, 3, { hpHead: 380, str: 6 }, "barrel", "stack", "cyl");
HD("hd_ghawwas", "Ghawwas Porthole", "\u062E\u0648\u0630\u0629 \u0627\u0644\u063A\u0648\u0651\u0627\u0635", 5, 1e3, 2, { hpHead: 340, armor: 3 }, "diver", "none", "cyl");
HD("hd_faris", "Faris Greathelm", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0641\u0627\u0631\u0633", 6, 1400, 3, { hpHead: 350, block: 0.05 }, "knight", "plume", "none");
HD("hd_kawkab", "Kawkab Observatory", "\u0645\u0631\u0635\u062F \u0627\u0644\u0643\u0648\u0643\u0628", 11, 3400, 6, { hpHead: 200, reg: 2, det: 60 }, "orb", "halo", "none");
HD("hd_khanjar", "Khanjar Shade", "\u0638\u0644 \u0627\u0644\u062E\u0646\u062C\u0631", 6, 1500, 3, { hpHead: 170, stealth: 0.1, crit: 0.03 }, "ninja", "blades", "none");
HD("hd_burkan", "Burkan Caldera", "\u0641\u0648\u0647\u0629 \u0627\u0644\u0628\u0631\u0643\u0627\u0646", 8, 2200, 4, { hpHead: 380, str: 5 }, "block", "vent", "none");
HD("hd_nawah", "Nawah Radiant", "\u062E\u0648\u0630\u0629 \u0627\u0644\u0646\u0648\u0627\u0629", 14, 6e3, 5, { hpHead: 330, aim: 0.05, reg: 2 }, "angular", "crownhalo", "wings");
P("face", "fc_beard", "Plate Beard", "\u0644\u062D\u064A\u0629 \u0645\u0639\u062F\u0646\u064A\u0629", 2, 300, 1, 0.15, { hpHead: 50, str: 1 }, { t: "beard" });
P("face", "fc_fangs", "Fang Guard", "\u0623\u0646\u064A\u0627\u0628", 4, 700, 2, 0.12, { hpHead: 40, crit: 0.01 }, { t: "fangs" });
P("face", "fc_resp", "Rebreather", "\u0643\u0645\u0651\u0627\u0645\u0629 \u062A\u0646\u0641\u0651\u0633", 3, 500, 1, 0.14, { cool: 3 }, { t: "resp" });
P("face", "fc_smile", "Friendly Grin", "\u0627\u0628\u062A\u0633\u0627\u0645\u0629", 1, 150, 0, 0.05, { hpHead: 20 }, { t: "smile" });
P("face", "fc_scarab", "Scarab Plate", "\u0635\u0641\u064A\u062D\u0629 \u0627\u0644\u062C\u0639\u0631\u0627\u0646", 6, 1200, 3, 0.15, { hpHead: 70, armor: 2 }, { t: "scarab" });
P("face", "fc_glass", "Glass Faceshield", "\u062F\u0631\u0639 \u0632\u062C\u0627\u062C\u064A", 5, 900, 2, 0.08, { aim: 0.03, shield: 15 }, { t: "glass" });
P("optics", "op_slit", "Knight Slit", "\u0634\u0642 \u0627\u0644\u0641\u0627\u0631\u0633", 2, 350, 1, 0.05, { hpHead: 25 }, { t: "slit" });
P("optics", "op_round", "Wide Eyes", "\u0639\u064A\u0648\u0646 \u0648\u0627\u0633\u0639\u0629", 1, 150, 0, 0.05, { det: 15 }, { t: "round" });
P("optics", "op_angry", "Predator Eyes", "\u0639\u064A\u0648\u0646 \u0627\u0644\u0645\u0641\u062A\u0631\u0633", 4, 800, 2, 0.06, { crit: 0.015, aim: 0.02 }, { t: "angry" });
P("optics", "op_spider", "Spider Cluster", "\u0639\u064A\u0648\u0646 \u0627\u0644\u0639\u0646\u0643\u0628\u0648\u062A", 7, 1600, 3, 0.08, { det: 55, crit: 0.01 }, { t: "spider" });
P("optics", "op_x", "Cross Reticle", "\u0639\u062F\u0633\u0629 \u0645\u062A\u0642\u0627\u0637\u0639\u0629", 9, 2300, 4, 0.08, { aim: 0.1 }, { t: "x" });
P("sensor", "sn_ears", "Listening Ears", "\u0622\u0630\u0627\u0646 \u0627\u0633\u062A\u0645\u0627\u0639", 2, 350, 1, 0.08, { det: 30 }, { t: "ears" });
P("sensor", "sn_twin", "Twin Masts", "\u0635\u0627\u0631\u064A\u0627\u0646", 4, 700, 2, 0.12, { det: 45, aim: 0.01 }, { t: "twin" });
P("sensor", "sn_feather", "Signal Feathers", "\u0631\u064A\u0634 \u0627\u0644\u0625\u0634\u0627\u0631\u0629", 6, 1300, 3, 0.1, { det: 40, fly: 0.03 }, { t: "feather" });
P("sensor", "sn_drone", "Orbiting Eye", "\u0627\u0644\u0639\u064A\u0646 \u0627\u0644\u062F\u0648\u0651\u0627\u0631\u0629", 10, 2600, 4, 0.15, { det: 95 }, { t: "drone" });
P("torso", "to_cab", "Hauler Cab", "\u0645\u0642\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u0627\u062D\u0646\u0629", 3, 1e3, 2, 5.4, { hpTorso: 780, hpCore: 410, str: 3 }, { t: "std", w: 1.14, d: 1.12, m: "cab" });
P("torso", "to_turb", "Turbine Heart", "\u0642\u0644\u0628 \u0627\u0644\u062A\u0648\u0631\u0628\u064A\u0646", 5, 1500, 3, 3.6, { hpTorso: 560, hpCore: 360, reg: 2, fly: 0.05 }, { t: "aero", w: 1, d: 1, m: "turbine" });
P("torso", "to_pride", "Pride Breastplate", "\u0635\u062F\u0631 \u0627\u0644\u0623\u0633\u062F", 6, 1900, 3, 4.6, { hpTorso: 720, hpCore: 400, str: 6 }, { t: "heavy", w: 1.1, d: 1.08, m: "lion" });
P("torso", "to_ribs", "Null Ribcage", "\u0627\u0644\u0642\u0641\u0635 \u0627\u0644\u0635\u062F\u0631\u064A", 7, 2e3, 3, 2.9, { hpTorso: 480, hpCore: 370, spd: 0.8, crit: 0.02 }, { t: "slim", w: 0.92, d: 0.9, m: "ribs" });
P("torso", "to_knight", "Royal Cuirass", "\u062F\u0631\u0639 \u0627\u0644\u0641\u0631\u0648\u0633\u064A\u0629", 6, 1800, 3, 5, { hpTorso: 800, hpCore: 400, block: 0.05 }, { t: "heavy", w: 1.06, d: 1.04, m: "crest" });
P("torso", "to_boiler", "Iron Boiler", "\u0627\u0644\u0645\u0631\u062C\u0644 \u0627\u0644\u062D\u062F\u064A\u062F\u064A", 8, 2400, 3, 6.8, { hpTorso: 980, hpCore: 470, str: 6, spd: -0.5 }, { t: "siege", w: 1.22, d: 1.26, m: "boiler" });
P("torso", "to_scale", "Dragonscale Hull", "\u062D\u0631\u0627\u0634\u0641 \u0627\u0644\u062A\u0646\u0651\u064A\u0646", 10, 3300, 4, 4.4, { hpTorso: 760, hpCore: 420, armor: 8, fly: 0.05 }, { t: "aero", w: 1.06, d: 1.05, m: "scales" });
P("torso", "to_crystal", "Prism Lattice", "\u0634\u0628\u0643\u0629 \u0627\u0644\u0645\u0646\u0634\u0648\u0631", 12, 4200, 6, 3.4, { hpTorso: 600, hpCore: 380, shield: 60, reg: 2 }, { t: "slim", w: 1, d: 0.96, m: "crystal" });
P("torso", "to_star", "Radiant Chassis", "\u0647\u064A\u0643\u0644 \u0627\u0644\u0646\u0648\u0627\u0629", 14, 6500, 5, 4.2, { hpTorso: 820, hpCore: 480, reg: 3, armor: 6 }, { t: "aero", w: 1.08, d: 1.06, m: "radiant" });
P("plating", "pl_scale", "Layered Scales", "\u062D\u0631\u0627\u0634\u0641 \u0645\u062A\u0631\u0627\u0643\u0628\u0629", 6, 1700, 3, 2.4, { armor: 34, cool: 2 }, { t: 5 });
P("plating", "pl_spike", "Spiked Plate", "\u0635\u0641\u0627\u0626\u062D \u0634\u0648\u0643\u064A\u0629", 7, 2100, 3, 3.4, { armor: 38, str: 4 }, { t: 6 });
P("plating", "pl_nano", "Nano Weave", "\u0646\u0633\u064A\u062C \u0646\u0627\u0646\u0648\u064A", 11, 3600, 4, 1.4, { armor: 40, repair: 0.2 }, { t: 7 });
P("core", "co_ember", "Ember Furnace", "\u0641\u0631\u0646 \u0627\u0644\u062C\u0645\u0631", 5, 1400, 3, 1.1, { en: 130, reg: 17, str: 3 }, { c: 6 });
P("core", "co_frost", "Glacier Coil", "\u0645\u0644\u0641 \u0627\u0644\u062C\u0644\u064A\u062F", 6, 1600, 3, 1, { en: 135, reg: 15, cool: 10 }, { c: 7 });
P("core", "co_storm", "Storm Dynamo", "\u0645\u0648\u0644\u0651\u062F \u0627\u0644\u0639\u0627\u0635\u0641\u0629", 8, 2400, 4, 0.9, { en: 125, reg: 22 }, { c: 8 });
P("core", "co_heart", "Radiant Heart", "\u0627\u0644\u0642\u0644\u0628 \u0627\u0644\u0645\u0634\u0639", 14, 6e3, 5, 1.2, { en: 200, reg: 22, hpCore: 50 }, { c: 9 });
P("cooling", "cl_grid", "Heat Grid", "\u0634\u0628\u0643\u0629 \u062D\u0631\u0627\u0631\u064A\u0629", 3, 700, 1, 0.5, { cool: 24 }, { t: 4 });
P("cooling", "cl_fins", "Radiator Wings", "\u0623\u062C\u0646\u062D\u0629 \u0645\u0634\u0639\u0651\u0629", 7, 1800, 3, 0.7, { cool: 32 }, { t: 5 });
P("shieldgen", "sg_twin", "Twin Emitters", "\u0628\u0627\u0639\u062B\u0627\u0646 \u062A\u0648\u0623\u0645\u0627\u0646", 5, 1400, 2, 0.8, { shield: 200, shreg: 20 }, { t: 4 });
P("shieldgen", "sg_aegis", "Aegis Core", "\u0646\u0648\u0627\u0629 \u0627\u0644\u062A\u0631\u0633", 10, 3200, 4, 1.1, { shield: 300, shreg: 24 }, { t: 5 });
P("arm", "ar_drill", "Tunnel Drill", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0645\u062B\u0642\u0627\u0628", 4, 1e3, 2, 2, { hpArm: 330, str: 16 }, { t: "drill" });
P("arm", "ar_saw", "Rotary Saw", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0645\u0646\u0634\u0627\u0631", 6, 1500, 3, 1.8, { hpArm: 290, str: 18, crit: 0.01 }, { t: "saw" });
P("arm", "ar_tread", "Tread Bracer", "\u0630\u0631\u0627\u0639 \u0627\u0644\u062C\u0646\u0632\u064A\u0631", 5, 1200, 2, 2.4, { hpArm: 420, str: 12 }, { t: "tread" });
P("arm", "ar_wing", "Feather Bracer", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0631\u064A\u0634", 6, 1500, 3, 1, { hpArm: 230, str: 7, fly: 0.03, aim: 0.03 }, { t: "wing" });
P("arm", "ar_scale", "Wyrm Claw", "\u0645\u062E\u0644\u0628 \u0627\u0644\u062A\u0646\u0651\u064A\u0646", 9, 2500, 4, 1.8, { hpArm: 360, str: 20, climb: 1 }, { t: "scale" });
P("arm", "ar_knight", "Gauntlet Arm", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0642\u0641\u0627\u0632", 5, 1300, 2, 1.9, { hpArm: 380, str: 13, block: 0.05 }, { t: "knight" });
P("arm", "ar_crystal", "Prism Arm", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0645\u0646\u0634\u0648\u0631", 11, 3200, 6, 1.2, { hpArm: 270, str: 9, aim: 0.05, crit: 0.01 }, { t: "crystal" });
P("arm", "ar_star", "Radiant Arm", "\u0630\u0631\u0627\u0639 \u0627\u0644\u0646\u0648\u0627\u0629", 13, 4600, 5, 1.6, { hpArm: 380, str: 16, aim: 0.05, stab: 0.1 }, { t: "star" });
P("legs", "lg_tread", "Tread Boots", "\u0623\u0631\u062C\u0644 \u0627\u0644\u062C\u0646\u0632\u064A\u0631", 5, 1400, 2, 5.2, { hpLegs: 820, spd: 12, acc: 30, jump: 12, load: 30, stab: 0.12 }, { t: "tread" });
P("legs", "lg_paw", "Beast Haunches", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0645\u0641\u062A\u0631\u0633", 6, 1700, 3, 2.8, { hpLegs: 460, spd: 16.5, acc: 48, jump: 21, load: 17, climb: 1 }, { t: "paw" });
P("legs", "lg_flare", "Flared Greaves", "\u0623\u0631\u062C\u0644 \u0648\u0627\u0633\u0639\u0629", 3, 900, 1, 3.4, { hpLegs: 560, spd: 13.2, acc: 36, jump: 15, load: 20, climb: 1 }, { t: "flare" });
P("legs", "lg_knight", "Sabaton Legs", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0641\u0627\u0631\u0633", 6, 1700, 3, 3.8, { hpLegs: 700, spd: 14, acc: 36, jump: 15.5, load: 22, block: 0.03 }, { t: "knight" });
P("legs", "lg_rocket", "Rocket Heels", "\u0643\u0639\u0648\u0628 \u0635\u0627\u0631\u0648\u062E\u064A\u0629", 7, 2e3, 3, 3, { hpLegs: 440, spd: 14.5, acc: 42, jump: 26, load: 18 }, { t: "rocket" });
P("legs", "lg_talon", "Raptor Talons", "\u0645\u062E\u0627\u0644\u0628 \u0627\u0644\u062C\u0627\u0631\u062D", 8, 2200, 3, 2.4, { hpLegs: 410, spd: 17, acc: 50, jump: 22, load: 16 }, { t: "talon" });
P("legs", "lg_crystal", "Prism Legs", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0645\u0646\u0634\u0648\u0631", 11, 3300, 6, 2.6, { hpLegs: 480, spd: 17, acc: 50, jump: 19, load: 18, shield: 30 }, { t: "crystal" });
P("legs", "lg_star", "Radiant Legs", "\u0623\u0631\u062C\u0644 \u0627\u0644\u0646\u0648\u0627\u0629", 14, 5e3, 5, 3.2, { hpLegs: 680, spd: 17, acc: 50, jump: 20, load: 24, climb: 1 }, { t: "star" });
P("back", "bk_cape", "Marshal Cape", "\u0639\u0628\u0627\u0621\u0629 \u0627\u0644\u0645\u0627\u0631\u0634\u0627\u0644", 4, 1e3, 2, 0.9, { hpBack: 300, armor: 3, block: 0.03 }, { t: "cape" });
P("back", "bk_wyrm", "Wyrm Wings", "\u0623\u062C\u0646\u062D\u0629 \u0627\u0644\u062A\u0646\u0651\u064A\u0646", 10, 3400, 4, 1.8, { hpBack: 240, jet: 52, fly: 1 }, { t: "wyrm" });
P("back", "bk_tail", "Stinger Tail", "\u0630\u064A\u0644 \u0627\u0644\u0639\u0642\u0631\u0628", 6, 1700, 3, 1.4, { hpBack: 280, str: 8, crit: 0.02 }, { t: "tail" });
P("back", "bk_drones", "Drone Rack", "\u062D\u0627\u0636\u0646\u0629 \u0627\u0644\u0645\u0633\u064A\u0651\u0631\u0627\u062A", 7, 1900, 3, 1.3, { hpBack: 230, det: 60, repair: 0.2 }, { t: "drones" });
P("back", "bk_spikes", "Spine Spikes", "\u0623\u0634\u0648\u0627\u0643 \u0627\u0644\u0638\u0647\u0631", 5, 1200, 2, 1.5, { hpBack: 400, armor: 4, str: 3 }, { t: "spikes" });
P("back", "bk_disc", "Gravity Disc", "\u0642\u0631\u0635 \u0627\u0644\u062C\u0627\u0630\u0628\u064A\u0629", 9, 2600, 4, 1, { hpBack: 210, jet: 60, reg: 2 }, { t: "disc" });
P("back", "bk_tanks", "Twin Tanks", "\u062E\u0632\u0651\u0627\u0646\u0627\u0646", 3, 700, 1, 1.6, { hpBack: 260, en: 30, cool: 6 }, { t: "tanks" });
P("back", "bk_star", "Radiant Wings", "\u0623\u062C\u0646\u062D\u0629 \u0627\u0644\u0646\u0648\u0627\u0629", 14, 6e3, 5, 1.4, { hpBack: 280, jet: 60, fly: 1, reg: 2 }, { t: "star" });
var FR = (id, en, ar, lvl, cost, rar, mass, s, look) => P("frame", id, en, ar, lvl, cost, rar, mass, s, look);
FR("fr_muscle", "Haddad Muscle", "\u062D\u062F\u0651\u0627\u062F \u0627\u0644\u0643\u0644\u0627\u0633\u064A\u0643\u064A\u0629", 2, 500, 1, 1.7, { tf: 0.95 }, { v: "car", top: 65, acc: 28, turn: 2.1, grip: 5, armor: 4, shell: "muscle" });
FR("fr_tank", "Jabal Battle Tank", "\u062F\u0628\u0651\u0627\u0628\u0629 \u0627\u0644\u062C\u0628\u0644", 5, 1700, 3, 4.2, { tf: 1.35, armor: 4 }, { v: "car", top: 36, acc: 18, turn: 2, grip: 9, armor: 34, shell: "tank", rough: 1 });
FR("fr_fire", "Jamr Fire Engine", "\u0633\u064A\u0627\u0631\u0629 \u0625\u0637\u0641\u0627\u0621 \u0627\u0644\u062C\u0645\u0631", 4, 1100, 2, 3.2, { tf: 1.3, hpTorso: 60 }, { v: "car", top: 48, acc: 18, turn: 1.7, grip: 7, armor: 14, shell: "fire" });
FR("fr_medic", "Shifa Response Van", "\u0625\u0633\u0639\u0627\u0641 \u0627\u0644\u0634\u0641\u0627\u0621", 3, 800, 1, 2.4, { tf: 1.05 }, { v: "car", top: 56, acc: 22, turn: 2, grip: 7, armor: 8, shell: "van" });
FR("fr_loco", "Qatira Locomotive", "\u0642\u0627\u0637\u0631\u0629 \u0627\u0644\u062D\u062F\u064A\u062F", 7, 2300, 3, 5, { tf: 1.45, hpTorso: 100 }, { v: "car", top: 58, acc: 14, turn: 1.4, grip: 9, armor: 30, shell: "loco" });
FR("fr_boat", "Ghawwas Hydrofoil", "\u0632\u0648\u0631\u0642 \u0627\u0644\u063A\u0648\u0651\u0627\u0635", 5, 1500, 2, 2, { tf: 1.1 }, { v: "hover", top: 56, acc: 24, turn: 2.3, grip: 3, armor: 8, shell: "boat", rough: 1 });
FR("fr_saucer", "Kawkab Saucer", "\u0635\u062D\u0646 \u0627\u0644\u0643\u0648\u0643\u0628", 11, 4200, 6, 1.6, { tf: 0.9 }, { v: "heli", top: 56, acc: 30, turn: 3, grip: 2, armor: 4, shell: "saucer" });
FR("fr_stealth", "Zalam Nightwing", "\u062C\u0646\u0627\u062D \u0627\u0644\u0638\u0644\u0627\u0645", 10, 3800, 4, 1.7, { tf: 1.05, stealth: 0.05 }, { v: "jet", top: 96, acc: 32, turn: 1.8, grip: 3, armor: 0, shell: "stealth" });
FR("fr_star", "Nawah Starfighter", "\u0645\u0631\u0643\u0628\u0629 \u0627\u0644\u0646\u0648\u0627\u0629", 14, 7e3, 5, 1.8, { tf: 0.9 }, { v: "jet", top: 104, acc: 36, turn: 2, grip: 3, armor: 6, shell: "star" });
FR("fr_lion", "Layth Pride Beast", "\u0648\u062D\u0634 \u0627\u0644\u0644\u064A\u062B", 4, 1300, 3, 2, { tf: 1.05, str: 4 }, { v: "beast", top: 27, acc: 70, turn: 7, grip: 8, armor: 10, shell: "lion", rough: 1 });
FR("fr_wolf", "Dheeb Pack Beast", "\u0648\u062D\u0634 \u0627\u0644\u0630\u064A\u0628", 5, 1500, 3, 1.6, { tf: 0.9 }, { v: "beast", top: 31, acc: 80, turn: 8, grip: 8, armor: 2, shell: "wolf", rough: 1 });
FR("fr_tiger", "Namir Shadow Beast", "\u0648\u062D\u0634 \u0627\u0644\u0646\u0645\u0631", 6, 1700, 3, 1.7, { tf: 0.85, stealth: 0.05 }, { v: "beast", top: 32, acc: 85, turn: 8, grip: 8, armor: 0, shell: "tiger", rough: 1 });
FR("fr_rex", "Tyrant Rex", "\u0627\u0644\u0637\u0627\u063A\u064A\u0629 \u0631\u0643\u0633", 9, 3200, 4, 3.6, { tf: 1.3, hpTorso: 120, str: 8 }, { v: "beast", top: 23, acc: 50, turn: 5, grip: 8, armor: 24, shell: "rex", rough: 1 });
FR("fr_scorpion", "Aqrab Stinger", "\u0627\u0644\u0639\u0642\u0631\u0628 \u0627\u0644\u0644\u0627\u0633\u0639", 5, 1500, 3, 2.2, { tf: 1.1, crit: 0.01 }, { v: "beast", top: 25, acc: 75, turn: 7, grip: 9, armor: 18, shell: "scorpion", rough: 1 });
FR("fr_dragon", "Tinneen Wyrm", "\u0627\u0644\u062A\u0646\u0651\u064A\u0646 \u0627\u0644\u0637\u0627\u0626\u0631", 11, 4500, 4, 2.6, { tf: 1.2 }, { v: "heli", top: 58, acc: 26, turn: 2.6, grip: 2, armor: 12, shell: "dragon" });
FR("fr_falcon", "Saqqar Great Falcon", "\u0627\u0644\u0635\u0642\u0631 \u0627\u0644\u062C\u0627\u0631\u062D", 7, 2400, 3, 1.4, { tf: 0.95 }, { v: "jet", top: 78, acc: 32, turn: 2.6, grip: 3, armor: -2, shell: "falcon" });
P("protocol", "pr_assault", "Assault", "\u0627\u0642\u062A\u062D\u0627\u0645", 1, 0, 0, 0, { aim: 0.02, stab: 0.05 }, { ab: "overdrive", cd: 24, dur: 6 });
P("protocol", "pr_scout", "Scout", "\u0643\u0634\u0651\u0627\u0641", 1, 0, 0, 0, { spd: 1.2, det: 50 }, { ab: "pulse", cd: 20, dur: 7 });
P("protocol", "pr_tank", "Tank", "\u062F\u0628\u0651\u0627\u0628\u0629", 1, 0, 0, 0, { hpTorso: 90, armor: 4 }, { ab: "bastion", cd: 26, dur: 5 });
P("protocol", "pr_support", "Support", "\u0625\u0633\u0646\u0627\u062F", 2, 500, 1, 0, { repair: 0.5, shreg: 4 }, { ab: "mend", cd: 22, dur: 0 });
P("protocol", "pr_sniper", "Sniper", "\u0642\u0646\u0651\u0627\u0635", 3, 700, 1, 0, { aim: 0.08, crit: 0.03 }, { ab: "focus", cd: 22, dur: 6 });
P("protocol", "pr_heavy", "Heavy Assault", "\u0627\u0642\u062A\u062D\u0627\u0645 \u062B\u0642\u064A\u0644", 4, 900, 2, 0, { stab: 0.12, hpTorso: 40 }, { ab: "barrage", cd: 28, dur: 0 });
P("protocol", "pr_engineer", "Engineer", "\u0645\u0647\u0646\u062F\u0633", 5, 1100, 2, 0, { repair: 0.8, en: 15 }, { ab: "turret", cd: 34, dur: 25 });
P("protocol", "pr_aerial", "Aerial Combat", "\u0642\u062A\u0627\u0644 \u062C\u0648\u064A", 6, 1300, 2, 0, { fly: 0.15, jet: 6 }, { ab: "updraft", cd: 20, dur: 6 });
P("protocol", "pr_stealth", "Stealth", "\u062A\u062E\u0641\u064D\u0651", 7, 1600, 3, 0, { stealth: 0.12, crit: 0.02 }, { ab: "cloak", cd: 26, dur: 8 });
P("protocol", "pr_exp", "Experimental", "\u062A\u062C\u0631\u064A\u0628\u064A", 10, 3e3, 6, 0, { reg: 2 }, { ab: "well", cd: 30, dur: 5 });
P("protocol", "pr_pyro", "Pyromancer", "\u0645\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631", 4, 900, 2, 0, { cool: 6 }, { ab: "firestorm", cd: 24, dur: 4 });
P("protocol", "pr_cryo", "Cryo Warden", "\u062D\u0627\u0631\u0633 \u0627\u0644\u062C\u0644\u064A\u062F", 5, 1100, 2, 0, { cool: 8 }, { ab: "frost", cd: 24, dur: 0 });
P("protocol", "pr_breaker", "Earthbreaker", "\u0645\u062D\u0637\u0651\u0645 \u0627\u0644\u0623\u0631\u0636", 4, 1e3, 2, 0, { str: 8 }, { ab: "slam", cd: 18, dur: 0 });
P("protocol", "pr_blink", "Phase Runner", "\u0639\u0627\u0628\u0631 \u0627\u0644\u0637\u0648\u0631", 6, 1400, 3, 0, { spd: 0.8 }, { ab: "blink", cd: 9, dur: 0 });
P("protocol", "pr_swarm", "Swarm Keeper", "\u0631\u0627\u0639\u064A \u0627\u0644\u0633\u0631\u0628", 7, 1700, 3, 0, { det: 30 }, { ab: "drones", cd: 30, dur: 18 });
P("protocol", "pr_leech", "Leech", "\u0645\u0627\u0635\u0651 \u0627\u0644\u0637\u0627\u0642\u0629", 7, 1700, 3, 0, { crit: 0.02 }, { ab: "leech", cd: 26, dur: 7 });
P("protocol", "pr_beast", "Berserker", "\u0627\u0644\u062B\u0627\u0626\u0631", 5, 1200, 2, 0, { str: 6, spd: 0.4 }, { ab: "rage", cd: 26, dur: 8 });
P("protocol", "pr_strike", "Strike Caller", "\u0645\u0646\u0627\u062F\u064A \u0627\u0644\u0642\u0635\u0641", 8, 2e3, 3, 0, { det: 40 }, { ab: "airstrike", cd: 32, dur: 0 });
P("protocol", "pr_emp", "Disruptor", "\u0627\u0644\u0645\u0634\u0648\u0651\u0634", 8, 2e3, 3, 0, { reg: 1.5 }, { ab: "emp", cd: 28, dur: 0 });
P("protocol", "pr_dome", "Bulwark Keeper", "\u062D\u0627\u0645\u064A \u0627\u0644\u0642\u0628\u0629", 6, 1500, 2, 0, { shreg: 4, armor: 3 }, { ab: "dome", cd: 30, dur: 9 });
var PARTS = Object.fromEntries(L.map((p) => [p.id, p]));
var PARTS_BY = {};
for (const p of L) (PARTS_BY[p.kind] ??= []).push(p);
var STARTER_PARTS = L.filter((p) => p.cost === 0).map((p) => p.id);

// shared/data/weapons.ts
var W = [];
var A = (id, fam, en, ar, kind, mount, lvl, cost, v, fx, look, x = {}) => {
  const [dmg, rpm, range, spread, recoil, mag, reload, vel, pen, en_, heat, dur, crit, pellets, splash, mass] = v;
  W.push({ id, fam, n: [en, ar], kind, mount, lvl, cost, dmg, rpm, range, spread, recoil, mag, reload, vel, pen, en: en_, heat, dur, crit, pellets, splash, mass, fx, look, ...x });
};
A("w_erifle", "energy", "Volt Carbine", "\u0643\u0627\u0631\u0628\u064A\u0646 \u0641\u0648\u0644\u062A", "hit", "arm", 1, 0, [19, 420, 190, 1, 0.5, 32, 1.5, 0, 0.1, 0.5, 2.6, 100, 0.05, 1, 0, 0.8], "volt", { t: "rifle" });
A("w_hmg", "hmg", "Rasp Heavy Machine Gun", "\u0631\u0634\u0627\u0634 \u0631\u0627\u0633\u0628 \u0627\u0644\u062B\u0642\u064A\u0644", "hit", "arm", 1, 450, [15, 660, 170, 2, 0.9, 90, 2.9, 0, 0.16, 0, 2.2, 130, 0.04, 1, 0, 1.8], "slug", { t: "hmg" });
A("w_plasma", "plasma", "Sunspot Plasma Cannon", "\u0645\u062F\u0641\u0639 \u0628\u0644\u0627\u0632\u0645\u0627", "proj", "arm", 3, 900, [78, 95, 170, 0.8, 1.8, 10, 2.2, 95, 0.12, 4, 13, 110, 0.05, 1, 4.5, 1.9], "plasma", { t: "cannon" });
A("w_laser", "laser", "Needle Laser", "\u0644\u064A\u0632\u0631 \u0627\u0644\u0625\u0628\u0631\u0629", "beam", "arm", 4, 1e3, [11, 900, 210, 0, 0.05, 999, 0.1, 0, 0.2, 1.1, 2.3, 90, 0.03, 1, 0, 1], "laser", { t: "laser" });
A("w_sniper", "sniper", "Longbow Rail Rifle", "\u0628\u0646\u062F\u0642\u064A\u0629 \u0642\u0646\u0635 \u0643\u0647\u0631\u0648\u0645\u063A\u0646\u0627\u0637\u064A\u0633\u064A\u0629", "hit", "arm", 3, 1100, [165, 38, 480, 0.05, 4, 5, 2.6, 0, 0.45, 9, 24, 90, 0.12, 1, 0, 1.7], "rail", { t: "sniper" });
A("w_shotgun", "shotgun", "Breacher Scattergun", "\u0628\u0646\u062F\u0642\u064A\u0629 \u062E\u0631\u0637\u0648\u0634", "hit", "arm", 2, 600, [14, 82, 62, 5.2, 2.6, 8, 2.1, 0, 0.06, 0, 7, 110, 0.04, 11, 0, 1.3], "slug", { t: "shotgun" });
A("w_dual", "dual", "Twinfang Pistols", "\u0645\u0633\u062F\u0633\u0627\u0646 \u062A\u0648\u0623\u0645\u0627\u0646", "hit", "arm", 2, 550, [23, 330, 120, 1.6, 0.7, 24, 1.1, 0, 0.08, 0, 2.6, 80, 0.1, 1, 0, 0.5], "volt", { t: "pistol" });
A("w_rocket", "rocket", "Hammerhead Launcher", "\u0642\u0627\u0630\u0641 \u0647\u0627\u0645\u0631\u0647\u064A\u062F", "proj", "any", 4, 1200, [130, 48, 260, 0.6, 3, 4, 3, 70, 0.22, 0, 12, 100, 0.04, 1, 8, 2.2], "rocket", { t: "rocket" });
A("w_missile", "missile", "Swarmhive Missiles", "\u0635\u0648\u0627\u0631\u064A\u062E \u0627\u0644\u0633\u0631\u0628", "proj", "shoulder", 3, 900, [42, 190, 300, 5, 0.6, 6, 4.2, 60, 0.12, 2, 5, 90, 0.03, 1, 4.5, 1.6], "rocket", { t: "pod" }, { homing: 2.4 });
A("w_shcannon", "shoulder", "Thunderhead Cannon", "\u0645\u062F\u0641\u0639 \u0643\u062A\u0641 \u062B\u0646\u062F\u0631\u0647\u064A\u062F", "proj", "shoulder", 2, 700, [120, 34, 280, 0.4, 2.5, 3, 3.4, 130, 0.32, 5, 16, 120, 0.06, 1, 5, 2.4], "shell", { t: "shcannon" }, { grav: 9 });
A("w_autocan", "shoulder", "Pinion Autocannon", "\u0645\u062F\u0641\u0639 \u0643\u062A\u0641 \u0622\u0644\u064A", "hit", "shoulder", 1, 400, [13, 480, 160, 2.2, 0.4, 60, 3, 0, 0.12, 0, 1.8, 100, 0.03, 1, 0, 1.4], "slug", { t: "autocan" });
A("w_lance", "antiarmor", "Tungsten Lance", "\u0631\u0645\u062D \u0627\u0644\u062A\u0646\u063A\u0633\u062A\u0646", "proj", "any", 7, 2e3, [190, 26, 340, 0.1, 4, 2, 3.2, 190, 0.7, 8, 26, 90, 0.05, 1, 1.5, 2.3], "rail", { t: "lance" });
A("w_arc", "experimental", "Tesla Arc Projector", "\u0642\u0627\u0630\u0641 \u0642\u0648\u0633 \u062A\u0633\u0644\u0627", "beam", "arm", 8, 2600, [15, 720, 75, 0, 0.1, 999, 0.1, 0, 0.35, 1.7, 2.9, 80, 0.05, 1, 0, 1.4], "arc", { t: "arc" }, { arc: 1 });
A("w_singular", "experimental", "Singularity Mortar", "\u0647\u0627\u0648\u0646 \u0627\u0644\u062A\u0641\u0631\u0651\u062F", "proj", "any", 11, 4200, [150, 30, 260, 0.6, 3, 2, 4, 62, 0.3, 14, 30, 80, 0.06, 1, 11, 2.4], "void", { t: "orb" }, { grav: 14 });
A("m_sword", "sword", "Photon Sabre", "\u0633\u064A\u0641 \u0627\u0644\u0641\u0648\u062A\u0648\u0646", "melee", "arm", 1, 0, [95, 95, 7.5, 0, 0, 0, 0, 0, 0.25, 4, 3, 120, 0.08, 1, 0, 0.6], "esword", { t: "sword" }, { reach: 7.5, stagger: 18 });
A("m_blade", "blade", "Mechanical Falchion", "\u0646\u0635\u0644 \u0645\u064A\u0643\u0627\u0646\u064A\u0643\u064A", "melee", "arm", 2, 500, [88, 115, 7, 0, 0, 0, 0, 0, 0.15, 2, 0, 150, 0.12, 1, 0, 0.8], "steel", { t: "blade" }, { reach: 7, stagger: 16 });
A("m_axe", "axe", "Reaver Axe", "\u0641\u0623\u0633 \u0627\u0644\u062D\u0627\u0635\u062F", "melee", "arm", 4, 1e3, [150, 66, 7.8, 0, 0, 0, 0, 0, 0.3, 5, 0, 150, 0.08, 1, 0, 1.5], "steel", { t: "axe" }, { reach: 7.8, stagger: 30 });
A("m_hammer", "hammer", "Forge Hammer", "\u0645\u0637\u0631\u0642\u0629 \u0627\u0644\u0645\u0635\u0647\u0631", "melee", "arm", 6, 1500, [195, 50, 7.8, 0, 0, 0, 0, 0, 0.2, 7, 0, 170, 0.05, 1, 3, 2.6], "steel", { t: "hammer" }, { reach: 7.8, stagger: 55 });
A("s_shield", "shield", "Aegis Projector", "\u0645\u064F\u0633\u0642\u0650\u0637 \u0627\u0644\u062F\u0631\u0639", "shield", "arm", 2, 600, [35, 80, 6, 0, 0, 0, 0, 0, 0.05, 3, 0, 220, 0.02, 1, 0, 1.4], "shield", { t: "shield" }, { reach: 6, stagger: 24 });
A("w_flame", "flame", "Jamr Flamethrower", "\u0642\u0627\u0630\u0641 \u0627\u0644\u0644\u0647\u0628", "beam", "arm", 3, 900, [9, 780, 42, 0, 0.05, 999, 0.1, 0, 0.25, 0.9, 2.5, 100, 0.02, 1, 0, 1.6], "flame", { t: "flame" }, { st: "burn" });
A("w_cryo", "cryo", "Thalj Cryo Lance", "\u0631\u0645\u062D \u0627\u0644\u062C\u0644\u064A\u062F", "beam", "arm", 5, 1300, [8, 780, 110, 0, 0.05, 999, 0.1, 0, 0.2, 1, 2, 95, 0.02, 1, 0, 1.3], "cryo", { t: "cryo" }, { st: "chill" });
A("w_gatling", "hmg", "Sandstorm Gatling", "\u063A\u0627\u062A\u0644\u064A\u0646\u063A \u0627\u0644\u0639\u0627\u0635\u0641\u0629", "hit", "arm", 6, 1700, [11, 1050, 150, 2.6, 0.6, 160, 3.6, 0, 0.14, 0, 1.5, 120, 0.03, 1, 0, 2.5], "slug", { t: "gatling" });
A("w_grenade", "rocket", "Rimal Grenade Launcher", "\u0642\u0627\u0630\u0641 \u0642\u0646\u0627\u0628\u0644 \u0631\u0645\u0627\u0644", "proj", "arm", 3, 850, [72, 110, 130, 1.4, 1.6, 6, 2.6, 58, 0.12, 0, 8, 100, 0.04, 1, 6.5, 1.6], "shell", { t: "grenade" }, { grav: 22 });
A("w_burst", "energy", "Triad Burst Rifle", "\u0628\u0646\u062F\u0642\u064A\u0629 \u0627\u0644\u0631\u0634\u0642\u0627\u062A", "hit", "arm", 4, 1e3, [15, 210, 230, 0.9, 1.2, 24, 1.7, 0, 0.16, 1, 5, 95, 0.07, 3, 0, 1], "volt", { t: "burst" });
A("w_rail", "sniper", "Shahab Railgun", "\u0645\u062F\u0641\u0639 \u0627\u0644\u0634\u0647\u0627\u0628", "hit", "any", 10, 3200, [240, 24, 560, 0.04, 5, 3, 3.4, 0, 0.6, 16, 34, 80, 0.12, 1, 0, 2.6], "rail", { t: "rail" });
A("w_sonic", "experimental", "Sada Sonic Cannon", "\u0645\u062F\u0641\u0639 \u0627\u0644\u0635\u062F\u0649", "proj", "arm", 7, 1900, [64, 105, 90, 0.5, 1.4, 12, 1.9, 120, 0.45, 5, 10, 90, 0.04, 1, 5, 1.7], "sonic", { t: "sonic" }, { stagger: 26 });
A("w_disc", "experimental", "Halo Disc Thrower", "\u0642\u0627\u0630\u0641 \u0627\u0644\u0623\u0642\u0631\u0627\u0635", "proj", "arm", 6, 1600, [58, 150, 160, 0.8, 0.9, 10, 1.6, 88, 0.3, 2, 6, 90, 0.12, 1, 0.6, 1.1], "disc", { t: "disc" }, { homing: 1.1 });
A("w_crossbow", "sniper", "Qaws Bolt Caster", "\u0642\u0648\u0633 \u0627\u0644\u0635\u0648\u0627\u0639\u0642", "proj", "arm", 5, 1200, [128, 58, 330, 0.1, 2.2, 1, 0.95, 210, 0.42, 4, 8, 90, 0.16, 1, 0.6, 1.2], "volt", { t: "bow" }, { st: "shock" });
A("w_shlaser", "laser", "Watchman Laser", "\u0644\u064A\u0632\u0631 \u0627\u0644\u062D\u0627\u0631\u0633", "beam", "shoulder", 6, 1500, [7, 700, 180, 0, 0.02, 999, 0.1, 0, 0.2, 0.7, 1.9, 90, 0.03, 1, 0, 1.2], "laser", { t: "shlaser" });
A("w_mortar", "shoulder", "Burkan Mortar", "\u0647\u0627\u0648\u0646 \u0627\u0644\u0628\u0631\u0643\u0627\u0646", "proj", "shoulder", 8, 2200, [150, 24, 220, 1, 3, 2, 3.8, 70, 0.2, 0, 14, 110, 0.04, 1, 9.5, 2.8], "fire", { t: "mortar" }, { grav: 20, st: "burn" });
A("w_quad", "missile", "Rubai Rocket Battery", "\u0631\u0627\u062C\u0645\u0629 \u0631\u0628\u0627\u0639\u064A\u0629", "proj", "shoulder", 7, 1900, [66, 260, 260, 3.5, 1, 4, 5, 75, 0.18, 0, 6, 95, 0.04, 1, 5.5, 2.2], "rocket", { t: "quad" }, { homing: 1.4 });
A("w_tesla", "experimental", "Storm Pylon", "\u0628\u0631\u062C \u0627\u0644\u0639\u0627\u0635\u0641\u0629", "beam", "shoulder", 9, 2600, [10, 520, 65, 0, 0.02, 999, 0.1, 0, 0.35, 1.2, 2.2, 85, 0.04, 1, 0, 1.6], "arc", { t: "pylon" }, { arc: 1, st: "shock" });
A("m_khanjar", "blade", "Twin Khanjars", "\u062E\u0646\u062C\u0631\u0627\u0646", "melee", "arm", 5, 1300, [62, 185, 6.2, 0, 0, 0, 0, 0, 0.22, 2, 0, 130, 0.2, 1, 0, 0.6], "steel", { t: "khanjar" }, { reach: 6.2, stagger: 11 });
A("m_spear", "blade", "Rumh Pike", "\u0627\u0644\u0631\u0645\u062D \u0627\u0644\u0637\u0648\u064A\u0644", "melee", "arm", 6, 1500, [118, 82, 10.5, 0, 0, 0, 0, 0, 0.45, 4, 0, 140, 0.1, 1, 0, 1.3], "steel", { t: "spear" }, { reach: 10.5, stagger: 20 });
A("m_saw", "blade", "Haddad Chainsaw", "\u0645\u0646\u0634\u0627\u0631 \u062D\u062F\u0651\u0627\u062F", "melee", "arm", 7, 1800, [54, 260, 6.8, 0, 0, 0, 0, 0, 0.3, 2.5, 0, 130, 0.06, 1, 0, 2], "steel", { t: "chainsaw" }, { reach: 6.8, stagger: 12 });
A("m_scythe", "axe", "Void Scythe", "\u0645\u0646\u062C\u0644 \u0627\u0644\u0638\u0644\u0627\u0645", "melee", "arm", 9, 2600, [170, 62, 9, 0, 0, 0, 0, 0, 0.35, 6, 0, 130, 0.14, 1, 0, 1.6], "void", { t: "scythe" }, { reach: 9, stagger: 26 });
A("m_flamesword", "sword", "Burning Sabre", "\u0627\u0644\u0633\u064A\u0641 \u0627\u0644\u0645\u0634\u062A\u0639\u0644", "melee", "arm", 8, 2300, [108, 92, 7.8, 0, 0, 0, 0, 0, 0.25, 4, 0, 125, 0.08, 1, 0, 0.9], "flame", { t: "flamesword" }, { reach: 7.8, stagger: 18, st: "burn" });
A("m_mace", "hammer", "Morning Star", "\u0627\u0644\u0647\u0631\u0627\u0648\u0629 \u0627\u0644\u0634\u0627\u0626\u0643\u0629", "melee", "arm", 5, 1200, [160, 62, 7.4, 0, 0, 0, 0, 0, 0.25, 5, 0, 160, 0.07, 1, 0, 2], "steel", { t: "mace" }, { reach: 7.4, stagger: 40 });
A("m_radiant", "sword", "Blade of the Core", "\u0646\u0635\u0644 \u0627\u0644\u0646\u0648\u0627\u0629", "melee", "arm", 14, 7e3, [148, 96, 8.6, 0, 0, 0, 0, 0, 0.4, 5, 0, 140, 0.14, 1, 2, 1], "radiant", { t: "radiant" }, { reach: 8.6, stagger: 28 });
A("w_radiant", "plasma", "Dawn Cannon", "\u0645\u062F\u0641\u0639 \u0627\u0644\u0641\u062C\u0631", "proj", "arm", 14, 7e3, [96, 120, 260, 0.4, 1.8, 14, 2, 130, 0.35, 5, 9, 120, 0.09, 1, 5, 2], "radiant", { t: "dawn" });
A("s_tower", "shield", "Tower Shield", "\u0627\u0644\u062A\u0631\u0633 \u0627\u0644\u0628\u0631\u062C\u064A", "shield", "arm", 6, 1500, [50, 70, 6, 0, 0, 0, 0, 0, 0.05, 3, 0, 280, 0.02, 1, 0, 2.4], "shield", { t: "tower" }, { reach: 6, stagger: 34 });
var WEAPONS = Object.fromEntries(W.map((w) => [w.id, w]));
var WEAPON_LIST = W;
var MOD_SLOTS = ["barrel", "ecore", "ammo", "wcool", "trigger", "scope", "stabil", "stock", "amp", "feed", "target"];
var M = [];
var K = (slot, id, en, ar, lvl, alloy, m, add = {}, look = 1) => M.push({ id, slot, n: [en, ar], lvl, alloy, m, add, look });
K("barrel", "b_long", "Long Barrel", "\u0633\u0628\u0637\u0627\u0646\u0629 \u0637\u0648\u064A\u0644\u0629", 1, 20, { range: 1.25, spread: 0.8, mass: 1.15 }, {}, 1);
K("barrel", "b_short", "Snub Barrel", "\u0633\u0628\u0637\u0627\u0646\u0629 \u0642\u0635\u064A\u0631\u0629", 1, 20, { range: 0.75, spread: 1.2, mass: 0.8, rpm: 1.08 }, {}, 2);
K("barrel", "b_heavy", "Heavy Bore", "\u0639\u064A\u0627\u0631 \u062B\u0642\u064A\u0644", 3, 45, { dmg: 1.16, rpm: 0.9, recoil: 1.25, mass: 1.25 }, {}, 3);
K("barrel", "b_accel", "Accelerator Coils", "\u0645\u0644\u0641\u0627\u062A \u062A\u0633\u0631\u064A\u0639", 5, 70, { vel: 1.4, range: 1.12, en: 1.2 }, { pen: 0.04 }, 4);
K("ecore", "e_eff", "Efficient Cell", "\u062E\u0644\u064A\u0629 \u0627\u0642\u062A\u0635\u0627\u062F\u064A\u0629", 1, 20, { en: 0.65, dmg: 0.97 }, {}, 1);
K("ecore", "e_over", "Overcharged Cell", "\u062E\u0644\u064A\u0629 \u0645\u0634\u062D\u0648\u0646\u0629", 3, 50, { dmg: 1.12, en: 1.4, heat: 1.2 }, {}, 2);
K("ecore", "e_pulse", "Pulse Cell", "\u062E\u0644\u064A\u0629 \u0646\u0627\u0628\u0636\u0629", 5, 60, { rpm: 1.1, en: 1.15 }, {}, 3);
K("ammo", "a_ap", "Armor-Piercing", "\u062E\u0627\u0631\u0642\u0629 \u0644\u0644\u062F\u0631\u0648\u0639", 2, 35, { dmg: 0.94 }, { pen: 0.14 }, 1);
K("ammo", "a_he", "High-Explosive", "\u0634\u062F\u064A\u062F\u0629 \u0627\u0644\u0627\u0646\u0641\u062C\u0627\u0631", 4, 60, { splash: 1.35, dmg: 1.05, vel: 0.92 }, { pen: -0.05 }, 2);
K("ammo", "a_ext", "Extended Load", "\u062D\u0645\u0648\u0644\u0629 \u0645\u0648\u0633\u0651\u0639\u0629", 1, 25, { mag: 1.4, reload: 1.12, mass: 1.1 }, {}, 3);
K("ammo", "a_hollow", "Fracture Rounds", "\u0637\u0644\u0642\u0627\u062A \u0645\u062A\u0634\u0638\u0651\u064A\u0629", 6, 70, { dmg: 1.08 }, { crit: 0.04, pen: -0.08 }, 4);
K("wcool", "c_fin", "Cooling Fins", "\u0632\u0639\u0627\u0646\u0641 \u062A\u0628\u0631\u064A\u062F", 1, 20, { heat: 0.8, mass: 1.05 }, {}, 1);
K("wcool", "c_loop", "Coolant Loop", "\u062F\u0648\u0631\u0629 \u062A\u0628\u0631\u064A\u062F", 4, 55, { heat: 0.62, mass: 1.12, en: 1.08 }, {}, 2);
K("trigger", "t_rapid", "Rapid Sear", "\u0632\u0646\u0627\u062F \u0633\u0631\u064A\u0639", 2, 40, { rpm: 1.18, spread: 1.15, dmg: 0.93 }, {}, 1);
K("trigger", "t_match", "Match Trigger", "\u0632\u0646\u0627\u062F \u062F\u0642\u064A\u0642", 3, 40, { rpm: 0.92, spread: 0.7, dmg: 1.05 }, {}, 2);
K("trigger", "t_burst", "Volley Sear", "\u0632\u0646\u0627\u062F \u0648\u0627\u0628\u0644", 6, 70, { rpm: 1.1, recoil: 1.2, heat: 1.1 }, { crit: 0.02 }, 3);
K("scope", "o_reflex", "Reflex Sight", "\u0645\u0646\u0638\u0627\u0631 \u0627\u0646\u0639\u0643\u0627\u0633\u064A", 1, 15, { spread: 0.9 }, { zoom: 1.4 }, 1);
K("scope", "o_long", "Long-Range Optic", "\u0645\u0646\u0638\u0627\u0631 \u0628\u0639\u064A\u062F", 3, 40, { spread: 0.85, range: 1.1, mass: 1.05 }, { zoom: 3.2 }, 2);
K("scope", "o_therm", "Thermal Optic", "\u0645\u0646\u0638\u0627\u0631 \u062D\u0631\u0627\u0631\u064A", 6, 70, { spread: 0.88 }, { zoom: 2.2, crit: 0.02 }, 3);
K("stabil", "s_grip", "Fore Grip", "\u0645\u0642\u0628\u0636 \u0623\u0645\u0627\u0645\u064A", 1, 15, { recoil: 0.75 }, {}, 1);
K("stabil", "s_gyro", "Gyro Stabiliser", "\u0645\u0648\u0627\u0632\u0646 \u062C\u064A\u0631\u0648\u0633\u0643\u0648\u0628\u064A", 5, 60, { recoil: 0.5, spread: 0.85, mass: 1.12, en: 1.05 }, {}, 2);
K("stock", "k_brace", "Arm Brace", "\u062F\u0639\u0627\u0645\u0629 \u0630\u0631\u0627\u0639", 1, 15, { recoil: 0.85, mass: 1.04 }, {}, 1);
K("stock", "k_skel", "Skeleton Stock", "\u0623\u062E\u0645\u0635 \u0647\u064A\u0643\u0644\u064A", 2, 25, { mass: 0.82, recoil: 1.1 }, {}, 2);
K("amp", "p_cap", "Capacitor Amp", "\u0645\u0636\u062E\u0651\u0645 \u0645\u0643\u062B\u0651\u0641\u0627\u062A", 4, 60, { dmg: 1.1, heat: 1.25 }, {}, 1);
K("amp", "p_res", "Resonance Amp", "\u0645\u0636\u062E\u0651\u0645 \u0631\u0646\u064A\u0646", 8, 90, { dmg: 1.07, en: 1.2 }, { pen: 0.08 }, 2);
K("feed", "f_quick", "Quick Feed", "\u062A\u0644\u0642\u064A\u0645 \u0633\u0631\u064A\u0639", 2, 30, { reload: 0.75, dur: 0.85 }, {}, 1);
K("feed", "f_auto", "Autoloader", "\u0645\u0644\u0642\u0651\u0645 \u0622\u0644\u064A", 6, 70, { reload: 0.6, mass: 1.18, mag: 0.9 }, {}, 2);
K("target", "g_link", "Smart Link", "\u0631\u0628\u0637 \u0630\u0643\u064A", 3, 45, { spread: 0.9 }, { assist: 1.5 }, 1);
K("target", "g_lock", "Lock-On Suite", "\u0645\u0646\u0638\u0648\u0645\u0629 \u0642\u0641\u0644", 6, 80, { homing: 1.5, en: 1.08 }, { assist: 2.5 }, 2);
K("barrel", "b_twin", "Paired Bore", "\u0633\u0628\u0637\u0627\u0646\u0629 \u0645\u0632\u062F\u0648\u062C\u0629", 7, 80, { rpm: 1.14, spread: 1.15, mass: 1.2 }, {}, 5);
K("barrel", "b_silent", "Suppressor", "\u0643\u0627\u062A\u0645", 4, 50, { recoil: 0.8, range: 0.95 }, { crit: 0.02 }, 6);
K("ecore", "e_storm", "Storm Cell", "\u062E\u0644\u064A\u0629 \u0627\u0644\u0639\u0627\u0635\u0641\u0629", 9, 100, { dmg: 1.08, rpm: 1.06, en: 1.3, heat: 1.1 }, {}, 4);
K("ecore", "e_cold", "Cold Cell", "\u062E\u0644\u064A\u0629 \u0628\u0627\u0631\u062F\u0629", 6, 65, { heat: 0.75, en: 1.05 }, {}, 5);
K("ammo", "a_inc", "Incendiary Load", "\u0630\u062E\u064A\u0631\u0629 \u062D\u0627\u0631\u0642\u0629", 8, 90, { dmg: 1.04, heat: 1.1 }, { burn: 1 }, 5);
K("ammo", "a_cry", "Cryo Load", "\u0630\u062E\u064A\u0631\u0629 \u0645\u062C\u0645\u0651\u062F\u0629", 9, 100, { dmg: 0.96 }, { chill: 1 }, 6);
K("wcool", "c_cryo", "Cryo Sleeve", "\u063A\u0644\u0627\u0641 \u062A\u062C\u0645\u064A\u062F", 8, 90, { heat: 0.48, mass: 1.15 }, {}, 3);
K("trigger", "t_auto", "Hair Trigger", "\u0632\u0646\u0627\u062F \u062D\u0633\u0627\u0633", 8, 90, { rpm: 1.24, spread: 1.25, dmg: 0.94, heat: 1.05 }, {}, 4);
K("scope", "o_holo", "Holo Sight", "\u0645\u0646\u0638\u0627\u0631 \u0647\u0648\u0644\u0648\u063A\u0631\u0627\u0641\u064A", 4, 45, { spread: 0.82 }, { zoom: 1.7 }, 4);
K("stabil", "s_mass", "Mass Damper", "\u0645\u062E\u0645\u0651\u062F \u0643\u062A\u0644\u0629", 8, 85, { recoil: 0.35, spread: 0.9, mass: 1.25 }, {}, 3);
K("amp", "p_nova", "Nova Amp", "\u0645\u0636\u062E\u0651\u0645 \u0646\u0648\u0641\u0627", 11, 130, { dmg: 1.15, en: 1.35, heat: 1.2 }, {}, 3);
K("feed", "f_drum", "Drum Feed", "\u0645\u062E\u0632\u0646 \u0623\u0633\u0637\u0648\u0627\u0646\u064A", 5, 60, { mag: 1.6, reload: 1.2, mass: 1.15 }, {}, 3);
var WMODS = Object.fromEntries(M.map((m) => [m.id, m]));
var WMODS_BY = {};
for (const m of M) (WMODS_BY[m.slot] ??= []).push(m);
var slotsFor = (w) => w.kind === "melee" || w.kind === "shield" ? ["ecore", "stock", "amp"] : w.kind === "beam" ? ["barrel", "ecore", "wcool", "scope", "stabil", "stock", "amp", "target"] : MOD_SLOTS;
var RAR_SOCKETS = [2, 3, 4, 5, 7, 9, 11];
var RAR_POWER = [1, 1.01, 1.02, 1.035, 1.05, 1.065, 1.065];
function weaponStats(it) {
  const b = WEAPONS[it.base], o = { ...b, zoom: b.fam === "sniper" ? 2.6 : 1.25, assist: 0, rar: it.rar, mods: it.mods };
  for (const s of slotsFor(b)) {
    const m = WMODS[it.mods[s] ?? ""];
    if (!m) continue;
    for (const k in m.m) if (typeof o[k] === "number") o[k] *= m.m[k];
    for (const k in m.add) o[k] = k === "zoom" ? Math.max(o[k], m.add[k]) : (o[k] ?? 0) + m.add[k];
  }
  if (o.burn) o.st = "burn";
  else if (o.chill) o.st ??= "chill";
  o.dmg *= RAR_POWER[it.rar] ?? 1;
  o.mag = b.mag ? Math.max(1, Math.round(o.mag)) : 0;
  o.pen = Math.max(0, Math.min(0.9, o.pen));
  o.dps = o.dmg * o.pellets * o.rpm / 60;
  return o;
}

// shared/math.ts
var TAU = Math.PI * 2;
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
var lerp = (a, b, t) => a + (b - a) * t;
var smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
var wrap = (a) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};
var approach = (v, to, d) => v < to ? Math.min(v + d, to) : Math.max(v - d, to);
var dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
function rng(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = s + 1831565813 >>> 0;
    let t = s;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  return Object.assign(f, {
    range: (a, b) => a + (b - a) * f(),
    int: (a, b) => a + Math.floor(f() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(f() * arr.length)],
    chance: (p) => f() < p
  });
}
function hash2(x, z, seed = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 144665);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function vnoise(x, z, seed = 0) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(hash2(xi, zi, seed), hash2(xi + 1, zi, seed), u), lerp(hash2(xi, zi + 1, seed), hash2(xi + 1, zi + 1, seed), u), v);
}
function fbm(x, z, oct = 4, seed = 0) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x, z, seed + i * 17);
    n += a;
    a *= 0.5;
    x *= 2.03;
    z *= 2.03;
  }
  return s / n;
}

// shared/build.ts
var Z = { head: 0, torso: 1, armR: 2, armL: 3, legs: 4, back: 5, core: 6 };
var MOUNTS = ["armR", "armL", "shR", "shL"];
var SIZES = [["Height", "\u0627\u0644\u0637\u0648\u0644", 88, 112], ["Bulk", "\u0627\u0644\u0636\u062E\u0627\u0645\u0629", 82, 125], ["Head", "\u0627\u0644\u0631\u0623\u0633", 75, 150], ["Shoulders", "\u0627\u0644\u0623\u0643\u062A\u0627\u0641", 88, 116], ["Arms", "\u0627\u0644\u0630\u0631\u0627\u0639\u0627\u0646", 82, 125], ["Legs", "\u0627\u0644\u0623\u0631\u062C\u0644", 80, 122]];
function cleanSizes(a) {
  if (!Array.isArray(a)) return void 0;
  const o = SIZES.map(([, , lo, hi], i) => clamp(Math.round(Number(a[i]) || 100), lo, hi));
  return o.every((v) => v === 100) ? void 0 : o;
}
var DEFAULT_BUILD = {
  name: "Mk-I",
  weapons: { armR: null, armL: null, shR: null, shL: null },
  parts: { head: "hd_warden", face: "fc_open", optics: "op_twin", sensor: "sn_none", torso: "to_mk1", plating: "pl_light", core: "co_fission", cooling: "cl_vent", shieldgen: "sg_basic", armL: "ar_std", armR: "ar_std", legs: "lg_std", back: "bk_jet", frame: "fr_sport", protocol: "pr_assault" },
  paint: { a: "#b5452a", b: "#d9d2c1", c: "#5fe0d2", fin: 1, pat: 0, emb: 0, wear: 0.35 }
};
var FINISHES = [["Matte", "\u0645\u0637\u0641\u064A"], ["Satin", "\u0633\u0627\u062A\u0627\u0646"], ["Gloss", "\u0644\u0627\u0645\u0639"], ["Brushed metal", "\u0645\u0639\u062F\u0646 \u0645\u0635\u0642\u0648\u0644"], ["Chrome", "\u0643\u0631\u0648\u0645"]];
var PATTERNS = [["Solid", "\u0633\u0627\u062F\u0629"], ["Racing stripes", "\u062E\u0637\u0648\u0637 \u0633\u0628\u0627\u0642"], ["Desert camo", "\u062A\u0645\u0648\u064A\u0647 \u0635\u062D\u0631\u0627\u0648\u064A"], ["Digital camo", "\u062A\u0645\u0648\u064A\u0647 \u0631\u0642\u0645\u064A"], ["Hazard", "\u062E\u0637\u0648\u0637 \u062A\u062D\u0630\u064A\u0631"], ["Sadu weave", "\u0646\u0642\u0634 \u0627\u0644\u0633\u062F\u0648"], ["Two-tone", "\u0644\u0648\u0646\u0627\u0646"], ["Tiger stripes", "\u062E\u0637\u0648\u0637 \u0627\u0644\u0646\u0645\u0631"], ["Scales", "\u062D\u0631\u0627\u0634\u0641"], ["Flames", "\u0644\u0647\u0628"], ["Arabesque", "\u0623\u0631\u0627\u0628\u064A\u0633\u0643"], ["Circuit", "\u062F\u0648\u0627\u0626\u0631"], ["Carbon", "\u0643\u0631\u0628\u0648\u0646"]];
var EMBLEMS = [["None", "\u0628\u0644\u0627"], ["Falcon", "\u0635\u0642\u0631"], ["Core", "\u0646\u0648\u0627\u0629"], ["Crossed blades", "\u0633\u064A\u0641\u0627\u0646"], ["Dune", "\u0643\u062B\u064A\u0628"], ["Star", "\u0646\u062C\u0645\u0629"], ["Gear", "\u062A\u0631\u0633"], ["Palm", "\u0646\u062E\u0644\u0629"], ["Lion", "\u0623\u0633\u062F"], ["Lightning", "\u0628\u0631\u0642"], ["Crescent", "\u0647\u0644\u0627\u0644"], ["Flame", "\u0644\u0647\u0628"], ["Shield", "\u062F\u0631\u0639"]];
var BASE = { hpHead: 0, hpTorso: 0, hpArm: 0, hpLegs: 0, hpBack: 0, hpCore: 0, armor: 0, str: 10, en: 0, reg: 0, spd: 0, acc: 0, load: 0, jump: 0, cool: 0, det: 220, shield: 0, shreg: 0, tf: 0, aim: 0, stab: 0, stealth: 0, jet: 0, fly: 0, climb: 0, repair: 0, crit: 0, block: 0 };
function computeStats(look) {
  const s = { ...BASE };
  let mass = 0;
  const arm = { armL: 0, armR: 0 };
  for (const slot of SLOTS) {
    const p = PARTS[look.parts[slot]];
    if (!p) continue;
    mass += p.mass;
    for (const k in p.s) if (k === "hpArm") arm[slot] += p.s[k];
    else s[k] += p.s[k];
  }
  const ws = look.weapons.map((w) => w ? weaponStats(w) : null);
  for (const w of ws) if (w) mass += w.mass;
  const fr = PARTS[look.parts.frame].look, pr = PARTS[look.parts.protocol];
  const ratio = mass / Math.max(1, s.load), mob = clamp(1.2 - 0.22 * ratio, 0.58, 1.1);
  const hp = [s.hpHead, s.hpTorso, arm.armR, arm.armL, s.hpLegs, s.hpBack, s.hpCore];
  const spd = s.spd * mob, heavyVeh = clamp(1.12 - mass / 160, 0.75, 1.06);
  const veh = { kind: fr.v, top: fr.top * heavyVeh, acc: fr.acc * heavyVeh, turn: fr.turn, grip: fr.grip, armor: fr.armor, rough: fr.rough ?? 0 };
  const melee = Math.max(45 + s.str * 1.1, ...ws.map((w) => w && (w.kind === "melee" || w.kind === "shield") ? w.dmg * (0.75 + s.str / 90) : 0));
  const ranged = ws.reduce((a, w) => a + (w && w.kind !== "melee" && w.kind !== "shield" ? w.dps * (1 + w.pen * 0.3 + (w.crit + s.crit)) : 0), 0);
  const total = hp.reduce((a, b) => a + b, 0);
  const st2 = {
    mass,
    load: s.load,
    hp,
    armor: s.armor,
    str: s.str,
    en: s.en,
    reg: s.reg,
    spd,
    acc: s.acc * mob,
    jump: s.jump * clamp(1.12 - 0.12 * ratio, 0.75, 1.05),
    jet: s.jet * clamp(1.15 - 0.15 * ratio, 0.6, 1.1),
    fly: s.fly >= 1,
    climb: s.climb > 0,
    cool: s.cool,
    det: s.det,
    shield: s.shield,
    shreg: s.shreg,
    tf: s.tf * clamp(0.85 + mass / 110, 0.85, 1.25),
    aim: s.aim,
    stab: s.stab,
    stealth: s.stealth,
    repair: 1 + s.repair,
    crit: s.crit,
    block: s.block,
    veh,
    weapons: ws,
    total,
    melee,
    dps: ranged,
    rating: 0,
    cls: pr.id,
    ability: pr.look.ab,
    abCd: pr.look.cd,
    abDur: pr.look.dur
  };
  const ehp = (hp[1] * 0.75 + hp[6] + s.shield + (hp[0] + hp[2] + hp[3] + hp[4] + hp[5]) * 0.12) / (1 - resist(s.armor));
  st2.rating = Math.round(Math.pow(ehp, 0.55) * 7 + Math.pow(ranged + melee * 0.5, 0.6) * 14 + spd * 9 + veh.top * 1.6 + s.reg * 5 + s.en * 0.35 + s.cool * 1.5 + s.det * 0.12 + (st2.fly ? 40 : 0) + s.stealth * 120);
  return st2;
}
var resist = (armor) => armor > 0 ? armor / (armor + 95) : 0;
var hex = /^#[0-9a-f]{6}$/i;
var int = (v, max) => Number.isInteger(v) && v >= 0 && v < max ? v : 0;
function cleanPaint(p) {
  const d = DEFAULT_BUILD.paint;
  p ??= {};
  return { a: hex.test(p.a) ? p.a : d.a, b: hex.test(p.b) ? p.b : d.b, c: hex.test(p.c) ? p.c : d.c, fin: int(p.fin, FINISHES.length), pat: int(p.pat, PATTERNS.length), emb: int(p.emb, EMBLEMS.length), wear: clamp(+p.wear || 0, 0, 1) };
}
function cleanBuild(b, ownsPart, weapon, mountOf) {
  const out2 = structuredClone(DEFAULT_BUILD);
  out2.name = String(b?.name ?? "Mk-I").replace(/[<>&"]/g, "").slice(0, 24) || "Mk-I";
  for (const s of SLOTS) {
    const id = b?.parts?.[s];
    if (typeof id === "string" && PARTS[id]?.kind === slotKind(s) && ownsPart(id)) out2.parts[s] = id;
  }
  const used = /* @__PURE__ */ new Set();
  for (const m of MOUNTS) {
    const uid = b?.weapons?.[m];
    if (typeof uid !== "string" || used.has(uid)) continue;
    const w = weapon(uid);
    if (!w) continue;
    const mt = mountOf(w.base), arm = m === "armR" || m === "armL";
    if (mt === "any" || mt === "arm" === arm) {
      out2.weapons[m] = uid;
      used.add(uid);
    }
  }
  out2.paint = cleanPaint(b?.paint);
  const z = cleanSizes(b?.size);
  if (z) out2.size = z;
  if (typeof b?.hero === "string" && /^[a-z]{2,12}$/.test(b.hero)) out2.hero = b.hero;
  return out2;
}

// shared/data/npcs.ts
var D = (id, en, ar, role, skill, hp, dmg, w, parts, xp, cr, al, scale = 1, boss2 = false) => ({ id, n: [en, ar], parts, w, hp, dmg, skill, role, scale, xp, cr, al, boss: boss2 });
var NPCS = Object.fromEntries([
  D("scrapper", "Scrapper", "\u062E\u0631\u062F\u062C\u064A", "rush", 0, 0.42, 0.5, ["m_blade", null, null, null], { head: "hd_viper", optics: "op_mono", legs: "lg_light", back: "bk_none", plating: "pl_bare", shieldgen: "sg_none", frame: "fr_bike" }, 25, 30, 4),
  D("raider", "Raider", "\u0645\u063A\u064A\u0631", "ranged", 1, 0.5, 0.45, ["w_erifle", null, null, null], { head: "hd_falcon", optics: "op_mono", plating: "pl_light", shieldgen: "sg_none", frame: "fr_offroad" }, 35, 40, 5),
  D("lancer", "Lancer", "\u0631\u0627\u0645\u062D", "sniper", 2, 0.5, 0.42, ["w_sniper", null, null, null], { head: "hd_oracle", optics: "op_mono", legs: "lg_rev", plating: "pl_light", frame: "fr_race" }, 50, 60, 8),
  D("bulwark", "Bulwark", "\u0633\u064E\u062F\u0651", "tank", 2, 0.85, 0.38, ["w_shotgun", "s_shield", null, "w_autocan"], { head: "hd_bastion", torso: "to_heavy", armL: "ar_shield", armR: "ar_heavy", legs: "lg_heavy", plating: "pl_heavy", back: "bk_armor", frame: "fr_apc", optics: "op_band" }, 80, 95, 14),
  D("wasp", "Wasp", "\u062F\u0628\u0651\u0648\u0631", "air", 1, 0.4, 0.4, ["w_dual", null, null, null], { head: "hd_viper", torso: "to_aero", legs: "lg_light", back: "bk_wing", plating: "pl_bare", shieldgen: "sg_none", frame: "fr_heli", optics: "op_mono" }, 45, 55, 7),
  D("hauler", "Choir Hauler", "\u0646\u0627\u0642\u0644\u0629 \u0627\u0644\u062C\u0648\u0642\u0629", "haul", 0, 1.1, 0.3, [null, null, "w_autocan", null], { head: "hd_bastion", torso: "to_heavy", legs: "lg_heavy", plating: "pl_heavy", frame: "fr_truck", optics: "op_band" }, 90, 140, 20),
  D("elite", "Choir Warden", "\u062D\u0627\u0631\u0633 \u0627\u0644\u062C\u0648\u0642\u0629", "ranged", 3, 1, 0.44, ["w_plasma", "m_sword", "w_missile", null], { head: "hd_kaiser", torso: "to_mk1", armL: "ar_heavy", armR: "ar_gyro", legs: "lg_armor", plating: "pl_ablat", back: "bk_boost", frame: "fr_apc", optics: "op_quad", shieldgen: "sg_quick" }, 140, 180, 30),
  D("colossus", "COLOSSUS", "\u0627\u0644\u0639\u0645\u0644\u0627\u0642 \u0643\u0648\u0644\u0648\u0633\u0648\u0633", "tank", 3, 5.2, 0.45, ["m_hammer", "w_plasma", "w_shcannon", "w_missile"], { head: "hd_kaiser", torso: "to_siege", armL: "ar_heavy", armR: "ar_hydra", legs: "lg_armor", plating: "pl_react", back: "bk_gen", frame: "fr_apc", optics: "op_mono", shieldgen: "sg_wall", core: "co_star" }, 700, 900, 160, 1.75, true),
  { ...D("spider", "Skitterling", "\u0639\u0646\u0643\u0628\u0648\u062A \u0622\u0644\u064A", "rush", 0, 0.24, 0.35, [null, null, null, null], { head: "hd_aqrab", torso: "to_slim", legs: "lg_light", back: "bk_none", plating: "pl_bare", shieldgen: "sg_none", frame: "fr_scorpion", optics: "op_spider" }, 18, 20, 3, 0.62), beast: true },
  { ...D("hound", "Choir Hound", "\u0643\u0644\u0628 \u0627\u0644\u062C\u0648\u0642\u0629", "rush", 1, 0.36, 0.32, [null, null, null, null], { head: "hd_dheeb", torso: "to_ribs", legs: "lg_paw", back: "bk_none", plating: "pl_bare", shieldgen: "sg_none", frame: "fr_wolf", optics: "op_angry" }, 30, 32, 5, 0.85), beast: true },
  D("sapper", "Sapper", "\u062E\u0628\u064A\u0631 \u0627\u0644\u0645\u062A\u0641\u062C\u0631\u0627\u062A", "ranged", 1, 0.55, 0.42, ["w_grenade", null, "w_missile", null], { head: "hd_mitraqa", torso: "to_cab", legs: "lg_heavy", back: "bk_tanks", frame: "fr_truck", optics: "op_mono" }, 55, 65, 9),
  D("ember", "Ember Guard", "\u062D\u0627\u0631\u0633 \u0627\u0644\u062C\u0645\u0631", "rush", 2, 0.7, 0.36, ["w_flame", "m_axe", null, null], { head: "hd_jamr", torso: "to_heavy", armR: "ar_heavy", legs: "lg_flare", back: "bk_tanks", plating: "pl_ablat", frame: "fr_fire", core: "co_ember", optics: "op_mono" }, 70, 80, 12),
  D("froster", "Rime Guard", "\u062D\u0627\u0631\u0633 \u0627\u0644\u0635\u0642\u064A\u0639", "ranged", 2, 0.62, 0.5, ["w_cryo", null, null, null], { head: "hd_thalj", torso: "to_crystal", legs: "lg_rev", back: "bk_cool", frame: "fr_hover", core: "co_frost", optics: "op_band" }, 70, 80, 12),
  D("gunship", "Gunship", "\u0627\u0644\u0645\u062F\u0641\u0639\u064A\u0629 \u0627\u0644\u0637\u0627\u0626\u0631\u0629", "air", 2, 0.62, 0.38, ["w_gatling", null, null, "w_missile"], { head: "hd_isar", torso: "to_turb", legs: "lg_light", back: "bk_wyrm", plating: "pl_light", frame: "fr_heli", optics: "op_quad" }, 85, 95, 14),
  D("mender", "Choir Mender", "\u0645\u0635\u0644\u062D \u0627\u0644\u062C\u0648\u0642\u0629", "ranged", 1, 0.55, 0.3, ["w_burst", null, null, null], { head: "hd_shifa", torso: "to_slim", legs: "lg_light", back: "bk_drones", frame: "fr_medic", optics: "op_mono" }, 60, 70, 12),
  { ...D("titan", "EMBER TITAN", "\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u062C\u0645\u0631", "tank", 3, 5.6, 0.4, ["w_flame", "m_hammer", "w_mortar", "w_mortar"], { head: "hd_burkan", face: "fc_jaw", torso: "to_siege", armL: "ar_hydra", armR: "ar_heavy", legs: "lg_armor", plating: "pl_spike", back: "bk_gen", frame: "fr_tank", core: "co_ember", optics: "op_angry", shieldgen: "sg_wall" }, 800, 1e3, 170, 1.8, true), paint: ["#2a1410", "#6a5a50", "#ff5a1e"] },
  { ...D("glacier", "GLACIER", "\u0627\u0644\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u062C\u0644\u064A\u062F\u064A", "tank", 3, 5.4, 0.4, ["w_cryo", "m_mace", "w_shlaser", "w_missile"], { head: "hd_thalj", torso: "to_boiler", armL: "ar_crystal", armR: "ar_heavy", legs: "lg_heavy", plating: "pl_heavy", back: "bk_cool", frame: "fr_apc", core: "co_frost", optics: "op_band", shieldgen: "sg_aegis" }, 800, 1e3, 170, 1.8, true), paint: ["#cfe6f2", "#2d6fa8", "#7de9ff"] },
  { ...D("wyrm", "THE WYRM", "\u0627\u0644\u062A\u0646\u0651\u064A\u0646 \u0627\u0644\u0623\u0633\u0648\u062F", "air", 3, 4.6, 0.38, ["w_flame", "w_plasma", "w_quad", null], { head: "hd_tinneen", torso: "to_scale", armL: "ar_scale", armR: "ar_scale", legs: "lg_talon", plating: "pl_scale", back: "bk_wyrm", frame: "fr_dragon", core: "co_storm", optics: "op_angry", shieldgen: "sg_wall" }, 1e3, 1300, 220, 1.7, true), paint: ["#17131f", "#5a1f6e", "#d04bff"] },
  { ...D("tyrant", "OLD TYRANT", "\u0627\u0644\u0637\u0627\u063A\u064A\u0629 \u0627\u0644\u0639\u062A\u064A\u0642", "rush", 3, 6.4, 0.48, [null, null, "w_mortar", null], { head: "hd_rex", torso: "to_siege", armL: "ar_scale", armR: "ar_scale", legs: "lg_armor", plating: "pl_scale", back: "bk_spikes", frame: "fr_rex", optics: "op_angry", shieldgen: "sg_wall" }, 1e3, 1300, 220, 2.1, true), beast: true, paint: ["#3d3a22", "#8a6a34", "#ff3b2e"] },
  D("dronelet", "Drone", "\u0645\u0633\u064A\u0651\u0631\u0629", "air", 1, 0.2, 0.3, ["w_dual", null, null, null], { head: "hd_isar", torso: "to_slim", legs: "lg_light", back: "bk_none", plating: "pl_bare", shieldgen: "sg_none", frame: "fr_saucer" }, 0, 0, 0, 0.36)
].map((d) => [d.id, d]));
var CHOIR = { a: "#2b2d31", b: "#6f7378", c: "#ff3b2e", fin: 1, pat: 0, emb: 0, wear: 0.8 };
function npcLook(d) {
  const wi = (b, i) => b ? { uid: "n" + i, base: b, rar: d.skill > 2 ? 3 : 0, mods: {} } : null;
  return { name: d.n[0], parts: { ...DEFAULT_BUILD.parts, ...d.parts }, weapons: d.w.map(wi), paint: d.paint ? { ...CHOIR, a: d.paint[0], b: d.paint[1], c: d.paint[2] } : d.boss ? { ...CHOIR, a: "#3a1512", b: "#1d1e21", c: "#ff7a1a" } : CHOIR };
}
var MISSIONS = [
  { id: "ms_defend", n: ["Hold the Foundry", "\u0627\u062D\u0645\u0650 \u0627\u0644\u0645\u0635\u0646\u0639"], d: ["Defend the relay through 3 waves", "\u062F\u0627\u0641\u0639 \u0639\u0646 \u0627\u0644\u0645\u0631\u062D\u0651\u0644 \u062E\u0644\u0627\u0644 3 \u0645\u0648\u062C\u0627\u062A"], kind: "defend", x: -440, z: -385, diff: 1, time: 260, xp: 260, cr: 320, al: 45, cy: 0, npcs: ["scrapper", "raider"], n1: 3 },
  { id: "ms_convoy", n: ["Break the Convoy", "\u0623\u0648\u0642\u0641 \u0627\u0644\u0642\u0627\u0641\u0644\u0629"], d: ["Destroy the haulers before they escape", "\u062F\u0645\u0651\u0631 \u0627\u0644\u0646\u0627\u0642\u0644\u0627\u062A \u0642\u0628\u0644 \u0623\u0646 \u062A\u0647\u0631\u0628"], kind: "convoy", x: -165, z: 385, diff: 2, time: 200, xp: 340, cr: 420, al: 60, cy: 1, npcs: ["hauler", "raider"], n1: 3 },
  { id: "ms_tech", n: ["Stolen Blueprints", "\u0627\u0644\u0645\u062E\u0637\u0637\u0627\u062A \u0627\u0644\u0645\u0633\u0631\u0648\u0642\u0629"], d: ["Recover 4 data cores from the raiders", "\u0627\u0633\u062A\u0639\u062F 4 \u0646\u0648\u0649 \u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0646 \u0627\u0644\u0645\u063A\u064A\u0631\u064A\u0646"], kind: "collect", x: 275, z: -385, diff: 1, time: 240, xp: 240, cr: 300, al: 50, cy: 0, npcs: ["raider", "scrapper"], n1: 4 },
  { id: "ms_escort", n: ["Safe Passage", "\u0627\u0644\u0639\u0628\u0648\u0631 \u0627\u0644\u0622\u0645\u0646"], d: ["Protect the transport to the airfield", "\u0627\u062D\u0645\u0650 \u0627\u0644\u0646\u0627\u0642\u0644\u0629 \u062D\u062A\u0649 \u0627\u0644\u0645\u0637\u0627\u0631"], kind: "escort", x: 55, z: 330, diff: 2, time: 240, xp: 360, cr: 440, al: 60, cy: 1, npcs: ["raider", "wasp"], tx: 55, tz: 640 },
  { id: "ms_hunt", n: ["Port Clearance", "\u062A\u0637\u0647\u064A\u0631 \u0627\u0644\u0645\u064A\u0646\u0627\u0621"], d: ["Eliminate 8 hostile units", "\u0627\u0642\u0636\u0650 \u0639\u0644\u0649 8 \u0648\u062D\u062F\u0627\u062A \u0645\u0639\u0627\u062F\u064A\u0629"], kind: "hunt", x: 440, z: 55, diff: 2, time: 260, xp: 340, cr: 400, al: 55, cy: 1, npcs: ["raider", "lancer", "scrapper"], n1: 8 },
  { id: "ms_lab", n: ["Into the Null", "\u0625\u0644\u0649 \u0642\u0644\u0628 \u0627\u0644\u0639\u062F\u0645"], d: ["Reach the laboratory core and survive", "\u0627\u0628\u0644\u063A \u0642\u0644\u0628 \u0627\u0644\u0645\u062E\u062A\u0628\u0631 \u0648\u0627\u0646\u062C\u064F"], kind: "reach", x: -600, z: 600, diff: 3, time: 240, xp: 420, cr: 480, al: 80, cy: 2, npcs: ["bulwark", "raider"], tx: -790, tz: 592 },
  { id: "ms_boss", n: ["Fall of the Colossus", "\u0633\u0642\u0648\u0637 \u0627\u0644\u0639\u0645\u0644\u0627\u0642"], d: ["Defeat the Colossus. Bring friends.", "\u0627\u0647\u0632\u0645 \u0627\u0644\u0639\u0645\u0644\u0627\u0642\u060C \u0648\u0627\u0644\u0623\u0641\u0636\u0644 \u0645\u0639 \u0623\u0635\u062F\u0642\u0627\u0626\u0643"], kind: "boss", x: 0, z: 560, diff: 3, time: 420, xp: 900, cr: 1200, al: 200, cy: 6, npcs: ["colossus", "raider"], n1: 1, boss: "colossus" },
  { id: "ms_race", n: ["Corniche Sprint", "\u0633\u0628\u0627\u0642 \u0627\u0644\u0643\u0648\u0631\u0646\u064A\u0634"], d: ["Drive through 9 gates before time runs out", "\u0627\u0639\u0628\u0631 9 \u0628\u0648\u0627\u0628\u0627\u062A \u0642\u0628\u0644 \u0627\u0646\u062A\u0647\u0627\u0621 \u0627\u0644\u0648\u0642\u062A"], kind: "race", x: 385, z: -385, diff: 1, time: 100, xp: 240, cr: 320, al: 40, cy: 0, npcs: [], pts: [[385, -275], [385, -55], [495, -55], [495, 165], [385, 165], [385, 385], [165, 385], [165, 275], [55, 275]] },
  { id: "ms_dunes", n: ["Dune Rally", "\u0631\u0627\u0644\u064A \u0627\u0644\u0643\u062B\u0628\u0627\u0646"], d: ["Race across the open desert", "\u0633\u0628\u0627\u0642 \u0639\u0628\u0631 \u0627\u0644\u0635\u062D\u0631\u0627\u0621 \u0627\u0644\u0645\u0641\u062A\u0648\u062D\u0629"], kind: "race", x: -495, z: 420, diff: 2, time: 120, xp: 320, cr: 420, al: 55, cy: 1, npcs: [], pts: [[-590, 400], [-690, 320], [-650, 190], [-570, 100], [-575, -70], [-690, -240], [-600, -360], [-495, -385]] },
  { id: "ms_rescue", n: ["Rubble Rescue", "\u0625\u0646\u0642\u0627\u0630 \u0627\u0644\u0639\u0627\u0644\u0642\u064A\u0646"], d: ["Reach and repair 4 trapped worker robots", "\u0627\u0628\u0644\u063A 4 \u0631\u0648\u0628\u0648\u062A\u0627\u062A \u0639\u0627\u0644\u0642\u0629 \u0648\u0623\u0635\u0644\u062D\u0647\u0627"], kind: "rescue", x: -385, z: 165, diff: 1, time: 260, xp: 280, cr: 360, al: 50, cy: 0, npcs: ["spider", "scrapper"], n1: 4 },
  { id: "ms_swarm", n: ["Skitterling Nest", "\u0639\u0634 \u0627\u0644\u0639\u0646\u0627\u0643\u0628"], d: ["Clear 14 skitterlings from the old quarter", "\u0637\u0647\u0651\u0631 \u0627\u0644\u062D\u064A \u0627\u0644\u0642\u062F\u064A\u0645 \u0645\u0646 14 \u0639\u0646\u0643\u0628\u0648\u062A\u064B\u0627 \u0622\u0644\u064A\u064B\u0627"], kind: "hunt", x: -275, z: 330, diff: 1, time: 240, xp: 280, cr: 340, al: 50, cy: 0, npcs: ["spider", "spider", "hound"], n1: 14 },
  { id: "ms_fair", n: ["Last Night at the Fair", "\u0644\u064A\u0644\u0629 \u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628"], d: ["Protect the great wheel from 4 waves", "\u0627\u062D\u0645\u0650 \u0627\u0644\u0639\u062C\u0644\u0629 \u0627\u0644\u0643\u0628\u064A\u0631\u0629 \u0645\u0646 4 \u0645\u0648\u062C\u0627\u062A"], kind: "defend", x: 165, z: 220, diff: 2, time: 320, xp: 420, cr: 520, al: 75, cy: 1, npcs: ["hound", "raider", "sapper"], n1: 4 },
  { id: "ms_final", n: ["Stadium Lights", "\u0623\u0636\u0648\u0627\u0621 \u0627\u0644\u0627\u0633\u062A\u0627\u062F"], d: ["Survive 5 waves in front of the stands", "\u0627\u0635\u0645\u062F 5 \u0645\u0648\u062C\u0627\u062A \u0623\u0645\u0627\u0645 \u0627\u0644\u0645\u062F\u0631\u062C\u0627\u062A"], kind: "defend", x: 0, z: 330, diff: 3, time: 400, xp: 560, cr: 680, al: 95, cy: 2, npcs: ["raider", "hound", "ember", "froster", "gunship"], n1: 5 },
  { id: "ms_port", n: ["Smugglers\u2019 Cores", "\u0646\u0648\u0649 \u0627\u0644\u0645\u0647\u0631\u0651\u0628\u064A\u0646"], d: ["Collect 6 cores hidden in the container yard", "\u0627\u062C\u0645\u0639 6 \u0646\u0648\u0649 \u0645\u062E\u0628\u0623\u0629 \u0628\u064A\u0646 \u0627\u0644\u062D\u0627\u0648\u064A\u0627\u062A"], kind: "collect", x: 385, z: -110, diff: 2, time: 260, xp: 360, cr: 440, al: 65, cy: 1, npcs: ["raider", "sapper", "lancer"], n1: 6 },
  { id: "ms_medic", n: ["Red Line", "\u0627\u0644\u062E\u0637 \u0627\u0644\u0623\u062D\u0645\u0631"], d: ["Escort the rescue truck across the city", "\u0631\u0627\u0641\u0642 \u0634\u0627\u062D\u0646\u0629 \u0627\u0644\u0625\u0646\u0642\u0627\u0630 \u0639\u0628\u0631 \u0627\u0644\u0645\u062F\u064A\u0646\u0629"], kind: "escort", x: -165, z: 330, diff: 2, time: 260, xp: 380, cr: 460, al: 65, cy: 1, npcs: ["hound", "raider", "gunship"], tx: -165, tz: -230, pts: [[-165, 220], [-165, 60], [-165, -60], [-165, -230]] },
  { id: "ms_titan", n: ["The Ember Titan", "\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u062C\u0645\u0631"], d: ["Bring down the fire giant in the desert", "\u0623\u0633\u0642\u0637 \u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u0646\u0627\u0631 \u0641\u064A \u0627\u0644\u0635\u062D\u0631\u0627\u0621"], kind: "boss", x: -560, z: 330, diff: 3, time: 420, xp: 950, cr: 1250, al: 210, cy: 6, npcs: ["titan", "ember"], n1: 1, boss: "titan" },
  { id: "ms_glacier", n: ["Cold Front", "\u0627\u0644\u062C\u0628\u0647\u0629 \u0627\u0644\u0628\u0627\u0631\u062F\u0629"], d: ["Defeat Glacier on the runway", "\u0627\u0647\u0632\u0645 \u0627\u0644\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u062C\u0644\u064A\u062F\u064A \u0639\u0644\u0649 \u0627\u0644\u0645\u062F\u0631\u062C"], kind: "boss", x: 150, z: 620, diff: 3, time: 420, xp: 950, cr: 1250, al: 210, cy: 6, npcs: ["glacier", "froster"], n1: 1, boss: "glacier" },
  { id: "ms_wyrm", n: ["Wyrm over Outpost Nine", "\u062A\u0646\u0651\u064A\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u062A\u0627\u0633\u0639"], d: ["Hunt the black wyrm in the north", "\u0627\u0635\u0637\u062F \u0627\u0644\u062A\u0646\u0651\u064A\u0646 \u0627\u0644\u0623\u0633\u0648\u062F \u0641\u064A \u0627\u0644\u0634\u0645\u0627\u0644"], kind: "boss", x: 130, z: -640, diff: 3, time: 420, xp: 1100, cr: 1500, al: 240, cy: 8, npcs: ["wyrm", "gunship"], n1: 1, boss: "wyrm" },
  { id: "ms_tyrant", n: ["The Old Tyrant", "\u0627\u0644\u0637\u0627\u063A\u064A\u0629 \u0627\u0644\u0639\u062A\u064A\u0642"], d: ["A colossal beast has woken near Fort Halden", "\u0648\u062D\u0634 \u0647\u0627\u0626\u0644 \u0627\u0633\u062A\u064A\u0642\u0638 \u0642\u0631\u0628 \u0642\u0627\u0639\u062F\u0629 \u0647\u0627\u0644\u062F\u0646"], kind: "boss", x: -570, z: 0, diff: 3, time: 420, xp: 1100, cr: 1500, al: 240, cy: 8, npcs: ["tyrant", "hound"], n1: 1, boss: "tyrant" }
];
var CONTRACTS = [
  { id: "k_npc", n: ["Destroy 10 Choir units", "\u062F\u0645\u0651\u0631 10 \u0648\u062D\u062F\u0627\u062A \u0645\u0646 \u0627\u0644\u062C\u0648\u0642\u0629"], c: "npc", n1: 10, cr: 250, al: 30, xp: 120 },
  { id: "k_km", n: ["Travel 12 km in vehicle mode", "\u0627\u0642\u0637\u0639 12 \u0643\u0645 \u0628\u0648\u0636\u0639 \u0627\u0644\u0645\u0631\u0643\u0628\u0629"], c: "km", n1: 12, cr: 200, al: 25, xp: 100 },
  { id: "k_node", n: ["Harvest 6 resource nodes", "\u0627\u062C\u0645\u0639 6 \u0639\u064F\u0642\u062F \u0645\u0648\u0627\u0631\u062F"], c: "nodes", n1: 6, cr: 200, al: 40, xp: 100 },
  { id: "k_mis", n: ["Complete 2 missions", "\u0623\u0643\u0645\u0644 \u0645\u0647\u0645\u062A\u064A\u0646"], c: "missions", n1: 2, cr: 400, al: 50, xp: 180 },
  { id: "k_part", n: ["Break 8 enemy components", "\u062D\u0637\u0651\u0645 8 \u0645\u0643\u0648\u0651\u0646\u0627\u062A \u0644\u0644\u0623\u0639\u062F\u0627\u0621"], c: "parts", n1: 8, cr: 260, al: 35, xp: 120 },
  { id: "k_duel", n: ["Finish 2 matches", "\u0623\u0646\u0647\u0650 \u0645\u0628\u0627\u0631\u0627\u062A\u064A\u0646"], c: "matches", n1: 2, cr: 300, al: 30, xp: 150 },
  { id: "k_race", n: ["Finish 2 races", "\u0623\u0646\u0647\u0650 \u0633\u0628\u0627\u0642\u064A\u0646"], c: "races", n1: 2, cr: 300, al: 40, xp: 140 },
  { id: "k_boss", n: ["Defeat a boss", "\u0627\u0647\u0632\u0645 \u0632\u0639\u064A\u0645\u064B\u0627"], c: "bosses", n1: 1, cr: 500, al: 60, xp: 220 },
  { id: "k_resc", n: ["Rescue 4 worker robots", "\u0623\u0646\u0642\u0630 4 \u0631\u0648\u0628\u0648\u062A\u0627\u062A \u0639\u0627\u0645\u0644\u0629"], c: "rescued", n1: 4, cr: 280, al: 40, xp: 130 },
  { id: "k_melee", n: ["Land 25 melee hits", "\u0633\u062F\u0651\u062F 25 \u0636\u0631\u0628\u0629 \u0642\u0631\u064A\u0628\u0629"], c: "melee", n1: 25, cr: 220, al: 30, xp: 110 }
];
var dailyContracts = (day) => {
  const n = CONTRACTS.length, a = day * 3 % n;
  return [0, 1, 2].map((i) => CONTRACTS[(a + i * 2) % n]);
};
var ACHIEVEMENTS = [
  { id: "a_first", n: ["First Spark", "\u0627\u0644\u0634\u0631\u0627\u0631\u0629 \u0627\u0644\u0623\u0648\u0644\u0649"], c: "npc", n1: 1, cr: 100 },
  { id: "a_npc", n: ["Choir Breaker", "\u0645\u062D\u0637\u0651\u0645 \u0627\u0644\u062C\u0648\u0642\u0629"], c: "npc", n1: 100, cr: 800 },
  { id: "a_kill", n: ["Duelist", "\u0645\u0628\u0627\u0631\u0632"], c: "kills", n1: 10, cr: 500 },
  { id: "a_win", n: ["Champion", "\u0628\u0637\u0644"], c: "wins", n1: 5, cr: 600 },
  { id: "a_br", n: ["Last Core Standing", "\u0622\u062E\u0631 \u0646\u0648\u0627\u0629 \u0635\u0627\u0645\u062F\u0629"], c: "brwins", n1: 1, cr: 800 },
  { id: "a_km", n: ["Road Machine", "\u0622\u0644\u0629 \u0627\u0644\u0637\u0631\u0642"], c: "km", n1: 100, cr: 700 },
  { id: "a_mis", n: ["Contractor", "\u0645\u062A\u0639\u0647\u0651\u062F"], c: "missions", n1: 10, cr: 700 },
  { id: "a_sec", n: ["Cartographer", "\u0631\u0633\u0651\u0627\u0645 \u0627\u0644\u062E\u0631\u0627\u0626\u0637"], c: "secrets", n1: 7, cr: 1500 },
  { id: "a_tf", n: ["Shapeshifter", "\u0627\u0644\u0645\u062A\u062D\u0648\u0651\u0644"], c: "morphs", n1: 200, cr: 400 },
  { id: "a_race", n: ["Pole Position", "\u0627\u0644\u0645\u0631\u0643\u0632 \u0627\u0644\u0623\u0648\u0644"], c: "races", n1: 5, cr: 700 },
  { id: "a_resc", n: ["City Angel", "\u0645\u0644\u0627\u0643 \u0627\u0644\u0645\u062F\u064A\u0646\u0629"], c: "rescued", n1: 20, cr: 900 },
  { id: "a_hero", n: ["Collector", "\u062C\u0627\u0645\u0639 \u0627\u0644\u0623\u0628\u0637\u0627\u0644"], c: "heroes", n1: 10, cr: 1500 },
  { id: "a_hero2", n: ["All Thirty", "\u0627\u0644\u062B\u0644\u0627\u062B\u0648\u0646 \u0643\u0644\u0647\u0645"], c: "heroes", n1: 30, cr: 8e3 },
  { id: "a_boss5", n: ["Five Giants", "\u062E\u0645\u0633\u0629 \u0639\u0645\u0627\u0644\u0642\u0629"], c: "bosses", n1: 5, cr: 2500 },
  { id: "a_boss", n: ["Giant Slayer", "\u0642\u0627\u0647\u0631 \u0627\u0644\u0639\u0645\u0627\u0644\u0642\u0629"], c: "bosses", n1: 1, cr: 900 }
];
var levelOf = (xp) => Math.floor(Math.sqrt(xp / 90)) + 1;
var UPGRADE = [[200, 30, 0], [450, 70, 0], [900, 130, 1], [1600, 220, 3], [2800, 340, 6], [4500, 500, 10]];

// shared/data/heroes.ts
var HEROES = [];
var H = (id, n, title, bio, fac, lvl, cost, rar, prot, p, w, paint, mods = []) => {
  const { arms, ...q } = p, a = arms ?? "ar_std";
  const parts = { head: "hd_" + id, face: "fc_open", optics: "op_twin", sensor: "sn_none", torso: "to_mk1", plating: "pl_light", core: "co_fission", cooling: "cl_vent", shieldgen: "sg_basic", armL: a, armR: a, legs: "lg_std", back: "bk_jet", frame: "fr_sport", protocol: prot, ...q };
  for (const k in parts) if (!PARTS[parts[k]]) throw new Error(`hero ${id}: unknown part ${parts[k]}`);
  HEROES.push({ id, n, title, bio, fac, lvl, cost, rar, parts, w, mods, paint: { a: paint[0], b: paint[1], c: paint[2], fin: paint[3], pat: paint[4], emb: paint[5], wear: 0.18 } });
};
H("tariq", ["Tariq", "\u0637\u0627\u0631\u0642"], ["The Desert Guide", "\u062F\u0644\u064A\u0644 \u0627\u0644\u0635\u062D\u0631\u0627\u0621"], ["Knows every dune by the sound it makes under a tyre. The first friend a new pilot meets.", "\u064A\u0639\u0631\u0641 \u0643\u0644 \u0643\u062B\u064A\u0628 \u0645\u0646 \u0635\u0648\u062A\u0647 \u062A\u062D\u062A \u0627\u0644\u0625\u0637\u0627\u0631\u0627\u062A\u060C \u0648\u0647\u0648 \u0623\u0648\u0644 \u0635\u062F\u064A\u0642 \u064A\u0642\u0627\u0628\u0644\u0647 \u0627\u0644\u0637\u064A\u0651\u0627\u0631 \u0627\u0644\u062C\u062F\u064A\u062F."], 1, 1, 0, 1, "pr_assault", { face: "fc_resp", optics: "op_band", sensor: "sn_whip", frame: "fr_offroad", legs: "lg_flare", back: "bk_tanks" }, ["w_erifle", "m_sword", "w_autocan", null], ["#c39a5b", "#3b2f24", "#ffcf6a", 1, 2, 4]);
H("barq", ["Barq", "\u0628\u0631\u0642"], ["Lightning of Sadim", "\u0628\u0631\u0642 \u0633\u062F\u064A\u0645"], ["Never waits for the light to turn green. Claims he once outran his own headlights.", "\u0644\u0627 \u064A\u0646\u062A\u0638\u0631 \u0627\u0644\u0625\u0634\u0627\u0631\u0629 \u0627\u0644\u062E\u0636\u0631\u0627\u0621 \u0623\u0628\u062F\u064B\u0627\u060C \u0648\u064A\u0642\u0633\u0645 \u0623\u0646\u0647 \u0633\u0628\u0642 \u0636\u0648\u0621 \u0645\u0635\u0627\u0628\u064A\u062D\u0647."], 0, 1, 0, 1, "pr_scout", { optics: "op_angry", torso: "to_slim", legs: "lg_light", arms: "ar_light", frame: "fr_sport", plating: "pl_light" }, ["w_dual", "m_khanjar", null, null], ["#f2b705", "#17181a", "#58e6ff", 2, 1, 5]);
H("dira", ["Dir", "\u062F\u0650\u0631\u0639"], ["The Standing Wall", "\u0627\u0644\u0633\u0648\u0631 \u0627\u0644\u0648\u0627\u0642\u0641"], ["A patrol unit who stepped in front of one shot too many and decided he liked it there.", "\u062F\u0648\u0631\u064A\u0629 \u0648\u0642\u0641\u062A \u0623\u0645\u0627\u0645 \u0637\u0644\u0642\u0629 \u0632\u0627\u0626\u062F\u0629 \u0639\u0646 \u0627\u0644\u0644\u0627\u0632\u0645\u060C \u0641\u0642\u0631\u0651\u0631 \u0623\u0646 \u0647\u0630\u0627 \u0645\u0643\u0627\u0646\u0647."], 5, 1, 0, 1, "pr_dome", { face: "fc_visor", optics: "op_slit", torso: "to_knight", armL: "ar_shield", armR: "ar_knight", legs: "lg_heavy", frame: "fr_apc", back: "bk_armor" }, ["w_shotgun", "s_shield", null, null], ["#2458a6", "#eef2f5", "#6fd8ff", 1, 6, 2]);
H("layth", ["Layth", "\u0644\u064A\u062B"], ["King of the Boulevard", "\u0645\u0644\u0643 \u0627\u0644\u062C\u0627\u062F\u0651\u0629"], ["Roars before every fight, so nobody can say they were not warned.", "\u064A\u0632\u0623\u0631 \u0642\u0628\u0644 \u0643\u0644 \u0645\u0639\u0631\u0643\u0629 \u062D\u062A\u0649 \u0644\u0627 \u064A\u0642\u0648\u0644 \u0623\u062D\u062F \u0625\u0646\u0647 \u0644\u0645 \u064A\u064F\u0646\u0630\u0631."], 2, 1, 0, 3, "pr_beast", { face: "fc_fangs", optics: "op_angry", torso: "to_pride", arms: "ar_claw", legs: "lg_paw", frame: "fr_lion", back: "bk_boost" }, [null, "m_axe", null, null], ["#d08a1e", "#6d3313", "#ffe08a", 1, 0, 0]);
H("shifa", ["Shifa", "\u0634\u0641\u0627\u0621"], ["Field Medic", "\u0645\u0633\u0639\u0641\u0629 \u0627\u0644\u0645\u064A\u062F\u0627\u0646"], ["Has rebuilt every robot in the Civic Guard at least twice, and reminds them of it.", "\u0623\u0639\u0627\u062F\u062A \u0628\u0646\u0627\u0621 \u0643\u0644 \u0631\u0648\u0628\u0648\u062A \u0641\u064A \u062D\u0645\u0627\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0645\u0631\u062A\u064A\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644\u060C \u0648\u062A\u0630\u0643\u0651\u0631\u0647\u0645 \u0628\u0630\u0644\u0643."], 5, 1, 0, 2, "pr_support", { face: "fc_glass", optics: "op_round", torso: "to_slim", back: "bk_drones", frame: "fr_medic", legs: "lg_light", arms: "ar_light", shieldgen: "sg_quick" }, ["w_burst", null, null, null], ["#f4f6f4", "#1fa67a", "#7dffc4", 2, 6, 0]);
H("saqqar", ["Saqqar", "\u0635\u0642\u0651\u0627\u0631"], ["The Falconer", "\u0633\u064A\u0651\u062F \u0627\u0644\u0635\u0642\u0648\u0631"], ["Circles the tallest tower at dawn. Everyone below checks the sky before crossing the street.", "\u064A\u062F\u0648\u0631 \u062D\u0648\u0644 \u0623\u0639\u0644\u0649 \u0628\u0631\u062C \u0639\u0646\u062F \u0627\u0644\u0641\u062C\u0631\u060C \u0648\u0645\u0646 \u062A\u062D\u062A\u0647 \u064A\u0646\u0638\u0631 \u0644\u0644\u0633\u0645\u0627\u0621 \u0642\u0628\u0644 \u0639\u0628\u0648\u0631 \u0627\u0644\u0634\u0627\u0631\u0639."], 3, 1, 0, 3, "pr_aerial", { head: "hd_falcon", optics: "op_angry", sensor: "sn_feather", torso: "to_aero", arms: "ar_wing", legs: "lg_talon", back: "bk_wing", frame: "fr_falcon" }, ["w_erifle", "m_blade", null, null], ["#7a4a26", "#e9dcc0", "#ffb347", 1, 0, 1]);
H("jamr", ["Jamr", "\u062C\u0645\u0631"], ["Fire Marshal", "\u0642\u0627\u0626\u062F \u0627\u0644\u0625\u0637\u0641\u0627\u0621"], ["Puts fires out for a living. Starts them as a hobby, professionally supervised.", "\u064A\u0637\u0641\u0626 \u0627\u0644\u062D\u0631\u0627\u0626\u0642 \u0645\u0647\u0646\u0629\u064B\u060C \u0648\u064A\u0634\u0639\u0644\u0647\u0627 \u0647\u0648\u0627\u064A\u0629 \u062A\u062D\u062A \u0625\u0634\u0631\u0627\u0641 \u0645\u062E\u062A\u0635: \u0647\u0648 \u0646\u0641\u0633\u0647."], 5, 2, 600, 2, "pr_pyro", { face: "fc_resp", torso: "to_cab", armR: "ar_heavy", armL: "ar_std", legs: "lg_heavy", back: "bk_tanks", frame: "fr_fire", core: "co_ember", plating: "pl_ablat" }, ["w_flame", "m_axe", null, null], ["#c4161c", "#f1ede2", "#ffb02e", 2, 0, 0]);
H("mitraqa", ["Mitraqa", "\u0645\u0637\u0631\u0642\u0629"], ["The Site Foreman", "\u0645\u0631\u0627\u0642\u0628 \u0627\u0644\u0645\u0648\u0642\u0639"], ["Built half of downtown. Reserves the right to unbuild it.", "\u0628\u0646\u0649 \u0646\u0635\u0641 \u0648\u0633\u0637 \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u060C \u0648\u064A\u062D\u062A\u0641\u0638 \u0628\u062D\u0642\u0647 \u0641\u064A \u0647\u062F\u0645\u0647."], 0, 2, 700, 2, "pr_breaker", { face: "fc_beard", torso: "to_heavy", armR: "ar_hydra", armL: "ar_drill", legs: "lg_tread", back: "bk_none", frame: "fr_truck", plating: "pl_heavy" }, ["m_hammer", null, "w_shcannon", null], ["#e58a12", "#2b2d2f", "#ffe45a", 0, 4, 6]);
H("najma", ["Najma", "\u0646\u062C\u0645\u0629"], ["The Quiet Star", "\u0627\u0644\u0646\u062C\u0645\u0629 \u0627\u0644\u0647\u0627\u062F\u0626\u0629"], ["One shot, one star scratched into her barrel. She is running out of barrel.", "\u0644\u0643\u0644 \u0637\u0644\u0642\u0629 \u0646\u062C\u0645\u0629 \u062A\u062D\u0641\u0631\u0647\u0627 \u0639\u0644\u0649 \u0633\u0628\u0637\u0627\u0646\u062A\u0647\u0627\u060C \u0648\u0642\u062F \u0642\u0627\u0631\u0628\u062A \u0627\u0644\u0633\u0628\u0637\u0627\u0646\u0629 \u0639\u0644\u0649 \u0627\u0644\u0627\u0645\u062A\u0644\u0627\u0621."], 1, 3, 1e3, 3, "pr_sniper", { face: "fc_mask", optics: "op_mono", torso: "to_slim", legs: "lg_rev", armR: "ar_gyro", armL: "ar_light", back: "bk_radar", frame: "fr_bike" }, ["w_sniper", null, null, null], ["#d9ddE6".toLowerCase(), "#7a2e6b", "#ff8ad8", 2, 1, 5], [{ barrel: "b_long", scope: "o_long" }]);
H("haddad", ["Haddad", "\u062D\u062F\u0651\u0627\u062F"], ["The Old Smith", "\u0627\u0644\u062D\u062F\u0651\u0627\u062F \u0627\u0644\u0639\u062C\u0648\u0632"], ["Every dent on him has a story. He will tell you all of them.", "\u0644\u0643\u0644 \u062E\u062F\u0634 \u0641\u064A\u0647 \u0642\u0635\u0629\u060C \u0648\u0633\u064A\u0631\u0648\u064A\u0647\u0627 \u0644\u0643 \u0643\u0644\u0647\u0627."], 0, 3, 1e3, 2, "pr_heavy", { head: "hd_warden", face: "fc_beard", optics: "op_round", sensor: "sn_twin", torso: "to_boiler", armR: "ar_saw", armL: "ar_heavy", legs: "lg_heavy", back: "bk_gen", frame: "fr_muscle", plating: "pl_heavy" }, ["m_saw", "w_shotgun", null, null], ["#3d4247", "#a2521f", "#ff8a3a", 3, 0, 6]);
H("dheeb", ["Dheeb", "\u0630\u064A\u0628"], ["Voice of the Pack", "\u0635\u0648\u062A \u0627\u0644\u0642\u0637\u064A\u0639"], ["Hunts alone, wins together. Do not ask which one he prefers.", "\u064A\u0635\u064A\u062F \u0648\u062D\u062F\u0647 \u0648\u064A\u0641\u0648\u0632 \u0645\u0639 \u0627\u0644\u0642\u0637\u064A\u0639\u060C \u0648\u0644\u0627 \u062A\u0633\u0623\u0644\u0647 \u0623\u064A\u0647\u0645\u0627 \u064A\u062D\u0628 \u0623\u0643\u062B\u0631."], 2, 4, 1500, 3, "pr_beast", { face: "fc_fangs", optics: "op_angry", torso: "to_ribs", arms: "ar_claw", legs: "lg_paw", frame: "fr_wolf", back: "bk_spikes" }, ["w_shotgun", "m_khanjar", null, null], ["#5d666f", "#d5dade", "#8fd8ff", 1, 0, 0]);
H("raad", ["Raad", "\u0631\u0639\u062F"], ["The Rolling Thunder", "\u0627\u0644\u0631\u0639\u062F \u0627\u0644\u0642\u0627\u062F\u0645"], ["You hear him three streets away. That is the point.", "\u062A\u0633\u0645\u0639\u0647 \u0642\u0628\u0644 \u0648\u0635\u0648\u0644\u0647 \u0628\u062B\u0644\u0627\u062B\u0629 \u0634\u0648\u0627\u0631\u0639\u060C \u0648\u0647\u0630\u0627 \u0647\u0648 \u0627\u0644\u0645\u0642\u0635\u0648\u062F."], 0, 4, 1600, 3, "pr_heavy", { face: "fc_mask", optics: "op_quad", torso: "to_heavy", arms: "ar_heavy", legs: "lg_armor", back: "bk_boost", frame: "fr_truck", plating: "pl_react", core: "co_dense" }, ["w_hmg", "w_hmg", "w_quad", null], ["#27416b", "#d6a73c", "#ffcf5a", 2, 0, 3]);
H("bawsala", ["Bawsala", "\u0628\u0648\u0635\u0644\u0629"], ["The Surveyor", "\u0627\u0644\u0645\u0647\u0646\u062F\u0633\u0629"], ["Maps places nobody has been, then builds a turret there just in case.", "\u062A\u0631\u0633\u0645 \u062E\u0631\u0627\u0626\u0637 \u0644\u0623\u0645\u0627\u0643\u0646 \u0644\u0645 \u064A\u0635\u0644\u0647\u0627 \u0623\u062D\u062F\u060C \u062B\u0645 \u062A\u0628\u0646\u064A \u0628\u0631\u062C \u062D\u0631\u0627\u0633\u0629 \u0647\u0646\u0627\u0643 \u0627\u062D\u062A\u064A\u0627\u0637\u064B\u0627."], 1, 4, 1500, 2, "pr_engineer", { face: "fc_smile", optics: "op_band", torso: "to_mk1", armR: "ar_drill", armL: "ar_std", legs: "lg_tread", back: "bk_radar", frame: "fr_offroad" }, [null, "w_grenade", "w_autocan", null], ["#e06a1b", "#e8e2d2", "#5fe0d2", 0, 4, 6]);
H("aqrab", ["Aqrab", "\u0639\u0642\u0631\u0628"], ["The Patient Sting", "\u0627\u0644\u0644\u0633\u0639\u0629 \u0627\u0644\u0635\u0628\u0648\u0631\u0629"], ["Waits under the sand for hours. Complains about the sand the entire time.", "\u064A\u0646\u062A\u0638\u0631 \u062A\u062D\u062A \u0627\u0644\u0631\u0645\u0644 \u0633\u0627\u0639\u0627\u062A\u060C \u0648\u064A\u0634\u062A\u0643\u064A \u0645\u0646 \u0627\u0644\u0631\u0645\u0644 \u0637\u0648\u0627\u0644\u0647\u0627."], 2, 5, 1900, 3, "pr_stealth", { face: "fc_scarab", optics: "op_spider", torso: "to_ribs", arms: "ar_claw", legs: "lg_talon", back: "bk_tail", frame: "fr_scorpion", plating: "pl_scale" }, ["w_shotgun", "m_spear", null, null], ["#2c1f38", "#b06a1a", "#b6ff4a", 1, 0, 0]);
H("jabal", ["Jabal", "\u062C\u0628\u0644"], ["The Mountain", "\u0627\u0644\u062C\u0628\u0644"], ["Moves slowly, arrives certainly.", "\u064A\u062A\u062D\u0631\u0643 \u0628\u0628\u0637\u0621\u060C \u0648\u064A\u0635\u0644 \u062D\u062A\u0645\u064B\u0627."], 0, 5, 2e3, 3, "pr_tank", { face: "fc_mask", optics: "op_slit", torso: "to_siege", arms: "ar_tread", legs: "lg_tread", back: "bk_armor", frame: "fr_tank", plating: "pl_heavy", shieldgen: "sg_wall" }, ["w_plasma", null, "w_mortar", null], ["#56613a", "#2a2f22", "#ffb347", 0, 3, 0]);
H("ghawwas", ["Ghawwas", "\u063A\u0648\u0651\u0627\u0635"], ["Keeper of the Deep", "\u062D\u0627\u0631\u0633 \u0627\u0644\u0623\u0639\u0645\u0627\u0642"], ["Found the drowned freighter. Will not say what was inside.", "\u0647\u0648 \u0645\u0646 \u0648\u062C\u062F \u0627\u0644\u0633\u0641\u064A\u0646\u0629 \u0627\u0644\u063A\u0627\u0631\u0642\u0629\u060C \u0648\u064A\u0631\u0641\u0636 \u0623\u0646 \u064A\u0642\u0648\u0644 \u0645\u0627\u0630\u0627 \u0643\u0627\u0646 \u0641\u064A\u0647\u0627."], 5, 5, 1800, 2, "pr_cryo", { face: "fc_glass", optics: "op_mono", torso: "to_boiler", armR: "ar_std", armL: "ar_claw", legs: "lg_heavy", back: "bk_tanks", frame: "fr_boat", cooling: "cl_liquid" }, ["w_cryo", null, null, null], ["#14404f", "#d08a2a", "#58e6ff", 3, 0, 0]);
H("isar", ["Isar", "\u0625\u0639\u0635\u0627\u0631"], ["The Whirlwind", "\u0627\u0644\u062F\u0648\u0651\u0627\u0645\u0629"], ["Lands on rooftops without asking. Leaves before the owners look up.", "\u064A\u0647\u0628\u0637 \u0639\u0644\u0649 \u0627\u0644\u0623\u0633\u0637\u062D \u062F\u0648\u0646 \u0625\u0630\u0646\u060C \u0648\u064A\u0631\u062D\u0644 \u0642\u0628\u0644 \u0623\u0646 \u064A\u0631\u0641\u0639 \u0623\u0635\u062D\u0627\u0628\u0647\u0627 \u0631\u0624\u0648\u0633\u0647\u0645."], 3, 6, 2300, 3, "pr_swarm", { face: "fc_resp", optics: "op_quad", torso: "to_turb", arms: "ar_std", legs: "lg_std", back: "bk_boost", frame: "fr_heli" }, ["w_gatling", null, "w_missile", null], ["#4b5a62", "#c4401c", "#ffcf5a", 1, 0, 1]);
H("faris", ["Faris", "\u0641\u0627\u0631\u0633"], ["The Last Knight", "\u0622\u062E\u0631 \u0627\u0644\u0641\u0631\u0633\u0627\u0646"], ["Bows to every opponent. Then the bowing stops.", "\u064A\u0646\u062D\u0646\u064A \u0627\u062D\u062A\u0631\u0627\u0645\u064B\u0627 \u0644\u0643\u0644 \u062E\u0635\u0645\u060C \u062B\u0645 \u064A\u0646\u062A\u0647\u064A \u0627\u0644\u0627\u0646\u062D\u0646\u0627\u0621."], 0, 6, 2400, 3, "pr_assault", { optics: "op_slit", torso: "to_knight", armL: "ar_shield", armR: "ar_knight", legs: "lg_knight", back: "bk_cape", frame: "fr_bike", plating: "pl_ablat" }, ["m_sword", "s_tower", null, null], ["#c5cbd1", "#8c1d2a", "#ffe08a", 3, 0, 3]);
H("namir", ["Namir", "\u0646\u0645\u0631"], ["The Rooftop Shadow", "\u0638\u0644 \u0627\u0644\u0623\u0633\u0637\u062D"], ["Seen twice, both times by people who blinked.", "\u0634\u0648\u0647\u062F \u0645\u0631\u062A\u064A\u0646\u060C \u0648\u0641\u064A \u0627\u0644\u0645\u0631\u062A\u064A\u0646 \u0631\u0645\u0634 \u0645\u0646 \u0631\u0622\u0647."], 2, 6, 2400, 3, "pr_blink", { face: "fc_fangs", optics: "op_angry", torso: "to_slim", arms: "ar_claw", legs: "lg_paw", frame: "fr_tiger", back: "bk_boost" }, ["w_disc", "m_khanjar", null, null], ["#e07b1a", "#16140f", "#7dff9a", 1, 7, 0]);
H("khanjar", ["Khanjar", "\u062E\u0646\u062C\u0631"], ["The Unseen Edge", "\u0627\u0644\u0646\u0635\u0644 \u0627\u0644\u062E\u0641\u064A"], ["Leaves no tracks, no noise and no tip.", "\u0644\u0627 \u0623\u062B\u0631 \u0648\u0644\u0627 \u0635\u0648\u062A\u060C \u0648\u0644\u0627 \u062D\u062A\u0649 \u0643\u0644\u0645\u0629 \u0634\u0643\u0631."], 4, 6, 2500, 3, "pr_stealth", { face: "fc_mask", optics: "op_slit", torso: "to_ribs", arms: "ar_light", legs: "lg_talon", back: "bk_cloak", frame: "fr_bike" }, ["w_crossbow", "m_khanjar", null, null], ["#15181c", "#0f5a3c", "#46ffb0", 0, 0, 3]);
H("shihab", ["Shihab", "\u0634\u0647\u0627\u0628"], ["The Comet", "\u0627\u0644\u0645\u0630\u0646\u0651\u0628"], ["Holds the Sadim lap record, the crash record, and both on the same day.", "\u064A\u062D\u0645\u0644 \u0631\u0642\u0645 \u0623\u0633\u0631\u0639 \u0644\u0641\u0629 \u0641\u064A \u0633\u062F\u064A\u0645 \u0648\u0631\u0642\u0645 \u0623\u0643\u0628\u0631 \u062D\u0627\u062F\u062B\u060C \u0648\u0641\u064A \u0627\u0644\u064A\u0648\u0645 \u0646\u0641\u0633\u0647."], 1, 7, 2800, 3, "pr_blink", { face: "fc_visor", optics: "op_band", torso: "to_turb", arms: "ar_light", legs: "lg_sprint", back: "bk_boost", frame: "fr_race" }, ["w_burst", null, null, null], ["#d4181f", "#f5f5f2", "#58c8ff", 4, 1, 5]);
H("sarab", ["Sarab", "\u0633\u0631\u0627\u0628"], ["The Mirage", "\u0627\u0644\u0648\u0647\u0645"], ["Half of the city swears she is a legend. The other half never saw her coming.", "\u0646\u0635\u0641 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u064A\u0642\u0633\u0645 \u0623\u0646\u0647\u0627 \u0623\u0633\u0637\u0648\u0631\u0629\u060C \u0648\u0627\u0644\u0646\u0635\u0641 \u0627\u0644\u0622\u062E\u0631 \u0644\u0645 \u064A\u0631\u0647\u0627 \u0642\u0627\u062F\u0645\u0629."], 4, 7, 2800, 3, "pr_stealth", { face: "fc_open", optics: "op_split", sensor: "sn_halo", torso: "to_crystal", arms: "ar_crystal", legs: "lg_rev", back: "bk_disc", frame: "fr_hover" }, ["w_laser", null, null, null], ["#1f8f8a", "#e6d9b8", "#a8fff2", 4, 5, 4]);
H("thalj", ["Thalj", "\u062B\u0644\u062C"], ["Winter in the Desert", "\u0634\u062A\u0627\u0621 \u0627\u0644\u0635\u062D\u0631\u0627\u0621"], ["Forged in a cold store by mistake. Has never once complained about the heat.", "\u0635\u064F\u0646\u0639 \u062E\u0637\u0623\u064B \u0641\u064A \u0645\u0633\u062A\u0648\u062F\u0639 \u062A\u0628\u0631\u064A\u062F\u060C \u0648\u0644\u0645 \u064A\u0634\u062A\u0643\u0650 \u0645\u0646 \u0627\u0644\u062D\u0631 \u064A\u0648\u0645\u064B\u0627."], 3, 7, 2900, 3, "pr_cryo", { face: "fc_mask", optics: "op_twin", torso: "to_crystal", arms: "ar_crystal", legs: "lg_crystal", back: "bk_cool", frame: "fr_hover", core: "co_frost", cooling: "cl_cryo" }, ["w_cryo", "m_spear", null, null], ["#cfe6f2", "#2d6fa8", "#8fe9ff", 2, 0, 0]);
H("qatira", ["Qatira", "\u0642\u0627\u0637\u0631\u0629"], ["The Night Express", "\u0642\u0637\u0627\u0631 \u0627\u0644\u0644\u064A\u0644"], ["Has not been late since the rails were removed.", "\u0644\u0645 \u064A\u062A\u0623\u062E\u0631 \u0645\u0646\u0630 \u0623\u0646 \u0623\u0632\u0627\u0644\u0648\u0627 \u0627\u0644\u0642\u0636\u0628\u0627\u0646."], 0, 7, 3e3, 3, "pr_tank", { face: "fc_beard", optics: "op_mono", torso: "to_boiler", arms: "ar_hydra", legs: "lg_tread", back: "bk_tanks", frame: "fr_loco", plating: "pl_heavy" }, ["m_mace", null, "w_shcannon", null], ["#1c1f22", "#b98a2f", "#ff9a3a", 2, 0, 6]);
H("burkan", ["Burkan", "\u0628\u0631\u0643\u0627\u0646"], ["The Sleeping Volcano", "\u0627\u0644\u0628\u0631\u0643\u0627\u0646 \u0627\u0644\u0646\u0627\u0626\u0645"], ["Counts to ten before he gets angry. Has reached nine.", "\u064A\u0639\u062F\u0651 \u0625\u0644\u0649 \u0639\u0634\u0631\u0629 \u0642\u0628\u0644 \u0623\u0646 \u064A\u063A\u0636\u0628\u060C \u0648\u0642\u062F \u0648\u0635\u0644 \u0625\u0644\u0649 \u062A\u0633\u0639\u0629."], 0, 8, 3400, 4, "pr_strike", { face: "fc_jaw", optics: "op_angry", torso: "to_siege", arms: "ar_heavy", legs: "lg_armor", back: "bk_gen", frame: "fr_tank", core: "co_ember", plating: "pl_spike" }, ["w_rocket", null, "w_mortar", "w_mortar"], ["#2a1a16", "#5c5450", "#ff5a1e", 0, 0, 0]);
H("rex", ["Taghiya", "\u0637\u0627\u063A\u064A\u0629"], ["The Tyrant", "\u0645\u0644\u0643 \u0627\u0644\u0639\u0635\u0648\u0631"], ["Woke up after sixty-five million years and immediately asked about lunch.", "\u0627\u0633\u062A\u064A\u0642\u0638 \u0628\u0639\u062F \u062E\u0645\u0633\u0629 \u0648\u0633\u062A\u064A\u0646 \u0645\u0644\u064A\u0648\u0646 \u0633\u0646\u0629\u060C \u0648\u0623\u0648\u0644 \u0645\u0627 \u0633\u0623\u0644 \u0639\u0646\u0647 \u0627\u0644\u063A\u062F\u0627\u0621."], 2, 9, 4200, 4, "pr_breaker", { face: "fc_jaw", optics: "op_angry", torso: "to_siege", armL: "ar_scale", armR: "ar_scale", legs: "lg_armor", back: "bk_spikes", frame: "fr_rex", plating: "pl_scale" }, [null, "m_mace", "w_mortar", null], ["#4a5a2b", "#a8843f", "#ffcf3a", 0, 2, 0]);
H("zalam", ["Zalam", "\u0638\u0644\u0627\u0645"], ["The Eclipse", "\u0627\u0644\u0643\u0633\u0648\u0641"], ["Once wore a Choir badge. He is still paying it back, one night at a time.", "\u062D\u0645\u0644 \u0634\u0627\u0631\u0629 \u0627\u0644\u062C\u0648\u0642\u0629 \u064A\u0648\u0645\u064B\u0627\u060C \u0648\u0645\u0627 \u0632\u0627\u0644 \u064A\u0631\u062F\u0651 \u0627\u0644\u062F\u064E\u0651\u064A\u0646 \u0644\u064A\u0644\u0629 \u0628\u0639\u062F \u0644\u064A\u0644\u0629."], 4, 10, 5e3, 4, "pr_exp", { face: "fc_mask", optics: "op_x", torso: "to_ribs", arms: "ar_saw", legs: "lg_rocket", back: "bk_wyrm", frame: "fr_stealth", core: "co_null", plating: "pl_spike" }, ["w_singular", "m_scythe", null, null], ["#121016", "#3a2a52", "#b36bff", 3, 0, 0]);
H("kawkab", ["Kawkab", "\u0643\u0648\u0643\u0628"], ["The Visitor", "\u0627\u0644\u0632\u0627\u0626\u0631"], ["Came to study the city for a week. That was eleven years ago.", "\u062C\u0627\u0621 \u0644\u064A\u062F\u0631\u0633 \u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0623\u0633\u0628\u0648\u0639\u064B\u0627\u060C \u0648\u0643\u0627\u0646 \u0630\u0644\u0643 \u0642\u0628\u0644 \u0623\u062D\u062F \u0639\u0634\u0631 \u0639\u0627\u0645\u064B\u0627."], 3, 11, 5600, 6, "pr_exp", { face: "fc_smile", optics: "op_round", sensor: "sn_drone", torso: "to_crystal", arms: "ar_crystal", legs: "lg_crystal", back: "bk_disc", frame: "fr_saucer", shieldgen: "sg_aegis" }, ["w_sonic", null, "w_tesla", null], ["#8f9fb0", "#3b2f7a", "#7dffcf", 4, 0, 2]);
H("tinneen", ["Tinneen", "\u062A\u0646\u0651\u064A\u0646"], ["The Ember Wyrm", "\u062A\u0646\u0651\u064A\u0646 \u0627\u0644\u062C\u0645\u0631"], ["The mountain observatory logged him as weather for three years.", "\u0633\u062C\u0651\u0644\u0647 \u0645\u0631\u0635\u062F \u0627\u0644\u062C\u0628\u0644 \u062B\u0644\u0627\u062B \u0633\u0646\u0648\u0627\u062A \u0639\u0644\u0649 \u0623\u0646\u0647 \u062D\u0627\u0644\u0629 \u062C\u0648\u064A\u0629."], 2, 12, 6500, 5, "pr_pyro", { face: "fc_fangs", optics: "op_angry", torso: "to_scale", arms: "ar_scale", legs: "lg_talon", back: "bk_wyrm", frame: "fr_dragon", core: "co_storm", plating: "pl_scale" }, ["w_flame", "m_flamesword", null, null], ["#8f1414", "#d9a22e", "#ff8a1e", 2, 8, 0]);
H("nawah", ["Nawah", "\u0646\u0648\u0627\u0629"], ["Heart of Sadim", "\u0642\u0644\u0628 \u0633\u062F\u064A\u0645"], ["When the first core fell, she caught it. She has carried the city ever since.", "\u062D\u064A\u0646 \u0633\u0642\u0637\u062A \u0627\u0644\u0646\u0648\u0627\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u0627\u0644\u062A\u0642\u0637\u062A\u0647\u0627\u060C \u0648\u0645\u0646\u0630 \u0630\u0644\u0643 \u0627\u0644\u064A\u0648\u0645 \u0648\u0647\u064A \u062A\u062D\u0645\u0644 \u0627\u0644\u0645\u062F\u064A\u0646\u0629."], 0, 14, 12e3, 5, "pr_dome", { face: "fc_visor", optics: "op_split", sensor: "sn_halo", torso: "to_star", arms: "ar_star", legs: "lg_star", back: "bk_star", frame: "fr_star", core: "co_heart", plating: "pl_nano", shieldgen: "sg_aegis", cooling: "cl_cryo" }, ["w_radiant", "m_radiant", null, null], ["#f3f1ea", "#d3a02c", "#ffe27a", 4, 0, 2]);
var HERO = Object.fromEntries(HEROES.map((h) => [h.id, h]));

// shared/world/gen.ts
var SEED = 90210;
var HALF = 980;
var SPACING = 110;
var CITY = 495;
var roadLine = (i) => -CITY + SPACING * i;
var HUB = { x: 0, z: 110, r: 46 };
var WATER_Y = -5;
var MAT = { glass: 0, office: 1, plaster: 2, metal: 3, container: 4, concrete: 5, military: 6, steel: 7, hangar: 8, deck: 9, sand: 10, hub: 11 };
var PROP = [
  { id: "barrel", hp: 40, r: 1.1, h: 2.6, boom: 90, br: 11 },
  { id: "crate", hp: 60, r: 1.6, h: 3, boom: 0, br: 0 },
  { id: "tank", hp: 220, r: 3.4, h: 7, boom: 220, br: 20 },
  { id: "lamp", hp: 30, r: 0.3, h: 9, boom: 0, br: 0 },
  { id: "barrier", hp: 160, r: 1.9, h: 2.6, boom: 0, br: 0 },
  { id: "billboard", hp: 200, r: 1, h: 14, boom: 0, br: 0 },
  { id: "generator", hp: 150, r: 2.2, h: 3.6, boom: 80, br: 12 },
  { id: "car", hp: 70, r: 2, h: 1.9, boom: 70, br: 9 },
  { id: "palm", hp: 50, r: 0.5, h: 9, boom: 0, br: 0 },
  { id: "wall", hp: 260, r: 2.6, h: 6, boom: 0, br: 0 },
  { id: "tree", hp: 45, r: 0.55, h: 8, boom: 0, br: 0 },
  { id: "bench", hp: 25, r: 0.7, h: 1.2, boom: 0, br: 0 },
  { id: "kiosk", hp: 120, r: 2, h: 3.6, boom: 0, br: 0 },
  { id: "signal", hp: 35, r: 0.3, h: 7, boom: 0, br: 0 },
  { id: "planter", hp: 60, r: 0.7, h: 1.6, boom: 0, br: 0 },
  { id: "solar", hp: 50, r: 0.7, h: 2.6, boom: 0, br: 0 },
  { id: "flag", hp: 30, r: 0.3, h: 13, boom: 0, br: 0 },
  { id: "hydrant", hp: 15, r: 0.4, h: 1.2, boom: 0, br: 0 },
  { id: "cart", hp: 40, r: 0.75, h: 2.6, boom: 0, br: 0 },
  { id: "arcade", hp: 60, r: 0.75, h: 3, boom: 0, br: 0 }
];
var MAP = ["IIIIRRCPP", "IIICCRCPP", "IICDDDCCP", "RCDDDDDCP", "RCDDDDDCP", "RCCDHDCCP", "RRCCGWRCP", "RRRRSRRIP", "RRRCCRIII"];
var SECRETS = [
  { id: "x_lab", n: ["Null Laboratory core", "\u0642\u0644\u0628 \u0645\u062E\u062A\u0628\u0631 \u0627\u0644\u0639\u062F\u0645"], x: -790, z: 600, r: 16 },
  { id: "x_relay", n: ["Drowned Relay beacon", "\u0645\u0646\u0627\u0631\u0629 \u0627\u0644\u062C\u0632\u064A\u0631\u0629 \u0627\u0644\u063A\u0627\u0631\u0642\u0629"], x: 860, z: 275, r: 14 },
  { id: "x_peak", n: ["Observatory summit", "\u0642\u0645\u0629 \u0627\u0644\u0645\u0631\u0635\u062F"], x: -640, z: -690, r: 14 },
  { id: "x_tunnel", n: ["Undercity junction", "\u0645\u0644\u062A\u0642\u0649 \u0627\u0644\u0623\u0646\u0641\u0627\u0642"], x: 0, z: 165, r: 12, y: -13 },
  { id: "x_crown", n: ["Tallest rooftop", "\u0623\u0639\u0644\u0649 \u0633\u0637\u062D \u0641\u064A \u0627\u0644\u0645\u062F\u064A\u0646\u0629"], x: 0, z: 0, r: 24, y: 120 },
  { id: "x_wreck", n: ["Sunken freighter", "\u0627\u0644\u0633\u0641\u064A\u0646\u0629 \u0627\u0644\u063A\u0627\u0631\u0642\u0629"], x: 690, z: -190, r: 22 },
  { id: "x_nine", n: ["Outpost Nine vault", "\u0642\u0628\u0648 \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u062A\u0627\u0633\u0639"], x: 130, z: -760, r: 12 }
];
var CUTS = [
  { x0: -182, x1: 182, z0: 157, z1: 173, d: 13, ra: 68, rb: 68 },
  { x0: -830, x1: -750, z0: 575, z1: 625, d: 14, ra: 0, rb: 70, rz0: 592, rz1: 608 }
];
var PADS = [[-300, 580, 300, 780, 60], [-860, -130, -600, 130, 60], [-850, 555, -660, 655, 40], [50, -810, 210, -670, 40]];
function cutDepth(x, z) {
  for (const c of CUTS) {
    if (x >= c.x0 && x <= c.x1) {
      if (z > c.z0 && z < c.z1) return c.d;
      continue;
    }
    const a = c.rz0 ?? c.z0, b = c.rz1 ?? c.z1;
    if (z <= a || z >= b) continue;
    if (x > c.x1 && x < c.x1 + c.rb) return c.d * (1 - (x - c.x1) / c.rb);
    if (x < c.x0 && x > c.x0 - c.ra) return c.d * (1 - (c.x0 - x) / c.ra);
  }
  return 0;
}
function terrainY(x, z) {
  const ax = Math.abs(x), az = Math.abs(z), m = ax > az ? ax : az;
  if (m < 545) return -cutDepth(x, z);
  let h = 0;
  const out2 = smooth(545, 660, m);
  let pad = 1;
  for (const p of PADS) {
    const dx = Math.max(p[0] - x, 0, x - p[2]), dz = Math.max(p[1] - z, 0, z - p[3]);
    const d = Math.hypot(dx, dz);
    if (d < p[4]) pad = Math.min(pad, smooth(0, p[4], d));
  }
  const east = smooth(560, 640, x) * (1 - smooth(620, 780, az));
  const land = 1 - east;
  if (out2 > 0) {
    h = (fbm(x / 90, z / 90, 3, 5) - 0.35) * 16 * out2;
    const mt = smooth(740, 960, m) * land;
    if (mt > 0) {
      const r = 1 - Math.abs(fbm(x / 210, z / 210, 4, 9) * 2 - 1);
      h += mt * (30 + r * r * 150);
    }
    h = h * land * pad;
    if (east > 0) h = h - 17 * east;
    const di = dist2(x, z, 860, 275);
    if (di < 130) h = h + (2.5 - h) * (1 - smooth(70, 125, di));
    const dp = dist2(x, z, -640, -690);
    if (dp < 150) h = h + (66 - h) * (1 - smooth(20, 150, dp));
  }
  return h - cutDepth(x, z);
}
var CELL = 40;
var cellKey = (cx, cz) => (cx + 64) * 256 + (cz + 64);
var cached = null;
function getWorld() {
  return cached ??= generate(SEED);
}
function generate(seed) {
  const R2 = rng(seed), W2 = { shapes: [], solids: [], cyls: [], props: [], loot: [], nodes: [], camps: [], roofs: [], grid: /* @__PURE__ */ new Map(), propGrid: /* @__PURE__ */ new Map() };
  const box = (x0, z0, x1, z1, y0, y1, m, ramp) => {
    W2.solids.push({ x0, y0, z0, x1, y1, z1, m, s: Math.floor(R2() * 1e6), ramp });
  };
  const cbox = (cx, cz, w, d, y0, y1, m) => box(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, y0, y1, m);
  const cyl = (x, z, r, y0, y1, m, cone) => {
    W2.cyls.push({ x, z, r, y0, y1, m, s: R2(), cone });
  };
  const prop = (k, x, z, yaw = 0, y) => W2.props.push({ k, x, y: y ?? terrainY(x, z), z, yaw });
  const loot = (x, z, y, tier) => W2.loot.push({ x, y, z, tier });
  const shape = (k, x, z, w, d, h, m, y = 0) => W2.shapes.push({ k, x, z, w, d, h, m, s: Math.floor(R2() * 997), y });
  const hid = (cx, cz, w, d, y0, y1) => W2.solids.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0, y1, m: -1, s: 0 });
  const curved = (k, cx, cz, w, h, m) => {
    shape(k, cx, cz, w, w, h, m);
    const f = k === "twist" ? [0.8, 0.66, 0.5] : k === "blade" ? [0.9, 0.74, 0.5] : [0.84, 0.84, 0.66];
    hid(cx, cz, w * f[0], w * f[0], 0, h * 0.4);
    hid(cx, cz, w * f[1], w * f[1], h * 0.4, h * 0.75);
    hid(cx, cz, w * f[2], w * f[2], h * 0.75, h);
    W2.roofs.push({ x: cx, y: h, z: cz, tier: 3 });
  };
  const gate = (cx, cz, w, d, h, m) => {
    cbox(cx - w * 0.36, cz, w * 0.28, d, 0, h * 0.8, m);
    cbox(cx + w * 0.36, cz, w * 0.28, d, 0, h * 0.8, m);
    cbox(cx, cz, w, d, h * 0.8, h, m);
    W2.roofs.push({ x: cx, y: h, z: cz, tier: 3 });
  };
  const tower = (cx, cz, w, d, h, m) => {
    if (h > 55) {
      cbox(cx, cz, w, d, 0, h * 0.5, m);
      cbox(cx, cz, w * 0.8, d * 0.8, h * 0.5, h * 0.84, m);
      cbox(cx, cz, w * 0.55, d * 0.55, h * 0.84, h, m);
      W2.roofs.push({ x: cx + w * 0.33, y: h * 0.84, z: cz + d * 0.33, tier: 2 });
    } else {
      cbox(cx, cz, w, d, 0, h, m);
      W2.roofs.push({ x: cx, y: h, z: cz, tier: 1 });
    }
  };
  const shed = (cx, cz, w, d, h, m, alongX, tier) => {
    const t = 1.6, dw = 9, dh = 12, X0 = cx - w / 2, X1 = cx + w / 2, Z0 = cz - d / 2, Z1 = cz + d / 2;
    box(X0, Z0, X1, Z1, h - 1.2, h, m);
    if (alongX) {
      box(X0, Z0, X1, Z0 + t, 0, h - 1.2, m);
      box(X0, Z1 - t, X1, Z1, 0, h - 1.2, m);
      for (const x of [X0, X1 - t]) {
        box(x, Z0 + t, x + t, cz - dw, 0, h - 1.2, m);
        box(x, cz + dw, x + t, Z1 - t, 0, h - 1.2, m);
        box(x, cz - dw, x + t, cz + dw, dh, h - 1.2, m);
      }
    } else {
      box(X0, Z0, X0 + t, Z1, 0, h - 1.2, m);
      box(X1 - t, Z0, X1, Z1, 0, h - 1.2, m);
      for (const z of [Z0, Z1 - t]) {
        box(X0 + t, z, cx - dw, z + t, 0, h - 1.2, m);
        box(cx + dw, z, X1 - t, z + t, 0, h - 1.2, m);
        box(cx - dw, z, cx + dw, z + t, dh, h - 1.2, m);
      }
    }
    const ix = w / 2 - 6, iz = d / 2 - 6;
    for (const [sx, sz] of [[1, 1], [-1, -1], [1, -1]]) {
      const px = cx + sx * ix, pz = cz + sz * iz;
      if (R2.chance(0.7)) prop(R2.chance(0.35) ? 0 : 1, px, pz, R2() * 3, 0);
    }
    loot(cx - ix * 0.8, cz + iz * 0.8, 0, tier);
    W2.nodes.push({ x: cx + ix * 0.5, y: 0, z: cz - iz * 0.5, tier: 1 });
  };
  const parking = (cx, cz) => {
    const w = 66, d = 50, lv = 11, X0 = cx - w / 2, X1 = cx + w / 2, Z0 = cz - d / 2, Z1 = cz + d / 2;
    for (let l = 1; l <= 3; l++) {
      const y = l * lv, side = l % 2 === 1;
      box(X0, Z0 + 14, X1, Z1 - 14, y - 1, y, MAT.concrete);
      box(X0, side ? Z1 - 14 : Z0, X1, side ? Z1 : Z0 + 14, y - 1, y, MAT.concrete);
      box(X0, side ? Z0 : Z1 - 14, X0 + 12, side ? Z0 + 14 : Z1, y - 1, y, MAT.concrete);
      box(X1 - 12, side ? Z0 : Z1 - 14, X1, side ? Z0 + 14 : Z1, y - 1, y, MAT.concrete);
      box(X0 + 12, side ? Z0 + 1 : Z1 - 13, X1 - 12, side ? Z0 + 13 : Z1 - 1, y - lv, y, MAT.deck, side ? 1 : 2);
      loot(X0 + 8, cz, y, 1);
    }
    for (const x of [X0 + 1, cx, X1 - 1]) for (const z of [Z0 + 15.5, Z1 - 15.5]) cbox(x, z, 1.8, 1.8, 0, lv * 3 - 1, MAT.concrete);
    W2.roofs.push({ x: cx, y: lv * 3, z: cz, tier: 2 });
  };
  const containers = (cx, cz, nx, nz) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (R2.chance(0.25)) continue;
      const x = cx + (i - (nx - 1) / 2) * 17, z = cz + (j - (nz - 1) / 2) * 11, n = R2.int(1, 3);
      for (let k = 0; k < n; k++) cbox(x, z, 13, 3.6, k * 3.8, k * 3.8 + 3.8, MAT.container);
      if (n === 1 && R2.chance(0.3)) loot(x, z, 3.8, 1);
    }
  };
  let parks = 0;
  for (let bz = 0; bz < 9; bz++) for (let bx = 0; bx < 9; bx++) {
    const t = MAP[bz][bx], cx = roadLine(bx) + 55, cz = roadLine(bz) + 55;
    if (t === "D") {
      if (bx === 4 && bz === 4) {
        curved("twist", cx, cz, 62, 196, MAT.glass);
      } else if (R2.chance(0.42)) {
        const v = R2(), h = R2.range(95, 165), w = R2.range(48, 62);
        if (v < 0.24) curved("round", cx, cz, w, h, MAT.glass);
        else if (v < 0.42) curved("oct", cx, cz, w, h, MAT.office);
        else if (v < 0.62) curved("blade", cx, cz, w, h, MAT.glass);
        else if (v < 0.82) gate(cx, cz, 66, 34, h * 0.8, MAT.glass);
        else tower(cx, cz, w, w, h, MAT.office);
      } else for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (R2.chance(0.12)) {
          prop(1, cx + i * 20, cz + j * 20);
          continue;
        }
        const w = R2.range(24, 32), h = R2.range(38, 120);
        if (R2.chance(0.28)) curved(R2.pick(["round", "oct"]), cx + i * 20, cz + j * 20, w, h, R2.pick([MAT.glass, MAT.office]));
        else tower(cx + i * 20, cz + j * 20, w, R2.range(24, 32), h, R2.pick([MAT.glass, MAT.office, MAT.glass]));
      }
    } else if (t === "C") {
      if (parks < 3 && R2.chance(0.28)) {
        parks++;
        parking(cx, cz);
      } else for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const h = R2.range(14, 46);
        if (R2.chance(0.16)) shed(cx + i * 20, cz + j * 20, 34, 34, 16, MAT.office, R2.chance(0.5), 1);
        else tower(cx + i * 20, cz + j * 20, R2.range(24, 34), R2.range(24, 34), h, R2.pick([MAT.office, MAT.plaster, MAT.glass]));
      }
      prop(5, cx + 41, cz + R2.range(-20, 20), Math.PI / 2);
    } else if (t === "R") {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        if (R2.chance(0.22)) {
          for (let k = 0; k < 3; k++) prop(8, cx + i * 26 + R2.range(-8, 8), cz + j * 26 + R2.range(-8, 8), R2() * 6);
          continue;
        }
        const h = R2.chance(0.25) ? R2.range(20, 34) : R2.range(8, 14), w = R2.range(14, 20), d = R2.range(14, 20);
        cbox(cx + i * 26, cz + j * 26, w, d, 0, h, MAT.plaster);
        if (R2.chance(0.4)) cbox(cx + i * 26 + 3, cz + j * 26, w * 0.45, d * 0.5, h, h + 4, MAT.plaster);
        if (R2.chance(0.4)) W2.roofs.push({ x: cx + i * 26 - 3, y: h, z: cz + j * 26, tier: 0 });
      }
      loot(cx + 13, cz + 13, 0, 0);
    } else if (t === "I") {
      const v = R2();
      if (v < 0.45) {
        shed(cx - 18, cz, 40, 70, 18, MAT.metal, false, 1);
        for (let k = 0; k < 3; k++) {
          const z = cz - 24 + k * 24;
          cyl(cx + 24, z, 8.5, 0, 15, MAT.steel);
          W2.solids.push({ x0: cx + 24 - 7.6, x1: cx + 24 + 7.6, z0: z - 7.6, z1: z + 7.6, y0: 0, y1: 15, m: -1, s: 0 });
        }
      } else if (v < 0.75) {
        shed(cx, cz - 18, 72, 34, 20, MAT.metal, true, 2);
        for (let k = 0; k < 2; k++) {
          const x = cx - 16 + k * 32;
          cyl(x, cz + 22, 4.5, 0, 46, MAT.concrete, 0.7);
          W2.solids.push({ x0: x - 4, x1: x + 4, z0: cz + 18, z1: cz + 26, y0: 0, y1: 46, m: -1, s: 0 });
        }
        prop(6, cx, cz + 22);
      } else {
        containers(cx, cz, 4, 5);
      }
      prop(2, cx + 34, cz + 34);
      for (let k = 0; k < 4; k++) prop(0, cx + R2.range(-36, 36), cz + 36.5, 0);
      W2.nodes.push({ x: cx - 36, y: 0, z: cz + 36, tier: 1 });
    } else if (t === "P") {
      if (R2.chance(0.35)) shed(cx, cz, 70, 46, 18, MAT.metal, true, 1);
      else containers(cx, cz, 4, 6);
      W2.nodes.push({ x: cx + 38, y: 0, z: cz, tier: 1 });
      prop(1, cx + 39, cz + 20);
      prop(1, cx + 39, cz + 23.5);
    } else if (t === "H") {
      cyl(cx, cz, 9, 0, 1.2, MAT.hub);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4, x = cx + Math.cos(a) * 34, z = cz + Math.sin(a) * 34;
        cbox(x, z, 5, 5, 0, 22, MAT.hub);
      }
    } else if (t === "G") {
      shape("lake", cx - 6, cz + 4, 44, 34, 0, 0);
      shape("gazebo", cx + 28, cz - 26, 9, 9, 8, 0);
      for (let k = 0; k < 34; k++) {
        const a = R2() * 6.283, r = R2.range(26, 40), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (Math.hypot(x - cx - 28, z - cz + 26) < 8) continue;
        prop(R2.chance(0.72) ? 10 : 8, x, z, R2() * 6);
      }
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * 6.283;
        prop(11, cx - 6 + Math.cos(a) * 25, cz + 4 + Math.sin(a) * 21, -a + Math.PI / 2);
        prop(14, cx - 6 + Math.cos(a + 0.4) * 25, cz + 4 + Math.sin(a + 0.4) * 21);
      }
      loot(cx + 28, cz - 26, 0, 1);
      W2.nodes.push({ x: cx - 36, y: 0, z: cz - 34, tier: 2 });
      prop(18, cx + 38, cz + 10);
      prop(18, cx - 38, cz + 24);
    } else if (t === "W") {
      shape("wheel", cx, cz + 8, 52, 6, 56, 0);
      for (const s of [-1, 1]) {
        hid(cx + s * 13, cz + 8, 3, 8, 0, 24);
      }
      shape("carousel", cx - 26, cz - 24, 18, 18, 9, 0);
      hid(cx - 26, cz - 24, 13, 13, 0, 1.4);
      for (let k = 0; k < 7; k++) prop(12, cx - 30 + k * 10, cz - 39, 0);
      for (let k = 0; k < 6; k++) prop(19, cx + 14 + k % 3 * 8, cz - 28 + Math.floor(k / 3) * 9, Math.PI);
      for (let k = 0; k < 5; k++) prop(18, cx - 34 + k * 17, cz + 36, 0);
      for (let k = 0; k < 6; k++) prop(16, cx - 38 + k * 15, cz - 41, 0);
      loot(cx + 30, cz - 30, 0, 2);
      W2.nodes.push({ x: cx + 36, y: 0, z: cz + 30, tier: 2 });
    } else if (t === "S") {
      for (let k = 0; k < 3; k++) {
        const o = 27 + k * 4.6, y = 3.6 * (k + 1);
        for (const s of [-1, 1]) for (const q of [-1, 1]) {
          cbox(cx + q * 18.5, cz + s * (o + 2.3), 25, 4.6, 0, y, MAT.concrete);
          cbox(cx + s * (o + 2.3), cz + q * 17, 4.6, 20, 0, y, MAT.concrete);
        }
      }
      for (const i of [-1, 1]) for (const j of [-1, 1]) {
        shape("mast", cx + i * 38.5, cz + j * 38.5, 2, 2, 40, 0);
        hid(cx + i * 38.5, cz + j * 38.5, 2, 2, 0, 38);
        prop(16, cx + i * 7, cz + j * 41.5);
      }
      loot(cx, cz, 0, 3);
      loot(cx + 18, cz + 33, 7.2, 2);
      loot(cx - 18, cz - 33, 7.2, 2);
    }
    if (!"HGWS".includes(t)) {
      loot(cx + 41.5, cz + 30, 0, t === "D" ? 1 : 0);
      if (R2.chance(0.5)) loot(cx - 30, cz - 41.5, 0, 0);
    }
    if (t !== "H") for (const [sx, sz] of [[-1, -0.5], [1, 0.5], [-0.5, 1], [0.5, -1]]) prop(3, cx + sx * 41, cz + sz * 41, Math.atan2(sx, sz));
    if ("DCRHGWS".includes(t)) for (let k = 0; k < 6; k++) {
      const e = -30 + k * 12 + R2.range(-2, 2);
      if (R2.chance(t === "D" ? 0.55 : 0.4)) prop(R2.chance(0.6) ? 10 : 8, cx + e, cz + (k % 2 ? 40 : -40), R2() * 6);
      if (R2.chance(0.3)) prop(10, cx + (k % 2 ? 40 : -40), cz + e, R2() * 6);
    }
    if ("DC".includes(t)) {
      prop(13, cx - 41.5, cz - 41.5, 0);
      prop(13, cx + 41.5, cz + 41.5, Math.PI);
      if (R2.chance(0.6)) prop(11, cx + R2.range(-20, 20), cz + 39, 0);
      if (R2.chance(0.5)) prop(14, cx - 39, cz + R2.range(-20, 20));
      if (R2.chance(0.35)) prop(12, cx + 39, cz + R2.range(-24, 24), -Math.PI / 2);
      if (R2.chance(0.6)) prop(17, cx + 42, cz - 20);
    }
    if (t === "R" && R2.chance(0.5)) prop(17, cx - 42, cz + 14);
    if ("DCR".includes(t)) {
      if (R2.chance(0.6)) prop(7, cx + R2.range(-34, 34), cz + 42.3 * (R2.chance(0.5) ? 1 : -1), Math.PI / 2);
      if (R2.chance(0.5)) prop(8, cx + 40, cz + R2.range(-10, 10));
      if (R2.chance(0.4)) prop(4, cx + R2.range(-20, 20), cz - 40, 0);
    }
  }
  const hz = -165, hy = 14;
  box(-640, hz - 10, 400, hz + 10, hy - 1.6, hy, MAT.deck);
  box(-745, hz - 10, -640, hz + 10, terrainY(-745, hz), hy, MAT.deck, 1);
  box(400, hz - 10, 505, hz + 10, 0, hy, MAT.deck, 2);
  box(-640, hz - 10.6, 400, hz - 10, hy, hy + 1.2, MAT.concrete);
  box(-640, hz + 10, 400, hz + 10.6, hy, hy + 1.2, MAT.concrete);
  for (let x = -605; x < 400; x += 55) {
    if (Math.abs((x + CITY + 5500) % SPACING - 0) < 14 || SPACING - (x + CITY + 5500) % SPACING < 14) continue;
    cbox(x, hz, 3, 7, 0, hy - 1.6, MAT.concrete);
  }
  const ry = 24;
  for (const z of [-275, 275]) box(-276.2, z - 1.2, 276.2, z + 1.2, ry, ry + 1.4, MAT.concrete);
  for (const x of [-275, 275]) box(x - 1.2, -273.8, x + 1.2, 273.8, ry, ry + 1.4, MAT.concrete);
  for (let v = -247.5; v <= 247.5; v += 55) for (const s of [-275, 275]) {
    cbox(v, s, 1.5, 1.5, 0, ry, MAT.concrete);
    if (Math.abs(v - 165) > 20 && Math.abs(v + 165) > 16) cbox(s, v, 1.5, 1.5, 0, ry, MAT.concrete);
  }
  for (const [x, z, ax] of [[0, 275, 0], [0, -275, 0], [275, 55, 1], [-275, -55, 1]]) {
    for (const s of [-1, 1]) {
      const px = ax ? x + s * 4.2 : x, pz = ax ? z : z + s * 4.2;
      cbox(px, pz, ax ? 5 : 34, ax ? 34 : 5, ry - 0.6, ry + 0.4, MAT.deck);
    }
    shape("station", x, z, ax ? 14 : 34, ax ? 34 : 14, 7, ax, ry + 0.4);
    loot(ax ? x + 4.2 : x, ax ? z : z + 4.2, ry + 0.4, 2);
  }
  shape("refinery", -440, -470, 30, 12, 34, 0);
  hid(-440, -470, 30, 6, 0, 12);
  shape("light", 905, 240, 9, 9, 34, 0, terrainY(905, 240));
  hid(905, 240, 7, 7, terrainY(905, 240) - 3, terrainY(905, 240) + 32);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) prop(15, -280 + i * 11, 600 + 100 + j * 12, 0);
  box(-182, 157, 182, 173, -1, 0, MAT.deck);
  box(560, 265, 800, 285, -1, 0.35, MAT.deck);
  box(800, 265, 822, 285, -0.5, 2.6, MAT.deck, 1);
  for (const x of [600, 760]) for (const z of [263, 287]) {
    cbox(x, z, 3, 3, -20, 40, MAT.steel);
  }
  for (const x of [600, 760]) box(x - 1.5, 264, x + 1.5, 286, 34, 37, MAT.steel);
  for (let i = 0; i < 3; i++) shed(-190 + i * 80, 745, 62, 52, 24, MAT.hangar, false, 2);
  tower(130, 745, 14, 14, 42, MAT.office);
  cbox(130, 745, 20, 20, 42, 47, MAT.glass);
  W2.roofs.push({ x: 130, y: 47, z: 745, tier: 3 });
  for (let i = 0; i < 6; i++) prop(R2.pick([0, 2, 6, 1]), 180 + i * 12, 760, 0);
  for (const s of [-1, 1]) {
    box(-850, s * 118 - 1, -742, s * 118 + 1, 0, 9, MAT.military);
    box(-718, s * 118 - 1, -610, s * 118 + 1, 0, 9, MAT.military);
    box(-731 + s * 119 - 1, -118, -731 + s * 119 + 1, -14, 0, 9, MAT.military);
    box(-731 + s * 119 - 1, 14, -731 + s * 119 + 1, 118, 0, 9, MAT.military);
    for (const q of [-1, 1]) {
      cbox(-731 + s * 112, q * 111, 9, 9, 0, 19, MAT.military);
      W2.roofs.push({ x: -731 + s * 112, y: 19, z: q * 111, tier: 1 });
    }
  }
  shed(-770, -60, 60, 50, 20, MAT.military, true, 3);
  shed(-690, 60, 60, 50, 20, MAT.military, true, 2);
  cbox(-770, 62, 34, 26, 0, 14, MAT.military);
  W2.roofs.push({ x: -770, y: 14, z: 62, tier: 3 });
  for (let i = 0; i < 9; i++) prop(R2.pick([4, 4, 9, 0, 6]), -790 + R2.range(0, 130), R2.range(-100, 100), R2.chance(0.5) ? Math.PI / 2 : 0);
  box(-830, 575, -750, 625, -1.2, 0, MAT.sand);
  for (const x of [-810, -780]) for (const z of [588, 612]) cbox(x, z, 3, 3, -14, -1.2, MAT.steel);
  cbox(-790, 600, 7, 7, -14, -8, MAT.hub);
  loot(-822, 582, -14, 3);
  loot(-822, 618, -14, 3);
  loot(-775, 618, -14, 3);
  W2.nodes.push({ x: -800, y: -14, z: 582, tier: 3 }, { x: -770, y: -14, z: 582, tier: 3 });
  cbox(-790, 560, 24, 14, 0, 10, MAT.sand);
  {
    const y = terrainY(860, 275);
    cbox(880, 285, 16, 16, y - 4, y + 34, MAT.steel);
    cbox(880, 285, 26, 26, y + 34, y + 37, MAT.steel);
    cbox(845, 255, 26, 18, y - 4, y + 9, MAT.concrete);
    loot(860, 296, y, 3);
    loot(880, 285, y + 37, 3);
    W2.nodes.push({ x: 835, y, z: 290, tier: 3 });
  }
  shed(130, -745, 56, 46, 17, MAT.sand, true, 3);
  for (let i = 0; i < 7; i++) {
    const x = 70 + R2.range(0, 120), z = -700 + R2.range(-6, 16);
    prop(9, x, z, R2.chance(0.5) ? Math.PI / 2 : 0);
  }
  cbox(80, -770, 16, 16, 0, 12, MAT.sand);
  cbox(185, -775, 10, 24, 0, 7, MAT.sand);
  {
    const y = terrainY(-640, -690);
    cyl(-640, -690, 13, y - 3, y + 9, MAT.concrete);
    W2.solids.push({ x0: -651, x1: -629, z0: -701, z1: -679, y0: y - 3, y1: y + 9, m: -1, s: 0 });
    loot(-640, -690, y + 9, 3);
  }
  box(655, -200, 725, -182, terrainY(690, -190) - 2, terrainY(690, -190) + 11, MAT.steel);
  cbox(712, -191, 14, 14, terrainY(690, -190) + 11, terrainY(690, -190) + 23, MAT.steel);
  for (const z of [-330, -110, 60, 385]) {
    for (const x of [545, 565]) for (const dz of [-8, 8]) cbox(x, z + dz, 2.2, 2.2, -10, 36, MAT.steel);
    box(520, z - 5, 610, z + 5, 36, 39, MAT.steel);
    W2.roofs.push({ x: 540, y: 39, z, tier: 2 });
  }
  for (let i = 0; i < 170; i++) {
    const a = R2() * 6.283, d = R2.range(600, 940), x = clamp(Math.cos(a) * d * 1.2, -950, 950), z = clamp(Math.sin(a) * d * 1.2, -950, 950);
    if (x > 540 && Math.abs(z) < 780 || Math.max(Math.abs(x), Math.abs(z)) < 575 || PADS.some((p) => x > p[0] - 12 && x < p[2] + 12 && z > p[1] - 12 && z < p[3] + 12)) continue;
    const y = terrainY(x, z);
    if (R2.chance(0.45)) {
      const s = R2.range(3, 11);
      cbox(x, z, s * 1.5, s * 1.2, y - 4, y + s, MAT.sand);
    } else if (R2.chance(0.4)) prop(8, x, z, R2() * 6);
    else W2.nodes.push({ x, y, z, tier: R2.chance(0.2) ? 2 : 0 });
  }
  for (const r of W2.roofs) if (hash2(r.x | 0, r.z | 0, 3) < 0.6) loot(r.x, r.z, r.y, r.tier);
  for (let i = 0; i < 26; i++) {
    const bx = R2.int(0, 8), bz = R2.int(0, 8);
    if (MAP[bz][bx] === "H") continue;
    W2.nodes.push({ x: roadLine(bx) + 16, y: 0, z: roadLine(bz) + R2.range(20, 90), tier: 0 });
  }
  W2.camps.push({ x: -400, z: -430, tier: 1, n: 3 }, { x: 440, z: 420, tier: 1, n: 3 }, { x: -640, z: 330, tier: 1, n: 3 }, { x: 330, z: -640, tier: 2, n: 4 }, { x: 130, z: -700, tier: 2, n: 4 }, { x: -730, z: 0, tier: 3, n: 5 }, { x: -640, z: 600, tier: 3, n: 4 }, { x: 250, z: 640, tier: 2, n: 4 }, { x: 840, z: 285, tier: 3, n: 3 });
  W2.solids.forEach((b, i) => {
    for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor(b.x1 / CELL); cx++) for (let cz = Math.floor(b.z0 / CELL); cz <= Math.floor(b.z1 / CELL); cz++) {
      const k = cellKey(cx, cz);
      let a = W2.grid.get(k);
      if (!a) W2.grid.set(k, a = []);
      a.push(i);
    }
  });
  W2.props = W2.props.filter((p) => !W2.solids.some((b) => p.x > b.x0 - 0.5 && p.x < b.x1 + 0.5 && p.z > b.z0 - 0.5 && p.z < b.z1 + 0.5 && b.y1 > p.y + 1 && b.y0 < p.y + 2));
  W2.props.forEach((p, i) => {
    const k = cellKey(Math.floor(p.x / CELL), Math.floor(p.z / CELL));
    let a = W2.propGrid.get(k);
    if (!a) W2.propGrid.set(k, a = []);
    a.push(i);
  });
  return W2;
}

// shared/move.ts
var TICK = 1 / 30;
var B = { F: 1, Bk: 2, L: 4, R: 8, jump: 16, sprint: 32, fireR: 64, aim: 128, fireL: 256, fireS: 512, melee: 1024, heavy: 2048, block: 4096, morph: 8192, reload: 16384, ability: 32768, use: 65536, dodge: 131072, down: 262144, repair: 524288, super: 1048576, revive: 65536 };
var newBody = (x = 0, y = 0, z = 0, yaw = 0) => ({ x, y, z, vx: 0, vy: 0, vz: 0, yaw, tf: 0, veh: 0, energy: 100, ground: 1, dodge: 0, dodgeCd: 0, air: 0, slow: 1, jets: 1, root: 0, free: 0, enk: 0, mh: 0 });
var RADIUS = 1.9;
var H_ROBOT = 8.2;
var H_VEH = 3;
var GRAV = 34;
var out = { jet: false, boost: false, land: 0, bump: 0, bumpProp: -1, climb: false };
var flying = (b, s) => b.veh === 1 && b.tf > 0.6 && (s.veh.kind === "jet" || s.veh.kind === "heli") && b.jets > 0;
function stepBody(b, i, s, c, dt = TICK) {
  out.jet = out.boost = out.climb = false;
  out.land = out.bump = 0;
  out.bumpProp = -1;
  const has = (k) => (i.b & k) !== 0;
  b.dodge = Math.max(0, b.dodge - dt);
  b.dodgeCd = Math.max(0, b.dodgeCd - dt);
  b.root = Math.max(0, b.root - dt);
  b.free = Math.max(0, b.free - dt);
  b.enk = Math.max(0, b.enk - dt);
  if (has(B.morph)) {
    if (!b.mh && b.tf === b.veh && b.root <= 0) b.veh = 1 - b.veh;
    b.mh = 1;
  } else b.mh = 0;
  const target = b.veh;
  if (b.tf !== target) b.tf = approach(b.tf, target, dt / Math.max(0.3, s.tf));
  const beast = s.veh.kind === "beast" && b.tf >= 0.5, robot = b.tf < 0.5, wet = b.y < WATER_Y - 2, step = robot || beast ? 1.7 : s.veh.rough ? 1.3 : 0.9, h = robot ? H_ROBOT : beast ? 4.4 : H_VEH;
  let slow = b.slow * (b.tf > 0 && b.tf < 1 ? 0.7 : 1) * (wet && s.veh.kind !== "hover" ? 0.6 : 1);
  const canAct = b.root <= 0, sn = Math.sin(i.yaw), cs = Math.cos(i.yaw);
  let mf = (has(B.F) ? 1 : 0) - (has(B.Bk) ? 1 : 0), mr = (has(B.R) ? 1 : 0) - (has(B.L) ? 1 : 0);
  if (!canAct) mf = mr = 0;
  const spend = (v) => {
    if (b.free > 0) return true;
    if (b.energy < v) return false;
    b.energy -= v;
    b.enk = 0.6;
    return true;
  };
  let g = GRAV;
  if (robot) {
    const l = Math.hypot(mf, mr) || 1;
    let wx = (sn * mf - cs * mr) / l, wz = (cs * mf + sn * mr) / l, moving = mf || mr;
    let sp = s.spd * slow * (mf < 0 ? 0.8 : 1) * (has(B.aim) ? 0.62 : 1) * (has(B.block) ? 0.5 : 1);
    if (has(B.sprint) && moving && mf >= 0 && !has(B.aim) && spend(7 * dt)) {
      sp *= 1.45;
      out.boost = true;
    }
    if (has(B.dodge) && canAct && b.dodgeCd <= 0 && b.energy > 16) {
      b.energy -= 16;
      b.enk = 0.6;
      b.dodge = 0.26;
      b.dodgeCd = 0.85;
      if (!moving) {
        wx = -sn;
        wz = -cs;
      }
      b.vx = wx * 40 * slow;
      b.vz = wz * 40 * slow;
      if (b.ground) b.vy = 3;
    }
    if (b.dodge <= 0) {
      const a = (b.ground ? s.acc * 2.4 : s.acc * 0.9) * dt;
      if (!moving) {
        wx = wz = 0;
      }
      b.vx = approach(b.vx, wx * sp, a * Math.max(0.35, Math.abs(wx * sp - b.vx) / 12));
      b.vz = approach(b.vz, wz * sp, a * Math.max(0.35, Math.abs(wz * sp - b.vz) / 12));
    }
    if (has(B.jump) && canAct) {
      if (b.ground) {
        b.vy = s.jump * (slow < 0.6 ? 0.6 : 1);
        b.ground = 0;
        b.air = 1e-3;
      } else if (b.air > 0.22 && s.jet > 0 && b.jets > 0 && spend((s.fly ? 13 : 24) * dt)) {
        b.vy = Math.min(b.vy + (s.jet + GRAV * 0.55) * dt, s.fly ? 17 : 13);
        out.jet = true;
      }
    } else if (s.fly && !b.ground && b.jets > 0 && has(B.sprint) && spend(9 * dt)) {
      b.vy = approach(b.vy, -1, 60 * dt);
      out.jet = true;
      g = 0;
    }
    b.yaw = i.yaw;
  } else if (beast) {
    const l = Math.hypot(mf, mr) || 1, moving = !!(mf || mr), wx = (sn * mf - cs * mr) / l, wz = (cs * mf + sn * mr) / l, boost = has(B.sprint) && moving && spend(8 * dt);
    out.boost = boost;
    const sp = s.veh.top * slow * (boost ? 1.32 : 1);
    if (moving) {
      const d = wrap(Math.atan2(wx, wz) - b.yaw);
      b.yaw = wrap(b.yaw + clamp(d, -s.veh.turn * dt, s.veh.turn * dt));
    }
    if (has(B.dodge) && canAct && b.dodgeCd <= 0 && b.energy > 14) {
      b.energy -= 14;
      b.enk = 0.6;
      b.dodge = 0.3;
      b.dodgeCd = 0.9;
      b.vx = Math.sin(b.yaw) * 52 * slow;
      b.vz = Math.cos(b.yaw) * 52 * slow;
      if (b.ground) {
        b.vy = 9;
        b.ground = 0;
      }
    }
    if (b.dodge <= 0) {
      const a = s.veh.acc * (b.ground ? 1 : 0.35) * dt;
      b.vx = approach(b.vx, moving ? wx * sp : 0, a * Math.max(0.4, Math.abs((moving ? wx * sp : 0) - b.vx) / 14));
      b.vz = approach(b.vz, moving ? wz * sp : 0, a * Math.max(0.4, Math.abs((moving ? wz * sp : 0) - b.vz) / 14));
    }
    if (has(B.jump) && canAct && b.ground) {
      b.vy = 21;
      b.ground = 0;
      b.air = 1e-3;
    }
  } else {
    const v = s.veh, fly = flying(b, s), boost = has(B.sprint) && mf > 0 && spend(13 * dt);
    out.boost = boost;
    if (fly) {
      const p = clamp(i.pitch, -1.1, 1.1), top = v.top * slow * (boost ? 1.35 : 1);
      g = 0;
      const dy = wrap(i.yaw - b.yaw);
      b.yaw = wrap(b.yaw + clamp(dy, -v.turn * dt, v.turn * dt));
      const fs2 = Math.sin(b.yaw), fc = Math.cos(b.yaw);
      let tx, ty, tz;
      if (v.kind === "jet") {
        const t = mf > 0 ? top : mf < 0 ? top * 0.12 : top * 0.5;
        tx = fs2 * Math.cos(p) * t - fc * mr * top * 0.18;
        tz = fc * Math.cos(p) * t + fs2 * mr * top * 0.18;
        ty = Math.sin(p) * t;
      } else {
        tx = (fs2 * mf - fc * mr) * top;
        tz = (fc * mf + fs2 * mr) * top;
        ty = mf > 0 ? Math.sin(p) * top * 0.7 : 0;
      }
      if (has(B.jump)) ty += 20;
      if (has(B.down)) ty -= 20;
      if (!spend((v.kind === "jet" ? 3.4 : 2.6) * dt)) ty = -14;
      if (b.y > 240) ty = Math.min(ty, 0);
      const a = v.acc * dt;
      b.vx = approach(b.vx, tx, a * 1.4);
      b.vz = approach(b.vz, tz, a * 1.4);
      b.vy = approach(b.vy, ty, a * 1.8);
      out.jet = true;
    } else {
      const fs2 = Math.sin(b.yaw), fc = Math.cos(b.yaw);
      let f = b.vx * fs2 + b.vz * fc, l = b.vx * -fc + b.vz * fs2;
      const air = v.kind === "jet" || v.kind === "heli" ? 0.45 : 1, top = v.top * air * slow * (boost ? 1.3 : 1), drift = has(B.jump);
      if (b.ground || v.kind === "hover") {
        if (mf > 0) f = approach(f, top, (f < 0 ? v.acc * 2.5 : v.acc * (1.15 - 0.75 * clamp(f / top, 0, 1)) * (boost ? 1.8 : 1)) * dt);
        else if (mf < 0) f = approach(f, -top * 0.35, (f > 0 ? v.acc * 2.6 : v.acc) * dt);
        else f = approach(f, 0, v.acc * 0.35 * dt);
        if (f > top) f = approach(f, top, v.acc * 0.8 * dt);
        l *= Math.exp(-(drift ? v.grip * 0.18 : v.grip) * dt);
        const st2 = v.turn * clamp(Math.abs(f) / 9, 0, 1) * (1 - 0.55 * clamp(Math.abs(f) / 80, 0, 1)) * (drift ? 1.5 : 1) * Math.sign(f || 1);
        b.yaw = wrap(b.yaw - mr * st2 * dt);
      }
      const ns = Math.sin(b.yaw), nc = Math.cos(b.yaw);
      const k = b.ground ? clamp(v.grip * dt * 0.9 * (drift ? 0.25 : 1), 0, 1) : 0;
      const ox = fs2 * f - fc * l, oz = fc * f + fs2 * l;
      const nx = ns * f - nc * l, nz = nc * f + ns * l;
      b.vx = ox + (nx - ox) * k;
      b.vz = oz + (nz - oz) * k;
      if (v.kind === "hover" && b.y < WATER_Y + 1.5) {
        b.vy = approach(b.vy, (WATER_Y + 1.4 - b.y) * 5, 90 * dt);
        g = 0;
      }
    }
  }
  if (wet) g *= 0.45;
  b.vy = Math.max(b.vy - g * dt, -70);
  if (c.blocked(b.x, b.z, b.y, RADIUS, h, step)) {
    const q = c.free(b.x, b.z, b.y, RADIUS, h, step);
    if (q) {
      const dx = q[0] - b.x, dz = q[1] - b.z, l = Math.hypot(dx, dz), k = l < 0.3 ? 1 : Math.min(1, 18 * dt / l);
      b.x += dx * k;
      b.z += dz * k;
    } else {
      b.y = Math.max(b.y, c.floor(b.x, b.z, 400, 0));
      b.vy = 0;
    }
  }
  const dist = Math.hypot(b.vx, b.vz) * dt, n = Math.max(1, Math.ceil(dist / 1.1));
  const px = b.x, pz = b.z;
  for (let k = 0; k < n; k++) {
    const nx = b.x + b.vx * dt / n, nz = b.z + b.vz * dt / n;
    let q = c.blocked(nx, b.z, b.y, RADIUS, h, step);
    if (!q) b.x = nx;
    else {
      out.bump = Math.max(out.bump, Math.abs(b.vx));
      if (q > 1) out.bumpProp = q - 2;
      b.vx = robot || beast ? 0 : b.vx * -0.12;
    }
    q = c.blocked(b.x, nz, b.y, RADIUS, h, step);
    if (!q) b.z = nz;
    else {
      out.bump = Math.max(out.bump, Math.abs(b.vz));
      if (q > 1) out.bumpProp = q - 2;
      b.vz = robot || beast ? 0 : b.vz * -0.12;
    }
    if (b.ground && b.vy <= 0) {
      const f = c.floor(b.x, b.z, b.y, step);
      if (b.y - f < 1.4) b.y = Math.max(f, b.y - 1.4);
      else if (f > b.y) b.y = f;
    }
  }
  if (robot && s.climb && out.bump > 0 && has(B.jump) && has(B.F) && canAct && spend(9 * dt)) {
    b.vy = Math.max(b.vy, 10.5);
    out.climb = true;
  }
  let ny = b.y + b.vy * dt;
  if (b.vy > 0) {
    const ce = c.ceiling(b.x, b.z, b.y + 1);
    if (ny + h > ce) {
      ny = Math.max(b.y, ce - h);
      b.vy = 0;
    }
  }
  const fl = c.floor(b.x, b.z, b.y, step);
  if (ny <= fl && b.vy <= 0.01) {
    if (!b.ground) out.land = -b.vy;
    ny = fl;
    b.vy = 0;
    b.ground = 1;
    b.air = 0;
  } else if (b.ground && b.vy <= 0 && ny - fl < 1.2 && !flying(b, s)) {
    ny = fl;
    b.vy = 0;
  } else {
    b.ground = 0;
    b.air += dt;
  }
  b.y = ny;
  void px;
  void pz;
  const regen = b.enk > 0 ? 0.25 : 1;
  b.energy = clamp(b.energy + s.reg * regen * dt, 0, s.en);
  return out;
}

// shared/protocol.ts
var PROTO = 2;
var SNAP_EVERY = 2;
var FL = { ground: 1, jet: 2, boost: 4, block: 8, cloak: 16, dead: 32, down: 64, aim: 128, stag: 256, reveal: 512, climb: 1024, buff: 2048, safe: 4096, repair: 8192, wet: 16384, invuln: 32768, burn: 65536, chill: 131072, shock: 262144, dome: 524288, off: 1048576 };
var BK = ["x", "y", "z", "vx", "vy", "vz", "yaw", "tf", "veh", "energy", "ground", "dodge", "dodgeCd", "air", "slow", "jets", "root", "free", "enk", "mh"];
var u16a = (a) => Math.round((a % TAU + TAU) % TAU / TAU * 65535) & 65535;
var u8 = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
var i16 = (v) => Math.max(-32767, Math.min(32767, Math.round(v)));
var EB = 28;
function encodeSnap(t, self, ents) {
  const buf = new ArrayBuffer(10 + (self ? 4 + BK.length * 4 + 4 * 4 + 4 : 0) + 1 + ents.length * EB), d = new DataView(buf);
  let o = 0;
  d.setUint8(o, 1);
  o++;
  d.setFloat64(o, t);
  o += 8;
  d.setUint8(o, self ? 1 : 0);
  o++;
  if (self) {
    d.setUint32(o, self.ack);
    o += 4;
    for (const k of BK) {
      d.setFloat32(o, self.body[k]);
      o += 4;
    }
    for (let i = 0; i < 4; i++) {
      const w = self.w[i];
      d.setUint16(o, w.ammo);
      d.setUint8(o + 2, u8(w.heat));
      d.setUint8(o + 3, u8(w.rel));
      o += 4;
    }
    d.setUint8(o, u8(self.cd));
    d.setUint8(o + 1, u8(self.act));
    d.setUint8(o + 2, u8(self.stag));
    d.setUint8(o + 3, Math.floor(Math.min(1, self.sup) * 255));
    o += 4;
  }
  d.setUint8(o, ents.length);
  o++;
  for (const e of ents) {
    d.setUint16(o, e.id);
    d.setInt16(o + 2, i16(e.x * 32));
    d.setInt16(o + 4, i16(e.y * 64));
    d.setInt16(o + 6, i16(e.z * 32));
    d.setUint16(o + 8, u16a(e.yaw));
    d.setUint16(o + 10, u16a(e.aim));
    d.setInt8(o + 12, Math.round(e.pitch * 80));
    d.setUint8(o + 13, Math.round(e.tf * 127) | (e.veh ? 128 : 0));
    d.setUint32(o + 14, e.fl);
    for (let i = 0; i < 7; i++) d.setUint8(o + 18 + i, e.hp[i] <= 0 ? 0 : Math.max(1, u8(e.hp[i])));
    d.setUint8(o + 25, u8(e.shield));
    d.setUint8(o + 26, e.an);
    d.setUint8(o + 27, u8(e.ap));
    o += EB;
  }
  return buf;
}
function decodeInputs(b) {
  const d = new DataView(b);
  if (b.byteLength < 2 || d.getUint8(0) !== 2) return [];
  const n = Math.min(12, d.getUint8(1));
  if (b.byteLength < 2 + n * 24) return [];
  const r = [];
  let o = 2;
  for (let k = 0; k < n; k++) {
    const i = { seq: d.getUint32(o), b: d.getUint32(o + 4), yaw: d.getFloat32(o + 8), pitch: d.getFloat32(o + 12), rt: d.getFloat64(o + 16) };
    o += 24;
    if (Number.isFinite(i.yaw) && Number.isFinite(i.pitch) && Number.isFinite(i.rt)) {
      i.pitch = Math.max(-1.45, Math.min(1.45, i.pitch));
      i.yaw %= TAU;
      r.push(i);
    }
  }
  return r;
}

// shared/aim.ts
var dirOf = (yaw, pitch) => {
  const c = Math.cos(pitch);
  return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c];
};
function pivot(b, yaw, scale = 1, rig = RIG) {
  const r = (1 - b.tf) * 2.6 * rig.r * scale, h = (rig.y + (4.2 - rig.y) * b.tf) * scale;
  return [b.x - Math.cos(yaw) * r, b.y + h, b.z + Math.sin(yaw) * r];
}
var R = [[-1.75, 5.1, 2.6], [1.75, 5.1, 2.6], [-1.55, 7.5, 0.9], [1.55, 7.5, 0.9]];
var V = [[-1, 2, 3.2], [1, 2, 3.2], [-0.7, 3.1, 0.6], [0.7, 3.1, 0.6]];
function muzzle(b, yaw, mount, scale = 1, rig = RIG) {
  const a = R[mount], v = V[mount], t = b.tf, ax = a[0] * rig.r, ay = a[1] * rig.m, x = (ax + (v[0] - ax) * t) * scale, y = (ay + (v[1] - ay) * t) * scale, z = (a[2] + (v[2] - a[2]) * t) * scale, s = Math.sin(yaw), c = Math.cos(yaw);
  return [b.x + x * c + z * s, b.y + y, b.z - x * s + z * c];
}
var HITBOX = [[0, 0, 7.45, 0.1, 0.75, 0.75, 0.8], [5, 0, 5.8, -1.45, 1.1, 1.2, 0.55], [1, 0, 5.4, 0, 1.4, 1.35, 1], [2, -2.05, 5, 0.4, 0.65, 1.75, 1], [3, 2.05, 5, 0.4, 0.65, 1.75, 1], [4, 0, 2.1, 0, 1.3, 2.15, 1]];
var RIG = { box: HITBOX, r: 1, y: 7.4, m: 1, top: 8.2 };
var rigs = /* @__PURE__ */ new WeakMap();
function factors(z) {
  const [h, w, hd, sh, ar, lg] = z.map((v) => v / 100), W2 = h * w, D2 = h * (1 + (w - 1) * 0.8), arm = h * ar, armW = arm * (1 + (w - 1) * 0.5), legY = h * lg, legW = h * (1 + (w - 1) * 0.6) * (1 + (lg - 1) * 0.3), foot = h * (1 + (w - 1) * 0.5), head = h * hd, back = h * (1 + (w - 1) * 0.5);
  return { h, W: W2, D: D2, sh, arm, armW, legY, legW, foot, head, back, hip: 0.4 * foot + 3.5 * legY + 0.15 * h };
}
function rigOf(z) {
  if (!z) return RIG;
  let q = rigs.get(z);
  if (q) return q;
  const f = factors(z), Y = (y) => f.hip + (y - 4.05) * f.h, top = Y(6.75), hc = Y(6.9) + 0.55 * f.head, ax = 2.05 * f.W * f.sh, lt = f.hip + 0.2 * f.h;
  q = { box: [[0, 0, hc, 0.1, 0.75 * f.head, 0.75 * f.head, 0.8 * f.head], [5, 0, Y(5.8), -1.45 * f.D, 1.1 * f.back, 1.2 * f.back, 0.55 * f.back], [1, 0, Y(5.4), 0, 1.4 * f.W, 1.35 * f.h, f.D], [2, -ax, top - 1.75 * f.arm, 0.4, 0.65 * f.armW, 1.75 * f.arm, f.armW], [3, ax, top - 1.75 * f.arm, 0.4, 0.65 * f.armW, 1.75 * f.arm, f.armW], [4, 0, lt / 2, 0, 1.3 * f.legW, lt / 2 + 0.05, f.legW]], r: Math.min(1.6, Math.max(0.9, (ax + 0.65 * f.armW) / 2.7)), y: Math.max(Y(6.9) + 0.5 * f.head, top + 0.35), m: Y(5.1) / 5.1, top: hc + 0.75 * f.head };
  rigs.set(z, q);
  return q;
}
var VEHBOX = [0, 1.45, 0, 1.75, 1.4, 4.2];
var zoneOut = { z: 1 };
function rayUnit(ox, oy, oz, dx, dy, dz, max, px, py, pz, yaw, tf, scale, pad = 0, rig = RIG) {
  const rx = ox - px, ry = oy - py - 4 * scale, rz = oz - pz, b0 = rx * dx + ry * dy + rz * dz, rad = (rig === RIG ? 6.2 : 8) * scale + pad;
  if (rx * rx + ry * ry + rz * rz - b0 * b0 > rad * rad || b0 > rad) return -1;
  const s = Math.sin(yaw), c = Math.cos(yaw), ax = ox - px, az = oz - pz, k = 1 / scale;
  const lx = (ax * c - az * s) * k, ly = (oy - py) * k, lz = (ax * s + az * c) * k, ex = dx * c - dz * s, ez = dx * s + dz * c;
  let best = -1;
  const slab = (cx, cy, cz, hx, hy, hz) => {
    const p = pad * k;
    hx += p;
    hy += p;
    hz += p;
    let a = -1e9, b = 1e9;
    const f = (o, d, m, h) => {
      if (Math.abs(d) < 1e-8) {
        if (Math.abs(o - m) > h) b = -1e9;
        return;
      }
      const u = (m - h - o) / d, v = (m + h - o) / d;
      a = Math.max(a, Math.min(u, v));
      b = Math.min(b, Math.max(u, v));
    };
    f(lx, ex, cx, hx);
    f(ly, dy, cy, hy);
    f(lz, ez, cz, hz);
    return a <= b && b > 0 ? Math.max(0, a) : -1;
  };
  if (tf > 0.5) {
    const t = slab(VEHBOX[0], VEHBOX[1], VEHBOX[2], VEHBOX[3], VEHBOX[4], VEHBOX[5]);
    if (t >= 0) {
      const hx = lx + ex * t, hy = ly + dy * t, hz = lz + ez * t;
      zoneOut.z = hy > 2.5 ? 5 : hz > 1.6 ? 1 : hz < -1.6 ? 4 : hx < 0 ? 2 : 3;
      best = t;
    }
  } else for (const h of rig.box) {
    const t = slab(h[1], h[2], h[3], h[4], h[5], h[6]);
    if (t >= 0 && (best < 0 || t < best)) {
      best = t;
      zoneOut.z = h[0];
    }
  }
  return best >= 0 && best * scale <= max ? best * scale : -1;
}

// shared/world/collide.ts
var rampY = (b, x, z) => {
  const t = b.ramp === 1 ? (x - b.x0) / (b.x1 - b.x0) : b.ramp === 2 ? (b.x1 - x) / (b.x1 - b.x0) : b.ramp === 3 ? (z - b.z0) / (b.z1 - b.z0) : (b.z1 - z) / (b.z1 - b.z0);
  return b.y0 + (b.y1 - b.y0) * clamp(t, 0, 1);
};
var Collider = class {
  w = getWorld();
  /** 1 = destroyed prop */
  down = new Uint8Array(this.w.props.length);
  seen = new Uint32Array(this.w.solids.length);
  tick = 1;
  solidsNear(x, z, r, f) {
    const t = ++this.tick;
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
      const a = this.w.grid.get(cellKey(cx, cz));
      if (!a) continue;
      for (const i of a) {
        if (this.seen[i] === t) continue;
        this.seen[i] = t;
        f(this.w.solids[i], i);
      }
    }
  }
  propsNear(x, z, r, f) {
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
      const a = this.w.propGrid.get(cellKey(cx, cz));
      if (a) {
        for (const i of a) if (!this.down[i]) {
          const p = this.w.props[i];
          if (Math.abs(p.x - x) < r + 4 && Math.abs(p.z - z) < r + 4) f(i);
        }
      }
    }
  }
  /** Highest walkable surface at or below y+step. */
  floor(x, z, y, step, r = 0.6) {
    const lim = y + step;
    let h = terrainY(x, z);
    this.solidsNear(x, z, r, (b) => {
      if (b.ramp) {
        if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) {
          const q = rampY(b, x, z);
          if (q <= lim && q > h) h = q;
        }
        return;
      }
      if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && b.y1 <= lim && b.y1 > h) h = b.y1;
    });
    return h;
  }
  ceiling(x, z, y) {
    let c = 1e9;
    this.solidsNear(x, z, 1, (b) => {
      if (!b.ramp && x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1 && b.y0 >= y && b.y0 < c) c = b.y0;
    });
    return c;
  }
  /** Is a body of radius r and height h standing at (x,y,z) obstructed? Returns the prop index+2 when a prop blocks. */
  blocked(x, z, y, r, h, step) {
    if (Math.abs(x) > HALF || Math.abs(z) > HALF) return 1;
    if (terrainY(x, z) > y + step + 0.4) return 1;
    let hit = 0;
    const lo = y + step, hi = y + h;
    this.solidsNear(x, z, r, (b) => {
      if (hit) return;
      if (b.ramp) {
        if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) {
          const q = rampY(b, x, z);
          if (q > lo && q - 2 < hi && y > b.y0 - 6) hit = 1;
        }
        return;
      }
      if (b.y1 > lo && b.y0 < hi) {
        const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1);
        if (dx * dx + dz * dz < r * r) hit = 1;
      }
    });
    if (hit) return hit;
    this.propsNear(x, z, r, (i) => {
      if (hit) return;
      const p = this.w.props[i], d = PROP[p.k];
      if (d.r < 0.8) return;
      if (p.y + d.h > lo && p.y < hi && Math.hypot(p.x - x, p.z - z) < r + d.r * 0.8) hit = i + 2;
    });
    return hit;
  }
  /** Nearest place around (x, z) where a body of this size fits, or null. Only asked when somebody is inside something. */
  free(x, z, y, r, h, step) {
    for (let d = 0.25; d < 45; d += d < 4 ? 0.25 : 1) for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, nx = x + Math.sin(a) * d, nz = z + Math.cos(a) * d;
      if (!this.blocked(nx, nz, y, r, h, step)) return [nx, nz];
    }
    return null;
  }
  /** Ray against solids, terrain and props. Direction must be normalised. */
  ray(ox, oy, oz, dx, dy, dz, max, props = true) {
    const H2 = { t: max, kind: 0, id: -1, nx: 0, ny: 1, nz: 0 };
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), tk = ++this.tick;
    let cx = Math.floor(ox / CELL), cz = Math.floor(oz / CELL);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    let tx = Math.abs(dx) < 1e-9 ? 1e18 : ((cx + (dx > 0 ? 1 : 0)) * CELL - ox) * ix, tz = Math.abs(dz) < 1e-9 ? 1e18 : ((cz + (dz > 0 ? 1 : 0)) * CELL - oz) * iz;
    const ddx = Math.abs(CELL * ix), ddz = Math.abs(CELL * iz);
    let tc = 0;
    for (let g = 0; g < 80 && tc <= H2.t; g++) {
      const k = cellKey(cx, cz), a = this.w.grid.get(k);
      if (a) for (const i of a) {
        if (this.seen[i] === tk) continue;
        this.seen[i] = tk;
        const b = this.w.solids[i];
        if (b.ramp) {
          const t0 = Math.max(0, Math.min((b.x0 - ox) * ix, (b.x1 - ox) * ix), Math.min((b.z0 - oz) * iz, (b.z1 - oz) * iz)), t1 = Math.min(H2.t, Math.max((b.x0 - ox) * ix, (b.x1 - ox) * ix), Math.max((b.z0 - oz) * iz, (b.z1 - oz) * iz));
          if (t1 <= t0) continue;
          let pd = 0;
          for (let n2 = 0; n2 <= 24; n2++) {
            const t = t0 + (t1 - t0) * n2 / 24, q = oy + dy * t - rampY(b, ox + dx * t, oz + dz * t);
            if (n2 && pd * q < 0) {
              if (t < H2.t) {
                H2.t = t;
                H2.kind = 1;
                H2.id = i;
                H2.nx = 0;
                H2.ny = 1;
                H2.nz = 0;
              }
              break;
            }
            pd = q;
          }
          continue;
        }
        const ax = (b.x0 - ox) * ix, bx = (b.x1 - ox) * ix, ay = (b.y0 - oy) * iy, by = (b.y1 - oy) * iy, az = (b.z0 - oz) * iz, bz = (b.z1 - oz) * iz;
        const nx = Math.min(ax, bx), ny = Math.min(ay, by), nz = Math.min(az, bz), n = Math.max(nx, ny, nz), f = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz));
        if (n > f || f < 0 || n < 0 || n >= H2.t) continue;
        H2.t = n;
        H2.kind = 1;
        H2.id = i;
        H2.nx = n === nx ? -sx : 0;
        H2.ny = n === ny ? dy > 0 ? -1 : 1 : 0;
        H2.nz = n === nz ? -sz : 0;
      }
      if (props) {
        const q = this.w.propGrid.get(k);
        if (q) for (const i of q) {
          if (this.down[i]) continue;
          const p = this.w.props[i], d = PROP[p.k], qx = ox - p.x, qz = oz - p.z, A2 = dx * dx + dz * dz, B2 = qx * dx + qz * dz, C = qx * qx + qz * qz - d.r * d.r, D2 = B2 * B2 - A2 * C;
          if (D2 < 0 || A2 < 1e-6) continue;
          const t = (-B2 - Math.sqrt(D2)) / A2, y = oy + dy * t;
          if (t > 0 && t < H2.t && y > p.y && y < p.y + d.h) {
            H2.t = t;
            H2.kind = 3;
            H2.id = i;
            const l = 1 / d.r;
            H2.nx = (ox + dx * t - p.x) * l;
            H2.ny = 0;
            H2.nz = (oz + dz * t - p.z) * l;
          }
        }
      }
      if (tx < tz) {
        tc = tx;
        tx += ddx;
        cx += sx;
      } else {
        tc = tz;
        tz += ddz;
        cz += sz;
      }
    }
    let pt = 0;
    for (let t = 3; ; t += 5) {
      const e = Math.min(t, H2.t);
      const x = ox + dx * e, z = oz + dz * e, y = oy + dy * e;
      if (y < terrainY(x, z)) {
        let a = pt, b = e;
        for (let n = 0; n < 7; n++) {
          const m = (a + b) / 2;
          if (oy + dy * m < terrainY(ox + dx * m, oz + dz * m)) b = m;
          else a = m;
        }
        if (b < H2.t - 0.01 || !H2.kind) {
          H2.t = b;
          H2.kind = 2;
          H2.id = -1;
          H2.nx = 0;
          H2.ny = 1;
          H2.nz = 0;
        }
        break;
      }
      pt = e;
      if (e >= H2.t || y > 260 && dy > 0) break;
    }
    return H2;
  }
  los(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1;
    return this.ray(ax, ay, az, dx / d, dy / d, dz / d, d, false).t >= d - 0.8;
  }
};

// shared/world/env.ts
var worldTime = (ms) => ms / 1e3 % 864e3;
var TRAFFIC_V = 11;
var PERIOD = SPACING / TRAFFIC_V;
var SLOTS_PER = 9;
var TRAFFIC = [];
for (let l = 0; l < 10; l++) for (const ax of [0, 1]) for (const dir of [1, -1]) for (let s = 0; s < SLOTS_PER; s++) {
  const h = hash2(l * 40 + s, ax * 2 + (dir > 0 ? 1 : 0), 31);
  if (h > 0.34 || ax === 0 && l === 3) continue;
  TRAFFIC.push({ line: l, ax, dir, slot: s, off: h * 60 % 14 - 7, lane: h * 100 % 1 < 0.5 ? 3.6 : 7 });
}
function trafficPos(i, t, out2) {
  const c = TRAFFIC[i], L2 = SPACING * SLOTS_PER, ph = c.ax ? 0.5 : 0;
  let s = ((c.slot + t / PERIOD + ph) * SPACING + c.off) % L2;
  if (s < 0) s += L2;
  const a = c.dir > 0 ? s - CITY : CITY - s, b = roadLine(c.line);
  if (c.ax === 0) {
    out2.x = a;
    out2.z = b + c.lane * c.dir;
    out2.yaw = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  } else {
    out2.z = a;
    out2.x = b - c.lane * c.dir;
    out2.yaw = c.dir > 0 ? 0 : Math.PI;
  }
  out2.y = terrainY(out2.x, out2.z);
  out2.id = i;
  return out2;
}

// server/unit.ts
var newMS = () => ({ dmg: 0, taken: 0, shots: 0, hits: 0, kills: 0, deaths: 0, parts: 0, time: 0, byW: {}, xp: 0, cr: 0, al: 0, place: 0 });
var HIST = 24;
var Unit = class {
  id;
  kind;
  name;
  look;
  s;
  b = newBody();
  team = 0;
  scale = 1;
  rig = RIG;
  ses = null;
  brain = null;
  def = "";
  owner = 0;
  hp;
  max;
  shield;
  hurtAt = -99;
  dmgMul = 1;
  takeMul = 1;
  w;
  clock = 0;
  aimYaw = 0;
  pitch = 0;
  btn = 0;
  prev = 0;
  queue = [];
  ack = 0;
  budget = 6;
  starve = 0;
  mel = null;
  combo = 0;
  comboT = 0;
  blockT = -9;
  blocking = false;
  stag = 0;
  stagT = 0;
  sup = 0.5;
  supAt = -99;
  stone = 0;
  frz;
  emoT = 0;
  cd = 0;
  act = 0;
  morphCd = 0;
  dead = false;
  downed = false;
  bleed = 0;
  revive = 0;
  respawn = 0;
  invuln = 0;
  safe = false;
  reveal = 0;
  cloak = false;
  repairing = false;
  jet = false;
  climb = false;
  hist = new Float64Array(HIST * 6);
  hi = 0;
  st = newMS();
  lastBy = /* @__PURE__ */ new Map();
  spec = 0;
  burn = 0;
  burnBy = 0;
  chill = 0;
  shock = 0;
  off = 0;
  dome = 0;
  slot = 0;
  km = 0;
  peace = false;
  swapT = 0;
  quiet = 0;
  gone = 0;
  constructor(id, kind, name, look, hpMul = 1) {
    this.id = id;
    this.kind = kind;
    this.name = name;
    this.look = look;
    this.rig = rigOf(look.size);
    this.s = computeStats(look);
    this.max = this.s.hp.map((h) => Math.max(1, h * hpMul));
    this.hp = [...this.max];
    this.shield = this.s.shield;
    this.b.energy = this.s.en;
    this.w = this.s.weapons.map((w) => ({ ammo: w?.mag ?? 0, heat: 0, hot: false, rel: 0, next: 0 }));
  }
  setLook(look) {
    const f = this.hp.map((h, i) => h / this.max[i]);
    this.look = look;
    this.rig = rigOf(look.size);
    this.s = computeStats(look);
    this.max = this.s.hp.map((h) => Math.max(1, h));
    this.hp = this.max.map((m, i) => m * f[i]);
    this.shield = Math.min(this.shield, this.s.shield);
    this.w = this.s.weapons.map((w) => ({ ammo: w?.mag ?? 0, heat: 0, hot: false, rel: 0, next: 0 }));
  }
  heal() {
    this.hp = [...this.max];
    this.shield = this.s.shield;
    this.b.energy = this.s.en;
    this.w.forEach((w, i) => {
      w.ammo = this.s.weapons[i]?.mag ?? 0;
      w.heat = 0;
      w.hot = false;
      w.rel = 0;
    });
    this.b.slow = 1;
    this.b.jets = 1;
    this.stag = 0;
    this.burn = this.chill = this.shock = this.off = 0;
  }
  record(t) {
    const o = this.hi * 6, h = this.hist;
    h[o] = t;
    h[o + 1] = this.b.x;
    h[o + 2] = this.b.y;
    h[o + 3] = this.b.z;
    h[o + 4] = this.b.yaw;
    h[o + 5] = this.b.tf;
    this.hi = (this.hi + 1) % HIST;
  }
  /** Pose at a past time, for lag compensation. */
  at(t, out2) {
    const h = this.hist;
    let a = -1, b = -1;
    for (let k = 1; k <= HIST; k++) {
      const o = (this.hi - k + HIST) % HIST * 6;
      if (!h[o]) break;
      if (h[o] <= t) {
        a = o;
        break;
      }
      b = o;
    }
    if (a < 0 || b < 0) {
      const o = b >= 0 ? b : a;
      if (o < 0 || a >= 0) {
        out2[0] = this.b.x;
        out2[1] = this.b.y;
        out2[2] = this.b.z;
        out2[3] = this.b.yaw;
        out2[4] = this.b.tf;
      } else {
        out2[0] = h[o + 1];
        out2[1] = h[o + 2];
        out2[2] = h[o + 3];
        out2[3] = h[o + 4];
        out2[4] = h[o + 5];
      }
      return;
    }
    const f = (t - h[a]) / (h[b] - h[a] || 1);
    out2[0] = h[a + 1] + (h[b + 1] - h[a + 1]) * f;
    out2[1] = h[a + 2] + (h[b + 2] - h[a + 2]) * f;
    out2[2] = h[a + 3] + (h[b + 3] - h[a + 3]) * f;
    out2[3] = h[a + 4];
    out2[4] = h[a + 5];
  }
};

// shared/data/supers.ts
var S = (e, en, ar, den, dar, aura, c1, c2, dur = 0) => ({ e, n: [en, ar], d: [den, dar], aura, c1, c2, dur });
var SUPERS = {
  tariq: S("\u{1F32A}\uFE0F", "Sandstorm", "\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0631\u0645\u0644", "A walking storm that drags enemies in", "\u0639\u0627\u0635\u0641\u0629 \u062A\u0645\u0634\u064A \u0648\u062A\u0633\u062D\u0628 \u0627\u0644\u0623\u0639\u062F\u0627\u0621", "dust", [1, 0.72, 0.35], [0.6, 0.42, 0.2]),
  barq: S("\u26A1", "Sky Lightning", "\u0635\u0648\u0627\u0639\u0642 \u0627\u0644\u0633\u0645\u0627\u0621", "Lightning strikes eight enemies in a row", "\u0635\u0648\u0627\u0639\u0642 \u062A\u0636\u0631\u0628 \u062B\u0645\u0627\u0646\u064A\u0629 \u0623\u0639\u062F\u0627\u0621 \u0628\u0627\u0644\u062A\u062A\u0627\u0628\u0639", "spark", [0.4, 0.85, 1.3], [1.3, 1.1, 0.4]),
  dira: S("\u{1F6E1}\uFE0F", "Great Wall", "\u0627\u0644\u0633\u0648\u0631 \u0627\u0644\u0639\u0638\u064A\u0645", "A wall of light shoves enemies and shields friends", "\u0633\u0648\u0631 \u0645\u0646 \u0646\u0648\u0631 \u064A\u062F\u0641\u0639 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u0648\u064A\u062D\u0645\u064A \u0623\u0635\u062D\u0627\u0628\u0643", "rune", [0.35, 0.75, 1.3], [0.9, 1, 1.1]),
  layth: S("\u{1F981}", "King\u2019s Roar", "\u0632\u0626\u064A\u0631 \u0627\u0644\u0645\u0644\u0643", "Everyone in front freezes in fear", "\u064A\u062A\u062C\u0645\u062F \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u0645\u0646 \u0627\u0644\u062E\u0648\u0641", "dust", [1.2, 0.75, 0.2], [1, 0.4, 0.1], 7),
  shifa: S("\u{1F49A}", "Healing Rain", "\u0645\u0637\u0631 \u0627\u0644\u0634\u0641\u0627\u0621", "Heals and wakes every friend around", "\u064A\u0639\u0627\u0644\u062C \u0643\u0644 \u0623\u0635\u062D\u0627\u0628\u0643 \u0648\u064A\u0646\u0639\u0634\u0647\u0645", "bubble", [0.35, 1.2, 0.7], [0.9, 1.1, 1]),
  saqqar: S("\u{1F985}", "Falcon Flight", "\u0633\u0631\u0628 \u0627\u0644\u0635\u0642\u0648\u0631", "Ten light falcons hunt your enemies", "\u0639\u0634\u0631\u0629 \u0635\u0642\u0648\u0631 \u0645\u0646 \u0636\u0648\u0621 \u062A\u0637\u0627\u0631\u062F \u0627\u0644\u0623\u0639\u062F\u0627\u0621", "flutter", [1.1, 0.7, 0.3], [0.9, 0.8, 0.6]),
  jamr: S("\u{1F525}", "Fire Rings", "\u062D\u0644\u0642\u0627\u062A \u0627\u0644\u0646\u0627\u0631", "Three rings of fire spread out", "\u062B\u0644\u0627\u062B \u062D\u0644\u0642\u0627\u062A \u0646\u0627\u0631 \u062A\u062A\u0648\u0633\u0639 \u062D\u0648\u0644\u0643", "rise", [1.4, 0.45, 0.1], [1.3, 0.9, 0.2]),
  mitraqa: S("\u{1F528}", "Earth Splitter", "\u0634\u0642\u0651 \u0627\u0644\u0623\u0631\u0636", "Rock spikes race along the ground", "\u0635\u062E\u0648\u0631 \u062A\u0646\u0641\u062C\u0631 \u0645\u0646 \u0627\u0644\u0623\u0631\u0636 \u0623\u0645\u0627\u0645\u0643", "dust", [1, 0.6, 0.2], [0.6, 0.55, 0.5]),
  najma: S("\u2B50", "Star Beam", "\u0634\u0639\u0627\u0639 \u0627\u0644\u0646\u062C\u0645\u0629", "One huge beam goes through everything", "\u0634\u0639\u0627\u0639 \u0636\u062E\u0645 \u064A\u062E\u062A\u0631\u0642 \u0643\u0644 \u0634\u064A\u0621", "orbit", [1.3, 0.5, 1.1], [1.2, 1.1, 0.7]),
  haddad: S("\u2692\uFE0F", "Falling Anvil", "\u0627\u0644\u0633\u0646\u062F\u0627\u0646 \u0627\u0644\u0633\u0627\u0642\u0637", "A giant hot anvil drops from the sky", "\u0633\u0646\u062F\u0627\u0646 \u0645\u0644\u062A\u0647\u0628 \u0639\u0645\u0644\u0627\u0642 \u064A\u0633\u0642\u0637 \u0645\u0646 \u0627\u0644\u0633\u0645\u0627\u0621", "spark", [1.4, 0.6, 0.2], [0.9, 0.35, 0.1]),
  dheeb: S("\u{1F43A}", "The Pack", "\u0627\u0644\u0642\u0637\u064A\u0639", "Three wolves fight beside you", "\u062B\u0644\u0627\u062B\u0629 \u0630\u0626\u0627\u0628 \u062A\u0642\u0627\u062A\u0644 \u0645\u0639\u0643", "mist", [0.5, 0.8, 1.2], [0.75, 0.8, 0.9], 14),
  raad: S("\u{1F941}", "Thunder Drums", "\u0637\u0628\u0648\u0644 \u0627\u0644\u0631\u0639\u062F", "Four beats, each one wider", "\u0623\u0631\u0628\u0639 \u0636\u0631\u0628\u0627\u062A \u0643\u0644 \u0648\u0627\u062D\u062F\u0629 \u0623\u0648\u0633\u0639", "spark", [1.2, 0.95, 0.35], [0.4, 0.6, 1.2]),
  bawsala: S("\u{1F3F0}", "Instant Fortress", "\u0642\u0644\u0639\u0629 \u0641\u0648\u0631\u064A\u0629", "Three turrets rise around you", "\u062B\u0644\u0627\u062B\u0629 \u0623\u0628\u0631\u0627\u062C \u062A\u0637\u0644\u0639 \u062D\u0648\u0644\u0643", "rune", [1.2, 0.6, 0.2], [0.3, 1, 0.9], 14),
  aqrab: S("\u{1F982}", "Poison Cloud", "\u0633\u062D\u0627\u0628\u0629 \u0627\u0644\u0633\u0645", "A green cloud that stays and stings", "\u0633\u062D\u0627\u0628\u0629 \u062E\u0636\u0631\u0627\u0621 \u062A\u0628\u0642\u0649 \u0648\u062A\u0644\u0633\u0639", "mist", [0.6, 1.3, 0.2], [0.35, 0.7, 0.15]),
  jabal: S("\u{1F5FF}", "Mountain Skin", "\u062C\u0633\u0645 \u0627\u0644\u062C\u0628\u0644", "Nothing can hurt you, attackers hurt themselves", "\u0644\u0627 \u0634\u064A\u0621 \u064A\u0624\u0630\u064A\u0643 \u0648\u0645\u0646 \u064A\u0647\u0627\u062C\u0645\u0643 \u064A\u062A\u0623\u0630\u0649", "dust", [0.75, 0.7, 0.55], [1, 0.7, 0.3], 8),
  ghawwas: S("\u{1F30A}", "Giant Wave", "\u0627\u0644\u0645\u0648\u062C\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0642\u0629", "A wall of water sweeps them away", "\u062C\u062F\u0627\u0631 \u0645\u0627\u0621 \u064A\u062C\u0631\u0641 \u0627\u0644\u0623\u0639\u062F\u0627\u0621", "bubble", [0.2, 0.7, 1.2], [0.7, 1, 1.2]),
  isar: S("\u{1F300}", "Tornado", "\u0627\u0644\u0625\u0639\u0635\u0627\u0631", "Enemies fly up into the air", "\u064A\u0637\u064A\u0631 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u0641\u064A \u0627\u0644\u0647\u0648\u0627\u0621", "steam", [0.75, 0.9, 1], [1, 0.6, 0.3]),
  faris: S("\u2694\uFE0F", "Ring of Swords", "\u062D\u0644\u0642\u0629 \u0627\u0644\u0633\u064A\u0648\u0641", "Swords of light circle around you", "\u0633\u064A\u0648\u0641 \u0645\u0646 \u0646\u0648\u0631 \u062A\u062F\u0648\u0631 \u062D\u0648\u0644\u0643", "orbit", [1.3, 1.15, 0.6], [1.1, 1.1, 1.2], 8),
  namir: S("\u{1F42F}", "Shadow Pounce", "\u0648\u062B\u0628\u0629 \u0627\u0644\u0638\u0644", "Jumps between five enemies", "\u064A\u0642\u0641\u0632 \u0628\u064A\u0646 \u062E\u0645\u0633\u0629 \u0623\u0639\u062F\u0627\u0621", "mist", [1.3, 0.55, 0.12], [0.35, 1.1, 0.5]),
  khanjar: S("\u{1F5E1}\uFE0F", "Dagger Fan", "\u0645\u0631\u0648\u062D\u0629 \u0627\u0644\u062E\u0646\u0627\u062C\u0631", "Vanish and throw twenty daggers", "\u064A\u062E\u062A\u0641\u064A \u0648\u064A\u0631\u0645\u064A \u0639\u0634\u0631\u064A\u0646 \u062E\u0646\u062C\u0631\u064B\u0627", "mist", [0.25, 1.2, 0.75], [0.1, 0.35, 0.25], 4),
  shihab: S("\u2604\uFE0F", "Comet Dash", "\u0627\u0646\u0637\u0644\u0627\u0642\u0629 \u0627\u0644\u0645\u0630\u0646\u0651\u0628", "Become a comet and crash into them", "\u062A\u062A\u062D\u0648\u0644 \u0625\u0644\u0649 \u0645\u0630\u0646\u0651\u0628 \u0648\u062A\u0635\u0637\u062F\u0645 \u0628\u0647\u0645", "rise", [0.35, 0.8, 1.4], [1.4, 0.4, 0.2]),
  sarab: S("\u{1FA9E}", "Mirror Copies", "\u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0648\u0647\u0645\u064A\u0629", "Three copies fool enemies, then burst", "\u062B\u0644\u0627\u062B \u0646\u0633\u062E \u062A\u062E\u062F\u0639 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u062B\u0645 \u062A\u0646\u0641\u062C\u0631", "flutter", [0.4, 1.2, 1.1], [1.1, 1, 0.8], 7),
  thalj: S("\u2744\uFE0F", "Ice Age", "\u0627\u0644\u0639\u0635\u0631 \u0627\u0644\u062C\u0644\u064A\u062F\u064A", "Everything around you freezes solid", "\u0643\u0644 \u0645\u0627 \u062D\u0648\u0644\u0643 \u064A\u062A\u062C\u0645\u062F", "fall", [0.6, 0.95, 1.3], [1, 1.1, 1.2]),
  qatira: S("\u{1F682}", "Ghost Train", "\u0627\u0644\u0642\u0637\u0627\u0631 \u0627\u0644\u0634\u0628\u062D", "A train thunders through", "\u0642\u0637\u0627\u0631 \u064A\u062F\u0647\u0633 \u0643\u0644 \u0645\u0627 \u0623\u0645\u0627\u0645\u0643", "steam", [0.8, 0.8, 0.8], [1.3, 0.55, 0.15]),
  burkan: S("\u{1F30B}", "Eruption", "\u062B\u0648\u0631\u0627\u0646 \u0627\u0644\u0628\u0631\u0643\u0627\u0646", "Lava bombs rain all around", "\u0642\u0646\u0627\u0628\u0644 \u062D\u0645\u0645 \u062A\u0645\u0637\u0631 \u062D\u0648\u0644\u0643", "rise", [1.4, 0.35, 0.05], [0.4, 0.25, 0.2]),
  rex: S("\u{1F996}", "Tyrant Stomp", "\u062F\u0647\u0633\u0629 \u0627\u0644\u0637\u0627\u063A\u064A\u0629", "Three stomps that throw everyone, and heal you", "\u062B\u0644\u0627\u062B \u062F\u0647\u0633\u0627\u062A \u062A\u0631\u0645\u064A \u0627\u0644\u062C\u0645\u064A\u0639 \u0648\u062A\u0639\u0627\u0644\u062C\u0643", "dust", [0.65, 1, 0.3], [0.9, 0.7, 0.35]),
  zalam: S("\u{1F573}\uFE0F", "Black Hole", "\u0627\u0644\u062B\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062F", "Swallows them, then explodes", "\u064A\u0628\u062A\u0644\u0639 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u062B\u0645 \u064A\u0646\u0641\u062C\u0631", "mist", [0.7, 0.25, 1.3], [0.2, 0.05, 0.4]),
  kawkab: S("\u{1F6F8}", "Abduction", "\u0634\u0639\u0627\u0639 \u0627\u0644\u062E\u0637\u0641", "A saucer lifts enemies and drops them", "\u0635\u062D\u0646 \u0637\u0627\u0626\u0631 \u064A\u0631\u0641\u0639 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u062B\u0645 \u064A\u0631\u0645\u064A\u0647\u0645", "orbit", [0.45, 1.3, 0.85], [0.7, 0.5, 1.2]),
  tinneen: S("\u{1F409}", "Dragon Breath", "\u0646\u064E\u0641\u064E\u0633 \u0627\u0644\u062A\u0646\u064A\u0646", "Five seconds of dragon fire wherever you look", "\u0646\u0627\u0631 \u062A\u0646\u064A\u0646 \u062E\u0645\u0633 \u062B\u0648\u0627\u0646\u064D \u062D\u064A\u062B \u062A\u0646\u0638\u0631", "rise", [1.4, 0.65, 0.1], [1.1, 0.12, 0.08], 5),
  nawah: S("\u2600\uFE0F", "Second Sun", "\u0627\u0644\u0634\u0645\u0633 \u0627\u0644\u062B\u0627\u0646\u064A\u0629", "A sun rises, burns enemies and heals friends", "\u0634\u0645\u0633 \u062A\u0634\u0631\u0642 \u0641\u062A\u062D\u0631\u0642 \u0627\u0644\u0623\u0639\u062F\u0627\u0621 \u0648\u062A\u0639\u0627\u0644\u062C \u0623\u0635\u062D\u0627\u0628\u0643", "orbit", [1.4, 1.1, 0.45], [1.3, 1.25, 1])
};
var DUO = 6;

// server/supers.ts
var r1 = (v) => Math.round(v * 10) / 10;
var boss = (v) => !!v.brain?.def.boss;
var root = (v, s) => {
  if (!boss(v)) v.b.root = Math.max(v.b.root, s);
};
var push = (v, dx, dz, k, up = 0) => {
  const q = boss(v) ? 0.25 : 1 / Math.max(1, v.scale);
  v.b.vx += dx * k * q;
  v.b.vz += dz * k * q;
  if (up) {
    v.b.vy = Math.max(v.b.vy, up * q);
    v.b.ground = 0;
  }
};
var healUnit = (u, k) => {
  for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * k);
};
function pool(r, u, x, y, z, rad, t, dmg, w, st2) {
  if (r.pools.length > 40) r.pools.shift();
  r.pools.push({ x, y, z, r: rad, t, own: u.id, dmg, st: st2, w });
  r.ev(x, z, "po", r1(x), r1(y), r1(z), rad, t, w);
}
function stepPools(r, dt) {
  if (!r.pools.length) return;
  for (const p of r.pools) {
    p.t -= dt;
    if (r.n % 12) continue;
    const o = r.units.get(p.own);
    if (!o) {
      p.t = 0;
      continue;
    }
    for (const v of near(r, o, p.x, p.y, p.z, p.r)) r.damage(v, p.dmg * o.dmgMul, 0.4, Z.legs, o, { w: p.w, st: p.st });
  }
  r.pools = r.pools.filter((p) => p.t > 0);
}
var near = (r, u, x, y, z, rad) => [...r.units.values()].filter((v) => !v.dead && r.hostile(u, v) && r.fair(u, v) && Math.hypot(v.b.x - x, v.b.z - z) < rad + 1.8 * v.scale && Math.abs(v.b.y - y) < 16);
var LEAP = /* @__PURE__ */ new Set(["jamr", "raad", "jabal", "rex", "faris", "burkan"]);
function castSuper(r, u, i, leapt = false) {
  const b = u.b, id = u.look.hero ?? "tariq", d = dirOf(i.yaw, 0), sn = Math.sin(i.yaw), cs = Math.cos(i.yaw), x0 = b.x, y0 = b.y, z0 = b.z, M2 = u.dmgMul;
  const at = (ms, f) => r.later.push({ at: r.t + ms, f: () => {
    if (!u.dead && r.units.has(u.id)) f();
  } }), rep = (n, ms, f, first = 0) => {
    for (let k = 0; k < n; k++) at(first + k * ms, () => f(k));
  };
  const fx = (k, x, y, z, rad = 0, yaw = 0) => r.ev(x, z, "sp", u.id, id, k, r1(x), r1(y), r1(z), r1(rad), Math.round(yaw * 100) / 100);
  const hit = (v, dmg, o = {}, zone = Z.torso) => r.damage(v, dmg * M2, 0.35, zone, u, { w: "super", ...o }), foes = (x, y, z, rad) => near(r, u, x, y, z, rad), floor = (x, z) => r.col.floor(x, z, y0 + 6, 2);
  const area = (x, y, z, rad, dmg, o = {}, kb = 0, up = 0) => {
    for (const v of foes(x, y, z, rad)) {
      hit(v, dmg, o);
      const l = Math.hypot(v.b.x - x, v.b.z - z) || 1;
      if (kb || up) push(v, (v.b.x - x) / l, (v.b.z - z) / l, kb, up);
    }
    r.col.propsNear(x, z, rad, (q) => {
      const p = r.col.w.props[q];
      if (Math.hypot(p.x - x, p.z - z) < rad && Math.abs(p.y - y) < 12) r.hurtProp(q, dmg, u.id);
    });
  };
  const friends = (rad) => [...r.units.values()].filter((v) => !v.dead && !r.hostile(u, v) && v.kind !== "turret" && dist2(v.b.x, v.b.z, b.x, b.z) < rad);
  const ally = (def, x, z, life, name, mul) => {
    const t = r.spawnNpc(def, x, z, { team: u.team, y: r.col.floor(x, z, y0 + 4, 2) });
    t.kind = "turret";
    t.owner = u.id;
    t.name = name;
    t.bleed = life;
    t.dmgMul = mul;
    t.brain = null;
    return t;
  };
  if (!leapt) r.ev(b.x, b.z, "su", u.id, id);
  u.invuln = Math.max(u.invuln, 0.4);
  if (u.cloak) u.cloak = false;
  if (!leapt) {
    const now = r.sec, pal = [...r.units.values()].find((v) => v !== u && v.kind === "player" && !v.dead && !r.hostile(u, v) && now - v.supAt < DUO && dist2(v.b.x, v.b.z, b.x, b.z) < 45);
    u.supAt = now;
    if (pal) {
      pal.supAt = u.supAt = -99;
      r.evAll("duo", u.id, pal.id);
      at(1100, () => {
        const x = (b.x + pal.b.x) / 2, z = (b.z + pal.b.z) / 2, y = Math.max(b.y, pal.b.y);
        r.ev(x, z, "sp", u.id, "nawah", "supernova", r1(x), r1(y + 4), r1(z), 48, 0);
        area(x, y, z, 48, 320, { stag: 100, st: "shock" }, 16, 11);
        for (const v of [u, pal]) {
          healUnit(v, 0.6);
          v.shield = v.s.shield;
          v.invuln = Math.max(v.invuln, 2);
        }
      });
    }
  }
  if (!leapt && LEAP.has(id)) {
    const T = foes(x0, y0, z0, 70).sort((p, q) => dist2(p.b.x, p.b.z, x0, z0) - dist2(q.b.x, q.b.z, x0, z0))[0];
    if (T && dist2(T.b.x, T.b.z, x0, z0) > 11) {
      u.invuln = Math.max(u.invuln, 1);
      rep(9, 35, () => {
        const dx = T.b.x - b.x, dz = T.b.z - b.z, l = Math.hypot(dx, dz), st2 = Math.min(7, l - 8);
        if (st2 > 0.5 && !r.col.blocked(b.x + dx / l * st2, b.z + dz / l * st2, b.y, RADIUS, 8, 1.7)) {
          b.x += dx / l * st2;
          b.z += dz / l * st2;
          b.y = Math.max(b.y, r.col.floor(b.x, b.z, b.y + 1.5, 2));
          b.vx = b.vz = 0;
        }
      });
      at(360, () => castSuper(r, u, { ...i, yaw: u.aimYaw }, true));
      return;
    }
  }
  switch (id) {
    case "barq": {
      const T = foes(x0, y0, z0, 90).sort((p, q) => dist2(p.b.x, p.b.z, x0, z0) - dist2(q.b.x, q.b.z, x0, z0));
      rep(8, 170, (k) => {
        const L2 = T.filter((v2) => !v2.dead), v = L2[k % Math.max(1, L2.length)], x = v ? v.b.x : b.x + Math.sin(k * 2.4) * 16, z = v ? v.b.z : b.z + Math.cos(k * 2.4) * 16, y = v ? v.b.y : floor(x, z);
        fx("bolt", x, y, z, 7);
        area(x, y, z, 6, 95, { st: "shock", stag: 40 });
      });
      break;
    }
    case "dira":
      for (const v of friends(40)) {
        v.dome = Math.max(v.dome, v === u ? 8 : 0);
        v.shield = Math.max(v.shield, v.s.shield) + 200;
      }
      rep(9, 70, (k) => {
        const q = 5 + k * 5, x = x0 + sn * q, z = z0 + cs * q;
        fx("wall", x, floor(x, z), z, 10, i.yaw);
        for (const v of foes(x, y0, z, 11)) {
          hit(v, 22, { stag: 20 });
          push(v, sn, cs, 16, 5);
        }
      });
      break;
    case "layth":
      fx("roar", x0, y0, z0, 42, i.yaw);
      u.act = 7;
      u.dmgMul = M2 * 1.5;
      r.later.push({ at: r.t + 7e3, f: () => u.dmgMul = M2 });
      for (const v of foes(x0, y0, z0, 42)) {
        const a = Math.abs(wrap(Math.atan2(v.b.x - x0, v.b.z - z0) - i.yaw));
        if (a < 1.25 || dist2(v.b.x, v.b.z, x0, z0) < 14) {
          hit(v, 60, { stag: 100 });
          root(v, 3);
          push(v, sn, cs, 8);
        }
      }
      break;
    case "shifa":
      rep(4, 900, (k) => {
        fx("heal", b.x, b.y, b.z, 38);
        for (const v of friends(60)) {
          if (v.downed) {
            v.downed = false;
            v.revive = 0;
            v.invuln = 1.5;
            v.hp[Z.core] = v.max[Z.core] * 0.5;
            r.evAll("rv", v.id, u.id);
          }
          healUnit(v, k ? 0.2 : 0.45);
          v.shield = v.s.shield;
          v.burn = v.chill = v.shock = 0;
          r.ev(v.b.x, v.b.z, "hl", v.id);
        }
        area(b.x, b.y, b.z, 38, 35, {}, 9);
      });
      break;
    case "saqqar":
      rep(10, 130, (k) => {
        const T = foes(b.x, b.y, b.z, 170), v = T[k % Math.max(1, T.length)], a = i.yaw + (k % 2 ? 1 : -1) * (0.4 + k * 0.08);
        r.launch(u, 2, [b.x, b.y + 9, b.z], [Math.sin(a) * 46, 24, Math.cos(a) * 46], { splash: 3.5, fx: "falcon", id: "super", homing: 4 }, 82 * M2, 0.3, 0.1, v?.id ?? 0);
      });
      break;
    case "jamr":
      rep(3, 550, (k) => {
        const q = 14 + k * 11;
        fx("firering", b.x, b.y, b.z, q);
        area(b.x, b.y, b.z, q, 85, { st: "burn" }, 7);
      });
      pool(r, u, x0, y0, z0, 13, 5, 14, "w_flame", "burn");
      break;
    case "mitraqa":
      rep(11, 75, (k) => {
        const q = 6 + k * 5.4, x = x0 + sn * q + (k % 2 ? cs : -cs) * 1.5, z = z0 + cs * q - (k % 2 ? sn : -sn) * 1.5;
        fx("spike", x, floor(x, z), z, 5 + k * 0.25, i.yaw);
        area(x, floor(x, z), z, 6.5, 80, { stag: 60 }, 4, 13);
      });
      break;
    case "najma": {
      fx("charge", x0, y0 + 6, z0, 6);
      at(650, () => {
        const y = u.pitch, D2 = dirOf(u.aimYaw, y), o = muzzle(b, u.aimYaw, 0, u.scale, u.rig), g = r.col.ray(o[0], o[1], o[2], D2[0], D2[1], D2[2], 320), L2 = g.t;
        r.ev(b.x, b.z, "sp", u.id, id, "beam", r1(o[0]), r1(o[1]), r1(o[2]), r1(o[0] + D2[0] * L2), r1(o[1] + D2[1] * L2), r1(o[2] + D2[2] * L2));
        for (const v of [...r.units.values()]) {
          if (v.dead || !r.hostile(u, v)) continue;
          const px = v.b.x - o[0], py = v.b.y + 4 * v.scale - o[1], pz = v.b.z - o[2], q = px * D2[0] + py * D2[1] + pz * D2[2];
          if (q > 0 && q < L2 + 4 && Math.hypot(px - D2[0] * q, py - D2[1] * q, pz - D2[2] * q) < 5 * v.scale) hit(v, 420, { crit: true, stag: 100 });
        }
        r.explode(o[0] + D2[0] * L2, o[1] + D2[1] * L2, o[2] + D2[2] * L2, 9, 90 * M2, u, "rail", "super");
      });
      break;
    }
    case "haddad": {
      const p = r.aimAt(u, i, 90), x = p[0], z = p[2], y = r.col.floor(x, z, p[1] + 2, 2);
      fx("anvil", x, y, z, 15);
      at(950, () => {
        fx("anvilhit", x, y, z, 16);
        area(x, y, z, 16, 260, { st: "burn", stag: 100 }, 14, 11);
        pool(r, u, x, y, z, 9, 5, 16, "w_mortar", "burn");
      });
      break;
    }
    case "dheeb":
      for (let k = 0; k < 3; k++) {
        const a = i.yaw + (k - 1) * 0.9, x = b.x + Math.sin(a) * 7, z = b.z + Math.cos(a) * 7, t = r.spawnNpc("hound", x, z, { team: u.team, y: r.col.floor(x, z, y0 + 4, 2) });
        t.kind = "ally";
        t.owner = u.id;
        t.team = u.team;
        t.name = "Wolf";
        t.dmgMul = 1.1;
        t.takeMul = 0.5;
        fx("wolf", x, t.b.y, z, 5);
        r.pets.push({ id: t.id, own: u.id, until: r.t + 14e3 });
      }
      break;
    case "raad":
      rep(4, 480, (k) => {
        const q = 12 + k * 7;
        fx("drum", b.x, b.y, b.z, q);
        area(b.x, b.y, b.z, q, 60 + k * 18, { st: "shock", stag: 45 }, 10, k === 3 ? 13 : 4);
      });
      break;
    case "bawsala":
      for (const v of r.units.values()) if (v.kind === "turret" && v.owner === u.id) {
        v.dead = true;
        v.gone = 9;
      }
      for (let k = 0; k < 3; k++) {
        const a = i.yaw + k * 2.094, x = b.x + Math.sin(a) * 9, z = b.z + Math.cos(a) * 9;
        ally("raider", x, z, 14, "Sentry", 0.8);
        fx("tower", x, floor(x, z), z, 5);
      }
      u.dome = Math.max(u.dome, 5);
      break;
    case "aqrab": {
      const p = r.aimAt(u, i, 80), y = r.col.floor(p[0], p[2], p[1] + 2, 2);
      fx("poison", p[0], y, p[2], 17);
      pool(r, u, p[0], y, p[2], 17, 9, 24, "poison", "chill");
      area(p[0], y, p[2], 17, 60, { st: "chill" });
      break;
    }
    case "jabal":
      u.act = 8;
      u.stone = 8;
      u.shield = u.s.shield + 250;
      fx("stone", b.x, b.y, b.z, 9);
      rep(3, 420, (k) => {
        fx("quake", b.x, b.y, b.z, 14 + k * 8);
        area(b.x, b.y, b.z, 14 + k * 8, 70, { stag: 60 }, 10, 8);
      });
      break;
    case "ghawwas":
      rep(13, 85, (k) => {
        const q = 4 + k * 5, x = x0 + sn * q, z = z0 + cs * q;
        fx("wave", x, floor(x, z), z, 13, i.yaw);
        for (const v of foes(x, y0, z, 13)) {
          hit(v, 30, { st: "chill" });
          push(v, sn, cs, 17, 7);
        }
      });
      break;
    case "isar": {
      const p = r.aimAt(u, i, 60), x = p[0], z = p[2], y = r.col.floor(x, z, p[1] + 2, 2);
      fx("tornado", x, y, z, 18);
      rep(16, 260, (k) => {
        for (const v of foes(x, y + 8, z, 19)) {
          const dx = x - v.b.x, dz = z - v.b.z, l = Math.hypot(dx, dz) || 1;
          hit(v, 19);
          push(v, dx / l * 0.7 - dz / l, dz / l * 0.7 + dx / l, 8, v.b.y < y + 13 ? 11 : 4);
        }
        if (k === 15) area(x, y + 8, z, 19, 70, { stag: 60 }, 20, 8);
      });
      break;
    }
    case "faris":
      u.act = 8;
      rep(20, 400, (k) => {
        fx("swords", b.x, b.y, b.z, 9, k);
        for (const v of foes(b.x, b.y, b.z, 9.5)) hit(v, 46, { stag: 14, melee: true }, [Z.torso, Z.armL, Z.armR][k % 3]);
        if (k % 2 === 1) {
          const T = foes(b.x, b.y, b.z, 70), v = T[(k >> 1) % Math.max(1, T.length)];
          if (v) {
            const dx = v.b.x - b.x, dz = v.b.z - b.z, l = Math.hypot(dx, dz) || 1;
            r.launch(u, 0, [b.x, b.y + 5, b.z], [dx / l * 75, 3, dz / l * 75], { splash: 2.5, fx: "crescent", id: "super", homing: 5 }, 60 * M2, 0.35, 0.1, v.id);
          }
        }
      });
      break;
    case "namir": {
      const T = foes(x0, y0, z0, 70).sort((p, q) => dist2(p.b.x, p.b.z, x0, z0) - dist2(q.b.x, q.b.z, x0, z0));
      u.invuln = Math.max(u.invuln, 1.6);
      rep(5, 260, (k) => {
        const L2 = T.filter((v2) => !v2.dead), v = L2[k % Math.max(1, L2.length)];
        const px = b.x, pz = b.z;
        if (v) {
          const a = v.b.yaw + Math.PI, x = v.b.x + Math.sin(a) * 4, z = v.b.z + Math.cos(a) * 4, y = r.col.floor(x, z, v.b.y + 2, 2);
          if (!r.col.blocked(x, z, y, RADIUS, 8, 1.7)) {
            b.x = x;
            b.z = z;
            b.y = y;
            b.vx = b.vz = 0;
          }
          r.ev(px, pz, "bk", u.id, r1(px), r1(b.y), r1(pz), r1(b.x), r1(b.z));
          fx("claw", v.b.x, v.b.y + 4, v.b.z, 6);
          hit(v, 120, { crit: true, stag: 60 });
        } else {
          let n = 0;
          while (n < 9 && !r.col.blocked(px + sn * (n + 1), pz + cs * (n + 1), b.y, RADIUS, 8, 1.7)) n++;
          b.x += sn * n;
          b.z += cs * n;
          r.ev(px, pz, "bk", u.id, r1(px), r1(b.y), r1(pz), r1(b.x), r1(b.z));
          fx("claw", b.x + sn * 4, b.y + 4, b.z + cs * 4, 6);
        }
      });
      break;
    }
    case "khanjar":
      rep(2, 260, (w) => {
        for (let k = 0; k < 10; k++) {
          const a = i.yaw + (k - 4.5) * 0.075 + w * 0.035, T = r.lockTarget(u, Math.sin(a), 0, Math.cos(a), 90);
          r.launch(u, 0, [b.x + Math.sin(a) * 2, b.y + 5, b.z + Math.cos(a) * 2], [Math.sin(a) * 120, d[1] * 120 + 1, Math.cos(a) * 120], { splash: 0, fx: "dagger", id: "super", homing: 1.6 }, 52 * M2, 0.5, 0.35, T?.id ?? 0);
        }
      });
      at(560, () => {
        u.cloak = true;
        u.act = 4;
        fx("smoke", b.x, b.y, b.z, 8);
      });
      break;
    case "shihab":
      u.invuln = Math.max(u.invuln, 1.3);
      rep(14, 45, (k) => {
        const st2 = 5, hitWall = r.col.blocked(b.x + sn * st2, b.z + cs * st2, b.y, RADIUS, 8, 1.7);
        if (!hitWall) {
          b.x += sn * st2;
          b.z += cs * st2;
          b.y = Math.max(b.y, r.col.floor(b.x, b.z, b.y + 1.5, 2));
        }
        fx("comet", b.x, b.y + 3, b.z, 6, i.yaw);
        for (const v of foes(b.x, b.y, b.z, 7)) {
          hit(v, 40, { st: "burn" });
          push(v, sn, cs, 9, 6);
        }
        if (k === 13) {
          r.explode(b.x + sn * 4, b.y + 2, b.z + cs * 4, 15, 190 * M2, u, "fire", "super");
          fx("cometend", b.x, b.y, b.z, 16);
        }
      });
      break;
    case "sarab":
      for (let k = 0; k < 3; k++) {
        const a = i.yaw + (k - 1) * 1.1, x = b.x + Math.sin(a) * 8, z = b.z + Math.cos(a) * 8, t = ally("raider", x, z, 7, u.name, 0.5);
        t.look = { ...u.look, name: u.look.name };
        t.max = t.max.map((v) => v * 2);
        t.hp = [...t.max];
        t.b.yaw = i.yaw;
        fx("mirror", x, t.b.y, z, 5);
        r.later.push({ at: r.t + 6700, f: () => {
          if (!t.dead) {
            fx("mirrorpop", t.b.x, t.b.y, t.b.z, 11);
            if (r.units.has(u.id)) area(t.b.x, t.b.y, t.b.z, 11, 95, { stag: 60 }, 9);
          }
        } });
      }
      u.cloak = true;
      u.act = 3.5;
      break;
    case "thalj":
      fx("ice", x0, y0, z0, 40);
      for (const v of foes(x0, y0, z0, 40)) {
        hit(v, 90, { st: "chill" }, Z.legs);
        root(v, 4);
        v.b.vx = v.b.vz = 0;
        fx("iceblock", v.b.x, v.b.y, v.b.z, 4 * v.scale);
      }
      at(3900, () => {
        for (const v of foes(x0, y0, z0, 44)) if (v.b.root > 0) {
          hit(v, 110);
          fx("shatter", v.b.x, v.b.y + 3, v.b.z, 6);
        }
      });
      break;
    case "qatira": {
      fx("train", x0 - sn * 20 + cs * 0, floor(x0, z0), z0 - cs * 20, 100, i.yaw);
      rep(16, 75, (k) => {
        const q = -4 + k * 6.5, x = x0 + sn * q, z = z0 + cs * q;
        for (const v of foes(x, y0, z, 6.5)) {
          hit(v, 85, { stag: 80, ram: true });
          push(v, sn * 0.6 + cs * (k % 2 ? 0.8 : -0.8), cs * 0.6 - sn * (k % 2 ? 0.8 : -0.8), 22, 12);
        }
        r.col.propsNear(x, z, 5, (g) => {
          const p = r.col.w.props[g];
          if (Math.hypot(p.x - x, p.z - z) < 5) r.hurtProp(g, 300, u.id);
        });
      }, 250);
      break;
    }
    case "burkan":
      fx("erupt", x0, y0, z0, 12);
      area(x0, y0, z0, 12, 70, { st: "burn" }, 12, 8);
      rep(16, 120, (k) => {
        const T = foes(b.x, b.y, b.z, 60), v = T.length && k % 2 ? T[k % T.length] : null, a = k * 2.4, q = 14 + k * 7 % 26, x = v ? v.b.x : x0 + Math.cos(a) * q, z = v ? v.b.z : z0 + Math.sin(a) * q, t = 1.5, g = 34;
        r.launch(u, 2, [x0, y0 + 10, z0], [(x - x0) / t, g * t / 2 - 10 / t, (z - z0) / t], { splash: 7, fx: "fire", id: "super", grav: g, st: "burn" }, 95 * M2, 0.2, 0.05, 0);
      });
      break;
    case "rex":
      rep(3, 620, (k) => {
        fx("stomp", b.x, b.y, b.z, 14 + k * 4);
        area(b.x, b.y, b.z, 14 + k * 4, 100, { stag: 90 }, 13, 11);
        healUnit(u, 0.18);
        if (b.ground) {
          const s = Math.sin(u.aimYaw), c = Math.cos(u.aimYaw);
          b.vx += s * 14;
          b.vz += c * 14;
        }
      }, 100);
      break;
    case "zalam": {
      const p = r.aimAt(u, i, 80), y = r.col.floor(p[0], p[2], p[1] + 2, 2) + 5;
      fx("hole", p[0], y, p[2], 30);
      r.wells.push({ x: p[0], y, z: p[2], t: 5, own: u.id, r: 34 });
      at(5e3, () => {
        fx("implode", p[0], y, p[2], 22);
        area(p[0], y - 4, p[2], 22, 240, { stag: 100 }, 20, 14);
      });
      break;
    }
    case "kawkab": {
      const T = foes(x0, y0, z0, 60).slice(0, 6);
      if (!T.length) fx("ufo", x0 + sn * 20, floor(x0 + sn * 20, z0 + cs * 20), z0 + cs * 20, 8);
      for (const v of T) {
        fx("ufo", v.b.x, v.b.y, v.b.z, 7);
        const y = v.b.y;
        for (let k = 0; k < 24; k++) at(k * 100, () => {
          if (v.dead) return;
          if (!boss(v)) {
            v.b.vx *= 0.3;
            v.b.vz *= 0.3;
            v.b.vy = v.b.y < y + 17 ? 13 : 1;
            v.b.ground = 0;
            root(v, 0.2);
          }
          if (k % 6 === 0) hit(v, 22);
        });
        at(2450, () => {
          if (v.dead) return;
          if (!boss(v)) v.b.vy = -46;
          hit(v, 170, { stag: 100 });
          fx("drop", v.b.x, y, v.b.z, 9);
        });
      }
      break;
    }
    case "tinneen":
      u.act = 5;
      rep(40, 125, () => {
        const D2 = dirOf(u.aimYaw, u.pitch), s = Math.sin(u.aimYaw), c = Math.cos(u.aimYaw);
        r.ev(b.x, b.z, "sp", u.id, id, "breath", r1(b.x + s * 2), r1(b.y + (b.tf > 0.5 ? 3 : 7.2)), r1(b.z + c * 2), r1(D2[0]), r1(D2[1]), r1(D2[2]));
        for (const v of foes(b.x, b.y, b.z, 40)) if (Math.abs(wrap(Math.atan2(v.b.x - b.x, v.b.z - b.z) - u.aimYaw)) < 0.5) hit(v, 24, { st: "burn" });
      });
      break;
    case "nawah":
      fx("sun", x0, y0 + 16, z0, 46);
      rep(6, 500, () => area(b.x, b.y, b.z, 24, 22, { st: "burn" }));
      at(3e3, () => {
        fx("supernova", b.x, b.y + 4, b.z, 46);
        area(b.x, b.y, b.z, 46, 250, { st: "burn", stag: 100 }, 14, 8);
        for (const v of friends(60)) {
          healUnit(v, 0.6);
          v.shield = v.s.shield;
          r.ev(v.b.x, v.b.z, "hl", v.id);
        }
      });
      break;
    default: {
      let x = x0, z = z0, a = i.yaw;
      rep(26, 220, (k) => {
        const T = foes(x, y0, z, 50)[0];
        if (T) a += Math.max(-0.35, Math.min(0.35, wrap(Math.atan2(T.b.x - x, T.b.z - z) - a)));
        x += Math.sin(a) * 2.6;
        z += Math.cos(a) * 2.6;
        fx("sand", x, floor(x, z), z, 14);
        for (const v of foes(x, y0, z, 16)) {
          const dx = x - v.b.x, dz = z - v.b.z, l = Math.hypot(dx, dz) || 1;
          hit(v, 17);
          push(v, dx / l - dz / l * 0.8, dz / l + dx / l * 0.8, 6, k % 4 === 0 ? 5 : 0);
        }
      });
    }
  }
}
function preHit(u, m, ws, v, clock) {
  const r = u.w[m];
  if (ws.id === "w_laser") {
    if (r.tg === v.id && clock - (r.tt ?? 0) < 0.4) r.ramp = Math.min(1.2, (r.ramp ?? 0) + 0.035);
    else r.ramp = 0;
    r.tg = v.id;
    r.tt = clock;
    return 0.8 + r.ramp;
  }
  if (ws.id === "w_shlaser" && v.hp[Z.core] < v.max[Z.core] * 0.4) return 2;
  if (ws.id === "w_autocan") {
    const k = v.reveal > 0 ? 1.25 : 1;
    v.reveal = Math.max(v.reveal, 3);
    return k;
  }
  return 1;
}
function onShot(r, u, m, ws, v, dmg, x, y, z, dx, dz) {
  const w = u.w[m], n = w.n = (w.n ?? 0) + 1, sp = (k, rad) => r.ev(x, z, "sp", u.id, "", k, r1(x), r1(y), r1(z), rad, 0);
  switch (ws.id) {
    case "w_erifle":
      if (n % 6 === 0) {
        sp("zap", 4);
        r.damage(v, 42 * u.dmgMul, 0.4, Z.torso, u, { w: ws.id, st: "shock" });
      }
      break;
    case "w_hmg":
      if (n % 10 === 0) {
        r.ev(x, z, "x", 0, r1(x), r1(y), r1(z), 3.5, "shell");
        r.explode(x, y, z, 4, 34 * u.dmgMul, u, "shell", ws.id);
      }
      break;
    case "w_gatling":
      v.chill = Math.max(v.chill, 0.5);
      break;
    case "w_shotgun":
      if (dist2(u.b.x, u.b.z, v.b.x, v.b.z) < 20) push(v, dx, dz, 2.4, n % 6 === 0 ? 5 : 0);
      break;
    case "w_dual":
      if (n % 2 === 0) {
        const q = near(r, u, v.b.x, v.b.y, v.b.z, 28).find((k) => k !== v);
        if (q) {
          r.damage(q, dmg * 0.8, 0.1, Z.torso, u, { w: ws.id });
          r.ev(q.b.x, q.b.z, "s", v.id, 9, r1(q.b.x), r1(q.b.y + 5), r1(q.b.z), 2, "arc");
        }
      }
      break;
    case "w_burst":
      u.shield = Math.min(u.s.shield, u.shield + 5);
      break;
    case "w_tesla":
      u.shield = Math.min(u.s.shield, u.shield + 3);
      u.b.energy = Math.min(u.s.en, u.b.energy + 1.5);
      break;
    case "w_cryo":
      v.frz = (v.frz ?? 0) + 1;
      if (v.frz >= 16) {
        v.frz = 0;
        root(v, 1.6);
        r.ev(x, z, "sp", u.id, "", "iceblock", r1(v.b.x), r1(v.b.y), r1(v.b.z), 4 * v.scale, 0);
      }
      break;
    case "w_flame":
      if (n % 14 === 0) pool(r, u, v.b.x, v.b.y, v.b.z, 5, 3, 9, "w_flame", "burn");
      break;
  }
}
function onBoom(r, p, x, y, z, u, v) {
  if (!u) return;
  const fl = () => r.col.floor(x, z, y + 1, 1);
  switch (p.w) {
    case "w_plasma":
      pool(r, u, x, fl(), z, 5, 3, 11, "w_plasma");
      break;
    case "w_mortar":
      pool(r, u, x, fl(), z, 8, 5, 14, "w_mortar", "burn");
      break;
    case "w_shcannon":
      for (const q of near(r, u, x, y, z, 7)) push(q, 0, 0, 0, 15);
      break;
    case "w_lance":
      if (v) {
        root(v, 1.1);
        r.ev(x, z, "sp", u.id, "", "pin", r1(x), r1(y), r1(z), 4, 0);
      }
      break;
    case "w_quad":
      for (const q of near(r, u, x, y, z, 6)) {
        q.burn = 4;
        q.burnBy = u.id;
      }
      break;
    case "w_rocket":
      if (!p.bn) for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + 0.4;
        r.launch(u, p.m, [x - p.vx * 0.02, y + 1.6, z - p.vz * 0.02], [Math.cos(a) * 13, 14, Math.sin(a) * 13], { splash: 4.5, fx: "shell", id: "w_rocket", grav: 30 }, p.dmg * 0.28, 0.1, 0, 0);
        r.projs.at(-1).bn = 1;
      }
      break;
    case "w_sonic":
      if (v) {
        const l = Math.hypot(p.vx, p.vz) || 1;
        push(v, p.vx / l, p.vz / l, 24, 8);
      }
      break;
    case "w_radiant":
      if (v) {
        healUnit(u, 0.035);
        r.ev(u.b.x, u.b.z, "sp", u.id, "", "glow", r1(u.b.x), r1(u.b.y), r1(u.b.z), 4, 0);
      }
      break;
    case "w_disc":
      if (v && (p.bn ?? 0) < 2) {
        const q = near(r, u, v.b.x, v.b.y, v.b.z, 45).find((k) => k !== v);
        if (q) {
          const dx = q.b.x - v.b.x, dz = q.b.z - v.b.z, l = Math.hypot(dx, dz) || 1;
          r.launch(u, p.m, [v.b.x + dx / l * 4, y, v.b.z + dz / l * 4], [dx / l * 80, 0, dz / l * 80], { splash: 0.6, fx: "disc", id: "w_disc", homing: 6 }, p.dmg * 0.9, p.pen, p.crit, q.id);
          r.projs.at(-1).bn = (p.bn ?? 0) + 1;
        }
      }
      break;
    case "w_crossbow":
      r.later.push({ at: r.t + 450, f: () => {
        const X = v && !v.dead ? v.b.x : x, Zz = v && !v.dead ? v.b.z : z, Y = v && !v.dead ? v.b.y : fl();
        r.ev(X, Zz, "sp", u.id, "", "bolt", r1(X), r1(Y), r1(Zz), 6, 0);
        for (const q of near(r, u, X, Y, Zz, 6)) r.damage(q, 58 * u.dmgMul, 0.4, Z.torso, u, { w: "w_crossbow", st: "shock" });
      } });
      break;
  }
}
function onSwing(r, u, k, w) {
  if (!w || u.b.tf === 1) return;
  const s = Math.sin(u.b.yaw), c = Math.cos(u.b.yaw), b = u.b, big = k === 3 || k === 4 || k === 6;
  if (big && ["m_sword", "m_flamesword", "m_radiant"].includes(w.id)) {
    const f = w.id === "m_sword" ? "crescent" : w.id === "m_radiant" ? "suncrescent" : "firecrescent";
    r.launch(u, 0, [b.x + s * 3, b.y + 4.5, b.z + c * 3], [s * 62, 0, c * 62], { splash: f === "crescent" ? 2.5 : 4.5, fx: f, id: w.id, st: f === "firecrescent" ? "burn" : void 0 }, w.dmg * 0.7 * u.dmgMul, 0.3, 0.05, 0);
    r.projs.at(-1).life = 0.9;
  }
  if (big && w.id === "m_hammer") {
    const x = b.x + s * 6, z = b.z + c * 6;
    r.ev(x, z, "sp", u.id, "", "quake", r1(x), r1(b.y), r1(z), 11, 0);
    for (const v of near(r, u, x, b.y, z, 11)) {
      r.damage(v, 60 * u.dmgMul, 0.2, Z.legs, u, { w: w.id, stag: 40 });
      push(v, 0, 0, 0, 9);
    }
  }
  if (w.id === "m_spear") {
    b.vx += s * 13;
    b.vz += c * 13;
  }
}
function meleeMul(u, v, w) {
  if (w?.id === "m_khanjar" && Math.abs(wrap(Math.atan2(v.b.x - u.b.x, v.b.z - u.b.z) - v.b.yaw)) < 1.1) return 3;
  return 1;
}
function onMelee(r, u, v, w, dmg) {
  if (!w || u.b.tf === 1) return;
  const dx = v.b.x - u.b.x, dz = v.b.z - u.b.z, l = Math.hypot(dx, dz) || 1;
  switch (w.id) {
    case "m_blade":
      for (let k = 1; k <= 3; k++) r.later.push({ at: r.t + k * 600, f: () => {
        if (!v.dead && r.units.has(u.id)) r.damage(v, 13 * u.dmgMul, 0.5, Z.torso, u, { w: w.id });
      } });
      break;
    case "m_axe":
      healUnit(u, 0.05);
      break;
    case "m_radiant":
      healUnit(u, 0.04);
      break;
    case "m_saw":
      v.shield = Math.max(0, v.shield - 45);
      break;
    case "m_scythe":
      push(v, -dx / l, -dz / l, 15, 3);
      break;
    case "m_mace":
      if (Math.random() < 0.45) {
        root(v, 0.9);
        r.ev(v.b.x, v.b.z, "sp", u.id, "", "dizzy", r1(v.b.x), r1(v.b.y + 8 * v.scale), r1(v.b.z), 3, 0);
      }
      break;
    case "s_shield":
      push(v, dx / l, dz / l, 20, 5);
      break;
    case "s_tower":
      push(v, dx / l, dz / l, 11, 3);
      u.shield = Math.min(u.s.shield, u.shield + 30);
      break;
  }
  void dmg;
}

// server/ai.ts
var Brain = class {
  constructor(def, hx, hz, leash, group) {
    this.def = def;
    this.hx = hx;
    this.hz = hz;
    this.leash = leash;
    this.group = group;
    this.gx = hx;
    this.gz = hz;
  }
  def;
  hx;
  hz;
  leash;
  group;
  st = "patrol";
  tgt = 0;
  t = 0;
  strafe = 1;
  gx;
  gz;
  yaw = Math.random() * 6;
  pitch = 0;
  see = false;
  seen = 0;
  stuck = 0;
  lx = 0;
  lz = 0;
  burst = 0;
  side = 0;
  sideT = 0;
  threat = /* @__PURE__ */ new Map();
  path = null;
  pi = 0;
  guard = null;
  alert(id, amt) {
    this.threat.set(id, (this.threat.get(id) ?? 0) + amt);
    if (!this.tgt) this.t = 0;
  }
};
function think(R2, u) {
  const br = u.brain, b = u.b, d = br.def;
  let btn = 0;
  br.t -= TICK;
  br.sideT -= TICK;
  const range = d.role === "sniper" ? 120 : d.role === "rush" ? 3.5 : d.role === "tank" ? 24 : d.role === "air" ? 45 : 48;
  if (br.t <= 0) decide(R2, u, br, range);
  const v = br.tgt ? R2.units.get(br.tgt) : void 0;
  let wantYaw = br.yaw, wantPitch = 0, dist = 999;
  if (v && !v.dead) {
    dist = dist2(v.b.x, v.b.z, b.x, b.z);
    const p = pivot(b, u.b.yaw, u.scale), sp = 90, lead = d.w[0]?.includes("plasma") || d.w[0]?.includes("rocket") ? clamp(dist / sp, 0, 1) : 0, n = (3 - d.skill) * 0.9 + 0.5, k = R2.sec * 1.7 + u.id;
    const tx = v.b.x + v.b.vx * lead + Math.sin(k) * n, ty = v.b.y + (v.b.tf > 0.5 ? 1.5 : 4.8) * v.scale + Math.cos(k * 1.3) * n * 0.6, tz = v.b.z + v.b.vz * lead + Math.cos(k * 0.8) * n;
    wantYaw = Math.atan2(tx - p[0], tz - p[2]);
    wantPitch = Math.atan2(ty - p[1], Math.hypot(tx - p[0], tz - p[2]));
  }
  const beast = !!d.beast;
  let gx = br.gx, gz = br.gz;
  if (br.path) {
    const q = br.path[br.pi];
    if (q) {
      gx = q.x;
      gz = q.z;
      if (dist2(gx, gz, b.x, b.z) < 14) br.pi++;
    }
  }
  const dx = gx - b.x, dz = gz - b.z, gd = Math.hypot(dx, dz), move = gd > (br.st === "fight" ? 2.5 : 5) && (br.path ? br.pi < br.path.length : true);
  let mYaw = Math.atan2(dx, dz);
  if (move) {
    const h = b.tf > 0.5 ? H_VEH : H_ROBOT, ahead = b.tf > 0.5 ? 14 : 7, free = (a, l = ahead) => !R2.col.blocked(b.x + Math.sin(a) * l, b.z + Math.cos(a) * l, b.y, RADIUS + 0.6, h, 1.4) && !R2.col.blocked(b.x + Math.sin(a) * l * 0.5, b.z + Math.cos(a) * l * 0.5, b.y, RADIUS + 0.4, h, 1.4) && Math.abs(R2.col.floor(b.x + Math.sin(a) * l, b.z + Math.cos(a) * l, b.y, 6) - b.y) < 6;
    if (br.sideT > 0) mYaw += br.side;
    else if (!free(mYaw)) {
      for (const o of [0.6, -0.6, 1.1, -1.1, 1.7, -1.7, 2.4, -2.4]) if (free(mYaw + o)) {
        br.side = o;
        br.sideT = 0.5 + Math.random() * 0.4;
        mYaw += o;
        break;
      }
    }
    br.stuck = dist2(b.x, b.z, br.lx, br.lz) < 0.02 ? br.stuck + TICK : 0;
    br.lx = b.x;
    br.lz = b.z;
    if (br.stuck > 0.7) {
      btn |= B.jump;
      if (br.stuck > 2.2) {
        br.side = Math.random() * 6;
        br.sideT = 1;
        br.stuck = 0;
      }
    }
  }
  const fighting = v && !v.dead && br.see;
  if (!fighting) wantYaw = move ? mYaw : br.yaw;
  const turn = (2.2 + d.skill * 1.3) * TICK;
  br.yaw = wrap(br.yaw + clamp(wrap(wantYaw - br.yaw), -turn, turn));
  br.pitch += clamp(wantPitch - br.pitch, -turn, turn);
  if (move) {
    if (b.tf > 0.5 && !beast) {
      const e = wrap(mYaw - b.yaw);
      btn |= Math.abs(e) > 2 ? B.Bk : B.F;
      if (e > 0.08) btn |= B.L;
      else if (e < -0.08) btn |= B.R;
    } else {
      const e = wrap(mYaw - br.yaw);
      if (Math.cos(e) > 0.38) btn |= B.F;
      else if (Math.cos(e) < -0.38) btn |= B.Bk;
      if (Math.sin(e) > 0.38) btn |= B.L;
      else if (Math.sin(e) < -0.38) btn |= B.R;
      if (gd > 30 && br.st !== "patrol") btn |= B.sprint;
    }
  }
  if (d.role === "air" && b.tf < 0.5) {
    const want = (v ? v.b.y : terrainY(b.x, b.z)) + 16;
    if (b.y < want && b.energy > 12) btn |= B.jump;
    else if (b.y > want - 3 && !b.ground) btn |= B.sprint;
  }
  if (fighting && (b.tf < 0.1 || beast)) {
    const err = Math.abs(wrap(wantYaw - br.yaw)) + Math.abs(wantPitch - br.pitch);
    br.burst -= TICK;
    if (br.burst < -(1.5 - d.skill * 0.35)) br.burst = 0.7 + Math.random() * (0.6 + d.skill * 0.3);
    const w0 = u.s.weapons[0], w1 = u.s.weapons[1];
    if (err < 0.16 && br.burst > 0) {
      if (w0 && w0.kind !== "melee" && dist < w0.range) btn |= B.fireR;
      if (w1 && w1.kind !== "melee" && w1.kind !== "shield" && dist < w1.range) btn |= B.fireL;
      if (R2.n % 90 < 30 && (d.skill > 1 || d.role === "haul")) btn |= B.fireS;
    }
    if (dist < 7.9 * Math.max(beast ? 0.88 : 0, u.scale) && err < (beast ? 1 : 0.7)) btn |= v.stagT > 0 || d.skill > 1 && R2.n % 150 < 4 ? B.heavy : R2.n % (32 - d.skill * 6) < 6 ? B.melee : 0;
    if (d.skill >= 2 && u.s.weapons.some((w) => w?.kind === "shield") && dist < 40 && br.burst <= 0) btn |= B.block;
    if (d.skill >= 2 && v.mel && dist < 9 && R2.n % 7 === 0) btn |= Math.random() < 0.4 ? B.block : B.dodge;
    if (d.skill >= 3 && u.cd <= 0) btn |= B.ability;
  } else if (d.role === "haul" && v && br.see && dist < 130) btn |= B.fireS;
  if (br.st === "retreat" && !br.see) btn |= B.repair;
  if (br.path && b.veh === 0) btn |= R2.n % 20 === 0 ? B.morph : 0;
  if (!br.path && !beast && b.veh === 1 && R2.n % 20 === 0) btn |= B.morph;
  if (d.id === "mender" && R2.n % 120 === 0) {
    for (const o of R2.units.values()) if (o.brain && o.brain.group === br.group && !o.dead && dist2(o.b.x, o.b.z, b.x, b.z) < 36) {
      for (let k = 0; k < 7; k++) o.hp[k] = Math.min(o.max[k], o.hp[k] + o.max[k] * 0.14);
      R2.ev(o.b.x, o.b.z, "hl", o.id);
    }
  }
  return { seq: 0, b: btn, yaw: br.yaw, pitch: clamp(br.pitch, -1.2, 1.2), rt: 0 };
}
function decide(R2, u, br, range) {
  const b = u.b, d = br.def;
  br.t = 0.3 + Math.random() * 0.2;
  let best = 0, bs = -1e9;
  const sight = d.boss ? 200 : d.role === "sniper" ? 150 : 105;
  for (const [k, a2] of br.threat) br.threat.set(k, a2 * 0.97);
  for (const v2 of R2.units.values()) {
    if (v2.dead || v2.safe || v2.kind === "dummy" || !R2.hostile(u, v2) || v2.cloak && v2.reveal <= 0) continue;
    const di2 = dist2(v2.b.x, v2.b.z, b.x, b.z);
    const th = br.threat.get(v2.id) ?? 0;
    if (di2 > sight * (1 - clamp(v2.s.stealth, 0, 0.6)) && th < 5) continue;
    if (di2 > 260) continue;
    let s = th * 0.5 - di2 + (1 - v2.hp[Z.core] / v2.max[Z.core]) * 40 + (v2.id === br.tgt ? 25 : 0) + (v2.downed ? -80 : 0) + (br.guard === v2.id ? 60 : 0);
    if (br.group) {
      for (const o of R2.units.values()) if (o !== u && o.brain?.group === br.group && o.brain.tgt === v2.id) s += 12;
    }
    if (s > bs) {
      bs = s;
      best = v2.id;
    }
  }
  const was = br.tgt;
  br.tgt = best;
  const v = best ? R2.units.get(best) : null;
  if (v) {
    br.see = R2.col.los(b.x, b.y + 6 * u.scale, b.z, v.b.x, v.b.y + (v.b.tf > 0.5 ? 2 : 6), v.b.z);
    if (br.see) br.seen = R2.sec;
    if (!was && br.group) {
      for (const o of R2.units.values()) if (o.brain && o.brain.group === br.group && !o.brain.tgt) {
        o.brain.tgt = best;
        o.brain.threat.set(best, 10);
      }
    }
  } else br.see = false;
  const out2 = dist2(b.x, b.z, br.hx, br.hz);
  if (!br.path && out2 > br.leash * 1.8 && !br.guard) {
    br.st = "return";
    br.gx = br.hx;
    br.gz = br.hz;
    br.tgt = 0;
    br.threat.clear();
    return;
  }
  if (!v || br.path) {
    if (br.st !== "patrol" || dist2(b.x, b.z, br.gx, br.gz) < 6) {
      br.st = "patrol";
      const a2 = Math.random() * 6.28, r2 = Math.random() * br.leash * 0.35;
      br.gx = br.hx + Math.cos(a2) * r2;
      br.gz = br.hz + Math.sin(a2) * r2;
      br.t = br.path ? 0.3 : 1 + Math.random() * 2;
    }
    return;
  }
  const dx = b.x - v.b.x, dz = b.z - v.b.z, di = Math.hypot(dx, dz) || 1, core = u.hp[Z.core] / u.max[Z.core];
  if (d.skill >= 1 && !d.boss && core < 0.35 && R2.sec - u.hurtAt < 6) {
    br.st = "retreat";
    br.gx = b.x + dx / di * 40;
    br.gz = b.z + dz / di * 40;
    return;
  }
  if (d.skill >= 2 && !d.boss && u.s.shield > 0 && u.shield <= 0 && br.st !== "cover") {
    for (let k = 0; k < 10; k++) {
      const a2 = k / 10 * 6.28, r2 = 12 + k % 3 * 6, x = b.x + Math.cos(a2) * r2, z = b.z + Math.sin(a2) * r2;
      if (!R2.col.blocked(x, z, b.y, RADIUS, H_ROBOT, 1.5) && !R2.col.los(x, b.y + 5, z, v.b.x, v.b.y + 6, v.b.z)) {
        br.st = "cover";
        br.gx = x;
        br.gz = z;
        br.t = 3;
        return;
      }
    }
  }
  br.st = "fight";
  if (Math.random() < 0.25) br.strafe *= -1;
  const flank = br.group ? (u.id % 3 - 1) * 0.5 : 0, a = Math.atan2(dx, dz) + br.strafe * (range < 10 ? 0.15 : 0.35) + flank, blind = br.see ? 0 : R2.sec - br.seen, r = br.see ? range : blind > 2 ? 3 + Math.random() * 9 : Math.min(range, 14);
  if (blind > 3) {
    const q = Math.random() * 6.28;
    br.gx = v.b.x + Math.sin(q) * r;
    br.gz = v.b.z + Math.cos(q) * r;
    br.t = 1;
    return;
  }
  br.gx = v.b.x + Math.sin(a) * r;
  br.gz = v.b.z + Math.cos(a) * r;
}

// server/room.ts
var car = { id: 0, x: 0, y: 0, z: 0, yaw: 0 };
var pose = [0, 0, 0, 0, 0];
var NOIN = { seq: 0, b: 0, yaw: 0, pitch: 0, rt: 0 };
var Room = class {
  constructor(hub2, id, mode, now = Date.now()) {
    this.hub = hub2;
    this.id = id;
    this.mode = mode;
    this.t = now;
    mode.room = this;
    mode.init();
  }
  hub;
  id;
  mode;
  units = /* @__PURE__ */ new Map();
  col = new Collider();
  projs = [];
  picks = /* @__PURE__ */ new Map();
  t;
  n = 0;
  nid = 1;
  pid = 1;
  propHp = /* @__PURE__ */ new Map();
  propUp = /* @__PURE__ */ new Map();
  traf = /* @__PURE__ */ new Map();
  boom = [];
  pools = [];
  pets = [];
  evq = [];
  over = false;
  idle = 0;
  perf = 0;
  get sec() {
    return this.t / 1e3;
  }
  nextId() {
    do {
      this.nid = this.nid % 65e3 + 1;
    } while (this.units.has(this.nid) || this.picks.has(this.nid));
    return this.nid;
  }
  ev(x, z, ...e) {
    this.evq.push({ x, z, e });
  }
  evAll(...e) {
    this.evq.push({ x: NaN, z: 0, e });
  }
  evTo(id, ...e) {
    this.evq.push({ x: 0, z: 0, e, to: id });
  }
  players() {
    return [...this.units.values()].filter((u) => u.kind === "player");
  }
  add(ses) {
    const u = new Unit(this.nextId(), "player", ses.user.name, ses.look());
    u.ses = ses;
    u.peace = !ses.user.d.pvp;
    u.takeMul = ses.user.d.easy ? 0.6 : 1;
    ses.unit = u;
    ses.room = this;
    ses.known = /* @__PURE__ */ new Map();
    this.units.set(u.id, u);
    this.mode.join(u);
    ses.send({ t: "room", id: this.id, me: u.id, mode: this.mode.kind, info: this.mode.info(), now: this.t, down: [...this.propUp.keys()], traf: [...this.traf], picks: [...this.picks.values()] });
    this.mode.sync(u);
    return u;
  }
  spawnNpc(def, x, z, o = {}) {
    const d = NPCS[def], u = new Unit(this.nextId(), "npc", d.n[0], npcLook(d), d.hp * (o.lvl ?? 1));
    u.def = def;
    u.team = o.team ?? 9;
    u.dmgMul = d.dmg;
    u.scale = d.scale;
    if (d.boss) {
      u.s.stealth = -1;
    }
    const y = o.y ?? this.col.floor(x, z, terrainY(x, z), 2);
    Object.assign(u.b, { x, y, z, yaw: Math.random() * 6 });
    if (o.veh || d.beast) {
      u.b.veh = 1;
      u.b.tf = 1;
    }
    u.brain = new Brain(d, x, z, o.leash ?? 90, o.group ?? 0);
    this.units.set(u.id, u);
    return u;
  }
  remove(u) {
    this.units.delete(u.id);
    this.evAll("rm", u.id);
    if (u.ses) {
      u.ses.unit = null;
      u.ses.room = null;
    }
    this.mode.leave(u);
  }
  // ------------------------------------------------------------------ main tick
  step() {
    this.t += 1e3 * TICK;
    this.n++;
    const P2 = this.players();
    for (const u of [...this.units.values()]) {
      if (u.kind === "player") this.stepPlayer(u);
      else {
        let near2 = u.brain?.path != null;
        for (const p of P2) if (dist2(p.b.x, p.b.z, u.b.x, u.b.z) < 340) {
          near2 = true;
          break;
        }
        if (!near2) {
          u.quiet++;
          if (u.quiet > 300 && !u.dead) u.heal();
          continue;
        }
        u.quiet = 0;
        this.simulate(u, u.dead ? NOIN : u.brain && (u.kind === "npc" || u.kind === "ally") ? think(this, u) : u.kind === "turret" ? this.turret(u) : { ...NOIN, yaw: u.b.yaw });
      }
      if (u.dead && u.kind !== "player" && (u.gone += TICK) > 6) this.units.delete(u.id), this.evAll("rm", u.id);
      u.record(this.t);
    }
    this.stepProjectiles();
    this.stepWorld(P2);
    this.mode.tick(TICK);
    if (this.n % SNAP_EVERY === 0) this.replicate();
  }
  stepPlayer(u) {
    u.budget = Math.min(10, u.budget + 1);
    const q = u.queue;
    let n = q.length > 6 ? 4 : q.length > 3 ? 2 : 1;
    if (!q.length) {
      u.starve++;
      if (u.ses && !u.ses.conn && u.starve === 12) u.invuln = Math.max(u.invuln, 8);
      if (u.starve > 9) this.simulate(u, { ...NOIN, seq: u.ack, yaw: u.b.yaw, rt: this.t });
      return;
    }
    u.starve = 0;
    while (n-- > 0 && q.length && u.budget >= 1) {
      u.budget--;
      const i = q.shift();
      u.ack = i.seq;
      this.simulate(u, i);
    }
  }
  simulate(u, i) {
    const dt = TICK, b = u.b, s = u.s;
    u.clock += dt;
    u.st.time += dt;
    const edge = (k) => (i.b & k) !== 0 && (u.prev & k) === 0, on = (k) => (i.b & k) !== 0;
    u.cd = Math.max(0, u.cd - dt);
    u.stone = Math.max(0, u.stone - dt);
    if (u.kind === "player" && !u.dead) u.sup = Math.min(1, u.sup + dt / (u.ses?.user?.d.easy ? 22 : 36));
    u.invuln = Math.max(0, u.invuln - dt);
    u.reveal = Math.max(0, u.reveal - dt);
    u.comboT = Math.max(0, u.comboT - dt);
    if (u.act > 0 && (u.act -= dt) <= 0) {
      u.cloak = false;
    }
    u.chill = Math.max(0, u.chill - dt);
    u.shock = Math.max(0, u.shock - dt);
    u.off = Math.max(0, u.off - dt);
    u.dome = Math.max(0, u.dome - dt);
    if (u.burn > 0 && !u.dead) {
      u.burn = Math.max(0, u.burn - dt);
      if (u.slot++ % 15 === 0) this.damage(u, 9, 0.6, Z.torso, this.units.get(u.burnBy) ?? null, { w: "burn" });
    }
    if (u.dead) {
      u.prev = i.b;
      return;
    }
    const legs = u.hp[Z.legs] <= 0;
    let slow = legs ? 0.5 : 0.8 + 0.2 * Math.min(1, u.hp[Z.legs] / u.max[Z.legs] * 2);
    if (u.act > 0 && s.ability === "bastion") slow *= 0.65;
    if (u.downed) slow = 0.22;
    if (u.repairing) slow *= 0.35;
    if (u.chill > 0) slow *= 0.6;
    if (u.act > 0 && s.ability === "rage") slow *= 1.2;
    if (u.shock > 0) u.b.energy = Math.max(0, u.b.energy - 16 * dt);
    if (u.mel) slow *= 0.7;
    b.slow = slow;
    b.jets = u.hp[Z.back] > 0 ? 1 : 0;
    if (u.downed) {
      i = { ...i, b: i.b & (B.F | B.Bk | B.L | B.R) };
      if ((u.bleed -= dt) <= 0) this.kill(u, null, "bleed");
    }
    const wasVeh = b.veh;
    if (u.mel) i = { ...i, b: i.b & ~B.morph };
    const o = stepBody(b, i, s, this.col);
    u.jet = o.jet;
    u.climb = o.climb;
    u.aimYaw = i.yaw;
    u.pitch = i.pitch;
    u.btn = i.b;
    if (b.veh !== wasVeh) {
      this.ev(b.x, b.z, "tf", u.id, b.veh);
      u.ses?.count("morphs", 1);
      u.repairing = false;
    }
    const sp = Math.hypot(b.vx, b.vz);
    if (b.tf > 0.9 && u.ses) {
      u.km += sp * dt / 1e3;
      if (u.km > 0.25) {
        u.ses.count("km", u.km);
        u.km = 0;
      }
    }
    if (o.bump > 14 && o.bumpProp >= 0) this.hurtProp(o.bumpProp, o.bump * 9, u.id);
    if (o.bump > 32 && b.tf > 0.5) this.damage(u, (o.bump - 28) * 1.3, 0.3, Z.torso, null, { ram: true });
    if (o.land > 42) this.damage(u, (o.land - 38) * 2.2, 0.5, Z.legs, null, { ram: true });
    if (o.land > 16) this.ev(b.x, b.z, "ld", u.id, Math.round(o.land));
    if (b.tf > 0.8 && sp > 15) this.ram(u, sp);
    u.safe = this.mode.safeAt(b.x, b.z);
    if (u.safe && u.ses && this.n % 6 === 0 && u.hp.some((h, k) => h < u.max[k])) {
      for (let k = 0; k < 7; k++) u.hp[k] = Math.min(u.max[k], u.hp[k] + u.max[k] * 0.06);
    }
    const since = this.sec - u.hurtAt;
    if (since > 4.2 && u.shock <= 0 && u.off <= 0 && u.shield < s.shield) u.shield = Math.min(s.shield, u.shield + s.shreg * dt * (u.kind === "npc" ? 0.6 : 1));
    const rep = on(B.repair) && !u.downed && since > 2.5 && b.tf === 0 && sp < 8 && b.energy > 1;
    u.repairing = rep;
    if (rep) {
      b.energy -= 11 * dt;
      b.enk = 0.3;
      for (let k = 0; k < 7; k++) if (u.hp[k] < u.max[k] * 0.75) u.hp[k] = Math.min(u.max[k] * 0.75, u.hp[k] + u.max[k] * 0.055 * s.repair * dt);
    }
    u.stag = Math.max(0, u.stag - 16 * dt);
    u.stagT = Math.max(0, u.stagT - dt);
    for (let m = 0; m < 4; m++) {
      const w = u.w[m], ws = s.weapons[m];
      if (!ws) continue;
      w.heat = Math.max(0, w.heat - (6 + s.cool * 0.62) / 70 * dt);
      if (w.hot && w.heat < 0.3) w.hot = false;
      if (w.rel > 0 && (w.rel -= dt) <= 0) {
        w.rel = 0;
        w.ammo = ws.mag;
      }
    }
    const beast = s.veh.kind === "beast" && b.tf === 1, busy = b.root > 0 || b.tf > 0.12 && b.tf < 0.88 || u.downed || rep;
    const canBlock = on(B.block) && !busy && b.tf === 0 && !u.mel;
    if (canBlock && !u.blocking) u.blockT = u.clock;
    u.blocking = canBlock;
    if (u.mel) {
      const m = u.mel;
      m.t += dt;
      if (!m.done && m.t >= m.at) {
        m.done = true;
        this.meleeHit(u, m.k);
      }
      if (m.t >= m.dur) {
        u.mel = null;
        u.comboT = 0.55;
      }
    }
    if (!busy && (b.tf === 0 || beast) && !u.mel && !u.blocking && (on(B.melee) || edge(B.heavy))) this.startMelee(u, edge(B.heavy) ? 4 : on(B.sprint) && sp > s.spd * 1.1 ? 6 : 0);
    if (on(B.reload) && !u.downed) for (let m = 0; m < 4; m++) {
      const ws = s.weapons[m], w = u.w[m];
      if (ws && ws.mag && w.ammo < ws.mag && w.rel <= 0 && ws.kind !== "beam") w.rel = ws.reload;
    }
    if (!busy && !u.blocking && u.off <= 0 && !(u.mel && !u.mel.done)) {
      if (on(B.fireR)) this.fire(u, 0, i);
      if (on(B.fireL)) this.fire(u, 1, i);
      if (on(B.fireS)) {
        this.fire(u, 2, i);
        this.fire(u, 3, i);
      }
    }
    if (edge(B.super) && u.kind === "player" && u.sup >= 0.999 && !u.downed && b.root <= 0) {
      u.sup = 0;
      castSuper(this, u, i);
      u.ses?.count("supers", 1);
    }
    if (edge(B.ability) && u.cd <= 0 && !busy) this.ability(u, i);
    if (edge(B.use)) this.mode.use(u);
    if (on(B.use)) this.reviving(u, dt);
    u.prev = i.b;
  }
  // ------------------------------------------------------------------ weapons
  aimAt(u, i, max) {
    const p = this.aimPoint(u, i, max, 0);
    return [p[0], p[1], p[2]];
  }
  aimPoint(u, i, max, rt) {
    const d = dirOf(i.yaw, i.pitch), p = pivot(u.b, i.yaw, u.scale, u.rig), g = this.col.ray(p[0], p[1], p[2], d[0], d[1], d[2], max);
    const h = this.rayUnits(u, p[0], p[1], p[2], d[0], d[1], d[2], g.t, rt);
    const t = h ? h.t : g.t;
    return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t, h?.u ?? null];
  }
  rayUnits(src, x, y, z, dx, dy, dz, max, rt, pad = 0) {
    let best = null, bt = max, bz = 1;
    for (const v of this.units.values()) {
      if (v === src || v.dead || src && !this.hostile(src, v)) continue;
      if (rt && rt < this.t) v.at(rt, pose);
      else {
        pose[0] = v.b.x;
        pose[1] = v.b.y;
        pose[2] = v.b.z;
        pose[3] = v.b.yaw;
        pose[4] = v.b.tf;
      }
      const t = rayUnit(x, y, z, dx, dy, dz, bt, pose[0], pose[1], pose[2], pose[3], pose[4], v.scale, pad, v.rig);
      if (t >= 0 && t < bt) {
        bt = t;
        best = v;
        bz = zoneOut.z;
      }
    }
    return best ? { u: best, t: bt, zone: bz } : null;
  }
  /** May `u` push, freeze or hurt `v`? Nobody in the plaza can, and nobody can from inside it, except the practice robots. */
  fair(u, v) {
    return v.kind === "dummy" || !u.safe && !v.safe;
  }
  hostile(a, b) {
    if (a === b || b.owner === a.id || a.owner === b.id) return false;
    return this.mode.hostile(a, b);
  }
  fire(u, m, i) {
    const ws = u.s.weapons[m], r = u.w[m];
    if (!ws || ws.kind === "melee") {
      return;
    }
    if (ws.kind === "shield") return;
    const zone = m === 0 ? Z.armR : m === 1 ? Z.armL : Z.back;
    if (u.hp[zone] <= u.max[zone] * jam(ws) || u.clock < r.next || r.rel > 0 || r.hot) return;
    if (u.b.energy < ws.en) return;
    if (ws.kind !== "beam" && r.ammo <= 0) {
      r.rel = ws.reload;
      return;
    }
    const over = u.act > 0 && u.s.ability === "overdrive" ? 1.35 : 1;
    r.next = Math.max(r.next, u.clock - TICK) + 60 / ws.rpm / over;
    u.b.energy -= ws.en;
    if (ws.kind !== "beam" && --r.ammo <= 0) r.rel = ws.reload;
    r.heat += ws.heat / 70;
    if (r.heat >= 1) {
      r.heat = 1;
      r.hot = true;
    }
    if (u.cloak) {
      u.cloak = false;
      u.act = 0;
    }
    u.invuln = 0;
    u.st.shots++;
    const rt = u.ses ? clamp(i.rt, this.t - 420, this.t) : 0, a = this.aimPoint(u, i, ws.range, rt), o = muzzle(u.b, u.b.tf > 0.5 ? u.b.yaw : i.yaw, m, u.scale, u.rig);
    let dx = a[0] - o[0], dy = a[1] - o[1], dz = a[2] - o[2];
    let l = Math.hypot(dx, dy, dz);
    if (l < 4) {
      [dx, dy, dz] = dirOf(i.yaw, i.pitch);
      l = 1;
    }
    dx /= l;
    dy /= l;
    dz /= l;
    const sp = Math.hypot(u.b.vx, u.b.vz), focus = u.act > 0 && u.s.ability === "focus";
    const spread = focus ? 0 : ws.spread * (1 + clamp(sp / 30, 0, 1) * 0.5) * (u.b.ground ? 1 : 1.4) * (i.b & B.aim ? 0.5 : 1) * (1 - clamp(u.s.aim, 0, 0.5)) * (u.hp[Z.head] <= 0 ? 2.4 : 1) * (1 + r.heat * 0.6) * Math.PI / 180;
    const pen = Math.min(0.92, ws.pen + (focus ? 0.25 : 0)), dmg = ws.dmg * u.dmgMul * (u.b.tf > 0.5 ? 0.85 : 1), crit = ws.crit + u.s.crit;
    let anyHit = false;
    for (let p = 0; p < ws.pellets; p++) {
      const jx = (Math.random() - 0.5 + Math.random() - 0.5) * spread, jy = (Math.random() - 0.5 + Math.random() - 0.5) * spread;
      let ex = dx + dz * jx, ey = dy + jy, ez = dz - dx * jx;
      const q = Math.hypot(ex, ey, ez);
      ex /= q;
      ey /= q;
      ez /= q;
      if (ws.kind === "proj") {
        const tgt = ws.homing ? this.lockTarget(u, ex, ey, ez, ws.range)?.id ?? 0 : 0;
        this.launch(u, m, o, [ex * ws.vel, ey * ws.vel + (ws.grav ? ws.grav * l / ws.vel * 0.5 : 0), ez * ws.vel], ws, dmg, pen, crit, tgt);
        continue;
      }
      const g = this.col.ray(o[0], o[1], o[2], ex, ey, ez, ws.range), h = this.rayUnits(u, o[0], o[1], o[2], ex, ey, ez, g.t, rt), t = h ? h.t : g.t, hx = o[0] + ex * t, hy = o[1] + ey * t, hz = o[2] + ez * t;
      if (h) {
        anyHit = true;
        const pl = u.kind === "player", fall = (1 - 0.55 * clamp((t / ws.range - 0.5) / 0.5, 0, 1)) * (pl ? preHit(u, m, ws, h.u, u.clock) : 1);
        if (pl && this.fair(u, h.u)) {
          onShot(this, u, m, ws, h.u, dmg, hx, hy, hz, ex, ez);
          if (ws.id === "w_sniper" || ws.id === "w_rail") this.pierce(u, h.u, [hx, hy, hz], [ex, ey, ez], ws, dmg * 0.8, pen, g.t - t);
        }
        this.damage(h.u, dmg * fall, pen, h.zone, u, { crit: Math.random() < crit, w: ws.id, st: ws.st });
        if (ws.arc) {
          const v = [...this.units.values()].find((v2) => v2 !== h.u && !v2.dead && this.hostile(u, v2) && dist2(v2.b.x, v2.b.z, h.u.b.x, h.u.b.z) < 16);
          if (v) {
            this.damage(v, dmg * 0.6, pen, Z.torso, u, { w: ws.id, st: ws.st });
            this.ev(v.b.x, v.b.z, "s", h.u.id, 9, r12(v.b.x), r12(v.b.y + 5), r12(v.b.z), 2, "arc");
          }
        }
      } else if (g.kind === 3) this.hurtProp(g.id, dmg, u.id);
      else this.hitTraffic(o, [ex, ey, ez], t, dmg, u.id);
      this.ev(o[0], o[2], "s", u.id, m, r12(hx), r12(hy), r12(hz), h ? 2 : g.kind ? 1 : 0, ws.fx);
    }
    if (anyHit) u.st.hits++;
  }
  /** Rail shots carry on through bodies; the railgun also bursts where it finally stops. */
  pierce(u, first, o, d, ws, dmg, pen, left) {
    let n = 0;
    for (const v of this.units.values()) {
      if (v === first || v.dead || !this.hostile(u, v) || n >= (ws.id === "w_rail" ? 6 : 2)) continue;
      const t = rayUnit(o[0], o[1], o[2], d[0], d[1], d[2], left, v.b.x, v.b.y, v.b.z, v.b.yaw, v.b.tf, v.scale, 0.3, v.rig);
      if (t < 0) continue;
      n++;
      this.damage(v, dmg, pen, zoneOut.z, u, { w: ws.id });
    }
    const e = [o[0] + d[0] * left, o[1] + d[1] * left, o[2] + d[2] * left];
    this.ev(o[0], o[2], "sp", u.id, "", "thru", r12(o[0]), r12(o[1]), r12(o[2]), r12(e[0]), r12(e[1]), r12(e[2]));
    if (ws.id === "w_rail") {
      this.ev(e[0], e[2], "x", 0, r12(e[0]), r12(e[1]), r12(e[2]), 6, "rail");
      this.explode(e[0], e[1], e[2], 6, dmg * 0.4, u, "rail", ws.id);
    }
  }
  lockTarget(u, dx, dy, dz, range) {
    let best = null, bs = 0.9;
    for (const v of this.units.values()) {
      if (v.dead || v.cloak || !this.hostile(u, v)) continue;
      const x = v.b.x - u.b.x, y = v.b.y - u.b.y, z = v.b.z - u.b.z, d = Math.hypot(x, y, z);
      if (d > range) continue;
      const c = (x * dx + y * dy + z * dz) / (d || 1);
      if (c > bs) {
        bs = c;
        best = v;
      }
    }
    return best;
  }
  launch(u, m, o, v, ws, dmg, pen, crit, tgt) {
    const p = { id: this.pid = this.pid % 6e4 + 1, own: u.id, team: u.team, m, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], life: 7, dmg, splash: ws.splash, pen, crit, home: tgt ? ws.homing ?? 2.4 : 0, tgt, fx: ws.fx, grav: ws.grav ?? 0, w: ws.id, rt: 0, st: ws.st };
    this.projs.push(p);
    this.ev(o[0], o[2], "p", p.id, u.id, m, r12(p.x), r12(p.y), r12(p.z), r12(p.vx), r12(p.vy), r12(p.vz), p.fx, p.grav, tgt, p.home);
  }
  stepProjectiles() {
    const dt = TICK, keep = [];
    for (const p of this.projs) {
      const own = this.units.get(p.own) ?? null;
      if (p.tgt) {
        const v = this.units.get(p.tgt);
        if (v && !v.dead && !v.cloak) {
          const dx = v.b.x - p.x, dy = v.b.y + (v.b.tf > 0.5 ? 1.6 : 5) * v.scale - p.y, dz = v.b.z - p.z, l2 = Math.hypot(dx, dy, dz) || 1, sp = Math.hypot(p.vx, p.vy, p.vz), k = clamp(p.home * dt, 0, 1);
          p.vx += (dx / l2 * sp - p.vx) * k;
          p.vy += (dy / l2 * sp - p.vy) * k;
          p.vz += (dz / l2 * sp - p.vz) * k;
        }
      }
      p.vy -= p.grav * dt;
      const l = Math.hypot(p.vx, p.vy, p.vz) || 1, d = l * dt, ex = p.vx / l, ey = p.vy / l, ez = p.vz / l, g = this.col.ray(p.x, p.y, p.z, ex, ey, ez, d), h = this.rayUnits(own, p.x, p.y, p.z, ex, ey, ez, g.t, 0, 0.5);
      if (g.kind === 1 && !h && p.w === "w_grenade" && own && (p.bn ?? 0) < 2) {
        const x = p.x + ex * Math.max(0, g.t - 0.3), y = p.y + ey * Math.max(0, g.t - 0.3), z = p.z + ez * Math.max(0, g.t - 0.3), q = p.vx * g.nx + p.vy * g.ny + p.vz * g.nz;
        this.ev(x, z, "x", p.id, r12(x), r12(y), r12(z), 0, "shell");
        p.id = this.pid = this.pid % 6e4 + 1;
        p.bn = (p.bn ?? 0) + 1;
        p.vx = (p.vx - 2 * q * g.nx) * 0.72;
        p.vy = (p.vy - 2 * q * g.ny) * 0.62;
        p.vz = (p.vz - 2 * q * g.nz) * 0.72;
        p.x = x;
        p.y = y;
        p.z = z;
        this.ev(x, z, "p", p.id, own.id, -1, r12(x), r12(y), r12(z), r12(p.vx), r12(p.vy), r12(p.vz), p.fx, p.grav, 0, 0);
        keep.push(p);
        continue;
      }
      if (h || g.kind || (p.life -= dt) <= 0) {
        const t = h ? h.t : g.t, x = p.x + ex * t, y = p.y + ey * t, z = p.z + ez * t;
        const cr = Math.random() < p.crit;
        if (h) {
          this.damage(h.u, p.dmg * (p.splash > 2 ? 0.7 : 1), p.pen, h.zone, own, { crit: cr, w: p.w, st: p.st, stag: p.fx === "sonic" ? 30 : 0 });
          if (own) own.st.hits++;
        }
        if (g.kind === 3 && !h) this.hurtProp(g.id, p.dmg, p.own);
        if (p.splash > 0.5) this.explode(x, y, z, p.splash, p.dmg * (p.splash > 2 ? 0.55 : 0.2), own, p.fx, p.w, h?.u);
        if (own?.kind === "player") onBoom(this, p, x, y, z, own, h?.u ?? null);
        if (p.fx === "void") this.wells.push({ x, y, z, t: 1.6, own: p.own, r: 24 });
        this.ev(x, z, "x", p.id, r12(x), r12(y), r12(z), p.splash, p.fx);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      keep.push(p);
    }
    this.projs = keep;
  }
  wells = [];
  explode(x, y, z, r, dmg, own, fx, w, skip) {
    for (const v of this.units.values()) {
      if (v.dead || own && v !== own && !this.hostile(own, v)) continue;
      const d = Math.hypot(v.b.x - x, v.b.y + (v.b.tf > 0.5 ? 1.5 : 4) - y, v.b.z - z) - 2.2;
      if (d > r) continue;
      const f = 1 - 0.65 * clamp(d / r, 0, 1);
      this.damage(v, dmg * f * (v === own ? 0.35 : 1), 0.1, y - v.b.y < 2.5 ? Z.legs : Z.torso, own, { splash: true, w, stag: dmg * f * 0.25 });
      if (v !== skip && (!own || v === own || this.fair(own, v))) {
        const l = Math.hypot(v.b.x - x, v.b.z - z) || 1;
        v.b.vx += (v.b.x - x) / l * f * dmg * 0.09;
        v.b.vz += (v.b.z - z) / l * f * dmg * 0.09;
      }
    }
    this.col.propsNear(x, z, r, (i) => {
      const p = this.col.w.props[i];
      if (Math.hypot(p.x - x, p.z - z) < r + PROP[p.k].r && Math.abs(p.y + 2 - y) < r + 6) this.hurtProp(i, dmg * 1.2, own?.id ?? 0);
    });
    for (let i = 0; i < TRAFFIC.length; i++) {
      if (this.traf.has(i)) continue;
      trafficPos(i, worldTime(this.t), car);
      if (Math.hypot(car.x - x, car.y - y, car.z - z) < r + 2) this.wreck(i, own?.id ?? 0);
    }
  }
  hurtProp(i, dmg, own) {
    if (this.col.down[i]) return;
    const p = this.col.w.props[i], d = PROP[p.k], h = (this.propHp.get(i) ?? d.hp) - dmg;
    if (h > 0) {
      this.propHp.set(i, h);
      return;
    }
    this.propHp.delete(i);
    this.col.down[i] = 1;
    this.propUp.set(i, this.t + 9e4);
    this.ev(p.x, p.z, "pd", i);
    this.evAll("pD", i);
    if (d.boom) this.boom.push({ at: this.t + 130, x: p.x, y: p.y + 1.5, z: p.z, r: d.br, d: d.boom, own });
  }
  wreck(i, own) {
    trafficPos(i, worldTime(this.t), car);
    this.traf.set(i, this.t + 6e4);
    this.evAll("tc", i, this.t + 6e4, r12(car.x), r12(car.y), r12(car.z));
    this.boom.push({ at: this.t + 90, x: car.x, y: car.y + 1, z: car.z, r: 7, d: 45, own });
  }
  hitTraffic(o, d, t, dmg, own) {
    const T = worldTime(this.t);
    for (let i = 0; i < TRAFFIC.length; i++) {
      if (this.traf.has(i)) continue;
      trafficPos(i, T, car);
      const x = car.x - o[0], y = car.y + 1 - o[1], z = car.z - o[2], q = x * d[0] + y * d[1] + z * d[2];
      if (q > 0 && q < t && Math.hypot(x - d[0] * q, y - d[1] * q, z - d[2] * q) < 2) {
        const h = (this.propHp.get(-1 - i) ?? 60) - dmg;
        if (h <= 0) {
          this.propHp.delete(-1 - i);
          this.wreck(i, own);
        } else this.propHp.set(-1 - i, h);
        return;
      }
    }
  }
  // ------------------------------------------------------------------ melee, ramming, abilities
  meleeWeapon(u) {
    for (const m of [0, 1]) {
      const w = u.s.weapons[m];
      if (w && (w.kind === "melee" || w.kind === "shield") && u.hp[m === 0 ? Z.armR : Z.armL] > 0) return [w, m];
    }
    return [null, u.hp[Z.armR] > 0 ? 0 : 1];
  }
  startMelee(u, k) {
    const bst = u.b.tf === 1;
    if (u.hp[Z.armR] <= 0 && u.hp[Z.armL] <= 0 && u.kind !== "player") return;
    const [w, m] = this.meleeWeapon(u), rate = 60 / (bst ? 100 : w?.rpm ?? 105) * (u.act > 0 && u.s.ability === "overdrive" ? 0.75 : 1);
    if (w && u.b.energy < w.en && u.kind !== "player") return;
    if (w) u.b.energy = Math.max(0, u.b.energy - w.en);
    if (k === 0) {
      u.combo = u.comboT > 0 ? u.combo % 3 + 1 : 1;
      k = u.combo;
    }
    if (k === 4 && this.finisher(u)) k = 5;
    const dur = rate * (k === 4 ? 1.75 : k === 5 ? 1.9 : k === 6 ? 1.3 : k === 3 ? 1.2 : 1);
    u.mel = { k, t: 0, dur, at: dur * (k === 4 ? 0.55 : 0.4), done: false, w: m };
    if (u.cloak) {
      u.cloak = false;
      u.act = 0;
    }
    u.invuln = 0;
    const f = k === 6 ? 24 : k === 4 ? 10 : 7;
    u.b.vx += Math.sin(u.b.yaw) * f;
    u.b.vz += Math.cos(u.b.yaw) * f;
    this.ev(u.b.x, u.b.z, "m", u.id, k, Math.round(dur * 1e3), w?.fx ?? "fist", m);
  }
  inReach(u, v, reach) {
    const dx = v.b.x - u.b.x, dz = v.b.z - u.b.z, d = Math.hypot(dx, dz);
    return d < reach + 1.2 + (v.scale - 1) * 2 && Math.abs(v.b.y - u.b.y) < 7 * v.scale && Math.abs(wrap(Math.atan2(dx, dz) - u.b.yaw)) < 1.15 + (d < 3.5 ? 1 : 0);
  }
  finisher(u) {
    for (const v of this.units.values()) if (!v.dead && !v.downed && v.stagT > 0 && v.hp[Z.core] < v.max[Z.core] * 0.4 && this.hostile(u, v) && this.inReach(u, v, 8)) return v;
    return null;
  }
  meleeHit(u, k) {
    const [w] = this.meleeWeapon(u), bite = u.b.tf === 1, base = (bite ? 62 + u.s.str * 1.9 : w ? w.dmg * (0.75 + u.s.str / 90) : 45 + u.s.str * 1.1) * u.dmgMul * (u.act > 0 && u.s.ability === "rage" ? 1.6 : 1) * (u.hp[Z.armR] <= 0 && u.hp[Z.armL] <= 0 ? 0.5 : 1), reach = (bite ? 7.4 : w?.reach ?? 5.6) * (bite ? Math.max(0.9, u.scale) : u.scale), mul = [1, 1, 1.1, 1.45, 2, 5, 1.7][k];
    let hit = false;
    const pl = u.kind === "player";
    if (pl) onSwing(this, u, k, w);
    for (const v of [...this.units.values()]) {
      if (v.dead || !this.hostile(u, v) || !this.inReach(u, v, reach) || !this.fair(u, v)) continue;
      hit = true;
      const zone = k === 5 ? Z.core : u.pitch > 0.3 ? Z.head : u.pitch < -0.38 ? Z.legs : [Z.torso, Z.armL, Z.armR, Z.torso][k & 3];
      const l = Math.hypot(v.b.x - u.b.x, v.b.z - u.b.z) || 1, kb = k === 4 || k === 6 ? 17 : k === 3 ? 11 : 4;
      v.b.vx += (v.b.x - u.b.x) / l * kb / v.scale;
      v.b.vz += (v.b.z - u.b.z) / l * kb / v.scale;
      if (pl) onMelee(this, u, v, w, base);
      this.damage(v, base * mul * (pl ? meleeMul(u, v, w) : 1), w?.pen ?? 0.05, zone, u, { melee: true, crit: Math.random() < (w?.crit ?? 0.03) + u.s.crit, w: w?.id ?? "fist", st: w?.st, stag: (bite ? 20 : w?.stagger ?? 14) * (k === 4 ? 2.2 : k === 3 || k === 6 ? 1.5 : 1), pierce: k === 4 || k === 5 });
      if (w?.splash) this.explode(v.b.x, v.b.y + 1, v.b.z, w.splash + 3, base * 0.25, u, "shock", w.id, v);
    }
    if (hit && bite) this.ev(u.b.x, u.b.z, "bt", u.id);
    if (hit) {
      u.ses?.count("melee", 1);
      u.st.hits++;
    }
    u.st.shots++;
    const fx = u.b.x + Math.sin(u.b.yaw) * 4, fz = u.b.z + Math.cos(u.b.yaw) * 4;
    this.col.propsNear(fx, fz, 5, (i) => {
      const p = this.col.w.props[i];
      if (Math.hypot(p.x - fx, p.z - fz) < 5.5 && Math.abs(p.y - u.b.y) < 7) this.hurtProp(i, base * mul, u.id);
    });
  }
  ram(u, sp) {
    const T = worldTime(this.t);
    if (this.n % 2 === 0) for (let i = 0; i < TRAFFIC.length; i++) {
      if (this.traf.has(i)) continue;
      trafficPos(i, T, car);
      if (Math.abs(car.x - u.b.x) < 5 && Math.abs(car.z - u.b.z) < 5 && Math.abs(car.y - u.b.y) < 3) this.wreck(i, u.id);
    }
    if (u.safe) return;
    for (const v of this.units.values()) {
      if (v.dead || !this.hostile(u, v)) continue;
      const d = dist2(v.b.x, v.b.z, u.b.x, u.b.z);
      if (d > 4.6 * v.scale || Math.abs(v.b.y - u.b.y) > 5) continue;
      const k = "r" + v.id, last = u[k] ?? -9;
      if (this.sec - last < 0.8) continue;
      u[k] = this.sec;
      const f = clamp(u.s.mass / 18, 0.6, 1.8);
      this.damage(v, sp * 2.6 * f * u.dmgMul, 0.15, Z.legs, u, { ram: true, stag: sp * 1.1 * f, w: "ram" });
      v.b.vx += u.b.vx * 0.5 * f / v.scale;
      v.b.vz += u.b.vz * 0.5 * f / v.scale;
      v.b.vy = Math.max(v.b.vy, 6);
      v.b.ground = 0;
      u.b.vx *= 0.55;
      u.b.vz *= 0.55;
    }
  }
  ability(u, i) {
    const s = u.s, b = u.b, a = s.ability;
    u.cd = s.abCd;
    u.act = s.abDur;
    this.ev(b.x, b.z, "ab", u.id, a);
    if (a === "pulse") {
      for (const v of this.units.values()) if (this.hostile(u, v) && dist2(v.b.x, v.b.z, b.x, b.z) < 260) {
        v.reveal = s.abDur;
        v.cloak = false;
      }
    } else if (a === "mend") {
      for (const v of this.units.values()) if (!v.dead && !this.hostile(u, v) && dist2(v.b.x, v.b.z, b.x, b.z) < 32) {
        for (let k = 0; k < 7; k++) v.hp[k] = Math.min(v.max[k], v.hp[k] + v.max[k] * 0.28 * Math.min(1.5, s.repair));
        v.shield = Math.min(v.s.shield, v.shield + 90);
        this.ev(v.b.x, v.b.z, "hl", v.id);
      }
    } else if (a === "barrage") {
      const d = dirOf(i.yaw, i.pitch), t = this.lockTarget(u, d[0], d[1], d[2], 320);
      for (let k = 0; k < 6; k++) {
        const o = muzzle(b, i.yaw, 2 + (k & 1), u.scale, u.rig);
        this.launch(u, 2 + (k & 1), o, [d[0] * 55 + (Math.random() - 0.5) * 26, d[1] * 55 + 14 + Math.random() * 12, d[2] * 55 + (Math.random() - 0.5) * 26], { splash: 5, fx: "rocket", id: "barrage", homing: 2.8 }, 46 * u.dmgMul, 0.12, 0.04, t?.id ?? 0);
      }
    } else if (a === "turret") {
      for (const v of this.units.values()) if (v.kind === "turret" && v.owner === u.id) {
        v.dead = true;
        v.gone = 9;
      }
      const t = this.spawnNpc("raider", b.x + Math.sin(b.yaw) * 5, b.z + Math.cos(b.yaw) * 5, { team: u.team, y: b.y });
      t.kind = "turret";
      t.owner = u.id;
      t.name = "Sentry";
      t.brain = null;
      t.bleed = s.abDur;
      t.dmgMul = 0.55;
      t.s.weapons[0] = { ...t.s.weapons[0], spread: 1.2 };
    } else if (a === "firestorm") {
      b.vy = Math.max(b.vy, 4);
    } else if (a === "frost") {
      this.ev(b.x, b.z, "nv", u.id, "frost", 24);
      for (const v of this.foes(u, 24)) {
        this.damage(v, 48 * u.dmgMul, 0.3, Z.legs, u, { w: "frost", st: "chill" });
        if (!v.brain?.def.boss) v.b.root = Math.max(v.b.root, 1.3);
      }
    } else if (a === "slam") {
      b.vy = 15;
      b.ground = 0;
      this.later.push({ at: this.t + 520, f: () => {
        if (u.dead) return;
        this.ev(b.x, b.z, "nv", u.id, "slam", 18);
        this.ev(b.x, b.z, "x", 0, r12(b.x), r12(b.y + 0.5), r12(b.z), 9, "shock");
        for (const v of this.foes(u, 18)) {
          this.damage(v, 115 * u.dmgMul * (1 + u.s.str / 120), 0.25, Z.legs, u, { w: "slam", stag: 100 });
          v.b.vy = Math.max(v.b.vy, 10);
          v.b.ground = 0;
        }
        this.col.propsNear(b.x, b.z, 14, (q) => {
          const p = this.col.w.props[q];
          if (Math.hypot(p.x - b.x, p.z - b.z) < 14) this.hurtProp(q, 140, u.id);
        });
      } });
    } else if (a === "blink") {
      const sn = Math.sin(i.yaw), cs = Math.cos(i.yaw), x0 = b.x, z0 = b.z;
      let n = 0;
      while (n < 26 && !this.col.blocked(x0 + sn * (n + 1), z0 + cs * (n + 1), b.y, RADIUS, b.tf > 0.5 ? 3 : 8, 1.7)) n++;
      b.x = x0 + sn * n;
      b.z = z0 + cs * n;
      b.y = Math.max(b.y, this.col.floor(b.x, b.z, b.y, 2));
      u.invuln = Math.max(u.invuln, 0.5);
      this.ev(x0, z0, "bk", u.id, r12(x0), r12(b.y), r12(z0), r12(b.x), r12(b.z));
    } else if (a === "drones") {
      for (const v of this.units.values()) if (v.kind === "turret" && v.owner === u.id) {
        v.dead = true;
        v.gone = 9;
      }
      for (const q of [0, 1]) {
        const t = this.spawnNpc("dronelet", b.x, b.z, { team: u.team, y: b.y + 9 });
        t.kind = "turret";
        t.owner = u.id;
        t.name = "Drone";
        t.brain = null;
        t.bleed = s.abDur;
        t.dmgMul = 0.5;
        t.slot = q;
        t.b.veh = 1;
        t.b.tf = 1;
        t.def = "dronelet";
      }
    } else if (a === "airstrike") {
      const p = this.aimPoint(u, i, 220, 0);
      this.ev(p[0], p[2], "as", r12(p[0]), r12(p[1]), r12(p[2]));
      for (let k = 0; k < 9; k++) {
        const x = p[0] + (Math.random() - 0.5) * 24, z = p[2] + (Math.random() - 0.5) * 24;
        this.launch(u, 2, [x, p[1] + 95 + k * 20, z], [0, -95, 0], { splash: 8, fx: "rocket", id: "airstrike" }, 105 * u.dmgMul, 0.2, 0.05, 0);
      }
    } else if (a === "emp") {
      this.ev(b.x, b.z, "nv", u.id, "emp", 32);
      for (const v of this.foes(u, 32)) {
        v.shield = 0;
        v.off = v.brain?.def.boss ? 1.2 : 3.5;
        v.shock = 3.5;
        v.cloak = false;
        this.damage(v, 24 * u.dmgMul, 0.8, Z.torso, u, { w: "emp" });
      }
      for (const p of this.projs) if (p.own !== u.id && Math.hypot(p.x - b.x, p.z - b.z) < 32) p.life = 0;
    } else if (a === "dome") u.dome = s.abDur;
    else if (a === "updraft") {
      b.vy = 26;
      b.ground = 0;
      b.air = 0.3;
      b.free = s.abDur;
    } else if (a === "cloak") u.cloak = true;
    else if (a === "well") {
      const p = this.aimPoint(u, i, 120, 0);
      this.wells.push({ x: p[0], y: p[1], z: p[2], t: s.abDur, own: u.id, r: 26 });
      this.ev(p[0], p[2], "gw", r12(p[0]), r12(p[1]), r12(p[2]), s.abDur);
    }
  }
  foes(u, r) {
    return [...this.units.values()].filter((v) => !v.dead && this.hostile(u, v) && this.fair(u, v) && Math.hypot(v.b.x - u.b.x, v.b.z - u.b.z) < r + 2 && Math.abs(v.b.y - u.b.y) < 14);
  }
  later = [];
  turret(u) {
    if (u.def === "dronelet") {
      const o = this.units.get(u.owner);
      if (!o || o.dead) u.bleed = 0;
      else {
        const a = this.sec * 1.5 + u.slot * Math.PI;
        u.b.x += (o.b.x + Math.cos(a) * 6 - u.b.x) * 0.2;
        u.b.z += (o.b.z + Math.sin(a) * 6 - u.b.z) * 0.2;
        u.b.y += (o.b.y + 10 + Math.sin(a * 2) - u.b.y) * 0.2;
        u.b.vx = u.b.vy = u.b.vz = 0;
        u.b.energy = 99;
      }
    }
    if ((u.bleed -= TICK) <= 0) {
      u.dead = true;
      u.gone = 5;
      return NOIN;
    }
    let best = null, bd = 130;
    for (const v of this.units.values()) {
      if (v.dead || v.cloak || !this.hostile(u, v) || v.owner === u.owner && u.owner) continue;
      const d = dist2(v.b.x, v.b.z, u.b.x, u.b.z);
      if (d < bd && this.col.los(u.b.x, u.b.y + 6, u.b.z, v.b.x, v.b.y + 4, v.b.z)) {
        bd = d;
        best = v;
      }
    }
    if (!best) return { ...NOIN, yaw: u.b.yaw };
    const p = pivot(u.b, u.b.yaw, 1, u.rig), dx = best.b.x - p[0], dy = best.b.y + 4.5 * (best.b.tf > 0.5 ? 0.35 : 1) - p[1], dz = best.b.z - p[2];
    return { seq: 0, b: B.fireR, yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), rt: 0 };
  }
  // ------------------------------------------------------------------ damage model
  damage(v, amt, pen, zone, src, o) {
    const toy = v.kind === "dummy";
    if (v.dead || v.invuln > 0 || v.safe && !toy || src && src !== v && !this.hostile(src, v)) return;
    if (src && src.safe && !toy) return;
    let fl = 0;
    if (o.crit) {
      amt *= 1.65;
      fl |= 1;
    }
    if (zone === Z.head) amt *= 1.35;
    amt *= v.takeMul;
    if (v.stone > 0) {
      if (src && src !== v && !src.stone) {
        const q = Math.min(120, amt * 0.5);
        amt = 0;
        this.damage(src, q, 0.5, Z.torso, v, { w: "super" });
      }
      return;
    }
    if (v.act > 0 && v.s.ability === "bastion") amt *= 0.45;
    if (src && !o.melee) {
      for (const g of this.units.values()) if (g.dome > 0 && !this.hostile(g, v) && dist2(g.b.x, g.b.z, v.b.x, v.b.z) < 13) {
        if (dist2(g.b.x, g.b.z, src.b.x, src.b.z) > 13) {
          amt *= 0.2;
          fl |= 8;
        }
        break;
      }
    }
    if (o.st === "burn") {
      v.burn = 4;
      v.burnBy = src?.id ?? 0;
      v.chill = 0;
    } else if (o.st === "chill") {
      v.chill = 2.6;
      v.burn = 0;
    } else if (o.st === "shock") v.shock = 2;
    if (v.blocking && src) {
      const a = Math.abs(wrap(Math.atan2(src.b.x - v.b.x, src.b.z - v.b.z) - v.b.yaw));
      if (a < 1.2) {
        if (o.melee && v.clock - v.blockT < 0.28 && !src.brain?.def.boss) {
          src.stagT = 1.3;
          src.b.root = 1.3;
          src.stag = 0;
          this.ev(v.b.x, v.b.z, "pr", v.id, src.id);
          return;
        }
        const hasS = v.s.weapons.some((w) => w?.kind === "shield");
        let red = (o.melee ? 0.7 : 0.25) + (hasS ? 0.3 : 0) + v.s.block;
        if (o.pierce) red *= 0.5;
        amt *= 1 - Math.min(0.92, red);
        v.b.energy = Math.max(0, v.b.energy - amt * 0.08);
        fl |= 8;
      }
    }
    v.hurtAt = this.sec;
    v.repairing = false;
    if (v.cloak) {
      v.reveal = 1;
    }
    let left = amt;
    if (v.shield > 0) {
      const e = /w_(erifle|laser|plasma|arc|dual)/.test(o.w ?? "") ? 1.15 : 1, q = Math.min(v.shield, left * e);
      v.shield -= q;
      left -= q / e;
      fl |= 2;
    }
    if (left > 0) {
      const veh = v.b.tf > 0.5 ? v.s.veh.armor : 0;
      left *= 1 - resist(v.s.armor + veh) * (1 - pen);
      let core = 0;
      if (zone === Z.core) core = left;
      else {
        const was = v.hp[zone], take = Math.min(was, left);
        v.hp[zone] = was - take;
        core = (left - take) * 0.65 + (zone === Z.torso ? take * 0.35 : take * 0.08);
        if (was > 0 && v.hp[zone] <= 0) {
          this.ev(v.b.x, v.b.z, "zb", v.id, zone);
          if (src && src !== v) {
            src.st.parts++;
            src.ses?.count("parts", 1);
          }
          if (zone === Z.back && flying(v.b, v.s)) v.b.vy = -10;
        }
      }
      v.hp[Z.core] -= core;
      if (o.stag) {
        v.stag += o.stag / v.scale / v.scale;
        if (v.stag >= 100 && v.stagT <= 0) {
          v.stagT = 1.4;
          v.b.root = 1.4;
          v.stag = 0;
          v.mel = null;
          this.ev(v.b.x, v.b.z, "sg", v.id);
        }
      }
    }
    v.st.taken += amt;
    if (src && src !== v) {
      const h = src.owner ? this.units.get(src.owner) : src;
      if (h && h.act > 0 && h.s.ability === "leech" && !h.dead) {
        let g = amt * 0.3;
        for (let k = 6; k >= 0 && g > 0; k--) {
          const q = Math.min(g, h.max[k] - h.hp[k]);
          if (q > 0) {
            h.hp[k] += q;
            g -= q;
          }
        }
      }
      const s = src.owner ? this.units.get(src.owner) ?? src : src;
      s.st.dmg += amt;
      if (s.kind === "player" && o.w !== "super") s.sup = Math.min(1, s.sup + amt / 2600);
      const w = o.w ?? "?";
      s.st.byW[w] = (s.st.byW[w] ?? 0) + amt;
      v.lastBy.set(s.id, this.sec);
      this.evTo(s.id, "h", v.id, Math.round(amt), zone, fl | (v.hp[Z.core] <= 0 ? 4 : 0), r12(v.b.x), r12(v.b.y + 5 * v.scale * (v.b.tf > 0.5 ? 0.5 : 1)), r12(v.b.z));
      if (v.brain) v.brain.alert(s.id, amt);
    }
    if (v.ses) this.evTo(v.id, "d", Math.round(amt), src ? r12(src.b.x) : 0, src ? r12(src.b.z) : 0, zone, src ? 1 : 0);
    if (v.hp[Z.core] <= 0) {
      if (!v.downed && this.mode.canDown(v)) {
        v.downed = true;
        v.hp[Z.core] = v.max[Z.core] * 0.3;
        v.bleed = 30;
        v.revive = 0;
        v.invuln = 1;
        v.b.veh = 0;
        v.mel = null;
        this.evAll("dn", v.id, src?.id ?? 0);
      } else this.kill(v, src, o.w ?? "");
    }
  }
  kill(v, src, w) {
    if (v.dead) return;
    v.dead = true;
    v.downed = false;
    v.gone = 0;
    v.hp[Z.core] = 0;
    v.mel = null;
    v.cloak = false;
    v.act = 0;
    v.st.deaths++;
    if (src?.owner) src = this.units.get(src.owner) ?? src;
    if (src === v) src = null;
    if (!src) {
      let best = 8;
      for (const [id, at] of v.lastBy) if (this.sec - at < best) {
        best = this.sec - at;
        src = this.units.get(id) ?? null;
      }
    }
    if (src) src.st.kills++;
    this.evAll("k", src?.id ?? 0, v.id, w, src ? src.name : "", v.name, src?.def ?? "", v.def);
    v.ses?.count("deaths", 1);
    this.mode.kill(v, src);
  }
  reviving(u, dt) {
    for (const v of this.units.values()) if (v.downed && !v.dead && v !== u && !this.hostile(u, v) && dist2(v.b.x, v.b.z, u.b.x, u.b.z) < 9) {
      v.revive += dt * u.s.repair / 3.5;
      v.bleed += dt;
      if (v.revive >= 1) {
        v.downed = false;
        v.revive = 0;
        v.hp[Z.core] = v.max[Z.core] * 0.5;
        for (let k = 0; k < 6; k++) v.hp[k] = Math.max(v.hp[k], v.max[k] * 0.35);
        v.invuln = 1.5;
        this.evAll("rv", v.id, u.id);
      }
      return;
    }
  }
  respawn(u, x, z, yaw = 0, y) {
    u.dead = u.downed = false;
    u.heal();
    const f = y ?? this.col.floor(x, z, terrainY(x, z), 2);
    Object.assign(u.b, { x, y: f, z, vx: 0, vy: 0, vz: 0, yaw, veh: 0, tf: 0, root: 0, free: 0, ground: 1 });
    u.invuln = 3;
    u.safe = this.mode.safeAt(x, z);
    u.lastBy.clear();
    u.cd = 0;
    u.hist.fill(0);
    this.evAll("rs", u.id, x, z);
  }
  // ------------------------------------------------------------------ world state
  stepWorld(P2) {
    if (this.later.length) {
      const L2 = this.later.filter((l) => l.at <= this.t);
      this.later = this.later.filter((l) => l.at > this.t);
      for (const l of L2) l.f();
    }
    if (this.n % 15 === 0) {
      for (const u of this.units.values()) if (u.act > 0 && !u.dead && u.s.ability === "firestorm") {
        this.ev(u.b.x, u.b.z, "nv", u.id, "fire", 15);
        for (const v of this.foes(u, 15)) this.damage(v, 24 * u.dmgMul, 0.3, Z.torso, u, { w: "firestorm", st: "burn" });
      }
    }
    stepPools(this, TICK);
    if (this.pets.length) {
      this.pets = this.pets.filter((p) => {
        const v = this.units.get(p.id), o = this.units.get(p.own);
        if (!v || v.dead) return false;
        if (this.t > p.until || !o || o.dead) {
          v.dead = true;
          v.gone = 4;
          this.ev(v.b.x, v.b.z, "sp", p.own, "dheeb", "wolf", r12(v.b.x), r12(v.b.y), r12(v.b.z), 5, 0);
          return false;
        }
        if (v.brain) {
          v.brain.hx = o.b.x;
          v.brain.hz = o.b.z;
        }
        return true;
      });
    }
    if (this.boom.length) {
      const now = this.boom.filter((b) => b.at <= this.t);
      this.boom = this.boom.filter((b) => b.at > this.t);
      for (const b of now) {
        this.ev(b.x, b.z, "x", 0, r12(b.x), r12(b.y), r12(b.z), b.r, "fuel");
        this.explode(b.x, b.y, b.z, b.r, b.d, this.units.get(b.own) ?? null, "fuel", "fuel");
      }
    }
    for (const w of this.wells) {
      w.t -= TICK;
      const o = this.units.get(w.own);
      for (const v of this.units.values()) {
        if (v.dead || o && !this.hostile(o, v)) continue;
        const dx = w.x - v.b.x, dz = w.z - v.b.z, d = Math.hypot(dx, dz);
        if (d < w.r && d > 1) {
          const k = 60 * TICK / v.scale;
          v.b.vx += dx / d * k;
          v.b.vz += dz / d * k;
          if (this.n % 10 === 0) this.damage(v, 9, 0.5, Z.legs, o ?? null, { w: "well" });
        }
      }
    }
    this.wells = this.wells.filter((w) => w.t > 0);
    if (this.n % 30 === 0) {
      for (const [i, at] of this.propUp) if (at < this.t && !P2.some((p) => dist2(p.b.x, p.b.z, this.col.w.props[i].x, this.col.w.props[i].z) < 30)) {
        this.propUp.delete(i);
        this.col.down[i] = 0;
        this.evAll("pu", i);
      }
      for (const [i, at] of this.traf) if (at < this.t) this.traf.delete(i);
      const L2 = [...this.units.values()].filter((u) => !u.dead);
      for (const a of L2) for (const b of L2) if (a.id < b.id && a.kind !== "player" && b.kind !== "player") {
        const d = dist2(a.b.x, a.b.z, b.b.x, b.b.z);
        if (d < RADIUS * 2 && d > 0.01) {
          a.b.vx += (a.b.x - b.b.x) / d * 6;
          a.b.vz += (a.b.z - b.b.z) / d * 6;
        }
      }
    }
    for (const u of P2) if (!u.dead) {
      for (const p of this.picks.values()) if (dist2(p.x, p.z, u.b.x, u.b.z) < 4.5 && Math.abs(p.y - u.b.y) < 6) this.mode.pickup(u, p);
    }
  }
  addPick(k, x, y, z, tier = 0, item) {
    const p = { id: this.nextId(), k, x: r12(x), y: r12(y), z: r12(z), tier, item, at: this.t };
    this.picks.set(p.id, p);
    this.evAll("P+", p);
    return p;
  }
  delPick(p, by = 0) {
    if (this.picks.delete(p.id)) this.evAll("P-", p.id, by);
  }
  // ------------------------------------------------------------------ replication (interest-managed)
  snap(u) {
    const b = u.b;
    let f = 0;
    if (b.ground) f |= FL.ground;
    if (u.jet) f |= FL.jet;
    if (u.btn & B.sprint && Math.hypot(b.vx, b.vz) > 4) f |= FL.boost;
    if (u.blocking) f |= FL.block;
    if (u.cloak) f |= FL.cloak;
    if (u.dead) f |= FL.dead;
    if (u.downed) f |= FL.down;
    if (u.btn & (B.aim | B.fireR | B.fireL | B.fireS)) f |= FL.aim;
    if (u.stagT > 0) f |= FL.stag;
    if (u.reveal > 0) f |= FL.reveal;
    if (u.climb) f |= FL.climb;
    if (u.act > 0) f |= FL.buff;
    if (u.safe) f |= FL.safe;
    if (u.repairing) f |= FL.repair;
    if (u.invuln > 0) f |= FL.invuln;
    if (u.burn > 0) f |= FL.burn;
    if (u.chill > 0) f |= FL.chill;
    if (u.shock > 0) f |= FL.shock;
    if (u.dome > 0) f |= FL.dome;
    if (u.off > 0) f |= FL.off;
    return { id: u.id, x: b.x, y: b.y, z: b.z, yaw: b.yaw, aim: u.aimYaw, pitch: u.pitch, tf: b.tf, veh: b.veh, fl: f, hp: u.hp.map((h, i) => h / u.max[i]), shield: u.s.shield ? u.shield / u.s.shield : 0, an: u.mel?.k ?? 0, ap: u.mel ? u.mel.t / u.mel.dur : 0 };
  }
  replicate() {
    const snaps = /* @__PURE__ */ new Map();
    for (const u of this.units.values()) snaps.set(u.id, this.snap(u));
    const evq = this.evq;
    this.evq = [];
    for (const u of this.units.values()) {
      const S2 = u.ses;
      if (!S2 || !S2.conn) continue;
      const stale = u.starve > 90 && this.n % 30 !== 0;
      const cam = u.dead && u.spec ? this.units.get(u.spec) ?? u : u, cx = cam.b.x, cz = cam.b.z, vis = [];
      for (const v of this.units.values()) {
        if (v === u) continue;
        const d = dist2(v.b.x, v.b.z, cx, cz), foe = this.hostile(u, v);
        if (foe && v.cloak && v.reveal <= 0 && d > 16) continue;
        if (foe && d > 620) continue;
        vis.push([foe ? d : d * 0.2, v]);
      }
      vis.sort((a, b) => a[0] - b[0]);
      vis.length = Math.min(vis.length, 40);
      const fresh = [];
      for (const [, v] of [[0, u], ...vis]) if (S2.known.get(v.id) !== v.look) {
        S2.known.set(v.id, v.look);
        fresh.push({ id: v.id, k: v.kind, n: v.name, hero: v.look.hero, look: v.look, team: v.team, sc: v.scale, def: v.def, own: v.owner, lv: v.ses?.level() ?? 0, r: v.s.rating });
      }
      if (fresh.length) S2.send({ t: "u", u: fresh });
      const E = [];
      for (const e of evq) if (e.to ? e.to === u.id : Number.isNaN(e.x) || dist2(e.x, e.z, cx, cz) < 480) E.push(e.e);
      if (E.length) S2.send({ t: "e", e: E });
      if (!stale) S2.conn.send(encodeSnap(this.t, { body: u.b, ack: u.ack, w: u.w.map((w, k) => ({ ammo: w.ammo, heat: w.hot ? 1 : Math.min(0.99, w.heat), rel: w.rel > 0 ? clamp(w.rel / (u.s.weapons[k]?.reload || 1), 0.01, 1) : 0 })), cd: u.cd / u.s.abCd, act: u.act / (u.s.abDur || 1), stag: u.stag / 100, sup: u.sup }, [snaps.get(u.id), ...vis.map((v) => snaps.get(v[1].id))]));
    }
  }
};
var jam = (w) => Math.max(0, Math.min(0.35, 13 / w.dur - 0.05));
var r12 = (v) => Math.round(v * 10) / 10;

// server/modes.ts
var Mode = class {
  room;
  zone = null;
  init() {
  }
  join(_u) {
  }
  leave(_u) {
  }
  sync(_u) {
  }
  tick(_dt) {
  }
  kill(_v, _k) {
  }
  use(_u) {
  }
  pickup(_u, _p) {
  }
  info() {
    return {};
  }
  hostile(a, b) {
    return a.team !== b.team;
  }
  safeAt(_x, _z) {
    return false;
  }
  canDown(_u) {
    return false;
  }
  /** Rewards for destroying an NPC go to everyone who damaged it. */
  npcReward(v, k) {
    const d = NPCS[v.def];
    if (!d) return;
    for (const [id, at] of v.lastBy) {
      const u = this.room.units.get(id);
      if (!u?.ses || this.room.sec - at > 40) continue;
      const f = u === k ? 1 : 0.7;
      u.ses.reward({ xp: d.xp * f, cr: d.cr * f, al: d.al * f, cy: d.boss ? 4 : 0 }, "npc");
      u.ses.count("npc", 1);
      if (d.boss) {
        u.ses.count("bosses", 1);
        u.ses.drop(randomWeapon(3 + (Math.random() < 0.35 ? 1 : 0)));
      } else if (Math.random() < 0.05 + d.skill * 0.03) u.ses.drop(randomWeapon(Math.min(3, d.skill + (Math.random() < 0.3 ? 1 : 0))));
    }
  }
};
var wid = 0;
function randomWeapon(rar) {
  const lv = 3 + rar * 3, pool2 = WEAPON_LIST.filter((w) => w.lvl <= lv), b = pool2[Math.floor(Math.random() * pool2.length)], mods = {};
  const sl = slotsFor(b).slice().sort(() => Math.random() - 0.5).slice(0, Math.min(rar + 1, RAR_SOCKETS[rar]));
  for (const s of sl) {
    const o = WMODS_BY[s];
    mods[s] = o[Math.floor(Math.random() * o.length)].id;
  }
  return { uid: "l" + Date.now().toString(36) + (wid++).toString(36), base: b.id, rar, mods };
}
var FreeRoam = class extends Mode {
  constructor(coop = false) {
    super();
    this.coop = coop;
  }
  coop;
  kind = "roam";
  ms = MISSIONS.map((def) => ({ def, st: "idle", t: 0, wave: 0, left: 0, units: [], ally: 0, done: 0, who: /* @__PURE__ */ new Set() }));
  camps = [];
  event = null;
  evT = 150;
  evN = 0;
  gid = 1;
  init() {
    const w = this.room.col.w;
    this.camps = w.camps.map(() => ({ units: [], at: 0 }));
    for (const n of w.nodes) this.node(n.x, n.y, n.z, n.tier);
    for (let i = 0; i < 4; i++) this.toy(i);
  }
  /** Practice robots around the plaza: every attack button does something from the very first second, and hitting them is harmless fun. */
  toys = [];
  toy(i) {
    const a = i * Math.PI / 2 + Math.PI / 4, [x, z] = this.freeSpot(HUB.x + Math.sin(a) * 33, HUB.z + Math.cos(a) * 33), u = this.room.spawnNpc(["raider", "scrapper", "lancer", "bulwark"][i], x, z, {});
    u.kind = "dummy";
    u.brain = null;
    u.b.yaw = Math.atan2(HUB.x - x, HUB.z - z);
    u.max = u.max.map((m) => m * 0.7);
    u.hp = [...u.max];
    this.toys[i] = u.id;
  }
  node(x, y, z, tier) {
    this.room.addPick("node", x, y, z, tier);
  }
  join(u) {
    const a = Math.random() * 6.28;
    this.room.respawn(u, HUB.x + Math.sin(a) * 22, HUB.z + Math.cos(a) * 22, a);
    u.invuln = 1;
  }
  safeAt(x, z) {
    return dist2(x, z, HUB.x, HUB.z) < HUB.r;
  }
  hostile(a, b) {
    const oa = a.owner ? this.room.units.get(a.owner) ?? a : a, ob = b.owner ? this.room.units.get(b.owner) ?? b : b;
    if (oa === ob) return false;
    const pa = oa.kind === "player", pb = ob.kind === "player";
    if (pa && pb) return !this.coop && !oa.peace && !ob.peace && !(oa.ses && ob.ses && oa.ses.party && oa.ses.party === ob.ses.party);
    if (oa.kind === "ally" || ob.kind === "ally") return !(pa || pb) && oa.kind !== ob.kind;
    return pa !== pb;
  }
  sync(u) {
    u.ses?.send({ t: "ms", m: this.ms.map((m) => this.pub(m)), ev: this.event });
  }
  pub(m) {
    const v = m.ally ? this.room.units.get(m.ally) : null;
    return { id: m.def.id, st: m.st, t: Math.round(m.t), wave: m.wave, left: m.left, done: m.done, nx: m.def.pts && m.def.kind === "race" ? m.def.pts[Math.min(m.wave, m.def.pts.length - 1)] : null, sp: m.def.kind === "rescue" ? m.units.map((i) => this.room.units.get(i)).filter((u) => u && u.kind === "ally" && u.downed).map((u) => [Math.round(u.b.x), Math.round(u.b.z)]) : null, ax: v?.b.x, az: v?.b.z, ah: v ? v.hp[6] / v.max[6] : 0 };
  }
  cast(m) {
    for (const u of this.room.players()) u.ses?.send({ t: "ms1", m: this.pub(m) });
  }
  use(u) {
    if (u.dead) return;
    for (const m of this.ms) if (m.st === "idle" && dist2(u.b.x, u.b.z, m.def.x, m.def.z) < 18) {
      this.start(m, u);
      return;
    }
  }
  /** Fast travel to a mission from the menu or the mission list: starts it, or joins one that is running. */
  go(id, u) {
    const m = this.ms.find((x2) => x2.def.id === id);
    if (!m) return -1;
    if (m.st === "cool") return Math.ceil(m.t);
    const on = m.st === "on", v = m.ally ? this.room.units.get(m.ally) : null, [x, z] = this.freeSpot(on && v ? v.b.x + 8 : m.def.x + 3, on && v ? v.b.z + 8 : m.def.z), f = m.def.pts?.[0] ?? [m.def.tx ?? m.def.x, m.def.tz ?? m.def.z + 50];
    this.room.respawn(u, x, z, Math.atan2(f[0] - x, f[1] - z));
    if (on) {
      m.who.add(u.id);
      this.cast(m);
    } else this.start(m, u);
    return 0;
  }
  spawnAround(m, x, z, n, r) {
    const g = this.gid++, k = 1 + (Math.max(1, m.who.size) - 1) * 0.35;
    const pool2 = m.def.kind === "boss" ? m.def.npcs.slice(1) : m.def.npcs;
    if (!pool2.length) return;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28 + Math.random(), [px, pz] = this.freeSpot(x + Math.cos(a) * r, z + Math.sin(a) * r);
      const def = pool2[(i + m.wave) % pool2.length], u = this.room.spawnNpc(def, px, pz, { lvl: k * (0.75 + m.def.diff * 0.2), leash: 160, group: g });
      u.brain.hx = x;
      u.brain.hz = z;
      m.units.push(u.id);
    }
  }
  freeSpot(x, z) {
    for (let k = 0; k < 24; k++) {
      const a = k * 2.4, r = k * 2.2, px = clamp(x + Math.cos(a) * r, -940, 940), pz = clamp(z + Math.sin(a) * r, -940, 940), y = this.room.col.floor(px, pz, terrainY(px, pz), 1);
      if (!this.room.col.blocked(px, pz, y, 2.6, 8, 1.2)) return [px, pz];
    }
    return [x, z];
  }
  start(m, u) {
    const d = m.def, R2 = this.room;
    m.st = "on";
    m.t = d.time;
    m.wave = 0;
    m.done = 0;
    m.units = [];
    m.ally = 0;
    m.who = /* @__PURE__ */ new Set([u.id]);
    for (const v of R2.players()) if (dist2(v.b.x, v.b.z, d.x, d.z) < 150 || u.ses?.party && v.ses?.party === u.ses.party) m.who.add(v.id);
    R2.evAll("mi", d.id, "start", u.name);
    if (d.kind === "defend") {
      const t = R2.spawnNpc("hauler", d.x, d.z, { team: 1 });
      t.kind = "ally";
      t.name = "Relay";
      t.brain = null;
      m.ally = t.id;
      m.left = d.n1;
    } else if (d.kind === "convoy") {
      for (let i = 0; i < d.n1; i++) {
        const v = R2.spawnNpc("hauler", d.x, d.z - i * 26, { veh: true, leash: 9999 });
        v.b.yaw = 0;
        v.brain.yaw = 0;
        v.brain.path = [{ x: d.x, z: 385 }, { x: d.x, z: 495 }, { x: -385, z: 495 }, { x: -385, z: 55 }, { x: -495, z: 55 }, { x: -600, z: 0 }];
        v.s.veh.top = 21;
        m.units.push(v.id);
      }
      m.left = d.n1;
      this.spawnAround(m, d.x + 12, d.z + 20, 2, 10);
    } else if (d.kind === "escort") {
      const t = R2.spawnNpc("hauler", d.x, d.z + 6, { team: 1, veh: true });
      t.kind = "ally";
      t.name = "Transport";
      t.b.yaw = 0;
      t.brain.yaw = 0;
      t.brain.path = d.pts ? d.pts.map(([x, z]) => ({ x, z })) : [{ x: 55, z: 400 }, { x: 55, z: 500 }, { x: 40, z: 570 }, { x: d.tx, z: d.tz }];
      if (d.pts) {
        t.b.yaw = t.brain.yaw = Math.PI;
      }
      t.s.veh.top = 13;
      m.ally = t.id;
      m.left = 1;
      this.spawnAround(m, d.x, d.z + (d.pts ? -90 : 90), 3, 16);
    } else if (d.kind === "collect") {
      m.left = d.n1;
      this.spawnAround(m, d.x, d.z - 40, 5, 22);
      for (let i = 0; i < d.n1; i++) {
        const [x, z] = this.freeSpot(d.x + Math.cos(i * 1.7) * 60, d.z - 40 + Math.sin(i * 1.7) * 60);
        R2.addPick("data", x, R2.col.floor(x, z, terrainY(x, z), 1), z, 2, d.id);
      }
    } else if (d.kind === "hunt") {
      m.left = d.n1;
      this.spawnAround(m, d.x, d.z, 4, 55);
    } else if (d.kind === "reach") {
      m.left = 1;
      const g = d.tx, h = d.tz;
      for (const [x, z, y] of [[-815, 585, -14], [-765, 615, -14], [-812, 616, -14]]) m.units.push(R2.spawnNpc(d.npcs[m.units.length % 2], x, z, { y, leash: 45, group: 77 }).id);
      void g;
      void h;
    } else if (d.kind === "race") {
      m.left = d.pts.length;
    } else if (d.kind === "rescue") {
      m.left = d.n1;
      for (let i = 0; i < d.n1; i++) {
        const a = i * 1.6 + 0.6, [x, z] = this.freeSpot(d.x + Math.cos(a) * 62, d.z + Math.sin(a) * 62), t = R2.spawnNpc("mender", x, z, { team: 1 });
        t.kind = "ally";
        t.name = "Worker";
        t.brain = null;
        t.downed = true;
        t.bleed = 1e9;
        t.invuln = 1e9;
        m.units.push(t.id);
      }
      this.spawnAround(m, d.x, d.z, 5, 55);
    } else if (d.kind === "boss") {
      m.left = 1;
      const [bx, bz] = this.freeSpot(d.x + (d.x < -500 ? -60 : 0), d.z + (d.x < -500 ? 0 : d.z < 0 ? -55 : 60));
      const b = R2.spawnNpc(d.boss, bx, bz, { lvl: 0.8 + 0.4 * m.who.size, leash: 170, group: 88 });
      m.units.push(b.id);
      this.spawnAround(m, bx, bz, 2, 24);
    }
    this.cast(m);
  }
  end(m, ok) {
    const d = m.def, R2 = this.room;
    m.st = "cool";
    m.t = ok ? 30 : 8;
    for (const id of m.units) {
      const v = R2.units.get(id);
      if (v && !v.dead) {
        v.dead = true;
        v.gone = 4;
      }
    }
    if (m.ally) {
      const v = R2.units.get(m.ally);
      if (v) {
        v.dead = true;
        v.gone = 3;
      }
    }
    for (const p of [...R2.picks.values()]) if (p.k === "data" && p.item === d.id) R2.delPick(p);
    if (ok) for (const id of m.who) {
      const u = R2.units.get(id);
      if (!u?.ses) continue;
      u.ses.reward({ xp: d.xp, cr: d.cr, al: d.al, cy: d.cy }, "mission");
      u.ses.count("m_" + d.id, 1);
      u.ses.count("missions", 1);
      if (d.kind === "race") u.ses.count("races", 1);
      if (d.diff > 1 || Math.random() < 0.4) u.ses.drop(randomWeapon(clamp(d.diff - 1 + (Math.random() < 0.4 ? 1 : 0), 0, 4)));
    }
    R2.evAll("mi", d.id, ok ? "win" : "fail", "");
    this.cast(m);
  }
  kill(v, k) {
    if (v.kind === "npc") {
      this.npcReward(v, k);
      if (Math.random() < 0.4) this.room.addPick(Math.random() < 0.6 ? "repair" : "alloy", v.b.x, v.b.y, v.b.z, 0);
      for (const m of this.ms) if (m.st === "on" && m.units.includes(v.id)) {
        if (m.def.kind === "hunt" || m.def.kind === "convoy" && v.def === "hauler" || m.def.kind === "boss" && v.def === m.def.boss) {
          m.left--;
          m.done++;
          this.cast(m);
        }
      }
      if (this.event && this.event.boss === v.id) {
        this.room.evAll("we", "end");
        this.event = null;
      }
    } else if (v.kind === "player") {
      v.respawn = 5;
      if (k?.ses && k !== v) {
        k.ses.reward({ xp: 70, cr: 80, al: 8 }, "kill");
        k.ses.count("kills", 1);
      }
    }
  }
  pickup(u, p) {
    const S2 = u.ses, R2 = this.room;
    if (!S2) return;
    if (p.k === "node") {
      const al = [8, 16, 30, 60][p.tier];
      S2.reward({ xp: 10 + p.tier * 8, cr: 12 + p.tier * 14, al, cy: p.tier === 3 ? 1 : 0 }, "node");
      S2.count("nodes", 1);
      R2.delPick(p, u.id);
      this.back.push({ at: R2.sec + 100 + p.tier * 60, x: p.x, y: p.y, z: p.z, tier: p.tier });
    } else if (p.k === "data") {
      const m = this.ms.find((m2) => m2.def.id === p.item);
      R2.delPick(p, u.id);
      if (m && m.st === "on") {
        m.who.add(u.id);
        m.left--;
        m.done++;
        this.cast(m);
      }
    } else if (p.k === "repair") {
      if (u.hp.every((h, i) => h >= u.max[i])) return;
      for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * 0.3);
      R2.delPick(p, u.id);
      R2.ev(u.b.x, u.b.z, "hl", u.id);
    } else if (p.k === "alloy") {
      S2.reward({ xp: 0, cr: 0, al: 12 }, "node");
      R2.delPick(p, u.id);
    }
  }
  back = [];
  tick(dt) {
    const R2 = this.room, P2 = R2.players();
    for (const u of P2) {
      if (u.dead && (u.respawn -= dt) <= 0) this.join(u);
    }
    if (R2.n % 120 === 0) this.toys.forEach((id, i) => {
      if (!R2.units.has(id)) this.toy(i);
    });
    for (const m of this.ms) if (m.st === "on" && m.def.kind === "race") {
      for (const u of P2) if (m.who.has(u.id) && !u.dead) {
        const q = m.def.pts[m.wave];
        if (q && dist2(u.b.x, u.b.z, q[0], q[1]) < 17) {
          m.wave++;
          m.left--;
          m.done++;
          R2.evAll("rg", m.def.id, m.wave);
          if (m.left <= 0) {
            const spare = m.t;
            this.end(m, true);
            if (spare > m.def.time * 0.3) for (const id of m.who) R2.units.get(id)?.ses?.reward({ xp: 80, cr: 150, al: 20, cy: 0 }, "fast");
          } else this.cast(m);
          break;
        }
      }
    }
    if (R2.n % 15) return;
    const s = dt * 15;
    for (const u of P2) if (!u.dead && u.ses) {
      for (const x of SECRETS) if (dist2(u.b.x, u.b.z, x.x, x.z) < x.r && (x.y == null || (x.y > 0 ? u.b.y > x.y : u.b.y < x.y + 4))) u.ses.discover(x.id);
    }
    for (const b of this.back.filter((b2) => b2.at < R2.sec)) this.node(b.x, b.y, b.z, b.tier);
    this.back = this.back.filter((b) => b.at >= R2.sec);
    for (const p of [...R2.picks.values()]) if ((p.k === "repair" || p.k === "alloy") && R2.t - p.at > 6e4) R2.delPick(p);
    R2.col.w.camps.forEach((c, i) => {
      const k = this.camps[i];
      k.units = k.units.filter((id) => {
        const u = R2.units.get(id);
        return u && !u.dead;
      });
      if (!k.units.length && !k.at) k.at = R2.sec + (R2.n < 60 ? 0 : 75);
      if (k.at && R2.sec > k.at && !P2.some((p) => dist2(p.b.x, p.b.z, c.x, c.z) < 70)) {
        k.at = 0;
        const g = this.gid++, T = [["scrapper", "raider", "scrapper"], [["raider", "scrapper", "raider"], ["spider", "spider", "hound"], ["hound", "raider", "hound"]][i % 3], [["raider", "lancer", "bulwark", "wasp"], ["ember", "sapper", "hound", "raider"], ["froster", "raider", "mender", "wasp"]][i % 3], [["elite", "lancer", "bulwark", "raider", "wasp"], ["elite", "ember", "froster", "gunship", "mender"]][i % 2]][c.tier];
        for (let q = 0; q < c.n; q++) {
          const [x, z] = this.freeSpot(c.x + Math.cos(q * 2) * 16, c.z + Math.sin(q * 2) * 16);
          k.units.push(R2.spawnNpc(T[q % T.length], x, z, { leash: 60, group: g, lvl: 0.7 + c.tier * 0.12 }).id);
        }
      }
    });
    for (const m of this.ms) {
      if (m.st === "idle") continue;
      m.t -= s;
      const d = m.def;
      if (m.st === "cool") {
        if (m.t <= 0) {
          m.st = "idle";
          this.cast(m);
        }
        continue;
      }
      const alive = m.units.filter((id) => {
        const u = R2.units.get(id);
        return u && !u.dead;
      }).length, near2 = P2.filter((u) => m.who.has(u.id) && !u.dead);
      if (!P2.some((u) => m.who.has(u.id))) {
        this.end(m, false);
        continue;
      }
      const ally = m.ally ? R2.units.get(m.ally) : null;
      if (m.ally && (!ally || ally.dead)) {
        this.end(m, false);
        continue;
      }
      if (d.kind === "defend") {
        if (!alive) {
          if (m.wave >= d.n1) {
            this.end(m, true);
            continue;
          }
          m.wave++;
          if (ally) {
            for (let k = 0; k < 7; k++) ally.hp[k] = Math.min(ally.max[k], ally.hp[k] + ally.max[k] * 0.25);
          }
          m.left = d.n1 - m.wave + 1;
          this.spawnAround(m, d.x, d.z, 2 + m.wave + m.who.size, 60);
          for (const id of m.units) {
            const u = R2.units.get(id);
            if (u?.brain) {
              u.brain.threat.set(m.ally, 60);
              u.brain.guard = m.ally;
            }
          }
        }
      } else if (d.kind === "convoy") {
        const esc = m.units.some((id) => {
          const u = R2.units.get(id);
          return u && !u.dead && u.brain?.path && u.brain.pi >= u.brain.path.length;
        });
        if (m.left <= 0) {
          this.end(m, true);
          continue;
        }
        if (esc) {
          this.end(m, false);
          continue;
        }
      } else if (d.kind === "escort") {
        if (ally && dist2(ally.b.x, ally.b.z, d.tx, d.tz) < 18) {
          this.end(m, true);
          continue;
        }
        if (alive < 2 && m.wave < 4) {
          m.wave++;
          this.spawnAround(m, ally.b.x, ally.b.z + 60, 3, 14);
          for (const id of m.units) {
            const u = R2.units.get(id);
            if (u?.brain) u.brain.guard = m.ally;
          }
        }
      } else if (d.kind === "hunt") {
        if (m.left <= 0) {
          this.end(m, true);
          continue;
        }
        if (alive < Math.min(4, m.left)) this.spawnAround(m, d.x, d.z, Math.min(3, m.left - alive), 50);
      } else if (d.kind === "race") {
      } else if (d.kind === "rescue") {
        for (const id of m.units) {
          const v = R2.units.get(id);
          if (!v || v.kind !== "ally" || !v.downed) continue;
          const h = near2.find((u) => dist2(u.b.x, u.b.z, v.b.x, v.b.z) < 10);
          if (!h) {
            v.revive = 0;
            continue;
          }
          v.revive += s / 2.4;
          if (v.revive >= 1) {
            v.downed = false;
            v.gone = 0;
            m.left--;
            m.done++;
            R2.ev(v.b.x, v.b.z, "hl", v.id);
            R2.evAll("rq", v.id, h.id);
            for (const q of m.who) R2.units.get(q)?.ses?.count("rescued", 1);
            this.cast(m);
          }
        }
        if (m.left <= 0) {
          this.end(m, true);
          continue;
        }
      } else if (d.kind === "reach") {
        if (near2.some((u) => dist2(u.b.x, u.b.z, d.tx, d.tz) < 14 && u.b.y < -8) && !alive) {
          this.end(m, true);
          continue;
        }
      } else if (m.left <= 0) {
        this.end(m, true);
        continue;
      }
      if (m.t <= 0) this.end(m, false);
      else if (R2.n % 60 === 0) this.cast(m);
    }
    this.evT -= s;
    if (this.evT <= 0 && P2.length) {
      this.evT = 360;
      const c = [[-165, 55], [165, 275], [-275, -275], [275, 55], [55, -165], [-55, 385]][Math.floor(Math.random() * 6)], kind = ["warden", "meteor", "pack"][this.evN++ % 3];
      let boss2 = 0;
      if (kind === "meteor") {
        for (let k = 0; k < 9; k++) {
          const a = k * 0.7, [x, z] = this.freeSpot(c[0] + Math.cos(a) * (8 + k * 3), c[1] + Math.sin(a) * (8 + k * 3));
          R2.later.push({ at: R2.t + 4e3 + k * 700, f: () => {
            const y = R2.col.floor(x, z, 200, 1);
            R2.ev(x, z, "x", 0, x, y + 0.5, z, 8, "fire");
            this.node(x, y, z, k % 3 === 0 ? 3 : 2);
          } });
        }
      } else {
        const L2 = kind === "warden" ? ["elite", "raider", "raider"] : ["hound", "hound", "hound", "hound", "spider", "spider"];
        L2.forEach((d, k) => {
          const [x, z] = this.freeSpot(c[0] + Math.cos(k) * 10, c[1] + Math.sin(k) * 10), v = R2.spawnNpc(d, x, z, { lvl: k ? 1 : kind === "warden" ? 1.6 + P2.length * 0.3 : 1.2, leash: 90, group: 99 });
          if (!k) {
            boss2 = v.id;
            if (kind === "warden") v.scale = 1.3;
          }
        });
      }
      this.event = { id: kind, x: c[0], z: c[1], until: R2.sec + 240, boss: boss2 };
      R2.evAll("we", kind, c[0], c[1]);
    }
    if (this.event && R2.sec > this.event.until) {
      const v = R2.units.get(this.event.boss);
      if (v) {
        v.dead = true;
        v.gone = 5;
      }
      this.event = null;
      R2.evAll("we", "end");
    }
  }
};
var ARENAS = [{ id: "canyon", n: ["Downtown Crossing", "\u062A\u0642\u0627\u0637\u0639 \u0648\u0633\u0637 \u0627\u0644\u0645\u062F\u064A\u0646\u0629"], x: 55, z: -55, r: 95 }, { id: "port", n: ["Container Yard", "\u0633\u0627\u062D\u0629 \u0627\u0644\u062D\u0627\u0648\u064A\u0627\u062A"], x: 440, z: -55, r: 90 }, { id: "desert", n: ["Desert Bowl", "\u062D\u0648\u0636 \u0627\u0644\u0635\u062D\u0631\u0627\u0621"], x: -640, z: 330, r: 100 }, { id: "fort", n: ["Fort Halden", "\u0642\u0627\u0639\u062F\u0629 \u0647\u0627\u0644\u062F\u0646"], x: -730, z: 0, r: 115 }, { id: "field", n: ["Airfield", "\u0627\u0644\u0645\u0637\u0627\u0631"], x: 0, z: 640, r: 110 }, { id: "stadium", n: ["Sadim Stadium", "\u0627\u0633\u062A\u0627\u062F \u0633\u062F\u064A\u0645"], x: 0, z: 330, r: 58 }, { id: "fair", n: ["Sadim Funfair", "\u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628"], x: 165, z: 220, r: 85 }, { id: "outpost", n: ["Outpost Nine", "\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u062A\u0627\u0633\u0639"], x: 130, z: -715, r: 95 }];
var Match = class extends Mode {
  phase = "wait";
  time = 4;
  results = null;
  roster = /* @__PURE__ */ new Map();
  bcast(o) {
    for (const u of this.room.players()) u.ses?.send(o);
  }
  finish(win, extra = {}) {
    if (this.phase === "end") return;
    this.phase = "end";
    this.time = 14;
    const rows = [...this.roster.values()].map((u) => ({ id: u.id, name: u.name, team: u.team, win: win != null && u.team === win, ...u.st, dmg: Math.round(u.st.dmg), taken: Math.round(u.st.taken), time: Math.round(u.st.time), acc: u.st.shots ? u.st.hits / u.st.shots : 0 }));
    rows.sort((a, b) => (b.win ? 1 : 0) - (a.win ? 1 : 0) || (a.place || 99) - (b.place || 99) || b.dmg - a.dmg);
    this.results = { t: "end", mode: this.kind, win, rows, ...extra };
    this.room.hub.recordMatch(this.kind, [...this.roster.values()], win, rows, !!extra.ranked);
    this.bcast(this.results);
  }
};
var Arena = class extends Match {
  constructor(teams, arena, ranked = false, expect = 2) {
    super();
    this.teams = teams;
    this.ranked = ranked;
    this.expect = expect;
    this.a = ARENAS[arena] ?? ARENAS[Math.floor(Math.random() * ARENAS.length)];
    if (teams > 2) this.kind = "ffa";
  }
  teams;
  ranked;
  expect;
  kind = "duel";
  a = ARENAS[0];
  limit = 240;
  init() {
    this.zone = { x: this.a.x, z: this.a.z, r: this.a.r };
  }
  info() {
    return { arena: this.a, phase: this.phase, time: this.time, ranked: this.ranked, zone: this.zone };
  }
  join(u) {
    if (this.phase === "live" || this.phase === "end") {
      u.dead = true;
      u.respawn = 1e9;
      return;
    }
    const cnt = /* @__PURE__ */ new Map();
    for (const v of this.roster.values()) cnt.set(v.team, (cnt.get(v.team) ?? 0) + 1);
    let t = u.ses?.wantTeam ?? 0;
    if (!t) {
      t = 1;
      for (let k = 1; k <= this.teams; k++) if ((cnt.get(k) ?? 0) < (cnt.get(t) ?? 0)) t = k;
    }
    u.team = t;
    u.peace = false;
    this.roster.set(u.id, u);
    this.place(u);
    if (this.roster.size >= this.expect) {
      this.phase = "count";
      this.time = 5;
    }
    this.push();
  }
  place(u) {
    const a = (u.team - 1) / this.teams * 6.28 + Math.random() * 0.25, [x, z] = new FreeSpot(this.room).find(this.a.x + Math.cos(a) * this.a.r * 0.6, this.a.z + Math.sin(a) * this.a.r * 0.6);
    this.room.respawn(u, x, z, Math.atan2(this.a.x - x, this.a.z - z));
    u.invuln = 999;
  }
  push() {
    this.bcast({ t: "mst", phase: this.phase, time: this.time, teams: [...this.roster.values()].map((u) => ({ id: u.id, n: u.name, t: u.team, d: u.dead, r: u.s.rating })) });
  }
  leave(u) {
    if (this.phase === "live") {
      u.dead = true;
      this.check();
    } else if (this.phase !== "end") this.roster.delete(u.id);
  }
  kill(v, k) {
    if (k?.ses && v.kind === "player") k.ses.count("kills", 1);
    this.push();
    this.check();
  }
  check() {
    if (this.phase !== "live") return;
    const alive = new Set([...this.roster.values()].filter((u) => !u.dead && this.room.units.has(u.id)).map((u) => u.team));
    if (alive.size <= 1) this.finish([...alive][0] ?? null, { ranked: this.ranked, arena: this.a.id });
  }
  tick(dt) {
    this.time -= dt;
    const R2 = this.room;
    if (this.phase === "count") {
      for (const u of this.roster.values()) {
        u.b.root = 0.2;
        u.heal();
      }
      if (this.time <= 0) {
        this.phase = "live";
        this.time = this.limit;
        for (const u of this.roster.values()) {
          u.invuln = 0;
          u.st.time = 0;
        }
        this.push();
      }
    } else if (this.phase === "live") {
      if (R2.n % 15 === 0) {
        for (const u of R2.players()) if (!u.dead && dist2(u.b.x, u.b.z, this.a.x, this.a.z) > this.a.r) {
          R2.damage(u, 24, 0.9, Z.torso, null, { w: "zone" });
        }
      }
      if (this.time < 45 && this.zone) this.zone.r = Math.max(28, this.zone.r - dt * 1.5), this.a = { ...this.a, r: this.zone.r }, R2.n % 30 === 0 && this.bcast({ t: "zone", z: this.zone, n: null, dps: 48 });
      if (this.time <= 0) {
        const h = /* @__PURE__ */ new Map();
        for (const u of this.roster.values()) if (!u.dead) h.set(u.team, (h.get(u.team) ?? 0) + u.hp[6] / u.max[6]);
        this.finish([...h].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null, { ranked: this.ranked, arena: this.a.id });
      } else if (R2.n % 60 === 0) this.push();
    } else if (this.phase === "end" && this.time <= 0) R2.over = true;
  }
};
var FreeSpot = class {
  constructor(R2) {
    this.R = R2;
  }
  R;
  find(x, z) {
    return FreeRoam.prototype.freeSpot.call({ room: this.R }, x, z);
  }
};
var BO = ["colossus", "titan", "glacier", "tyrant", "wyrm"];
var Waves = class extends Match {
  constructor(arena, expect = 1) {
    super();
    this.expect = expect;
    this.a = ARENAS[arena] ?? ARENAS[3];
  }
  expect;
  kind = "waves";
  a = ARENAS[3];
  wave = 0;
  ids = [];
  init() {
    this.zone = { x: this.a.x, z: this.a.z, r: this.a.r };
    this.phase = "count";
    this.time = 8;
  }
  info() {
    return { arena: this.a, phase: this.phase, time: this.time, zone: this.zone, wave: this.wave };
  }
  canDown(u) {
    return u.kind === "player" && this.room.players().some((v) => v !== u && !v.dead && !v.downed);
  }
  hostile(a, b) {
    const p = (u) => u.kind === "player" || u.owner > 0;
    return p(a) !== p(b);
  }
  join(u) {
    u.team = 1;
    this.roster.set(u.id, u);
    const [x, z] = new FreeSpot(this.room).find(this.a.x + Math.random() * 16 - 8, this.a.z + Math.random() * 16 - 8);
    this.room.respawn(u, x, z);
    this.push();
  }
  push() {
    this.bcast({ t: "mst", phase: this.phase, time: this.time, wave: this.wave, left: this.ids.length, teams: [...this.roster.values()].map((u) => ({ id: u.id, n: u.name, t: 1, d: u.dead, r: u.s.rating })) });
  }
  kill(v, k) {
    if (v.kind === "npc") {
      this.npcReward(v, k);
      if (Math.random() < 0.35) this.room.addPick("repair", v.b.x, v.b.y, v.b.z);
      this.ids = this.ids.filter((i) => i !== v.id);
      this.push();
    } else if (!this.room.players().some((u) => !u.dead && !u.downed)) this.finish(null, { wave: this.wave });
  }
  pickup(u, p) {
    for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * 0.3);
    this.room.delPick(p, u.id);
  }
  tick(dt) {
    const R2 = this.room;
    this.time -= dt;
    if (this.phase === "end") {
      if (this.time <= 0) R2.over = true;
      return;
    }
    if (R2.n % 15 === 0) {
      for (const u of R2.players()) if (!u.dead && dist2(u.b.x, u.b.z, this.a.x, this.a.z) > this.a.r + 10) R2.damage(u, 14, 0.9, Z.torso, null, { w: "zone" });
    }
    if (!this.ids.length && this.phase === "live") {
      for (const u of R2.players()) {
        if (u.dead) this.join(u);
        u.downed = false;
        u.ses?.reward({ xp: 40 + this.wave * 15, cr: 50 + this.wave * 25, al: 6 + this.wave * 3 }, "wave");
      }
      if (this.wave >= 10) {
        for (const u of R2.players()) u.ses?.drop(randomWeapon(4));
        this.finish(1, { wave: this.wave });
        return;
      }
      this.phase = "count";
      this.time = 9;
      this.push();
    }
    if (this.phase === "count" && this.time <= 0) {
      this.wave++;
      this.phase = "live";
      const n = Math.max(1, R2.players().length), T = this.wave % 5 === 0 ? [BO[Math.floor(Math.random() * BO.length)], "raider", "hound"] : ["scrapper", "raider", "spider", "hound", "wasp", "sapper", "lancer", "ember", "froster", "bulwark", "gunship", "mender", "elite"].slice(Math.max(0, this.wave - 5), 3 + this.wave), c = this.wave % 5 === 0 ? 2 + n : 2 + this.wave + n;
      for (let i = 0; i < c; i++) {
        const a = i / c * 6.28, [x, z] = new FreeSpot(R2).find(this.a.x + Math.cos(a) * this.a.r * 0.8, this.a.z + Math.sin(a) * this.a.r * 0.8), d = T[i % T.length], u = R2.spawnNpc(d, x, z, { leash: 400, group: 5, lvl: (BO.includes(d) ? 0.4 + n * 0.25 : 0.6) + this.wave * 0.05 });
        this.ids.push(u.id);
        for (const p of R2.players()) u.brain.threat.set(p.id, 8);
      }
      this.push();
    }
    if (R2.n % 60 === 0) {
      this.ids = this.ids.filter((i) => {
        const u = R2.units.get(i);
        return u && !u.dead;
      });
      this.push();
    }
  }
};
var PH = [[75, 45, 430, 4], [55, 38, 230, 7], [45, 32, 115, 11], [35, 28, 48, 16], [25, 30, 0, 24]];
var BattleRoyale = class extends Match {
  constructor(size, expect) {
    super();
    this.size = size;
    this.expect = expect;
  }
  size;
  expect;
  kind = "br";
  ph = 0;
  next = { x: 0, z: 0, r: 760 };
  from = { x: 0, z: 0, r: 760 };
  shrinking = false;
  drops = [];
  init() {
    this.zone = { x: 0, z: 0, r: 760 };
    this.phase = "count";
    this.time = 12;
    const R2 = this.room;
    for (const s of R2.col.w.loot) {
      const n = s.tier >= 2 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const y = s.y, x = s.x + Math.cos(i * 2.1) * 2.6 * i, z = s.z + Math.sin(i * 2.1) * 2.6 * i;
        this.lootAt(x, y, z, s.tier, i === 0);
      }
    }
    R2.col.w.camps.forEach((c, i) => {
      if (i % 2 === 0) for (let k = 0; k < 2; k++) {
        const [x, z] = new FreeSpot(R2).find(c.x + k * 12, c.z);
        R2.spawnNpc(["raider", "bulwark"][k], x, z, { leash: 50, group: 200 + i, lvl: 0.8 });
      }
    });
  }
  lootAt(x, y, z, tier, weapon) {
    const R2 = this.room;
    if (weapon || Math.random() < 0.35) {
      const w = randomWeapon(clamp(tier + (Math.random() < 0.3 ? 1 : 0), 0, 5));
      R2.addPick("weapon", x, y, z, w.rar, w);
    } else R2.addPick(["repair", "shield", "energy"][Math.floor(Math.random() * 3)], x, y, z, tier);
  }
  info() {
    return { phase: this.phase, time: this.time, zone: this.zone, next: this.next, size: this.size };
  }
  canDown(u) {
    return this.size > 1 && u.kind === "player" && this.room.players().some((v) => v !== u && v.team === u.team && !v.dead && !v.downed);
  }
  hostile(a, b) {
    if (this.phase === "count") return false;
    const n = (u) => u.kind === "npc";
    if (n(a) && n(b)) return false;
    return a.team !== b.team;
  }
  join(u) {
    if (this.phase !== "count" || this.time < 1) {
      u.dead = true;
      u.respawn = 1e9;
      u.team = 99;
      return;
    }
    const S2 = u.ses;
    let t = 0;
    if (this.size > 1) {
      for (const v of this.roster.values()) if (S2.party && v.ses?.party === S2.party && [...this.roster.values()].filter((q) => q.team === v.team).length < this.size) t = v.team;
    }
    if (!t) {
      const used = new Set([...this.roster.values()].map((v) => v.team));
      t = 10;
      while (used.has(t)) t++;
      if (this.size > 1 && !S2.party) {
        for (const v of this.roster.values()) if (!v.ses?.party && [...this.roster.values()].filter((q) => q.team === v.team).length < this.size) {
          t = v.team;
          break;
        }
      }
    }
    u.team = t;
    u.peace = false;
    this.roster.set(u.id, u);
    u.setLook({ ...u.look, weapons: [null, null, null, null] });
    const a = this.roster.size * 1.05;
    this.room.respawn(u, Math.cos(a) * 160, Math.sin(a) * 160, a + 3, 175);
    u.b.ground = 0;
    u.b.air = 1;
    u.invuln = 30;
    this.push();
  }
  push() {
    const al = [...this.roster.values()].filter((u) => !u.dead);
    this.bcast({ t: "mst", phase: this.phase, time: this.time, alive: al.length, sq: new Set(al.map((u) => u.team)).size, teams: [...this.roster.values()].map((u) => ({ id: u.id, n: u.name, t: u.team, d: u.dead, r: u.s.rating })) });
    this.bcast({ t: "zone", z: this.zone, n: this.next, dps: PH[Math.min(this.ph, PH.length - 1)][3], sh: this.shrinking, time: this.time });
  }
  leave(u) {
    if (this.phase === "live") {
      u.dead = true;
      this.check();
    } else if (this.phase === "count") this.roster.delete(u.id);
  }
  pickup(u, p) {
    const R2 = this.room, b = u.b;
    if (u.downed || !this.roster.has(u.id)) return;
    const S2 = u.s;
    if (p.k === "weapon") {
      const w = p.item, base = WEAPON_LIST.find((x) => x.id === w.base), sl = base.mount === "shoulder" ? [2, 3] : base.mount === "arm" ? [0, 1] : [2, 3, 0, 1];
      const m = sl.find((m2) => !u.look.weapons[m2]);
      if (m == null) {
        if (!(u.btn & 65536)) return;
      }
      const mm = m ?? sl[0], old = u.look.weapons[mm];
      if (R2.sec - u.swapT < 0.8) return;
      u.swapT = R2.sec;
      const ws = [...u.look.weapons];
      ws[mm] = w;
      const keep = u.w.map((x) => ({ ...x }));
      u.setLook({ ...u.look, weapons: ws });
      u.w = u.w.map((x, i) => i === mm ? x : keep[i]);
      R2.delPick(p, u.id);
      if (old) R2.addPick("weapon", b.x - Math.sin(b.yaw) * 7, b.y, b.z - Math.cos(b.yaw) * 7, old.rar, old);
      R2.evTo(u.id, "gw+", w.base, w.rar, mm);
      return;
    }
    if (p.k === "repair") {
      if (u.hp.every((h, i) => h >= u.max[i])) return;
      for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * (0.25 + p.tier * 0.1));
    } else if (p.k === "shield") {
      if (u.shield >= S2.shield) return;
      u.shield = S2.shield;
    } else if (p.k === "energy") {
      b.energy = S2.en;
      for (let m = 0; m < 4; m++) {
        u.w[m].heat = 0;
        u.w[m].hot = false;
        u.w[m].ammo = S2.weapons[m]?.mag ?? 0;
      }
    } else return;
    R2.delPick(p, u.id);
    R2.evTo(u.id, "pk", p.k);
  }
  kill(v, k) {
    if (v.kind === "npc") {
      this.npcReward(v, k);
      this.lootAt(v.b.x, v.b.y, v.b.z, 2, true);
      return;
    }
    v.st.place = new Set([...this.roster.values()].filter((u) => !u.dead).map((u) => u.team)).size + 1;
    if (k?.ses) k.ses.count("kills", 1);
    for (const w of v.look.weapons) if (w) this.room.addPick("weapon", v.b.x + Math.random() * 8 - 4, v.b.y, v.b.z + Math.random() * 8 - 4, w.rar, w);
    v.respawn = 1e9;
    this.push();
    this.check();
  }
  check() {
    if (this.phase !== "live") return;
    const T = new Set([...this.roster.values()].filter((u) => !u.dead && this.room.units.has(u.id)).map((u) => u.team));
    if (T.size <= 1) {
      for (const u of this.roster.values()) if (T.has(u.team)) u.st.place = 1;
      this.finish([...T][0] ?? null, {});
    }
  }
  tick(dt) {
    const R2 = this.room;
    this.time -= dt;
    if (this.phase === "end") {
      if (this.time <= 0) R2.over = true;
      return;
    }
    if (this.phase === "count") {
      for (const u of this.roster.values()) {
        u.b.root = 0.2;
        u.b.vy = 0;
        u.b.y = 175;
        u.b.free = 0;
      }
      if (this.time <= 0) {
        if (new Set([...this.roster.values()].map((u) => u.team)).size < 2) {
          this.bcast({ t: "note", c: "br_few" });
          R2.over = true;
          return;
        }
        this.phase = "live";
        this.time = PH[0][0];
        this.pickNext();
        for (const u of this.roster.values()) {
          u.invuln = 6;
          u.b.free = 14;
          u.st.time = 0;
        }
        this.push();
      }
      return;
    }
    const z = this.zone, p = PH[Math.min(this.ph, PH.length - 1)];
    if (this.shrinking) {
      const f = clamp(1 - this.time / p[1], 0, 1);
      z.x = lerp(this.from.x, this.next.x, f);
      z.z = lerp(this.from.z, this.next.z, f);
      z.r = lerp(this.from.r, this.next.r, f);
    }
    if (this.time <= 0) {
      if (this.shrinking) {
        this.shrinking = false;
        this.ph++;
        if (this.ph < PH.length) {
          this.time = PH[this.ph][0];
          this.pickNext();
        } else this.time = 9999;
      } else if (this.ph < PH.length) {
        this.shrinking = true;
        this.from = { ...z };
        this.time = p[1];
      }
      this.push();
    }
    if (R2.n % 30 === 0) {
      for (const u of [...R2.units.values()]) if (!u.dead && dist2(u.b.x, u.b.z, z.x, z.z) > z.r) R2.damage(u, p[3] * 1.6, 0.95, Z.core, null, { w: "zone" });
      if (R2.n % 60 === 0) this.push();
    }
  }
  pickNext() {
    const r = PH[this.ph][2], z = this.zone, k = Math.max(0, z.r - r) * Math.sqrt(Math.random()) * 0.75, a = Math.random() * 6.28;
    this.next = { x: clamp(z.x + Math.cos(a) * k, -620, 540), z: clamp(z.z + Math.sin(a) * k, -620, 700), r };
  }
};
var Training = class extends Mode {
  kind = "train";
  zone = null;
  ids = [];
  join(u) {
    u.team = 1;
    this.room.respawn(u, 0, 615, 0);
  }
  hostile(a, b) {
    const p = (u) => u.kind === "player" || u.owner > 0;
    return p(a) !== p(b);
  }
  init() {
    for (let i = 0; i < 5; i++) this.dummy(i);
  }
  dummy(i) {
    const u = this.room.spawnNpc(["raider", "bulwark", "scrapper", "elite", "lancer"][i], -50 + i * 25, 660 + i % 2 * 40, {});
    u.kind = "dummy";
    u.brain = null;
    u.b.yaw = Math.PI;
    u.max = u.max.map((m) => m * 1.6);
    u.hp = [...u.max];
    this.ids[i] = u.id;
  }
  use(_u) {
    const R2 = this.room, n = [...R2.units.values()].filter((u) => u.kind === "npc" && !u.dead).length;
    if (n < 3) R2.spawnNpc(["raider", "scrapper", "lancer"][n], 40 + n * 10, 690, { leash: 300 });
  }
  kill(v, k) {
    if (v.kind === "player") v.respawn = 3;
    else if (v.kind === "npc") this.npcReward(v, k);
  }
  tick(dt) {
    const R2 = this.room;
    for (const u of R2.players()) if (u.dead && (u.respawn -= dt) <= 0) this.join(u);
    if (R2.n % 90 === 0) this.ids.forEach((id, i) => {
      const u = R2.units.get(id);
      if (!u) this.dummy(i);
    });
  }
};

// server/hub.ts
var te = new TextEncoder();
var hexs = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
var sha = async (s) => hexs(await crypto.subtle.digest("SHA-256", te.encode(s)));
var NAMES = [["Tiger", "\u0646\u0645\u0631"], ["Falcon", "\u0635\u0642\u0631"], ["Lightning", "\u0628\u0631\u0642"], ["Thunder", "\u0631\u0639\u062F"], ["Lion", "\u0623\u0633\u062F"], ["Wolf", "\u0630\u064A\u0628"], ["Star", "\u0646\u062C\u0645"], ["Hero", "\u0628\u0637\u0644"], ["Comet", "\u0634\u0647\u0627\u0628"], ["Cheetah", "\u0641\u0647\u062F"]];
var cleanName = (n) => String(n ?? "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
var Session = class {
  constructor(hub2, c) {
    this.hub = hub2;
    this.conn = c;
  }
  hub;
  heard = Date.now();
  user = null;
  conn;
  unit = null;
  room = null;
  known = /* @__PURE__ */ new Map();
  party = null;
  lobby = null;
  wantTeam = 0;
  tok = 60;
  tokT = 0;
  lostAt = 0;
  tries = 0;
  queued = "";
  key = "";
  invites = /* @__PURE__ */ new Set();
  dl = 0;
  send(o) {
    try {
      this.conn?.send(JSON.stringify(o));
    } catch {
    }
  }
  level() {
    return levelOf(this.user?.xp ?? 0);
  }
  look() {
    const d = this.user.d, b = d.builds[d.ab] ?? d.builds[0];
    return { ...b.size ? { size: b.size } : {}, ...b.hero ? { hero: b.hero } : {}, name: b.name, parts: b.parts, weapons: MOUNTS.map((m) => b.weapons[m] ? d.w[b.weapons[m]] ?? null : null), paint: b.paint };
  }
  count(k, n) {
    const u = this.user;
    if (!u) return;
    const c = u.d.c;
    c[k] = (c[k] ?? 0) + n;
    u.dirty = true;
    if (k === "kills") u.kills++;
    const now = Date.now();
    if (k === "km" && now - this.dl < 4e3) return;
    this.dl = now;
    this.progress();
  }
  progress() {
    const u = this.user, d = u.d, day = Math.floor(Date.now() / 864e5);
    if (d.con.day !== day) d.con = { day, base: { ...d.c }, done: [] };
    for (const c of dailyContracts(day)) if (!d.con.done.includes(c.id) && (d.c[c.c] ?? 0) - (d.con.base[c.c] ?? 0) >= c.n1) {
      d.con.done.push(c.id);
      this.reward({ xp: c.xp, cr: c.cr, al: c.al }, "contract:" + c.id);
    }
    for (const a of ACHIEVEMENTS) if (!d.ach.includes(a.id) && (d.c[a.c] ?? 0) >= a.n1) {
      d.ach.push(a.id);
      this.reward({ xp: 50, cr: a.cr, al: 0 }, "ach:" + a.id);
    }
  }
  reward(r, why) {
    const u = this.user;
    if (!u) return;
    const lv = levelOf(u.xp);
    u.xp += Math.round(r.xp);
    u.d.cr += Math.round(r.cr);
    u.d.al += Math.round(r.al);
    u.d.cy += r.cy ?? 0;
    u.dirty = true;
    if (this.unit) {
      this.unit.st.xp += Math.round(r.xp);
      this.unit.st.cr += Math.round(r.cr);
      this.unit.st.al += Math.round(r.al);
    }
    this.send({ t: "rw", why, xp: Math.round(r.xp), cr: Math.round(r.cr), al: Math.round(r.al), cy: r.cy ?? 0, tot: [u.xp, u.d.cr, u.d.al, u.d.cy] });
    const n = levelOf(u.xp);
    if (n > lv) this.send({ t: "lvl", n });
  }
  drop(w) {
    const d = this.user.d;
    if (Object.keys(d.w).length > 160) {
      d.al += 40;
      return;
    }
    w = { ...w, uid: "u" + d.wn++ };
    d.w[w.uid] = w;
    this.user.dirty = true;
    this.send({ t: "got", w });
  }
  discover(id) {
    const d = this.user.d;
    if (d.sec.includes(id)) return;
    d.sec.push(id);
    this.send({ t: "sec", id });
    this.reward({ xp: 120, cr: 250, al: 40, cy: 1 }, "secret");
    this.count("secrets", 1);
  }
  me() {
    const u = this.user;
    this.send({ t: "me", id: u.id, name: u.name, xp: u.xp, rating: u.rating, kills: u.kills, wins: u.wins, open: !!this.hub.opt.open, d: u.d, day: Math.floor(Date.now() / 864e5) });
  }
};
var Hub = class {
  constructor(store, opt = {}) {
    this.store = store;
    this.opt = opt;
  }
  store;
  opt;
  ses = /* @__PURE__ */ new Set();
  on = /* @__PURE__ */ new Map();
  rooms = /* @__PURE__ */ new Map();
  lobbies = /* @__PURE__ */ new Map();
  queue = [];
  pid = 1;
  rid = 1;
  timer = null;
  last = 0;
  acc = 0;
  cups = /* @__PURE__ */ new Map();
  saveT = 0;
  load = 0;
  open(c) {
    const s = new Session(this, c);
    this.ses.add(s);
    s.send({ t: "hi", v: PROTO, b: false ? "" : "0.5.0", code: !!this.opt.code });
    return s;
  }
  close(s, c) {
    if (c && s.conn !== c) return;
    s.conn = null;
    s.lostAt = Date.now();
    if (!s.user || !s.room) this.drop(s);
    else this.presence(s);
  }
  drop(s) {
    this.ses.delete(s);
    this.unq(s);
    this.leaveLobby(s);
    if (s.unit && s.room) s.room.remove(s.unit);
    if (s.party) this.leaveParty(s);
    if (s.user) {
      this.store.save(s.user);
      if (this.on.get(s.user.id) === s) this.on.delete(s.user.id);
      this.presence(s);
    }
  }
  kickLoop() {
    if (this.timer) return;
    this.last = Date.now();
    this.acc = 0;
    this.timer = setInterval(() => this.loop(), 1e3 / 60);
  }
  loop() {
    const now = Date.now();
    this.acc = Math.min(this.acc + now - this.last, 250);
    this.last = now;
    const T = 1e3 / 30;
    const t0 = performance.now();
    let k = 0;
    while (this.acc >= T) {
      this.acc -= T;
      k++;
      for (const [id, r] of this.rooms) {
        try {
          r.step();
        } catch (e) {
          console.error("room", id, e);
        }
        if (r.over) this.endRoom(r);
        else if (![...r.units.values()].some((u) => u.ses)) {
          if (++r.idle > 60) this.rooms.delete(id);
        } else r.idle = 0;
      }
    }
    if (k) this.load = this.load * 0.98 + (performance.now() - t0) / k * 0.02;
    for (const s of this.ses) if (!s.conn) {
      if (s.user && now - s.lostAt > 9e4) this.drop(s);
    } else if (now - s.heard > 2e4) {
      const c = s.conn;
      this.close(s, c);
      c.close();
    }
    if (now - this.saveT > 2e4) {
      this.saveT = now;
      for (const s of this.on.values()) if (s.user?.dirty) this.store.save(s.user);
    }
    if (!this.rooms.size) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
  room(id, mk) {
    let r = this.rooms.get(id);
    if (!r) {
      r = new Room(this, id, mk());
      this.rooms.set(id, r);
    }
    this.kickLoop();
    return r;
  }
  enter(s, r) {
    if (s.room === r) return;
    if (s.unit && s.room) s.room.remove(s.unit);
    this.unq(s);
    r.add(s);
    this.presence(s);
  }
  roam(s, coop = false) {
    this.enter(s, this.room(coop ? "coop" : "city", () => new FreeRoam(coop)));
  }
  endRoom(r) {
    this.rooms.delete(r.id);
    const L2 = r.players().map((u) => u.ses).filter(Boolean);
    for (const s of L2) {
      s.unit = null;
      s.room = null;
      if (s.conn) {
        s.send({ t: "left" });
      }
    }
  }
  // ---------------------------------------------------------------- messages
  async msg(s, data) {
    s.heard = Date.now();
    const now = Date.now();
    s.tok = Math.min(90, s.tok + (now - s.tokT) * 0.045);
    s.tokT = now;
    if (--s.tok < 0) return;
    if (typeof data !== "string") {
      const u = s.unit;
      if (!u) return;
      for (const i of decodeInputs(data)) if (i.seq > (u.queue.at(-1)?.seq ?? u.ack) && u.queue.length < 20) u.queue.push(i);
      return;
    }
    if (data.length > 8e3) return;
    let m;
    try {
      m = JSON.parse(data);
    } catch {
      return;
    }
    if (!m || typeof m.t !== "string") return;
    if (m.t === "ping") {
      s.send({ t: "pong", c: m.c, s: s.room?.t ?? now });
      return;
    }
    if (!s.user) {
      if (m.t === "dev") try {
        await this.auth(s, m);
      } catch (e) {
        console.error("auth", e);
        this.err(s, "again");
      }
      return;
    }
    const f = this["on_" + m.t];
    if (typeof f === "function") {
      try {
        await f.call(this, s, m);
      } catch (e) {
        console.error("msg", m.t, e);
      }
    }
  }
  err(s, c) {
    s.send({ t: "err", c });
  }
  /** The name itself, or the name with a number when somebody else has it. */
  freeName(n, me = 0) {
    const ok = (x) => {
      const u = this.store.byName(x);
      return !u || u.id === me;
    };
    if (ok(n)) return n;
    for (let i = 2; ; i++) {
      const x = n.slice(0, 15 - String(i).length).trim() + " " + i;
      if (ok(x)) return x;
    }
  }
  on_dev(s) {
    s.me();
  }
  on_name(s, m) {
    if (s.room) return;
    const n = cleanName(m.n);
    if (n.length < 2) return this.err(s, "name");
    const u = s.user;
    u.name = this.freeName(n, u.id);
    this.store.rename(u.id, u.name);
    s.me();
    if (s.party) this.partyCast(s.party);
    if (s.lobby) this.lobCast(s.lobby);
    this.presence(s);
  }
  /** Moving to another phone: this phone shows six digits for ten minutes, the other one types them. */
  moves = /* @__PURE__ */ new Map();
  wrong = { n: 0, t: 0 };
  on_move(s) {
    const now = Date.now();
    for (const [c2, v] of this.moves) if (v.exp < now || v.uid === s.user.id) this.moves.delete(c2);
    let c = "";
    do
      c = String(1e5 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e5);
    while (this.moves.has(c));
    this.moves.set(c, { uid: s.user.id, exp: now + 6e5 });
    s.send({ t: "move", c });
  }
  on_moved(s, m) {
    const now = Date.now(), w = this.wrong;
    if (now - w.t > 6e5) {
      w.t = now;
      w.n = 0;
    }
    if (w.n >= 30) return this.err(s, "slow");
    const c = String(m.c ?? ""), v = this.moves.get(c);
    if (!v || v.exp < now) {
      w.n++;
      return this.err(s, "move");
    }
    this.moves.delete(c);
    if (v.uid !== s.user.id) {
      this.store.dropToken(s.key);
      this.store.addToken(s.key, v.uid);
    }
    s.send({ t: "moved" });
  }
  async auth(s, m) {
    const k = String(m.k ?? "");
    if (!/^[0-9a-f]{32,64}$/.test(k)) return this.err(s, "again");
    const h = await sha("dev:" + k), was = m.old ? await sha(String(m.old)) : "";
    if (s.user) {
      s.me();
      return;
    }
    let id = this.store.token(h), u = id ? this.store.byId(id) : null;
    if (!u) {
      id = was ? this.store.token(was) : null;
      u = id ? this.store.byId(id) : null;
      if (!u) {
        if (this.opt.code && String(m.code ?? "") !== this.opt.code) {
          if (++s.tries > 12) {
            this.err(s, "slow");
            return;
          }
          return this.err(s, "code");
        }
        const want = cleanName(m.n);
        u = this.store.create(this.freeName(want.length > 1 ? want : NAMES[Math.floor(Math.random() * NAMES.length)][m.l === "en" ? 0 : 1] + " " + (10 + Math.floor(Math.random() * 90))), "", "");
      }
      this.store.addToken(h, u.id);
    }
    s.key = h;
    const old = this.on.get(u.id);
    if (old && old !== s) {
      const c = s.conn;
      if (old.conn) {
        old.send({ t: "kick" });
        old.conn.close();
      }
      s.user = old.user;
      s.unit = old.unit;
      s.room = old.room;
      s.party = old.party;
      s.lobby = old.lobby;
      if (s.unit) s.unit.ses = s;
      if (s.party) {
        s.party.m.delete(old);
        s.party.m.add(s);
      }
      if (s.lobby) {
        const t = s.lobby.m.get(old) ?? 0;
        s.lobby.m.delete(old);
        s.lobby.m.set(s, t);
        if (s.lobby.host === old) s.lobby.host = s;
      }
      old.unit = null;
      old.room = null;
      old.user = null;
      old.party = null;
      old.lobby = null;
      this.ses.delete(old);
      s.conn = c;
    } else s.user = u;
    if (this.opt.open) this.unlock(s.user);
    this.on.set(u.id, s);
    s.progress();
    s.me();
    this.on_fr(s);
    if (s.unit && s.room) {
      const r = s.room, x = s.unit;
      x.queue = [];
      x.ack = 0;
      s.known = /* @__PURE__ */ new Map();
      s.send({ t: "room", id: r.id, me: x.id, mode: r.mode.kind, info: r.mode.info(), now: r.t, down: [...r.propUp.keys()], traf: [...r.traf], picks: [...r.picks.values()], re: 1 });
      r.mode.sync(x);
    }
    if (s.party) this.partyCast(s.party);
    if (s.lobby) this.lobCast(s.lobby);
    this.presence(s);
  }
  // ---- garage & economy
  /** Open workshop: own every part and module. Works for old accounts too; nothing they have is touched. */
  unlock(u) {
    const d = u.d, add = (l, ids) => {
      const h = new Set(l);
      for (const id of ids) if (!h.has(id)) {
        l.push(id);
        u.dirty = true;
      }
    };
    add(d.parts, Object.keys(PARTS));
    add(d.mods, Object.keys(WMODS));
  }
  on_save(s, m) {
    const d = s.user.d, i = Math.max(0, Math.min(39, m.i | 0));
    if (i > d.builds.length) return;
    d.builds[i] = cleanBuild(m.b, (id) => d.parts.includes(id), (uid) => d.w[uid], (b) => WEAPONS[b]?.mount);
    d.ab = i;
    s.user.dirty = true;
    this.store.save(s.user);
    if (s.unit && s.room && ["roam", "train"].includes(s.room.mode.kind) && (s.unit.safe || s.room.mode.kind === "train")) s.unit.setLook(s.look());
    s.me();
    s.send({ t: "ok", c: "saved" });
  }
  on_pick(s, m) {
    const d = s.user.d;
    if (d.builds[m.i]) {
      d.ab = m.i | 0;
      s.user.dirty = true;
      this.refit(s);
      s.me();
    }
  }
  on_delb(s, m) {
    const d = s.user.d;
    if (d.builds.length > 1 && d.builds[m.i]) {
      d.builds.splice(m.i, 1);
      d.ab = 0;
      s.user.dirty = true;
      s.me();
    }
  }
  /** Recruit a hero (parts, weapons and a ready build) or switch to one already recruited. */
  on_hero(s, m) {
    const d = s.user.d, h = HERO[m.id];
    if (!h) return;
    let i = d.builds.findIndex((b) => b.hero === h.id);
    if (i < 0) {
      const free = this.opt.open;
      if (!free && s.level() < h.lvl) return this.err(s, "lvl");
      if (!free && d.cr < h.cost) return this.err(s, "cr");
      if (d.builds.length >= 40) return this.err(s, "full");
      if (!free) d.cr -= h.cost;
      for (const p of Object.values(h.parts)) if (!d.parts.includes(p)) d.parts.push(p);
      const weapons = { armR: null, armL: null, shR: null, shL: null };
      h.w.forEach((base, k) => {
        if (!base) return;
        const uid = "h" + d.wn++, mods = {};
        for (const sl of slotsFor(WEAPONS[base])) {
          const id = h.mods[k]?.[sl];
          if (id) {
            mods[sl] = id;
            if (!d.mods.includes(id)) d.mods.push(id);
          }
        }
        d.w[uid] = { uid, base, rar: Math.min(5, h.rar), mods };
        weapons[MOUNTS[k]] = uid;
      });
      d.builds.push({ hero: h.id, name: h.n[1], parts: { ...h.parts }, weapons, paint: { ...h.paint } });
      i = d.builds.length - 1;
      const n = d.builds.filter((b) => b.hero).length;
      if (n > (d.c.heroes ?? 0)) s.count("heroes", n - (d.c.heroes ?? 0));
      s.send({ t: "ok", c: "hero", id: h.id });
    }
    d.ab = i;
    s.user.dirty = true;
    this.store.save(s.user);
    this.refit(s);
    s.me();
  }
  refit(s) {
    if (s.unit && s.room && (s.unit.safe || s.room.mode.kind === "train")) s.unit.setLook(s.look());
  }
  on_buy(s, m) {
    const d = s.user.d, p = PARTS[m.id];
    if (!p || d.parts.includes(p.id)) return;
    if (s.level() < p.lvl) return this.err(s, "lvl");
    if (d.cr < p.cost) return this.err(s, "cr");
    d.cr -= p.cost;
    d.parts.push(p.id);
    s.user.dirty = true;
    s.me();
    s.send({ t: "ok", c: "bought" });
  }
  on_craft(s, m) {
    const d = s.user.d, w = WEAPONS[m.id];
    if (!w) return;
    const free = this.opt.open, cr = free ? 0 : Math.max(150, w.cost), al = free ? 0 : 20 + w.lvl * 5;
    if (!free && s.level() < w.lvl) return this.err(s, "lvl");
    if (d.cr < cr) return this.err(s, "cr");
    if (d.al < al) return this.err(s, "al");
    if (Object.keys(d.w).length > 160) return this.err(s, "full");
    d.cr -= cr;
    d.al -= al;
    const uid = "u" + d.wn++;
    d.w[uid] = { uid, base: w.id, rar: 0, mods: {} };
    s.user.dirty = true;
    s.me();
    s.send({ t: "ok", c: "crafted", uid });
  }
  on_mod(s, m) {
    const d = s.user.d, k = WMODS[m.id];
    if (!k || d.mods.includes(k.id)) return;
    if (s.level() < k.lvl) return this.err(s, "lvl");
    if (d.al < k.alloy) return this.err(s, "al");
    d.al -= k.alloy;
    d.mods.push(k.id);
    s.user.dirty = true;
    s.me();
  }
  on_fit(s, m) {
    const d = s.user.d, w = d.w[m.uid];
    if (!w) return;
    const ok = {};
    let n = 0;
    for (const sl of slotsFor(WEAPONS[w.base])) {
      const id = m.mods?.[sl];
      if (typeof id !== "string" || WMODS[id]?.slot !== sl) continue;
      if (!d.mods.includes(id) && w.mods[sl] !== id) continue;
      if (n >= RAR_SOCKETS[w.rar]) break;
      ok[sl] = id;
      n++;
    }
    d.w[w.uid] = { ...w, mods: ok };
    s.user.dirty = true;
    if (s.unit?.safe) s.unit.setLook(s.look());
    s.me();
  }
  on_upg(s, m) {
    const d = s.user.d, w = d.w[m.uid], c = w && UPGRADE[w.rar];
    if (!c) return;
    if (d.cr < c[0]) return this.err(s, "cr");
    if (d.al < c[1]) return this.err(s, "al");
    if (d.cy < c[2]) return this.err(s, "cy");
    d.cr -= c[0];
    d.al -= c[1];
    d.cy -= c[2];
    d.w[w.uid] = { ...w, rar: w.rar + 1 };
    s.user.dirty = true;
    if (s.unit?.safe) s.unit.setLook(s.look());
    s.me();
    s.send({ t: "ok", c: "upg" });
  }
  on_scrap(s, m) {
    const d = s.user.d, w = d.w[m.uid];
    if (!w || Object.keys(d.w).length < 2 || d.builds.some((b) => Object.values(b.weapons).includes(w.uid))) return this.err(s, "used");
    delete d.w[w.uid];
    d.al += (this.opt.open ? 0 : 12) + w.rar * 25;
    s.user.dirty = true;
    s.me();
  }
  on_set(s, m) {
    const d = s.user.d;
    if (typeof m.pvp === "boolean") d.pvp = m.pvp;
    if (typeof m.easy === "boolean") d.easy = m.easy;
    s.user.dirty = true;
    if (s.unit && s.room?.mode.kind === "roam") s.unit.peace = !d.pvp;
    if (s.unit) s.unit.takeMul = d.easy ? 0.6 : 1;
    s.me();
  }
  // ---- rooms, lobbies, matchmaking
  /** Start playing right next to a friend, wherever they are in the city. */
  on_join(s, m) {
    const f = this.on.get(m.id | 0);
    if (!f || f === s || !f.unit || f.room?.mode.kind !== "roam") return this.err(s, "nojoin");
    this.leaveLobby(s);
    if (s.room !== f.room) this.enter(s, f.room);
    const v = f.unit, M2 = f.room.mode, [x, z] = M2.freeSpot(v.b.x + 7, v.b.z + 5);
    if (s.unit) f.room.respawn(s.unit, x, z, Math.atan2(v.b.x - x, v.b.z - z), Math.max(f.room.col.floor(x, z, v.b.y + 2, 2), -40));
    f.send({ t: "note", c: "joined", n: s.user.name });
  }
  on_emo(s, m) {
    const u = s.unit;
    if (!u || !s.room || u.dead || s.room.sec < u.emoT) return;
    u.emoT = s.room.sec + 0.7;
    s.room.ev(u.b.x, u.b.z, "em", u.id, Math.max(0, Math.min(4, m.k | 0)));
  }
  /** Back to the plaza from anywhere: the way out of any corner of the map. */
  on_home(s) {
    if (s.unit && s.room?.mode.kind === "roam") s.room.mode.join(s.unit);
  }
  on_roam(s, m) {
    this.leaveLobby(s);
    this.roam(s, !!m.coop);
  }
  /** Start or join a mission directly from a list. */
  on_go(s, m) {
    if (s.room?.mode.kind !== "roam") {
      this.leaveLobby(s);
      this.roam(s, !!m.coop);
    }
    const M2 = s.room.mode, w = M2.go(String(m.id), s.unit);
    if (w > 0) s.send({ t: "err", c: "cool", n: w });
  }
  on_train(s) {
    this.leaveLobby(s);
    this.enter(s, this.room("train" + s.user.id, () => new Training()));
  }
  on_leave(s) {
    if (s.unit && s.room) s.room.remove(s.unit);
    this.presence(s);
    s.send({ t: "left" });
  }
  on_q(s) {
    if (this.queue.includes(s)) return;
    s.queued = "ranked";
    this.queue.push(s);
    this.queue = this.queue.filter((q) => q.conn && q.user);
    this.queue.sort((a, b) => a.user.rating - b.user.rating);
    if (this.queue.length >= 2) {
      let bi = 0, bd = 1e9;
      for (let i = 0; i + 1 < this.queue.length; i++) {
        const d = this.queue[i + 1].user.rating - this.queue[i].user.rating;
        if (d < bd) {
          bd = d;
          bi = i;
        }
      }
      const [a, b] = this.queue.splice(bi, 2);
      this.match([[a, 1], [b, 2]], () => new Arena(2, -1, true, 2));
    }
    for (const q of this.queue) q.send({ t: "q", n: this.queue.length });
  }
  on_unq(s) {
    this.unq(s);
    s.send({ t: "q", n: 0 });
  }
  unq(s) {
    this.queue = this.queue.filter((q) => q !== s);
    s.queued = "";
  }
  match(L2, mk, id = "m" + this.rid++) {
    const r = this.room(id, mk);
    for (const [s, t] of L2) {
      s.wantTeam = t;
      s.lobby = null;
      this.enter(s, r);
      s.wantTeam = 0;
    }
    return r;
  }
  on_lob(s, m) {
    if (m.op === "new") {
      this.leaveLobby(s);
      let code = "";
      do
        code = String(1e3 + Math.floor(Math.random() * 9e3));
      while (this.lobbies.has(code));
      const l2 = { code, host: s, mode: "duel", arena: 0, size: 1, m: /* @__PURE__ */ new Map([[s, 1]]) };
      s.lobby = l2;
      this.lobbies.set(code, l2);
      if (s.party) {
        for (const p of s.party.m) if (p !== s) p.send({ t: "linv", code, from: s.user.name });
      }
      this.lobCast(l2);
      return;
    }
    if (m.op === "join") {
      const l2 = this.lobbies.get(String(m.code));
      if (!l2) return this.err(s, "lobby");
      if (l2.m.size >= 16) return this.err(s, "full");
      this.leaveLobby(s);
      s.lobby = l2;
      const a = [...l2.m.values()], c1 = a.filter((t) => t === 1).length, c2 = a.filter((t) => t === 2).length;
      l2.m.set(s, c1 <= c2 ? 1 : 2);
      this.lobCast(l2);
      return;
    }
    const l = s.lobby;
    if (!l) return;
    if (m.op === "leave") {
      this.leaveLobby(s);
      return;
    }
    if (m.op === "team") {
      l.m.set(s, m.n === 2 ? 2 : 1);
      this.lobCast(l);
      return;
    }
    if (m.op === "inv") {
      const f = [...this.on.values()].find((x) => x.user.name === m.name);
      f?.send({ t: "linv", code: l.code, from: s.user.name });
      return;
    }
    if (l.host !== s) return;
    if (m.op === "set") {
      if (["duel", "ffa", "waves", "br", "cup"].includes(m.mode)) l.mode = m.mode;
      if (Number.isInteger(m.arena)) l.arena = Math.max(0, Math.min(ARENAS.length - 1, m.arena));
      if ([1, 2, 4].includes(m.size)) l.size = m.size;
      this.lobCast(l);
      return;
    }
    if (m.op === "start") this.startLobby(l);
  }
  startLobby(l) {
    const L2 = [...l.m.entries()].filter(([s]) => s.conn), n = L2.length;
    if (l.mode !== "waves" && n < 2) return this.err(l.host, "few");
    if (l.mode === "duel" && new Set(L2.map((x) => x[1])).size < 2) return this.err(l.host, "teams");
    this.lobbies.delete(l.code);
    for (const [s] of L2) s.lobby = null;
    if (l.mode === "duel") this.match(L2, () => new Arena(2, l.arena, false, n));
    else if (l.mode === "ffa") this.match(L2.map(([s], i) => [s, i + 1]), () => new Arena(Math.max(3, n), l.arena, false, n));
    else if (l.mode === "waves") this.match(L2, () => new Waves(l.arena, n));
    else if (l.mode === "br") this.match(L2, () => new BattleRoyale(l.size, n));
    else {
      const id = "c" + this.rid++;
      this.cups.set(id, { alive: L2.map((x) => x[0]).sort(() => Math.random() - 0.5), pend: 0, round: 0, winners: [], arena: l.arena });
      this.cupRound(id);
    }
  }
  cupRound(id) {
    const c = this.cups.get(id);
    c.round++;
    c.winners = [];
    const A2 = c.alive.filter((s) => s.user);
    if (A2.length < 2) {
      this.cups.delete(id);
      if (A2[0]) {
        A2[0].reward({ xp: 300, cr: 500, al: 60, cy: 1 }, "cup");
        for (const s of this.on.values()) s.send({ t: "chat", ch: "sys", c: "cup_win", n: A2[0].user.name });
      }
      return;
    }
    if (A2.length % 2) c.winners.push(A2.pop());
    c.pend = A2.length / 2;
    for (const s of c.winners) s.send({ t: "note", c: "cup_bye" });
    for (let i = 0; i < A2.length; i += 2) this.match([[A2[i], 1], [A2[i + 1], 2]], () => new Arena(2, c.arena, false, 2), id + "-" + c.round + "-" + i);
  }
  leaveLobby(s) {
    const l = s.lobby;
    if (!l) return;
    s.lobby = null;
    l.m.delete(s);
    s.send({ t: "lob", l: null });
    if (!l.m.size) this.lobbies.delete(l.code);
    else {
      if (l.host === s) l.host = [...l.m.keys()][0];
      this.lobCast(l);
    }
  }
  lobCast(l) {
    const o = { t: "lob", l: { code: l.code, host: l.host.user?.name, mode: l.mode, arena: l.arena, size: l.size, m: [...l.m].map(([s, t]) => ({ n: s.user?.name, t, r: computeStats(s.look()).rating, lv: s.level() })) } };
    for (const s of l.m.keys()) s.send(o);
  }
  on_duel(s, m) {
    const f = [...this.on.values()].find((x) => x.user.name === m.to);
    if (!f || f === s) return this.err(s, "offline");
    f.invites.add(s.user.id);
    const st2 = computeStats(s.look());
    f.send({ t: "duel", from: s.user.name, id: s.user.id, look: s.look(), r: st2.rating, rating: s.user.rating, lv: s.level() });
    s.send({ t: "ok", c: "duel_sent" });
  }
  on_duelok(s, m) {
    const f = this.on.get(m.id);
    if (!f || !s.invites.delete(m.id)) return this.err(s, "offline");
    if (!m.ok) {
      f.send({ t: "note", c: "duel_no", n: s.user.name });
      return;
    }
    this.match([[f, 1], [s, 2]], () => new Arena(2, -1, false, 2));
  }
  on_spec(s, m) {
    const u = s.unit;
    if (u?.dead) u.spec = m.id | 0;
  }
  on_look(s, m) {
    const f = [...this.on.values()].find((x) => x.user.name === m.n), u = f?.user ?? this.store.byName(String(m.n ?? ""));
    if (!u) return;
    const d = u.d, b = d.builds[d.ab] ?? d.builds[0];
    s.send({ t: "prof", n: u.name, xp: u.xp, rating: u.rating, kills: u.kills, wins: u.wins, c: d.c, ach: d.ach, on: !!f, look: { ...b.size ? { size: b.size } : {}, name: b.name, parts: b.parts, paint: b.paint, weapons: MOUNTS.map((k) => b.weapons[k] ? d.w[b.weapons[k]] : null) } });
  }
  // ---- social
  on_chat(s, m) {
    const x = String(m.m ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 160);
    if (!x) return;
    const o = { t: "chat", ch: m.ch === "party" ? "party" : "all", n: s.user.name, m: x };
    for (const f of m.ch === "party" && s.party ? s.party.m : this.on.values()) f.send(o);
  }
  on_mark(s, m) {
    if (!s.unit || !s.room || !Number.isFinite(m.x) || !Number.isFinite(m.z)) return;
    for (const u of s.room.players()) if (u.ses && (u.team === s.unit.team && u.team > 0 || s.party && u.ses.party === s.party || u.ses === s)) u.ses.send({ t: "mark", n: s.user.name, x: m.x, z: m.z });
  }
  on_fr(s) {
    if (!s.user) return;
    const L2 = this.store.friends(s.user.id), ids = new Set(L2.map((f) => f.id));
    s.send({ t: "fr", f: L2.map((f) => ({ ...f, on: this.on.has(f.id), at: this.on.get(f.id)?.room?.mode.kind ?? "" })), on: [...this.on.values()].filter((x) => x !== s && !ids.has(x.user.id)).slice(0, 30).map((x) => ({ id: x.user.id, name: x.user.name, rating: x.user.rating, at: x.room?.mode.kind ?? "" })) });
  }
  on_fadd(s, m) {
    const u = this.store.byName(String(m.n ?? ""));
    if (!u || u.id === s.user.id) return this.err(s, "nouser");
    this.store.befriend(s.user.id, u.id);
    this.on_fr(s);
    const f = this.on.get(u.id);
    if (f) {
      this.on_fr(f);
      f.send({ t: "note", c: "fr_req", n: s.user.name });
    }
  }
  on_fdel(s, m) {
    this.store.unfriend(s.user.id, m.id | 0);
    this.on_fr(s);
    const f = this.on.get(m.id | 0);
    if (f) this.on_fr(f);
  }
  presence(s) {
    if (!s.user) return;
    for (const o of this.on.values()) if (o !== s) this.on_fr(o);
  }
  on_pinv(s, m) {
    const f = [...this.on.values()].find((x) => x.user.name === m.n);
    if (!f || f === s) return this.err(s, "offline");
    if (!s.party) s.party = { id: this.pid++, m: /* @__PURE__ */ new Set([s]) };
    f.send({ t: "pinv", from: s.user.name, id: s.party.id });
    this.partyCast(s.party);
    s.send({ t: "ok", c: "inv_sent" });
  }
  on_pacc(s, m) {
    const h = [...this.on.values()].find((x) => x.party?.id === m.id);
    if (!h?.party || h.party.m.size >= 8) return this.err(s, "offline");
    if (s.party) this.leaveParty(s);
    s.party = h.party;
    s.party.m.add(s);
    this.partyCast(s.party);
  }
  on_plv(s) {
    this.leaveParty(s);
  }
  leaveParty(s) {
    const p = s.party;
    if (!p) return;
    s.party = null;
    p.m.delete(s);
    s.send({ t: "party", m: [] });
    if (p.m.size === 1) {
      const [l] = p.m;
      l.party = null;
      l.send({ t: "party", m: [] });
    } else this.partyCast(p);
  }
  partyCast(p) {
    const o = { t: "party", id: p.id, m: [...p.m].map((s) => ({ n: s.user?.name, u: s.unit?.id ?? 0 })) };
    for (const s of p.m) s.send(o);
  }
  on_board(s, m) {
    const by = ["rating", "kills", "xp", "wins"].find((x) => x === m.by) ?? "rating";
    for (const o of this.on.values()) if (o.user?.dirty) this.store.save(o.user);
    s.send({ t: "board", by, r: this.store.board(by) });
  }
  on_hist(s) {
    s.send({ t: "hist", r: this.store.history(s.user.id) });
  }
  // ---- results
  recordMatch(kind, units, win, rows, ranked) {
    const P2 = units.filter((u) => u.ses?.user);
    if (ranked && P2.length === 2 && win != null) {
      const [a, b] = P2, ra = a.ses.user.rating, rb = b.ses.user.rating, e = 1 / (1 + 10 ** ((rb - ra) / 400)), sa = a.team === win ? 1 : 0, d = Math.round(32 * (sa - e));
      a.ses.user.rating = Math.max(100, ra + d);
      b.ses.user.rating = Math.max(100, rb - d);
      rows.forEach((r) => r.dr = r.id === a.id ? d : r.id === b.id ? -d : 0);
    }
    for (const u of P2) {
      const w = win != null && u.team === win, S2 = u.ses;
      S2.reward({ xp: 60 + u.st.dmg * 0.05 + u.st.kills * 35 + (w ? 140 : 0), cr: 70 + u.st.dmg * 0.05 + u.st.kills * 40 + (w ? 170 : 0), al: 10 + (w ? 25 : 0) }, "match");
      S2.count("matches", 1);
      if (w && kind !== "waves") {
        S2.user.wins++;
        S2.count("wins", 1);
        if (kind === "br") {
          S2.count("brwins", 1);
          S2.drop(randomWeapon(3));
        }
      }
      const r = rows.find((r2) => r2.id === u.id);
      if (r) {
        r.xp = u.st.xp;
        r.cr = u.st.cr;
        r.al = u.st.al;
      }
      S2.user.dirty = true;
      this.store.save(S2.user);
      S2.me();
    }
    this.store.addMatch(kind, { win, rows: rows.map((r) => ({ name: r.name, team: r.team, win: r.win, dmg: r.dmg, taken: r.taken, kills: r.kills, acc: r.acc, time: r.time, dr: r.dr })) }, P2.map((u) => u.ses.user.id));
    const room = P2[0]?.ses?.room, id = room?.id.startsWith("c") && room.id !== "city" && room.id !== "coop" ? room.id.split("-")[0] : "", c = this.cups.get(id);
    if (c) {
      const w = P2.find((u) => u.team === win)?.ses ?? P2[0]?.ses;
      if (w) c.winners.push(w);
      if (--c.pend <= 0) setTimeout(() => {
        c.alive = c.winners;
        this.cupRound(id);
      }, 9e3);
    }
  }
};

// server/cookie.ts
function keyCookie(type, body, https) {
  if (!(type ?? "").startsWith("application/json")) return null;
  let k = "";
  try {
    k = String(JSON.parse(body).k ?? "");
  } catch {
    return null;
  }
  return /^[0-9a-f]{32,64}$/.test(k) ? `cf_id=${k}; Max-Age=34560000; Path=/; SameSite=Lax${https ? "; Secure" : ""}` : null;
}

// server/store.ts
var newData = () => {
  const d = { parts: [...STARTER_PARTS], mods: [], w: {}, builds: [], ab: 0, cr: 900, al: 90, cy: 0, c: {}, ach: [], sec: [], con: { day: 0, base: {}, done: [] }, pvp: false, easy: false, wn: 3 };
  for (const h of HEROES) {
    if (h.cost || h.lvl > 1) continue;
    for (const p of Object.values(h.parts)) if (!d.parts.includes(p)) d.parts.push(p);
    const weapons = {};
    h.w.forEach((base, k) => {
      weapons[MOUNTS[k]] = null;
      if (base) {
        const uid = "s" + d.wn++;
        d.w[uid] = { uid, base, rar: 0, mods: {} };
        weapons[MOUNTS[k]] = uid;
      }
    });
    d.builds.push({ hero: h.id, name: h.n[1], parts: { ...h.parts }, weapons, paint: { ...h.paint } });
  }
  d.c.heroes = d.builds.length;
  return d;
};
function upgrade(d) {
  if (d.builds.some((b) => b.hero)) return d;
  const n = newData();
  for (const p of n.parts) if (!d.parts.includes(p)) d.parts.push(p);
  for (const b of n.builds) {
    for (const k in b.weapons) {
      const u = b.weapons[k];
      if (!u) continue;
      const id = "v" + d.wn++;
      d.w[id] = { ...n.w[u], uid: id };
      b.weapons[k] = id;
    }
    d.builds.push(b);
  }
  d.c.heroes = n.builds.length;
  return d;
}
var Store = class {
  constructor(db2) {
    this.db = db2;
    db2.run("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, lname TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, salt TEXT NOT NULL, xp INTEGER DEFAULT 0, rating INTEGER DEFAULT 1000, kills INTEGER DEFAULT 0, wins INTEGER DEFAULT 0, data TEXT NOT NULL, created INTEGER NOT NULL)");
    db2.run("CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL)");
    db2.run("CREATE TABLE IF NOT EXISTS friends(a INTEGER NOT NULL, b INTEGER NOT NULL, ok INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(a,b))");
    db2.run("CREATE TABLE IF NOT EXISTS matches(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, mode TEXT NOT NULL, data TEXT NOT NULL)");
    db2.run("CREATE TABLE IF NOT EXISTS match_players(mid INTEGER NOT NULL, uid INTEGER NOT NULL, PRIMARY KEY(uid, mid))");
    db2.run("CREATE INDEX IF NOT EXISTS ix_users_rating ON users(rating)");
  }
  db;
  row(r) {
    const d = upgrade({ ...newData(), ...JSON.parse(r.data) });
    return { id: Number(r.id), name: r.name, xp: Number(r.xp), rating: Number(r.rating), kills: Number(r.kills), wins: Number(r.wins), d };
  }
  create(name, pass, salt) {
    const l = name.toLowerCase();
    if (this.db.all("SELECT id FROM users WHERE lname=?", l).length) return null;
    this.db.run("INSERT INTO users(name,lname,pass,salt,data,created) VALUES(?,?,?,?,?,?)", name, l, pass, salt, JSON.stringify(newData()), Date.now());
    return this.byName(name);
  }
  byName(name) {
    const r = this.db.all("SELECT * FROM users WHERE lname=?", name.toLowerCase());
    return r[0] ? this.row(r[0]) : null;
  }
  byId(id) {
    const r = this.db.all("SELECT * FROM users WHERE id=?", id);
    return r[0] ? this.row(r[0]) : null;
  }
  rename(id, name) {
    this.db.run("UPDATE users SET name=?,lname=? WHERE id=?", name, name.toLowerCase(), id);
  }
  save(u) {
    this.db.run("UPDATE users SET xp=?,rating=?,kills=?,wins=?,data=? WHERE id=?", Math.round(u.xp), Math.round(u.rating), u.kills, u.wins, JSON.stringify(u.d), u.id);
    u.dirty = false;
  }
  addToken(hash, uid) {
    this.db.run("DELETE FROM sessions WHERE exp<?", Date.now());
    this.db.run("INSERT INTO sessions(hash,uid,exp) VALUES(?,?,?)", hash, uid, Date.now() + 3650 * 864e5);
  }
  token(hash) {
    const r = this.db.all("SELECT uid FROM sessions WHERE hash=? AND exp>?", hash, Date.now());
    return r[0] ? Number(r[0].uid) : null;
  }
  dropToken(hash) {
    this.db.run("DELETE FROM sessions WHERE hash=?", hash);
  }
  friends(id) {
    return this.db.all("SELECT u.id,u.name,u.rating,f.ok,(f.a=?) AS mine FROM friends f JOIN users u ON u.id=CASE WHEN f.a=? THEN f.b ELSE f.a END WHERE f.a=? OR f.b=?", id, id, id, id).map((r) => ({ id: Number(r.id), name: r.name, ok: !!Number(r.ok), mine: !!Number(r.mine), rating: Number(r.rating) }));
  }
  befriend(a, b) {
    const r = this.db.all("SELECT a,ok FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", a, b, b, a)[0];
    if (!r) this.db.run("INSERT INTO friends(a,b,ok) VALUES(?,?,0)", a, b);
    else if (Number(r.a) === b) this.db.run("UPDATE friends SET ok=1 WHERE a=? AND b=?", b, a);
  }
  unfriend(a, b) {
    this.db.run("DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", a, b, b, a);
  }
  addMatch(mode, data, uids) {
    this.db.run("INSERT INTO matches(at,mode,data) VALUES(?,?,?)", Date.now(), mode, JSON.stringify(data));
    const id = Number(this.db.all("SELECT MAX(id) AS m FROM matches")[0].m);
    for (const u of uids) this.db.run("INSERT INTO match_players(mid,uid) VALUES(?,?)", id, u);
  }
  history(uid) {
    return this.db.all("SELECT m.at,m.mode,m.data FROM match_players p JOIN matches m ON m.id=p.mid WHERE p.uid=? ORDER BY m.id DESC LIMIT 20", uid).map((r) => ({ at: Number(r.at), mode: r.mode, ...JSON.parse(r.data) }));
  }
  board(by) {
    return this.db.all(`SELECT name,rating,kills,wins,xp FROM users ORDER BY ${by} DESC, id LIMIT 30`).map((r) => ({ name: r.name, rating: Number(r.rating), kills: Number(r.kills), wins: Number(r.wins), xp: Number(r.xp) }));
  }
};

// server/node.ts
var here = path.dirname(fileURLToPath(import.meta.url));
var pub = path.join(here, "public");
var port = +(process.env.PORT ?? 8080);
var file = process.env.DB ?? path.join(here, "..", "corefall.db");
var db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL");
var cache = /* @__PURE__ */ new Map();
var st = (q) => {
  let s = cache.get(q);
  if (!s) cache.set(q, s = db.prepare(q));
  return s;
};
var sql = { run: (q, ...p) => {
  st(q).run(...p);
}, all: (q, ...p) => st(q).all(...p) };
var hub = new Hub(new Store(sql), { code: process.env.INVITE_CODE || void 0, open: process.env.OPEN_ALL !== "0" });
var MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png" };
var srv = http.createServer((q, r) => {
  const u = decodeURIComponent((q.url ?? "/").split("?")[0]);
  if (u === "/health") {
    r.end(JSON.stringify({ players: hub.on.size, rooms: hub.rooms.size, tickMs: +hub.load.toFixed(3) }));
    return;
  }
  if (u === "/id") {
    let d = "";
    q.on("data", (x) => {
      if (d.length < 300) d += x;
    });
    q.on("end", () => {
      const c = q.method === "POST" ? keyCookie(q.headers["content-type"], d, q.headers["x-forwarded-proto"] === "https") : null;
      if (c) r.setHeader("set-cookie", c);
      r.statusCode = c ? 204 : 400;
      r.end();
    });
    return;
  }
  const f = path.normalize(path.join(pub, u === "/" ? "index.html" : u));
  if (!f.startsWith(pub) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    r.statusCode = 404;
    r.end("not found");
    return;
  }
  r.setHeader("content-type", MIME[path.extname(f)] ?? "application/octet-stream");
  r.setHeader("cache-control", u.includes("fonts/") ? "max-age=31536000" : "no-cache");
  fs.createReadStream(f).pipe(r);
});
var wss = new import_websocket_server.default({ server: srv, path: "/ws", maxPayload: 16384, perMessageDeflate: false });
wss.on("connection", (w) => {
  w.binaryType = "arraybuffer";
  const c = { send: (d) => {
    if (w.readyState !== 1) return;
    if (w.bufferedAmount < 1e6) w.send(d);
    else if (typeof d === "string") w.terminate();
  }, close: () => w.close() };
  const s = hub.open(c);
  w.on("message", (d, bin) => void hub.msg(s, bin ? d : Buffer.from(d).toString()));
  w.on("close", () => hub.close(s, c));
  w.on("error", () => w.close());
});
var bye = () => {
  for (const s of hub.on.values()) if (s.user) hub.store.save(s.user);
  db.close();
  process.exit(0);
};
process.on("SIGINT", bye);
process.on("SIGTERM", bye);
srv.listen(port, () => {
  console.log(`COREFALL server ready
  this computer : http://localhost:${port}`);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l ?? []) if (a.family === "IPv4" && !a.internal) console.log(`  same Wi-Fi    : http://${a.address}:${port}`);
});
