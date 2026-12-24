var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x3) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x3, {
  get: (a, b4) => (typeof require !== "undefined" ? require : a)[b4]
}) : x3)(function(x3) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x3 + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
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

// node_modules/ini/lib/ini.js
var require_ini = __commonJS({
  "node_modules/ini/lib/ini.js"(exports, module2) {
    var { hasOwnProperty } = Object.prototype;
    var encode = (obj, opt = {}) => {
      if (typeof opt === "string") {
        opt = { section: opt };
      }
      opt.align = opt.align === true;
      opt.newline = opt.newline === true;
      opt.sort = opt.sort === true;
      opt.whitespace = opt.whitespace === true || opt.align === true;
      opt.platform = opt.platform || typeof process !== "undefined" && process.platform;
      opt.bracketedArray = opt.bracketedArray !== false;
      const eol2 = opt.platform === "win32" ? "\r\n" : "\n";
      const separator = opt.whitespace ? " = " : "=";
      const children = [];
      const keys = opt.sort ? Object.keys(obj).sort() : Object.keys(obj);
      let padToChars = 0;
      if (opt.align) {
        padToChars = safe(
          keys.filter((k2) => obj[k2] === null || Array.isArray(obj[k2]) || typeof obj[k2] !== "object").map((k2) => Array.isArray(obj[k2]) ? `${k2}[]` : k2).concat([""]).reduce((a, b4) => safe(a).length >= safe(b4).length ? a : b4)
        ).length;
      }
      let out2 = "";
      const arraySuffix = opt.bracketedArray ? "[]" : "";
      for (const k2 of keys) {
        const val = obj[k2];
        if (val && Array.isArray(val)) {
          for (const item of val) {
            out2 += safe(`${k2}${arraySuffix}`).padEnd(padToChars, " ") + separator + safe(item) + eol2;
          }
        } else if (val && typeof val === "object") {
          children.push(k2);
        } else {
          out2 += safe(k2).padEnd(padToChars, " ") + separator + safe(val) + eol2;
        }
      }
      if (opt.section && out2.length) {
        out2 = "[" + safe(opt.section) + "]" + (opt.newline ? eol2 + eol2 : eol2) + out2;
      }
      for (const k2 of children) {
        const nk = splitSections(k2, ".").join("\\.");
        const section = (opt.section ? opt.section + "." : "") + nk;
        const child = encode(obj[k2], {
          ...opt,
          section
        });
        if (out2.length && child.length) {
          out2 += eol2;
        }
        out2 += child;
      }
      return out2;
    };
    function splitSections(str, separator) {
      var lastMatchIndex = 0;
      var lastSeparatorIndex = 0;
      var nextIndex = 0;
      var sections = [];
      do {
        nextIndex = str.indexOf(separator, lastMatchIndex);
        if (nextIndex !== -1) {
          lastMatchIndex = nextIndex + separator.length;
          if (nextIndex > 0 && str[nextIndex - 1] === "\\") {
            continue;
          }
          sections.push(str.slice(lastSeparatorIndex, nextIndex));
          lastSeparatorIndex = nextIndex + separator.length;
        }
      } while (nextIndex !== -1);
      sections.push(str.slice(lastSeparatorIndex));
      return sections;
    }
    var decode = (str, opt = {}) => {
      opt.bracketedArray = opt.bracketedArray !== false;
      const out2 = /* @__PURE__ */ Object.create(null);
      let p = out2;
      let section = null;
      const re2 = /^\[([^\]]*)\]\s*$|^([^=]+)(=(.*))?$/i;
      const lines = str.split(/[\r\n]+/g);
      const duplicates = {};
      for (const line of lines) {
        if (!line || line.match(/^\s*[;#]/) || line.match(/^\s*$/)) {
          continue;
        }
        const match = line.match(re2);
        if (!match) {
          continue;
        }
        if (match[1] !== void 0) {
          section = unsafe(match[1]);
          if (section === "__proto__") {
            p = /* @__PURE__ */ Object.create(null);
            continue;
          }
          p = out2[section] = out2[section] || /* @__PURE__ */ Object.create(null);
          continue;
        }
        const keyRaw = unsafe(match[2]);
        let isArray;
        if (opt.bracketedArray) {
          isArray = keyRaw.length > 2 && keyRaw.slice(-2) === "[]";
        } else {
          duplicates[keyRaw] = (duplicates?.[keyRaw] || 0) + 1;
          isArray = duplicates[keyRaw] > 1;
        }
        const key = isArray ? keyRaw.slice(0, -2) : keyRaw;
        if (key === "__proto__") {
          continue;
        }
        const valueRaw = match[3] ? unsafe(match[4]) : true;
        const value = valueRaw === "true" || valueRaw === "false" || valueRaw === "null" ? JSON.parse(valueRaw) : valueRaw;
        if (isArray) {
          if (!hasOwnProperty.call(p, key)) {
            p[key] = [];
          } else if (!Array.isArray(p[key])) {
            p[key] = [p[key]];
          }
        }
        if (Array.isArray(p[key])) {
          p[key].push(value);
        } else {
          p[key] = value;
        }
      }
      const remove = [];
      for (const k2 of Object.keys(out2)) {
        if (!hasOwnProperty.call(out2, k2) || typeof out2[k2] !== "object" || Array.isArray(out2[k2])) {
          continue;
        }
        const parts = splitSections(k2, ".");
        p = out2;
        const l2 = parts.pop();
        const nl = l2.replace(/\\\./g, ".");
        for (const part of parts) {
          if (part === "__proto__") {
            continue;
          }
          if (!hasOwnProperty.call(p, part) || typeof p[part] !== "object") {
            p[part] = /* @__PURE__ */ Object.create(null);
          }
          p = p[part];
        }
        if (p === out2 && nl === l2) {
          continue;
        }
        p[nl] = out2[k2];
        remove.push(k2);
      }
      for (const del of remove) {
        delete out2[del];
      }
      return out2;
    };
    var isQuoted = (val) => {
      return val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'");
    };
    var safe = (val) => {
      if (typeof val !== "string" || val.match(/[=\r\n]/) || val.match(/^\[/) || val.length > 1 && isQuoted(val) || val !== val.trim()) {
        return JSON.stringify(val);
      }
      return val.split(";").join("\\;").split("#").join("\\#");
    };
    var unsafe = (val) => {
      val = (val || "").trim();
      if (isQuoted(val)) {
        if (val.charAt(0) === "'") {
          val = val.slice(1, -1);
        }
        try {
          val = JSON.parse(val);
        } catch {
        }
      } else {
        let esc = false;
        let unesc = "";
        for (let i = 0, l2 = val.length; i < l2; i++) {
          const c4 = val.charAt(i);
          if (esc) {
            if ("\\;#".indexOf(c4) !== -1) {
              unesc += c4;
            } else {
              unesc += "\\" + c4;
            }
            esc = false;
          } else if (";#".indexOf(c4) !== -1) {
            break;
          } else if (c4 === "\\") {
            esc = true;
          } else {
            unesc += c4;
          }
        }
        if (esc) {
          unesc += "\\";
        }
        return unesc.trim();
      }
      return val;
    };
    module2.exports = {
      parse: decode,
      decode,
      stringify: encode,
      encode,
      safe,
      unsafe
    };
  }
});

// node_modules/@php-wasm/logger/index.js
var v = "playground-log";
var d = (e, ...r) => {
  T.dispatchEvent(
    new CustomEvent(v, {
      detail: {
        log: e,
        args: r
      }
    })
  );
};
var E = (e, ...r) => {
  switch (typeof e.message == "string" ? Reflect.set(e, "message", c(e.message)) : e.message.message && typeof e.message.message == "string" && Reflect.set(
    e.message,
    "message",
    c(e.message.message)
  ), e.severity) {
    case o.Debug:
      console.debug(e.message, ...r);
      break;
    case o.Info:
      console.info(e.message, ...r);
      break;
    case o.Warn:
      console.warn(e.message, ...r);
      break;
    case o.Error:
      console.error(e.message, ...r);
      break;
    case o.Fatal:
      console.error(e.message, ...r);
      break;
    default:
      console.log(e.message, ...r);
  }
};
var w = (e) => e instanceof Error ? [e.message, e.stack].join(`
`) : JSON.stringify(e, null, 2);
var g = [];
var f = (e) => {
  g.push(e);
};
var l = (e) => {
  if (e.raw === true)
    f(e.message);
  else {
    const r = M(
      typeof e.message == "object" ? w(e.message) : e.message,
      e.severity,
      e.prefix ?? n.JS
    );
    f(r);
  }
};
var o = {
  Fatal: { name: "fatal", level: 0 },
  Error: { name: "error", level: 1 },
  Warn: { name: "warn", level: 2 },
  Log: { name: "log", level: 3 },
  Info: { name: "info", level: 4 },
  Debug: { name: "debug", level: 5 }
};
var n = {
  WASM: "Wasm Crash",
  PHP: "PHP",
  JS: "JavaScript"
};
var b = class extends EventTarget {
  // constructor
  constructor(r = []) {
    super(), this.fatalErrorEvent = "playground-fatal-error", this.severity = o.Info, this.handlers = r;
  }
  /**
   * Get all logs.
   * @returns string[]
   */
  getLogs() {
    return this.handlers.includes(l) ? [...g] : (this.error(`Logs aren't stored because the logToMemory handler isn't registered.
				If you're using a custom logger instance, make sure to register logToMemory handler.
			`), []);
  }
  /**
   * Log message with severity.
   *
   * @param log Log
   * @param args any
   */
  logMessage(r, ...t) {
    const s = {
      ...r,
      severity: r.severity ?? o.Log
    };
    for (const a of this.handlers)
      s.severity.level <= this.severity.level && a(s, ...t);
  }
  /**
   * Filter message based on severity
   * @param severity LogSeverity
   */
  setSeverityFilterLevel(r) {
    this.severity = r;
  }
  /**
   * Log message
   *
   * @param message any
   * @param args any
   */
  log(r, ...t) {
    this.logMessage(
      {
        message: r,
        severity: o.Log,
        prefix: n.JS,
        raw: false
      },
      ...t
    );
  }
  /**
   * Log debug message
   *
   * @param message any
   * @param args any
   */
  debug(r, ...t) {
    this.logMessage(
      {
        message: r,
        severity: o.Debug,
        prefix: n.JS,
        raw: false
      },
      ...t
    );
  }
  /**
   * Log info message
   *
   * @param message any
   * @param args any
   */
  info(r, ...t) {
    this.logMessage(
      {
        message: r,
        severity: o.Info,
        prefix: n.JS,
        raw: false
      },
      ...t
    );
  }
  /**
   * Log warning message
   *
   * @param message any
   * @param args any
   */
  warn(r, ...t) {
    this.logMessage(
      {
        message: r,
        severity: o.Warn,
        prefix: n.JS,
        raw: false
      },
      ...t
    );
  }
  /**
   * Log error message
   *
   * @param message any
   * @param args any
   */
  error(r, ...t) {
    this.logMessage(
      {
        message: r,
        severity: o.Error,
        prefix: n.JS,
        raw: false
      },
      ...t
    );
  }
};
var P = () => {
  try {
    if (false)
      return [l, d];
  } catch {
  }
  return [l, E, d];
};
var T = new b(P());
var c = (e) => e.replace(/\t/g, "");
var M = (e, r, t) => {
  const s = /* @__PURE__ */ new Date(), a = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC"
  }).format(s).replace(/ /g, "-"), y3 = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
    timeZoneName: "short"
  }).format(s), p = a + " " + y3;
  return e = c(e), `[${p}] ${t} ${r.name}: ${e}`;
};

// node_modules/@php-wasm/util/index.js
var m = Symbol("SleepFinished");
function b2(i) {
  return new Promise((e) => {
    setTimeout(() => e(m), i);
  });
}
var E2 = class extends Error {
  constructor() {
    super("Acquiring lock timed out");
  }
};
var v2 = class {
  constructor({ concurrency: e, timeout: t }) {
    this._running = 0, this.concurrency = e, this.timeout = t, this.queue = [];
  }
  get remaining() {
    return this.concurrency - this.running;
  }
  get running() {
    return this._running;
  }
  async acquire() {
    if (this._running >= this.concurrency) {
      const t = new Promise((r) => {
        this.queue.push(r);
      });
      if (this.timeout !== void 0) {
        const r = this.queue.at(-1);
        if (await Promise.race([
          t,
          b2(this.timeout)
        ]) === m)
          throw this.queue.splice(this.queue.indexOf(r), 1), new E2();
      } else
        await t;
    }
    this._running++;
    let e = false;
    return () => {
      e || (e = true, this._running--, this.queue.length > 0 && this.queue.shift()());
    };
  }
  async run(e) {
    const t = await this.acquire();
    try {
      return await e();
    } finally {
      t();
    }
  }
};
function g2(...i) {
  function e(o2) {
    return o2.substring(o2.length - 1) === "/";
  }
  let t = i.join("/");
  const r = t[0] === "/", s = e(t);
  return t = c2(t), !t && !r && (t = "."), t && s && !e(t) && (t += "/"), t;
}
function I(i, e) {
  if (i.includes("\0") || e.includes("\0"))
    return;
  const t = c2(e);
  if (!t)
    return;
  const r = c2(
    i.startsWith("/") ? i : g2(t, i)
  );
  if (!(r === t || !y(t, r)))
    return r;
}
function j(i, e) {
  const t = c2(g2(i, e));
  return y(i, t) ? t : void 0;
}
function W(i) {
  if (i === "/")
    return "/";
  i = c2(i);
  const e = i.lastIndexOf("/");
  return e === -1 ? "" : e === 0 ? "/" : i.substr(0, e);
}
function F(i) {
  if (i === "/")
    return "/";
  i = c2(i);
  const e = i.lastIndexOf("/");
  return e === -1 ? i : i.substr(e + 1);
}
function c2(i) {
  const e = i[0] === "/";
  return i = P2(
    i.split("/").filter((t) => !!t),
    !e
  ).join("/"), (e ? "/" : "") + i.replace(/\/$/, "");
}
function P2(i, e) {
  let t = 0;
  for (let r = i.length - 1; r >= 0; r--) {
    const s = i[r];
    s === "." ? i.splice(r, 1) : s === ".." ? (i.splice(r, 1), t++) : t && (i.splice(r, 1), t--);
  }
  if (e)
    for (; t; t--)
      i.unshift("..");
  return i;
}
function y(i, e) {
  return i === "/" ? true : (i = c2(i), e = c2(e), e.startsWith(i + "/") || e === i);
}
var w2 = class {
  constructor() {
    this.listeners = {};
  }
  emit(e, t) {
    this.listeners[e] && this.listeners[e].forEach(function(r) {
      r(t);
    });
  }
  on(e, t) {
    this.listeners[e] || (this.listeners[e] = []), this.listeners[e].push(t);
  }
  once(e, t) {
    const r = (...s) => {
      this.off(e, r), t(...s);
    };
    this.on(e, r);
  }
  off(e, t) {
    this.listeners[e] && (this.listeners[e] = this.listeners[e].filter(
      (r) => r !== t
    ));
  }
};
function x(i) {
  let r = 0, s = "";
  const o2 = [];
  let n2 = "";
  for (let l2 = 0; l2 < i.length; l2++) {
    const u2 = i[l2];
    u2 === "\\" ? ((i[l2 + 1] === '"' || i[l2 + 1] === "'") && l2++, n2 += i[l2]) : r === 0 ? u2 === '"' || u2 === "'" ? (r = 1, s = u2) : u2.match(/\s/) ? (n2.trim().length && o2.push(n2.trim()), n2 = u2) : o2.length && !n2 ? n2 = o2.pop() + u2 : n2 += u2 : r === 1 && (u2 === s ? (r = 0, s = "") : n2 += u2);
  }
  return n2 && o2.push(n2.trim()), o2;
}
var h = class extends w2 {
  constructor(e) {
    if (super(), this.buffer = [], this.writing = false, this.ended = false, this.length = 0, !e.write)
      throw new Error("WritablePolyfill requires write option");
    this._write = e.write, this.highWaterMark = e.highWaterMark ?? 16 * 1024, this.decodeStrings = e.decodeStrings ?? true, this.defaultEncoding = e.defaultEncoding ?? "utf8", this.defer = typeof queueMicrotask == "function" ? queueMicrotask : (t) => setTimeout(t, 0);
  }
  write(e, t = this.defaultEncoding, r = () => {
  }) {
    if (typeof t == "function" && (r = t, t = this.defaultEncoding), this.ended) {
      const o2 = new Error("write after end"), n2 = this.defer;
      return n2(() => r(o2)), this.emit("error", o2), false;
    }
    if (this.decodeStrings && typeof e == "string") {
      if (typeof Buffer < "u" && typeof Buffer.from == "function")
        e = Buffer.from(e, t);
      else if (typeof TextEncoder < "u")
        e = new TextEncoder().encode(e);
      else
        throw new Error(
          "String chunks are not supported in this environment: Buffer and TextEncoder are unavailable."
        );
      t = "buffer";
    }
    this.length += e.length ?? 1;
    const s = this.length >= this.highWaterMark;
    return this.buffer.push({ chunk: e, encoding: t, cb: r }), this.writing || this._clearBuffer(), !s;
  }
  end(e, t, r) {
    typeof e == "function" ? (r = e, e = void 0) : typeof t == "function" && (r = t, t = void 0), e !== void 0 && this.write(e, t, () => {
    }), this.ended = true, this.writing || this._clearBuffer(), r && this.defer(r);
  }
  // Stubs kept for API parity; add logic if you depend on corking.
  cork() {
  }
  uncork() {
  }
  setDefaultEncoding(e) {
    return this.defaultEncoding = e, this;
  }
  _clearBuffer() {
    const e = this.buffer.shift();
    if (!e) {
      this.ended && this.emit("finish");
      return;
    }
    this.writing = true, this._write(e.chunk, e.encoding, (t) => {
      this.writing = false, this.length -= e.chunk.length ?? 1, t && this.emit("error", t), e.cb(t), this.buffer.length ? this._clearBuffer() : (this.length < this.highWaterMark && this.emit("drain"), this.ended && this.emit("finish"));
    });
  }
};
function S(i) {
  return function(e, t = [], r = {}) {
    const s = new T2(), o2 = new _(s);
    return setTimeout(async () => {
      let n2 = [];
      if (t.length)
        n2 = [e, ...t];
      else if (typeof e == "string")
        n2 = x(e);
      else if (Array.isArray(e))
        n2 = e;
      else
        throw new Error("Invalid command ", e);
      try {
        const l2 = i(n2, o2, r);
        if (typeof l2 != "object" || l2 === null || !("then" in l2))
          throw new Error(
            `The program callback passed to createSpawnHandler() did not return a promise. It indicates there's a bug in your code. The callback must return a promise. PHP cannot interact with program that synchronously exists at the end of the proc_open() call. All the streams would be closed already. Make sure to put an "await new Promise(resolve => setTimeout(resolve, 1))before calling processApi.exit(0) in your callback to let PHP catch up with the stdout data.`
          );
        if (o2.exited)
          throw new Error(
            `The program callback passed to createSpawnHandler() exited synchronously. It indicates there's a bug in your code. The callback must return a promise. PHP cannot interact with program that synchronously exists at the end of the proc_open() call. All the streams would be closed already. Make sure to put an "await new Promise(resolve => setTimeout(resolve, 1))before calling processApi.exit(0) in your callback to let PHP catch up with the stdout data.`
          );
        s.emit("spawn", true), await l2;
      } catch (l2) {
        s.emit("error", l2), typeof l2 == "object" && l2 !== null && "message" in l2 && typeof l2.message == "string" && o2.stderr(l2.message), o2.exit(1);
      }
    }), s;
  };
}
var _ = class extends w2 {
  constructor(e) {
    super(), this.exited = false, this.stdinBuffer = [], this.childProcess = e, e.on("stdin", (t) => {
      this.stdinBuffer ? this.stdinBuffer.push(t.slice()) : this.emit("stdin", t);
    });
  }
  stdinEnd() {
    this.childProcess.stdin.ended || this.childProcess.stdin.end();
  }
  stdout(e) {
    this.childProcess.stdout.write(e);
  }
  stdoutEnd() {
    this.childProcess.stdout.ended || this.childProcess.stdout.end();
  }
  stderr(e) {
    this.childProcess.stderr.write(e);
  }
  stderrEnd() {
    this.childProcess.stderr.ended || this.childProcess.stderr.end();
  }
  notifySpawn() {
    this.childProcess.emit("spawn", true);
  }
  exit(e) {
    this.exited || (this.exited = true, this.stdinEnd(), this.stdoutEnd(), this.stderrEnd(), this.childProcess.emit("exit", e));
  }
  on(e, t) {
    if (super.on(e, t), e === "stdin" && this.stdinBuffer) {
      for (let r = 0; r < this.stdinBuffer.length; r++)
        this.emit("stdin", this.stdinBuffer[r]);
      this.stdinBuffer = null;
    }
  }
};
var M2 = 9743;
var T2 = class extends w2 {
  constructor(e = M2++) {
    super(), this.pid = e;
    const t = this;
    this.stdout = new h({
      write(r, s, o2) {
        t.stdout.emit("data", r), o2();
      }
    }), this.stderr = new h({
      write: (r, s, o2) => {
        t.stderr.emit("data", r), o2();
      }
    }), this.stdin = new h({
      write: (r, s, o2) => {
        t.emit("stdin", r), o2();
      }
    });
  }
};
var A = Symbol.for(
  "@php-wasm/php-event-stdin-transfer"
);
var d2 = 20 * 1024 * 1024;

// node_modules/@php-wasm/universal/index.js
var import_ini = __toESM(require_ini(), 1);

// node_modules/@php-wasm/stream-compression/index.js
function U(...e) {
  const r = new Uint8Array(
    e.reduce((n2, a) => n2 + a.length, 0)
  );
  let t = 0;
  for (const n2 of e)
    r.set(n2, t), t += n2.length;
  return r;
}
function S2(e) {
  if (e === void 0) {
    let r = new Uint8Array();
    return new TransformStream({
      transform(t) {
        r = U(r, t);
      },
      flush(t) {
        t.enqueue(r);
      }
    });
  } else {
    const r = new ArrayBuffer(e || 0);
    let t = 0;
    return new TransformStream({
      transform(n2) {
        new Uint8Array(r).set(n2, t), t += n2.byteLength;
      },
      flush(n2) {
        n2.enqueue(new Uint8Array(r));
      }
    });
  }
}
function A2(e, r) {
  if (r === 0)
    return new ReadableStream({
      start(a) {
        a.close();
      }
    });
  const t = e.getReader({ mode: "byob" });
  let n2 = 0;
  return new ReadableStream({
    async pull(a) {
      const { value: i, done: s } = await t.read(
        new Uint8Array(r - n2)
      );
      if (s) {
        t.releaseLock(), a.close();
        return;
      }
      n2 += i.length, a.enqueue(i), n2 >= r && (t.releaseLock(), a.close());
    },
    cancel() {
      t.cancel();
    }
  });
}
async function c3(e, r) {
  return r !== void 0 && (e = A2(e, r)), await e.pipeThrough(S2(r)).getReader().read().then(({ value: t }) => t);
}
var E3 = class _E extends File {
  static fromArrayBuffer(r, t, n2) {
    return new _E(
      new ReadableStream({
        start(a) {
          a.enqueue(new Uint8Array(r)), a.close();
        }
      }),
      t,
      n2
    );
  }
  /**
   * Creates a new StreamedFile instance.
   *
   * @param readableStream The readable stream containing the file data.
   * @param name The name of the file.
   * @param options An object containing options such as the MIME type and file size.
   */
  constructor(r, t, n2) {
    super([], t, { type: n2 == null ? void 0 : n2.type }), this.readableStream = r, this.filesize = n2 == null ? void 0 : n2.filesize;
  }
  /**
   * Overrides the slice() method of the File class.
   *
   * @returns A Blob representing a portion of the file.
   */
  slice() {
    throw new Error("slice() is not possible on a StreamedFile");
  }
  /**
   * Returns the readable stream associated with the file.
   *
   * @returns The readable stream.
   */
  stream() {
    return this.readableStream;
  }
  /**
   * Loads the file data into memory and then returns it as a string.
   *
   * @returns File data as text.
   */
  async text() {
    return new TextDecoder().decode(await this.arrayBuffer());
  }
  /**
   * Loads the file data into memory and then returns it as an ArrayBuffer.
   *
   * @returns File data as an ArrayBuffer.
   */
  async arrayBuffer() {
    return await c3(this.stream());
  }
};
ReadableStream.prototype[Symbol.asyncIterator] || (ReadableStream.prototype[Symbol.asyncIterator] = async function* () {
  const e = this.getReader();
  try {
    for (; ; ) {
      const { done: r, value: t } = await e.read();
      if (r)
        return;
      yield t;
    }
  } finally {
    e.releaseLock();
  }
}, ReadableStream.prototype.iterate = // @ts-ignore
ReadableStream.prototype[Symbol.asyncIterator]);
var I2 = 110 * 1024;
var z = 10 * 1024;
var V = 1024 * 1024 * 1;
var H = new v2({ concurrency: 10 });

// node_modules/@php-wasm/universal/index.js
var ve = (t) => {
  throw TypeError(t);
};
var he = (t, e, r) => e.has(t) || ve("Cannot " + r);
var u = (t, e, r) => (he(t, e, "read from private field"), r ? r.call(t) : e.get(t));
var _2 = (t, e, r) => e.has(t) ? ve("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r);
var x2 = (t, e, r, n2) => (he(t, e, "write to private field"), n2 ? n2.call(t, r) : e.set(t, r), r);
var v3 = (t, e, r) => (he(t, e, "access private method"), r);
var ErrnoError = class extends Error {
  constructor(e, r, n2) {
    super(r, n2), this.name = "ErrnoError", this.errno = e;
  }
};
var FileErrorCodes = {
  0: "No error occurred. System call completed successfully.",
  1: "Argument list too long.",
  2: "Permission denied.",
  3: "Address in use.",
  4: "Address not available.",
  5: "Address family not supported.",
  6: "Resource unavailable, or operation would block.",
  7: "Connection already in progress.",
  8: "Bad file descriptor.",
  9: "Bad message.",
  10: "Device or resource busy.",
  11: "Operation canceled.",
  12: "No child processes.",
  13: "Connection aborted.",
  14: "Connection refused.",
  15: "Connection reset.",
  16: "Resource deadlock would occur.",
  17: "Destination address required.",
  18: "Mathematics argument out of domain of function.",
  19: "Reserved.",
  20: "File exists.",
  21: "Bad address.",
  22: "File too large.",
  23: "Host is unreachable.",
  24: "Identifier removed.",
  25: "Illegal byte sequence.",
  26: "Operation in progress.",
  27: "Interrupted function.",
  28: "Invalid argument.",
  29: "I/O error.",
  30: "Socket is connected.",
  31: "There is a directory under that path.",
  32: "Too many levels of symbolic links.",
  33: "File descriptor value too large.",
  34: "Too many links.",
  35: "Message too large.",
  36: "Reserved.",
  37: "Filename too long.",
  38: "Network is down.",
  39: "Connection aborted by network.",
  40: "Network unreachable.",
  41: "Too many files open in system.",
  42: "No buffer space available.",
  43: "No such device.",
  44: "There is no such file or directory OR the parent directory does not exist.",
  45: "Executable file format error.",
  46: "No locks available.",
  47: "Reserved.",
  48: "Not enough space.",
  49: "No message of the desired type.",
  50: "Protocol not available.",
  51: "No space left on device.",
  52: "Function not supported.",
  53: "The socket is not connected.",
  54: "Not a directory or a symbolic link to a directory.",
  55: "Directory not empty.",
  56: "State not recoverable.",
  57: "Not a socket.",
  58: "Not supported, or operation not supported on socket.",
  59: "Inappropriate I/O control operation.",
  60: "No such device or address.",
  61: "Value too large to be stored in data type.",
  62: "Previous owner died.",
  63: "Operation not permitted.",
  64: "Broken pipe.",
  65: "Protocol error.",
  66: "Protocol not supported.",
  67: "Protocol wrong type for socket.",
  68: "Result too large.",
  69: "Read-only file system.",
  70: "Invalid seek.",
  71: "No such process.",
  72: "Reserved.",
  73: "Connection timed out.",
  74: "Text file busy.",
  75: "Cross-device link.",
  76: "Extension: Capabilities insufficient."
};
function getEmscriptenFsError(t) {
  const e = typeof t == "object" ? t == null ? void 0 : t.errno : null;
  if (e in FileErrorCodes)
    return FileErrorCodes[e];
}
function rethrowFileSystemError(t = "") {
  return function(r) {
    return function(...n2) {
      try {
        return r.apply(this, n2);
      } catch (s) {
        const i = typeof s == "object" ? s == null ? void 0 : s.errno : null;
        if (i in FileErrorCodes) {
          const o2 = FileErrorCodes[i], a = typeof n2[1] == "string" ? n2[1] : null, c4 = a !== null ? t.replaceAll("{path}", a) : t;
          throw new ErrnoError(
            i,
            `${c4}: ${o2}`,
            {
              cause: s
            }
          );
        }
        throw s;
      }
    };
  };
}
var FSHelpers = class _FSHelpers {
  /**
   * Reads a file from the PHP filesystem and returns it as a string.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param FS
   * @param  path - The file path to read.
   * @returns The file contents.
   */
  static readFileAsText(e, r) {
    return new TextDecoder().decode(_FSHelpers.readFileAsBuffer(e, r));
  }
  /**
   * Reads a file from the PHP filesystem and returns it as an array buffer.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param FS
   * @param  path - The file path to read.
   * @returns The file contents.
   */
  static readFileAsBuffer(e, r) {
    return e.readFile(r);
  }
  /**
   * Overwrites data in a file in the PHP filesystem.
   * Creates a new file if one doesn't exist yet.
   *
   * @param FS
   * @param  path - The file path to write to.
   * @param  data - The data to write to the file.
   */
  static writeFile(e, r, n2) {
    e.writeFile(r, n2);
  }
  /**
   * Removes a file from the PHP filesystem.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param FS
   * @param  path - The file path to remove.
   */
  static unlink(e, r) {
    e.unlink(r);
  }
  /**
   * Moves a file or directory in the PHP filesystem to a
   * new location.
   *
   * @param FS
   * @param fromPath The path to rename.
   * @param toPath The new path.
   */
  static mv(e, r, n2) {
    try {
      const s = e.lookupPath(r).node.mount, i = _FSHelpers.fileExists(e, n2) ? e.lookupPath(n2).node.mount : e.lookupPath(W(n2)).node.mount;
      s.mountpoint !== i.mountpoint ? (_FSHelpers.copyRecursive(e, r, n2), _FSHelpers.isDir(e, r) ? _FSHelpers.rmdir(e, r, { recursive: true }) : e.unlink(r)) : e.rename(r, n2);
    } catch (s) {
      const i = getEmscriptenFsError(s);
      throw i ? new Error(
        `Could not move ${r} to ${n2}: ${i}`,
        {
          cause: s
        }
      ) : s;
    }
  }
  /**
   * Removes a directory from the PHP filesystem.
   *
   * @param FS
   * @param path The directory path to remove.
   * @param options Options for the removal.
   */
  static rmdir(e, r, n2 = { recursive: true }) {
    const s = e.lookupPath(r, { follow: false });
    if ((s == null ? void 0 : s.node.mount.mountpoint) === r)
      throw new ErrnoError(10);
    n2 != null && n2.recursive && _FSHelpers.listFiles(e, r).forEach((i) => {
      const o2 = `${r}/${i}`;
      !_FSHelpers.isSymlink(e, o2) && _FSHelpers.isDir(e, o2) ? _FSHelpers.rmdir(e, o2, n2) : _FSHelpers.unlink(e, o2);
    }), e.getPath(e.lookupPath(r).node) === e.cwd() && e.chdir(g2(e.cwd(), "..")), e.rmdir(r);
  }
  /**
   * Lists the files and directories in the given directory.
   *
   * @param FS
   * @param  path - The directory path to list.
   * @param  options - Options for the listing.
   * @returns The list of files and directories in the given directory.
   */
  static listFiles(e, r, n2 = { prependPath: false }) {
    if (!_FSHelpers.fileExists(e, r))
      return [];
    try {
      const s = e.readdir(r).filter(
        (i) => i !== "." && i !== ".."
      );
      if (n2.prependPath) {
        const i = r.replace(/\/$/, "");
        return s.map((o2) => `${i}/${o2}`);
      }
      return s;
    } catch (s) {
      return T.error(s, { path: r }), [];
    }
  }
  /**
   * Checks if a directory exists in the PHP filesystem.
   *
   * @param FS
   * @param  path – The path to check.
   * @returns True if the path is a directory, false otherwise.
   */
  static isDir(e, r) {
    return _FSHelpers.fileExists(e, r) ? e.isDir(e.lookupPath(r, { follow: true }).node.mode) : false;
  }
  /**
   * Checks if a file exists in the PHP filesystem.
   *
   * @param FS
   * @param  path – The path to check.
   * @returns True if the path is a file, false otherwise.
   */
  static isFile(e, r) {
    return _FSHelpers.fileExists(e, r) ? e.isFile(e.lookupPath(r, { follow: true }).node.mode) : false;
  }
  /**
   * Creates a symlink in the PHP filesystem.
   *
   * @param FS
   * @param target
   * @param link
   */
  static symlink(e, r, n2) {
    return e.symlink(r, n2);
  }
  /**
   * Checks if a path is a symlink in the PHP filesystem.
   *
   * @param FS
   * @param path
   * @returns True if the path is a symlink, false otherwise.
   */
  static isSymlink(e, r) {
    return _FSHelpers.fileExists(e, r) ? e.isLink(e.lookupPath(r).node.mode) : false;
  }
  /**
   * Reads the target of a symlink in the PHP filesystem.
   * @param FS
   * @param path
   * @returns The target of the symlink.
   * @throws {@link @php-wasm/universal:ErrnoError} – If the path is not a symlink.
   */
  static readlink(e, r) {
    return e.readlink(r);
  }
  /**
   * Gets the real path of a file in the PHP filesystem.
   * @param FS
   * @param path
   *
   * @returns The real path of the file.
   */
  static realpath(e, r) {
    return e.lookupPath(r, { follow: true }).path;
  }
  /**
   * Checks if a file (or a directory) exists in the PHP filesystem.
   *
   * @param FS
   * @param  path - The file path to check.
   * @returns True if the file exists, false otherwise.
   */
  static fileExists(e, r) {
    try {
      return e.lookupPath(r), true;
    } catch {
      return false;
    }
  }
  /**
   * Recursively creates a directory with the given path in the PHP filesystem.
   * For example, if the path is `/root/php/data`, and `/root` already exists,
   * it will create the directories `/root/php` and `/root/php/data`.
   *
   * @param FS
   * @param  path - The directory path to create.
   */
  static mkdir(e, r) {
    e.mkdirTree(r);
  }
  static copyRecursive(e, r, n2) {
    try {
      const s = e.lookupPath(r).node;
      if (e.isDir(s.mode)) {
        if (r === n2 || n2.startsWith(`${r}/`))
          throw new ErrnoError(28);
        e.mkdirTree(n2);
        const i = e.readdir(r).filter(
          (o2) => o2 !== "." && o2 !== ".."
        );
        for (const o2 of i)
          _FSHelpers.copyRecursive(
            e,
            g2(r, o2),
            g2(n2, o2)
          );
      } else e.isLink(s.mode) ? e.symlink(e.readlink(r), n2) : e.writeFile(n2, e.readFile(r));
    } catch (s) {
      const i = getEmscriptenFsError(s);
      throw i ? new Error(
        `Could not copy ${r} to ${n2}: ${i}`,
        {
          cause: s
        }
      ) : s;
    }
  }
};
FSHelpers.readFileAsText = rethrowFileSystemError('Could not read "{path}"')(
  FSHelpers.readFileAsText
);
FSHelpers.readFileAsBuffer = rethrowFileSystemError('Could not read "{path}"')(
  FSHelpers.readFileAsBuffer
);
FSHelpers.writeFile = rethrowFileSystemError('Could not write to "{path}"')(
  FSHelpers.writeFile
);
FSHelpers.unlink = rethrowFileSystemError('Could not unlink "{path}"')(
  FSHelpers.unlink
);
FSHelpers.rmdir = rethrowFileSystemError('Could not remove directory "{path}"')(
  FSHelpers.rmdir
);
FSHelpers.listFiles = rethrowFileSystemError(
  'Could not list files in "{path}"'
)(FSHelpers.listFiles);
FSHelpers.isDir = rethrowFileSystemError('Could not stat "{path}"')(
  FSHelpers.isDir
);
FSHelpers.isFile = rethrowFileSystemError('Could not stat "{path}"')(
  FSHelpers.isFile
);
FSHelpers.realpath = rethrowFileSystemError('Could not stat "{path}"')(
  FSHelpers.realpath
);
FSHelpers.fileExists = rethrowFileSystemError('Could not stat "{path}"')(
  FSHelpers.fileExists
);
FSHelpers.mkdir = rethrowFileSystemError('Could not create directory "{path}"')(
  FSHelpers.mkdir
);
var _private = /* @__PURE__ */ new WeakMap();
var D;
var Y;
var PHPWorker = class {
  /** @inheritDoc */
  constructor(e, r) {
    _2(this, D);
    _2(this, Y);
    this.absoluteUrl = "", this.documentRoot = "", this.chroot = null, x2(this, D, /* @__PURE__ */ new Map()), x2(this, Y, /* @__PURE__ */ new WeakSet()), this.onMessageListeners = [], _private.set(this, {
      monitor: r
    }), e && this.__internal_setRequestHandler(e);
  }
  __internal_setRequestHandler(e) {
    this.absoluteUrl = e.absoluteUrl, this.documentRoot = e.documentRoot, this.chroot = this.documentRoot, _private.set(this, {
      ..._private.get(this),
      requestHandler: e
    });
  }
  /**
   * @internal
   * @deprecated
   * Do not use this method directly in the code consuming
   * the web API. It will change or even be removed without
   * a warning.
   */
  __internal_getPHP() {
    return _private.get(this).php;
  }
  /**
   * @internal
   * @deprecated
   * Do not use this method directly in the code consuming
   * the web API. It will change or even be removed without
   * a warning.
   */
  __internal_getRequestHandler() {
    return this.getRequestHandler();
  }
  async setPrimaryPHP(e) {
    _private.set(this, {
      ..._private.get(this),
      php: e
    });
  }
  /** @inheritDoc @php-wasm/universal!PHPRequestHandler.pathToInternalUrl  */
  pathToInternalUrl(e) {
    return this.getRequestHandler().pathToInternalUrl(e);
  }
  /** @inheritDoc @php-wasm/universal!PHPRequestHandler.internalUrlToPath  */
  internalUrlToPath(e) {
    return this.getRequestHandler().internalUrlToPath(e);
  }
  /**
   * The onDownloadProgress event listener.
   */
  async onDownloadProgress(e) {
    var r;
    return (r = _private.get(this).monitor) == null ? void 0 : r.addEventListener("progress", e);
  }
  /** @inheritDoc @php-wasm/universal!PHP.mv  */
  async mv(e, r) {
    return _private.get(this).php.mv(e, r);
  }
  /** @inheritDoc @php-wasm/universal!PHP.cp  */
  async cp(e, r) {
    return _private.get(this).php.cp(e, r);
  }
  /** @inheritDoc @php-wasm/universal!PHP.rmdir  */
  async rmdir(e, r) {
    return _private.get(this).php.rmdir(e, r);
  }
  /** @inheritDoc @php-wasm/universal!PHPRequestHandler.request */
  async request(e) {
    return await this.getRequestHandler().request(e);
  }
  /**
   * Handles a request with streaming support for large responses.
   * Returns a StreamedPHPResponse that allows processing the response
   * body incrementally without buffering the entire response in memory.
   *
   * This is useful for large file downloads (>2GB) that would otherwise
   * exceed JavaScript's Uint8Array size limits.
   *
   * @param request - PHP Request data.
   */
  async requestStreamed(e) {
    return await this.getRequestHandler().requestStreamed(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.run */
  async run(e) {
    const r = _private.get(this), n2 = r.php;
    if (n2 && (e.usePrimaryPhp || !r.requestHandler && !n2.requestHandler))
      return this.registerWorkerListeners(n2), await n2.run(e);
    const { php: s, reap: i } = await this.acquirePHPInstance();
    try {
      return await s.run(e);
    } finally {
      i();
    }
  }
  /**
   * Starts a PHP request and returns its output streams before PHP exits.
   *
   * A pooled PHP instance remains checked out until `response.finished`
   * settles. If the request fails before returning a response, the instance
   * is released immediately. A non-zero PHP exit is exposed through
   * `response.exitCode` instead of making this method reject.
   *
   * @param request - PHP code or script path, request metadata, and environment.
   * @returns A streamed response whose output can be consumed incrementally.
   * @throws When a PHP instance cannot be acquired or the request cannot start.
   */
  async runStream(e) {
    const r = _private.get(this), n2 = r.php;
    if (n2 && (e.usePrimaryPhp || !r.requestHandler && !n2.requestHandler))
      return this.registerWorkerListeners(n2), await n2.runStream(e);
    const { php: s, reap: i } = await this.acquirePHPInstance();
    let o2;
    try {
      o2 = await s.runStream(e);
    } catch (a) {
      throw i(), a;
    }
    return o2.finished.finally(i), o2;
  }
  /** @inheritDoc @php-wasm/universal!/PHP.cli */
  async cli(e, r) {
    const n2 = _private.get(this), s = n2.php;
    if (!n2.requestHandler && !(s != null && s.requestHandler) && s)
      return await s.cli(e, r);
    const { php: i, reap: o2 } = await this.acquirePHPInstance();
    let a;
    try {
      a = await i.cli(e, r);
    } catch (c4) {
      throw o2(), c4;
    }
    return a.finished.finally(o2), a;
  }
  /** @inheritDoc @php-wasm/universal!/PHP.chdir */
  chdir(e) {
    return this.chroot = e, _private.get(this).php.chdir(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.chdir */
  cwd() {
    return _private.get(this).php.cwd();
  }
  /**
   * @returns A PHP instance with a consistent chroot.
   */
  async acquirePHPInstance() {
    const { php: e, reap: r } = await this.getRequestHandler().instanceManager.acquirePHPInstance();
    return this.chroot !== null && e.chdir(this.chroot), this.registerWorkerListeners(e), { php: e, reap: r };
  }
  /** @inheritDoc @php-wasm/universal!/PHP.setSapiName */
  setSapiName(e) {
    _private.get(this).php.setSapiName(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.mkdir */
  mkdir(e) {
    return _private.get(this).php.mkdir(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.mkdirTree */
  mkdirTree(e) {
    return _private.get(this).php.mkdirTree(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.readFileAsText */
  readFileAsText(e) {
    return _private.get(this).php.readFileAsText(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.readFileAsBuffer */
  readFileAsBuffer(e) {
    return _private.get(this).php.readFileAsBuffer(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.writeFile */
  writeFile(e, r) {
    return _private.get(this).php.writeFile(e, r);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.unlink */
  unlink(e) {
    return _private.get(this).php.unlink(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.listFiles */
  listFiles(e, r) {
    return _private.get(this).php.listFiles(e, r);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.isDir */
  isDir(e) {
    return _private.get(this).php.isDir(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.isFile */
  isFile(e) {
    return _private.get(this).php.isFile(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.fileExists */
  fileExists(e) {
    return _private.get(this).php.fileExists(e);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.onMessage */
  onMessage(e) {
    return this.onMessageListeners.push(e), async () => {
      this.onMessageListeners = this.onMessageListeners.filter(
        (r) => r !== e
      );
    };
  }
  /** @inheritDoc @php-wasm/universal!/PHP.defineConstant */
  defineConstant(e, r) {
    _private.get(this).php.defineConstant(e, r);
  }
  /** @inheritDoc @php-wasm/universal!/PHP.addEventListener */
  addEventListener(e, r) {
    u(this, D).has(e) || u(this, D).set(e, /* @__PURE__ */ new Set()), u(this, D).get(e).add(r);
  }
  /**
   * Removes an event listener for a PHP event.
   * @param eventType - The type of event to remove the listener from.
   * @param listener - The listener function to be removed.
   */
  removeEventListener(e, r) {
    var n2;
    (n2 = u(this, D).get(e)) == null || n2.delete(r);
  }
  dispatchEvent(e) {
    const r = u(this, D).get(e.type);
    if (!r)
      return;
    const n2 = [...r], s = A in e && e[A] === true && "stdin" in e && typeof ReadableStream < "u" && e.stdin instanceof ReadableStream;
    if (n2.length > 1 && s) {
      let i = e.stdin;
      for (let o2 = 0; o2 < n2.length - 1; o2++) {
        const [a, c4] = i.tee();
        i = c4, n2[o2]({ ...e, stdin: a });
      }
      n2[n2.length - 1]({
        ...e,
        stdin: i
      });
      return;
    }
    for (const i of n2)
      i(e);
  }
  registerWorkerListeners(e) {
    u(this, Y).has(e) || (u(this, Y).add(e), e.addEventListener("*", async (r) => {
      this.dispatchEvent(r);
    }), e.onMessage(async (r) => {
      for (const n2 of this.onMessageListeners) {
        const s = await n2(r);
        if (s)
          return s;
      }
      return "";
    }));
  }
  async [Symbol.asyncDispose]() {
    var e;
    await ((e = this.getRequestHandler(false)) == null ? void 0 : e[Symbol.asyncDispose]());
  }
  getRequestHandler(e = true) {
    var n2;
    const r = _private.get(this);
    if (r.requestHandler)
      return r.requestHandler;
    if ((n2 = r.php) != null && n2.requestHandler)
      return this.__internal_setRequestHandler(r.php.requestHandler), r.php.requestHandler;
    if (e)
      throw new Error("PHPWorker is not connected to a request handler.");
  }
};
D = /* @__PURE__ */ new WeakMap(), Y = /* @__PURE__ */ new WeakMap();
function isExitCode(t) {
  return t instanceof Error ? (t == null ? void 0 : t.name) === "ExitStatus" && "status" in t : false;
}
var RuntimeId = Symbol("RuntimeId");
var loadedRuntimes = /* @__PURE__ */ new Map();
var lastRuntimeId = 0;
async function loadPHPRuntime(t, ...e) {
  const r = Object.assign({}, ...e), [n2, s, i] = makePromise(), o2 = t.init(currentJsRuntime, {
    onAbort(l2) {
      i(l2), T.error(l2);
    },
    ENV: {},
    // Emscripten sometimes prepends a '/' to the path, which
    // breaks vite dev mode. An identity `locateFile` function
    // fixes it.
    locateFile: (l2) => l2,
    ...r,
    noInitialRun: true,
    onRuntimeInitialized() {
      r.onRuntimeInitialized && r.onRuntimeInitialized(o2), s();
    }
  });
  await n2;
  const a = r.phpWasmAsyncMode ?? t.phpWasmAsyncMode;
  a && (o2.phpWasmAsyncMode = a);
  const c4 = ++lastRuntimeId;
  return o2.FS, o2.id = c4, o2.originalExit = o2._exit, o2._exit = function(l2) {
    return o2.outboundNetworkProxyServer && (o2.outboundNetworkProxyServer.close(), o2.outboundNetworkProxyServer.closeAllConnections()), loadedRuntimes.delete(c4), o2.originalExit(l2);
  }, o2[RuntimeId] = c4, loadedRuntimes.set(c4, o2), c4;
}
function popLoadedRuntime(t, {
  dangerouslyKeepTheRuntimeInTheMap: e = false
} = {}) {
  var n2;
  const r = loadedRuntimes.get(t);
  if (!r)
    throw new Error(`Runtime with id ${t} not found`);
  if (e) {
    if (!((n2 = process == null ? void 0 : process.env) != null && n2.TEST))
      throw new Error("Cannot pop runtime in non-test environment");
    return r;
  }
  return loadedRuntimes.delete(t), r;
}
var currentJsRuntime = (function() {
  var t;
  return typeof process < "u" && ((t = process.release) == null ? void 0 : t.name) === "node" ? "NODE" : typeof window < "u" ? "WEB" : typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope ? "WORKER" : "NODE";
})();
var makePromise = () => {
  const t = [], e = new Promise((r, n2) => {
    t.push(r, n2);
  });
  return t.unshift(e), t;
};
var responseTexts = {
  500: "Internal Server Error",
  502: "Bad Gateway",
  404: "Not Found",
  403: "Forbidden",
  401: "Unauthorized",
  400: "Bad Request",
  301: "Moved Permanently",
  302: "Found",
  307: "Temporary Redirect",
  308: "Permanent Redirect",
  204: "No Content",
  201: "Created",
  200: "OK"
};
var re;
var se;
var le = class le2 {
  constructor(e, r, n2, s) {
    _2(this, re);
    _2(this, se);
    this.cachedParsedHeaders = null, this.cachedStdoutBytes = null, this.cachedStderrText = null;
    const [i, o2] = e.tee();
    x2(this, re, i), x2(this, se, o2), this.stdout = r, this.stderr = n2, this.exitCode = s;
  }
  /**
   * Creates a StreamedPHPResponse from a buffered PHPResponse.
   * Useful for unifying response handling when both types may be returned.
   */
  static fromPHPResponse(e) {
    const r = new ReadableStream({
      start(a) {
        a.enqueue(e.bytes), a.close();
      }
    }), n2 = [];
    for (const [a, c4] of Object.entries(e.headers))
      for (const l2 of c4)
        n2.push(`${a}: ${l2}`);
    const s = JSON.stringify({
      status: e.httpStatusCode,
      headers: n2
    }), i = new ReadableStream({
      start(a) {
        a.enqueue(new TextEncoder().encode(s)), a.close();
      }
    }), o2 = new ReadableStream({
      start(a) {
        e.errors.length > 0 && a.enqueue(
          new TextEncoder().encode(e.errors)
        ), a.close();
      }
    });
    return new le2(
      i,
      r,
      o2,
      Promise.resolve(e.exitCode)
    );
  }
  /**
   * Creates a StreamedPHPResponse for a given HTTP status code.
   * Shorthand for `StreamedPHPResponse.fromPHPResponse(PHPResponse.forHttpCode(...))`.
   */
  static forHttpCode(e, r = "") {
    return le2.fromPHPResponse(
      PHPResponse.forHttpCode(e, r)
    );
  }
  /**
   * Returns the raw headers stream for serialization purposes.
   * For parsed headers, use the `headers` property instead.
   */
  getHeadersStream() {
    return u(this, re);
  }
  /**
   * True if the response is successful (HTTP status code 200-399),
   * false otherwise.
   */
  async ok() {
    try {
      const e = await this.httpStatusCode;
      return e >= 200 && e < 400;
    } catch {
      return false;
    }
  }
  /**
   * Resolves when the response has finished processing – either successfully or not.
   */
  get finished() {
    return Promise.allSettled([this.exitCode.finally(() => {
    })]).then(
      () => {
      }
    );
  }
  /**
   * Resolves once HTTP headers are available.
   */
  get headers() {
    return this.getParsedHeaders().then((e) => e.headers);
  }
  /**
   * Resolves once HTTP status code is available.
   */
  get httpStatusCode() {
    return this.getParsedHeaders().then((e) => e.httpStatusCode).then((e) => e !== void 0 ? e : this.getParsedHeaders().then(
      (r) => r.httpStatusCode,
      () => 200
    )).catch(() => 500);
  }
  /**
   * Exposes the stdout bytes as they're produced by the PHP instance
   */
  get stdoutText() {
    return this.stdoutBytes.then(
      (e) => new TextDecoder().decode(e)
    );
  }
  /**
   * Exposes the stdout bytes as they're produced by the PHP instance
   */
  get stdoutBytes() {
    return this.cachedStdoutBytes || (this.cachedStdoutBytes = streamToBytes(this.stdout)), this.cachedStdoutBytes;
  }
  /**
   * Exposes the stderr bytes as they're produced by the PHP instance
   */
  get stderrText() {
    return this.cachedStderrText || (this.cachedStderrText = streamToText(this.stderr)), this.cachedStderrText;
  }
  async getParsedHeaders() {
    return this.cachedParsedHeaders || (this.cachedParsedHeaders = parseHeadersStream(
      u(this, se)
    )), await this.cachedParsedHeaders;
  }
};
re = /* @__PURE__ */ new WeakMap(), se = /* @__PURE__ */ new WeakMap();
var StreamedPHPResponse = le;
async function parseHeadersStream(t) {
  const e = await streamToText(t);
  let r;
  try {
    r = JSON.parse(e);
  } catch {
    return { headers: {}, httpStatusCode: 200 };
  }
  const n2 = {};
  for (const s of r.headers) {
    if (!s.includes(": "))
      continue;
    const i = s.indexOf(": "), o2 = s.substring(0, i).toLowerCase(), a = s.substring(i + 2);
    o2 in n2 || (n2[o2] = []), n2[o2].push(a);
  }
  return {
    headers: n2,
    httpStatusCode: r.status
  };
}
async function streamToText(t) {
  const e = t.pipeThrough(new TextDecoderStream()).getReader(), r = [];
  for (; ; ) {
    const { done: n2, value: s } = await e.read();
    if (n2)
      return r.join("");
    s && r.push(s);
  }
}
async function streamToBytes(t) {
  const e = t.getReader(), r = [];
  for (; ; ) {
    const { done: n2, value: s } = await e.read();
    if (n2) {
      const i = r.reduce(
        (c4, l2) => c4 + l2.byteLength,
        0
      ), o2 = new Uint8Array(i);
      let a = 0;
      for (const c4 of r)
        o2.set(c4, a), a += c4.byteLength;
      return o2;
    }
    s && r.push(s);
  }
}
var PHPResponse = class _PHPResponse {
  constructor(e, r, n2, s = "", i = 0) {
    this.httpStatusCode = e, this.headers = r, this.bytes = n2, this.exitCode = i, this.errors = s;
  }
  static forHttpCode(e, r = "") {
    return new _PHPResponse(
      e,
      {},
      new TextEncoder().encode(
        r || responseTexts[e] || ""
      )
    );
  }
  static fromRawData(e) {
    return new _PHPResponse(
      e.httpStatusCode,
      e.headers,
      e.bytes,
      e.errors,
      e.exitCode
    );
  }
  static async fromStreamedResponse(e) {
    return await e.finished, new _PHPResponse(
      await e.httpStatusCode,
      await e.headers,
      await e.stdoutBytes,
      await e.stderrText,
      await e.exitCode
    );
  }
  /**
   * True if the response is successful (HTTP status code 200-399),
   * false otherwise.
   */
  ok() {
    return this.httpStatusCode >= 200 && this.httpStatusCode < 400;
  }
  toRawData() {
    return {
      headers: this.headers,
      bytes: this.bytes,
      errors: this.errors,
      exitCode: this.exitCode,
      httpStatusCode: this.httpStatusCode
    };
  }
  /**
   * Response body as JSON.
   */
  get json() {
    return JSON.parse(this.text);
  }
  /**
   * Response body as text.
   */
  get text() {
    return new TextDecoder().decode(this.bytes);
  }
};
var _a;
var kError = Symbol("error");
var kMessage = Symbol("message");
var ErrorEvent2 = class extends (_a = Event, _a) {
  /**
   * Create a new `ErrorEvent`.
   *
   * @param type The name of the event
   * @param options A dictionary object that allows for setting
   *                  attributes via object members of the same name.
   */
  constructor(e, r = {}) {
    super(e), this[kError] = r.error === void 0 ? null : r.error, this[kMessage] = r.message === void 0 ? "" : r.message;
  }
  get error() {
    return this[kError];
  }
  get message() {
    return this[kMessage];
  }
};
Object.defineProperty(ErrorEvent2.prototype, "error", { enumerable: true });
Object.defineProperty(ErrorEvent2.prototype, "message", { enumerable: true });
var ErrorEvent = typeof globalThis.ErrorEvent == "function" ? globalThis.ErrorEvent : ErrorEvent2;
var UnhandledRejectionsTarget = class extends EventTarget {
  constructor() {
    super(...arguments), this.listenersCount = 0;
  }
  addEventListener(e, r, n2) {
    ++this.listenersCount, super.addEventListener(
      e,
      r,
      n2
    );
  }
  removeEventListener(e, r, n2) {
    --this.listenersCount, super.removeEventListener(
      e,
      r,
      n2
    );
  }
  hasListeners() {
    return this.listenersCount > 0;
  }
};
function improveWASMErrorReporting(t) {
  const e = new UnhandledRejectionsTarget();
  for (const r in t.wasmExports)
    if (typeof t.wasmExports[r] == "function") {
      const n2 = t.wasmExports[r];
      t.wasmExports[r] = function(...s) {
        var i;
        try {
          return n2(...s);
        } catch (o2) {
          if (!(o2 instanceof Error))
            throw o2;
          t.lastAsyncifyStackSource && (o2.cause = t.lastAsyncifyStackSource);
          const a = clarifyErrorMessage(
            o2,
            (i = t.lastAsyncifyStackSource) == null ? void 0 : i.stack
          );
          if (e.hasListeners()) {
            o2.message = a;
            const c4 = new ErrorEvent("error", { error: o2 });
            throw e.dispatchEvent(c4), o2;
          }
          throw (!isExitCode(o2) || o2.status !== 0) && showCriticalErrorBox(a), o2;
        }
      };
    }
  return e;
}
var functionsMaybeMissingFromAsyncify = [];
function getFunctionsMaybeMissingFromAsyncify() {
  return functionsMaybeMissingFromAsyncify;
}
function clarifyErrorMessage(t, e) {
  if (t.message === "unreachable") {
    let r = UNREACHABLE_ERROR;
    e || (r += `

This stack trace is lacking. For a better one initialize 
the PHP runtime with debug: true, e.g. loadNodeRuntime('8.1', { emscriptenOptions: { debug: true } }).

`);
    const n2 = new Set(
      extractPHPFunctionsFromStack(e || "")
    );
    let s = t;
    do {
      for (const i of extractPHPFunctionsFromStack(
        s.stack || ""
      ))
        n2.add(i);
      s = s.cause;
    } while (s);
    functionsMaybeMissingFromAsyncify = Array.from(n2);
    for (const i of n2)
      r += `    * ${i}
`;
    return r += `Original error message: ${t.message}
`, r;
  }
  return t.message;
}
var UNREACHABLE_ERROR = `
"unreachable" WASM instruction executed.

The typical reason is a PHP function missing from the ASYNCIFY_ONLY
list when building PHP.wasm.

You will need to file a new issue in the WordPress Playground repository
and paste this error message there:

https://github.com/WordPress/wordpress-playground/issues/new

If you're a core developer, the typical fix is to:

* Isolate a minimal reproduction of the error
* Add a reproduction of the error to php-asyncify.spec.ts in the WordPress Playground repository
* Run 'npm run fix-asyncify'
* Commit the changes, push to the repo, release updated NPM packages

Below is a list of all the PHP functions found in the stack trace to
help with the minimal reproduction. If they're all already listed in
the Dockerfile, you'll need to trigger this error again with long stack
traces enabled. In node.js, you can do it using the --stack-trace-limit=100
CLI option: 

`;
var redBg = "\x1B[41m";
var bold = "\x1B[1m";
var reset = "\x1B[0m";
var eol = "\x1B[K";
var logged = false;
function showCriticalErrorBox(t) {
  if (!logged && (logged = true, !(t != null && t.trim().startsWith("Program terminated with exit")))) {
    T.log(`${redBg}
${eol}
${bold}  WASM ERROR${reset}${redBg}`);
    for (const e of t.split(`
`))
      T.log(`${eol}  ${e} `);
    T.log(`${reset}`);
  }
}
function extractPHPFunctionsFromStack(t) {
  try {
    const e = t.split(`
`).slice(1).map((r) => {
      const n2 = r.trim().substring(3).split(" ");
      return {
        fn: n2.length >= 2 ? n2[0] : "<unknown>",
        isWasm: r.includes("wasm:/")
      };
    }).filter(
      ({ fn: r, isWasm: n2 }) => n2 && !r.startsWith("dynCall_") && !r.startsWith("invoke_")
    ).map(({ fn: r }) => r);
    return Array.from(new Set(e));
  } catch {
    return [];
  }
}
var STRING = "string";
var NUMBER = "number";
var __private__dont__use = Symbol("__private__dont__use");
var PHPExecutionFailureError = class extends Error {
  constructor(e, r, n2) {
    super(e), this.response = r, this.source = n2;
  }
};
var MountStillActiveError = class extends Error {
  constructor(e) {
    super("The filesystem could not be flushed and remains mounted.", {
      cause: e
    }), this.name = "MountStillActiveError";
  }
};
var PHP_INI_PATH = "/internal/shared/php.ini";
var AUTO_PREPEND_SCRIPT = "/internal/shared/auto_prepend_file.php";
var OPCACHE_FILE_FOLDER = "/internal/shared/opcache";
var Q;
var z2;
var G;
var j2;
var J;
var W2;
var K;
var ne;
var k;
var y2;
var me;
var Ee;
var xe;
var Se;
var ke;
var Fe;
var Re;
var be;
var He;
var ye;
var Te;
var ge;
var Pe;
var PHP = class {
  /**
   * Initializes a PHP runtime.
   *
   * @internal
   * @param  PHPRuntime - Optional. PHP Runtime ID as initialized by loadPHPRuntime.
   * @param  requestHandlerOptions - Optional. Options for the PHPRequestHandler. If undefined, no request handler will be initialized.
   */
  constructor(t) {
    _2(this, y2);
    _2(this, Q);
    _2(this, z2, false);
    _2(this, G, null);
    _2(this, j2, /* @__PURE__ */ new Map([
      // Listen to all events
      ["*", /* @__PURE__ */ new Set()]
    ]));
    _2(this, J, []);
    _2(this, W2, {});
    _2(this, K);
    _2(this, ne, /* @__PURE__ */ new Map());
    _2(this, k, {
      enabled: false,
      recreateRuntime: () => 0,
      needsRotating: false,
      maxRequests: 400,
      requestsMade: 0
    });
    this.semaphore = new v2({ concurrency: 1 }), t !== void 0 && this.initializeRuntime(t), this.addEventListener("request.error", (e) => {
      e.source === "php-wasm" && (u(this, k).needsRotating = true);
    });
  }
  /**
   * Adds an event listener for a PHP event.
   * @param eventType - The type of event to listen for.
   * @param listener - The listener function to be called when the event is triggered.
   */
  addEventListener(t, e) {
    u(this, j2).has(t) || u(this, j2).set(t, /* @__PURE__ */ new Set()), u(this, j2).get(t).add(e);
  }
  /**
   * Removes an event listener for a PHP event.
   * @param eventType - The type of event to remove the listener from.
   * @param listener - The listener function to be removed.
   */
  removeEventListener(t, e) {
    var r;
    (r = u(this, j2).get(t)) == null || r.delete(e);
  }
  dispatchEvent(t) {
    const e = [
      ...u(this, j2).get(t.type) || [],
      ...u(this, j2).get("*") || []
    ];
    if (e.length === 0)
      return;
    const r = A in t && t[A] === true && "stdin" in t && typeof ReadableStream < "u" && t.stdin instanceof ReadableStream;
    if (e.length > 1 && r) {
      let n2 = t.stdin;
      for (let s = 0; s < e.length - 1; s++) {
        const [i, o2] = n2.tee();
        n2 = o2, e[s]({ ...t, stdin: i });
      }
      e[e.length - 1]({
        ...t,
        stdin: n2
      });
      return;
    }
    for (const n2 of e)
      n2(t);
  }
  /**
   * Listens to message sent by the PHP code.
   *
   * To dispatch messages, call:
   *
   *     post_message_to_js(string $data)
   *
   *     Arguments:
   *         $data (string) – Data to pass to JavaScript.
   *
   * @example
   *
   * ```ts
   * const php = await PHP.load('8.0');
   *
   * php.onMessage(
   *     // The data is always passed as a string
   *     function (data: string) {
   *         // Let's decode and log the data:
   *         console.log(JSON.parse(data));
   *     }
   * );
   *
   * // Now that we have a listener in place, let's
   * // dispatch a message:
   * await php.run({
   *     code: `<?php
   *         post_message_to_js(
   *             json_encode([
   *                 'post_id' => '15',
   *                 'post_title' => 'This is a blog post!'
   *             ])
   *         ));
   *     `,
   * });
   * ```
   *
   * @param listener Callback function to handle the message.
   */
  onMessage(t) {
    return u(this, J).push(t), async () => {
      x2(this, J, u(this, J).filter(
        (e) => e !== t
      ));
    };
  }
  async setSpawnHandler(handler) {
    typeof handler == "string" && (handler = S(eval(handler))), x2(this, K, handler);
  }
  /**
   * Overrides spawning of a specific binary, e.g. `sendmail`. The override
   * applies to any argv[0] whose basename matches `command` and takes
   * precedence over the handler installed via setSpawnHandler().
   */
  setCommandSpawnHandler(t, e) {
    u(this, ne).set(t, e);
  }
  /** @deprecated Use PHPRequestHandler instead. */
  get absoluteUrl() {
    return this.requestHandler.absoluteUrl;
  }
  /** @deprecated Use PHPRequestHandler instead. */
  get documentRoot() {
    return this.requestHandler.documentRoot;
  }
  /** @deprecated Use PHPRequestHandler instead. */
  pathToInternalUrl(t) {
    return this.requestHandler.pathToInternalUrl(t);
  }
  /** @deprecated Use PHPRequestHandler instead. */
  internalUrlToPath(t) {
    return this.requestHandler.internalUrlToPath(t);
  }
  initializeRuntime(t) {
    if (this[__private__dont__use])
      throw new Error("PHP runtime already initialized.");
    const e = popLoadedRuntime(t);
    if (!e)
      throw new Error("Invalid PHP runtime id.");
    if (this[__private__dont__use] = e, e.spawnProcess = (r, n2, s) => v3(this, y2, me).call(this, r, n2, s), this[__private__dont__use].ccall(
      "wasm_set_phpini_path",
      null,
      ["string"],
      [PHP_INI_PATH]
    ), !this.fileExists(PHP_INI_PATH)) {
      const r = [
        // OPCache
        "opcache.enable = 1",
        "opcache.enable_cli = 1",
        "opcache.jit = 0",
        "opcache.interned_strings_buffer = 8",
        "opcache.max_accelerated_files = 1000",
        "opcache.memory_consumption = 64",
        "opcache.max_wasted_percentage = 5",
        "opcache.file_cache = " + OPCACHE_FILE_FOLDER,
        // Always enable the file cache.
        "opcache.file_cache_only = 1",
        "opcache.file_cache_consistency_checks = 1"
      ];
      this.fileExists(OPCACHE_FILE_FOLDER) || this.mkdir(OPCACHE_FILE_FOLDER), this.writeFile(
        PHP_INI_PATH,
        [
          "auto_prepend_file=" + AUTO_PREPEND_SCRIPT,
          "memory_limit=256M",
          "ignore_repeated_errors = 1",
          "error_reporting = E_ALL",
          "display_errors = 1",
          "html_errors = 1",
          "display_startup_errors = On",
          "log_errors = 1",
          "always_populate_raw_post_data = -1",
          "upload_max_filesize = 2000M",
          "post_max_size = 2000M",
          "allow_url_fopen = On",
          "allow_url_include = Off",
          "session.save_path = /home/web_user",
          "implicit_flush = 1",
          "output_buffering = 0",
          "max_execution_time = 0",
          "max_input_time = -1",
          ...r
        ].join(`
`)
      );
    }
    this.fileExists(AUTO_PREPEND_SCRIPT) || this.writeFile(
      AUTO_PREPEND_SCRIPT,
      `<?php
				// Define constants set via defineConstant() calls
				if(file_exists('/internal/shared/consts.json')) {
					$consts = json_decode(file_get_contents('/internal/shared/consts.json'), true);
					foreach ($consts as $const => $value) {
						if (!defined($const) && is_scalar($value)) {
							define($const, $value);
						}
					}
				}
				// Preload all the files from /internal/shared/preload
				foreach (glob('/internal/shared/preload/*.php') as $file) {
					require_once $file;
				}
				`
    ), e.onMessage = async (r) => {
      for (const n2 of u(this, J)) {
        const s = await n2(r);
        if (s)
          return s;
      }
      return "";
    }, x2(this, G, improveWASMErrorReporting(e)), this.dispatchEvent({
      type: "runtime.initialized"
    });
  }
  /** @inheritDoc */
  async setSapiName(t) {
    if (this[__private__dont__use].ccall(
      "wasm_set_sapi_name",
      NUMBER,
      [STRING],
      [t]
    ) !== 0)
      throw new Error(
        "Could not set SAPI name. This can only be done before the PHP WASM module is initialized.Did you already dispatch any requests?"
      );
    x2(this, Q, t);
  }
  /**
   * Changes the current working directory in the PHP filesystem.
   * This is the directory that will be used as the base for relative paths.
   * For example, if the current working directory is `/root/php`, and the
   * path is `data`, the absolute path will be `/root/php/data`.
   *
   * @param  path - The new working directory.
   */
  chdir(t) {
    this[__private__dont__use].FS.chdir(t);
  }
  /**
   * Gets the current working directory in the PHP filesystem.
   *
   * @returns The current working directory.
   */
  cwd() {
    return this[__private__dont__use].FS.cwd();
  }
  /**
   * Changes the permissions of a file or directory.
   * @param path - The path to the file or directory.
   * @param mode - The new permissions.
   */
  chmod(t, e) {
    this[__private__dont__use].FS.chmod(t, e);
  }
  /**
   * Do not use. Use new PHPRequestHandler() instead.
   * @deprecated
   */
  async request(t) {
    if (T.debug(
      "PHP.request() is deprecated. Please use new PHPRequestHandler() instead."
    ), !this.requestHandler)
      throw new Error("No request handler available.");
    return this.requestHandler.request(t);
  }
  /**
   * Runs PHP code.
   *
   * This low-level method directly interacts with the WebAssembly
   * PHP interpreter.
   *
   * Every time you call run(), it prepares the PHP
   * environment and:
   *
   * * Resets the internal PHP state
   * * Populates superglobals ($_SERVER, $_GET, etc.)
   * * Handles file uploads
   * * Populates input streams (stdin, argv, etc.)
   * * Sets the current working directory
   *
   * You can use run() in two primary modes:
   *
   * ### Code snippet mode
   *
   * In this mode, you pass a string containing PHP code to run.
   *
   * ```ts
   * const result = await php.run({
   * 	code: `<?php echo "Hello world!";`
   * });
   * // result.text === "Hello world!"
   * ```
   *
   * In this mode, information like `__DIR__` or `__FILE__` isn't very
   * useful because the code is not associated with any file.
   *
   * Under the hood, the PHP snippet is passed to the `zend_eval_string`
   * C function.
   *
   * ### File mode
   *
   * In the file mode, you pass a scriptPath and PHP executes a file
   * found at a that path:
   *
   * ```ts
   * await php.writeFile(
   * 	"/www/index.php",
   * 	`<?php echo "Hello world!";`
   * );
   * const result = await php.run({
   * 	scriptPath: "/www/index.php"
   * });
   * // result.text === "Hello world!"
   * ```
   *
   * In this mode, you can rely on path-related information like `__DIR__`
   * or `__FILE__`.
   *
   * Under the hood, the PHP file is executed with the `php_execute_script`
   * C function.
   *
   * The `run()` method cannot be used in conjunction with `cli()`.
   *
   * @example
   * ```js
   * const result = await php.run({
   * 	code: `<?php
   * 		$fp = fopen('php://stderr', 'w');
   * 		fwrite($fp, "Hello, world!");
   * 	`
   * });
   * // result.errors === "Hello, world!"
   * ```
   *
   * @deprecated Use stream() instead.
   * @param  request - PHP runtime options.
   */
  async run(t) {
    const e = await this.runStream(t), r = await PHPResponse.fromStreamedResponse(e);
    if (r.exitCode !== 0)
      throw new PHPExecutionFailureError(
        `PHP.run() failed with exit code ${r.exitCode}. 

=== Stdout ===
 ${r.text}

=== Stderr ===
 ${r.errors}`,
        r,
        "request"
      );
    return r;
  }
  /**
   * Runs PHP code and returns a StreamedPHPResponse object that can be used to
   * process the output incrementally.
   *
   * This low-level method directly interacts with the WebAssembly
   * PHP interpreter and provides streaming capabilities for processing
   * PHP output as it becomes available.
   *
   * Every time you call stream(), it prepares the PHP
   * environment and:
   *
   * * Resets the internal PHP state
   * * Populates superglobals ($_SERVER, $_GET, etc.)
   * * Handles file uploads
   * * Populates input streams (stdin, argv, etc.)
   * * Sets the current working directory
   *
   * You can use stream() in two primary modes:
   *
   * ### Code snippet mode
   *
   * In this mode, you pass a string containing PHP code to run.
   *
   * ```ts
   * const streamedResponse = await php.stream({
   * 	code: `<?php echo "Hello world!";`
   * });
   * // Process output incrementally
   * for await (const chunk of streamedResponse.text) {
   * 	console.log(chunk);
   * }
   * ```
   *
   * In this mode, information like `__DIR__` or `__FILE__` isn't very
   * useful because the code is not associated with any file.
   *
   * Under the hood, the PHP snippet is passed to the `zend_eval_string`
   * C function.
   *
   * ### File mode
   *
   * In the file mode, you pass a scriptPath and PHP executes a file
   * found at that path:
   *
   * ```ts
   * php.writeFile(
   * 	"/www/index.php",
   * 	`<?php echo "Hello world!";"`
   * );
   * const streamedResponse = await php.stream({
   * 	scriptPath: "/www/index.php"
   * });
   * // Process output incrementally
   * for await (const chunk of streamedResponse.text) {
   * 	console.log(chunk);
   * }
   * ```
   *
   * In this mode, you can rely on path-related information like `__DIR__`
   * or `__FILE__`.
   *
   * Under the hood, the PHP file is executed with the `php_execute_script`
   * C function.
   *
   * The `stream()` method cannot be used in conjunction with `cli()`.
   *
   * @example
   * ```js
   * const streamedResponse = await php.stream({
   * 	code: `<?php
   * 		for ($i = 0; $i < 5; $i++) {
   * 			echo "Line $i\n";
   * 			flush();
   * 		}
   * 	`
   * });
   *
   * // Process output as it becomes available
   * for await (const chunk of streamedResponse.text) {
   * 	console.log('Received:', chunk);
   * }
   *
   * // Get the final exit code
   * const exitCode = await streamedResponse.exitCode;
   * console.log('Exit code:', exitCode);
   * ```
   *
   * @see run() – a synchronous version of this method.
   * @param request - PHP runtime options.
   * @returns A StreamedPHPResponse object.
   */
  async runStream(t) {
    const e = await this.semaphore.acquire();
    let r;
    const n2 = v3(this, y2, Pe).call(this, async () => {
      if (u(this, z2) || (await this[__private__dont__use].ccall(
        "php_wasm_init",
        null,
        [],
        [],
        {
          isAsync: true
        }
      ), x2(this, z2, true)), t.scriptPath && !this.fileExists(t.scriptPath))
        throw new Error(
          `The script path "${t.scriptPath}" does not exist.`
        );
      v3(this, y2, xe).call(this, t.relativeUri || ""), v3(this, y2, Re).call(this, t.method || "GET");
      const i = normalizeHeaders(t.headers || {}), o2 = i.host || "example.com:443", a = v3(this, y2, Fe).call(this, o2, t.protocol || "http");
      if (v3(this, y2, Se).call(this, o2), v3(this, y2, ke).call(this, a), v3(this, y2, be).call(this, i), t.body && (r = v3(this, y2, He).call(this, t.body)), typeof t.code == "string")
        this.writeFile("/internal/eval.php", t.code), v3(this, y2, ye).call(this, "/internal/eval.php");
      else if (typeof t.scriptPath == "string")
        v3(this, y2, ye).call(this, t.scriptPath || "");
      else
        throw new TypeError(
          "The request object must have either a `code` or a `scriptPath` property."
        );
      const c4 = v3(this, y2, Ee).call(this, t.$_SERVER, i, a);
      for (const d3 in c4)
        v3(this, y2, Te).call(this, d3, c4[d3]);
      const l2 = t.env || {};
      for (const d3 in l2)
        v3(this, y2, ge).call(this, d3, l2[d3]);
      return await this[__private__dont__use].ccall(
        "wasm_sapi_handle_request",
        NUMBER,
        [],
        [],
        { async: true }
      );
    }), s = () => {
      if (r)
        try {
          this[__private__dont__use].free(r);
        } catch (i) {
          T.error(i);
        }
      e(), this.dispatchEvent({
        type: "request.end"
      });
    };
    return n2.then(
      (i) => (i.finished.finally(s), i),
      (i) => {
        try {
          s();
        } catch {
        } finally {
          throw i;
        }
      }
    );
  }
  /**
   * Defines a constant in the PHP runtime.
   * @param key - The name of the constant.
   * @param value - The value of the constant.
   */
  defineConstant(t, e) {
    let r = {};
    try {
      r = JSON.parse(
        this.fileExists("/internal/shared/consts.json") && this.readFileAsText("/internal/shared/consts.json") || "{}"
      );
    } catch {
    }
    this.writeFile(
      "/internal/shared/consts.json",
      JSON.stringify({
        ...r,
        [t]: e
      })
    );
  }
  /**
   * Recursively creates a directory with the given path in the PHP filesystem.
   * For example, if the path is `/root/php/data`, and `/root` already exists,
   * it will create the directories `/root/php` and `/root/php/data`.
   *
   * @param  path - The directory path to create.
   */
  mkdir(t) {
    const e = FSHelpers.mkdir(this[__private__dont__use].FS, t);
    return this.dispatchEvent({ type: "filesystem.write" }), e;
  }
  /**
   * @deprecated Use mkdir instead.
   */
  mkdirTree(t) {
    return FSHelpers.mkdir(this[__private__dont__use].FS, t);
  }
  /**
   * Reads a file from the PHP filesystem and returns it as a string.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param  path - The file path to read.
   * @returns The file contents.
   */
  readFileAsText(t) {
    return FSHelpers.readFileAsText(this[__private__dont__use].FS, t);
  }
  /**
   * Reads a file from the PHP filesystem and returns it as an array buffer.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param  path - The file path to read.
   * @returns The file contents.
   */
  readFileAsBuffer(t) {
    return FSHelpers.readFileAsBuffer(this[__private__dont__use].FS, t);
  }
  /**
   * Overwrites data in a file in the PHP filesystem.
   * Creates a new file if one doesn't exist yet.
   *
   * @param  path - The file path to write to.
   * @param  data - The data to write to the file.
   */
  writeFile(t, e) {
    const r = FSHelpers.writeFile(
      this[__private__dont__use].FS,
      t,
      e
    );
    return this.dispatchEvent({ type: "filesystem.write" }), r;
  }
  /**
   * Removes a file from the PHP filesystem.
   *
   * @throws {@link @php-wasm/universal:ErrnoError} – If the file doesn't exist.
   * @param  path - The file path to remove.
   */
  unlink(t) {
    const e = FSHelpers.unlink(this[__private__dont__use].FS, t);
    return this.dispatchEvent({ type: "filesystem.write" }), e;
  }
  /**
   * Moves a file or directory in the PHP filesystem to a
   * new location.
   *
   * @param fromPath The path to rename.
   * @param toPath The new path.
   */
  mv(t, e) {
    const r = FSHelpers.mv(
      this[__private__dont__use].FS,
      t,
      e
    );
    return this.dispatchEvent({ type: "filesystem.write" }), r;
  }
  /**
   * Copies a file or directory in the PHP filesystem to a
   * new location.
   *
   * @param fromPath The source path.
   * @param toPath The target path.
   */
  cp(t, e) {
    const r = FSHelpers.copyRecursive(
      this[__private__dont__use].FS,
      t,
      e
    );
    return this.dispatchEvent({ type: "filesystem.write" }), r;
  }
  /**
   * Removes a directory from the PHP filesystem.
   *
   * @param path The directory path to remove.
   * @param options Options for the removal.
   */
  rmdir(t, e = { recursive: true }) {
    const r = FSHelpers.rmdir(
      this[__private__dont__use].FS,
      t,
      e
    );
    return this.dispatchEvent({ type: "filesystem.write" }), r;
  }
  /**
   * Lists the files and directories in the given directory.
   *
   * @param  path - The directory path to list.
   * @param  options - Options for the listing.
   * @returns The list of files and directories in the given directory.
   */
  listFiles(t, e = { prependPath: false }) {
    return FSHelpers.listFiles(
      this[__private__dont__use].FS,
      t,
      e
    );
  }
  /**
   * Checks if a directory exists in the PHP filesystem.
   *
   * @param  path – The path to check.
   * @returns True if the path is a directory, false otherwise.
   */
  isDir(t) {
    return FSHelpers.isDir(this[__private__dont__use].FS, t);
  }
  /**
   * Checks if a file exists in the PHP filesystem.
   *
   * @param  path – The path to check.
   * @returns True if the path is a file, false otherwise.
   */
  isFile(t) {
    return FSHelpers.isFile(this[__private__dont__use].FS, t);
  }
  /**
   * Creates a symlink in the PHP filesystem.
   * @param target
   * @param path
   */
  symlink(t, e) {
    return FSHelpers.symlink(this[__private__dont__use].FS, t, e);
  }
  /**
   * Checks if a path is a symlink in the PHP filesystem.
   *
   * @param path
   * @returns True if the path is a symlink, false otherwise.
   */
  isSymlink(t) {
    return FSHelpers.isSymlink(this[__private__dont__use].FS, t);
  }
  /**
   * Reads the target of a symlink in the PHP filesystem.
   *
   * @param path
   * @returns The target of the symlink.
   */
  readlink(t) {
    return FSHelpers.readlink(this[__private__dont__use].FS, t);
  }
  /**
   * Resolves the real path of a file in the PHP filesystem.
   * @param path
   * @returns The real path of the file.
   */
  realpath(t) {
    return FSHelpers.realpath(this[__private__dont__use].FS, t);
  }
  /**
   * Checks if a file (or a directory) exists in the PHP filesystem.
   *
   * @param  path - The file path to check.
   * @returns True if the file exists, false otherwise.
   */
  fileExists(t) {
    return FSHelpers.fileExists(this[__private__dont__use].FS, t);
  }
  /**
   * Enables inline PHP runtime rotation after a certain number of requests
   * or an internal crash.
   */
  enableRuntimeRotation(t) {
    x2(this, k, {
      ...u(this, k),
      enabled: true,
      recreateRuntime: t.recreateRuntime,
      maxRequests: t.maxRequests ?? 400
    });
  }
  async rotateRuntime() {
    if (!u(this, k).enabled)
      throw new Error(
        "Runtime rotation is not enabled. Call enableRuntimeRotation() first."
      );
    await this.hotSwapPHPRuntime(
      await u(this, k).recreateRuntime()
    ), u(this, k).requestsMade = 0, u(this, k).needsRotating = false;
  }
  /**
   * Hot-swaps the PHP runtime for a new one without
   * interrupting the operations of this PHP instance.
   *
   * @param runtime
   */
  async hotSwapPHPRuntime(t) {
    const e = this[__private__dont__use].FS, r = this.listFiles("/").map((a) => `/${a}`), n2 = e.cwd();
    e.chdir("/");
    const s = Object.entries(u(this, W2)).map(
      ([a, c4]) => ({
        mountHandler: c4.mountHandler,
        mountPointSnapshot: snapshotMountPoint(e, a),
        vfsPath: a
      })
    ), i = Object.values(
      u(this, W2)
    ).reverse();
    for (const a of i)
      await a.unmount();
    try {
      this.exit();
    } catch {
    }
    this.initializeRuntime(t), u(this, Q) && this.setSapiName(u(this, Q));
    const o2 = this[__private__dont__use].FS;
    for (const a of r)
      a && a !== "/request" && copyMEMFSNodes(e, o2, a);
    for (const {
      mountHandler: a,
      mountPointSnapshot: c4,
      vfsPath: l2
    } of s)
      try {
        await this.mount(l2, a);
      } catch (d3) {
        if (isMissingMountSourceError(d3)) {
          restoreMountPointSnapshot(
            o2,
            l2,
            c4
          );
          continue;
        }
        if (!isMissingMountTargetPathError(d3))
          throw d3;
        this.mkdir(l2), await this.mount(l2, a);
      }
    try {
      o2.chdir(n2);
    } catch (a) {
      throw new Error(
        `Failed to restore CWD to ${n2} after PHP runtime rotation.`,
        {
          cause: a
        }
      );
    }
  }
  /**
   * Mounts a filesystem to a given path in the PHP filesystem.
   *
   * The returned unmount function removes the mount from runtime-rotation
   * tracking on success or ordinary failure. `MountStillActiveError` leaves it
   * tracked because the handler guarantees the mount remains live and retryable.
   *
   * @param  virtualFSPath - Where to mount it in the PHP virtual filesystem.
   * @param  mountHandler - The mount handler to use.
   * @return Unmount function to unmount the filesystem.
   */
  async mount(t, e) {
    const r = await e(
      this,
      this[__private__dont__use].FS,
      t
    ), n2 = {
      mountHandler: e,
      unmount: async () => {
        try {
          await r();
        } catch (s) {
          throw s instanceof MountStillActiveError || delete u(this, W2)[t], s;
        }
        delete u(this, W2)[t];
      }
    };
    return u(this, W2)[t] = n2, async () => {
      const s = u(this, W2)[t];
      (s == null ? void 0 : s.mountHandler) === e && await s.unmount();
    };
  }
  /**
   * Starts a PHP CLI session with given arguments.
   *
   * This method can only be used when PHP was compiled with the CLI SAPI
   * and it cannot be used in conjunction with `run()`.
   *
   * Once this method finishes running, the PHP instance is no
   * longer usable and should be discarded. This is because PHP
   * internally cleans up all the resources and calls exit().
   *
   * @param  argv - The arguments to pass to the CLI.
   * @returns The exit code of the CLI session.
   */
  async cli(t, e = {}) {
    if (F(t[0] ?? "") !== "php")
      return this.subProcess(t, e);
    const r = await this.semaphore.acquire();
    return u(this, z2) && (u(this, k).needsRotating = true), await v3(this, y2, Pe).call(this, () => {
      const n2 = e.env || {};
      for (const [s, i] of Object.entries(n2))
        v3(this, y2, ge).call(this, s, i);
      t = [t[0], "-c", PHP_INI_PATH, ...t.slice(1)];
      for (const s of t)
        this[__private__dont__use].ccall(
          "wasm_add_cli_arg",
          null,
          [STRING],
          [s]
        );
      return this[__private__dont__use].ccall("run_cli", null, [], [], {
        async: true
      });
    }).then(
      (n2) => (n2.finished.finally(r), n2),
      (n2) => {
        throw r(), n2;
      }
    ).finally(() => {
      u(this, k).needsRotating = true;
    });
  }
  /**
   * Runs an arbitrary CLI command using the spawn handler associated
   * with this PHP instance.
   *
   * @param argv
   * @param options
   * @returns StreamedPHPResponse.
   */
  async subProcess(t, e = {}) {
    const r = v3(this, y2, me).call(this, t[0], t.slice(1), {
      env: e.env,
      cwd: e.cwd ?? this.cwd()
    }), n2 = await createInvertedReadableStream();
    r.on("error", (a) => {
      safeStreamError$1(n2.controller, a);
    });
    const s = (a) => {
      try {
        n2.controller.enqueue(a);
      } catch {
        r.stderr.off("data", s);
      }
    };
    r.stderr.on("data", s);
    const i = await createInvertedReadableStream(), o2 = (a) => {
      try {
        i.controller.enqueue(a);
      } catch {
        r.stdout.off("data", o2);
      }
    };
    return r.stdout.on("data", o2), r.on("exit", () => {
      setTimeout(() => {
        try {
          n2.controller.close();
        } catch {
        }
        try {
          i.controller.close();
        } catch {
        }
      }, 0);
    }), new StreamedPHPResponse(
      // Headers stream
      new ReadableStream({
        start(a) {
          a.close();
        }
      }),
      i.stream,
      n2.stream,
      // Exit code
      new Promise((a) => {
        r.on("exit", (c4) => {
          a(c4);
        });
      })
    );
  }
  setSkipShebang(t) {
    this[__private__dont__use].ccall(
      "wasm_set_skip_shebang",
      null,
      [NUMBER],
      [t ? 1 : 0]
    );
  }
  exit(t = 0) {
    this.dispatchEvent({
      type: "runtime.beforeExit"
    });
    try {
      this[__private__dont__use]._exit(t);
    } catch {
    }
    x2(this, z2, false), x2(this, G, null), this[__private__dont__use] && (delete this[__private__dont__use].onMessage, delete this[__private__dont__use]);
  }
  [Symbol.dispose]() {
    this.exit(0);
  }
};
Q = /* @__PURE__ */ new WeakMap(), z2 = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakMap(), j2 = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakMap(), W2 = /* @__PURE__ */ new WeakMap(), K = /* @__PURE__ */ new WeakMap(), ne = /* @__PURE__ */ new WeakMap(), k = /* @__PURE__ */ new WeakMap(), y2 = /* @__PURE__ */ new WeakSet(), /**
* Routes every process spawn requested by the PHP runtime.
*
* Commands registered via setCommandSpawnHandler() are dispatched to
* their dedicated handlers; setSpawnHandler() cannot displace them.
* Every other command is delegated to the handler installed via
* setSpawnHandler().
*/
me = function(t, e = [], r = {}) {
  const n2 = Array.isArray(t) ? t : e.length ? [t, ...e] : x(t), s = n2[0] && u(this, ne).get(F(n2[0]));
  if (s)
    return s(
      n2[0],
      n2.slice(1),
      r
    );
  if (u(this, K))
    return u(this, K).call(this, t, e, r);
  const i = new Error(
    `popen(), proc_open() are unsupported on this PHP instance. Call php.setSpawnHandler()
			and provide a callback to handle spawning processes, or disable popen(), proc_open() via php.ini.`
  );
  throw i.code = "SPAWN_UNSUPPORTED", i;
}, /**
* Prepares the $_SERVER entries for the PHP runtime.
*
* @param defaults Default entries to include in $_SERVER.
* @param headers HTTP headers to include in $_SERVER (as HTTP_ prefixed entries).
* @param port HTTP port, used to determine infer $_SERVER['HTTPS'] value if none
*             was provided.
* @returns Computed $_SERVER entries.
*/
Ee = function(t, e, r) {
  const n2 = {
    ...t || {}
  };
  n2.HTTPS = n2.HTTPS || r === 443 ? "on" : "off";
  for (const s in e) {
    let i = "HTTP_";
    ["content-type", "content-length"].includes(s.toLowerCase()) && (i = ""), n2[`${i}${s.toUpperCase().replace(/-/g, "_")}`] = e[s];
  }
  return n2;
}, xe = function(t) {
  this[__private__dont__use].ccall(
    "wasm_set_request_uri",
    null,
    [STRING],
    [t]
  );
  let e = "";
  t.includes("?") && (e = t.substring(t.indexOf("?") + 1)), this[__private__dont__use].ccall(
    "wasm_set_query_string",
    null,
    [STRING],
    [e]
  );
}, Se = function(t) {
  this[__private__dont__use].ccall(
    "wasm_set_request_host",
    null,
    [STRING],
    [t]
  );
}, ke = function(t) {
  this[__private__dont__use].ccall(
    "wasm_set_request_port",
    null,
    [NUMBER],
    [t]
  );
}, Fe = function(t, e) {
  let r;
  try {
    r = parseInt(new URL(t).port, 10);
  } catch {
  }
  return (!r || isNaN(r) || r === 80) && (r = e === "https" ? 443 : 80), r;
}, Re = function(t) {
  this[__private__dont__use].ccall(
    "wasm_set_request_method",
    null,
    [STRING],
    [t]
  );
}, be = function(t) {
  t.cookie && this[__private__dont__use].ccall(
    "wasm_set_cookies",
    null,
    [STRING],
    [t.cookie]
  ), t["content-type"] && this[__private__dont__use].ccall(
    "wasm_set_content_type",
    null,
    [STRING],
    [t["content-type"]]
  ), t["content-length"] && this[__private__dont__use].ccall(
    "wasm_set_content_length",
    null,
    [NUMBER],
    [parseInt(t["content-length"], 10)]
  );
}, He = function(t) {
  let e, r;
  typeof t == "string" ? (T.warn(
    "Passing a string as the request body is deprecated. Please use a Uint8Array instead. See https://github.com/WordPress/wordpress-playground/issues/997 for more details"
  ), r = this[__private__dont__use].lengthBytesUTF8(t), e = r + 1) : (r = t.byteLength, e = t.byteLength);
  const n2 = this[__private__dont__use].malloc(e);
  if (!n2)
    throw new Error("Could not allocate memory for the request body.");
  return typeof t == "string" ? this[__private__dont__use].stringToUTF8(
    t,
    n2,
    e + 1
  ) : this[__private__dont__use].HEAPU8.set(t, n2), this[__private__dont__use].ccall(
    "wasm_set_request_body",
    null,
    [NUMBER],
    [n2]
  ), this[__private__dont__use].ccall(
    "wasm_set_content_length",
    null,
    [NUMBER],
    [r]
  ), n2;
}, ye = function(t) {
  this[__private__dont__use].ccall(
    "wasm_set_path_translated",
    null,
    [STRING],
    [t]
  );
}, Te = function(t, e) {
  this[__private__dont__use].ccall(
    "wasm_add_SERVER_entry",
    null,
    [STRING, STRING],
    [t, e]
  );
}, ge = function(t, e) {
  this[__private__dont__use].ccall(
    "wasm_add_ENV_entry",
    null,
    [STRING, STRING],
    [t, e]
  );
}, Pe = async function(t) {
  u(this, k).enabled && u(this, k).needsRotating && await this.rotateRuntime(), ++u(this, k).requestsMade, u(this, k).requestsMade >= u(this, k).maxRequests && (u(this, k).needsRotating = true);
  const e = this[__private__dont__use], r = await createInvertedReadableStream();
  e.onHeaders = (p) => {
    a || n2 || r.controller.enqueue(p.slice());
  };
  let n2 = false;
  const s = () => {
    n2 || (n2 = true, r.controller.close());
  }, i = await createInvertedReadableStream();
  e.onStdout = (p) => {
    s(), !a && i.controller.enqueue(p.slice());
  };
  const o2 = await createInvertedReadableStream();
  e.onStderr = (p) => {
    a || o2.controller.enqueue(p.slice());
  };
  let a = false, c4;
  const d3 = (async () => {
    var p;
    try {
      return await Promise.race([
        t(),
        new Promise((P3, S3) => {
          var N;
          c4 = (B) => {
            isExitCode(B.error) || S3(B.error);
          }, (N = u(this, G)) == null || N.addEventListener(
            "error",
            c4,
            { once: true }
          );
        })
      ]);
    } catch (h2) {
      if (isExitCode(h2))
        return h2.status;
      safeStreamError$1(i.controller, h2), safeStreamError$1(o2.controller, h2), safeStreamError$1(r.controller, h2), a = true;
      for (const P3 in this)
        typeof this[P3] == "function" && (this[P3] = () => {
          throw new Error(
            "PHP runtime has crashed \u2013 see the earlier error for details."
          );
        });
      throw this.functionsMaybeMissingFromAsyncify = getFunctionsMaybeMissingFromAsyncify(), h2;
    } finally {
      a || (safeStreamClose$1(i.controller), safeStreamClose$1(o2.controller), s(), a = true), (p = u(this, G)) == null || p.removeEventListener(
        "error",
        c4
      );
    }
  })().then(
    (p) => (p !== 0 && this.dispatchEvent({
      type: "request.error",
      error: new Error(
        `PHP.run() failed with exit code ${p}.`
      ),
      // Distinguish between PHP request and PHP-wasm errors
      source: "php-wasm"
    }), p),
    (p) => {
      const h2 = p.source ?? "php-wasm";
      throw this.dispatchEvent({
        type: "request.error",
        error: p,
        source: h2
      }), p;
    }
  );
  return new StreamedPHPResponse(
    r.stream,
    i.stream,
    o2.stream,
    d3
  );
};
function normalizeHeaders(t) {
  const e = {};
  for (const r in t)
    e[r.toLowerCase()] = t[r];
  return e;
}
function copyMEMFSNodes(t, e, r) {
  if (getNodeType(t, r) !== "memfs" || !["memfs", "missing"].includes(getNodeType(e, r)))
    return;
  const n2 = t.lookupPath(r, { follow: false });
  if (t.isLink(n2.node.mode)) {
    const i = t.readlink(r);
    e.symlink(i, r);
    return;
  }
  if (!t.isDir(n2.node.mode)) {
    e.writeFile(r, t.readFile(r));
    return;
  }
  e.mkdirTree(r);
  const s = t.readdir(r).filter((i) => i !== "." && i !== "..");
  for (const i of s)
    copyMEMFSNodes(t, e, g2(r, i));
}
function snapshotMountPoint(t, e) {
  try {
    const r = t.lookupPath(e, { follow: false });
    return t.isLink(r.node.mode) ? { kind: "symlink", target: t.readlink(e) } : t.isDir(r.node.mode) ? { kind: "directory" } : { kind: "file" };
  } catch {
    return;
  }
}
function restoreMountPointSnapshot(t, e, r) {
  if (!(!r || getNodeType(t, e) !== "missing")) {
    if (r.kind === "directory") {
      t.mkdirTree(e);
      return;
    }
    t.mkdirTree(W(e)), r.kind === "symlink" ? t.symlink(r.target, e) : t.writeFile(e, new Uint8Array());
  }
}
function isMissingMountSourceError(t) {
  return t.phpWasmMountSourceMissing === true;
}
function isMissingMountTargetPathError(t) {
  return t.errno === 44;
}
async function createInvertedReadableStream(t = {}) {
  let e;
  const r = new Promise(
    (i) => {
      e = i;
    }
  ), n2 = new ReadableStream({
    ...t,
    start(i) {
      if (e(i), t.start)
        return t.start(i);
    }
  }), s = await r;
  return {
    stream: n2,
    controller: s
  };
}
function safeStreamError$1(t, e) {
  try {
    t.error(e);
  } catch {
  }
}
function safeStreamClose$1(t) {
  try {
    t.close();
  } catch {
  }
}
var getNodeType = (t, e) => {
  try {
    return "contents" in t.lookupPath(e, { follow: true }).node ? "memfs" : (
      /**
      * Could be NODEFS, PROXYFS, etc.
      */
      "not-memfs"
    );
  } catch {
    return "missing";
  }
};
async function getPhpIniEntries(t, e, r = PHP_INI_PATH) {
  const n2 = (0, import_ini.parse)(await t.readFileAsText(r));
  if (e === void 0)
    return n2;
  const s = {};
  for (const i of e)
    s[i] = n2[i];
  return s;
}
async function setPhpIniEntries(t, e, r = PHP_INI_PATH) {
  const n2 = (0, import_ini.parse)(await t.readFileAsText(r));
  for (const [s, i] of Object.entries(e))
    i == null ? delete n2[s] : n2[s] = i;
  await t.writeFile(r, (0, import_ini.stringify)(n2));
}
async function withPHPIniValues(t, e, r) {
  const n2 = await t.readFileAsText(PHP_INI_PATH);
  try {
    return await setPhpIniEntries(t, e), await r();
  } finally {
    await t.writeFile(PHP_INI_PATH, n2);
  }
}
async function printDebugDetails(t, e) {
  e && printResponseDebugDetails(
    await PHPResponse.fromStreamedResponse(e)
  ), await prettyPrintFullStackTrace(t);
}
async function prettyPrintFullStackTrace(t) {
  let e = t, r = true;
  for (; e; )
    r || process.stderr.write(`
Caused by:

`), process.stderr.write(e.originalErrorClassName ?? e.name), process.stderr.write(": " + e.message + `
`), process.stderr.write(
      (e.stack + "").split(`
`).slice(1).join(`
`)
    ), process.stderr.write(`
`), e.response && printResponseDebugDetails(e.response), e.phpLogs && (process.stderr.write(`

==== PHP error log ====

`), process.stderr.write(e.phpLogs)), e = e.cause, r = false;
  process.stderr.write(`
`);
}
function describeError(t, e = /* @__PURE__ */ new WeakSet(), r = 0, n2 = {}) {
  return r > 10 ? "[Max error cause depth exceeded]" : t instanceof Error ? t.message ? t.message : describeErrorObject(t, e, r, {
    ...n2,
    suppressGenericErrorName: true
  }) : t && typeof t == "object" ? describeErrorObject(t, e, r, n2) : String(t);
}
function describeErrorObject(t, e, r, n2 = {}) {
  if (e.has(t))
    return "[Circular error cause]";
  e.add(t);
  const s = [];
  if (t.name && !(n2.suppressGenericErrorName && t.name === "Error") && s.push(String(t.name)), t.message && s.push(String(t.message)), t.errno !== void 0 && s.push(`errno: ${t.errno}`), t.code !== void 0 && s.push(`code: ${t.code}`), t.cause && s.push(
    `caused by: ${describeError(
      t.cause,
      e,
      r + 1,
      n2
    )}`
  ), s.length > 0)
    return s.join(" \u2014 ");
  if (typeof t.stack == "string")
    return t.stack;
  try {
    return JSON.stringify(t);
  } catch {
    return String(t);
  }
}
function printResponseDebugDetails(t) {
  process.stderr.write(
    `
    exitCode=${t.exitCode} httpStatusCode=${t.httpStatusCode} `
  );
  const e = t.headers && Object.keys(t.headers).length > 0;
  e || process.stderr.write("responseHeaders=(empty) "), t.text || process.stderr.write("stdout=(empty) "), t.errors || process.stderr.write("stderr=(empty) "), process.stderr.write(`
`), e && process.stderr.write(
    `
==== PHP response headers ====

${JSON.stringify(
      t.headers,
      null,
      2
    )}

`
  ), t.text && (process.stderr.write(`
==== PHP stdout ====

`), process.stderr.write(t.text)), t.errors && (process.stderr.write(`
==== PHP stderr ====

`), process.stderr.write(t.errors)), process.stderr.write(`
`);
}
var HttpCookieStore = class {
  constructor() {
    this.cookies = {};
  }
  rememberCookiesFromResponseHeaders(e) {
    if (e != null && e["set-cookie"])
      for (const r of e["set-cookie"])
        try {
          if (!r.includes("="))
            continue;
          const n2 = r.indexOf("="), s = r.substring(0, n2), i = r.substring(n2 + 1).split(";")[0];
          this.cookies[s] = i;
        } catch (n2) {
          T.error(n2);
        }
  }
  getCookieRequestHeader() {
    const e = [];
    for (const r in this.cookies)
      e.push(`${r}=${this.cookies[r]}`);
    return e.join("; ");
  }
};
function streamReadFileFromPHP(t, e) {
  return new ReadableStream({
    async pull(r) {
      const n2 = await t.readFileAsBuffer(e);
      r.enqueue(n2), r.close();
    }
  });
}
async function* iteratePhpFiles(t, e, {
  relativePaths: r = true,
  pathPrefix: n2,
  exceptPaths: s = []
} = {}) {
  e = c2(e);
  const i = [e];
  for (; i.length; ) {
    const o2 = i.pop();
    if (!o2)
      return;
    const a = await t.listFiles(o2);
    for (const c4 of a) {
      const l2 = `${o2}/${c4}`;
      if (s.includes(l2.substring(e.length + 1)))
        continue;
      await t.isDir(l2) ? i.push(l2) : yield new E3(
        streamReadFileFromPHP(t, l2),
        r ? g2(
          n2 || "",
          l2.substring(e.length + 1)
        ) : l2
      );
    }
  }
}
function writeFilesStreamToPhp(t, e) {
  return new WritableStream({
    async write(r) {
      const n2 = g2(e, r.name);
      r.type === "directory" ? await t.mkdir(n2) : (await t.mkdir(W(n2)), await t.writeFile(
        n2,
        new Uint8Array(await r.arrayBuffer())
      ));
    }
  });
}
var SinglePHPInstanceManager = class {
  constructor(e) {
    if (this.isAcquired = false, !e.php && !e.phpFactory)
      throw new Error(
        "SinglePHPInstanceManager requires either php or phpFactory"
      );
    this.php = e.php, this.phpFactory = e.phpFactory;
  }
  async getPrimaryPhp() {
    return this.php ? this.php : (this.phpPromise || (this.phpPromise = this.phpFactory().then((e) => (this.php = e, this.phpPromise = void 0, e))), this.phpPromise);
  }
  async acquirePHPInstance() {
    if (this.isAcquired)
      throw new Error(
        "The PHP instance already acquired. SinglePHPInstanceManager cannot spawn another PHP instance since, by definition, it only manages a single PHP instance."
      );
    const e = await this.getPrimaryPhp();
    return this.isAcquired = true, {
      php: e,
      reap: () => {
        this.isAcquired = false;
      }
    };
  }
  async [Symbol.asyncDispose]() {
    this.php && this.php.exit();
  }
};
var MaxPhpInstancesError = class extends Error {
  constructor(e) {
    super(
      `Requested more concurrent PHP instances than the limit (${e}).`
    ), this.name = this.constructor.name;
  }
};
var PHPProcessManager = class {
  constructor(e) {
    this.instances = [], this.idleInstances = [], this.maxPhpInstances = (e == null ? void 0 : e.maxPhpInstances) ?? 2, this.phpFactory = e == null ? void 0 : e.phpFactory, this.semaphore = new v2({
      concurrency: this.maxPhpInstances,
      timeout: (e == null ? void 0 : e.timeout) || 3e4
    });
  }
  /**
   * Get the primary PHP instance (the first one spawned).
   * If no instance exists yet, one will be spawned and marked as idle.
   */
  async getPrimaryPhp() {
    if (this.instances.length > 0)
      return this.instances[0];
    this.primaryPhpPromise || (this.primaryPhpPromise = this.spawnInstance(true));
    try {
      return await this.primaryPhpPromise;
    } finally {
      this.primaryPhpPromise = void 0;
    }
  }
  /**
   * Acquire a PHP instance for processing a request.
   *
   * Returns an idle instance from the pool, or spawns a new one if
   * the pool isn't at capacity. If all instances are busy, waits
   * until one becomes available.
   *
   * @throws {MaxPhpInstancesError} when the timeout is reached waiting
   *                                for an available instance.
   */
  async acquirePHPInstance() {
    let e;
    try {
      e = await this.semaphore.acquire();
    } catch (n2) {
      throw n2 instanceof E2 ? new MaxPhpInstancesError(this.maxPhpInstances) : n2;
    }
    const r = await this.getOrSpawnInstance();
    return {
      php: r,
      reap: () => {
        this.idleInstances.push(r), e();
      }
    };
  }
  /**
   * Get an idle instance or spawn a new one.
   */
  async getOrSpawnInstance() {
    return this.instances.length === 0 && await this.getPrimaryPhp(), this.idleInstances.length === 0 && await this.spawnInstance(false), this.idleInstances.pop();
  }
  /**
   * Spawn a new PHP instance.
   */
  async spawnInstance(e) {
    if (!this.phpFactory)
      throw new Error(
        "phpFactory must be set before spawning instances."
      );
    const r = await this.phpFactory({ isPrimary: e });
    return this.instances.push(r), this.idleInstances.push(r), r;
  }
  async [Symbol.asyncDispose]() {
    for (const e of this.instances)
      e.exit();
    this.instances = [], this.idleInstances = [];
  }
};
var PHPNextVersion = "next";
var SupportedPHPVersions = [
  "8.5",
  "8.4",
  "8.3",
  "8.2",
  "8.1",
  "8.0",
  "7.4"
];
var LatestSupportedPHPVersion = SupportedPHPVersions[0];
var SupportedPHPVersionsList = SupportedPHPVersions;
var LegacyPHPVersions = ["5.2"];
function isPHPNextVersion(t) {
  return t === PHPNextVersion;
}
function isLegacyPHPVersion(t) {
  return LegacyPHPVersions.includes(t ?? "");
}
var AllPHPVersions = [
  PHPNextVersion,
  ...SupportedPHPVersions,
  ...LegacyPHPVersions
];
var LEGACY_PHP_INI_PATH = "/internal/shared/php.ini";
var LEGACY_PHP_INI_CONTENT = [
  "auto_prepend_file=/internal/shared/auto_prepend_file.php",
  "memory_limit=256M",
  "ignore_repeated_errors = 1",
  "error_reporting = E_ALL",
  "display_errors = 1",
  "html_errors = 1",
  "display_startup_errors = On",
  "log_errors = 1",
  "always_populate_raw_post_data = -1",
  "upload_max_filesize = 2000M",
  "post_max_size = 2000M",
  "allow_url_fopen = On",
  "allow_url_include = Off",
  "session.save_path = /home/web_user",
  "implicit_flush = 1",
  "output_buffering = 0",
  "max_execution_time = 0",
  "max_input_time = -1",
  "disable_functions = ini_get_all",
  "opcache.enable = 0",
  "opcache.enable_cli = 0"
].join(`
`);
function createLegacyPhpIniPreRunStep() {
  return (t) => {
    t.FS.mkdirTree("/internal/shared"), t.FS.writeFile(LEGACY_PHP_INI_PATH, LEGACY_PHP_INI_CONTENT);
  };
}
var DEFAULT_BASE_URL = "http://example.com";
function toRelativeUrl(t) {
  return t.origin === "null" ? t.toString() : t.toString().substring(t.origin.length);
}
function removePathPrefix(t, e) {
  return !e || !t.startsWith(e) ? t : t.substring(e.length);
}
function ensurePathPrefix(t, e) {
  return !e || t.startsWith(e) ? t : e + t;
}
async function encodeAsMultipart(t) {
  const e = `----${Math.random().toString(36).slice(2)}`, r = `multipart/form-data; boundary=${e}`, n2 = new TextEncoder(), s = [];
  for (const [l2, d3] of Object.entries(t))
    s.push(`--${e}\r
`), s.push(`Content-Disposition: form-data; name="${l2}"`), d3 instanceof File && s.push(`; filename="${d3.name}"`), s.push(`\r
`), d3 instanceof File && (s.push("Content-Type: application/octet-stream"), s.push(`\r
`)), s.push(`\r
`), d3 instanceof File ? s.push(await fileToUint8Array(d3)) : s.push(d3), s.push(`\r
`);
  s.push(`--${e}--\r
`);
  const i = s.map(
    (l2) => typeof l2 == "string" ? n2.encode(l2) : l2
  ), o2 = i.reduce((l2, d3) => l2 + d3.byteLength, 0), a = new Uint8Array(o2);
  let c4 = 0;
  for (const l2 of i)
    a.set(l2, c4), c4 += l2.byteLength;
  return { bytes: a, contentType: r };
}
function fileToUint8Array(t) {
  return t.arrayBuffer().then((e) => new Uint8Array(e));
}
var _default = "application/octet-stream";
var asx = "video/x-ms-asf";
var atom = "application/atom+xml";
var avi = "video/x-msvideo";
var avif = "image/avif";
var bin = "application/octet-stream";
var bmp = "image/x-ms-bmp";
var cco = "application/x-cocoa";
var cjs = "application/javascript";
var css = "text/css";
var data = "application/octet-stream";
var deb = "application/octet-stream";
var der = "application/x-x509-ca-cert";
var dmg = "application/octet-stream";
var doc = "application/msword";
var docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
var eot = "application/vnd.ms-fontobject";
var flv = "video/x-flv";
var gif = "image/gif";
var gz = "application/gzip";
var hqx = "application/mac-binhex40";
var htc = "text/x-component";
var html = "text/html";
var ico = "image/x-icon";
var iso = "application/octet-stream";
var jad = "text/vnd.sun.j2me.app-descriptor";
var jar = "application/java-archive";
var jardiff = "application/x-java-archive-diff";
var jng = "image/x-jng";
var jnlp = "application/x-java-jnlp-file";
var jpg = "image/jpeg";
var jpeg = "image/jpeg";
var js = "application/javascript";
var json = "application/json";
var kml = "application/vnd.google-earth.kml+xml";
var kmz = "application/vnd.google-earth.kmz";
var m3u8 = "application/vnd.apple.mpegurl";
var m4a = "audio/x-m4a";
var m4v = "video/x-m4v";
var md = "text/plain";
var mid = "audio/midi";
var mjs = "application/javascript";
var mml = "text/mathml";
var mng = "video/x-mng";
var mov = "video/quicktime";
var mp3 = "audio/mpeg";
var mp4 = "video/mp4";
var mpeg = "video/mpeg";
var msi = "application/octet-stream";
var odg = "application/vnd.oasis.opendocument.graphics";
var odp = "application/vnd.oasis.opendocument.presentation";
var ods = "application/vnd.oasis.opendocument.spreadsheet";
var odt = "application/vnd.oasis.opendocument.text";
var ogg = "audio/ogg";
var otf = "font/otf";
var pdf = "application/pdf";
var pl = "application/x-perl";
var png = "image/png";
var ppt = "application/vnd.ms-powerpoint";
var pptx = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
var prc = "application/x-pilot";
var ps = "application/postscript";
var ra = "audio/x-realaudio";
var rar = "application/x-rar-compressed";
var rpm = "application/x-redhat-package-manager";
var rss = "application/rss+xml";
var rtf = "application/rtf";
var run2 = "application/x-makeself";
var sea = "application/x-sea";
var sit = "application/x-stuffit";
var svg = "image/svg+xml";
var swf = "application/x-shockwave-flash";
var tcl = "application/x-tcl";
var tar = "application/x-tar";
var tif = "image/tiff";
var ts = "video/mp2t";
var ttf = "font/ttf";
var txt = "text/plain";
var wasm = "application/wasm";
var wbmp = "image/vnd.wap.wbmp";
var webm = "video/webm";
var webp = "image/webp";
var wml = "text/vnd.wap.wml";
var wmlc = "application/vnd.wap.wmlc";
var wmv = "video/x-ms-wmv";
var woff = "font/woff";
var woff2 = "font/woff2";
var xhtml = "application/xhtml+xml";
var xls = "application/vnd.ms-excel";
var xlsx = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
var xml = "text/xml";
var xpi = "application/x-xpinstall";
var xspf = "application/xspf+xml";
var zip = "application/zip";
var mimeTypes = {
  _default,
  "3gpp": "video/3gpp",
  "7z": "application/x-7z-compressed",
  asx,
  atom,
  avi,
  avif,
  bin,
  bmp,
  cco,
  cjs,
  css,
  data,
  deb,
  der,
  dmg,
  doc,
  docx,
  eot,
  flv,
  gif,
  gz,
  hqx,
  htc,
  html,
  ico,
  iso,
  jad,
  jar,
  jardiff,
  jng,
  jnlp,
  jpg,
  jpeg,
  js,
  json,
  kml,
  kmz,
  m3u8,
  m4a,
  m4v,
  md,
  mid,
  mjs,
  mml,
  mng,
  mov,
  mp3,
  mp4,
  mpeg,
  msi,
  odg,
  odp,
  ods,
  odt,
  ogg,
  otf,
  pdf,
  pl,
  png,
  ppt,
  pptx,
  prc,
  ps,
  ra,
  rar,
  rpm,
  rss,
  rtf,
  run: run2,
  sea,
  sit,
  svg,
  swf,
  tcl,
  tar,
  tif,
  ts,
  ttf,
  txt,
  wasm,
  wbmp,
  webm,
  webp,
  wml,
  wmlc,
  wmv,
  woff,
  woff2,
  xhtml,
  xls,
  xlsx,
  xml,
  xpi,
  xspf,
  zip
};
var A3;
var Z;
var ie;
var X;
var ee;
var I3;
var te;
var V2;
var oe;
var b3;
var Le;
var we;
var Me;
var Ie;
var Ce;
var PHPRequestHandler = class {
  /**
   * The request handler needs to decide whether to serve a static asset or
   * run the PHP interpreter. For static assets it should just reuse the primary
   * PHP even if there's 50 concurrent requests to serve. However, for
   * dynamic PHP requests, it needs to grab an available interpreter.
   * Therefore, it cannot just accept PHP as an argument as serving requests
   * requires access to ProcessManager.
   *
   * @param  php    - The PHP instance.
   * @param  config - Request Handler configuration.
   */
  constructor(e) {
    _2(this, b3);
    _2(this, A3);
    _2(this, Z);
    _2(this, ie);
    _2(this, X);
    _2(this, ee);
    _2(this, I3);
    _2(this, te);
    _2(this, V2);
    _2(this, oe);
    const {
      documentRoot: r = "/www/",
      absoluteUrl: n2 = typeof location == "object" ? location.href : DEFAULT_BASE_URL,
      rewriteRules: s = [],
      pathAliases: i = [],
      getFileNotFoundAction: o2 = () => ({ type: "404" })
    } = e, a = (d3) => {
      d3.isDir(r) || d3.mkdir(r), d3.chdir(r), d3.requestHandler = this;
    };
    if (e.php)
      a(e.php), this.instanceManager = new SinglePHPInstanceManager({
        php: e.php
      });
    else if (e.phpFactory)
      this.instanceManager = new PHPProcessManager({
        phpFactory: async (d3) => {
          const p = await e.phpFactory({
            ...d3,
            requestHandler: this
          });
          return a(p), p;
        },
        maxPhpInstances: e.maxPhpInstances
      });
    else
      throw new Error(
        "Either php or phpFactory must be provided in the configuration."
      );
    x2(this, V2, e.cookieStore === void 0 ? new HttpCookieStore() : e.cookieStore), x2(this, A3, r);
    const c4 = new URL(n2);
    x2(this, ie, c4.hostname), x2(this, X, c4.port ? Number(c4.port) : c4.protocol === "https:" ? 443 : 80), x2(this, Z, (c4.protocol || "").replace(":", ""));
    const l2 = u(this, X) !== 443 && u(this, X) !== 80;
    x2(this, ee, [
      u(this, ie),
      l2 ? `:${u(this, X)}` : ""
    ].join("")), x2(this, I3, c4.pathname.replace(/\/+$/, "")), x2(this, te, [
      `${u(this, Z)}://`,
      u(this, ee),
      u(this, I3)
    ].join("")), this.rewriteRules = s, x2(this, oe, i), this.getFileNotFoundAction = o2;
  }
  async getPrimaryPhp() {
    return await this.instanceManager.getPrimaryPhp();
  }
  /**
   * Converts a path to an absolute URL based at the PHPRequestHandler
   * root.
   *
   * @param  path The server path to convert to an absolute URL.
   * @returns The absolute URL.
   */
  pathToInternalUrl(e) {
    return e.startsWith("/") || (e = `/${e}`), `${this.absoluteUrl}${e}`;
  }
  /**
   * Converts an absolute URL based at the PHPRequestHandler to a relative path
   * without the server pathname and scope.
   *
   * @param  internalUrl An absolute URL based at the PHPRequestHandler root.
   * @returns The relative path.
   */
  internalUrlToPath(e) {
    const r = new URL(e, "https://playground.internal");
    return r.pathname.startsWith(u(this, I3)) && (r.pathname = r.pathname.slice(u(this, I3).length)), toRelativeUrl(r);
  }
  /**
   * The absolute URL of this PHPRequestHandler instance.
   */
  get absoluteUrl() {
    return u(this, te);
  }
  /**
   * The directory in the PHP filesystem where the server will look
   * for the files to serve. Default: `/var/www`.
   */
  get documentRoot() {
    return u(this, A3);
  }
  /**
   * Serves the request – either by serving a static file, or by
   * dispatching it to the PHP runtime.
   *
   * The request() method mode behaves like a web server and only works if
   * the PHP was initialized with a `requestHandler` option (which the online
   * version of WordPress Playground does by default).
   *
   * In the request mode, you pass an object containing the request information
   * (method, headers, body, etc.) and the URL to request:
   *
   * ```ts
   * await client.writeFile(
   * 	'/index.php',
   * 	`<?php echo file_get_contents('php://input');`
   * );
   * const result = await client.request({
   * 	url: '/index.php',
   * 	method: 'POST',
   * 	headers: {
   * 		'Content-Type': 'text/plain',
   * 	},
   * 	body: 'Hello world!',
   * });
   * // result.text === 'Hello world!'
   * ```
   *
   * The `request()` method cannot be used in conjunction with `cli()`.
   *
   * @example
   * ```js
   * const output = await php.request({
   * 	method: 'GET',
   * 	url: '/index.php',
   * 	headers: {
   * 		'X-foo': 'bar',
   * 	},
   * 	body: {
   * 		foo: 'bar',
   * 	},
   * });
   * console.log(output.stdout); // "Hello world!"
   * ```
   *
   * @param  request - PHP Request data.
   */
  async request(e) {
    const r = await this.requestStreamed(e), n2 = await PHPResponse.fromStreamedResponse(r);
    return n2.ok() && n2.exitCode !== 0 ? new PHPResponse(
      500,
      n2.headers,
      n2.bytes,
      n2.errors,
      n2.exitCode
    ) : n2;
  }
  /**
   * Serves the request with streaming support – returns a StreamedPHPResponse
   * that allows processing the response body incrementally without buffering
   * the entire response in memory.
   *
   * This is useful for large file downloads (>2GB) that would otherwise
   * exceed JavaScript's Uint8Array size limits.
   *
   * @param request - PHP Request data.
   * @returns A StreamedPHPResponse.
   */
  async requestStreamed(e) {
    const r = looksLikeAbsoluteUrl(e.url), n2 = new URL(
      // Remove the hash part of the URL as it's not meant for the server.
      e.url.split("#")[0],
      r ? void 0 : DEFAULT_BASE_URL
    ), s = v3(this, b3, Le).call(this, n2), i = await this.getPrimaryPhp(), o2 = removePathPrefix(
      /**
       * URL.pathname returns a URL-encoded path. We need to decode it
       * before using it as a filesystem path.
       *
       * This only undoes the encoding applied by #applyRewriteRules().
       * Each byte of the original request path is decoded exactly once.
       */
      decodeURIComponent(s.pathname),
      u(this, I3)
    );
    let a = v3(this, b3, we).call(this, o2);
    if (a === void 0)
      return StreamedPHPResponse.forHttpCode(404);
    if (i.isDir(a)) {
      if (!o2.endsWith("/"))
        return StreamedPHPResponse.fromPHPResponse(
          new PHPResponse(
            301,
            { location: [`${s.pathname}/`] },
            new Uint8Array(0)
          )
        );
      for (const c4 of ["index.php", "index.html"]) {
        const l2 = g2(a, c4);
        if (i.isFile(l2)) {
          a = l2, s.pathname = g2(
            s.pathname,
            c4
          );
          break;
        }
      }
    }
    if (!i.isFile(a)) {
      let c4 = o2;
      for (; c4.startsWith("/") && c4 !== W(c4); ) {
        c4 = W(c4);
        const l2 = v3(this, b3, we).call(this, c4);
        if (l2 !== void 0 && i.isFile(l2) && // Only run partial path resolution for PHP files.
        isPHPFilePath(l2)) {
          a = l2;
          break;
        }
      }
    }
    if (!i.isFile(a)) {
      const c4 = this.getFileNotFoundAction(
        s.pathname
      );
      switch (c4.type) {
        case "response":
          return StreamedPHPResponse.fromPHPResponse(
            c4.response
          );
        case "internal-redirect": {
          const l2 = j(
            u(this, A3),
            c4.uri
          );
          if (l2 === void 0)
            return StreamedPHPResponse.forHttpCode(404);
          a = l2;
          break;
        }
        case "404":
          return StreamedPHPResponse.forHttpCode(404);
        default:
          throw new Error(
            `Unsupported file-not-found action type: '${c4.type}'`
          );
      }
    }
    if (i.isFile(a)) {
      if (isPHPFilePath(a))
        return await v3(this, b3, Ie).call(this, e, n2, s, a);
      const c4 = F(a).toLowerCase();
      if (i.listFiles(W(a)).some((d3) => d3.toLowerCase() === c4))
        return StreamedPHPResponse.fromPHPResponse(
          v3(this, b3, Me).call(this, i, a)
        );
    }
    return StreamedPHPResponse.forHttpCode(404);
  }
  /**
   * Computes the essential $_SERVER entries for a request.
   *
   * php_wasm.c sets some defaults, assuming it runs as a CLI script.
   * This function overrides them with the values correct in the request
   * context.
   *
   * @TODO: Consolidate the $_SERVER setting logic into a single place instead
   *        of splitting it between the C SAPI and the TypeScript code. The PHP
   *        class has a `.cli()` method that could take care of the CLI-specific
   *        $_SERVER values.
   *
   * Path and URL-related $_SERVER entries are theoretically documented
   * at https://www.php.net/manual/en/reserved.variables.server.php,
   * but that page is not very helpful in practice. Here are tables derived
   * by interacting with PHP servers:
   *
   * ## PHP Dev Server
   *
   * Setup:
   *   – `/home/adam/subdir/script.php` file contains `<?php phpinfo(); ?>`
   *   – `php -S 127.0.0.1:8041` running in `/home/adam` directory
   *   – A request is sent to `http://127.0.0.1:8041/subdir/script.php/b.php/c.php`
   *
   * Results:
   *
   * $_SERVER['REQUEST_URI']    | `/subdir/script.php/b.php/c.php`
   * $_SERVER['SCRIPT_NAME']    | `/subdir/script.php`
   * $_SERVER['SCRIPT_FILENAME']| `/home/adam/subdir/script.php`
   * $_SERVER['PATH_INFO']      | `/b.php/c.php`
   * $_SERVER['PHP_SELF']       | `/subdir/script.php/b.php/c.php`
   *
   * ## Apache – rewriting rules
   *
   * Setup:
   *   – `/var/www/html/subdir/script.php` file contains `<?php phpinfo(); ?>`
   *   – Apache is listening on port 8041
   *   – The document root is `/var/www/html`
   *   – A request is sent to `http://127.0.0.1:8041/api/v1/user/123`
   *
   * .htaccess file:
   *
   * ```apache
   * RewriteEngine On
   * RewriteRule ^api/v1/user/([0-9]+)$ /subdir/script.php?endpoint=user&id=$1 [L,QSA]
   * ```
   *
   * Results:
   *
   * ```
   * $_SERVER['REQUEST_URI']             | /api/v1/user/123
   * $_SERVER['SCRIPT_NAME']             | /subdir/script.php
   * $_SERVER['SCRIPT_FILENAME']         | /var/www/html/subdir/script.php
   * $_SERVER['PATH_INFO']               | (key not set)
   * $_SERVER['PHP_SELF']                | /subdir/script.php
   * $_SERVER['QUERY_STRING']            | endpoint=user&id=123
   * $_SERVER['REDIRECT_STATUS']         | 200
   * $_SERVER['REDIRECT_URL']            | /api/v1/user/123
   * $_SERVER['REDIRECT_QUERY_STRING']   | endpoint=user&id=123
   * === $_GET Variables ===
   * $_GET['endpoint']                   | user
   * $_GET['id']                         | 123
   * ```
   *
   * ## Apache – vanilla request
   *
   * Setup:
   *    – The same as above.
   *    – A request sent http://localhost:8041/subdir/script.php?param=value
   *
   * Results:
   *
   * ```
   * $_SERVER['REQUEST_URI']     | /subdir/script.php?param=value
   * $_SERVER['SCRIPT_NAME']     | /subdir/script.php
   * $_SERVER['SCRIPT_FILENAME'] | /var/www/html/subdir/script.php
   * $_SERVER['PATH_INFO']       | (key not set)
   * $_SERVER['PHP_SELF']        | /subdir/script.php
   * $_SERVER['REDIRECT_URL']    | (key not set)
   * $_SERVER['REDIRECT_STATUS'] | (key not set)
   * $_SERVER['QUERY_STRING']    | param=value
   * $_SERVER['REQUEST_METHOD']  | GET
   * $_SERVER['DOCUMENT_ROOT']   | /var/www/html
   *
   * === $_GET Variables ===
   * $_GET['param']              | value
   * ```
   */
  prepare_$_SERVER_superglobal(e, r, n2) {
    const s = {
      REMOTE_ADDR: "127.0.0.1",
      DOCUMENT_ROOT: u(this, A3),
      HTTPS: u(this, te).startsWith("https://") ? "on" : ""
    };
    return s.REQUEST_URI = e.pathname + e.search, n2.startsWith(u(this, A3)) && (s.SCRIPT_NAME = n2.substring(
      u(this, A3).length
    ), s.PHP_SELF = r.pathname, s.REQUEST_URI.startsWith(s.SCRIPT_NAME) && (s.PATH_INFO = s.REQUEST_URI.substring(
      s.SCRIPT_NAME.length
    ), s.PATH_INFO.includes("?") && (s.PATH_INFO = s.PATH_INFO.substring(
      0,
      s.PATH_INFO.indexOf("?")
    )))), s.QUERY_STRING = r.search.substring(1), s;
  }
  async [Symbol.asyncDispose]() {
    await this.instanceManager[Symbol.asyncDispose]();
  }
};
A3 = /* @__PURE__ */ new WeakMap(), Z = /* @__PURE__ */ new WeakMap(), ie = /* @__PURE__ */ new WeakMap(), X = /* @__PURE__ */ new WeakMap(), ee = /* @__PURE__ */ new WeakMap(), I3 = /* @__PURE__ */ new WeakMap(), te = /* @__PURE__ */ new WeakMap(), V2 = /* @__PURE__ */ new WeakMap(), oe = /* @__PURE__ */ new WeakMap(), b3 = /* @__PURE__ */ new WeakSet(), /**
* Apply the rewrite rules to the original request URL.
*
* @param originalRequestUrl - The original request URL.
* @returns The rewritten request URL.
*/
Le = function(e) {
  const r = removePathPrefix(
    decodeURIComponent(e.pathname),
    u(this, I3)
  ), n2 = applyRewriteRules(
    r,
    this.rewriteRules
  ), s = new URL(
    // Encode percent signs in the path so each byte is decoded once.
    g2(u(this, I3), n2).replace(
      /^[^?#]*/,
      (i) => i.replaceAll("%", "%25")
    ),
    e.toString()
  );
  for (const [i, o2] of e.searchParams.entries())
    s.searchParams.append(i, o2);
  return s;
}, /**
* Resolves a URL path to a filesystem path, checking path aliases first.
*
* If the URL path matches a configured alias prefix, the alias's
* filesystem path is used instead of the document root.
*
* @param urlPath - The URL path to resolve (e.g., '/phpmyadmin/index.php')
* @returns The normalized filesystem path, or undefined when it would
*          leave the document root or the matched alias path.
*/
we = function(e) {
  for (const r of u(this, oe))
    if (e === r.urlPrefix || e.startsWith(r.urlPrefix + "/")) {
      const n2 = e.slice(r.urlPrefix.length);
      return j(r.fsPath, n2);
    }
  return j(u(this, A3), e);
}, /**
* Serves a static file from the PHP filesystem.
*
* @param  fsPath - Absolute path of the static file to serve.
* @returns The response.
*/
Me = function(e, r) {
  const n2 = e.readFileAsBuffer(r);
  return new PHPResponse(
    200,
    {
      "content-length": [`${n2.byteLength}`],
      // @TODO: Infer the content-type from the arrayBuffer instead of the
      // file path. The code below won't return the correct mime-type if the
      // extension was tampered with.
      "content-type": [inferMimeType(r)],
      "accept-ranges": ["bytes"],
      "cache-control": ["public, max-age=0"]
    },
    n2
  );
}, Ie = async function(e, r, n2, s) {
  let i;
  try {
    i = await this.instanceManager.acquirePHPInstance();
  } catch (a) {
    return a instanceof MaxPhpInstancesError ? StreamedPHPResponse.forHttpCode(502) : StreamedPHPResponse.forHttpCode(500);
  }
  let o2;
  try {
    o2 = await v3(this, b3, Ce).call(this, i.php, e, r, n2, s);
  } catch (a) {
    throw i.reap(), a;
  }
  return o2.finished.finally(() => {
    i == null || i.reap();
  }), o2;
}, Ce = async function(e, r, n2, s, i) {
  let o2 = "GET";
  const a = {
    host: u(this, ee),
    ...normalizeHeaders(r.headers || {})
  };
  u(this, V2) && (a.cookie = u(this, V2).getCookieRequestHeader());
  let c4 = r.body;
  if (typeof c4 == "object" && !(c4 instanceof Uint8Array)) {
    o2 = "POST";
    const { bytes: d3, contentType: p } = await encodeAsMultipart(c4);
    c4 = d3, a["content-type"] = p;
  }
  const l2 = await e.runStream({
    relativeUri: ensurePathPrefix(
      toRelativeUrl(new URL(s.toString())),
      u(this, I3)
    ),
    protocol: u(this, Z),
    method: r.method || o2,
    $_SERVER: this.prepare_$_SERVER_superglobal(
      n2,
      s,
      i
    ),
    body: c4,
    scriptPath: i,
    headers: a
  });
  if (u(this, V2)) {
    const d3 = await l2.headers;
    u(this, V2).rememberCookiesFromResponseHeaders(
      d3
    );
  }
  return l2;
};
function inferMimeType(t) {
  const e = t.split(".").pop();
  return mimeTypes[e] || mimeTypes._default;
}
function applyRewriteRules(t, e) {
  for (const r of e)
    if (new RegExp(r.match).test(t)) {
      t = t.replace(r.match, r.replacement);
      break;
    }
  return t;
}
function isPHPFilePath(t) {
  return t.toLowerCase().endsWith(".php");
}
function looksLikeAbsoluteUrl(t) {
  try {
    return new URL(t), true;
  } catch {
    return false;
  }
}
function rotatePHPRuntime({
  php: t,
  recreateRuntime: e,
  maxRequests: r = 400
}) {
  return t.enableRuntimeRotation({
    recreateRuntime: e,
    maxRequests: r
  });
}
async function writeFiles(t, e, r, { rmRoot: n2 = false } = {}) {
  const s = resolveFileTree(e, r);
  n2 && await t.isDir(e) && await t.rmdir(e, { recursive: true });
  for (const [i, o2] of s)
    await t.fileExists(W(i)) || await t.mkdir(W(i)), await t.writeFile(i, o2);
}
function resolveFileTree(t, e) {
  return Object.entries(e).flatMap(([r, n2]) => {
    const s = I(r, t);
    if (!s)
      throw new Error(
        `Invalid file tree path ${JSON.stringify(
          r
        )}: it must resolve inside ${JSON.stringify(t)}.`
      );
    return n2 instanceof Uint8Array || typeof n2 == "string" ? [[s, n2]] : resolveFileTree(s, n2);
  });
}
var schema12 = {
  properties: {
    name: { type: "string" },
    version: { type: "string" },
    mode: { type: "string", const: "php-extension" },
    loadWithIniDirective: {
      $ref: "#/definitions/PHPExtensionLoadDirective",
      description: "The first directive of the generated startup `.ini` file. Defaults to `extension`; use `zend_extension` for Zend extensions like Xdebug. Use `false` to stage the `.so` without registering it in php.ini."
    },
    iniEntries: {
      type: "object",
      additionalProperties: { type: "string" },
      description: "Additional `key=value` lines for the generated startup `.ini` file."
    },
    env: {
      type: "object",
      additionalProperties: { type: "string" },
      description: "Environment variables added before the extension is loaded."
    },
    extensionDir: {
      type: "string",
      description: "VFS directory where PHP.wasm writes the extension `.so` file and its per-extension ini file. Defaults to `PHP_EXTENSIONS_DIR`."
    },
    artifacts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          phpVersion: {
            type: "string",
            description: "PHP major/minor version, e.g. `8.4`."
          },
          sourcePath: {
            type: "string",
            description: "Relative to the manifest URL/base URL, or an absolute URL."
          },
          extraFiles: {
            $ref: "#/definitions/PHPExtensionManifestExtraFiles",
            description: "URL-backed files needed only by this artifact."
          }
        },
        required: ["phpVersion", "sourcePath"],
        additionalProperties: false
      }
    },
    extraFiles: {
      $ref: "#/definitions/PHPExtensionManifestExtraFiles",
      description: "URL-backed files shared by every artifact in this manifest."
    }
  }
};
var schema15 = {
  properties: {
    nodes: {
      items: {
        properties: {
          type: {
            enum: ["file", "directory"]
          }
        }
      }
    }
  }
};
var func2 = Object.prototype.hasOwnProperty;
var schema14 = {
  enum: ["extension", "zend_extension"]
};
function validate12(t, { instancePath: e = "", parentData: r, parentDataProperty: n2, rootData: s = t } = {}) {
  let i = null, o2 = 0;
  const a = o2;
  let c4 = false;
  const l2 = o2;
  if (typeof t != "string") {
    const p = {
      instancePath: e,
      schemaPath: "#/definitions/PHPExtensionIniDirective/type",
      keyword: "type",
      params: { type: "string" },
      message: "must be string"
    };
    i === null ? i = [p] : i.push(p), o2++;
  }
  if (!(t === "extension" || t === "zend_extension")) {
    const p = {
      instancePath: e,
      schemaPath: "#/definitions/PHPExtensionIniDirective/enum",
      keyword: "enum",
      params: { allowedValues: schema14.enum },
      message: "must be equal to one of the allowed values"
    };
    i === null ? i = [p] : i.push(p), o2++;
  }
  var d3 = l2 === o2;
  if (c4 = c4 || d3, !c4) {
    const p = o2;
    if (typeof t != "boolean") {
      const P3 = {
        instancePath: e,
        schemaPath: "#/anyOf/1/type",
        keyword: "type",
        params: { type: "boolean" },
        message: "must be boolean"
      };
      i === null ? i = [P3] : i.push(P3), o2++;
    }
    if (t !== false) {
      const P3 = {
        instancePath: e,
        schemaPath: "#/anyOf/1/const",
        keyword: "const",
        params: { allowedValue: false },
        message: "must be equal to constant"
      };
      i === null ? i = [P3] : i.push(P3), o2++;
    }
    var d3 = p === o2;
    c4 = c4 || d3;
  }
  if (c4)
    o2 = a, i !== null && (a ? i.length = a : i = null);
  else {
    const p = {
      instancePath: e,
      schemaPath: "#/anyOf",
      keyword: "anyOf",
      params: {},
      message: "must match a schema in anyOf"
    };
    return i === null ? i = [p] : i.push(p), o2++, validate12.errors = i, false;
  }
  return validate12.errors = i, o2 === 0;
}
function validate11(t, { instancePath: e = "", parentData: r, parentDataProperty: n2, rootData: s = t } = {}) {
  let i = null, o2 = 0;
  if (o2 === 0)
    if (t && typeof t == "object" && !Array.isArray(t)) {
      let L;
      if (t.name === void 0 && (L = "name") || t.artifacts === void 0 && (L = "artifacts"))
        return validate11.errors = [
          {
            instancePath: e,
            schemaPath: "#/required",
            keyword: "required",
            params: { missingProperty: L },
            message: "must have required property '" + L + "'"
          }
        ], false;
      {
        const O = o2;
        for (const f2 in t)
          if (!func2.call(schema12.properties, f2))
            return validate11.errors = [
              {
                instancePath: e,
                schemaPath: "#/additionalProperties",
                keyword: "additionalProperties",
                params: { additionalProperty: f2 },
                message: "must NOT have additional properties"
              }
            ], false;
        if (O === o2) {
          if (t.name !== void 0) {
            const f2 = o2;
            if (typeof t.name != "string")
              return validate11.errors = [
                {
                  instancePath: e + "/name",
                  schemaPath: "#/properties/name/type",
                  keyword: "type",
                  params: { type: "string" },
                  message: "must be string"
                }
              ], false;
            var a = f2 === o2;
          } else
            var a = true;
          if (a) {
            if (t.version !== void 0) {
              const f2 = o2;
              if (typeof t.version != "string")
                return validate11.errors = [
                  {
                    instancePath: e + "/version",
                    schemaPath: "#/properties/version/type",
                    keyword: "type",
                    params: { type: "string" },
                    message: "must be string"
                  }
                ], false;
              var a = f2 === o2;
            } else
              var a = true;
            if (a) {
              if (t.mode !== void 0) {
                let f2 = t.mode;
                const R = o2;
                if (typeof f2 != "string")
                  return validate11.errors = [
                    {
                      instancePath: e + "/mode",
                      schemaPath: "#/properties/mode/type",
                      keyword: "type",
                      params: { type: "string" },
                      message: "must be string"
                    }
                  ], false;
                if (f2 !== "php-extension")
                  return validate11.errors = [
                    {
                      instancePath: e + "/mode",
                      schemaPath: "#/properties/mode/const",
                      keyword: "const",
                      params: {
                        allowedValue: "php-extension"
                      },
                      message: "must be equal to constant"
                    }
                  ], false;
                var a = R === o2;
              } else
                var a = true;
              if (a) {
                if (t.loadWithIniDirective !== void 0) {
                  const f2 = o2;
                  validate12(t.loadWithIniDirective, {
                    instancePath: e + "/loadWithIniDirective",
                    parentData: t,
                    parentDataProperty: "loadWithIniDirective",
                    rootData: s
                  }) || (i = i === null ? validate12.errors : i.concat(
                    validate12.errors
                  ), o2 = i.length);
                  var a = f2 === o2;
                } else
                  var a = true;
                if (a) {
                  if (t.iniEntries !== void 0) {
                    let f2 = t.iniEntries;
                    const R = o2;
                    if (o2 === R)
                      if (f2 && typeof f2 == "object" && !Array.isArray(f2))
                        for (const U2 in f2) {
                          const m2 = o2;
                          if (typeof f2[U2] != "string")
                            return validate11.errors = [
                              {
                                instancePath: e + "/iniEntries/" + U2.replace(
                                  /~/g,
                                  "~0"
                                ).replace(
                                  /\//g,
                                  "~1"
                                ),
                                schemaPath: "#/properties/iniEntries/additionalProperties/type",
                                keyword: "type",
                                params: {
                                  type: "string"
                                },
                                message: "must be string"
                              }
                            ], false;
                          var c4 = m2 === o2;
                          if (!c4)
                            break;
                        }
                      else
                        return validate11.errors = [
                          {
                            instancePath: e + "/iniEntries",
                            schemaPath: "#/properties/iniEntries/type",
                            keyword: "type",
                            params: {
                              type: "object"
                            },
                            message: "must be object"
                          }
                        ], false;
                    var a = R === o2;
                  } else
                    var a = true;
                  if (a) {
                    if (t.env !== void 0) {
                      let f2 = t.env;
                      const R = o2;
                      if (o2 === R)
                        if (f2 && typeof f2 == "object" && !Array.isArray(f2))
                          for (const U2 in f2) {
                            const m2 = o2;
                            if (typeof f2[U2] != "string")
                              return validate11.errors = [
                                {
                                  instancePath: e + "/env/" + U2.replace(
                                    /~/g,
                                    "~0"
                                  ).replace(
                                    /\//g,
                                    "~1"
                                  ),
                                  schemaPath: "#/properties/env/additionalProperties/type",
                                  keyword: "type",
                                  params: {
                                    type: "string"
                                  },
                                  message: "must be string"
                                }
                              ], false;
                            var l2 = m2 === o2;
                            if (!l2)
                              break;
                          }
                        else
                          return validate11.errors = [
                            {
                              instancePath: e + "/env",
                              schemaPath: "#/properties/env/type",
                              keyword: "type",
                              params: {
                                type: "object"
                              },
                              message: "must be object"
                            }
                          ], false;
                      var a = R === o2;
                    } else
                      var a = true;
                    if (a) {
                      if (t.extensionDir !== void 0) {
                        const f2 = o2;
                        if (typeof t.extensionDir != "string")
                          return validate11.errors = [
                            {
                              instancePath: e + "/extensionDir",
                              schemaPath: "#/properties/extensionDir/type",
                              keyword: "type",
                              params: {
                                type: "string"
                              },
                              message: "must be string"
                            }
                          ], false;
                        var a = f2 === o2;
                      } else
                        var a = true;
                      if (a) {
                        if (t.artifacts !== void 0) {
                          let f2 = t.artifacts;
                          const R = o2;
                          if (o2 === R)
                            if (Array.isArray(f2)) {
                              var d3 = true;
                              const U2 = f2.length;
                              for (let m2 = 0; m2 < U2; m2++) {
                                let w3 = f2[m2];
                                const q = o2;
                                if (o2 === q)
                                  if (w3 && typeof w3 == "object" && !Array.isArray(
                                    w3
                                  )) {
                                    let $;
                                    if (w3.phpVersion === void 0 && ($ = "phpVersion") || w3.sourcePath === void 0 && ($ = "sourcePath"))
                                      return validate11.errors = [
                                        {
                                          instancePath: e + "/artifacts/" + m2,
                                          schemaPath: "#/properties/artifacts/items/required",
                                          keyword: "required",
                                          params: {
                                            missingProperty: $
                                          },
                                          message: "must have required property '" + $ + "'"
                                        }
                                      ], false;
                                    {
                                      const H2 = o2;
                                      for (const g3 in w3)
                                        if (!(g3 === "phpVersion" || g3 === "sourcePath" || g3 === "extraFiles"))
                                          return validate11.errors = [
                                            {
                                              instancePath: e + "/artifacts/" + m2,
                                              schemaPath: "#/properties/artifacts/items/additionalProperties",
                                              keyword: "additionalProperties",
                                              params: {
                                                additionalProperty: g3
                                              },
                                              message: "must NOT have additional properties"
                                            }
                                          ], false;
                                      if (H2 === o2) {
                                        if (w3.phpVersion !== void 0) {
                                          const g3 = o2;
                                          if (typeof w3.phpVersion != "string")
                                            return validate11.errors = [
                                              {
                                                instancePath: e + "/artifacts/" + m2 + "/phpVersion",
                                                schemaPath: "#/properties/artifacts/items/properties/phpVersion/type",
                                                keyword: "type",
                                                params: {
                                                  type: "string"
                                                },
                                                message: "must be string"
                                              }
                                            ], false;
                                          var p = g3 === o2;
                                        } else
                                          var p = true;
                                        if (p) {
                                          if (w3.sourcePath !== void 0) {
                                            const g3 = o2;
                                            if (typeof w3.sourcePath != "string")
                                              return validate11.errors = [
                                                {
                                                  instancePath: e + "/artifacts/" + m2 + "/sourcePath",
                                                  schemaPath: "#/properties/artifacts/items/properties/sourcePath/type",
                                                  keyword: "type",
                                                  params: {
                                                    type: "string"
                                                  },
                                                  message: "must be string"
                                                }
                                              ], false;
                                            var p = g3 === o2;
                                          } else
                                            var p = true;
                                          if (p)
                                            if (w3.extraFiles !== void 0) {
                                              let g3 = w3.extraFiles;
                                              const ae = o2;
                                              if (o2 === o2)
                                                if (g3 && typeof g3 == "object" && !Array.isArray(
                                                  g3
                                                )) {
                                                  const pe = o2;
                                                  for (const E4 in g3)
                                                    if (!(E4 === "vfsRoot" || E4 === "nodes"))
                                                      return validate11.errors = [
                                                        {
                                                          instancePath: e + "/artifacts/" + m2 + "/extraFiles",
                                                          schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/additionalProperties",
                                                          keyword: "additionalProperties",
                                                          params: {
                                                            additionalProperty: E4
                                                          },
                                                          message: "must NOT have additional properties"
                                                        }
                                                      ], false;
                                                  if (pe === o2) {
                                                    if (g3.vfsRoot !== void 0) {
                                                      const E4 = o2;
                                                      if (typeof g3.vfsRoot != "string")
                                                        return validate11.errors = [
                                                          {
                                                            instancePath: e + "/artifacts/" + m2 + "/extraFiles/vfsRoot",
                                                            schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/vfsRoot/type",
                                                            keyword: "type",
                                                            params: {
                                                              type: "string"
                                                            },
                                                            message: "must be string"
                                                          }
                                                        ], false;
                                                      var h2 = E4 === o2;
                                                    } else
                                                      var h2 = true;
                                                    if (h2)
                                                      if (g3.nodes !== void 0) {
                                                        let E4 = g3.nodes;
                                                        const ce = o2;
                                                        if (o2 === ce)
                                                          if (Array.isArray(
                                                            E4
                                                          )) {
                                                            var P3 = true;
                                                            const Ne = E4.length;
                                                            for (let C = 0; C < Ne; C++) {
                                                              let M3 = E4[C];
                                                              const _e = o2;
                                                              if (o2 === _e)
                                                                if (M3 && typeof M3 == "object" && !Array.isArray(
                                                                  M3
                                                                )) {
                                                                  let fe;
                                                                  if (M3.vfsPath === void 0 && (fe = "vfsPath"))
                                                                    return validate11.errors = [
                                                                      {
                                                                        instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C,
                                                                        schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/required",
                                                                        keyword: "required",
                                                                        params: {
                                                                          missingProperty: fe
                                                                        },
                                                                        message: "must have required property '" + fe + "'"
                                                                      }
                                                                    ], false;
                                                                  {
                                                                    const Oe = o2;
                                                                    for (const T3 in M3)
                                                                      if (!(T3 === "vfsPath" || T3 === "type" || T3 === "sourcePath"))
                                                                        return validate11.errors = [
                                                                          {
                                                                            instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C,
                                                                            schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/additionalProperties",
                                                                            keyword: "additionalProperties",
                                                                            params: {
                                                                              additionalProperty: T3
                                                                            },
                                                                            message: "must NOT have additional properties"
                                                                          }
                                                                        ], false;
                                                                    if (Oe === o2) {
                                                                      if (M3.vfsPath !== void 0) {
                                                                        const T3 = o2;
                                                                        if (typeof M3.vfsPath != "string")
                                                                          return validate11.errors = [
                                                                            {
                                                                              instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C + "/vfsPath",
                                                                              schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/vfsPath/type",
                                                                              keyword: "type",
                                                                              params: {
                                                                                type: "string"
                                                                              },
                                                                              message: "must be string"
                                                                            }
                                                                          ], false;
                                                                        var S3 = T3 === o2;
                                                                      } else
                                                                        var S3 = true;
                                                                      if (S3) {
                                                                        if (M3.type !== void 0) {
                                                                          let T3 = M3.type;
                                                                          const Ue = o2;
                                                                          if (typeof T3 != "string")
                                                                            return validate11.errors = [
                                                                              {
                                                                                instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C + "/type",
                                                                                schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/type/type",
                                                                                keyword: "type",
                                                                                params: {
                                                                                  type: "string"
                                                                                },
                                                                                message: "must be string"
                                                                              }
                                                                            ], false;
                                                                          if (!(T3 === "file" || T3 === "directory"))
                                                                            return validate11.errors = [
                                                                              {
                                                                                instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C + "/type",
                                                                                schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/type/enum",
                                                                                keyword: "enum",
                                                                                params: {
                                                                                  allowedValues: schema15.properties.nodes.items.properties.type.enum
                                                                                },
                                                                                message: "must be equal to one of the allowed values"
                                                                              }
                                                                            ], false;
                                                                          var S3 = Ue === o2;
                                                                        } else
                                                                          var S3 = true;
                                                                        if (S3)
                                                                          if (M3.sourcePath !== void 0) {
                                                                            const T3 = o2;
                                                                            if (typeof M3.sourcePath != "string")
                                                                              return validate11.errors = [
                                                                                {
                                                                                  instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C + "/sourcePath",
                                                                                  schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/sourcePath/type",
                                                                                  keyword: "type",
                                                                                  params: {
                                                                                    type: "string"
                                                                                  },
                                                                                  message: "must be string"
                                                                                }
                                                                              ], false;
                                                                            var S3 = T3 === o2;
                                                                          } else
                                                                            var S3 = true;
                                                                      }
                                                                    }
                                                                  }
                                                                } else
                                                                  return validate11.errors = [
                                                                    {
                                                                      instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes/" + C,
                                                                      schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/type",
                                                                      keyword: "type",
                                                                      params: {
                                                                        type: "object"
                                                                      },
                                                                      message: "must be object"
                                                                    }
                                                                  ], false;
                                                              var P3 = _e === o2;
                                                              if (!P3)
                                                                break;
                                                            }
                                                          } else
                                                            return validate11.errors = [
                                                              {
                                                                instancePath: e + "/artifacts/" + m2 + "/extraFiles/nodes",
                                                                schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/type",
                                                                keyword: "type",
                                                                params: {
                                                                  type: "array"
                                                                },
                                                                message: "must be array"
                                                              }
                                                            ], false;
                                                        var h2 = ce === o2;
                                                      } else
                                                        var h2 = true;
                                                  }
                                                } else
                                                  return validate11.errors = [
                                                    {
                                                      instancePath: e + "/artifacts/" + m2 + "/extraFiles",
                                                      schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/type",
                                                      keyword: "type",
                                                      params: {
                                                        type: "object"
                                                      },
                                                      message: "must be object"
                                                    }
                                                  ], false;
                                              var p = ae === o2;
                                            } else
                                              var p = true;
                                        }
                                      }
                                    }
                                  } else
                                    return validate11.errors = [
                                      {
                                        instancePath: e + "/artifacts/" + m2,
                                        schemaPath: "#/properties/artifacts/items/type",
                                        keyword: "type",
                                        params: {
                                          type: "object"
                                        },
                                        message: "must be object"
                                      }
                                    ], false;
                                var d3 = q === o2;
                                if (!d3)
                                  break;
                              }
                            } else
                              return validate11.errors = [
                                {
                                  instancePath: e + "/artifacts",
                                  schemaPath: "#/properties/artifacts/type",
                                  keyword: "type",
                                  params: {
                                    type: "array"
                                  },
                                  message: "must be array"
                                }
                              ], false;
                          var a = R === o2;
                        } else
                          var a = true;
                        if (a)
                          if (t.extraFiles !== void 0) {
                            let f2 = t.extraFiles;
                            const R = o2;
                            if (o2 === o2)
                              if (f2 && typeof f2 == "object" && !Array.isArray(
                                f2
                              )) {
                                const m2 = o2;
                                for (const w3 in f2)
                                  if (!(w3 === "vfsRoot" || w3 === "nodes"))
                                    return validate11.errors = [
                                      {
                                        instancePath: e + "/extraFiles",
                                        schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/additionalProperties",
                                        keyword: "additionalProperties",
                                        params: {
                                          additionalProperty: w3
                                        },
                                        message: "must NOT have additional properties"
                                      }
                                    ], false;
                                if (m2 === o2) {
                                  if (f2.vfsRoot !== void 0) {
                                    const w3 = o2;
                                    if (typeof f2.vfsRoot != "string")
                                      return validate11.errors = [
                                        {
                                          instancePath: e + "/extraFiles/vfsRoot",
                                          schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/vfsRoot/type",
                                          keyword: "type",
                                          params: {
                                            type: "string"
                                          },
                                          message: "must be string"
                                        }
                                      ], false;
                                    var N = w3 === o2;
                                  } else
                                    var N = true;
                                  if (N)
                                    if (f2.nodes !== void 0) {
                                      let w3 = f2.nodes;
                                      const q = o2;
                                      if (o2 === q)
                                        if (Array.isArray(
                                          w3
                                        )) {
                                          var B = true;
                                          const $ = w3.length;
                                          for (let H2 = 0; H2 < $; H2++) {
                                            let g3 = w3[H2];
                                            const ae = o2;
                                            if (o2 === ae)
                                              if (g3 && typeof g3 == "object" && !Array.isArray(
                                                g3
                                              )) {
                                                let ue;
                                                if (g3.vfsPath === void 0 && (ue = "vfsPath"))
                                                  return validate11.errors = [
                                                    {
                                                      instancePath: e + "/extraFiles/nodes/" + H2,
                                                      schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/required",
                                                      keyword: "required",
                                                      params: {
                                                        missingProperty: ue
                                                      },
                                                      message: "must have required property '" + ue + "'"
                                                    }
                                                  ], false;
                                                {
                                                  const pe = o2;
                                                  for (const E4 in g3)
                                                    if (!(E4 === "vfsPath" || E4 === "type" || E4 === "sourcePath"))
                                                      return validate11.errors = [
                                                        {
                                                          instancePath: e + "/extraFiles/nodes/" + H2,
                                                          schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/additionalProperties",
                                                          keyword: "additionalProperties",
                                                          params: {
                                                            additionalProperty: E4
                                                          },
                                                          message: "must NOT have additional properties"
                                                        }
                                                      ], false;
                                                  if (pe === o2) {
                                                    if (g3.vfsPath !== void 0) {
                                                      const E4 = o2;
                                                      if (typeof g3.vfsPath != "string")
                                                        return validate11.errors = [
                                                          {
                                                            instancePath: e + "/extraFiles/nodes/" + H2 + "/vfsPath",
                                                            schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/vfsPath/type",
                                                            keyword: "type",
                                                            params: {
                                                              type: "string"
                                                            },
                                                            message: "must be string"
                                                          }
                                                        ], false;
                                                      var F2 = E4 === o2;
                                                    } else
                                                      var F2 = true;
                                                    if (F2) {
                                                      if (g3.type !== void 0) {
                                                        let E4 = g3.type;
                                                        const ce = o2;
                                                        if (typeof E4 != "string")
                                                          return validate11.errors = [
                                                            {
                                                              instancePath: e + "/extraFiles/nodes/" + H2 + "/type",
                                                              schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/type/type",
                                                              keyword: "type",
                                                              params: {
                                                                type: "string"
                                                              },
                                                              message: "must be string"
                                                            }
                                                          ], false;
                                                        if (!(E4 === "file" || E4 === "directory"))
                                                          return validate11.errors = [
                                                            {
                                                              instancePath: e + "/extraFiles/nodes/" + H2 + "/type",
                                                              schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/type/enum",
                                                              keyword: "enum",
                                                              params: {
                                                                allowedValues: schema15.properties.nodes.items.properties.type.enum
                                                              },
                                                              message: "must be equal to one of the allowed values"
                                                            }
                                                          ], false;
                                                        var F2 = ce === o2;
                                                      } else
                                                        var F2 = true;
                                                      if (F2)
                                                        if (g3.sourcePath !== void 0) {
                                                          const E4 = o2;
                                                          if (typeof g3.sourcePath != "string")
                                                            return validate11.errors = [
                                                              {
                                                                instancePath: e + "/extraFiles/nodes/" + H2 + "/sourcePath",
                                                                schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/properties/sourcePath/type",
                                                                keyword: "type",
                                                                params: {
                                                                  type: "string"
                                                                },
                                                                message: "must be string"
                                                              }
                                                            ], false;
                                                          var F2 = E4 === o2;
                                                        } else
                                                          var F2 = true;
                                                    }
                                                  }
                                                }
                                              } else
                                                return validate11.errors = [
                                                  {
                                                    instancePath: e + "/extraFiles/nodes/" + H2,
                                                    schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/items/type",
                                                    keyword: "type",
                                                    params: {
                                                      type: "object"
                                                    },
                                                    message: "must be object"
                                                  }
                                                ], false;
                                            var B = ae === o2;
                                            if (!B)
                                              break;
                                          }
                                        } else
                                          return validate11.errors = [
                                            {
                                              instancePath: e + "/extraFiles/nodes",
                                              schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/properties/nodes/type",
                                              keyword: "type",
                                              params: {
                                                type: "array"
                                              },
                                              message: "must be array"
                                            }
                                          ], false;
                                      var N = q === o2;
                                    } else
                                      var N = true;
                                }
                              } else
                                return validate11.errors = [
                                  {
                                    instancePath: e + "/extraFiles",
                                    schemaPath: "#/definitions/PHPExtensionManifestExtraFiles/type",
                                    keyword: "type",
                                    params: {
                                      type: "object"
                                    },
                                    message: "must be object"
                                  }
                                ], false;
                            var a = R === o2;
                          } else
                            var a = true;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    } else
      return validate11.errors = [
        {
          instancePath: e,
          schemaPath: "#/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object"
        }
      ], false;
  return validate11.errors = i, o2 === 0;
}
function validate10(t, { instancePath: e = "", parentData: r, parentDataProperty: n2, rootData: s = t } = {}) {
  let i = null, o2 = 0;
  return validate11(t, {
    instancePath: e,
    parentData: r,
    parentDataProperty: n2,
    rootData: s
  }) || (i = i === null ? validate11.errors : i.concat(validate11.errors), o2 = i.length), validate10.errors = i, o2 === 0;
}
var PHP_EXTENSIONS_DIR = "/internal/shared/extensions";
var MAX_EXTENSION_SIDECAR_FILE_REQUESTS = 5;
async function resolvePHPExtension(t) {
  const e = t.fetch ?? globalThis.fetch, r = t.source;
  let n2 = t.name, s;
  const i = {}, o2 = [];
  let a, c4, l2, d3;
  if (r.format === "so") {
    if (n2 || (n2 = r.name), !n2)
      throw new Error(
        "name is required when loading an extension from direct bytes."
      );
    s = toUint8Array(r.bytes);
  } else if (r.format === "url") {
    let F2;
    try {
      F2 = new URL(String(r.url));
    } catch {
      throw new Error(
        `source.url must be an absolute URL when loading a PHP extension from a direct URL. Received: ${String(
          r.url
        )}`
      );
    }
    if (n2 || (n2 = r.name), !n2 && F2.pathname.endsWith(".so") && (n2 = F(F2.pathname).slice(0, -3)), !n2)
      throw new Error(
        "name is required when loading an extension from a direct URL."
      );
    s = await fetchBytes(e, F2);
  } else {
    let F2, L;
    if ("manifest" in r ? (F2 = r.manifest, r.baseUrl && (L = new URL(String(r.baseUrl)))) : (L = new URL(String(r.manifestUrl)), F2 = await (await e(L)).json()), !validate10(F2))
      throw new Error(
        `Invalid PHP extension manifest: ${JSON.stringify(
          validate10.errors
        )}`
      );
    const O = F2;
    if (!L)
      throw new Error(
        "Manifest artifacts require a manifest URL or baseUrl so relative files can be resolved."
      );
    const f2 = O.artifacts.find(
      (m2) => m2.phpVersion === t.phpVersion
    );
    if (!f2)
      throw new Error(
        `No extension artifact found for PHP ${t.phpVersion}.`
      );
    n2 ?? (n2 = O.name), a = O.loadWithIniDirective, c4 = O.iniEntries, l2 = O.env, d3 = O.extensionDir;
    const R = new v2({
      concurrency: MAX_EXTENSION_SIDECAR_FILE_REQUESTS
    }), de = [];
    for (const m2 of [O.extraFiles, f2.extraFiles])
      for (const w3 of (m2 == null ? void 0 : m2.nodes) ?? []) {
        const q = g2(m2.vfsRoot ?? "", w3.vfsPath);
        if (w3.type === "directory") {
          o2.push(q);
          continue;
        }
        if (!w3.sourcePath) continue;
        const Ae = new URL(w3.sourcePath, L);
        de.push(
          R.run(() => fetchBytes(e, Ae)).then(($) => {
            i[q] = $;
          })
        );
      }
    const [U2] = await Promise.all([
      fetchBytes(e, new URL(f2.sourcePath, L)),
      ...de
    ]);
    s = U2;
  }
  const p = c2(
    t.extensionDir ?? d3 ?? PHP_EXTENSIONS_DIR
  );
  t.extraFiles && (Object.assign(i, t.extraFiles.files), o2.push(...t.extraFiles.directories ?? []));
  const h2 = t.loadWithIniDirective ?? a ?? "extension", P3 = {
    ...c4,
    ...t.iniEntries
  }, S3 = g2(p, `${n2}.so`), N = createPHPExtensionIniFile({
    directive: h2,
    extensionDir: p,
    name: n2,
    soPath: S3,
    iniEntries: P3
  }), B = {
    ...l2,
    ...t.env
  };
  return {
    soPath: S3,
    soBytes: s,
    ...N,
    extraFiles: {
      files: i,
      directories: o2
    },
    env: Object.keys(B).length ? B : void 0,
    extensionDir: p
  };
}
function withResolvedPHPExtensions(t, e) {
  var s;
  if (!e.length)
    return t;
  const r = { ...t.ENV };
  for (const i of e) {
    if (Object.assign(r, i.env), !i.iniPath)
      continue;
    const o2 = ((s = r.PHP_INI_SCAN_DIR) == null ? void 0 : s.split(":")) ?? [];
    o2.includes(i.extensionDir) || (o2.push(i.extensionDir), r.PHP_INI_SCAN_DIR = o2.join(":"));
  }
  const n2 = t.preRun ?? [];
  return {
    ...t,
    ENV: r,
    preRun: [
      ...n2,
      (i) => {
        for (const o2 of e)
          installPHPExtensionFilesSync(i.FS, o2);
      }
    ]
  };
}
function installPHPExtensionFilesSync(t, e) {
  let r;
  if ("soPath" in e)
    r = e;
  else {
    const n2 = e.extensionDir ?? PHP_EXTENSIONS_DIR, s = e.loadWithIniDirective ?? "extension", i = g2(n2, `${e.name}.so`), o2 = createPHPExtensionIniFile({
      directive: s,
      extensionDir: n2,
      name: e.name,
      soPath: i,
      iniEntries: e.iniEntries
    });
    r = {
      soPath: i,
      soBytes: toUint8Array(e.soBytes),
      ...o2,
      extraFiles: e.extraFiles,
      env: e.env,
      extensionDir: n2
    };
  }
  if (mkdirIfMissing(t, r.extensionDir), t.writeFile(r.soPath, r.soBytes), r.iniPath && r.iniContent !== void 0 && t.writeFile(r.iniPath, r.iniContent), r.extraFiles) {
    const { directories: n2 = [], files: s } = r.extraFiles;
    for (const i of n2)
      mkdirIfMissing(t, i);
    for (const [i, o2] of Object.entries(s))
      mkdirIfMissing(t, W(i)), t.writeFile(i, o2);
  }
  return r;
}
function createPHPExtensionIniFile(t) {
  if (t.directive === false)
    return {};
  const e = [
    `${t.directive}=${t.soPath}`,
    ...Object.entries(t.iniEntries ?? {}).map(
      ([r, n2]) => `${r}=${n2}`
    )
  ];
  return {
    iniPath: g2(t.extensionDir, `${t.name}.ini`),
    iniContent: e.join(`
`)
  };
}
function mkdirIfMissing(t, e) {
  FSHelpers.fileExists(t, e) || t.mkdirTree(e);
}
async function fetchBytes(t, e) {
  const r = await t(e);
  if (!r.ok)
    throw new Error(`Failed to fetch ${String(e)}: ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}
function toUint8Array(t) {
  return t instanceof Uint8Array ? t : new Uint8Array(t);
}
function isLegacyPhpInstance(t) {
  var s;
  const e = Object.getOwnPropertySymbols(t)[0], r = t[e], n2 = (s = r == null ? void 0 : r.phpVersion) == null ? void 0 : s.major;
  return typeof n2 == "number" && n2 < 7;
}
function ensureProxyFSHasMmapSupport(t) {
  const e = Object.getOwnPropertySymbols(t)[0], r = t[e], n2 = r.PROXYFS, s = r.FS;
  n2.stream_ops.mmap || (n2.stream_ops.mmap = function(i, o2, a, c4, l2) {
    if (!s.isFile(i.node.mode))
      throw new s.ErrnoError(19);
    if (a !== 0)
      throw new s.ErrnoError(22);
    const d3 = r.malloc(o2);
    if (!d3)
      throw new s.ErrnoError(48);
    const p = r.HEAPU8.subarray(d3, d3 + o2);
    let h2 = 0;
    for (; h2 < o2; ) {
      const P3 = i.stream_ops.read(
        i,
        p,
        h2,
        o2 - h2,
        h2
      );
      if (P3 <= 0) break;
      h2 += P3;
    }
    if (h2 !== o2)
      throw r.free(d3), new s.ErrnoError(5);
    return { ptr: d3, allocated: true };
  }, n2.stream_ops.msync = function(i, o2, a, c4, l2) {
    return l2 & 2 || i.stream_ops.write(
      i,
      o2,
      a,
      c4,
      a,
      false
    ), 0;
  });
}
async function proxyFileSystem(t, e, r) {
  const n2 = isLegacyPhpInstance(e), s = Object.getOwnPropertySymbols(t)[0];
  for (const i of r)
    t.fileExists(i) || t.mkdir(i), e.mkdir(i), await e.mount(i, (o2) => {
      n2 || ensureProxyFSHasMmapSupport(o2);
      const a = Object.getOwnPropertySymbols(o2)[0];
      return o2[a].FS.mount(
        // @ts-ignore
        o2[a].PROXYFS,
        {
          root: i,
          // @ts-ignore
          fs: t[s].FS
        },
        i
      ), () => {
        try {
          o2[a].FS.unmount(i);
        } catch {
        }
      };
    });
  e.addEventListener("request.end", () => {
    t.dispatchEvent({ type: "proxyfs.request.end" });
  });
}
function isPathToSharedFS(t, e) {
  var i;
  const r = Object.getOwnPropertySymbols(t)[0], s = t[r].FS.lookupPath(e, { noent_okay: true });
  return ((i = s == null ? void 0 : s.node) == null ? void 0 : i.isSharedFS) ?? false;
}
function sandboxedSpawnHandlerFactory(t) {
  return S(async function(e, r, n2) {
    r.notifySpawn(), (e == null ? void 0 : e[0]) === "/bin/sh" && (e == null ? void 0 : e[1]) === "-c" && typeof e[2] == "string" && (e = x(e[2])), e[0] === "exec" && e.shift(), (e[0].endsWith(".php") || e[0].endsWith(".phar")) && e.unshift("php");
    const s = e[0].split("/").pop();
    if (e[0] === "/usr/bin/env" && e[1] === "stty" && e[2] === "size")
      r.stdout("18 140"), r.exit(0);
    else if (s === "tput" && e[1] === "cols")
      r.stdout("140"), r.exit(0);
    else if (s === "less") {
      r.on("stdin", (a) => {
        r.stdout(a);
      }), await new Promise((a) => {
        r.childProcess.stdin.on("finish", () => {
          a(true);
        });
      }), r.exit(0);
      return;
    }
    if (!["php", "ls", "pwd"].includes(s ?? "")) {
      r.exit(127);
      return;
    }
    if (!t) {
      T.warn(
        "Tried to spawn a PHP subprocess, but the sandboxed spawn handler was created without a getPHPInstance function."
      ), r.exit(127);
      return;
    }
    const { php: i, reap: o2 } = await t();
    try {
      n2.cwd && await i.chdir(n2.cwd);
      const a = await i.cwd();
      switch (s) {
        case "php": {
          const c4 = await i.cli(e, {
            env: {
              ...n2.env,
              SCRIPT_PATH: e[1],
              // Set SHELL_PIPE to 0 to ensure WP-CLI formats
              // the output as ASCII tables.
              // @see https://github.com/wp-cli/wp-cli/issues/1102
              SHELL_PIPE: "0"
            }
          });
          c4.stdout.pipeTo(
            new WritableStream({
              write(l2) {
                r.stdout(l2);
              }
            })
          ), c4.stderr.pipeTo(
            new WritableStream({
              write(l2) {
                r.stderr(l2);
              }
            })
          ), r.exit(await c4.exitCode);
          break;
        }
        case "ls": {
          const c4 = await i.listFiles(e[1] ?? a);
          for (const l2 of c4)
            r.stdout(l2 + `
`);
          await new Promise((l2) => setTimeout(l2, 10)), r.exit(0);
          break;
        }
        case "pwd": {
          r.stdout(a + `
`), await new Promise((c4) => setTimeout(c4, 10)), r.exit(0);
          break;
        }
      }
    } catch (a) {
      const c4 = a instanceof Error ? a.message + `
` + a.stack : typeof a == "object" && a !== null ? JSON.stringify(a, Object.getOwnPropertyNames(a)) : String(a);
      throw r.stderr(`[spawn error] ${c4}`), r.exit(1), a;
    } finally {
      o2();
    }
  });
}
function exposeSync(t, e, r, n2 = ["*"]) {
  return expose(t, e, n2, r.afterResponseSent);
}
function createSyncProxy(t, e = [], r) {
  return new Proxy(() => {
  }, {
    get(n2, s) {
      return s === "then" && !e.length ? {
        then: (i, o2) => o2(createSyncProxy(t, [], r))
      } : createSyncProxy(t, [...e, s], r);
    },
    set(n2, s, i) {
      const [o2, a] = toWireValue(i);
      return r.send(
        t,
        {
          type: MessageType.SET,
          path: [...e, s].map(String),
          value: o2
        },
        a
      ), true;
    },
    apply(n2, s, i) {
      if (e.at(-1) === "bind")
        return createSyncProxy(t, e.slice(0, -1), r);
      const [a, c4] = processArguments(i), l2 = r.send(
        t,
        {
          type: MessageType.APPLY,
          path: e.map(String),
          argumentList: a
        },
        c4
      );
      return fromWireValue(l2);
    },
    construct(n2, s) {
      const [i, o2] = processArguments(s), a = r.send(
        t,
        {
          type: MessageType.CONSTRUCT,
          path: e.map(String),
          argumentList: i
        },
        o2
      );
      return fromWireValue(a);
    }
  });
}
function wrapSync(t, e) {
  return createSyncProxy(t, [], e);
}
var NodeSABSyncReceiveMessageTransport = class _NodeSABSyncReceiveMessageTransport {
  static async create() {
    if (!_NodeSABSyncReceiveMessageTransport.receiveMessageOnPort)
      try {
        _NodeSABSyncReceiveMessageTransport.receiveMessageOnPort = __require("worker_threads").receiveMessageOnPort;
      } catch {
        _NodeSABSyncReceiveMessageTransport.receiveMessageOnPort = await import("worker_threads").then(
          (e) => e.receiveMessageOnPort
        );
      }
    return new _NodeSABSyncReceiveMessageTransport();
  }
  constructor() {
  }
  afterResponseSent(e) {
    const { notifyBuffer: r } = e.data;
    if (r) {
      const n2 = new Int32Array(r);
      n2[0] = 1, Atomics.notify(n2, 0);
    }
  }
  send(e, r, n2) {
    var l2;
    const s = new SharedArrayBuffer(4), i = new Int32Array(s);
    i[0] = 0;
    const o2 = generateUUID();
    if (e.postMessage(
      { ...r, id: o2, notifyBuffer: s },
      n2
    ), Atomics.wait(i, 0, 0, 5e3) === "timed-out")
      throw new Error("Timeout waiting for response");
    for (; ; ) {
      const d3 = _NodeSABSyncReceiveMessageTransport.receiveMessageOnPort(e);
      if (((l2 = d3.message) == null ? void 0 : l2.id) === o2)
        return d3.message;
      if (!d3)
        throw new Error("No response received");
    }
  }
};
var proxyMarker = Symbol("Comlink.proxy");
var createEndpoint = Symbol("Comlink.endpoint");
var releaseProxy = Symbol("Comlink.releaseProxy");
var finalizer = Symbol("Comlink.finalizer");
var throwMarker = Symbol("Comlink.thrown");
var WireValueType = {
  RAW: "RAW",
  HANDLER: "HANDLER"
};
var MessageType = {
  GET: "GET",
  SET: "SET",
  APPLY: "APPLY",
  CONSTRUCT: "CONSTRUCT",
  ENDPOINT: "ENDPOINT",
  RELEASE: "RELEASE"
};
var isObject = (t) => typeof t == "object" && t !== null || typeof t == "function";
var proxyTransferHandler = {
  canHandle: (t) => isObject(t) && t[proxyMarker],
  serialize(t) {
    const { port1: e, port2: r } = new MessageChannel();
    return expose(t, e), [r, [r]];
  },
  deserialize(t) {
    return t.start(), wrap(t);
  }
};
var throwTransferHandler$1 = {
  canHandle: (t) => isObject(t) && throwMarker in t,
  serialize({ value: t }) {
    let e;
    return t instanceof Error ? e = {
      isError: true,
      value: {
        message: t.message,
        name: t.name,
        stack: t.stack
      }
    } : e = { isError: false, value: t }, [e, []];
  },
  deserialize(t) {
    throw t.isError ? Object.assign(
      new Error(t.value.message),
      t.value
    ) : t.value;
  }
};
var transferHandlers = /* @__PURE__ */ new Map([
  ["proxy", proxyTransferHandler],
  ["throw", throwTransferHandler$1]
]);
function isAllowedOrigin(t, e) {
  for (const r of t)
    if (e === r || r === "*" || r instanceof RegExp && r.test(e))
      return true;
  return false;
}
function expose(t, e = globalThis, r = ["*"], n2) {
  e.addEventListener("message", function s(i) {
    if (!i || !i.data)
      return;
    if (!isAllowedOrigin(r, i.origin)) {
      console.warn(`Invalid origin '${i.origin}' for comlink proxy`);
      return;
    }
    const { id: o2, type: a, path: c4 } = {
      path: [],
      ...i.data
    }, l2 = (i.data.argumentList || []).map(fromWireValue);
    let d3;
    try {
      const p = c4.slice(0, -1).reduce((P3, S3) => P3[S3], t), h2 = c4.reduce((P3, S3) => P3[S3], t);
      switch (a) {
        case MessageType.GET:
          d3 = h2;
          break;
        case MessageType.SET:
          p[c4.slice(-1)[0]] = fromWireValue(
            i.data.value
          ), d3 = true;
          break;
        case MessageType.APPLY:
          d3 = h2.apply(p, l2);
          break;
        case MessageType.CONSTRUCT:
          {
            const P3 = new h2(...l2);
            d3 = proxy2(P3);
          }
          break;
        case MessageType.ENDPOINT:
          {
            const { port1: P3, port2: S3 } = new MessageChannel();
            expose(t, S3), d3 = transfer(P3, [P3]);
          }
          break;
        case MessageType.RELEASE:
          d3 = void 0;
          break;
        default:
          return;
      }
    } catch (p) {
      d3 = { value: p, [throwMarker]: 0 };
    }
    Promise.resolve(d3).catch((p) => ({ value: p, [throwMarker]: 0 })).then((p) => {
      const [h2, P3] = toWireValue(p);
      e.postMessage({ ...h2, id: o2 }, P3), a === MessageType.RELEASE && (e.removeEventListener("message", s), closeEndPoint(e), finalizer in t && typeof t[finalizer] == "function" && t[finalizer]());
    }).catch(() => {
      const [p, h2] = toWireValue({
        value: new TypeError("Unserializable return value"),
        [throwMarker]: 0
      });
      e.postMessage({ ...p, id: o2 }, h2);
    }).finally(() => {
      n2 == null || n2(i);
    });
  }), e.start && e.start();
}
function isMessagePort(t) {
  return t.constructor.name === "MessagePort";
}
function closeEndPoint(t) {
  isMessagePort(t) && t.close();
}
function wrap(t, e) {
  const r = /* @__PURE__ */ new Map();
  return t.addEventListener("message", function(s) {
    const { data: i } = s;
    if (!i || !i.id)
      return;
    const o2 = r.get(i.id);
    if (o2)
      try {
        o2(i);
      } finally {
        r.delete(i.id);
      }
  }), createProxy(t, r, [], e);
}
function throwIfProxyReleased(t) {
  if (t)
    throw new Error("Proxy has been released and is not useable");
}
function releaseEndpoint(t) {
  return requestResponseMessage(t, /* @__PURE__ */ new Map(), {
    type: MessageType.RELEASE
  }).then(() => {
    closeEndPoint(t);
  });
}
var proxyCounter = /* @__PURE__ */ new WeakMap();
var proxyFinalizers = "FinalizationRegistry" in globalThis && new FinalizationRegistry((t) => {
  const e = (proxyCounter.get(t) || 0) - 1;
  proxyCounter.set(t, e), e === 0 && releaseEndpoint(t);
});
function registerProxy(t, e) {
  const r = (proxyCounter.get(e) || 0) + 1;
  proxyCounter.set(e, r), proxyFinalizers && proxyFinalizers.register(t, e, t);
}
function unregisterProxy(t) {
  proxyFinalizers && proxyFinalizers.unregister(t);
}
function createProxy(t, e, r = [], n2 = function() {
}) {
  let s = false;
  const i = new Proxy(n2, {
    get(o2, a) {
      if (throwIfProxyReleased(s), a === releaseProxy)
        return () => {
          unregisterProxy(i), releaseEndpoint(t), e.clear(), s = true;
        };
      if (a === "then") {
        if (r.length === 0)
          return { then: () => i };
        const c4 = requestResponseMessage(t, e, {
          type: MessageType.GET,
          path: r.map((l2) => l2.toString())
        }).then(fromWireValue);
        return c4.then.bind(c4);
      }
      return createProxy(t, e, [...r, a]);
    },
    set(o2, a, c4) {
      throwIfProxyReleased(s);
      const [l2, d3] = toWireValue(c4);
      return requestResponseMessage(
        t,
        e,
        {
          type: MessageType.SET,
          path: [...r, a].map((p) => p.toString()),
          value: l2
        },
        d3
      ).then(fromWireValue);
    },
    apply(o2, a, c4) {
      throwIfProxyReleased(s);
      const l2 = r[r.length - 1];
      if (l2 === createEndpoint)
        return requestResponseMessage(t, e, {
          type: MessageType.ENDPOINT
        }).then(fromWireValue);
      if (l2 === "bind")
        return createProxy(t, e, r.slice(0, -1));
      const [d3, p] = processArguments(c4);
      return requestResponseMessage(
        t,
        e,
        {
          type: MessageType.APPLY,
          path: r.map((h2) => h2.toString()),
          argumentList: d3
        },
        p
      ).then(fromWireValue);
    },
    construct(o2, a) {
      throwIfProxyReleased(s);
      const [c4, l2] = processArguments(a);
      return requestResponseMessage(
        t,
        e,
        {
          type: MessageType.CONSTRUCT,
          path: r.map((d3) => d3.toString()),
          argumentList: c4
        },
        l2
      ).then(fromWireValue);
    }
  });
  return registerProxy(i, t), i;
}
function myFlat(t) {
  return Array.prototype.concat.apply([], t);
}
function processArguments(t) {
  const e = t.map(toWireValue);
  return [e.map((r) => r[0]), myFlat(e.map((r) => r[1]))];
}
var transferCache = /* @__PURE__ */ new WeakMap();
function transfer(t, e) {
  return transferCache.set(t, e), t;
}
function proxy2(t) {
  return Object.assign(t, { [proxyMarker]: true });
}
function windowEndpoint(t, e = globalThis, r = "*") {
  const n2 = /* @__PURE__ */ new WeakMap();
  return {
    postMessage: (s, i) => t.postMessage(s, r, i),
    addEventListener: (s, i, o2) => {
      let a = n2.get(i);
      a || (a = (c4) => {
        c4.source === t && (typeof i == "function" ? i.call(e, c4) : i.handleEvent(c4));
      }, n2.set(i, a)), e.addEventListener(s, a, o2);
    },
    removeEventListener: (s, i, o2) => {
      const a = n2.get(i);
      a && e.removeEventListener(s, a, o2);
    }
  };
}
function toWireValue(t) {
  for (const [e, r] of transferHandlers)
    if (r.canHandle(t)) {
      const [n2, s] = r.serialize(t);
      return [
        {
          type: WireValueType.HANDLER,
          name: e,
          value: n2
        },
        s
      ];
    }
  return [
    {
      type: WireValueType.RAW,
      value: t
    },
    transferCache.get(t) || []
  ];
}
function fromWireValue(t) {
  switch (t.type) {
    case WireValueType.HANDLER:
      return transferHandlers.get(t.name).deserialize(t.value);
    case WireValueType.RAW:
      return t.value;
  }
}
function requestResponseMessage(t, e, r, n2) {
  return new Promise((s) => {
    const i = generateUUID();
    e.set(i, s), t.start && t.start(), t.postMessage({ id: i, ...r }, n2);
  });
}
function generateUUID() {
  return new Array(4).fill(0).map(
    () => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)
  ).join("-");
}
function nodeEndpoint(t) {
  const e = /* @__PURE__ */ new WeakMap();
  return {
    postMessage: t.postMessage.bind(t),
    addEventListener: (r, n2) => {
      const s = (i) => {
        "handleEvent" in n2 ? n2.handleEvent({ data: i }) : n2({ data: i });
      };
      t.on("message", s), e.set(n2, s);
    },
    removeEventListener: (r, n2) => {
      const s = e.get(n2);
      s && (t.off("message", s), e.delete(n2));
    },
    start: t.start && t.start.bind(t)
  };
}
var proxyByListener = /* @__PURE__ */ new WeakMap();
function nodeProcessEndpoint(t) {
  const e = t || process;
  if (typeof e.send != "function")
    throw new Error(
      "IPC channel is not available. Did you forget to fork the process?"
    );
  const r = e;
  return {
    postMessage(n2, s) {
      var i;
      if (s && s.length > 0)
        throw new Error(
          "Transferable objects are not supported for nodeProcessEndpoint"
        );
      (i = r.send) == null || i.call(r, n2);
    },
    addEventListener(n2, s) {
      const i = typeof s == "function" ? (o2) => s({ data: o2 }) : (o2) => s.handleEvent({ data: o2 });
      proxyByListener.set(s, i), r.addListener(n2, i);
    },
    removeEventListener(n2, s) {
      const i = proxyByListener.get(s);
      i && (proxyByListener.delete(s), r.removeListener(n2, i));
    },
    start() {
    }
  };
}
var list = [
  // Native ES errors https://262.ecma-international.org/12.0/#sec-well-known-intrinsic-objects
  Error,
  EvalError,
  RangeError,
  ReferenceError,
  SyntaxError,
  TypeError,
  URIError,
  AggregateError,
  // Built-in errors
  globalThis.DOMException,
  // Node-specific errors
  // https://nodejs.org/api/errors.html
  globalThis.AssertionError,
  globalThis.SystemError
].filter(Boolean).map((t) => [t.name, t]);
var errorConstructors = new Map(list);
var NonError = class _NonError extends Error {
  constructor(e) {
    super(_NonError._prepareSuperMessage(e)), this.name = "NonError";
  }
  static _prepareSuperMessage(e) {
    try {
      return JSON.stringify(e);
    } catch {
      return String(e);
    }
  }
};
var errorProperties = [
  {
    property: "name",
    enumerable: false
  },
  {
    property: "message",
    enumerable: false
  },
  {
    property: "stack",
    enumerable: false
  },
  {
    property: "code",
    enumerable: true
  },
  {
    property: "cause",
    enumerable: false
  },
  {
    property: "errors",
    enumerable: false
  }
];
var toJsonWasCalled = /* @__PURE__ */ new WeakSet();
var toJSON = (t) => {
  toJsonWasCalled.add(t);
  const e = t.toJSON();
  return toJsonWasCalled.delete(t), e;
};
var newError = (t) => {
  const e = errorConstructors.get(t) ?? Error;
  return e === AggregateError ? new e([]) : new e();
};
var destroyCircular = ({
  from: t,
  seen: e,
  to: r,
  forceEnumerable: n2,
  maxDepth: s,
  depth: i,
  useToJSON: o2,
  serialize: a
}) => {
  if (r || (Array.isArray(t) ? r = [] : !a && isErrorLike(t) ? r = newError(t.name) : r = {}), e.push(t), i >= s)
    return r;
  if (o2 && typeof t.toJSON == "function" && !toJsonWasCalled.has(t))
    return toJSON(t);
  const c4 = (l2) => destroyCircular({
    from: l2,
    seen: [...e],
    forceEnumerable: n2,
    maxDepth: s,
    depth: i,
    useToJSON: o2,
    serialize: a
  });
  for (const [l2, d3] of Object.entries(t)) {
    if (d3 && d3 instanceof Uint8Array && d3.constructor.name === "Buffer") {
      r[l2] = "[object Buffer]";
      continue;
    }
    if (d3 !== null && typeof d3 == "object" && typeof d3.pipe == "function") {
      r[l2] = "[object Stream]";
      continue;
    }
    if (typeof d3 != "function") {
      if (!d3 || typeof d3 != "object") {
        try {
          r[l2] = d3;
        } catch {
        }
        continue;
      }
      if (!e.includes(t[l2])) {
        i++, r[l2] = c4(t[l2]);
        continue;
      }
      r[l2] = "[Circular]";
    }
  }
  if (a || r instanceof Error)
    for (const { property: l2, enumerable: d3 } of errorProperties)
      t[l2] !== void 0 && t[l2] !== null && Object.defineProperty(r, l2, {
        value: isErrorLike(t[l2]) || Array.isArray(t[l2]) ? c4(t[l2]) : t[l2],
        enumerable: n2 ? true : d3,
        configurable: true,
        writable: true
      });
  return r;
};
function serializeError(t, e = {}) {
  const { maxDepth: r = Number.POSITIVE_INFINITY, useToJSON: n2 = true } = e;
  return typeof t == "object" && t !== null ? destroyCircular({
    from: t,
    seen: [],
    forceEnumerable: true,
    maxDepth: r,
    depth: 0,
    useToJSON: n2,
    serialize: true
  }) : typeof t == "function" ? `[Function: ${t.name || "anonymous"}]` : t;
}
function deserializeError(t, e = {}) {
  const { maxDepth: r = Number.POSITIVE_INFINITY } = e;
  return t instanceof Error ? t : isMinimumViableSerializedError(t) ? destroyCircular({
    from: t,
    seen: [],
    to: newError(t.name),
    maxDepth: r,
    depth: 0,
    serialize: false
  }) : new NonError(t);
}
function isErrorLike(t) {
  return !!t && typeof t == "object" && typeof t.name == "string" && typeof t.message == "string" && typeof t.stack == "string";
}
function isMinimumViableSerializedError(t) {
  return !!t && typeof t == "object" && typeof t.message == "string" && !Array.isArray(t);
}
var releaseApiProxy = releaseProxy;
async function consumeAPISync(t) {
  setupTransferHandlers();
  const e = await NodeSABSyncReceiveMessageTransport.create();
  return wrapSync(t, e);
}
function consumeAPI(t, e = void 0) {
  setupTransferHandlers();
  let r;
  if (typeof process < "u" && typeof process.versions < "u" && typeof process.versions.node < "u")
    if ("postMessage" in t)
      r = nodeEndpoint(t);
    else if ("send" in t && "addListener" in t)
      r = nodeProcessEndpoint(t);
    else
      throw new Error(
        "consumeAPI: remote does not look like a Worker, MessagePort, or Process"
      );
  else if (t instanceof Worker || t instanceof MessagePort)
    r = t;
  else {
    const o2 = windowEndpoint(
      t,
      e
    ), a = wrap(o2);
    r = deferredEndpoint(
      connectWindowApiThroughMessagePort(a)
    );
  }
  const s = wrap(r), i = proxyClone(s);
  return new Proxy(i, {
    get: (o2, a) => a === "isConnected" ? async () => {
      for (; ; )
        try {
          await runWithTimeout(s.isConnected(), 200);
          break;
        } catch {
        }
    } : s[a]
  });
}
async function connectWindowApiThroughMessagePort(t) {
  for (; ; )
    try {
      return await runWithTimeout(t.isConnected(), 200), await t[createEndpoint]();
    } catch {
    }
}
function deferredEndpoint(t) {
  let e, r = false;
  const n2 = [], s = [];
  return t.then((i) => {
    e = i;
    for (const { type: o2, listener: a, options: c4 } of n2)
      e.addEventListener(o2, a, c4);
    r && e.start();
    for (const { message: o2, transfer: a } of s)
      a ? e.postMessage(o2, a) : e.postMessage(o2);
    s.length = 0;
  }), {
    postMessage(i, o2) {
      e ? o2 ? e.postMessage(i, o2) : e.postMessage(i) : s.push({ message: i, transfer: o2 });
    },
    addEventListener(i, o2, a) {
      e ? e.addEventListener(i, o2, a) : n2.push({ type: i, listener: o2, options: a });
    },
    removeEventListener(i, o2, a) {
      if (e) {
        e.removeEventListener(i, o2, a);
        return;
      }
      const c4 = n2.findIndex(
        (l2) => l2.type === i && l2.listener === o2 && l2.options === a
      );
      c4 !== -1 && n2.splice(c4, 1);
    },
    start() {
      e ? e.start() : r = true;
    }
  };
}
async function runWithTimeout(t, e) {
  return new Promise((r, n2) => {
    const s = setTimeout(n2, e);
    t.then(
      (i) => {
        clearTimeout(s), r(i);
      },
      (i) => {
        clearTimeout(s), n2(i);
      }
    );
  });
}
function exposeAPI(t, e, r) {
  const { setReady: n2, setFailed: s, exposedApi: i } = prepareForExpose(
    t,
    e
  );
  let o2;
  if (r)
    if ("addEventListener" in r)
      o2 = r;
    else if ("postMessage" in r)
      o2 = nodeEndpoint(r);
    else if ("send" in r && "addListener" in r)
      o2 = nodeProcessEndpoint(r);
    else
      throw new Error(
        "exposeAPI: targetWorker does not look like a Worker, MessagePort, or Process"
      );
  else
    o2 = typeof window < "u" ? windowEndpoint(self.parent) : void 0;
  return expose(i, o2), [n2, s, i];
}
async function exposeSyncAPI(t, e) {
  const { setReady: r, setFailed: n2, exposedApi: s } = prepareForExpose(t), i = await NodeSABSyncReceiveMessageTransport.create(), o2 = nodeEndpoint(e);
  return exposeSync(s, o2, i), [r, n2, s];
}
function prepareForExpose(t, e) {
  setupTransferHandlers();
  const r = Promise.resolve();
  let n2, s;
  const i = new Promise((c4, l2) => {
    n2 = c4, s = l2;
  }), o2 = proxyClone(t), a = new Proxy(o2, {
    get: (c4, l2) => l2 === "isConnected" ? () => r : l2 === "isReady" ? () => i : l2 in c4 ? c4[l2] : e == null ? void 0 : e[l2]
  });
  return { setReady: n2, setFailed: s, exposedApi: a };
}
var isTransferHandlersSetup = false;
function setupTransferHandlers() {
  if (isTransferHandlersSetup)
    return;
  isTransferHandlersSetup = true, transferHandlers.set("EVENT", {
    canHandle: (s) => s instanceof CustomEvent,
    serialize: (s) => [
      {
        detail: s.detail
      },
      []
    ],
    deserialize: (s) => s
  }), transferHandlers.set("FUNCTION", {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    canHandle: (s) => typeof s == "function",
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    serialize(s) {
      const { port1: i, port2: o2 } = new MessageChannel();
      return expose(s, i), [o2, [o2]];
    },
    deserialize(s) {
      return s.start(), wrap(s);
    }
  }), transferHandlers.set("MESSAGE_PORT", {
    canHandle: (s) => s instanceof MessagePort,
    serialize(s) {
      return [s, [s]];
    },
    deserialize(s) {
      return s;
    }
  });
  const t = {
    canHandle: (s) => typeof ReadableStream < "u" && s instanceof ReadableStream,
    serialize(s) {
      if (supportsTransferableStreams())
        return [{ stream: s }, [s]];
      const i = streamToPort(s);
      return [{ port: i }, [i]];
    },
    deserialize(s) {
      return s.stream || portToStream(s.port);
    }
  };
  transferHandlers.set(
    "READABLE_STREAM",
    t
  );
  const e = {
    canHandle: (s) => typeof s == "object" && s !== null && A in s && s[A] === true && "type" in s && typeof s.type == "string" && "stdin" in s && t.canHandle(s.stdin),
    serialize(s) {
      const [i, o2] = t.serialize(s.stdin);
      return [{ ...s, stdin: i }, o2];
    },
    deserialize(s) {
      return {
        ...s,
        stdin: t.deserialize(s.stdin),
        [A]: true
      };
    }
  };
  transferHandlers.set(
    "EVENT_WITH_READABLE_STDIN",
    e
  ), transferHandlers.set("PHPResponse", {
    canHandle: (s) => typeof s == "object" && s !== null && "headers" in s && "bytes" in s && "errors" in s && "exitCode" in s && "httpStatusCode" in s,
    serialize(s) {
      const i = s.toRawData(), o2 = [];
      return i.bytes.buffer.byteLength > 0 && o2.push(i.bytes.buffer), [i, o2];
    },
    deserialize(s) {
      return PHPResponse.fromRawData(s);
    }
  });
  const r = transferHandlers.get("throw"), n2 = r == null ? void 0 : r.serialize;
  r.serialize = ({ value: s }) => {
    const i = n2({ value: s });
    return s.response && (i[0].value.response = s.response), s.source && (i[0].value.source = s.source), i;
  }, transferHandlers.set("StreamedPHPResponse", {
    canHandle: (s) => s instanceof StreamedPHPResponse,
    serialize(s) {
      const i = supportsTransferableStreams(), o2 = promiseToPort(s.exitCode), a = s.getHeadersStream();
      if (i)
        return [
          {
            __type: "StreamedPHPResponse",
            headers: a,
            stdout: s.stdout,
            stderr: s.stderr,
            exitCodePort: o2
          },
          [
            a,
            s.stdout,
            s.stderr,
            o2
          ]
        ];
      const c4 = streamToPort(a), l2 = streamToPort(s.stdout), d3 = streamToPort(s.stderr);
      return [
        {
          __type: "StreamedPHPResponse",
          headersPort: c4,
          stdoutPort: l2,
          stderrPort: d3,
          exitCodePort: o2
        },
        [c4, l2, d3, o2]
      ];
    },
    deserialize(s) {
      if (s.headers && s.stdout && s.stderr) {
        const l2 = portToPromise(
          s.exitCodePort
        );
        return new StreamedPHPResponse(
          s.headers,
          s.stdout,
          s.stderr,
          l2
        );
      }
      const i = portToStream(s.headersPort), o2 = portToStream(s.stdoutPort), a = portToStream(s.stderrPort), c4 = portToPromise(s.exitCodePort);
      return new StreamedPHPResponse(i, o2, a, c4);
    }
  });
}
var _cachedSupportsTransferableStreams;
function supportsTransferableStreams() {
  if (typeof ReadableStream > "u" && (_cachedSupportsTransferableStreams = false), _cachedSupportsTransferableStreams === void 0)
    try {
      const { port1: t } = new MessageChannel(), e = new ReadableStream();
      t.postMessage(e, [e]);
      try {
        t.close();
      } catch {
      }
      _cachedSupportsTransferableStreams = true;
    } catch {
      _cachedSupportsTransferableStreams = false;
    }
  return _cachedSupportsTransferableStreams;
}
function streamToPort(t) {
  const { port1: e, port2: r } = new MessageChannel(), n2 = t.getReader(), s = (i) => {
    var o2;
    ((o2 = i.data) == null ? void 0 : o2.t) === "cancel" && n2.cancel().catch(() => {
    });
  };
  return e.addEventListener("message", s), e.start(), (async () => {
    try {
      for (; ; ) {
        const { done: i, value: o2 } = await n2.read();
        if (i) {
          try {
            e.postMessage({ t: "close" });
          } catch {
          }
          try {
            e.close();
          } catch {
          }
          break;
        }
        if (o2) {
          const a = o2.slice(), c4 = a.buffer;
          try {
            e.postMessage({ t: "chunk", b: c4 }, [
              c4
            ]);
          } catch {
            e.postMessage({
              t: "chunk",
              b: a.buffer.slice(0)
            });
          }
        }
      }
    } catch (i) {
      try {
        e.postMessage({ t: "error", m: (i == null ? void 0 : i.message) || String(i) });
      } catch {
      }
    } finally {
      e.removeEventListener("message", s);
      try {
        e.close();
      } catch {
      }
    }
  })(), r;
}
function portToStream(t) {
  return new ReadableStream({
    start(e) {
      const r = (s) => {
        const i = s.data;
        if (i)
          switch (i.t) {
            case "chunk":
              try {
                e.enqueue(new Uint8Array(i.b));
              } catch {
                n2();
              }
              break;
            case "close":
              safeStreamClose(e), n2();
              break;
            case "error":
              safeStreamError(
                e,
                new Error(i.m || "Stream error")
              ), n2();
              break;
          }
      }, n2 = () => {
        var s;
        try {
          (s = t.removeEventListener) == null || s.call(t, "message", r);
        } catch {
        }
        try {
          t.onmessage = null;
        } catch {
        }
        try {
          t.close();
        } catch {
        }
      };
      t.addEventListener ? t.addEventListener("message", r) : t.on ? t.on(
        "message",
        (s) => r({ data: s })
      ) : t.onmessage = r, typeof t.start == "function" && t.start();
    },
    cancel() {
      try {
        t.postMessage({ t: "cancel" });
      } catch {
      }
      try {
        t.close();
      } catch {
      }
    }
  });
}
function promiseToPort(t) {
  const { port1: e, port2: r } = new MessageChannel();
  return t.then((n2) => {
    try {
      e.postMessage({ t: "resolve", v: n2 });
    } catch {
    }
  }).catch((n2) => {
    try {
      e.postMessage({
        t: "reject",
        m: (n2 == null ? void 0 : n2.message) || String(n2)
      });
    } catch {
    }
  }).finally(() => {
    try {
      e.close();
    } catch {
    }
  }), r;
}
function portToPromise(t) {
  return new Promise((e, r) => {
    const n2 = (i) => {
      const o2 = i.data;
      o2 && (o2.t === "resolve" ? (s(), e(o2.v)) : o2.t === "reject" && (s(), r(new Error(o2.m || ""))));
    }, s = () => {
      var i;
      try {
        (i = t.removeEventListener) == null || i.call(t, "message", n2);
      } catch {
      }
      try {
        t.onmessage = null;
      } catch {
      }
      try {
        t.close();
      } catch {
      }
    };
    t.addEventListener ? t.addEventListener("message", n2) : t.on ? t.on(
      "message",
      (i) => n2({ data: i })
    ) : t.onmessage = n2, typeof t.start == "function" && t.start();
  });
}
var throwTransferHandler = transferHandlers.get(
  "throw"
);
var throwTransferHandlerCustom = {
  canHandle: throwTransferHandler.canHandle,
  serialize: ({ value: t }) => {
    let e;
    return t instanceof Error ? (e = {
      isError: true,
      value: serializeError(t)
    }, e.value.originalErrorClassName = t.constructor.name) : e = { isError: false, value: t }, [e, []];
  },
  deserialize: (t) => {
    if (t.isError) {
      const e = deserializeError(t.value), r = new Error("Comlink method call failed");
      let n2 = e;
      for (; n2.cause; )
        n2 = n2.cause;
      throw n2.cause = r, e;
    }
    throw t.value;
  }
};
transferHandlers.set("throw", throwTransferHandlerCustom);
function proxyClone(t) {
  return new Proxy(t, {
    get(e, r) {
      switch (typeof e[r]) {
        case "function":
          return (...n2) => e[r](...n2);
        case "object":
          return e[r] === null ? e[r] : proxyClone(e[r]);
        case "undefined":
        case "number":
        case "string":
          return e[r];
        default:
          return proxy2(e[r]);
      }
    }
  });
}
function safeStreamError(t, e) {
  try {
    t.error(e);
  } catch {
  }
}
function safeStreamClose(t) {
  try {
    t.close();
  } catch {
  }
}
var MAX_ADDRESSABLE_FILE_OFFSET = BigInt(Number.MAX_SAFE_INTEGER);
var IntervalNode = class {
  constructor(e) {
    this.left = null, this.right = null, this.range = e, this.max = e.end;
  }
};
var FileLockIntervalTree = class {
  constructor() {
    this.root = null;
  }
  isEmpty() {
    return this.root === null;
  }
  /**
   * Insert a new locked range into the tree
   */
  insert(e) {
    this.root = this.insertNode(this.root, e);
  }
  /**
   * Find all ranges that overlap with the given range
   */
  findOverlapping(e) {
    const r = [];
    return this.findOverlappingRanges(this.root, e, r), r;
  }
  /**
   * Remove a lock range from the tree
   */
  remove(e) {
    this.root = this.removeNode(this.root, e);
  }
  /**
   * Find all ranges locked by the given process.
   *
   * @param pid The process ID to find locks for.
   * @returns All locked ranges for the given process.
   */
  findLocksForProcess(e) {
    const r = [];
    return this.findLocksForProcessInNode(this.root, e, r), r;
  }
  /**
   * Find the strictest existing lock type in the range lock tree.
   *
   * @returns The strictest existing lock type, or 'unlocked' if no locks exist.
   */
  findStrictestExistingLockType() {
    let e = "unlocked";
    const r = (n2) => {
      if (n2) {
        if (n2.range.type === "exclusive") {
          e = "exclusive";
          return;
        }
        n2.range.type === "shared" && (e = "shared"), r(n2.left), r(n2.right);
      }
    };
    return r(this.root), e;
  }
  insertNode(e, r) {
    return e ? (r.start < e.range.start ? e.left = this.insertNode(e.left, r) : e.right = this.insertNode(e.right, r), e.max = this.bigintMax(e.max, r.end), e) : new IntervalNode(r);
  }
  bigintMax(...e) {
    return e.reduce((r, n2) => n2 > r ? n2 : r, e[0]);
  }
  findOverlappingRanges(e, r, n2) {
    e && (this.doRangesOverlap(e.range, r) && n2.push(e.range), e.left && e.left.max >= r.start && this.findOverlappingRanges(e.left, r, n2), e.right && e.range.start <= r.end && this.findOverlappingRanges(e.right, r, n2));
  }
  doRangesOverlap(e, r) {
    return e.start < r.end && r.start < e.end;
  }
  removeNode(e, r) {
    if (!e)
      return null;
    if (this.areRangesEqual(e.range, r)) {
      if (!e.left)
        return e.right;
      if (!e.right)
        return e.left;
      const n2 = this.findMin(e.right);
      e.range = n2.range, e.right = this.removeNode(e.right, n2.range);
    } else r.start < e.range.start ? e.left = this.removeNode(e.left, r) : e.right = this.removeNode(e.right, r);
    return e.max = e.range.end, e.left && (e.max = this.bigintMax(e.max, e.left.max)), e.right && (e.max = this.bigintMax(e.max, e.right.max)), e;
  }
  findMin(e) {
    let r = e;
    for (; r.left; )
      r = r.left;
    return r;
  }
  areRangesEqual(e, r) {
    return e.start === r.start && e.end === r.end && e.pid === r.pid && e.fd === r.fd;
  }
  findLocksForProcessInNode(e, r, n2) {
    e && (e.range.pid === r && n2.push(e.range), this.findLocksForProcessInNode(e.left, r, n2), this.findLocksForProcessInNode(e.right, r, n2));
  }
};
var FileLockManagerInMemory = class {
  /**
   * Create a new FileLockManagerInMemory instance.
   *
   * @param nativeFlockSync A synchronous flock() function to lock files via the host OS.
   */
  constructor() {
    this.locks = /* @__PURE__ */ new Map();
  }
  /**
   * Lock the whole file.
   *
   * @param path The path to the file to lock. This should be the path
   *             of the file in the native filesystem.
   * @param op The whole file lock operation to perform.
   * @returns True if the lock was granted, false otherwise.
   */
  lockWholeFile(e, r) {
    if (this.locks.get(e) === void 0) {
      if (r.type === "unlock")
        return true;
      this.locks.set(e, new FileLock());
    }
    const s = this.locks.get(e).lockWholeFile(r);
    return this.forgetPathIfUnlocked(e), s;
  }
  /**
   * Lock a byte range.
   *
   * @param path The path to the file to lock. This should be the path
   *             of the file in the native filesystem.
   * @param requestedLock The byte range lock to perform.
   * @returns True if the lock was granted, false otherwise.
   */
  lockFileByteRange(e, r) {
    if (!this.locks.has(e)) {
      if (r.type === "unlocked")
        return true;
      this.locks.set(e, new FileLock());
    }
    return this.locks.get(e).lockFileByteRange(r);
  }
  /**
   * Find the first conflicting byte range lock.
   *
   * @param path The path to the file to find the conflicting lock for.
   * @param desiredLock The desired byte range lock.
   * @returns The first conflicting byte range lock, or undefined if no conflicting lock exists.
   */
  findFirstConflictingByteRangeLock(e, r) {
    const n2 = this.locks.get(e);
    if (n2 !== void 0)
      return n2.findFirstConflictingByteRangeLock(r);
  }
  /**
   * Release all locks for the given process.
   *
   * @param pid The process ID to release locks for.
   */
  releaseLocksForProcess(e) {
    for (const [r, n2] of this.locks.entries())
      n2.releaseLocksForProcess(e), this.forgetPathIfUnlocked(r);
  }
  /**
   * Release all locks for the given process and file descriptor.
   *
   * @param pid The process ID to release locks for.
   * @param fd The file descriptor to release locks for.
   * @param path The path to the file to release locks for.
   */
  releaseLocksOnFdClose(e, r, n2) {
    const s = this.locks.get(n2);
    s && (s.releaseLocksOnFdClose(e, r), this.forgetPathIfUnlocked(n2));
  }
  /**
   * Forget the path if it is unlocked.
   *
   * @param path The path to the file to forget.
   */
  forgetPathIfUnlocked(e) {
    const r = this.locks.get(e);
    r && r.isUnlocked() && this.locks.delete(e);
  }
};
var FileLock = class {
  constructor() {
    this.rangeLocks = new FileLockIntervalTree(), this.wholeFileLock = { type: "unlocked" };
  }
  /**
   * Lock the whole file.
   *
   * This method corresponds to the flock() function.
   *
   * @param op The whole file lock operation to perform.
   * @returns True if the lock was granted, false otherwise.
   */
  lockWholeFile(e) {
    if (e.type === "unlock")
      return this.wholeFileLock.type === "unlocked" || (this.wholeFileLock.type === "exclusive" && this.wholeFileLock.pid === e.pid && this.wholeFileLock.fd === e.fd ? this.wholeFileLock = { type: "unlocked" } : this.wholeFileLock.type === "shared" && this.wholeFileLock.pidFds.has(e.pid) && this.wholeFileLock.pidFds.get(e.pid).has(e.fd) && (this.wholeFileLock.pidFds.get(e.pid).delete(e.fd), this.wholeFileLock.pidFds.get(e.pid).size === 0 && this.wholeFileLock.pidFds.delete(e.pid), this.wholeFileLock.pidFds.size === 0 && (this.wholeFileLock = { type: "unlocked" }))), true;
    if (this.isThereAConflictWithRequestedWholeFileLock(e))
      return false;
    if (e.type === "exclusive")
      return this.wholeFileLock = {
        type: "exclusive",
        pid: e.pid,
        fd: e.fd
      }, true;
    if (e.type === "shared") {
      this.wholeFileLock.type !== "shared" && (this.wholeFileLock = {
        type: "shared",
        pidFds: /* @__PURE__ */ new Map()
      });
      const r = this.wholeFileLock;
      return r.pidFds.has(e.pid) || r.pidFds.set(e.pid, /* @__PURE__ */ new Set()), r.pidFds.get(e.pid).add(e.fd), true;
    }
    throw new Error(`Unexpected wholeFileLock() op: '${e.type}'`);
  }
  /**
   * Lock a byte range.
   *
   * This method corresponds to the fcntl() F_SETLK command.
   *
   * @param requestedLock The byte range lock to perform.
   * @returns True if the lock was granted, false otherwise.
   */
  lockFileByteRange(e) {
    if (e.start === e.end && (e = {
      ...e,
      end: MAX_ADDRESSABLE_FILE_OFFSET
    }), e.type === "unlocked") {
      const o2 = this.rangeLocks.findOverlapping(e).filter((a) => a.pid === e.pid);
      for (const a of o2)
        this.rangeLocks.remove(a), a.start < e.start && this.rangeLocks.insert({
          ...a,
          end: e.start
        }), a.end > e.end && this.rangeLocks.insert({
          ...a,
          start: e.end
        });
      return true;
    }
    if (this.isThereAConflictWithRequestedRangeLock(e))
      return false;
    const r = this.rangeLocks.findOverlapping(e).filter((o2) => o2.pid === e.pid);
    let n2 = e.start, s = e.end;
    for (const o2 of r)
      this.rangeLocks.remove(o2), o2.start < n2 && (n2 = o2.start), o2.end > s && (s = o2.end);
    const i = {
      ...e,
      start: n2,
      end: s
    };
    return this.rangeLocks.insert(i), true;
  }
  /**
   * Find the first conflicting byte range lock.
   *
   * This method corresponds to the fcntl() F_GETLK command.
   *
   * @param desiredLock The desired byte range lock.
   * @returns The first conflicting byte range lock, or undefined if no conflicting lock exists.
   */
  findFirstConflictingByteRangeLock(e) {
    e.start === e.end && (e = {
      ...e,
      end: MAX_ADDRESSABLE_FILE_OFFSET
    });
    const n2 = this.rangeLocks.findOverlapping(e).find(
      (i) => i.pid !== e.pid && (e.type === "exclusive" || i.type === "exclusive")
    );
    if (n2)
      return n2;
    if (this.wholeFileLock.type === "unlocked")
      return;
    if (this.wholeFileLock.type === "exclusive" || e.type === "exclusive")
      return {
        type: this.wholeFileLock.type,
        start: 0n,
        end: 0n,
        pid: -1
      };
  }
  /**
   * Release all locks for the given process.
   *
   * @param pid The process ID to release locks for.
   */
  releaseLocksForProcess(e) {
    for (const r of this.rangeLocks.findLocksForProcess(e))
      this.lockFileByteRange({
        ...r,
        type: "unlocked"
      });
    if (this.wholeFileLock.type === "exclusive" && this.wholeFileLock.pid === e)
      this.lockWholeFile({
        pid: e,
        fd: this.wholeFileLock.fd,
        type: "unlock"
      });
    else if (this.wholeFileLock.type === "shared" && this.wholeFileLock.pidFds.has(e))
      for (const r of this.wholeFileLock.pidFds.get(e))
        this.lockWholeFile({
          pid: e,
          fd: r,
          type: "unlock"
        });
  }
  /**
   * Release all locks for the given process and file descriptor.
   *
   * @param pid The process ID to release locks for.
   * @param fd The file descriptor to release locks for.
   */
  releaseLocksOnFdClose(e, r) {
    for (const n2 of this.rangeLocks.findLocksForProcess(e))
      this.lockFileByteRange({
        ...n2,
        type: "unlocked"
      });
    this.lockWholeFile({
      pid: e,
      fd: r,
      type: "unlock"
    });
  }
  /**
   * Check if the file lock is unlocked.
   *
   * @returns True if the file lock is unlocked, false otherwise.
   */
  isUnlocked() {
    return this.wholeFileLock.type === "unlocked" && this.rangeLocks.isEmpty();
  }
  /**
   * Check if a lock exists that conflicts with the requested range lock.
   *
   * @param requestedLock The desired byte range lock.
   * @returns True if a conflicting lock exists, false otherwise.
   */
  isThereAConflictWithRequestedRangeLock(e) {
    return this.findFirstConflictingByteRangeLock(e) !== void 0;
  }
  /**
   * Check if a lock exists that conflicts with the requested whole-file lock.
   *
   * @param requestedLock The desired whole-file lock.
   * @returns True if a conflicting lock exists, false otherwise.
   */
  isThereAConflictWithRequestedWholeFileLock(e) {
    return e.type === "exclusive" ? !!(this.wholeFileLock.type === "exclusive" && (this.wholeFileLock.fd !== e.fd || this.wholeFileLock.pid !== e.pid) || this.wholeFileLock.type === "shared" && Array.from(this.wholeFileLock.pidFds).some(
      ([n2, s]) => n2 !== e.pid || Array.from(s).some((i) => i !== e.fd)
    ) || this.rangeLocks.findOverlapping({
      start: 0n,
      end: MAX_ADDRESSABLE_FILE_OFFSET
    }).length > 0) : e.type === "shared" ? this.wholeFileLock.type === "exclusive" && (this.wholeFileLock.pid !== e.pid || this.wholeFileLock.fd !== e.fd) || this.rangeLocks.findOverlapping({
      start: 0n,
      end: MAX_ADDRESSABLE_FILE_OFFSET
    }).filter(
      (s) => s.type === "exclusive"
    ).length > 0 : false;
  }
};
var FileLockManagerComposite = class {
  constructor({
    nativeLockManager: e,
    wasmLockManager: r
  }) {
    this.nativeLockManager = e, this.wasmLockManager = r;
  }
  lockWholeFile(e, r) {
    if (r.type !== "unlock") {
      let n2, s;
      try {
        if (n2 = this.nativeLockManager.lockWholeFile(e, r), !n2)
          return false;
        s = this.wasmLockManager.lockWholeFile(e, r);
      } catch (i) {
        T.error("Unexpected error in lockWholeFile()", i);
      } finally {
        n2 && !s && this.nativeLockManager.lockWholeFile(e, {
          ...r,
          type: "unlock"
        });
      }
      return !!n2 && !!s;
    }
    try {
      this.wasmLockManager.lockWholeFile(e, r);
    } catch (n2) {
      T.error(
        "Unexpected error unlocking whole file with in-memory lock manager",
        n2
      );
    }
    try {
      this.nativeLockManager.lockWholeFile(e, r);
    } catch (n2) {
      T.error(
        "Unexpected error unlocking whole file with native lock manager",
        n2
      );
    }
    return true;
  }
  lockFileByteRange(e, r, n2) {
    if (r.type !== "unlocked") {
      let s, i;
      try {
        if (s = this.nativeLockManager.lockFileByteRange(
          e,
          r,
          n2
        ), !s)
          return false;
        i = this.wasmLockManager.lockFileByteRange(
          e,
          r,
          n2
        );
      } catch (o2) {
        T.error("Unexpected error in lockFileByteRange()", o2);
      } finally {
        s && !i && this.nativeLockManager.lockFileByteRange(
          e,
          {
            ...r,
            type: "unlocked"
          },
          false
        );
      }
      return !!s && !!i;
    }
    try {
      this.wasmLockManager.lockFileByteRange(
        e,
        r,
        n2
      );
    } catch (s) {
      T.error(
        "Unexpected error unlocking byte range with in-memory lock manager",
        s
      );
    }
    try {
      this.nativeLockManager.lockFileByteRange(
        e,
        r,
        n2
      );
    } catch (s) {
      T.error(
        "Unexpected error unlocking byte range with native lock manager",
        s
      );
    }
    return true;
  }
  findFirstConflictingByteRangeLock(e, r) {
    try {
      const n2 = this.nativeLockManager.findFirstConflictingByteRangeLock(
        e,
        r
      );
      return n2 || this.wasmLockManager.findFirstConflictingByteRangeLock(
        e,
        r
      );
    } catch (n2) {
      T.error(
        "Unexpected error in findFirstConflictingByteRangeLock()",
        n2
      );
      return;
    }
  }
  releaseLocksForProcess(e) {
    try {
      this.wasmLockManager.releaseLocksForProcess(e);
    } catch (r) {
      T.error(
        "Unexpected error in wasmLockManager.releaseLocksForProcess()",
        r
      );
    }
    try {
      this.nativeLockManager.releaseLocksForProcess(e);
    } catch (r) {
      T.error(
        "Unexpected error in nativeLockManager.releaseLocksForProcess()",
        r
      );
    }
  }
  releaseLocksOnFdClose(e, r, n2) {
    try {
      this.wasmLockManager.releaseLocksOnFdClose(e, r, n2);
    } catch (s) {
      T.error(
        "Unexpected error in wasmLockManager.releaseLocksOnFdClose()",
        s
      );
    }
    try {
      this.nativeLockManager.releaseLocksOnFdClose(e, r, n2);
    } catch (s) {
      T.error(
        "Unexpected error in nativeLockManager.releaseLocksOnFdClose()",
        s
      );
    }
  }
};
function createObjectPoolProxy(t) {
  if (t.length === 0)
    throw new Error("At least one instance is required");
  const e = [...t], r = [];
  function n2() {
    const o2 = e.shift();
    return o2 !== void 0 ? Promise.resolve(o2) : new Promise((a) => {
      r.push(a);
    });
  }
  function s(o2) {
    const a = r.shift();
    a ? a(o2) : e.push(o2);
  }
  function i(o2) {
    return n2().then((a) => {
      const c4 = (d3) => {
        const p = d3 == null ? void 0 : d3.finished;
        return p && typeof p.then == "function" ? Promise.resolve(p).then(
          () => s(a),
          () => s(a)
        ) : s(a), d3;
      };
      let l2;
      try {
        l2 = o2(a);
      } catch (d3) {
        throw s(a), d3;
      }
      return l2 != null && typeof l2.then == "function" ? l2.then(
        (d3) => c4(d3),
        (d3) => {
          throw s(a), d3;
        }
      ) : c4(l2);
    });
  }
  return new Proxy({}, {
    get(o2, a) {
      if (a in o2)
        return o2[a];
      if (a !== "then")
        return new Proxy(function() {
        }, {
          apply(c4, l2, d3) {
            return i((p) => p[a](...d3));
          },
          get(c4, l2) {
            if (l2 === "then")
              return (d3, p) => i((h2) => h2[a]).then(
                d3,
                p
              );
          }
        });
    }
  });
}
var maxValueForSigned32BitInteger = 2 ** 31 - 1;
var ProcessIdAllocator = class {
  constructor(e = 1, r = maxValueForSigned32BitInteger) {
    this.claimed = /* @__PURE__ */ new Set(), this.initialId = e, this.maxId = r, this.nextId = e;
  }
  claim() {
    const e = this.maxId - this.initialId + 1;
    for (let r = 0; r < e; r++)
      if (this.claimed.has(this.nextId))
        this.nextId++, this.nextId > this.maxId && (this.nextId = this.initialId);
      else
        return this.claimed.add(this.nextId), this.nextId;
    throw new Error(
      `Unable to find free process ID after ${e} tries.`
    );
  }
  release(e) {
    return this.claimed.has(e) ? (this.claimed.delete(e), true) : false;
  }
};

// node_modules/@php-wasm/web-8-3/asyncify/php_8_3.js
var php_8_3_exports = {};
__export(php_8_3_exports, {
  dependenciesTotalSize: () => dependenciesTotalSize,
  dependencyFilename: () => dependencyFilename,
  init: () => init2
});
var dependencyFilename = new URL("./8_3_37/php_8_3.wasm", import.meta.url).href;
var dependenciesTotalSize = 18320925;
var phpVersionString = "8.3.37";
function init2(RuntimeName, PHPLoader) {
  var Module = typeof PHPLoader != "undefined" ? PHPLoader : {};
  var ENVIRONMENT_IS_WEB = RuntimeName === "WEB";
  var ENVIRONMENT_IS_WORKER = RuntimeName === "WORKER";
  var ENVIRONMENT_IS_NODE = RuntimeName === "NODE";
  var arguments_ = [];
  var thisProgram = "./this.program";
  var quit_ = (status, toThrow) => {
    throw toThrow;
  };
  var _scriptName = globalThis.document?.currentScript?.src;
  if (ENVIRONMENT_IS_WORKER) {
    _scriptName = self.location.href;
  }
  var scriptDirectory = "";
  function locateFile(path) {
    if (Module["locateFile"]) {
      return Module["locateFile"](path, scriptDirectory);
    }
    return scriptDirectory + path;
  }
  var readAsync, readBinary;
  if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
    try {
      scriptDirectory = new URL(".", _scriptName).href;
    } catch {
    }
    {
      if (ENVIRONMENT_IS_WORKER) {
        readBinary = (url) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, false);
          xhr.responseType = "arraybuffer";
          xhr.send(null);
          return new Uint8Array(xhr.response);
        };
      }
      readAsync = async (url) => {
        var response = await fetch(url, { credentials: "same-origin" });
        if (response.ok) {
          return response.arrayBuffer();
        }
        throw new Error(response.status + " : " + response.url);
      };
    }
  } else {
  }
  var out = console.log.bind(console);
  var err = console.error.bind(console);
  var dynamicLibraries = [];
  var wasmBinary;
  var ABORT = false;
  var EXITSTATUS;
  var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
  var HEAP64, HEAPU64;
  var runtimeInitialized = false;
  var runtimeExited = false;
  function updateMemoryViews() {
    var b4 = wasmMemory.buffer;
    HEAP8 = new Int8Array(b4);
    HEAP16 = new Int16Array(b4);
    Module["HEAPU8"] = HEAPU8 = new Uint8Array(b4);
    HEAPU16 = new Uint16Array(b4);
    HEAP32 = new Int32Array(b4);
    Module["HEAPU32"] = HEAPU32 = new Uint32Array(b4);
    HEAPF32 = new Float32Array(b4);
    HEAPF64 = new Float64Array(b4);
    HEAP64 = new BigInt64Array(b4);
    HEAPU64 = new BigUint64Array(b4);
  }
  var __RELOC_FUNCS__ = [];
  function preRun() {
    if (Module["preRun"]) {
      if (typeof Module["preRun"] == "function")
        Module["preRun"] = [Module["preRun"]];
      while (Module["preRun"].length) {
        addOnPreRun(Module["preRun"].shift());
      }
    }
    callRuntimeCallbacks(onPreRuns);
  }
  function initRuntime() {
    runtimeInitialized = true;
    callRuntimeCallbacks(__RELOC_FUNCS__);
    callRuntimeCallbacks(onInits);
    if (!Module["noFSInit"] && !FS.initialized) FS.init();
    TTY.init();
    SOCKFS.root = FS.mount(SOCKFS, {}, null);
    PIPEFS.root = FS.mount(PIPEFS, {}, null);
    wasmExports["__wasm_call_ctors"]();
    callRuntimeCallbacks(onPostCtors);
    FS.ignorePermissions = false;
  }
  function preMain() {
  }
  function exitRuntime() {
    ___funcs_on_exit();
    FS.quit();
    TTY.shutdown();
    runtimeExited = true;
  }
  function postRun() {
    if (Module["postRun"]) {
      if (typeof Module["postRun"] == "function")
        Module["postRun"] = [Module["postRun"]];
      while (Module["postRun"].length) {
        addOnPostRun(Module["postRun"].shift());
      }
    }
    callRuntimeCallbacks(onPostRuns);
  }
  function abort(what) {
    Module["onAbort"]?.(what);
    what = "Aborted(" + what + ")";
    err(what);
    ABORT = true;
    what += ". Build with -sASSERTIONS for more info.";
    var e = new WebAssembly.RuntimeError(what);
    throw e;
  }
  var wasmBinaryFile;
  function findWasmBinary() {
    return locateFile(dependencyFilename);
  }
  function getBinarySync(file) {
    if (file == wasmBinaryFile && wasmBinary) {
      return new Uint8Array(wasmBinary);
    }
    if (readBinary) {
      return readBinary(file);
    }
    throw "both async and sync fetching of the wasm failed";
  }
  async function getWasmBinary(binaryFile) {
    if (!wasmBinary) {
      try {
        var response = await readAsync(binaryFile);
        return new Uint8Array(response);
      } catch {
      }
    }
    return getBinarySync(binaryFile);
  }
  async function instantiateArrayBuffer(binaryFile, imports) {
    try {
      var binary2 = await getWasmBinary(binaryFile);
      var instance2 = await WebAssembly.instantiate(binary2, imports);
      return instance2;
    } catch (reason) {
      err(`failed to asynchronously prepare wasm: ${reason}`);
      abort(reason);
    }
  }
  async function instantiateAsync(binary2, binaryFile, imports) {
    if (!binary2) {
      try {
        var response = fetch(binaryFile, {
          credentials: "same-origin"
        });
        var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
        return instantiationResult;
      } catch (reason) {
        err(`wasm streaming compile failed: ${reason}`);
        err("falling back to ArrayBuffer instantiation");
      }
    }
    return instantiateArrayBuffer(binaryFile, imports);
  }
  function getWasmImports() {
    var imports = {
      env: wasmImports,
      wasi_snapshot_preview1: wasmImports,
      "GOT.mem": new Proxy(wasmImports, GOTHandler),
      "GOT.func": new Proxy(wasmImports, GOTHandler)
    };
    return imports;
  }
  async function createWasm() {
    function receiveInstance(instance2, module2) {
      wasmExports = instance2.exports;
      var origExports = wasmExports = relocateExports(wasmExports);
      wasmExports = Asyncify.instrumentWasmExports(wasmExports);
      mergeLibSymbols(wasmExports, "main");
      var metadata2 = getDylinkMetadata(module2);
      if (metadata2.neededDynlibs) {
        dynamicLibraries = metadata2.neededDynlibs.concat(dynamicLibraries);
      }
      assignWasmExports(wasmExports);
      updateGOT(origExports);
      Module["wasmExports"] = wasmExports;
      LDSO.init();
      loadDylibs();
      updateMemoryViews();
      removeRunDependency("wasm-instantiate");
      return wasmExports;
    }
    addRunDependency("wasm-instantiate");
    function receiveInstantiationResult(result2) {
      return receiveInstance(result2["instance"], result2["module"]);
    }
    var info2 = getWasmImports();
    if (Module["instantiateWasm"]) {
      return new Promise((resolve, reject) => {
        Module["instantiateWasm"](info2, (inst, mod) => {
          resolve(receiveInstance(inst, mod));
        });
      });
    }
    wasmBinaryFile ??= findWasmBinary();
    var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info2);
    var exports = receiveInstantiationResult(result);
    return exports;
  }
  var asyncifyStubs = {};
  class ExitStatus {
    name = "ExitStatus";
    constructor(status) {
      this.message = `Program terminated with exit(${status})`;
      this.status = status;
    }
  }
  ExitStatus = class PHPExitStatus extends Error {
    constructor(status) {
      super(status);
      this.name = "ExitStatus";
      this.message = "Program terminated with exit(" + status + ")";
      this.status = status;
    }
  };
  var GOT = {};
  var currentModuleWeakSymbols = /* @__PURE__ */ new Set([]);
  var GOTHandler = {
    get(obj, symName) {
      var rtn = GOT[symName];
      if (!rtn) {
        rtn = GOT[symName] = new WebAssembly.Global(
          { value: "i32", mutable: true },
          -1
        );
      }
      if (!currentModuleWeakSymbols.has(symName)) {
        rtn.required = true;
      }
      return rtn;
    }
  };
  var callRuntimeCallbacks = (callbacks) => {
    while (callbacks.length > 0) {
      callbacks.shift()(Module);
    }
  };
  var onPostRuns = [];
  var addOnPostRun = (cb) => onPostRuns.push(cb);
  var onPreRuns = [];
  var addOnPreRun = (cb) => onPreRuns.push(cb);
  var runDependencies = 0;
  var dependenciesFulfilled = null;
  var removeRunDependency = (id) => {
    runDependencies--;
    Module["monitorRunDependencies"]?.(runDependencies);
    if (runDependencies == 0) {
      if (dependenciesFulfilled) {
        var callback = dependenciesFulfilled;
        dependenciesFulfilled = null;
        callback();
      }
    }
  };
  var addRunDependency = (id) => {
    runDependencies++;
    Module["monitorRunDependencies"]?.(runDependencies);
  };
  var dynCalls = {};
  var dynCallLegacy = (sig2, ptr, args2) => {
    sig2 = sig2.replace(/p/g, "i");
    var f2 = dynCalls[sig2];
    return f2(ptr, ...args2);
  };
  var dynCall = (sig2, ptr, args2 = [], promising = false) => {
    var rtn = dynCallLegacy(sig2, ptr, args2);
    function convert(rtn2) {
      return rtn2;
    }
    return convert(rtn);
  };
  var UTF8Decoder = globalThis.TextDecoder && new TextDecoder();
  var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
    var maxIdx = idx + maxBytesToRead;
    if (ignoreNul) return maxIdx;
    while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
    return idx;
  };
  var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
    var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
    if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
      return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
    }
    var str = "";
    while (idx < endPtr) {
      var u0 = heapOrArray[idx++];
      if (!(u0 & 128)) {
        str += String.fromCharCode(u0);
        continue;
      }
      var u1 = heapOrArray[idx++] & 63;
      if ((u0 & 224) == 192) {
        str += String.fromCharCode((u0 & 31) << 6 | u1);
        continue;
      }
      var u2 = heapOrArray[idx++] & 63;
      if ((u0 & 240) == 224) {
        u0 = (u0 & 15) << 12 | u1 << 6 | u2;
      } else {
        u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
      }
      if (u0 < 65536) {
        str += String.fromCharCode(u0);
      } else {
        var ch = u0 - 65536;
        str += String.fromCharCode(
          55296 | ch >> 10,
          56320 | ch & 1023
        );
      }
    }
    return str;
  };
  var getDylinkMetadata = (binary2) => {
    var offset = 0;
    var end = 0;
    function getU8() {
      return binary2[offset++];
    }
    function getLEB() {
      var ret = 0;
      var mul = 1;
      while (1) {
        var byte = binary2[offset++];
        ret += (byte & 127) * mul;
        mul *= 128;
        if (!(byte & 128)) break;
      }
      return ret;
    }
    function getString() {
      var len = getLEB();
      offset += len;
      return UTF8ArrayToString(binary2, offset - len, len);
    }
    function getStringList() {
      var count2 = getLEB();
      var rtn = [];
      while (count2--) rtn.push(getString());
      return rtn;
    }
    function failIf(condition, message) {
      if (condition) throw new Error(message);
    }
    if (binary2 instanceof WebAssembly.Module) {
      var dylinkSection = WebAssembly.Module.customSections(
        binary2,
        "dylink.0"
      );
      failIf(dylinkSection.length === 0, "need dylink section");
      binary2 = new Uint8Array(dylinkSection[0]);
      end = binary2.length;
    } else {
      var int32View = new Uint32Array(
        new Uint8Array(binary2.subarray(0, 24)).buffer
      );
      var magicNumberFound = int32View[0] == 1836278016;
      failIf(!magicNumberFound, "need to see wasm magic number");
      failIf(binary2[8] !== 0, "need the dylink section to be first");
      offset = 9;
      var section_size = getLEB();
      end = offset + section_size;
      var name2 = getString();
      failIf(name2 !== "dylink.0");
    }
    var customSection = {
      neededDynlibs: [],
      tlsExports: /* @__PURE__ */ new Set(),
      weakImports: /* @__PURE__ */ new Set(),
      runtimePaths: []
    };
    var WASM_DYLINK_MEM_INFO = 1;
    var WASM_DYLINK_NEEDED = 2;
    var WASM_DYLINK_EXPORT_INFO = 3;
    var WASM_DYLINK_IMPORT_INFO = 4;
    var WASM_DYLINK_RUNTIME_PATH = 5;
    var WASM_SYMBOL_TLS = 256;
    var WASM_SYMBOL_BINDING_MASK = 3;
    var WASM_SYMBOL_BINDING_WEAK = 1;
    while (offset < end) {
      var subsectionType = getU8();
      var subsectionSize = getLEB();
      if (subsectionType === WASM_DYLINK_MEM_INFO) {
        customSection.memorySize = getLEB();
        customSection.memoryAlign = getLEB();
        customSection.tableSize = getLEB();
        customSection.tableAlign = getLEB();
      } else if (subsectionType === WASM_DYLINK_NEEDED) {
        customSection.neededDynlibs = getStringList();
      } else if (subsectionType === WASM_DYLINK_EXPORT_INFO) {
        var count = getLEB();
        while (count--) {
          var symname = getString();
          var flags2 = getLEB();
          if (flags2 & WASM_SYMBOL_TLS) {
            customSection.tlsExports.add(symname);
          }
        }
      } else if (subsectionType === WASM_DYLINK_IMPORT_INFO) {
        var count = getLEB();
        while (count--) {
          var modname = getString();
          var symname = getString();
          var flags2 = getLEB();
          if ((flags2 & WASM_SYMBOL_BINDING_MASK) == WASM_SYMBOL_BINDING_WEAK) {
            customSection.weakImports.add(symname);
          }
        }
      } else if (subsectionType === WASM_DYLINK_RUNTIME_PATH) {
        customSection.runtimePaths = getStringList();
      } else {
        offset += subsectionSize;
      }
    }
    return customSection;
  };
  var newDSO = (name2, handle2, syms) => {
    var dso = { refcount: Infinity, name: name2, exports: syms, global: true };
    LDSO.loadedLibsByName[name2] = dso;
    if (handle2 != void 0) {
      LDSO.loadedLibsByHandle[handle2] = dso;
    }
    return dso;
  };
  var LDSO = {
    loadedLibsByName: {},
    loadedLibsByHandle: {},
    init() {
      newDSO("__main__", 0, wasmImports);
    }
  };
  var alignMemory = (size, alignment) => Math.ceil(size / alignment) * alignment;
  var getMemory = (size) => {
    if (runtimeInitialized) {
      return _calloc(size, 1);
    }
    var ret = ___heap_base;
    var end = ret + alignMemory(size, 16);
    ___heap_base = end;
    var sbrk_ptr = _emscripten_get_sbrk_ptr();
    HEAPU32[sbrk_ptr >> 2] = end;
    return ret;
  };
  var isInternalSym = (symName) => [
    "memory",
    "__memory_base",
    "__table_base",
    "__stack_pointer",
    "__indirect_function_table",
    "__cpp_exception",
    "__c_longjmp",
    "__wasm_apply_data_relocs",
    "__dso_handle",
    "__tls_size",
    "__tls_align",
    "__set_stack_limits",
    "_emscripten_tls_init",
    "__wasm_init_tls",
    "__wasm_call_ctors",
    "__start_em_asm",
    "__stop_em_asm",
    "__start_em_js",
    "__stop_em_js"
  ].includes(symName) || symName.startsWith("__em_js__");
  var wasmTableMirror = [];
  var getWasmTableEntry = (funcPtr) => {
    var func3 = wasmTableMirror[funcPtr];
    if (!func3) {
      wasmTableMirror[funcPtr] = func3 = wasmTable.get(funcPtr);
    }
    return func3;
  };
  var updateTableMap = (offset, count) => {
    if (functionsInTableMap) {
      for (var i = offset; i < offset + count; i++) {
        var item = getWasmTableEntry(i);
        if (item) {
          functionsInTableMap.set(item, i);
        }
      }
    }
  };
  var functionsInTableMap;
  var getFunctionAddress = (func3) => {
    if (!functionsInTableMap) {
      functionsInTableMap = /* @__PURE__ */ new WeakMap();
      updateTableMap(0, wasmTable.length);
    }
    return functionsInTableMap.get(func3) || 0;
  };
  var freeTableIndexes = [];
  var getEmptyTableSlot = () => {
    if (freeTableIndexes.length) {
      return freeTableIndexes.pop();
    }
    return wasmTable["grow"](1);
  };
  var setWasmTableEntry = (idx, func3) => {
    wasmTable.set(idx, func3);
    wasmTableMirror[idx] = wasmTable.get(idx);
  };
  var uleb128EncodeWithLen = (arr) => {
    const n2 = arr.length;
    return [n2 % 128 | 128, n2 >> 7, ...arr];
  };
  var wasmTypeCodes = { i: 127, p: 127, j: 126, f: 125, d: 124, e: 111 };
  var generateTypePack = (types) => uleb128EncodeWithLen(
    Array.from(types, (type) => {
      var code = wasmTypeCodes[type];
      return code;
    })
  );
  var convertJsFunctionToWasm = (func3, sig2) => {
    var bytes = Uint8Array.of(
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      ...uleb128EncodeWithLen([
        1,
        96,
        ...generateTypePack(sig2.slice(1)),
        ...generateTypePack(sig2[0] === "v" ? "" : sig2[0])
      ]),
      2,
      7,
      1,
      1,
      101,
      1,
      102,
      0,
      0,
      7,
      5,
      1,
      1,
      102,
      0,
      0
    );
    var module2 = new WebAssembly.Module(bytes);
    var instance2 = new WebAssembly.Instance(module2, { e: { f: func3 } });
    var wrappedFunc = instance2.exports["f"];
    return wrappedFunc;
  };
  var addFunction = (func3, sig2) => {
    var rtn = getFunctionAddress(func3);
    if (rtn) {
      return rtn;
    }
    var ret = getEmptyTableSlot();
    try {
      setWasmTableEntry(ret, func3);
    } catch (err2) {
      if (!(err2 instanceof TypeError)) {
        throw err2;
      }
      var wrapped = convertJsFunctionToWasm(func3, sig2);
      setWasmTableEntry(ret, wrapped);
    }
    functionsInTableMap.set(func3, ret);
    return ret;
  };
  var updateGOT = (exports, replace) => {
    for (var symName in exports) {
      if (isInternalSym(symName)) {
        continue;
      }
      var value = exports[symName];
      var existingEntry = GOT[symName] && GOT[symName].value != -1;
      if (replace || !existingEntry) {
        var newValue;
        if (typeof value == "function") {
          newValue = addFunction(value);
        } else if (typeof value == "number") {
          newValue = value;
        } else {
          continue;
        }
        GOT[symName] ??= new WebAssembly.Global({
          value: "i32",
          mutable: true
        });
        GOT[symName].value = newValue;
      }
    }
  };
  var isImmutableGlobal = (val) => {
    if (val instanceof WebAssembly.Global) {
      try {
        val.value = val.value;
      } catch {
        return true;
      }
    }
    return false;
  };
  var relocateExports = (exports, memoryBase2 = 0) => {
    function relocateExport(name2, value) {
      if (isImmutableGlobal(value)) {
        return value.value + memoryBase2;
      }
      return value;
    }
    var relocated = {};
    for (var e in exports) {
      relocated[e] = relocateExport(e, exports[e]);
    }
    return relocated;
  };
  var isSymbolDefined = (symName) => {
    var existing = wasmImports[symName];
    if (!existing || existing.stub) {
      return false;
    }
    if (symName in asyncifyStubs && !asyncifyStubs[symName]) {
      return false;
    }
    return true;
  };
  var createNamedFunction = (name2, func3) => Object.defineProperty(func3, "name", { value: name2 });
  var stackSave = () => _emscripten_stack_get_current();
  var stackRestore = (val) => __emscripten_stack_restore(val);
  var createInvokeFunction = (sig2) => (ptr, ...args2) => {
    var sp = stackSave();
    try {
      return dynCall(sig2, ptr, args2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
      if (sig2[0] == "j") return 0n;
    }
  };
  var resolveGlobalSymbol = (symName, direct = false) => {
    var sym;
    if (isSymbolDefined(symName)) {
      sym = wasmImports[symName];
    } else if (symName.startsWith("invoke_")) {
      sym = wasmImports[symName] = createNamedFunction(
        symName,
        createInvokeFunction(symName.split("_")[1])
      );
    }
    return { sym, name: symName };
  };
  var onPostCtors = [];
  var addOnPostCtor = (cb) => onPostCtors.push(cb);
  var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) => ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : "";
  var loadWebAssemblyModule = (binary, flags, libName, localScope, handle) => {
    var metadata = getDylinkMetadata(binary);
    function loadModule() {
      var memAlign = Math.pow(2, metadata.memoryAlign);
      var memoryBase = metadata.memorySize ? alignMemory(
        getMemory(metadata.memorySize + memAlign),
        memAlign
      ) : 0;
      var tableBase = metadata.tableSize ? wasmTable.length : 0;
      if (handle) {
        HEAP8[handle + 8] = 1;
        HEAPU32[handle + 12 >> 2] = memoryBase;
        HEAP32[handle + 16 >> 2] = metadata.memorySize;
        HEAPU32[handle + 20 >> 2] = tableBase;
        HEAP32[handle + 24 >> 2] = metadata.tableSize;
      }
      if (metadata.tableSize) {
        wasmTable.grow(metadata.tableSize);
      }
      var moduleExports;
      function resolveSymbol(sym) {
        var resolved = resolveGlobalSymbol(sym).sym;
        if (!resolved && localScope) {
          resolved = localScope[sym];
        }
        if (!resolved) {
          resolved = moduleExports[sym];
        }
        return resolved;
      }
      var proxyHandler = {
        get(stubs, prop) {
          switch (prop) {
            case "__memory_base":
              return memoryBase;
            case "__table_base":
              return tableBase;
          }
          if (prop in wasmImports && !wasmImports[prop].stub) {
            var res = wasmImports[prop];
            if (res.orig) {
              res = res.orig;
            }
            return res;
          }
          if (!(prop in stubs)) {
            var resolved;
            stubs[prop] = (...args2) => {
              resolved ||= resolveSymbol(prop);
              return resolved(...args2);
            };
          }
          return stubs[prop];
        }
      };
      var proxy = new Proxy({}, proxyHandler);
      currentModuleWeakSymbols = metadata.weakImports;
      var info = {
        "GOT.mem": new Proxy({}, GOTHandler),
        "GOT.func": new Proxy({}, GOTHandler),
        env: proxy,
        wasi_snapshot_preview1: proxy
      };
      function postInstantiation(module, instance) {
        updateTableMap(tableBase, metadata.tableSize);
        moduleExports = relocateExports(instance.exports, memoryBase);
        updateGOT(moduleExports);
        moduleExports = Asyncify.instrumentWasmExports(moduleExports);
        if (!flags.allowUndefined) {
          reportUndefinedSymbols();
        }
        function addEmAsm(addr, body) {
          var args = [];
          for (var arity = 0; ; arity++) {
            var argName = "$" + arity;
            if (!body.includes(argName)) break;
            args.push(argName);
          }
          args = args.join(",");
          var func = `(${args}) => { ${body} };`;
          ASM_CONSTS[start] = eval(func);
        }
        if ("__start_em_asm" in moduleExports) {
          var start = moduleExports["__start_em_asm"];
          var stop = moduleExports["__stop_em_asm"];
          while (start < stop) {
            var jsString = UTF8ToString(start);
            addEmAsm(start, jsString);
            start = HEAPU8.indexOf(0, start) + 1;
          }
        }
        function addEmJs(name, cSig, body) {
          var jsArgs = [];
          cSig = cSig.slice(1, -1);
          if (cSig != "void") {
            cSig = cSig.split(",");
            for (var arg of cSig) {
              var jsArg = arg.split(" ").pop();
              jsArgs.push(jsArg.replace("*", ""));
            }
          }
          var func = `(${jsArgs}) => ${body};`;
          moduleExports[name] = eval(func);
        }
        for (var name in moduleExports) {
          if (name.startsWith("__em_js__")) {
            var start = moduleExports[name];
            var jsString = UTF8ToString(start);
            var [sig, body] = jsString.split("<::>");
            addEmJs(name.replace("__em_js__", ""), sig, body);
            delete moduleExports[name];
          }
        }
        var applyRelocs = moduleExports["__wasm_apply_data_relocs"];
        if (applyRelocs) {
          if (runtimeInitialized) {
            applyRelocs();
          } else {
            __RELOC_FUNCS__.push(applyRelocs);
          }
        }
        var init = moduleExports["__wasm_call_ctors"];
        if (init) {
          if (runtimeInitialized) {
            init();
          } else {
            addOnPostCtor(init);
          }
        }
        return moduleExports;
      }
      if (flags.loadAsync) {
        return (async () => {
          var instance2;
          if (binary instanceof WebAssembly.Module) {
            instance2 = new WebAssembly.Instance(binary, info);
          } else {
            ({ module: binary, instance: instance2 } = await WebAssembly.instantiate(binary, info));
          }
          return postInstantiation(binary, instance2);
        })();
      }
      var module = binary instanceof WebAssembly.Module ? binary : new WebAssembly.Module(binary);
      var instance = new WebAssembly.Instance(module, info);
      return postInstantiation(module, instance);
    }
    flags = {
      ...flags,
      rpath: { parentLibPath: libName, paths: metadata.runtimePaths }
    };
    if (flags.loadAsync) {
      return metadata.neededDynlibs.reduce(
        (chain, dynNeeded) => chain.then(
          () => loadDynamicLibrary(dynNeeded, flags, localScope)
        ),
        Promise.resolve()
      ).then(loadModule);
    }
    for (var needed of metadata.neededDynlibs) {
      loadDynamicLibrary(needed, flags, localScope);
    }
    return loadModule();
  };
  var mergeLibSymbols = (exports, libName2) => {
    registerDynCallSymbols(exports);
    for (var [sym, exp] of Object.entries(exports)) {
      const setImport = (target) => {
        if (target in asyncifyStubs) {
          asyncifyStubs[target] = exp;
        }
        if (!isSymbolDefined(target)) {
          wasmImports[target] = exp;
        }
      };
      setImport(sym);
      const main_alias = "__main_argc_argv";
      if (sym == "main") {
        setImport(main_alias);
      }
      if (sym == main_alias) {
        setImport("main");
      }
    }
  };
  var asyncLoad = async (url) => {
    var arrayBuffer = await readAsync(url);
    return new Uint8Array(arrayBuffer);
  };
  var preloadPlugins = [];
  var registerWasmPlugin = () => {
    var wasmPlugin = {
      promiseChainEnd: Promise.resolve(),
      canHandle: (name2) => !Module["noWasmDecoding"] && name2.endsWith(".so"),
      handle: async (byteArray, name2) => wasmPlugin.promiseChainEnd = wasmPlugin.promiseChainEnd.then(
        async () => {
          try {
            var exports = await loadWebAssemblyModule(
              byteArray,
              { loadAsync: true, nodelete: true },
              name2,
              {}
            );
          } catch (error) {
            throw new Error(
              `failed to instantiate wasm: ${name2}: ${error}`
            );
          }
          preloadedWasm[name2] = exports;
          return byteArray;
        }
      )
    };
    preloadPlugins.push(wasmPlugin);
  };
  var preloadedWasm = {};
  var PATH = {
    isAbs: (path) => path.charAt(0) === "/",
    splitPath: (filename) => {
      var splitPathRe = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
      return splitPathRe.exec(filename).slice(1);
    },
    normalizeArray: (parts, allowAboveRoot) => {
      var up = 0;
      for (var i = parts.length - 1; i >= 0; i--) {
        var last = parts[i];
        if (last === ".") {
          parts.splice(i, 1);
        } else if (last === "..") {
          parts.splice(i, 1);
          up++;
        } else if (up) {
          parts.splice(i, 1);
          up--;
        }
      }
      if (allowAboveRoot) {
        for (; up; up--) {
          parts.unshift("..");
        }
      }
      return parts;
    },
    normalize: (path) => {
      var isAbsolute = PATH.isAbs(path), trailingSlash = path.slice(-1) === "/";
      path = PATH.normalizeArray(
        path.split("/").filter((p) => !!p),
        !isAbsolute
      ).join("/");
      if (!path && !isAbsolute) {
        path = ".";
      }
      if (path && trailingSlash) {
        path += "/";
      }
      return (isAbsolute ? "/" : "") + path;
    },
    dirname: (path) => {
      var result = PATH.splitPath(path), root = result[0], dir = result[1];
      if (!root && !dir) {
        return ".";
      }
      if (dir) {
        dir = dir.slice(0, -1);
      }
      return root + dir;
    },
    basename: (path) => path && path.match(/([^\/]+|\/)\/*$/)[1],
    join: (...paths) => PATH.normalize(paths.join("/")),
    join2: (l2, r) => PATH.normalize(l2 + "/" + r)
  };
  var replaceORIGIN = (parentLibName, rpath) => {
    if (rpath.startsWith("$ORIGIN")) {
      var origin = PATH.dirname(parentLibName);
      return rpath.replace("$ORIGIN", origin);
    }
    return rpath;
  };
  var withStackSave = (f2) => {
    var stack = stackSave();
    var ret = f2();
    stackRestore(stack);
    return ret;
  };
  var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
  var lengthBytesUTF8 = (str) => {
    var len = 0;
    for (var i = 0; i < str.length; ++i) {
      var c4 = str.charCodeAt(i);
      if (c4 <= 127) {
        len++;
      } else if (c4 <= 2047) {
        len += 2;
      } else if (c4 >= 55296 && c4 <= 57343) {
        len += 4;
        ++i;
      } else {
        len += 3;
      }
    }
    return len;
  };
  var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
    if (!(maxBytesToWrite > 0)) return 0;
    var startIdx = outIdx;
    var endIdx = outIdx + maxBytesToWrite - 1;
    for (var i = 0; i < str.length; ++i) {
      var u2 = str.codePointAt(i);
      if (u2 <= 127) {
        if (outIdx >= endIdx) break;
        heap[outIdx++] = u2;
      } else if (u2 <= 2047) {
        if (outIdx + 1 >= endIdx) break;
        heap[outIdx++] = 192 | u2 >> 6;
        heap[outIdx++] = 128 | u2 & 63;
      } else if (u2 <= 65535) {
        if (outIdx + 2 >= endIdx) break;
        heap[outIdx++] = 224 | u2 >> 12;
        heap[outIdx++] = 128 | u2 >> 6 & 63;
        heap[outIdx++] = 128 | u2 & 63;
      } else {
        if (outIdx + 3 >= endIdx) break;
        heap[outIdx++] = 240 | u2 >> 18;
        heap[outIdx++] = 128 | u2 >> 12 & 63;
        heap[outIdx++] = 128 | u2 >> 6 & 63;
        heap[outIdx++] = 128 | u2 & 63;
        i++;
      }
    }
    heap[outIdx] = 0;
    return outIdx - startIdx;
  };
  var stringToUTF8 = (str, outPtr, maxBytesToWrite) => stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
  var stringToUTF8OnStack = (str) => {
    var size = lengthBytesUTF8(str) + 1;
    var ret = stackAlloc(size);
    stringToUTF8(str, ret, size);
    return ret;
  };
  var initRandomFill = () => (view) => crypto.getRandomValues(view);
  var randomFill = (view) => {
    (randomFill = initRandomFill())(view);
  };
  var PATH_FS = {
    resolve: (...args2) => {
      var resolvedPath = "", resolvedAbsolute = false;
      for (var i = args2.length - 1; i >= -1 && !resolvedAbsolute; i--) {
        var path = i >= 0 ? args2[i] : FS.cwd();
        if (typeof path != "string") {
          throw new TypeError(
            "Arguments to path.resolve must be strings"
          );
        } else if (!path) {
          return "";
        }
        resolvedPath = path + "/" + resolvedPath;
        resolvedAbsolute = PATH.isAbs(path);
      }
      resolvedPath = PATH.normalizeArray(
        resolvedPath.split("/").filter((p) => !!p),
        !resolvedAbsolute
      ).join("/");
      return (resolvedAbsolute ? "/" : "") + resolvedPath || ".";
    },
    relative: (from, to) => {
      from = PATH_FS.resolve(from).slice(1);
      to = PATH_FS.resolve(to).slice(1);
      function trim(arr) {
        var start3 = 0;
        for (; start3 < arr.length; start3++) {
          if (arr[start3] !== "") break;
        }
        var end = arr.length - 1;
        for (; end >= 0; end--) {
          if (arr[end] !== "") break;
        }
        if (start3 > end) return [];
        return arr.slice(start3, end - start3 + 1);
      }
      var fromParts = trim(from.split("/"));
      var toParts = trim(to.split("/"));
      var length = Math.min(fromParts.length, toParts.length);
      var samePartsLength = length;
      for (var i = 0; i < length; i++) {
        if (fromParts[i] !== toParts[i]) {
          samePartsLength = i;
          break;
        }
      }
      var outputParts = [];
      for (var i = samePartsLength; i < fromParts.length; i++) {
        outputParts.push("..");
      }
      outputParts = outputParts.concat(toParts.slice(samePartsLength));
      return outputParts.join("/");
    }
  };
  var FS_stdin_getChar_buffer = [];
  var intArrayFromString = (stringy, dontAddNull, length) => {
    var len = length > 0 ? length : lengthBytesUTF8(stringy) + 1;
    var u8array = new Array(len);
    var numBytesWritten = stringToUTF8Array(
      stringy,
      u8array,
      0,
      u8array.length
    );
    if (dontAddNull) u8array.length = numBytesWritten;
    return u8array;
  };
  var FS_stdin_getChar = () => {
    if (!FS_stdin_getChar_buffer.length) {
      var result = null;
      if (globalThis.window?.prompt) {
        result = window.prompt("Input: ");
        if (result !== null) {
          result += "\n";
        }
      } else {
      }
      if (!result) {
        return null;
      }
      FS_stdin_getChar_buffer = intArrayFromString(result, true);
    }
    return FS_stdin_getChar_buffer.shift();
  };
  var TTY = {
    ttys: [],
    init() {
    },
    shutdown() {
    },
    register(dev, ops) {
      TTY.ttys[dev] = { input: [], output: [], ops };
      FS.registerDevice(dev, TTY.stream_ops);
    },
    stream_ops: {
      open(stream) {
        var tty = TTY.ttys[stream.node.rdev];
        if (!tty) {
          throw new FS.ErrnoError(43);
        }
        stream.tty = tty;
        stream.seekable = false;
      },
      close(stream) {
        stream.tty.ops.fsync(stream.tty);
      },
      fsync(stream) {
        stream.tty.ops.fsync(stream.tty);
      },
      read(stream, buffer, offset, length, pos) {
        if (!stream.tty || !stream.tty.ops.get_char) {
          throw new FS.ErrnoError(60);
        }
        var bytesRead = 0;
        for (var i = 0; i < length; i++) {
          var result;
          try {
            result = stream.tty.ops.get_char(stream.tty);
          } catch (e) {
            throw new FS.ErrnoError(29);
          }
          if (result === void 0 && bytesRead === 0) {
            throw new FS.ErrnoError(6);
          }
          if (result === null || result === void 0) break;
          bytesRead++;
          buffer[offset + i] = result;
        }
        if (bytesRead) {
          stream.node.atime = Date.now();
        }
        return bytesRead;
      },
      write(stream, buffer, offset, length, pos) {
        if (!stream.tty || !stream.tty.ops.put_char) {
          throw new FS.ErrnoError(60);
        }
        try {
          for (var i = 0; i < length; i++) {
            stream.tty.ops.put_char(stream.tty, buffer[offset + i]);
          }
        } catch (e) {
          throw new FS.ErrnoError(29);
        }
        if (length) {
          stream.node.mtime = stream.node.ctime = Date.now();
        }
        return i;
      }
    },
    default_tty_ops: {
      get_char(tty) {
        return FS_stdin_getChar();
      },
      put_char(tty, val) {
        if (val === null || val === 10) {
          out(UTF8ArrayToString(tty.output));
          tty.output = [];
        } else {
          if (val != 0) tty.output.push(val);
        }
      },
      fsync(tty) {
        if (tty.output?.length > 0) {
          out(UTF8ArrayToString(tty.output));
          tty.output = [];
        }
      },
      ioctl_tcgets(tty) {
        return {
          c_iflag: 25856,
          c_oflag: 5,
          c_cflag: 191,
          c_lflag: 35387,
          c_cc: [
            3,
            28,
            127,
            21,
            4,
            0,
            1,
            0,
            17,
            19,
            26,
            0,
            18,
            15,
            23,
            22,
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
            0
          ]
        };
      },
      ioctl_tcsets(tty, optional_actions, data2) {
        return 0;
      },
      ioctl_tiocgwinsz(tty) {
        return [24, 80];
      }
    },
    default_tty1_ops: {
      put_char(tty, val) {
        if (val === null || val === 10) {
          err(UTF8ArrayToString(tty.output));
          tty.output = [];
        } else {
          if (val != 0) tty.output.push(val);
        }
      },
      fsync(tty) {
        if (tty.output?.length > 0) {
          err(UTF8ArrayToString(tty.output));
          tty.output = [];
        }
      }
    }
  };
  var zeroMemory = (ptr, size) => HEAPU8.fill(0, ptr, ptr + size);
  var mmapAlloc = (size) => {
    size = alignMemory(size, 65536);
    var ptr = _emscripten_builtin_memalign(65536, size);
    if (ptr) zeroMemory(ptr, size);
    return ptr;
  };
  var MEMFS = {
    ops_table: null,
    mount(mount) {
      return MEMFS.createNode(null, "/", 16895, 0);
    },
    createNode(parent, name2, mode, dev) {
      if (FS.isBlkdev(mode) || FS.isFIFO(mode)) {
        throw new FS.ErrnoError(63);
      }
      MEMFS.ops_table ||= {
        dir: {
          node: {
            getattr: MEMFS.node_ops.getattr,
            setattr: MEMFS.node_ops.setattr,
            lookup: MEMFS.node_ops.lookup,
            mknod: MEMFS.node_ops.mknod,
            rename: MEMFS.node_ops.rename,
            unlink: MEMFS.node_ops.unlink,
            rmdir: MEMFS.node_ops.rmdir,
            readdir: MEMFS.node_ops.readdir,
            symlink: MEMFS.node_ops.symlink
          },
          stream: { llseek: MEMFS.stream_ops.llseek }
        },
        file: {
          node: {
            getattr: MEMFS.node_ops.getattr,
            setattr: MEMFS.node_ops.setattr
          },
          stream: {
            llseek: MEMFS.stream_ops.llseek,
            read: MEMFS.stream_ops.read,
            write: MEMFS.stream_ops.write,
            mmap: MEMFS.stream_ops.mmap,
            msync: MEMFS.stream_ops.msync
          }
        },
        link: {
          node: {
            getattr: MEMFS.node_ops.getattr,
            setattr: MEMFS.node_ops.setattr,
            readlink: MEMFS.node_ops.readlink
          },
          stream: {}
        },
        chrdev: {
          node: {
            getattr: MEMFS.node_ops.getattr,
            setattr: MEMFS.node_ops.setattr
          },
          stream: FS.chrdev_stream_ops
        }
      };
      var node = FS.createNode(parent, name2, mode, dev);
      if (FS.isDir(node.mode)) {
        node.node_ops = MEMFS.ops_table.dir.node;
        node.stream_ops = MEMFS.ops_table.dir.stream;
        node.contents = {};
      } else if (FS.isFile(node.mode)) {
        node.node_ops = MEMFS.ops_table.file.node;
        node.stream_ops = MEMFS.ops_table.file.stream;
        node.usedBytes = 0;
        node.contents = null;
      } else if (FS.isLink(node.mode)) {
        node.node_ops = MEMFS.ops_table.link.node;
        node.stream_ops = MEMFS.ops_table.link.stream;
      } else if (FS.isChrdev(node.mode)) {
        node.node_ops = MEMFS.ops_table.chrdev.node;
        node.stream_ops = MEMFS.ops_table.chrdev.stream;
      }
      node.atime = node.mtime = node.ctime = Date.now();
      if (parent) {
        parent.contents[name2] = node;
        parent.atime = parent.mtime = parent.ctime = node.atime;
      }
      return node;
    },
    getFileDataAsTypedArray(node) {
      if (!node.contents) return new Uint8Array(0);
      if (node.contents.subarray)
        return node.contents.subarray(0, node.usedBytes);
      return new Uint8Array(node.contents);
    },
    expandFileStorage(node, newCapacity) {
      var prevCapacity = node.contents ? node.contents.length : 0;
      if (prevCapacity >= newCapacity) return;
      var CAPACITY_DOUBLING_MAX = 1024 * 1024;
      newCapacity = Math.max(
        newCapacity,
        prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125) >>> 0
      );
      if (prevCapacity != 0) newCapacity = Math.max(newCapacity, 256);
      var oldContents = node.contents;
      node.contents = new Uint8Array(newCapacity);
      if (node.usedBytes > 0)
        node.contents.set(oldContents.subarray(0, node.usedBytes), 0);
    },
    resizeFileStorage(node, newSize) {
      if (node.usedBytes == newSize) return;
      if (newSize == 0) {
        node.contents = null;
        node.usedBytes = 0;
      } else {
        var oldContents = node.contents;
        node.contents = new Uint8Array(newSize);
        if (oldContents) {
          node.contents.set(
            oldContents.subarray(
              0,
              Math.min(newSize, node.usedBytes)
            )
          );
        }
        node.usedBytes = newSize;
      }
    },
    node_ops: {
      getattr(node) {
        var attr = {};
        attr.dev = FS.isChrdev(node.mode) ? node.id : 1;
        attr.ino = node.id;
        attr.mode = node.mode;
        attr.nlink = 1;
        attr.uid = 0;
        attr.gid = 0;
        attr.rdev = node.rdev;
        if (FS.isDir(node.mode)) {
          attr.size = 4096;
        } else if (FS.isFile(node.mode)) {
          attr.size = node.usedBytes;
        } else if (FS.isLink(node.mode)) {
          attr.size = node.link.length;
        } else {
          attr.size = 0;
        }
        attr.atime = new Date(node.atime);
        attr.mtime = new Date(node.mtime);
        attr.ctime = new Date(node.ctime);
        attr.blksize = 4096;
        attr.blocks = Math.ceil(attr.size / attr.blksize);
        return attr;
      },
      setattr(node, attr) {
        for (const key of ["mode", "atime", "mtime", "ctime"]) {
          if (attr[key] != null) {
            node[key] = attr[key];
          }
        }
        if (attr.size !== void 0) {
          MEMFS.resizeFileStorage(node, attr.size);
        }
      },
      lookup(parent, name2) {
        if (!MEMFS.doesNotExistError) {
          MEMFS.doesNotExistError = new FS.ErrnoError(44);
          MEMFS.doesNotExistError.stack = "<generic error, no stack>";
        }
        throw MEMFS.doesNotExistError;
      },
      mknod(parent, name2, mode, dev) {
        return MEMFS.createNode(parent, name2, mode, dev);
      },
      rename(old_node, new_dir, new_name) {
        var new_node;
        try {
          new_node = FS.lookupNode(new_dir, new_name);
        } catch (e) {
        }
        if (new_node) {
          if (FS.isDir(old_node.mode)) {
            for (var i in new_node.contents) {
              throw new FS.ErrnoError(55);
            }
          }
          FS.hashRemoveNode(new_node);
        }
        delete old_node.parent.contents[old_node.name];
        new_dir.contents[new_name] = old_node;
        old_node.name = new_name;
        new_dir.ctime = new_dir.mtime = old_node.parent.ctime = old_node.parent.mtime = Date.now();
      },
      unlink(parent, name2) {
        delete parent.contents[name2];
        parent.ctime = parent.mtime = Date.now();
      },
      rmdir(parent, name2) {
        var node = FS.lookupNode(parent, name2);
        for (var i in node.contents) {
          throw new FS.ErrnoError(55);
        }
        delete parent.contents[name2];
        parent.ctime = parent.mtime = Date.now();
      },
      readdir(node) {
        return [".", "..", ...Object.keys(node.contents)];
      },
      symlink(parent, newname, oldpath) {
        var node = MEMFS.createNode(parent, newname, 511 | 40960, 0);
        node.link = oldpath;
        return node;
      },
      readlink(node) {
        if (!FS.isLink(node.mode)) {
          throw new FS.ErrnoError(28);
        }
        return node.link;
      }
    },
    stream_ops: {
      read(stream, buffer, offset, length, position) {
        var contents = stream.node.contents;
        if (position >= stream.node.usedBytes) return 0;
        var size = Math.min(stream.node.usedBytes - position, length);
        if (size > 8 && contents.subarray) {
          buffer.set(
            contents.subarray(position, position + size),
            offset
          );
        } else {
          for (var i = 0; i < size; i++)
            buffer[offset + i] = contents[position + i];
        }
        return size;
      },
      write(stream, buffer, offset, length, position, canOwn) {
        if (buffer.buffer === HEAP8.buffer) {
          canOwn = false;
        }
        if (!length) return 0;
        var node = stream.node;
        node.mtime = node.ctime = Date.now();
        if (buffer.subarray && (!node.contents || node.contents.subarray)) {
          if (canOwn) {
            node.contents = buffer.subarray(
              offset,
              offset + length
            );
            node.usedBytes = length;
            return length;
          } else if (node.usedBytes === 0 && position === 0) {
            node.contents = buffer.slice(offset, offset + length);
            node.usedBytes = length;
            return length;
          } else if (position + length <= node.usedBytes) {
            node.contents.set(
              buffer.subarray(offset, offset + length),
              position
            );
            return length;
          }
        }
        MEMFS.expandFileStorage(node, position + length);
        if (node.contents.subarray && buffer.subarray) {
          node.contents.set(
            buffer.subarray(offset, offset + length),
            position
          );
        } else {
          for (var i = 0; i < length; i++) {
            node.contents[position + i] = buffer[offset + i];
          }
        }
        node.usedBytes = Math.max(node.usedBytes, position + length);
        return length;
      },
      llseek(stream, offset, whence) {
        var position = offset;
        if (whence === 1) {
          position += stream.position;
        } else if (whence === 2) {
          if (FS.isFile(stream.node.mode)) {
            position += stream.node.usedBytes;
          }
        }
        if (position < 0) {
          throw new FS.ErrnoError(28);
        }
        return position;
      },
      mmap(stream, length, position, prot, flags2) {
        if (!FS.isFile(stream.node.mode)) {
          throw new FS.ErrnoError(43);
        }
        var ptr;
        var allocated;
        var contents = stream.node.contents;
        if (!(flags2 & 2) && contents && contents.buffer === HEAP8.buffer) {
          allocated = false;
          ptr = contents.byteOffset;
        } else {
          allocated = true;
          ptr = mmapAlloc(length);
          if (!ptr) {
            throw new FS.ErrnoError(48);
          }
          if (contents) {
            if (position > 0 || position + length < contents.length) {
              if (contents.subarray) {
                contents = contents.subarray(
                  position,
                  position + length
                );
              } else {
                contents = Array.prototype.slice.call(
                  contents,
                  position,
                  position + length
                );
              }
            }
            HEAP8.set(contents, ptr);
          }
        }
        return { ptr, allocated };
      },
      msync(stream, buffer, offset, length, mmapFlags) {
        MEMFS.stream_ops.write(
          stream,
          buffer,
          0,
          length,
          offset,
          false
        );
        return 0;
      }
    }
  };
  var FS_modeStringToFlags = (str) => {
    var flagModes = {
      r: 0,
      "r+": 2,
      w: 512 | 64 | 1,
      "w+": 512 | 64 | 2,
      a: 1024 | 64 | 1,
      "a+": 1024 | 64 | 2
    };
    var flags2 = flagModes[str];
    if (typeof flags2 == "undefined") {
      throw new Error(`Unknown file open mode: ${str}`);
    }
    return flags2;
  };
  var FS_getMode = (canRead, canWrite) => {
    var mode = 0;
    if (canRead) mode |= 292 | 73;
    if (canWrite) mode |= 146;
    return mode;
  };
  var ERRNO_CODES = {
    EPERM: 63,
    ENOENT: 44,
    ESRCH: 71,
    EINTR: 27,
    EIO: 29,
    ENXIO: 60,
    E2BIG: 1,
    ENOEXEC: 45,
    EBADF: 8,
    ECHILD: 12,
    EAGAIN: 6,
    EWOULDBLOCK: 6,
    ENOMEM: 48,
    EACCES: 2,
    EFAULT: 21,
    ENOTBLK: 105,
    EBUSY: 10,
    EEXIST: 20,
    EXDEV: 75,
    ENODEV: 43,
    ENOTDIR: 54,
    EISDIR: 31,
    EINVAL: 28,
    ENFILE: 41,
    EMFILE: 33,
    ENOTTY: 59,
    ETXTBSY: 74,
    EFBIG: 22,
    ENOSPC: 51,
    ESPIPE: 70,
    EROFS: 69,
    EMLINK: 34,
    EPIPE: 64,
    EDOM: 18,
    ERANGE: 68,
    ENOMSG: 49,
    EIDRM: 24,
    ECHRNG: 106,
    EL2NSYNC: 156,
    EL3HLT: 107,
    EL3RST: 108,
    ELNRNG: 109,
    EUNATCH: 110,
    ENOCSI: 111,
    EL2HLT: 112,
    EDEADLK: 16,
    ENOLCK: 46,
    EBADE: 113,
    EBADR: 114,
    EXFULL: 115,
    ENOANO: 104,
    EBADRQC: 103,
    EBADSLT: 102,
    EDEADLOCK: 16,
    EBFONT: 101,
    ENOSTR: 100,
    ENODATA: 116,
    ETIME: 117,
    ENOSR: 118,
    ENONET: 119,
    ENOPKG: 120,
    EREMOTE: 121,
    ENOLINK: 47,
    EADV: 122,
    ESRMNT: 123,
    ECOMM: 124,
    EPROTO: 65,
    EMULTIHOP: 36,
    EDOTDOT: 125,
    EBADMSG: 9,
    ENOTUNIQ: 126,
    EBADFD: 127,
    EREMCHG: 128,
    ELIBACC: 129,
    ELIBBAD: 130,
    ELIBSCN: 131,
    ELIBMAX: 132,
    ELIBEXEC: 133,
    ENOSYS: 52,
    ENOTEMPTY: 55,
    ENAMETOOLONG: 37,
    ELOOP: 32,
    EOPNOTSUPP: 138,
    EPFNOSUPPORT: 139,
    ECONNRESET: 15,
    ENOBUFS: 42,
    EAFNOSUPPORT: 5,
    EPROTOTYPE: 67,
    ENOTSOCK: 57,
    ENOPROTOOPT: 50,
    ESHUTDOWN: 140,
    ECONNREFUSED: 14,
    EADDRINUSE: 3,
    ECONNABORTED: 13,
    ENETUNREACH: 40,
    ENETDOWN: 38,
    ETIMEDOUT: 73,
    EHOSTDOWN: 142,
    EHOSTUNREACH: 23,
    EINPROGRESS: 26,
    EALREADY: 7,
    EDESTADDRREQ: 17,
    EMSGSIZE: 35,
    EPROTONOSUPPORT: 66,
    ESOCKTNOSUPPORT: 137,
    EADDRNOTAVAIL: 4,
    ENETRESET: 39,
    EISCONN: 30,
    ENOTCONN: 53,
    ETOOMANYREFS: 141,
    EUSERS: 136,
    EDQUOT: 19,
    ESTALE: 72,
    ENOTSUP: 138,
    ENOMEDIUM: 148,
    EILSEQ: 25,
    EOVERFLOW: 61,
    ECANCELED: 11,
    ENOTRECOVERABLE: 56,
    EOWNERDEAD: 62,
    ESTRPIPE: 135
  };
  var PROXYFS = {
    mount(mount) {
      return PROXYFS.createNode(
        null,
        "/",
        mount.opts.fs.lstat(mount.opts.root).mode,
        0
      );
    },
    createNode(parent, name2, mode, dev) {
      if (!FS.isDir(mode) && !FS.isFile(mode) && !FS.isLink(mode)) {
        throw new FS.ErrnoError(ERRNO_CODES.EINVAL);
      }
      var node = FS.createNode(parent, name2, mode);
      node.node_ops = PROXYFS.node_ops;
      node.stream_ops = PROXYFS.stream_ops;
      return node;
    },
    realPath(node) {
      var parts = [];
      while (node.parent !== node) {
        parts.push(node.name);
        node = node.parent;
      }
      parts.push(node.mount.opts.root);
      parts.reverse();
      return PATH.join(...parts);
    },
    node_ops: {
      getattr(node) {
        var path = PROXYFS.realPath(node);
        var stat;
        try {
          stat = node.mount.opts.fs.lstat(path);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
        return {
          dev: stat.dev,
          ino: stat.ino,
          mode: stat.mode,
          nlink: stat.nlink,
          uid: stat.uid,
          gid: stat.gid,
          rdev: stat.rdev,
          size: stat.size,
          atime: stat.atime,
          mtime: stat.mtime,
          ctime: stat.ctime,
          blksize: stat.blksize,
          blocks: stat.blocks
        };
      },
      setattr(node, attr) {
        var path = PROXYFS.realPath(node);
        try {
          if (attr.mode !== void 0) {
            node.mount.opts.fs.chmod(path, attr.mode);
            node.mode = attr.mode;
          }
          if (attr.atime || attr.mtime) {
            var atime = new Date(attr.atime || attr.mtime);
            var mtime = new Date(attr.mtime || attr.atime);
            node.mount.opts.fs.utime(path, atime, mtime);
          }
          if (attr.size !== void 0) {
            node.mount.opts.fs.truncate(path, attr.size);
          }
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      lookup(parent, name2) {
        try {
          var path = PATH.join2(PROXYFS.realPath(parent), name2);
          var mode = parent.mount.opts.fs.lstat(path).mode;
          var node = PROXYFS.createNode(parent, name2, mode);
          return node;
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      mknod(parent, name2, mode, dev) {
        var node = PROXYFS.createNode(parent, name2, mode, dev);
        var path = PROXYFS.realPath(node);
        try {
          if (FS.isDir(node.mode)) {
            node.mount.opts.fs.mkdir(path, node.mode);
          } else {
            node.mount.opts.fs.writeFile(path, "", {
              mode: node.mode
            });
          }
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
        return node;
      },
      rename(oldNode, newDir, newName) {
        var oldPath = PROXYFS.realPath(oldNode);
        var newPath = PATH.join2(PROXYFS.realPath(newDir), newName);
        try {
          oldNode.mount.opts.fs.rename(oldPath, newPath);
          oldNode.name = newName;
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      unlink(parent, name2) {
        var path = PATH.join2(PROXYFS.realPath(parent), name2);
        try {
          parent.mount.opts.fs.unlink(path);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      rmdir(parent, name2) {
        var path = PATH.join2(PROXYFS.realPath(parent), name2);
        try {
          parent.mount.opts.fs.rmdir(path);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      readdir(node) {
        var path = PROXYFS.realPath(node);
        try {
          return node.mount.opts.fs.readdir(path);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      symlink(parent, newName, oldPath) {
        var newPath = PATH.join2(PROXYFS.realPath(parent), newName);
        try {
          parent.mount.opts.fs.symlink(oldPath, newPath);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      readlink(node) {
        var path = PROXYFS.realPath(node);
        try {
          return node.mount.opts.fs.readlink(path);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      }
    },
    stream_ops: {
      open(stream) {
        var path = PROXYFS.realPath(stream.node);
        try {
          stream.nfd = stream.node.mount.opts.fs.open(
            path,
            stream.flags
          );
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      close(stream) {
        try {
          stream.node.mount.opts.fs.close(stream.nfd);
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      read(stream, buffer, offset, length, position) {
        try {
          return stream.node.mount.opts.fs.read(
            stream.nfd,
            buffer,
            offset,
            length,
            position
          );
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      write(stream, buffer, offset, length, position) {
        try {
          return stream.node.mount.opts.fs.write(
            stream.nfd,
            buffer,
            offset,
            length,
            position
          );
        } catch (e) {
          if (!e.code) throw e;
          throw new FS.ErrnoError(ERRNO_CODES[e.code]);
        }
      },
      llseek(stream, offset, whence) {
        var position = offset;
        if (whence === 1) {
          position += stream.position;
        } else if (whence === 2) {
          if (FS.isFile(stream.node.mode)) {
            try {
              var stat = stream.node.node_ops.getattr(
                stream.node
              );
              position += stat.size;
            } catch (e) {
              throw new FS.ErrnoError(ERRNO_CODES[e.code]);
            }
          }
        }
        if (position < 0) {
          throw new FS.ErrnoError(ERRNO_CODES.EINVAL);
        }
        return position;
      }
    }
  };
  var FS_createDataFile = (...args2) => FS.createDataFile(...args2);
  var getUniqueRunDependency = (id) => id;
  var FS_handledByPreloadPlugin = async (byteArray, fullname) => {
    if (typeof Browser != "undefined") Browser.init();
    for (var plugin of preloadPlugins) {
      if (plugin["canHandle"](fullname)) {
        return plugin["handle"](byteArray, fullname);
      }
    }
    return byteArray;
  };
  var FS_preloadFile = async (parent, name2, url, canRead, canWrite, dontCreateFile, canOwn, preFinish) => {
    var fullname = name2 ? PATH_FS.resolve(PATH.join2(parent, name2)) : parent;
    var dep = getUniqueRunDependency(`cp ${fullname}`);
    addRunDependency(dep);
    try {
      var byteArray = url;
      if (typeof url == "string") {
        byteArray = await asyncLoad(url);
      }
      byteArray = await FS_handledByPreloadPlugin(byteArray, fullname);
      preFinish?.();
      if (!dontCreateFile) {
        FS_createDataFile(
          parent,
          name2,
          byteArray,
          canRead,
          canWrite,
          canOwn
        );
      }
    } finally {
      removeRunDependency(dep);
    }
  };
  var FS_createPreloadedFile = (parent, name2, url, canRead, canWrite, onload, onerror, dontCreateFile, canOwn, preFinish) => {
    FS_preloadFile(
      parent,
      name2,
      url,
      canRead,
      canWrite,
      dontCreateFile,
      canOwn,
      preFinish
    ).then(onload).catch(onerror);
  };
  var FS = {
    root: null,
    mounts: [],
    devices: {},
    streams: [],
    nextInode: 1,
    nameTable: null,
    currentPath: "/",
    initialized: false,
    ignorePermissions: true,
    filesystems: null,
    syncFSRequests: 0,
    readFiles: {},
    ErrnoError: class {
      name = "ErrnoError";
      constructor(errno) {
        this.errno = errno;
      }
    },
    FSStream: class {
      shared = {};
      get object() {
        return this.node;
      }
      set object(val) {
        this.node = val;
      }
      get isRead() {
        return (this.flags & 2097155) !== 1;
      }
      get isWrite() {
        return (this.flags & 2097155) !== 0;
      }
      get isAppend() {
        return this.flags & 1024;
      }
      get flags() {
        return this.shared.flags;
      }
      set flags(val) {
        this.shared.flags = val;
      }
      get position() {
        return this.shared.position;
      }
      set position(val) {
        this.shared.position = val;
      }
    },
    FSNode: class {
      node_ops = {};
      stream_ops = {};
      readMode = 292 | 73;
      writeMode = 146;
      mounted = null;
      constructor(parent, name2, mode, rdev) {
        if (!parent) {
          parent = this;
        }
        this.parent = parent;
        this.mount = parent.mount;
        this.id = FS.nextInode++;
        this.name = name2;
        this.mode = mode;
        this.rdev = rdev;
        this.atime = this.mtime = this.ctime = Date.now();
      }
      get read() {
        return (this.mode & this.readMode) === this.readMode;
      }
      set read(val) {
        val ? this.mode |= this.readMode : this.mode &= ~this.readMode;
      }
      get write() {
        return (this.mode & this.writeMode) === this.writeMode;
      }
      set write(val) {
        val ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
      }
      get isFolder() {
        return FS.isDir(this.mode);
      }
      get isDevice() {
        return FS.isChrdev(this.mode);
      }
    },
    lookupPath(path, opts = {}) {
      if (!path) {
        throw new FS.ErrnoError(44);
      }
      opts.follow_mount ??= true;
      if (!PATH.isAbs(path)) {
        path = FS.cwd() + "/" + path;
      }
      linkloop: for (var nlinks = 0; nlinks < 40; nlinks++) {
        var parts = path.split("/").filter((p) => !!p);
        var current = FS.root;
        var current_path = "/";
        for (var i = 0; i < parts.length; i++) {
          var islast = i === parts.length - 1;
          if (islast && opts.parent) {
            break;
          }
          if (parts[i] === ".") {
            continue;
          }
          if (parts[i] === "..") {
            current_path = PATH.dirname(current_path);
            if (FS.isRoot(current)) {
              path = current_path + "/" + parts.slice(i + 1).join("/");
              nlinks--;
              continue linkloop;
            } else {
              current = current.parent;
            }
            continue;
          }
          current_path = PATH.join2(current_path, parts[i]);
          try {
            current = FS.lookupNode(current, parts[i]);
          } catch (e) {
            if (e?.errno === 44 && islast && opts.noent_okay) {
              return { path: current_path };
            }
            throw e;
          }
          if (FS.isMountpoint(current) && (!islast || opts.follow_mount)) {
            current = current.mounted.root;
          }
          if (FS.isLink(current.mode) && (!islast || opts.follow)) {
            if (!current.node_ops.readlink) {
              throw new FS.ErrnoError(52);
            }
            var link = current.node_ops.readlink(current);
            if (!PATH.isAbs(link)) {
              link = PATH.dirname(current_path) + "/" + link;
            }
            path = link + "/" + parts.slice(i + 1).join("/");
            continue linkloop;
          }
        }
        return { path: current_path, node: current };
      }
      throw new FS.ErrnoError(32);
    },
    getPath(node) {
      var path;
      while (true) {
        if (FS.isRoot(node)) {
          var mount = node.mount.mountpoint;
          if (!path) return mount;
          return mount[mount.length - 1] !== "/" ? `${mount}/${path}` : mount + path;
        }
        path = path ? `${node.name}/${path}` : node.name;
        node = node.parent;
      }
    },
    hashName(parentid, name2) {
      var hash = 0;
      for (var i = 0; i < name2.length; i++) {
        hash = (hash << 5) - hash + name2.charCodeAt(i) | 0;
      }
      return (parentid + hash >>> 0) % FS.nameTable.length;
    },
    hashAddNode(node) {
      var hash = FS.hashName(node.parent.id, node.name);
      node.name_next = FS.nameTable[hash];
      FS.nameTable[hash] = node;
    },
    hashRemoveNode(node) {
      var hash = FS.hashName(node.parent.id, node.name);
      if (FS.nameTable[hash] === node) {
        FS.nameTable[hash] = node.name_next;
      } else {
        var current = FS.nameTable[hash];
        while (current) {
          if (current.name_next === node) {
            current.name_next = node.name_next;
            break;
          }
          current = current.name_next;
        }
      }
    },
    lookupNode(parent, name2) {
      var errCode = FS.mayLookup(parent);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      var hash = FS.hashName(parent.id, name2);
      for (var node = FS.nameTable[hash]; node; node = node.name_next) {
        var nodeName = node.name;
        if (node.parent.id === parent.id && nodeName === name2) {
          return node;
        }
      }
      return FS.lookup(parent, name2);
    },
    createNode(parent, name2, mode, rdev) {
      var node = new FS.FSNode(parent, name2, mode, rdev);
      FS.hashAddNode(node);
      return node;
    },
    destroyNode(node) {
      FS.hashRemoveNode(node);
    },
    isRoot(node) {
      return node === node.parent;
    },
    isMountpoint(node) {
      return !!node.mounted;
    },
    isFile(mode) {
      return (mode & 61440) === 32768;
    },
    isDir(mode) {
      return (mode & 61440) === 16384;
    },
    isLink(mode) {
      return (mode & 61440) === 40960;
    },
    isChrdev(mode) {
      return (mode & 61440) === 8192;
    },
    isBlkdev(mode) {
      return (mode & 61440) === 24576;
    },
    isFIFO(mode) {
      return (mode & 61440) === 4096;
    },
    isSocket(mode) {
      return (mode & 49152) === 49152;
    },
    flagsToPermissionString(flag) {
      var perms = ["r", "w", "rw"][flag & 3];
      if (flag & 512) {
        perms += "w";
      }
      return perms;
    },
    nodePermissions(node, perms) {
      if (FS.ignorePermissions) {
        return 0;
      }
      if (perms.includes("r") && !(node.mode & 292)) {
        return 2;
      } else if (perms.includes("w") && !(node.mode & 146)) {
        return 2;
      } else if (perms.includes("x") && !(node.mode & 73)) {
        return 2;
      }
      return 0;
    },
    mayLookup(dir) {
      if (!FS.isDir(dir.mode)) return 54;
      var errCode = FS.nodePermissions(dir, "x");
      if (errCode) return errCode;
      if (!dir.node_ops.lookup) return 2;
      return 0;
    },
    mayCreate(dir, name2) {
      if (!FS.isDir(dir.mode)) {
        return 54;
      }
      try {
        var node = FS.lookupNode(dir, name2);
        return 20;
      } catch (e) {
      }
      return FS.nodePermissions(dir, "wx");
    },
    mayDelete(dir, name2, isdir) {
      var node;
      try {
        node = FS.lookupNode(dir, name2);
      } catch (e) {
        return e.errno;
      }
      var errCode = FS.nodePermissions(dir, "wx");
      if (errCode) {
        return errCode;
      }
      if (isdir) {
        if (!FS.isDir(node.mode)) {
          return 54;
        }
        if (FS.isRoot(node) || FS.getPath(node) === FS.cwd()) {
          return 10;
        }
      } else {
        if (FS.isDir(node.mode)) {
          return 31;
        }
      }
      return 0;
    },
    mayOpen(node, flags2) {
      if (!node) {
        return 44;
      }
      if (FS.isLink(node.mode)) {
        return 32;
      } else if (FS.isDir(node.mode)) {
        if (FS.flagsToPermissionString(flags2) !== "r" || flags2 & (512 | 64)) {
          return 31;
        }
      }
      return FS.nodePermissions(node, FS.flagsToPermissionString(flags2));
    },
    checkOpExists(op, err2) {
      if (!op) {
        throw new FS.ErrnoError(err2);
      }
      return op;
    },
    MAX_OPEN_FDS: 4096,
    nextfd() {
      for (var fd = 0; fd <= FS.MAX_OPEN_FDS; fd++) {
        if (!FS.streams[fd]) {
          return fd;
        }
      }
      throw new FS.ErrnoError(33);
    },
    getStreamChecked(fd) {
      var stream = FS.getStream(fd);
      if (!stream) {
        throw new FS.ErrnoError(8);
      }
      return stream;
    },
    getStream: (fd) => FS.streams[fd],
    createStream(stream, fd = -1) {
      stream = Object.assign(new FS.FSStream(), stream);
      if (fd == -1) {
        fd = FS.nextfd();
      }
      stream.fd = fd;
      FS.streams[fd] = stream;
      return stream;
    },
    closeStream(fd) {
      FS.streams[fd] = null;
    },
    dupStream(origStream, fd = -1) {
      var stream = FS.createStream(origStream, fd);
      stream.stream_ops?.dup?.(stream);
      return stream;
    },
    doSetAttr(stream, node, attr) {
      var setattr = stream?.stream_ops.setattr;
      var arg2 = setattr ? stream : node;
      setattr ??= node.node_ops.setattr;
      FS.checkOpExists(setattr, 63);
      setattr(arg2, attr);
    },
    chrdev_stream_ops: {
      open(stream) {
        var device = FS.getDevice(stream.node.rdev);
        stream.stream_ops = device.stream_ops;
        stream.stream_ops.open?.(stream);
      },
      llseek() {
        throw new FS.ErrnoError(70);
      }
    },
    major: (dev) => dev >> 8,
    minor: (dev) => dev & 255,
    makedev: (ma, mi) => ma << 8 | mi,
    registerDevice(dev, ops) {
      FS.devices[dev] = { stream_ops: ops };
    },
    getDevice: (dev) => FS.devices[dev],
    getMounts(mount) {
      var mounts = [];
      var check = [mount];
      while (check.length) {
        var m2 = check.pop();
        mounts.push(m2);
        check.push(...m2.mounts);
      }
      return mounts;
    },
    syncfs(populate, callback) {
      if (typeof populate == "function") {
        callback = populate;
        populate = false;
      }
      FS.syncFSRequests++;
      if (FS.syncFSRequests > 1) {
        err(
          `warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`
        );
      }
      var mounts = FS.getMounts(FS.root.mount);
      var completed = 0;
      function doCallback(errCode) {
        FS.syncFSRequests--;
        return callback(errCode);
      }
      function done(errCode) {
        if (errCode) {
          if (!done.errored) {
            done.errored = true;
            return doCallback(errCode);
          }
          return;
        }
        if (++completed >= mounts.length) {
          doCallback(null);
        }
      }
      for (var mount of mounts) {
        if (mount.type.syncfs) {
          mount.type.syncfs(mount, populate, done);
        } else {
          done(null);
        }
      }
    },
    mount(type, opts, mountpoint) {
      var root = mountpoint === "/";
      var pseudo = !mountpoint;
      var node;
      if (root && FS.root) {
        throw new FS.ErrnoError(10);
      } else if (!root && !pseudo) {
        var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
        mountpoint = lookup.path;
        node = lookup.node;
        if (FS.isMountpoint(node)) {
          throw new FS.ErrnoError(10);
        }
      }
      var mount = { type, opts, mountpoint, mounts: [] };
      var mountRoot = type.mount(mount);
      mountRoot.mount = mount;
      mount.root = mountRoot;
      if (root) {
        FS.root = mountRoot;
      } else if (node) {
        node.mounted = mount;
        if (node.mount) {
          node.mount.mounts.push(mount);
        }
      }
      return mountRoot;
    },
    unmount(mountpoint) {
      var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
      if (!FS.isMountpoint(lookup.node)) {
        throw new FS.ErrnoError(28);
      }
      var node = lookup.node;
      var mount = node.mounted;
      var mounts = FS.getMounts(mount);
      for (var [hash, current] of Object.entries(FS.nameTable)) {
        while (current) {
          var next = current.name_next;
          if (mounts.includes(current.mount)) {
            FS.destroyNode(current);
          }
          current = next;
        }
      }
      node.mounted = null;
      var idx = node.mount.mounts.indexOf(mount);
      node.mount.mounts.splice(idx, 1);
    },
    lookup(parent, name2) {
      return parent.node_ops.lookup(parent, name2);
    },
    mknod(path, mode, dev) {
      var lookup = FS.lookupPath(path, { parent: true });
      var parent = lookup.node;
      var name2 = PATH.basename(path);
      if (!name2) {
        throw new FS.ErrnoError(28);
      }
      if (name2 === "." || name2 === "..") {
        throw new FS.ErrnoError(20);
      }
      var errCode = FS.mayCreate(parent, name2);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      if (!parent.node_ops.mknod) {
        throw new FS.ErrnoError(63);
      }
      return parent.node_ops.mknod(parent, name2, mode, dev);
    },
    statfs(path) {
      return FS.statfsNode(FS.lookupPath(path, { follow: true }).node);
    },
    statfsStream(stream) {
      return FS.statfsNode(stream.node);
    },
    statfsNode(node) {
      var rtn = {
        bsize: 4096,
        frsize: 4096,
        blocks: 1e6,
        bfree: 5e5,
        bavail: 5e5,
        files: FS.nextInode,
        ffree: FS.nextInode - 1,
        fsid: 42,
        flags: 2,
        namelen: 255
      };
      if (node.node_ops.statfs) {
        Object.assign(rtn, node.node_ops.statfs(node.mount.opts.root));
      }
      return rtn;
    },
    create(path, mode = 438) {
      mode &= 4095;
      mode |= 32768;
      return FS.mknod(path, mode, 0);
    },
    mkdir(path, mode = 511) {
      mode &= 511 | 512;
      mode |= 16384;
      return FS.mknod(path, mode, 0);
    },
    mkdirTree(path, mode) {
      var dirs = path.split("/");
      var d3 = "";
      for (var dir of dirs) {
        if (!dir) continue;
        if (d3 || PATH.isAbs(path)) d3 += "/";
        d3 += dir;
        try {
          FS.mkdir(d3, mode);
        } catch (e) {
          if (e.errno != 20) throw e;
        }
      }
    },
    mkdev(path, mode, dev) {
      if (typeof dev == "undefined") {
        dev = mode;
        mode = 438;
      }
      mode |= 8192;
      return FS.mknod(path, mode, dev);
    },
    symlink(oldpath, newpath) {
      if (!PATH_FS.resolve(oldpath)) {
        throw new FS.ErrnoError(44);
      }
      var lookup = FS.lookupPath(newpath, { parent: true });
      var parent = lookup.node;
      if (!parent) {
        throw new FS.ErrnoError(44);
      }
      var newname = PATH.basename(newpath);
      var errCode = FS.mayCreate(parent, newname);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      if (!parent.node_ops.symlink) {
        throw new FS.ErrnoError(63);
      }
      return parent.node_ops.symlink(parent, newname, oldpath);
    },
    rename(old_path, new_path) {
      var old_dirname = PATH.dirname(old_path);
      var new_dirname = PATH.dirname(new_path);
      var old_name = PATH.basename(old_path);
      var new_name = PATH.basename(new_path);
      var lookup, old_dir, new_dir;
      lookup = FS.lookupPath(old_path, { parent: true });
      old_dir = lookup.node;
      lookup = FS.lookupPath(new_path, { parent: true });
      new_dir = lookup.node;
      if (!old_dir || !new_dir) throw new FS.ErrnoError(44);
      if (old_dir.mount !== new_dir.mount) {
        throw new FS.ErrnoError(75);
      }
      var old_node = FS.lookupNode(old_dir, old_name);
      var relative = PATH_FS.relative(old_path, new_dirname);
      if (relative.charAt(0) !== ".") {
        throw new FS.ErrnoError(28);
      }
      relative = PATH_FS.relative(new_path, old_dirname);
      if (relative.charAt(0) !== ".") {
        throw new FS.ErrnoError(55);
      }
      var new_node;
      try {
        new_node = FS.lookupNode(new_dir, new_name);
      } catch (e) {
      }
      if (old_node === new_node) {
        return;
      }
      var isdir = FS.isDir(old_node.mode);
      var errCode = FS.mayDelete(old_dir, old_name, isdir);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      errCode = new_node ? FS.mayDelete(new_dir, new_name, isdir) : FS.mayCreate(new_dir, new_name);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      if (!old_dir.node_ops.rename) {
        throw new FS.ErrnoError(63);
      }
      if (FS.isMountpoint(old_node) || new_node && FS.isMountpoint(new_node)) {
        throw new FS.ErrnoError(10);
      }
      if (new_dir !== old_dir) {
        errCode = FS.nodePermissions(old_dir, "w");
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
      }
      FS.hashRemoveNode(old_node);
      try {
        old_dir.node_ops.rename(old_node, new_dir, new_name);
        old_node.parent = new_dir;
      } catch (e) {
        throw e;
      } finally {
        FS.hashAddNode(old_node);
      }
    },
    rmdir(path) {
      var lookup = FS.lookupPath(path, { parent: true });
      var parent = lookup.node;
      var name2 = PATH.basename(path);
      var node = FS.lookupNode(parent, name2);
      var errCode = FS.mayDelete(parent, name2, true);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      if (!parent.node_ops.rmdir) {
        throw new FS.ErrnoError(63);
      }
      if (FS.isMountpoint(node)) {
        throw new FS.ErrnoError(10);
      }
      parent.node_ops.rmdir(parent, name2);
      FS.destroyNode(node);
    },
    readdir(path) {
      var lookup = FS.lookupPath(path, { follow: true });
      var node = lookup.node;
      var readdir = FS.checkOpExists(node.node_ops.readdir, 54);
      return readdir(node);
    },
    unlink(path) {
      var lookup = FS.lookupPath(path, { parent: true });
      var parent = lookup.node;
      if (!parent) {
        throw new FS.ErrnoError(44);
      }
      var name2 = PATH.basename(path);
      var node = FS.lookupNode(parent, name2);
      var errCode = FS.mayDelete(parent, name2, false);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      if (!parent.node_ops.unlink) {
        throw new FS.ErrnoError(63);
      }
      if (FS.isMountpoint(node)) {
        throw new FS.ErrnoError(10);
      }
      parent.node_ops.unlink(parent, name2);
      FS.destroyNode(node);
    },
    readlink(path) {
      var lookup = FS.lookupPath(path);
      var link = lookup.node;
      if (!link) {
        throw new FS.ErrnoError(44);
      }
      if (!link.node_ops.readlink) {
        throw new FS.ErrnoError(28);
      }
      return link.node_ops.readlink(link);
    },
    stat(path, dontFollow) {
      var lookup = FS.lookupPath(path, { follow: !dontFollow });
      var node = lookup.node;
      var getattr = FS.checkOpExists(node.node_ops.getattr, 63);
      return getattr(node);
    },
    fstat(fd) {
      var stream = FS.getStreamChecked(fd);
      var node = stream.node;
      var getattr = stream.stream_ops.getattr;
      var arg2 = getattr ? stream : node;
      getattr ??= node.node_ops.getattr;
      FS.checkOpExists(getattr, 63);
      return getattr(arg2);
    },
    lstat(path) {
      return FS.stat(path, true);
    },
    doChmod(stream, node, mode, dontFollow) {
      FS.doSetAttr(stream, node, {
        mode: mode & 4095 | node.mode & ~4095,
        ctime: Date.now(),
        dontFollow
      });
    },
    chmod(path, mode, dontFollow) {
      var node;
      if (typeof path == "string") {
        var lookup = FS.lookupPath(path, { follow: !dontFollow });
        node = lookup.node;
      } else {
        node = path;
      }
      FS.doChmod(null, node, mode, dontFollow);
    },
    lchmod(path, mode) {
      FS.chmod(path, mode, true);
    },
    fchmod(fd, mode) {
      var stream = FS.getStreamChecked(fd);
      FS.doChmod(stream, stream.node, mode, false);
    },
    doChown(stream, node, dontFollow) {
      FS.doSetAttr(stream, node, { timestamp: Date.now(), dontFollow });
    },
    chown(path, uid, gid, dontFollow) {
      var node;
      if (typeof path == "string") {
        var lookup = FS.lookupPath(path, { follow: !dontFollow });
        node = lookup.node;
      } else {
        node = path;
      }
      FS.doChown(null, node, dontFollow);
    },
    lchown(path, uid, gid) {
      FS.chown(path, uid, gid, true);
    },
    fchown(fd, uid, gid) {
      var stream = FS.getStreamChecked(fd);
      FS.doChown(stream, stream.node, false);
    },
    doTruncate(stream, node, len) {
      if (FS.isDir(node.mode)) {
        throw new FS.ErrnoError(31);
      }
      if (!FS.isFile(node.mode)) {
        throw new FS.ErrnoError(28);
      }
      var errCode = FS.nodePermissions(node, "w");
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      FS.doSetAttr(stream, node, { size: len, timestamp: Date.now() });
    },
    truncate(path, len) {
      if (len < 0) {
        throw new FS.ErrnoError(28);
      }
      var node;
      if (typeof path == "string") {
        var lookup = FS.lookupPath(path, { follow: true });
        node = lookup.node;
      } else {
        node = path;
      }
      FS.doTruncate(null, node, len);
    },
    ftruncate(fd, len) {
      var stream = FS.getStreamChecked(fd);
      if (len < 0 || (stream.flags & 2097155) === 0) {
        throw new FS.ErrnoError(28);
      }
      FS.doTruncate(stream, stream.node, len);
    },
    utime(path, atime, mtime) {
      var lookup = FS.lookupPath(path, { follow: true });
      var node = lookup.node;
      var setattr = FS.checkOpExists(node.node_ops.setattr, 63);
      setattr(node, { atime, mtime });
    },
    open(path, flags2, mode = 438) {
      if (path === "") {
        throw new FS.ErrnoError(44);
      }
      flags2 = typeof flags2 == "string" ? FS_modeStringToFlags(flags2) : flags2;
      if (flags2 & 64) {
        mode = mode & 4095 | 32768;
      } else {
        mode = 0;
      }
      var node;
      var isDirPath;
      if (typeof path == "object") {
        node = path;
      } else {
        isDirPath = path.endsWith("/");
        var lookup = FS.lookupPath(path, {
          follow: !(flags2 & 131072),
          noent_okay: true
        });
        node = lookup.node;
        path = lookup.path;
      }
      var created = false;
      if (flags2 & 64) {
        if (node) {
          if (flags2 & 128) {
            throw new FS.ErrnoError(20);
          }
        } else if (isDirPath) {
          throw new FS.ErrnoError(31);
        } else {
          node = FS.mknod(path, mode | 511, 0);
          created = true;
        }
      }
      if (!node) {
        throw new FS.ErrnoError(44);
      }
      if (FS.isChrdev(node.mode)) {
        flags2 &= ~512;
      }
      if (flags2 & 65536 && !FS.isDir(node.mode)) {
        throw new FS.ErrnoError(54);
      }
      if (!created) {
        var errCode = FS.mayOpen(node, flags2);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
      }
      if (flags2 & 512 && !created) {
        FS.truncate(node, 0);
      }
      flags2 &= ~(128 | 512 | 131072);
      var stream = FS.createStream({
        node,
        path: FS.getPath(node),
        flags: flags2,
        seekable: true,
        position: 0,
        stream_ops: node.stream_ops,
        ungotten: [],
        error: false
      });
      if (stream.stream_ops.open) {
        stream.stream_ops.open(stream);
      }
      if (created) {
        FS.chmod(node, mode & 511);
      }
      if (Module["logReadFiles"] && !(flags2 & 1)) {
        if (!(path in FS.readFiles)) {
          FS.readFiles[path] = 1;
        }
      }
      return stream;
    },
    close(stream) {
      if (FS.isClosed(stream)) {
        throw new FS.ErrnoError(8);
      }
      if (stream.getdents) stream.getdents = null;
      try {
        if (stream.stream_ops.close) {
          stream.stream_ops.close(stream);
        }
      } catch (e) {
        throw e;
      } finally {
        FS.closeStream(stream.fd);
      }
      stream.fd = null;
    },
    isClosed(stream) {
      return stream.fd === null;
    },
    llseek(stream, offset, whence) {
      if (FS.isClosed(stream)) {
        throw new FS.ErrnoError(8);
      }
      if (!stream.seekable || !stream.stream_ops.llseek) {
        throw new FS.ErrnoError(70);
      }
      if (whence != 0 && whence != 1 && whence != 2) {
        throw new FS.ErrnoError(28);
      }
      stream.position = stream.stream_ops.llseek(stream, offset, whence);
      stream.ungotten = [];
      return stream.position;
    },
    read(stream, buffer, offset, length, position) {
      if (length < 0 || position < 0) {
        throw new FS.ErrnoError(28);
      }
      if (FS.isClosed(stream)) {
        throw new FS.ErrnoError(8);
      }
      if ((stream.flags & 2097155) === 1) {
        throw new FS.ErrnoError(8);
      }
      if (FS.isDir(stream.node.mode)) {
        throw new FS.ErrnoError(31);
      }
      if (!stream.stream_ops.read) {
        throw new FS.ErrnoError(28);
      }
      var seeking = typeof position != "undefined";
      if (!seeking) {
        position = stream.position;
      } else if (!stream.seekable) {
        throw new FS.ErrnoError(70);
      }
      var bytesRead = stream.stream_ops.read(
        stream,
        buffer,
        offset,
        length,
        position
      );
      if (!seeking) stream.position += bytesRead;
      return bytesRead;
    },
    write(stream, buffer, offset, length, position, canOwn) {
      if (length < 0 || position < 0) {
        throw new FS.ErrnoError(28);
      }
      if (FS.isClosed(stream)) {
        throw new FS.ErrnoError(8);
      }
      if ((stream.flags & 2097155) === 0) {
        throw new FS.ErrnoError(8);
      }
      if (FS.isDir(stream.node.mode)) {
        throw new FS.ErrnoError(31);
      }
      if (!stream.stream_ops.write) {
        throw new FS.ErrnoError(28);
      }
      if (stream.seekable && stream.flags & 1024) {
        FS.llseek(stream, 0, 2);
      }
      var seeking = typeof position != "undefined";
      if (!seeking) {
        position = stream.position;
      } else if (!stream.seekable) {
        throw new FS.ErrnoError(70);
      }
      var bytesWritten = stream.stream_ops.write(
        stream,
        buffer,
        offset,
        length,
        position,
        canOwn
      );
      if (!seeking) stream.position += bytesWritten;
      return bytesWritten;
    },
    mmap(stream, length, position, prot, flags2) {
      if ((prot & 2) !== 0 && (flags2 & 2) === 0 && (stream.flags & 2097155) !== 2) {
        throw new FS.ErrnoError(2);
      }
      if ((stream.flags & 2097155) === 1) {
        throw new FS.ErrnoError(2);
      }
      if (!stream.stream_ops.mmap) {
        throw new FS.ErrnoError(43);
      }
      if (!length) {
        throw new FS.ErrnoError(28);
      }
      return stream.stream_ops.mmap(
        stream,
        length,
        position,
        prot,
        flags2
      );
    },
    msync(stream, buffer, offset, length, mmapFlags) {
      if (!stream.stream_ops.msync) {
        return 0;
      }
      return stream.stream_ops.msync(
        stream,
        buffer,
        offset,
        length,
        mmapFlags
      );
    },
    ioctl(stream, cmd, arg2) {
      if (!stream.stream_ops.ioctl) {
        throw new FS.ErrnoError(59);
      }
      return stream.stream_ops.ioctl(stream, cmd, arg2);
    },
    readFile(path, opts = {}) {
      opts.flags = opts.flags || 0;
      opts.encoding = opts.encoding || "binary";
      if (opts.encoding !== "utf8" && opts.encoding !== "binary") {
        abort(`Invalid encoding type "${opts.encoding}"`);
      }
      var stream = FS.open(path, opts.flags);
      var stat = FS.stat(path);
      var length = stat.size;
      var buf = new Uint8Array(length);
      FS.read(stream, buf, 0, length, 0);
      if (opts.encoding === "utf8") {
        buf = UTF8ArrayToString(buf);
      }
      FS.close(stream);
      return buf;
    },
    writeFile(path, data2, opts = {}) {
      opts.flags = opts.flags || 577;
      var stream = FS.open(path, opts.flags, opts.mode);
      if (typeof data2 == "string") {
        data2 = new Uint8Array(intArrayFromString(data2, true));
      }
      if (ArrayBuffer.isView(data2)) {
        FS.write(
          stream,
          data2,
          0,
          data2.byteLength,
          void 0,
          opts.canOwn
        );
      } else {
        abort("Unsupported data type");
      }
      FS.close(stream);
    },
    cwd: () => FS.currentPath,
    chdir(path) {
      var lookup = FS.lookupPath(path, { follow: true });
      if (lookup.node === null) {
        throw new FS.ErrnoError(44);
      }
      if (!FS.isDir(lookup.node.mode)) {
        throw new FS.ErrnoError(54);
      }
      var errCode = FS.nodePermissions(lookup.node, "x");
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
      FS.currentPath = lookup.path;
    },
    createDefaultDirectories() {
      FS.mkdir("/tmp");
      FS.mkdir("/home");
      FS.mkdir("/home/web_user");
    },
    createDefaultDevices() {
      FS.mkdir("/dev");
      FS.registerDevice(FS.makedev(1, 3), {
        read: () => 0,
        write: (stream, buffer, offset, length, pos) => length,
        llseek: () => 0
      });
      FS.mkdev("/dev/null", FS.makedev(1, 3));
      TTY.register(FS.makedev(5, 0), TTY.default_tty_ops);
      TTY.register(FS.makedev(6, 0), TTY.default_tty1_ops);
      FS.mkdev("/dev/tty", FS.makedev(5, 0));
      FS.mkdev("/dev/tty1", FS.makedev(6, 0));
      var randomBuffer = new Uint8Array(1024), randomLeft = 0;
      var randomByte = () => {
        if (randomLeft === 0) {
          randomFill(randomBuffer);
          randomLeft = randomBuffer.byteLength;
        }
        return randomBuffer[--randomLeft];
      };
      FS.createDevice("/dev", "random", randomByte);
      FS.createDevice("/dev", "urandom", randomByte);
      FS.mkdir("/dev/shm");
      FS.mkdir("/dev/shm/tmp");
    },
    createSpecialDirectories() {
      FS.mkdir("/proc");
      var proc_self = FS.mkdir("/proc/self");
      FS.mkdir("/proc/self/fd");
      FS.mount(
        {
          mount() {
            var node = FS.createNode(proc_self, "fd", 16895, 73);
            node.stream_ops = { llseek: MEMFS.stream_ops.llseek };
            node.node_ops = {
              lookup(parent, name2) {
                var fd = +name2;
                var stream = FS.getStreamChecked(fd);
                var ret = {
                  parent: null,
                  mount: { mountpoint: "fake" },
                  node_ops: { readlink: () => stream.path },
                  id: fd + 1
                };
                ret.parent = ret;
                return ret;
              },
              readdir() {
                return Array.from(FS.streams.entries()).filter(([k2, v4]) => v4).map(([k2, v4]) => k2.toString());
              }
            };
            return node;
          }
        },
        {},
        "/proc/self/fd"
      );
    },
    createStandardStreams(input, output, error) {
      if (input) {
        FS.createDevice("/dev", "stdin", input);
      } else {
        FS.symlink("/dev/tty", "/dev/stdin");
      }
      if (output) {
        FS.createDevice("/dev", "stdout", null, output);
      } else {
        FS.symlink("/dev/tty", "/dev/stdout");
      }
      if (error) {
        FS.createDevice("/dev", "stderr", null, error);
      } else {
        FS.symlink("/dev/tty1", "/dev/stderr");
      }
      var stdin = FS.open("/dev/stdin", 0);
      var stdout = FS.open("/dev/stdout", 1);
      var stderr = FS.open("/dev/stderr", 1);
    },
    staticInit() {
      FS.nameTable = new Array(4096);
      FS.mount(MEMFS, {}, "/");
      FS.createDefaultDirectories();
      FS.createDefaultDevices();
      FS.createSpecialDirectories();
      FS.filesystems = { MEMFS, PROXYFS };
    },
    init(input, output, error) {
      FS.initialized = true;
      input ??= Module["stdin"];
      output ??= Module["stdout"];
      error ??= Module["stderr"];
      FS.createStandardStreams(input, output, error);
    },
    quit() {
      FS.initialized = false;
      _fflush(0);
      for (var stream of FS.streams) {
        if (stream) {
          FS.close(stream);
        }
      }
    },
    findObject(path, dontResolveLastLink) {
      var ret = FS.analyzePath(path, dontResolveLastLink);
      if (!ret.exists) {
        return null;
      }
      return ret.object;
    },
    analyzePath(path, dontResolveLastLink) {
      try {
        var lookup = FS.lookupPath(path, {
          follow: !dontResolveLastLink
        });
        path = lookup.path;
      } catch (e) {
      }
      var ret = {
        isRoot: false,
        exists: false,
        error: 0,
        name: null,
        path: null,
        object: null,
        parentExists: false,
        parentPath: null,
        parentObject: null
      };
      try {
        var lookup = FS.lookupPath(path, { parent: true });
        ret.parentExists = true;
        ret.parentPath = lookup.path;
        ret.parentObject = lookup.node;
        ret.name = PATH.basename(path);
        lookup = FS.lookupPath(path, { follow: !dontResolveLastLink });
        ret.exists = true;
        ret.path = lookup.path;
        ret.object = lookup.node;
        ret.name = lookup.node.name;
        ret.isRoot = lookup.path === "/";
      } catch (e) {
        ret.error = e.errno;
      }
      return ret;
    },
    createPath(parent, path, canRead, canWrite) {
      parent = typeof parent == "string" ? parent : FS.getPath(parent);
      var parts = path.split("/").reverse();
      while (parts.length) {
        var part = parts.pop();
        if (!part) continue;
        var current = PATH.join2(parent, part);
        try {
          FS.mkdir(current);
        } catch (e) {
          if (e.errno != 20) throw e;
        }
        parent = current;
      }
      return current;
    },
    createFile(parent, name2, properties, canRead, canWrite) {
      var path = PATH.join2(
        typeof parent == "string" ? parent : FS.getPath(parent),
        name2
      );
      var mode = FS_getMode(canRead, canWrite);
      return FS.create(path, mode);
    },
    createDataFile(parent, name2, data2, canRead, canWrite, canOwn) {
      var path = name2;
      if (parent) {
        parent = typeof parent == "string" ? parent : FS.getPath(parent);
        path = name2 ? PATH.join2(parent, name2) : parent;
      }
      var mode = FS_getMode(canRead, canWrite);
      var node = FS.create(path, mode);
      if (data2) {
        if (typeof data2 == "string") {
          var arr = new Array(data2.length);
          for (var i = 0, len = data2.length; i < len; ++i)
            arr[i] = data2.charCodeAt(i);
          data2 = arr;
        }
        FS.chmod(node, mode | 146);
        var stream = FS.open(node, 577);
        FS.write(stream, data2, 0, data2.length, 0, canOwn);
        FS.close(stream);
        FS.chmod(node, mode);
      }
    },
    createDevice(parent, name2, input, output) {
      var path = PATH.join2(
        typeof parent == "string" ? parent : FS.getPath(parent),
        name2
      );
      var mode = FS_getMode(!!input, !!output);
      FS.createDevice.major ??= 64;
      var dev = FS.makedev(FS.createDevice.major++, 0);
      FS.registerDevice(dev, {
        open(stream) {
          stream.seekable = false;
        },
        close(stream) {
          if (output?.buffer?.length) {
            output(10);
          }
        },
        read(stream, buffer, offset, length, pos) {
          var bytesRead = 0;
          for (var i = 0; i < length; i++) {
            var result;
            try {
              result = input();
            } catch (e) {
              throw new FS.ErrnoError(29);
            }
            if (result === void 0 && bytesRead === 0) {
              throw new FS.ErrnoError(6);
            }
            if (result === null || result === void 0) break;
            bytesRead++;
            buffer[offset + i] = result;
          }
          if (bytesRead) {
            stream.node.atime = Date.now();
          }
          return bytesRead;
        },
        write(stream, buffer, offset, length, pos) {
          for (var i = 0; i < length; i++) {
            try {
              output(buffer[offset + i]);
            } catch (e) {
              throw new FS.ErrnoError(29);
            }
          }
          if (length) {
            stream.node.mtime = stream.node.ctime = Date.now();
          }
          return i;
        }
      });
      return FS.mkdev(path, mode, dev);
    },
    forceLoadFile(obj) {
      if (obj.isDevice || obj.isFolder || obj.link || obj.contents)
        return true;
      if (globalThis.XMLHttpRequest) {
        abort(
          "Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread."
        );
      } else {
        try {
          obj.contents = readBinary(obj.url);
        } catch (e) {
          throw new FS.ErrnoError(29);
        }
      }
    },
    createLazyFile(parent, name2, url, canRead, canWrite) {
      class LazyUint8Array {
        lengthKnown = false;
        chunks = [];
        get(idx) {
          if (idx > this.length - 1 || idx < 0) {
            return void 0;
          }
          var chunkOffset = idx % this.chunkSize;
          var chunkNum = idx / this.chunkSize | 0;
          return this.getter(chunkNum)[chunkOffset];
        }
        setDataGetter(getter) {
          this.getter = getter;
        }
        cacheLength() {
          var xhr = new XMLHttpRequest();
          xhr.open("HEAD", url, false);
          xhr.send(null);
          if (!(xhr.status >= 200 && xhr.status < 300 || xhr.status === 304))
            abort(
              "Couldn't load " + url + ". Status: " + xhr.status
            );
          var datalength = Number(
            xhr.getResponseHeader("Content-length")
          );
          var header;
          var hasByteServing = (header = xhr.getResponseHeader("Accept-Ranges")) && header === "bytes";
          var usesGzip = (header = xhr.getResponseHeader("Content-Encoding")) && header === "gzip";
          var chunkSize = 1024 * 1024;
          if (!hasByteServing) chunkSize = datalength;
          var doXHR = (from, to) => {
            if (from > to)
              abort(
                "invalid range (" + from + ", " + to + ") or no bytes requested!"
              );
            if (to > datalength - 1)
              abort(
                "only " + datalength + " bytes available! programmer error!"
              );
            var xhr2 = new XMLHttpRequest();
            xhr2.open("GET", url, false);
            if (datalength !== chunkSize)
              xhr2.setRequestHeader(
                "Range",
                "bytes=" + from + "-" + to
              );
            xhr2.responseType = "arraybuffer";
            if (xhr2.overrideMimeType) {
              xhr2.overrideMimeType(
                "text/plain; charset=x-user-defined"
              );
            }
            xhr2.send(null);
            if (!(xhr2.status >= 200 && xhr2.status < 300 || xhr2.status === 304))
              abort(
                "Couldn't load " + url + ". Status: " + xhr2.status
              );
            if (xhr2.response !== void 0) {
              return new Uint8Array(xhr2.response || []);
            }
            return intArrayFromString(xhr2.responseText || "", true);
          };
          var lazyArray2 = this;
          lazyArray2.setDataGetter((chunkNum) => {
            var start3 = chunkNum * chunkSize;
            var end = (chunkNum + 1) * chunkSize - 1;
            end = Math.min(end, datalength - 1);
            if (typeof lazyArray2.chunks[chunkNum] == "undefined") {
              lazyArray2.chunks[chunkNum] = doXHR(start3, end);
            }
            if (typeof lazyArray2.chunks[chunkNum] == "undefined")
              abort("doXHR failed!");
            return lazyArray2.chunks[chunkNum];
          });
          if (usesGzip || !datalength) {
            chunkSize = datalength = 1;
            datalength = this.getter(0).length;
            chunkSize = datalength;
            out(
              "LazyFiles on gzip forces download of the whole file when length is accessed"
            );
          }
          this._length = datalength;
          this._chunkSize = chunkSize;
          this.lengthKnown = true;
        }
        get length() {
          if (!this.lengthKnown) {
            this.cacheLength();
          }
          return this._length;
        }
        get chunkSize() {
          if (!this.lengthKnown) {
            this.cacheLength();
          }
          return this._chunkSize;
        }
      }
      if (globalThis.XMLHttpRequest) {
        if (!ENVIRONMENT_IS_WORKER)
          abort(
            "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc"
          );
        var lazyArray = new LazyUint8Array();
        var properties = { isDevice: false, contents: lazyArray };
      } else {
        var properties = { isDevice: false, url };
      }
      var node = FS.createFile(
        parent,
        name2,
        properties,
        canRead,
        canWrite
      );
      if (properties.contents) {
        node.contents = properties.contents;
      } else if (properties.url) {
        node.contents = null;
        node.url = properties.url;
      }
      Object.defineProperties(node, {
        usedBytes: {
          get: function() {
            return this.contents.length;
          }
        }
      });
      var stream_ops = {};
      for (const [key, fn] of Object.entries(node.stream_ops)) {
        stream_ops[key] = (...args2) => {
          FS.forceLoadFile(node);
          return fn(...args2);
        };
      }
      function writeChunks(stream, buffer, offset, length, position) {
        var contents = stream.node.contents;
        if (position >= contents.length) return 0;
        var size = Math.min(contents.length - position, length);
        if (contents.slice) {
          for (var i = 0; i < size; i++) {
            buffer[offset + i] = contents[position + i];
          }
        } else {
          for (var i = 0; i < size; i++) {
            buffer[offset + i] = contents.get(position + i);
          }
        }
        return size;
      }
      stream_ops.read = (stream, buffer, offset, length, position) => {
        FS.forceLoadFile(node);
        return writeChunks(stream, buffer, offset, length, position);
      };
      stream_ops.mmap = (stream, length, position, prot, flags2) => {
        FS.forceLoadFile(node);
        var ptr = mmapAlloc(length);
        if (!ptr) {
          throw new FS.ErrnoError(48);
        }
        writeChunks(stream, HEAP8, ptr, length, position);
        return { ptr, allocated: true };
      };
      node.stream_ops = stream_ops;
      return node;
    }
  };
  var findLibraryFS = (libName2, rpath) => {
    if (!runtimeInitialized) {
      return void 0;
    }
    if (PATH.isAbs(libName2)) {
      try {
        FS.lookupPath(libName2);
        return libName2;
      } catch (e) {
        return void 0;
      }
    }
    var rpathResolved = (rpath?.paths || []).map(
      (p) => replaceORIGIN(rpath?.parentLibPath, p)
    );
    return withStackSave(() => {
      var bufSize = 2 * 255 + 2;
      var buf = stackAlloc(bufSize);
      var rpathC = stringToUTF8OnStack(rpathResolved.join(":"));
      var libNameC = stringToUTF8OnStack(libName2);
      var resLibNameC = __emscripten_find_dylib(
        buf,
        rpathC,
        libNameC,
        bufSize
      );
      return resLibNameC ? UTF8ToString(resLibNameC) : void 0;
    });
  };
  var registerDynCallSymbols = (exports) => {
    for (var [sym, exp] of Object.entries(exports)) {
      if (sym.startsWith("dynCall_")) {
        var sig2 = sym.substring(8);
        if (!dynCalls.hasOwnProperty(sig2)) {
          dynCalls[sig2] = exp;
        }
      }
    }
  };
  function loadDynamicLibrary(libName2, flags2 = { global: true, nodelete: true }, localScope2, handle2) {
    var dso = LDSO.loadedLibsByName[libName2];
    if (dso) {
      if (!flags2.global) {
        if (localScope2) {
          Object.assign(localScope2, dso.exports);
        }
        registerDynCallSymbols(dso.exports);
      } else if (!dso.global) {
        dso.global = true;
        mergeLibSymbols(dso.exports, libName2);
      }
      if (flags2.nodelete && dso.refcount !== Infinity) {
        dso.refcount = Infinity;
      }
      dso.refcount++;
      if (handle2) {
        LDSO.loadedLibsByHandle[handle2] = dso;
      }
      return flags2.loadAsync ? Promise.resolve(true) : true;
    }
    dso = newDSO(libName2, handle2, "loading");
    dso.refcount = flags2.nodelete ? Infinity : 1;
    dso.global = flags2.global;
    function loadLibData() {
      if (handle2) {
        var data2 = HEAPU32[handle2 + 28 >> 2];
        var dataSize = HEAPU32[handle2 + 32 >> 2];
        if (data2 && dataSize) {
          var libData = HEAP8.slice(data2, data2 + dataSize);
          return flags2.loadAsync ? Promise.resolve(libData) : libData;
        }
      }
      var f2 = findLibraryFS(libName2, flags2.rpath);
      if (f2) {
        var libData = FS.readFile(f2, { encoding: "binary" });
        return flags2.loadAsync ? Promise.resolve(libData) : libData;
      }
      var libFile = locateFile(libName2);
      if (flags2.loadAsync) {
        return asyncLoad(libFile);
      }
      if (!readBinary) {
        throw new Error(
          `${libFile}: file not found, and synchronous loading of external files is not available`
        );
      }
      return readBinary(libFile);
    }
    function getExports() {
      var preloaded = preloadedWasm[libName2];
      if (preloaded) {
        return flags2.loadAsync ? Promise.resolve(preloaded) : preloaded;
      }
      if (flags2.loadAsync) {
        return loadLibData().then(
          (libData) => loadWebAssemblyModule(
            libData,
            flags2,
            libName2,
            localScope2,
            handle2
          )
        );
      }
      return loadWebAssemblyModule(
        loadLibData(),
        flags2,
        libName2,
        localScope2,
        handle2
      );
    }
    function moduleLoaded(exports) {
      if (dso.global) {
        mergeLibSymbols(exports, libName2);
      } else if (localScope2) {
        Object.assign(localScope2, exports);
        registerDynCallSymbols(exports);
      }
      dso.exports = exports;
    }
    if (flags2.loadAsync) {
      return getExports().then((exports) => {
        moduleLoaded(exports);
        return true;
      });
    }
    moduleLoaded(getExports());
    return true;
  }
  var reportUndefinedSymbols = () => {
    for (var [symName, entry] of Object.entries(GOT)) {
      if (entry.value == -1) {
        var value = resolveGlobalSymbol(symName, true).sym;
        if (!value && !entry.required) {
          entry.value = 0;
          continue;
        }
        if (typeof value == "function") {
          entry.value = addFunction(value, value.sig);
        } else if (typeof value == "number") {
          entry.value = value;
        } else {
          throw new Error(
            `bad export type for '${symName}': ${typeof value} (${value})`
          );
        }
      }
    }
  };
  var loadDylibs = async () => {
    if (!dynamicLibraries.length) {
      reportUndefinedSymbols();
      return;
    }
    addRunDependency("loadDylibs");
    for (var lib of dynamicLibraries) {
      await loadDynamicLibrary(lib, {
        loadAsync: true,
        global: true,
        nodelete: true,
        allowUndefined: true
      });
    }
    reportUndefinedSymbols();
    removeRunDependency("loadDylibs");
  };
  var noExitRuntime = false;
  var ___assert_fail = (condition, filename, line, func3) => abort(
    `Assertion failed: ${UTF8ToString(condition)}, at: ` + [
      filename ? UTF8ToString(filename) : "unknown filename",
      line,
      func3 ? UTF8ToString(func3) : "unknown function"
    ]
  );
  ___assert_fail.sig = "vppip";
  var ___asyncify_data = new WebAssembly.Global(
    { value: "i32", mutable: true },
    0
  );
  var ___asyncify_state = new WebAssembly.Global(
    { value: "i32", mutable: true },
    0
  );
  var ___call_sighandler = (fp, sig2) => ((a1) => dynCall_vi(fp, a1))(sig2);
  ___call_sighandler.sig = "vpi";
  var SOCKFS = {
    websocketArgs: {},
    callbacks: {},
    on(event, callback) {
      SOCKFS.callbacks[event] = callback;
    },
    emit(event, param) {
      SOCKFS.callbacks[event]?.(param);
    },
    mount(mount) {
      SOCKFS.websocketArgs = Module["websocket"] || {};
      (Module["websocket"] ??= {})["on"] = SOCKFS.on;
      return FS.createNode(null, "/", 16895, 0);
    },
    createSocket(family, type, protocol) {
      if (family != 2) {
        throw new FS.ErrnoError(5);
      }
      type &= ~526336;
      if (type != 1 && type != 2) {
        throw new FS.ErrnoError(28);
      }
      var streaming = type == 1;
      if (streaming && protocol && protocol != 6) {
        throw new FS.ErrnoError(66);
      }
      var sock = {
        family,
        type,
        protocol,
        server: null,
        error: null,
        peers: {},
        pending: [],
        recv_queue: [],
        sock_ops: SOCKFS.websocket_sock_ops
      };
      var name2 = SOCKFS.nextname();
      var node = FS.createNode(SOCKFS.root, name2, 49152, 0);
      node.sock = sock;
      var stream = FS.createStream({
        path: name2,
        node,
        flags: 2,
        seekable: false,
        stream_ops: SOCKFS.stream_ops
      });
      sock.stream = stream;
      return sock;
    },
    getSocket(fd) {
      var stream = FS.getStream(fd);
      if (!stream || !FS.isSocket(stream.node.mode)) {
        return null;
      }
      return stream.node.sock;
    },
    stream_ops: {
      poll(stream) {
        var sock = stream.node.sock;
        return sock.sock_ops.poll(sock);
      },
      ioctl(stream, request2, varargs) {
        var sock = stream.node.sock;
        return sock.sock_ops.ioctl(sock, request2, varargs);
      },
      read(stream, buffer, offset, length, position) {
        var sock = stream.node.sock;
        var msg = sock.sock_ops.recvmsg(sock, length);
        if (!msg) {
          return 0;
        }
        buffer.set(msg.buffer, offset);
        return msg.buffer.length;
      },
      write(stream, buffer, offset, length, position) {
        var sock = stream.node.sock;
        return sock.sock_ops.sendmsg(sock, buffer, offset, length);
      },
      close(stream) {
        var sock = stream.node.sock;
        sock.sock_ops.close(sock);
      }
    },
    nextname() {
      if (!SOCKFS.nextname.current) {
        SOCKFS.nextname.current = 0;
      }
      return `socket[${SOCKFS.nextname.current++}]`;
    },
    websocket_sock_ops: {
      createPeer(sock, addr2, port) {
        var ws;
        if (typeof addr2 == "object") {
          ws = addr2;
          addr2 = null;
          port = null;
        }
        if (ws) {
          if (ws._socket) {
            addr2 = ws._socket.remoteAddress;
            port = ws._socket.remotePort;
          } else {
            var result = /ws[s]?:\/\/([^:]+):(\d+)/.exec(ws.url);
            if (!result) {
              throw new Error(
                "WebSocket URL must be in the format ws(s)://address:port"
              );
            }
            addr2 = result[1];
            port = parseInt(result[2], 10);
          }
        } else {
          try {
            var url = "ws://".replace("#", "//");
            var subProtocols = "binary";
            var opts = void 0;
            if ("function" === typeof SOCKFS.websocketArgs["url"]) {
              url = SOCKFS.websocketArgs["url"](...arguments);
            } else if ("string" === typeof SOCKFS.websocketArgs["url"]) {
              url = SOCKFS.websocketArgs["url"];
            }
            if (SOCKFS.websocketArgs["subprotocol"]) {
              subProtocols = SOCKFS.websocketArgs["subprotocol"];
            } else if (SOCKFS.websocketArgs["subprotocol"] === null) {
              subProtocols = "null";
            }
            if (url === "ws://" || url === "wss://") {
              var parts = addr2.split("/");
              url = url + parts[0] + ":" + port + "/" + parts.slice(1).join("/");
            }
            if (subProtocols !== "null") {
              subProtocols = subProtocols.replace(/^ +| +$/g, "").split(/ *, */);
              opts = subProtocols;
            }
            var WebSocketConstructor;
            {
              WebSocketConstructor = WebSocket;
            }
            if (Module["websocket"]["decorator"]) {
              WebSocketConstructor = Module["websocket"]["decorator"](
                WebSocketConstructor
              );
            }
            ws = new WebSocketConstructor(url, opts);
            ws.binaryType = "arraybuffer";
          } catch (e) {
            throw new FS.ErrnoError(23);
          }
        }
        var peer = { addr: addr2, port, socket: ws, msg_send_queue: [] };
        SOCKFS.websocket_sock_ops.addPeer(sock, peer);
        SOCKFS.websocket_sock_ops.handlePeerEvents(sock, peer);
        if (sock.type === 2 && typeof sock.sport != "undefined") {
          peer.msg_send_queue.push(
            new Uint8Array([
              255,
              255,
              255,
              255,
              "p".charCodeAt(0),
              "o".charCodeAt(0),
              "r".charCodeAt(0),
              "t".charCodeAt(0),
              (sock.sport & 65280) >> 8,
              sock.sport & 255
            ])
          );
        }
        return peer;
      },
      getPeer(sock, addr2, port) {
        return sock.peers[addr2 + ":" + port];
      },
      addPeer(sock, peer) {
        sock.peers[peer.addr + ":" + peer.port] = peer;
      },
      removePeer(sock, peer) {
        delete sock.peers[peer.addr + ":" + peer.port];
      },
      handlePeerEvents(sock, peer) {
        var first = true;
        var handleOpen = function() {
          sock.connecting = false;
          SOCKFS.emit("open", sock.stream.fd);
          try {
            var queued = peer.msg_send_queue.shift();
            while (queued) {
              peer.socket.send(queued);
              queued = peer.msg_send_queue.shift();
            }
          } catch (e) {
            peer.socket.close();
          }
        };
        function handleMessage(data2) {
          if (typeof data2 == "string") {
            var encoder = new TextEncoder();
            data2 = encoder.encode(data2);
          } else {
            if (data2.byteLength == 0) {
              return;
            }
            data2 = new Uint8Array(data2);
          }
          var wasfirst = first;
          first = false;
          if (wasfirst && data2.length === 10 && data2[0] === 255 && data2[1] === 255 && data2[2] === 255 && data2[3] === 255 && data2[4] === "p".charCodeAt(0) && data2[5] === "o".charCodeAt(0) && data2[6] === "r".charCodeAt(0) && data2[7] === "t".charCodeAt(0)) {
            var newport = data2[8] << 8 | data2[9];
            SOCKFS.websocket_sock_ops.removePeer(sock, peer);
            peer.port = newport;
            SOCKFS.websocket_sock_ops.addPeer(sock, peer);
            return;
          }
          sock.recv_queue.push({
            addr: peer.addr,
            port: peer.port,
            data: data2
          });
          SOCKFS.emit("message", sock.stream.fd);
        }
        if (ENVIRONMENT_IS_NODE) {
          peer.socket.on("open", handleOpen);
          peer.socket.on("message", function(data2, isBinary) {
            if (!isBinary) {
              return;
            }
            handleMessage(new Uint8Array(data2).buffer);
          });
          peer.socket.on("close", function() {
            SOCKFS.emit("close", sock.stream.fd);
          });
          peer.socket.on("error", function(error) {
            sock.error = 14;
            SOCKFS.emit("error", [
              sock.stream.fd,
              sock.error,
              "ECONNREFUSED: Connection refused"
            ]);
          });
        } else {
          peer.socket.onopen = handleOpen;
          peer.socket.onclose = function() {
            SOCKFS.emit("close", sock.stream.fd);
          };
          peer.socket.onmessage = function peer_socket_onmessage(event) {
            handleMessage(event.data);
          };
          peer.socket.onerror = function(error) {
            sock.error = 14;
            SOCKFS.emit("error", [
              sock.stream.fd,
              sock.error,
              "ECONNREFUSED: Connection refused"
            ]);
          };
        }
      },
      poll(sock) {
        if (sock.type === 1 && sock.server) {
          return sock.pending.length ? 64 | 1 : 0;
        }
        var mask = 0;
        var dest = sock.type === 1 ? SOCKFS.websocket_sock_ops.getPeer(
          sock,
          sock.daddr,
          sock.dport
        ) : null;
        if (sock.recv_queue.length || !dest || dest && dest.socket.readyState === dest.socket.CLOSING || dest && dest.socket.readyState === dest.socket.CLOSED) {
          mask |= 64 | 1;
        }
        if (!dest || dest && dest.socket.readyState === dest.socket.OPEN) {
          mask |= 4;
        }
        if (dest && dest.socket.readyState === dest.socket.CLOSING || dest && dest.socket.readyState === dest.socket.CLOSED) {
          if (sock.connecting) {
            mask |= 4;
          } else {
            mask |= 16;
          }
        }
        return mask;
      },
      ioctl(sock, request2, arg2) {
        switch (request2) {
          case 21531:
            var bytes = 0;
            if (sock.recv_queue.length) {
              bytes = sock.recv_queue[0].data.length;
            }
            HEAP32[arg2 >> 2] = bytes;
            return 0;
          case 21537:
            var on = HEAP32[arg2 >> 2];
            if (on) {
              sock.stream.flags |= 2048;
            } else {
              sock.stream.flags &= ~2048;
            }
            return 0;
          default:
            return 28;
        }
      },
      close(sock) {
        if (sock.server) {
          try {
            sock.server.close();
          } catch (e) {
          }
          sock.server = null;
        }
        for (var peer of Object.values(sock.peers)) {
          try {
            peer.socket.close();
          } catch (e) {
          }
          SOCKFS.websocket_sock_ops.removePeer(sock, peer);
        }
        return 0;
      },
      bind(sock, addr2, port) {
        if (typeof sock.saddr != "undefined" || typeof sock.sport != "undefined") {
          throw new FS.ErrnoError(28);
        }
        sock.saddr = addr2;
        sock.sport = port;
        if (sock.type === 2) {
          if (sock.server) {
            sock.server.close();
            sock.server = null;
          }
          try {
            sock.sock_ops.listen(sock, 0);
          } catch (e) {
            if (!(e.name === "ErrnoError")) throw e;
            if (e.errno !== 138) throw e;
          }
        }
      },
      connect(sock, addr2, port) {
        if (sock.server) {
          throw new FS.ErrnoError(138);
        }
        if (typeof sock.daddr != "undefined" && typeof sock.dport != "undefined") {
          var dest = SOCKFS.websocket_sock_ops.getPeer(
            sock,
            sock.daddr,
            sock.dport
          );
          if (dest) {
            if (dest.socket.readyState === dest.socket.CONNECTING) {
              throw new FS.ErrnoError(7);
            } else {
              throw new FS.ErrnoError(30);
            }
          }
        }
        var peer = SOCKFS.websocket_sock_ops.createPeer(
          sock,
          addr2,
          port
        );
        sock.daddr = peer.addr;
        sock.dport = peer.port;
        sock.connecting = true;
      },
      listen(sock, backlog) {
        if (!ENVIRONMENT_IS_NODE) {
          throw new FS.ErrnoError(138);
        }
      },
      accept(listensock) {
        if (!listensock.server || !listensock.pending.length) {
          throw new FS.ErrnoError(28);
        }
        var newsock = listensock.pending.shift();
        newsock.stream.flags = listensock.stream.flags;
        return newsock;
      },
      getname(sock, peer) {
        var addr2, port;
        if (peer) {
          if (sock.daddr === void 0 || sock.dport === void 0) {
            throw new FS.ErrnoError(53);
          }
          addr2 = sock.daddr;
          port = sock.dport;
        } else {
          addr2 = sock.saddr || 0;
          port = sock.sport || 0;
        }
        return { addr: addr2, port };
      },
      sendmsg(sock, buffer, offset, length, addr2, port) {
        if (sock.type === 2) {
          if (addr2 === void 0 || port === void 0) {
            addr2 = sock.daddr;
            port = sock.dport;
          }
          if (addr2 === void 0 || port === void 0) {
            throw new FS.ErrnoError(17);
          }
        } else {
          addr2 = sock.daddr;
          port = sock.dport;
        }
        var dest = SOCKFS.websocket_sock_ops.getPeer(sock, addr2, port);
        if (sock.type === 1) {
          if (!dest || dest.socket.readyState === dest.socket.CLOSING || dest.socket.readyState === dest.socket.CLOSED) {
            throw new FS.ErrnoError(53);
          }
        }
        if (ArrayBuffer.isView(buffer)) {
          offset += buffer.byteOffset;
          buffer = buffer.buffer;
        }
        var data2 = buffer.slice(offset, offset + length);
        if (!dest || dest.socket.readyState !== dest.socket.OPEN) {
          if (sock.type === 2) {
            if (!dest || dest.socket.readyState === dest.socket.CLOSING || dest.socket.readyState === dest.socket.CLOSED) {
              dest = SOCKFS.websocket_sock_ops.createPeer(
                sock,
                addr2,
                port
              );
            }
          }
          dest.msg_send_queue.push(data2);
          return length;
        }
        try {
          dest.socket.send(data2);
          return length;
        } catch (e) {
          throw new FS.ErrnoError(28);
        }
      },
      recvmsg(sock, length, flags2) {
        if (sock.type === 1 && sock.server) {
          throw new FS.ErrnoError(53);
        }
        var queued = sock.recv_queue.shift();
        if (!queued) {
          if (sock.type === 1) {
            var dest = SOCKFS.websocket_sock_ops.getPeer(
              sock,
              sock.daddr,
              sock.dport
            );
            if (!dest) {
              throw new FS.ErrnoError(53);
            }
            if (dest.socket.readyState === dest.socket.CLOSING || dest.socket.readyState === dest.socket.CLOSED) {
              return null;
            }
            throw new FS.ErrnoError(6);
          }
          throw new FS.ErrnoError(6);
        }
        var queuedLength = queued.data.byteLength || queued.data.length;
        var queuedOffset = queued.data.byteOffset || 0;
        var queuedBuffer = queued.data.buffer || queued.data;
        var bytesRead = Math.min(length, queuedLength);
        var res = {
          buffer: new Uint8Array(
            queuedBuffer,
            queuedOffset,
            bytesRead
          ),
          addr: queued.addr,
          port: queued.port
        };
        if (flags2 & 2) {
          bytesRead = 0;
        }
        if (sock.type === 1 && bytesRead < queuedLength) {
          var bytesRemaining = queuedLength - bytesRead;
          queued.data = new Uint8Array(
            queuedBuffer,
            queuedOffset + bytesRead,
            bytesRemaining
          );
          sock.recv_queue.unshift(queued);
        }
        return res;
      }
    }
  };
  var getSocketFromFD = (fd) => {
    var socket = SOCKFS.getSocket(fd);
    if (!socket) throw new FS.ErrnoError(8);
    return socket;
  };
  var inetPton4 = (str) => {
    var b4 = str.split(".");
    for (var i = 0; i < 4; i++) {
      var tmp = Number(b4[i]);
      if (isNaN(tmp)) return null;
      b4[i] = tmp;
    }
    return (b4[0] | b4[1] << 8 | b4[2] << 16 | b4[3] << 24) >>> 0;
  };
  var inetPton6 = (str) => {
    var words;
    var w3, offset, z3;
    var valid6regx = /^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i;
    var parts = [];
    if (!valid6regx.test(str)) {
      return null;
    }
    if (str === "::") {
      return [0, 0, 0, 0, 0, 0, 0, 0];
    }
    if (str.startsWith("::")) {
      str = str.replace("::", "Z:");
    } else {
      str = str.replace("::", ":Z:");
    }
    if (str.indexOf(".") > 0) {
      str = str.replace(new RegExp("[.]", "g"), ":");
      words = str.split(":");
      words[words.length - 4] = Number(words[words.length - 4]) + Number(words[words.length - 3]) * 256;
      words[words.length - 3] = Number(words[words.length - 2]) + Number(words[words.length - 1]) * 256;
      words = words.slice(0, words.length - 2);
    } else {
      words = str.split(":");
    }
    offset = 0;
    z3 = 0;
    for (w3 = 0; w3 < words.length; w3++) {
      if (typeof words[w3] == "string") {
        if (words[w3] === "Z") {
          for (z3 = 0; z3 < 8 - words.length + 1; z3++) {
            parts[w3 + z3] = 0;
          }
          offset = z3 - 1;
        } else {
          parts[w3 + offset] = _htons(parseInt(words[w3], 16));
        }
      } else {
        parts[w3 + offset] = words[w3];
      }
    }
    return [
      parts[1] << 16 | parts[0],
      parts[3] << 16 | parts[2],
      parts[5] << 16 | parts[4],
      parts[7] << 16 | parts[6]
    ];
  };
  var writeSockaddr = (sa, family, addr2, port, addrlen) => {
    switch (family) {
      case 2:
        addr2 = inetPton4(addr2);
        zeroMemory(sa, 16);
        if (addrlen) {
          HEAP32[addrlen >> 2] = 16;
        }
        HEAP16[sa >> 1] = family;
        HEAP32[sa + 4 >> 2] = addr2;
        HEAP16[sa + 2 >> 1] = _htons(port);
        break;
      case 10:
        addr2 = inetPton6(addr2);
        zeroMemory(sa, 28);
        if (addrlen) {
          HEAP32[addrlen >> 2] = 28;
        }
        HEAP32[sa >> 2] = family;
        HEAP32[sa + 8 >> 2] = addr2[0];
        HEAP32[sa + 12 >> 2] = addr2[1];
        HEAP32[sa + 16 >> 2] = addr2[2];
        HEAP32[sa + 20 >> 2] = addr2[3];
        HEAP16[sa + 2 >> 1] = _htons(port);
        break;
      default:
        return 5;
    }
    return 0;
  };
  var DNS = {
    address_map: { id: 1, addrs: {}, names: {} },
    lookup_name(name2) {
      var res = inetPton4(name2);
      if (res !== null) {
        return name2;
      }
      res = inetPton6(name2);
      if (res !== null) {
        return name2;
      }
      var addr2;
      if (DNS.address_map.addrs[name2]) {
        addr2 = DNS.address_map.addrs[name2];
      } else {
        var id = DNS.address_map.id++;
        addr2 = "172.29." + (id & 255) + "." + (id & 65280);
        DNS.address_map.names[addr2] = name2;
        DNS.address_map.addrs[name2] = addr2;
      }
      return addr2;
    },
    lookup_addr(addr2) {
      if (DNS.address_map.names[addr2]) {
        return DNS.address_map.names[addr2];
      }
      return null;
    }
  };
  function ___syscall_accept4(fd, addr2, addrlen, flags2, d1, d22) {
    try {
      var sock = getSocketFromFD(fd);
      var newsock = sock.sock_ops.accept(sock);
      if (addr2) {
        var errno = writeSockaddr(
          addr2,
          newsock.family,
          DNS.lookup_name(newsock.daddr),
          newsock.dport,
          addrlen
        );
      }
      return newsock.stream.fd;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_accept4.sig = "iippiii";
  var inetNtop4 = (addr2) => (addr2 & 255) + "." + (addr2 >> 8 & 255) + "." + (addr2 >> 16 & 255) + "." + (addr2 >> 24 & 255);
  var inetNtop6 = (ints) => {
    var str = "";
    var word = 0;
    var longest = 0;
    var lastzero = 0;
    var zstart = 0;
    var len = 0;
    var i = 0;
    var parts = [
      ints[0] & 65535,
      ints[0] >> 16,
      ints[1] & 65535,
      ints[1] >> 16,
      ints[2] & 65535,
      ints[2] >> 16,
      ints[3] & 65535,
      ints[3] >> 16
    ];
    var hasipv4 = true;
    var v4part = "";
    for (i = 0; i < 5; i++) {
      if (parts[i] !== 0) {
        hasipv4 = false;
        break;
      }
    }
    if (hasipv4) {
      v4part = inetNtop4(parts[6] | parts[7] << 16);
      if (parts[5] === -1) {
        str = "::ffff:";
        str += v4part;
        return str;
      }
      if (parts[5] === 0) {
        str = "::";
        if (v4part === "0.0.0.0") v4part = "";
        if (v4part === "0.0.0.1") v4part = "1";
        str += v4part;
        return str;
      }
    }
    for (word = 0; word < 8; word++) {
      if (parts[word] === 0) {
        if (word - lastzero > 1) {
          len = 0;
        }
        lastzero = word;
        len++;
      }
      if (len > longest) {
        longest = len;
        zstart = word - longest + 1;
      }
    }
    for (word = 0; word < 8; word++) {
      if (longest > 1) {
        if (parts[word] === 0 && word >= zstart && word < zstart + longest) {
          if (word === zstart) {
            str += ":";
            if (zstart === 0) str += ":";
          }
          continue;
        }
      }
      str += Number(_ntohs(parts[word] & 65535)).toString(16);
      str += word < 7 ? ":" : "";
    }
    return str;
  };
  var readSockaddr = (sa, salen) => {
    var family = HEAP16[sa >> 1];
    var port = _ntohs(HEAPU16[sa + 2 >> 1]);
    var addr2;
    switch (family) {
      case 2:
        if (salen !== 16) {
          return { errno: 28 };
        }
        addr2 = HEAP32[sa + 4 >> 2];
        addr2 = inetNtop4(addr2);
        break;
      case 10:
        if (salen !== 28) {
          return { errno: 28 };
        }
        addr2 = [
          HEAP32[sa + 8 >> 2],
          HEAP32[sa + 12 >> 2],
          HEAP32[sa + 16 >> 2],
          HEAP32[sa + 20 >> 2]
        ];
        addr2 = inetNtop6(addr2);
        break;
      default:
        return { errno: 5 };
    }
    return { family, addr: addr2, port };
  };
  var getSocketAddress = (addrp, addrlen) => {
    var info2 = readSockaddr(addrp, addrlen);
    if (info2.errno) throw new FS.ErrnoError(info2.errno);
    info2.addr = DNS.lookup_addr(info2.addr) || info2.addr;
    return info2;
  };
  function ___syscall_bind(fd, addr2, addrlen, d1, d22, d3) {
    try {
      var sock = getSocketFromFD(fd);
      var info2 = getSocketAddress(addr2, addrlen);
      sock.sock_ops.bind(sock, info2.addr, info2.port);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_bind.sig = "iippiii";
  var SYSCALLS = {
    DEFAULT_POLLMASK: 5,
    calculateAt(dirfd, path, allowEmpty) {
      if (PATH.isAbs(path)) {
        return path;
      }
      var dir;
      if (dirfd === -100) {
        dir = FS.cwd();
      } else {
        var dirstream = SYSCALLS.getStreamFromFD(dirfd);
        dir = dirstream.path;
      }
      if (path.length == 0) {
        if (!allowEmpty) {
          throw new FS.ErrnoError(44);
        }
        return dir;
      }
      return dir + "/" + path;
    },
    writeStat(buf, stat) {
      HEAPU32[buf >> 2] = stat.dev;
      HEAPU32[buf + 4 >> 2] = stat.mode;
      HEAPU32[buf + 8 >> 2] = stat.nlink;
      HEAPU32[buf + 12 >> 2] = stat.uid;
      HEAPU32[buf + 16 >> 2] = stat.gid;
      HEAPU32[buf + 20 >> 2] = stat.rdev;
      HEAP64[buf + 24 >> 3] = BigInt(stat.size);
      HEAP32[buf + 32 >> 2] = 4096;
      HEAP32[buf + 36 >> 2] = stat.blocks;
      var atime = stat.atime.getTime();
      var mtime = stat.mtime.getTime();
      var ctime = stat.ctime.getTime();
      HEAP64[buf + 40 >> 3] = BigInt(Math.floor(atime / 1e3));
      HEAPU32[buf + 48 >> 2] = atime % 1e3 * 1e3 * 1e3;
      HEAP64[buf + 56 >> 3] = BigInt(Math.floor(mtime / 1e3));
      HEAPU32[buf + 64 >> 2] = mtime % 1e3 * 1e3 * 1e3;
      HEAP64[buf + 72 >> 3] = BigInt(Math.floor(ctime / 1e3));
      HEAPU32[buf + 80 >> 2] = ctime % 1e3 * 1e3 * 1e3;
      HEAP64[buf + 88 >> 3] = BigInt(stat.ino);
      return 0;
    },
    writeStatFs(buf, stats) {
      HEAPU32[buf + 4 >> 2] = stats.bsize;
      HEAPU32[buf + 60 >> 2] = stats.bsize;
      HEAP64[buf + 8 >> 3] = BigInt(stats.blocks);
      HEAP64[buf + 16 >> 3] = BigInt(stats.bfree);
      HEAP64[buf + 24 >> 3] = BigInt(stats.bavail);
      HEAP64[buf + 32 >> 3] = BigInt(stats.files);
      HEAP64[buf + 40 >> 3] = BigInt(stats.ffree);
      HEAPU32[buf + 48 >> 2] = stats.fsid;
      HEAPU32[buf + 64 >> 2] = stats.flags;
      HEAPU32[buf + 56 >> 2] = stats.namelen;
    },
    doMsync(addr2, stream, len, flags2, offset) {
      if (!FS.isFile(stream.node.mode)) {
        throw new FS.ErrnoError(43);
      }
      if (flags2 & 2) {
        return 0;
      }
      var buffer = HEAPU8.slice(addr2, addr2 + len);
      FS.msync(stream, buffer, offset, len, flags2);
    },
    getStreamFromFD(fd) {
      var stream = FS.getStreamChecked(fd);
      return stream;
    },
    varargs: void 0,
    getStr(ptr) {
      var ret = UTF8ToString(ptr);
      return ret;
    }
  };
  function ___syscall_chdir(path) {
    try {
      path = SYSCALLS.getStr(path);
      FS.chdir(path);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_chdir.sig = "ip";
  function ___syscall_chmod(path, mode) {
    try {
      path = SYSCALLS.getStr(path);
      FS.chmod(path, mode);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_chmod.sig = "ipi";
  var allocateUTF8OnStack = (...args2) => stringToUTF8OnStack(...args2);
  var onInits = [];
  var addOnInit = (cb) => onInits.push(cb);
  function _js_getpid() {
    return PHPLoader.processId ?? 42;
  }
  function _js_wasm_trace(format, ...args2) {
    if (PHPLoader.trace instanceof Function) {
      PHPLoader.trace(_js_getpid(), format, ...args2);
    }
  }
  var PHPWASM = {
    O_APPEND: 1024,
    O_NONBLOCK: 2048,
    POLLHUP: 16,
    SETFL_MASK: 3072,
    socketTimeouts: /* @__PURE__ */ new Map(),
    init: function() {
      if (PHPLoader.bindUserSpace) {
        addOnInit(() => {
          if (typeof PHPLoader.processId !== "number") {
            throw new Error(
              "PHPLoader.processId must be set before init"
            );
          }
          Module["userSpace"] = PHPLoader.bindUserSpace({
            pid: PHPLoader.processId,
            constants: {
              F_GETFL: Number("3"),
              O_ACCMODE: Number("2097155"),
              O_RDONLY: Number("0"),
              O_WRONLY: Number("1"),
              O_APPEND: Number("1024"),
              O_NONBLOCK: Number("2048"),
              F_SETFL: Number("4"),
              F_GETLK: Number("12"),
              F_SETLK: Number("13"),
              F_SETLKW: Number("14"),
              SEEK_SET: Number("0"),
              SEEK_CUR: Number("1"),
              SEEK_END: Number("2"),
              F_GETFL: Number("3"),
              O_ACCMODE: Number("2097155"),
              O_RDONLY: Number("0"),
              O_WRONLY: Number("1"),
              O_APPEND: Number("1024"),
              O_NONBLOCK: Number("2048"),
              F_SETFL: Number("4"),
              F_GETLK: Number("12"),
              F_SETLK: Number("13"),
              F_SETLKW: Number("14"),
              SEEK_SET: Number("0"),
              SEEK_CUR: Number("1"),
              SEEK_END: Number("2"),
              F_RDLCK: 0,
              F_WRLCK: 1,
              F_UNLCK: 2,
              LOCK_SH: 1,
              LOCK_EX: 2,
              LOCK_NB: 4,
              LOCK_UN: 8
            },
            errnoCodes: ERRNO_CODES,
            memory: {
              HEAP8: {
                get(offset) {
                  return HEAP8[offset];
                },
                set(offset, value) {
                  HEAP8[offset] = value;
                }
              },
              HEAPU8: {
                get(offset) {
                  return HEAPU8[offset];
                },
                set(offset, value) {
                  HEAPU8[offset] = value;
                }
              },
              HEAP16: {
                get(offset) {
                  return HEAP16[offset];
                },
                set(offset, value) {
                  HEAP16[offset] = value;
                }
              },
              HEAPU16: {
                get(offset) {
                  return HEAPU16[offset];
                },
                set(offset, value) {
                  HEAPU16[offset] = value;
                }
              },
              HEAP32: {
                get(offset) {
                  return HEAP32[offset];
                },
                set(offset, value) {
                  HEAP32[offset] = value;
                }
              },
              HEAPU32: {
                get(offset) {
                  return HEAPU32[offset];
                },
                set(offset, value) {
                  HEAPU32[offset] = value;
                }
              },
              HEAPF32: {
                get(offset) {
                  return HEAPF32[offset];
                },
                set(offset, value) {
                  HEAPF32[offset] = value;
                }
              },
              HEAP64: {
                get(offset) {
                  return HEAP64[offset];
                },
                set(offset, value) {
                  HEAP64[offset] = value;
                }
              },
              HEAPU64: {
                get(offset) {
                  return HEAPU64[offset];
                },
                set(offset, value) {
                  HEAPU64[offset] = value;
                }
              },
              HEAPF64: {
                get(offset) {
                  return HEAPF64[offset];
                },
                set(offset, value) {
                  HEAPF64[offset] = value;
                }
              }
            },
            wasmImports: Object.assign(
              {},
              wasmImports,
              typeof _builtin_fd_close === "function" ? { builtin_fd_close: _builtin_fd_close } : {},
              typeof _builtin_fcntl64 === "function" ? { builtin_fcntl64: _builtin_fcntl64 } : {}
            ),
            wasmExports,
            syscalls: SYSCALLS,
            FS,
            PROXYFS,
            NODEFS
          });
        });
      }
      Module["ENV"] = Module["ENV"] || {};
      Module["ENV"]["PATH"] = [
        Module["ENV"]["PATH"],
        "/internal/shared/bin"
      ].filter(Boolean).join(":");
      FS.mkdir("/request");
      FS.mkdir("/internal");
      if (PHPLoader.nativeInternalDirPath) {
        FS.mount(
          FS.filesystems.NODEFS,
          { root: PHPLoader.nativeInternalDirPath },
          "/internal"
        );
      }
      FS.mkdirTree("/internal/shared");
      FS.mkdirTree("/internal/shared/preload");
      FS.mkdirTree("/internal/shared/bin");
      const originalOnRuntimeInitialized = Module["onRuntimeInitialized"];
      Module["onRuntimeInitialized"] = () => {
        const { node: phpBinaryNode } = FS.lookupPath(
          "/internal/shared/bin/php",
          { noent_okay: true }
        );
        if (!phpBinaryNode) {
          FS.writeFile(
            "/internal/shared/bin/php",
            new TextEncoder().encode('#!/bin/sh\nphp "$@"')
          );
          FS.chmod("/internal/shared/bin/php", 493);
        }
        originalOnRuntimeInitialized();
      };
      FS.registerDevice(FS.makedev(64, 0), {
        open: () => {
        },
        close: () => {
        },
        read: () => 0,
        write: (stream, buffer, offset, length, pos) => {
          const chunk = buffer.subarray(offset, offset + length);
          PHPWASM.onStdout(chunk);
          return length;
        }
      });
      FS.mkdev("/request/stdout", FS.makedev(64, 0));
      FS.registerDevice(FS.makedev(63, 0), {
        open: () => {
        },
        close: () => {
        },
        read: () => 0,
        write: (stream, buffer, offset, length, pos) => {
          const chunk = buffer.subarray(offset, offset + length);
          PHPWASM.onStderr(chunk);
          return length;
        }
      });
      FS.mkdev("/request/stderr", FS.makedev(63, 0));
      FS.registerDevice(FS.makedev(62, 0), {
        open: () => {
        },
        close: () => {
        },
        read: () => 0,
        write: (stream, buffer, offset, length, pos) => {
          const chunk = buffer.subarray(offset, offset + length);
          PHPWASM.onHeaders(chunk);
          return length;
        }
      });
      FS.mkdev("/request/headers", FS.makedev(62, 0));
      PHPWASM.EventEmitter = ENVIRONMENT_IS_NODE ? __require("events").EventEmitter : class EventEmitter {
        constructor() {
          this.listeners = {};
        }
        emit(eventName, data2) {
          if (this.listeners[eventName]) {
            this.listeners[eventName].forEach(
              (callback) => {
                callback(data2);
              }
            );
          }
        }
        once(eventName, callback) {
          const self2 = this;
          function removedCallback() {
            callback(...arguments);
            self2.removeListener(eventName, removedCallback);
          }
          this.on(eventName, removedCallback);
        }
        removeAllListeners(eventName) {
          if (eventName) {
            delete this.listeners[eventName];
          } else {
            this.listeners = {};
          }
        }
        removeListener(eventName, callback) {
          if (this.listeners[eventName]) {
            const idx = this.listeners[eventName].indexOf(callback);
            if (idx !== -1) {
              this.listeners[eventName].splice(idx, 1);
            }
          }
        }
      };
      PHPWASM.processTable = {};
      PHPWASM.input_devices = {};
      const originalWrite = TTY.stream_ops.write;
      TTY.stream_ops.write = function(stream, ...rest) {
        const retval = originalWrite(stream, ...rest);
        stream.tty.ops.fsync(stream.tty);
        return retval;
      };
      const originalPutChar = TTY.stream_ops.put_char;
      TTY.stream_ops.put_char = function(tty, val) {
        if (val === 10) tty.output.push(val);
        return originalPutChar(tty, val);
      };
    },
    onHeaders: function(chunk) {
      if (Module["onHeaders"]) {
        Module["onHeaders"](chunk);
        return;
      }
      console.log("headers", { chunk });
    },
    onStdout: function(chunk) {
      if (Module["onStdout"]) {
        Module["onStdout"](chunk);
        return;
      }
      if (ENVIRONMENT_IS_NODE) {
        process.stdout.write(chunk);
      } else {
        console.log("stdout", { chunk });
      }
    },
    onStderr: function(chunk) {
      if (Module["onStderr"]) {
        Module["onStderr"](chunk);
        return;
      }
      if (ENVIRONMENT_IS_NODE) {
        process.stderr.write(chunk);
      } else {
        console.warn("stderr", { chunk });
      }
    },
    getAllWebSockets: function(sock) {
      const webSockets = /* @__PURE__ */ new Set();
      if (sock.server) {
        sock.server.clients.forEach((ws) => {
          webSockets.add(ws);
        });
      }
      for (const peer of PHPWASM.getAllPeers(sock)) {
        webSockets.add(peer.socket);
      }
      return Array.from(webSockets);
    },
    getAllPeers: function(sock) {
      const peers = /* @__PURE__ */ new Set();
      if (sock.server) {
        sock.pending.filter((pending) => pending.peers).forEach((pending) => {
          for (const peer of Object.values(pending.peers)) {
            peers.add(peer);
          }
        });
      }
      if (sock.peers) {
        for (const peer of Object.values(sock.peers)) {
          peers.add(peer);
        }
      }
      return Array.from(peers);
    },
    awaitData: function(ws) {
      return PHPWASM.awaitEvent(ws, "message");
    },
    awaitConnection: function(ws) {
      if (ws.OPEN === ws.readyState) {
        return [Promise.resolve(), PHPWASM.noop];
      }
      return PHPWASM.awaitEvent(ws, "open");
    },
    awaitClose: function(ws) {
      if ([ws.CLOSING, ws.CLOSED].includes(ws.readyState)) {
        return [Promise.resolve(), PHPWASM.noop];
      }
      return PHPWASM.awaitEvent(ws, "close");
    },
    awaitError: function(ws) {
      if ([ws.CLOSING, ws.CLOSED].includes(ws.readyState)) {
        return [Promise.resolve(), PHPWASM.noop];
      }
      return PHPWASM.awaitEvent(ws, "error");
    },
    awaitEvent: function(ws, event) {
      let resolve;
      const listener = () => {
        resolve();
      };
      const promise = new Promise(function(_resolve) {
        resolve = _resolve;
        ws.once(event, listener);
      });
      const cancel = () => {
        ws.removeListener(event, listener);
        setTimeout(resolve);
      };
      return [promise, cancel];
    },
    noop: function() {
    },
    parseSocketTimeout: function(optionValuePtr, optionLen) {
      if (!optionValuePtr || optionLen < 8) {
        return null;
      }
      let seconds;
      let microseconds;
      if (optionLen >= 16) {
        seconds = Number(HEAP64[optionValuePtr >> 3]);
        microseconds = Number(HEAP64[optionValuePtr + 8 >> 3]);
      } else {
        seconds = HEAP32[optionValuePtr >> 2];
        microseconds = HEAP32[optionValuePtr + 4 >> 2];
      }
      if (!Number.isFinite(seconds) || !Number.isFinite(microseconds) || seconds < 0 || microseconds < 0) {
        return null;
      }
      return seconds * 1e3 + Math.ceil(microseconds / 1e3);
    },
    spawnProcess: function(command, args2, options) {
      if (Module["spawnProcess"]) {
        const spawned = Module["spawnProcess"](command, args2, {
          ...options,
          shell: true,
          stdio: ["pipe", "pipe", "pipe"]
        });
        if (spawned && !("then" in spawned) && "on" in spawned) {
          return spawned;
        }
        return Promise.resolve(spawned).then(function(spawned2) {
          if (!spawned2 || !spawned2.on) {
            throw new Error(
              "spawnProcess() must return an EventEmitter but returned a different type."
            );
          }
          return spawned2;
        });
      }
      const e = new Error(
        "popen(), proc_open() etc. are unsupported on this PHP instance. Call php.setSpawnHandler() and provide a callback to handle spawning processes, or disable a popen(), proc_open() and similar functions via php.ini."
      );
      e.code = "SPAWN_UNSUPPORTED";
      throw e;
    },
    shutdownSocket: function(socketd, how) {
      PHPWASM.socketTimeouts.delete(socketd);
      const sock = getSocketFromFD(socketd);
      const peer = Object.values(sock.peers)[0];
      if (!peer) {
        return -1;
      }
      try {
        peer.socket.close();
        SOCKFS.websocket_sock_ops.removePeer(sock, peer);
        return 0;
      } catch (e) {
        console.log("Socket shutdown error", e);
        return -1;
      }
    }
  };
  function _wasm_connect(sockfd, addr2, addrlen) {
    if (!("Suspending" in WebAssembly)) {
      var sock = getSocketFromFD(sockfd);
      var info2 = getSocketAddress(addr2, addrlen);
      sock.sock_ops.connect(sock, info2.addr, info2.port);
      return 0;
    }
    return Asyncify.handleSleep((wakeUp) => {
      let sock2;
      try {
        sock2 = getSocketFromFD(sockfd);
      } catch (e) {
        wakeUp(-ERRNO_CODES.EBADF);
        return;
      }
      if (!sock2) {
        wakeUp(-ERRNO_CODES.EBADF);
        return;
      }
      let info3;
      try {
        info3 = getSocketAddress(addr2, addrlen);
      } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) {
          wakeUp(-ERRNO_CODES.EFAULT);
          return;
        }
        wakeUp(-e.errno);
        return;
      }
      try {
        sock2.sock_ops.connect(sock2, info3.addr, info3.port);
      } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) {
          wakeUp(-ERRNO_CODES.ECONNREFUSED);
          return;
        }
        wakeUp(-e.errno);
        return;
      }
      const webSockets = PHPWASM.getAllWebSockets(sock2);
      if (!webSockets.length) {
        wakeUp(-ERRNO_CODES.ECONNREFUSED);
        return;
      }
      const ws = webSockets[0];
      if (ws.readyState === ws.OPEN) {
        wakeUp(0);
        return;
      }
      if (ws.readyState === ws.CLOSING || ws.readyState === ws.CLOSED) {
        wakeUp(-ERRNO_CODES.ECONNREFUSED);
        return;
      }
      const sendTimeout = PHPWASM.socketTimeouts.get(sockfd)?.send;
      const timeout = sendTimeout ?? 3e4;
      let resolved = false;
      let timeoutId;
      let handleOpen;
      let handleError;
      let handleClose;
      const peer = PHPWASM.getAllPeers(sock2).find(
        (candidate) => candidate.socket === ws
      );
      const cleanupConnectListeners = () => {
        if (typeof timeoutId !== "undefined") {
          clearTimeout(timeoutId);
        }
        ws.removeEventListener("open", handleOpen);
        ws.removeEventListener("error", handleError);
        ws.removeEventListener("close", handleClose);
      };
      const cleanupFailedConnect = (errno) => {
        try {
          if (ws.readyState !== ws.CLOSING && ws.readyState !== ws.CLOSED) {
            ws.close();
          }
        } catch (e) {
        }
        if (peer) {
          SOCKFS.websocket_sock_ops.removePeer(sock2, peer);
        }
        sock2.connecting = false;
        sock2.error = errno;
      };
      const finishConnect = (result) => {
        if (!resolved) {
          resolved = true;
          cleanupConnectListeners();
          if (result < 0) {
            cleanupFailedConnect(-result);
          }
          wakeUp(result);
        }
      };
      if (timeout > 0) {
        timeoutId = setTimeout(() => {
          finishConnect(-ERRNO_CODES.ETIMEDOUT);
        }, timeout);
      }
      handleOpen = () => {
        finishConnect(0);
      };
      handleError = () => {
        finishConnect(-ERRNO_CODES.ECONNREFUSED);
      };
      handleClose = () => {
        finishConnect(-ERRNO_CODES.ECONNREFUSED);
      };
      ws.addEventListener("open", handleOpen);
      ws.addEventListener("error", handleError);
      ws.addEventListener("close", handleClose);
    });
  }
  function ___syscall_connect(sockfd, addr2, addrlen, d1, d22, d3) {
    return _wasm_connect(sockfd, addr2, addrlen);
  }
  ___syscall_connect.sig = "iippiii";
  function ___syscall_dup(fd) {
    try {
      var old = SYSCALLS.getStreamFromFD(fd);
      return FS.dupStream(old).fd;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_dup.sig = "ii";
  function ___syscall_dup3(fd, newfd, flags2) {
    try {
      var old = SYSCALLS.getStreamFromFD(fd);
      if (old.fd === newfd) return -28;
      if (newfd < 0 || newfd >= FS.MAX_OPEN_FDS) return -8;
      var existing = FS.getStream(newfd);
      if (existing) FS.close(existing);
      return FS.dupStream(old, newfd).fd;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_dup3.sig = "iiii";
  function ___syscall_faccessat(dirfd, path, amode, flags2) {
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      if (amode & ~7) {
        return -28;
      }
      var lookup = FS.lookupPath(path, { follow: true });
      var node = lookup.node;
      if (!node) {
        return -44;
      }
      var perms = "";
      if (amode & 4) perms += "r";
      if (amode & 2) perms += "w";
      if (amode & 1) perms += "x";
      if (perms && FS.nodePermissions(node, perms)) {
        return -2;
      }
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_faccessat.sig = "iipii";
  function ___syscall_fchmod(fd, mode) {
    try {
      FS.fchmod(fd, mode);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fchmod.sig = "iii";
  function ___syscall_fchown32(fd, owner, group) {
    try {
      FS.fchown(fd, owner, group);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fchown32.sig = "iiii";
  function ___syscall_fchownat(dirfd, path, owner, group, flags2) {
    try {
      path = SYSCALLS.getStr(path);
      var nofollow = flags2 & 256;
      flags2 = flags2 & ~256;
      path = SYSCALLS.calculateAt(dirfd, path);
      (nofollow ? FS.lchown : FS.chown)(path, owner, group);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fchownat.sig = "iipiii";
  var syscallGetVarargI = () => {
    var ret = HEAP32[+SYSCALLS.varargs >> 2];
    SYSCALLS.varargs += 4;
    return ret;
  };
  var syscallGetVarargP = syscallGetVarargI;
  function ___syscall_fcntl64(fd, cmd, varargs) {
    SYSCALLS.varargs = varargs;
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      switch (cmd) {
        case 0: {
          var arg2 = syscallGetVarargI();
          if (arg2 < 0) {
            return -28;
          }
          while (FS.streams[arg2]) {
            arg2++;
          }
          var newStream;
          newStream = FS.dupStream(stream, arg2);
          return newStream.fd;
        }
        case 1:
        case 2:
          return 0;
        case 3:
          return stream.flags;
        case 4: {
          var arg2 = syscallGetVarargI();
          stream.flags |= arg2;
          return 0;
        }
        case 12: {
          var arg2 = syscallGetVarargP();
          var offset = 0;
          HEAP16[arg2 + offset >> 1] = 2;
          return 0;
        }
        case 13:
        case 14:
          return 0;
      }
      return -28;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fcntl64.sig = "iiip";
  function ___syscall_fdatasync(fd) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fdatasync.sig = "ii";
  function ___syscall_fstat64(fd, buf) {
    try {
      return SYSCALLS.writeStat(buf, FS.fstat(fd));
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_fstat64.sig = "iip";
  var INT53_MAX = 9007199254740992;
  var INT53_MIN = -9007199254740992;
  var bigintToI53Checked = (num) => num < INT53_MIN || num > INT53_MAX ? NaN : Number(num);
  function ___syscall_ftruncate64(fd, length) {
    length = bigintToI53Checked(length);
    try {
      if (isNaN(length)) return -61;
      FS.ftruncate(fd, length);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_ftruncate64.sig = "iij";
  function ___syscall_getcwd(buf, size) {
    try {
      if (size === 0) return -28;
      var cwd = FS.cwd();
      var cwdLengthInBytes = lengthBytesUTF8(cwd) + 1;
      if (size < cwdLengthInBytes) return -68;
      stringToUTF8(cwd, buf, size);
      return cwdLengthInBytes;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_getcwd.sig = "ipp";
  function ___syscall_getdents64(fd, dirp, count) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      stream.getdents ||= FS.readdir(stream.path);
      var struct_size = 280;
      var pos = 0;
      var off = FS.llseek(stream, 0, 1);
      var startIdx = Math.floor(off / struct_size);
      var endIdx = Math.min(
        stream.getdents.length,
        startIdx + Math.floor(count / struct_size)
      );
      for (var idx = startIdx; idx < endIdx; idx++) {
        var id;
        var type;
        var name2 = stream.getdents[idx];
        if (name2 === ".") {
          id = stream.node.id;
          type = 4;
        } else if (name2 === "..") {
          var lookup = FS.lookupPath(stream.path, { parent: true });
          id = lookup.node.id;
          type = 4;
        } else {
          var child;
          try {
            child = FS.lookupNode(stream.node, name2);
          } catch (e) {
            if (e?.errno === 28) {
              continue;
            }
            throw e;
          }
          id = child.id;
          type = FS.isChrdev(child.mode) ? 2 : FS.isDir(child.mode) ? 4 : FS.isLink(child.mode) ? 10 : 8;
        }
        HEAP64[dirp + pos >> 3] = BigInt(id);
        HEAP64[dirp + pos + 8 >> 3] = BigInt((idx + 1) * struct_size);
        HEAP16[dirp + pos + 16 >> 1] = 280;
        HEAP8[dirp + pos + 18] = type;
        stringToUTF8(name2, dirp + pos + 19, 256);
        pos += struct_size;
      }
      FS.llseek(stream, idx * struct_size, 0);
      return pos;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_getdents64.sig = "iipp";
  function ___syscall_getpeername(fd, addr2, addrlen, d1, d22, d3) {
    try {
      var sock = getSocketFromFD(fd);
      if (!sock.daddr) {
        return -53;
      }
      var errno = writeSockaddr(
        addr2,
        sock.family,
        DNS.lookup_name(sock.daddr),
        sock.dport,
        addrlen
      );
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_getpeername.sig = "iippiii";
  function ___syscall_getsockname(fd, addr2, addrlen, d1, d22, d3) {
    try {
      var sock = getSocketFromFD(fd);
      var errno = writeSockaddr(
        addr2,
        sock.family,
        DNS.lookup_name(sock.saddr || "0.0.0.0"),
        sock.sport,
        addrlen
      );
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_getsockname.sig = "iippiii";
  function ___syscall_getsockopt(fd, level, optname, optval, optlen, d1) {
    try {
      var sock = getSocketFromFD(fd);
      if (level === 1) {
        if (optname === 4) {
          HEAP32[optval >> 2] = sock.error;
          HEAP32[optlen >> 2] = 4;
          sock.error = null;
          return 0;
        }
      }
      return -50;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_getsockopt.sig = "iiiippi";
  function ___syscall_ioctl(fd, op, varargs) {
    SYSCALLS.varargs = varargs;
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      switch (op) {
        case 21509: {
          if (!stream.tty) return -59;
          return 0;
        }
        case 21505: {
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tcgets) {
            var termios = stream.tty.ops.ioctl_tcgets(stream);
            var argp = syscallGetVarargP();
            HEAP32[argp >> 2] = termios.c_iflag || 0;
            HEAP32[argp + 4 >> 2] = termios.c_oflag || 0;
            HEAP32[argp + 8 >> 2] = termios.c_cflag || 0;
            HEAP32[argp + 12 >> 2] = termios.c_lflag || 0;
            for (var i = 0; i < 32; i++) {
              HEAP8[argp + i + 17] = termios.c_cc[i] || 0;
            }
            return 0;
          }
          return 0;
        }
        case 21510:
        case 21511:
        case 21512: {
          if (!stream.tty) return -59;
          return 0;
        }
        case 21506:
        case 21507:
        case 21508: {
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tcsets) {
            var argp = syscallGetVarargP();
            var c_iflag = HEAP32[argp >> 2];
            var c_oflag = HEAP32[argp + 4 >> 2];
            var c_cflag = HEAP32[argp + 8 >> 2];
            var c_lflag = HEAP32[argp + 12 >> 2];
            var c_cc = [];
            for (var i = 0; i < 32; i++) {
              c_cc.push(HEAP8[argp + i + 17]);
            }
            return stream.tty.ops.ioctl_tcsets(stream.tty, op, {
              c_iflag,
              c_oflag,
              c_cflag,
              c_lflag,
              c_cc
            });
          }
          return 0;
        }
        case 21519: {
          if (!stream.tty) return -59;
          var argp = syscallGetVarargP();
          HEAP32[argp >> 2] = 0;
          return 0;
        }
        case 21520: {
          if (!stream.tty) return -59;
          return -28;
        }
        case 21537:
        case 21531: {
          var argp = syscallGetVarargP();
          return FS.ioctl(stream, op, argp);
        }
        case 21523: {
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tiocgwinsz) {
            var winsize = stream.tty.ops.ioctl_tiocgwinsz(
              stream.tty
            );
            var argp = syscallGetVarargP();
            HEAP16[argp >> 1] = winsize[0];
            HEAP16[argp + 2 >> 1] = winsize[1];
          }
          return 0;
        }
        case 21524: {
          if (!stream.tty) return -59;
          return 0;
        }
        case 21515: {
          if (!stream.tty) return -59;
          return 0;
        }
        default:
          return -28;
      }
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_ioctl.sig = "iiip";
  function ___syscall_listen(fd, backlog) {
    try {
      var sock = getSocketFromFD(fd);
      sock.sock_ops.listen(sock, backlog);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_listen.sig = "iiiiiii";
  function ___syscall_lstat64(path, buf) {
    try {
      path = SYSCALLS.getStr(path);
      return SYSCALLS.writeStat(buf, FS.lstat(path));
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_lstat64.sig = "ipp";
  function ___syscall_mkdirat(dirfd, path, mode) {
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      FS.mkdir(path, mode, 0);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_mkdirat.sig = "iipi";
  function ___syscall_newfstatat(dirfd, path, buf, flags2) {
    try {
      path = SYSCALLS.getStr(path);
      var nofollow = flags2 & 256;
      var allowEmpty = flags2 & 4096;
      flags2 = flags2 & ~6400;
      path = SYSCALLS.calculateAt(dirfd, path, allowEmpty);
      return SYSCALLS.writeStat(
        buf,
        nofollow ? FS.lstat(path) : FS.stat(path)
      );
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_newfstatat.sig = "iippi";
  function ___syscall_openat(dirfd, path, flags2, varargs) {
    SYSCALLS.varargs = varargs;
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      var mode = varargs ? syscallGetVarargI() : 0;
      return FS.open(path, flags2, mode).fd;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_openat.sig = "iipip";
  var PIPEFS = {
    BUCKET_BUFFER_SIZE: 8192,
    mount(mount) {
      return FS.createNode(null, "/", 16384 | 511, 0);
    },
    createPipe() {
      var pipe = { buckets: [], refcnt: 2, timestamp: /* @__PURE__ */ new Date() };
      pipe.buckets.push({
        buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),
        offset: 0,
        roffset: 0
      });
      var rName = PIPEFS.nextname();
      var wName = PIPEFS.nextname();
      var rNode = FS.createNode(PIPEFS.root, rName, 4096, 0);
      var wNode = FS.createNode(PIPEFS.root, wName, 4096, 0);
      rNode.pipe = pipe;
      wNode.pipe = pipe;
      var readableStream = FS.createStream({
        path: rName,
        node: rNode,
        flags: 0,
        seekable: false,
        stream_ops: PIPEFS.stream_ops
      });
      rNode.stream = readableStream;
      var writableStream = FS.createStream({
        path: wName,
        node: wNode,
        flags: 1,
        seekable: false,
        stream_ops: PIPEFS.stream_ops
      });
      wNode.stream = writableStream;
      return {
        readable_fd: readableStream.fd,
        writable_fd: writableStream.fd
      };
    },
    stream_ops: {
      getattr(stream) {
        var node = stream.node;
        var timestamp = node.pipe.timestamp;
        return {
          dev: 14,
          ino: node.id,
          mode: 4480,
          nlink: 1,
          uid: 0,
          gid: 0,
          rdev: 0,
          size: 0,
          atime: timestamp,
          mtime: timestamp,
          ctime: timestamp,
          blksize: 4096,
          blocks: 0
        };
      },
      poll(stream) {
        var pipe = stream.node.pipe;
        if ((stream.flags & 2097155) === 1) {
          return 256 | 4;
        }
        for (var bucket of pipe.buckets) {
          if (bucket.offset - bucket.roffset > 0) {
            return 64 | 1;
          }
        }
        return 0;
      },
      dup(stream) {
        stream.node.pipe.refcnt++;
      },
      ioctl(stream, request2, varargs) {
        return 28;
      },
      fsync(stream) {
        return 28;
      },
      read(stream, buffer, offset, length, position) {
        var pipe = stream.node.pipe;
        var currentLength = 0;
        for (var bucket of pipe.buckets) {
          currentLength += bucket.offset - bucket.roffset;
        }
        var data2 = buffer.subarray(offset, offset + length);
        if (length <= 0) {
          return 0;
        }
        if (currentLength == 0) {
          if (pipe.refcnt < 2) {
            return 0;
          }
          throw new FS.ErrnoError(6);
        }
        var toRead = Math.min(currentLength, length);
        var totalRead = toRead;
        var toRemove = 0;
        for (var bucket of pipe.buckets) {
          var bucketSize = bucket.offset - bucket.roffset;
          if (toRead <= bucketSize) {
            var tmpSlice = bucket.buffer.subarray(
              bucket.roffset,
              bucket.offset
            );
            if (toRead < bucketSize) {
              tmpSlice = tmpSlice.subarray(0, toRead);
              bucket.roffset += toRead;
            } else {
              toRemove++;
            }
            data2.set(tmpSlice);
            break;
          } else {
            var tmpSlice = bucket.buffer.subarray(
              bucket.roffset,
              bucket.offset
            );
            data2.set(tmpSlice);
            data2 = data2.subarray(tmpSlice.byteLength);
            toRead -= tmpSlice.byteLength;
            toRemove++;
          }
        }
        if (toRemove && toRemove == pipe.buckets.length) {
          toRemove--;
          pipe.buckets[toRemove].offset = 0;
          pipe.buckets[toRemove].roffset = 0;
        }
        pipe.buckets.splice(0, toRemove);
        return totalRead;
      },
      write(stream, buffer, offset, length, position) {
        var pipe = stream.node.pipe;
        var data2 = buffer.subarray(offset, offset + length);
        var dataLen = data2.byteLength;
        if (dataLen <= 0) {
          return 0;
        }
        var currBucket = null;
        if (pipe.buckets.length == 0) {
          currBucket = {
            buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),
            offset: 0,
            roffset: 0
          };
          pipe.buckets.push(currBucket);
        } else {
          currBucket = pipe.buckets[pipe.buckets.length - 1];
        }
        var freeBytesInCurrBuffer = PIPEFS.BUCKET_BUFFER_SIZE - currBucket.offset;
        if (freeBytesInCurrBuffer >= dataLen) {
          currBucket.buffer.set(data2, currBucket.offset);
          currBucket.offset += dataLen;
          return dataLen;
        } else if (freeBytesInCurrBuffer > 0) {
          currBucket.buffer.set(
            data2.subarray(0, freeBytesInCurrBuffer),
            currBucket.offset
          );
          currBucket.offset += freeBytesInCurrBuffer;
          data2 = data2.subarray(
            freeBytesInCurrBuffer,
            data2.byteLength
          );
        }
        var numBuckets = data2.byteLength / PIPEFS.BUCKET_BUFFER_SIZE | 0;
        var remElements = data2.byteLength % PIPEFS.BUCKET_BUFFER_SIZE;
        for (var i = 0; i < numBuckets; i++) {
          var newBucket = {
            buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),
            offset: PIPEFS.BUCKET_BUFFER_SIZE,
            roffset: 0
          };
          pipe.buckets.push(newBucket);
          newBucket.buffer.set(
            data2.subarray(0, PIPEFS.BUCKET_BUFFER_SIZE)
          );
          data2 = data2.subarray(
            PIPEFS.BUCKET_BUFFER_SIZE,
            data2.byteLength
          );
        }
        if (remElements > 0) {
          var newBucket = {
            buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE),
            offset: data2.byteLength,
            roffset: 0
          };
          pipe.buckets.push(newBucket);
          newBucket.buffer.set(data2);
        }
        return dataLen;
      },
      close(stream) {
        var pipe = stream.node.pipe;
        pipe.refcnt--;
        if (pipe.refcnt === 0) {
          pipe.buckets = null;
        }
      }
    },
    nextname() {
      if (!PIPEFS.nextname.current) {
        PIPEFS.nextname.current = 0;
      }
      return "pipe[" + PIPEFS.nextname.current++ + "]";
    }
  };
  function ___syscall_pipe(fdPtr) {
    try {
      if (fdPtr == 0) {
        throw new FS.ErrnoError(21);
      }
      var res = PIPEFS.createPipe();
      HEAP32[fdPtr >> 2] = res.readable_fd;
      HEAP32[fdPtr + 4 >> 2] = res.writable_fd;
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_pipe.sig = "ip";
  function ___syscall_poll(fds, nfds, timeout) {
    try {
      var nonzero = 0;
      for (var i = 0; i < nfds; i++) {
        var pollfd = fds + 8 * i;
        var fd = HEAP32[pollfd >> 2];
        var events = HEAP16[pollfd + 4 >> 1];
        var mask = 32;
        var stream = FS.getStream(fd);
        if (stream) {
          mask = SYSCALLS.DEFAULT_POLLMASK;
          if (stream.stream_ops?.poll) {
            mask = stream.stream_ops.poll(stream, -1);
          }
        }
        mask &= events | 8 | 16;
        if (mask) nonzero++;
        HEAP16[pollfd + 6 >> 1] = mask;
      }
      return nonzero;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_poll.sig = "ipii";
  function ___syscall_readlinkat(dirfd, path, buf, bufsize) {
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      if (bufsize <= 0) return -28;
      var ret = FS.readlink(path);
      var len = Math.min(bufsize, lengthBytesUTF8(ret));
      var endChar = HEAP8[buf + len];
      stringToUTF8(ret, buf, bufsize + 1);
      HEAP8[buf + len] = endChar;
      return len;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_readlinkat.sig = "iippp";
  function ___syscall_recvfrom(fd, buf, len, flags2, addr2, addrlen) {
    try {
      var sock = getSocketFromFD(fd);
      var msg = sock.sock_ops.recvmsg(
        sock,
        len,
        typeof flags2 !== "undefined" ? flags2 : 0
      );
      if (!msg) return 0;
      if (addr2) {
        var errno = writeSockaddr(
          addr2,
          sock.family,
          DNS.lookup_name(msg.addr),
          msg.port,
          addrlen
        );
      }
      HEAPU8.set(msg.buffer, buf);
      return msg.buffer.byteLength;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_recvfrom.sig = "iippipp";
  function ___syscall_renameat(olddirfd, oldpath, newdirfd, newpath) {
    try {
      oldpath = SYSCALLS.getStr(oldpath);
      newpath = SYSCALLS.getStr(newpath);
      oldpath = SYSCALLS.calculateAt(olddirfd, oldpath);
      newpath = SYSCALLS.calculateAt(newdirfd, newpath);
      FS.rename(oldpath, newpath);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_renameat.sig = "iipip";
  function ___syscall_rmdir(path) {
    try {
      path = SYSCALLS.getStr(path);
      FS.rmdir(path);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_rmdir.sig = "ip";
  function ___syscall_sendto(fd, message, length, flags2, addr2, addr_len) {
    try {
      var sock = getSocketFromFD(fd);
      if (!addr2) {
        return FS.write(sock.stream, HEAP8, message, length);
      }
      var dest = getSocketAddress(addr2, addr_len);
      return sock.sock_ops.sendmsg(
        sock,
        HEAP8,
        message,
        length,
        dest.addr,
        dest.port
      );
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_sendto.sig = "iippipp";
  function ___syscall_socket(domain, type, protocol) {
    try {
      var sock = SOCKFS.createSocket(domain, type, protocol);
      return sock.stream.fd;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_socket.sig = "iiiiiii";
  function ___syscall_stat64(path, buf) {
    try {
      path = SYSCALLS.getStr(path);
      return SYSCALLS.writeStat(buf, FS.stat(path));
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_stat64.sig = "ipp";
  function ___syscall_statfs64(path, size, buf) {
    try {
      SYSCALLS.writeStatFs(buf, FS.statfs(SYSCALLS.getStr(path)));
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_statfs64.sig = "ippp";
  function ___syscall_symlinkat(target, dirfd, linkpath) {
    try {
      target = SYSCALLS.getStr(target);
      linkpath = SYSCALLS.getStr(linkpath);
      linkpath = SYSCALLS.calculateAt(dirfd, linkpath);
      FS.symlink(target, linkpath);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_symlinkat.sig = "ipip";
  function ___syscall_unlinkat(dirfd, path, flags2) {
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      if (!flags2) {
        FS.unlink(path);
      } else if (flags2 === 512) {
        FS.rmdir(path);
      } else {
        return -28;
      }
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_unlinkat.sig = "iipi";
  var readI53FromI64 = (ptr) => HEAPU32[ptr >> 2] + HEAP32[ptr + 4 >> 2] * 4294967296;
  function ___syscall_utimensat(dirfd, path, times, flags2) {
    try {
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path, true);
      var now = Date.now(), atime, mtime;
      if (!times) {
        atime = now;
        mtime = now;
      } else {
        var seconds = readI53FromI64(times);
        var nanoseconds = HEAP32[times + 8 >> 2];
        if (nanoseconds == 1073741823) {
          atime = now;
        } else if (nanoseconds == 1073741822) {
          atime = null;
        } else {
          atime = seconds * 1e3 + nanoseconds / (1e3 * 1e3);
        }
        times += 16;
        seconds = readI53FromI64(times);
        nanoseconds = HEAP32[times + 8 >> 2];
        if (nanoseconds == 1073741823) {
          mtime = now;
        } else if (nanoseconds == 1073741822) {
          mtime = null;
        } else {
          mtime = seconds * 1e3 + nanoseconds / (1e3 * 1e3);
        }
      }
      if ((mtime ?? atime) !== null) {
        FS.utime(path, atime, mtime);
      }
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  ___syscall_utimensat.sig = "iippi";
  var __abort_js = () => abort("");
  __abort_js.sig = "v";
  var dlSetError = (msg) => {
    var sp = stackSave();
    var cmsg = stringToUTF8OnStack(msg);
    ___dl_seterr(cmsg, 0);
    stackRestore(sp);
  };
  var dlopenInternal = (handle2, jsflags) => {
    var filename = UTF8ToString(handle2 + 36);
    var flags2 = HEAP32[handle2 + 4 >> 2];
    filename = PATH.normalize(filename);
    var global = Boolean(flags2 & 256);
    var localScope2 = global ? null : {};
    var combinedFlags = {
      global,
      nodelete: Boolean(flags2 & 4096),
      loadAsync: jsflags.loadAsync
    };
    if (jsflags.loadAsync) {
      return loadDynamicLibrary(
        filename,
        combinedFlags,
        localScope2,
        handle2
      );
    }
    try {
      return loadDynamicLibrary(
        filename,
        combinedFlags,
        localScope2,
        handle2
      );
    } catch (e) {
      dlSetError(`could not load dynamic lib: ${filename}
${e}`);
      return 0;
    }
  };
  function __dlopen_js(handle2) {
    var jsflags = { loadAsync: false };
    return dlopenInternal(handle2, jsflags);
  }
  __dlopen_js.sig = "pp";
  var __dlsym_js = (handle2, symbol, symbolIndex) => {
    symbol = UTF8ToString(symbol);
    var result;
    var newSymIndex;
    var lib = LDSO.loadedLibsByHandle[handle2];
    newSymIndex = Object.keys(lib.exports).indexOf(symbol);
    if (newSymIndex == -1 || lib.exports[symbol].stub) {
      dlSetError(
        `Tried to lookup unknown symbol "${symbol}" in dynamic lib: ${lib.name}`
      );
      return 0;
    }
    result = lib.exports[symbol];
    if (typeof result == "function") {
      if (result.orig) {
        result = result.orig;
      }
      var addr2 = getFunctionAddress(result);
      if (addr2) {
        result = addr2;
      } else {
        result = addFunction(result, result.sig);
        HEAPU32[symbolIndex >> 2] = newSymIndex;
      }
    }
    return result;
  };
  __dlsym_js.sig = "pppp";
  var __emscripten_lookup_name = (name2) => {
    var nameString = UTF8ToString(name2);
    return inetPton4(DNS.lookup_name(nameString));
  };
  __emscripten_lookup_name.sig = "ip";
  var runtimeKeepaliveCounter = 0;
  var __emscripten_runtime_keepalive_clear = () => {
    noExitRuntime = false;
    runtimeKeepaliveCounter = 0;
  };
  __emscripten_runtime_keepalive_clear.sig = "v";
  var __emscripten_throw_longjmp = () => {
    throw Infinity;
  };
  __emscripten_throw_longjmp.sig = "v";
  function __gmtime_js(time, tmPtr) {
    time = bigintToI53Checked(time);
    var date = new Date(time * 1e3);
    HEAP32[tmPtr >> 2] = date.getUTCSeconds();
    HEAP32[tmPtr + 4 >> 2] = date.getUTCMinutes();
    HEAP32[tmPtr + 8 >> 2] = date.getUTCHours();
    HEAP32[tmPtr + 12 >> 2] = date.getUTCDate();
    HEAP32[tmPtr + 16 >> 2] = date.getUTCMonth();
    HEAP32[tmPtr + 20 >> 2] = date.getUTCFullYear() - 1900;
    HEAP32[tmPtr + 24 >> 2] = date.getUTCDay();
    var start3 = Date.UTC(date.getUTCFullYear(), 0, 1, 0, 0, 0, 0);
    var yday = (date.getTime() - start3) / (1e3 * 60 * 60 * 24) | 0;
    HEAP32[tmPtr + 28 >> 2] = yday;
  }
  __gmtime_js.sig = "vjp";
  var isLeapYear = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  var MONTH_DAYS_LEAP_CUMULATIVE = [
    0,
    31,
    60,
    91,
    121,
    152,
    182,
    213,
    244,
    274,
    305,
    335
  ];
  var MONTH_DAYS_REGULAR_CUMULATIVE = [
    0,
    31,
    59,
    90,
    120,
    151,
    181,
    212,
    243,
    273,
    304,
    334
  ];
  var ydayFromDate = (date) => {
    var leap = isLeapYear(date.getFullYear());
    var monthDaysCumulative = leap ? MONTH_DAYS_LEAP_CUMULATIVE : MONTH_DAYS_REGULAR_CUMULATIVE;
    var yday = monthDaysCumulative[date.getMonth()] + date.getDate() - 1;
    return yday;
  };
  function __localtime_js(time, tmPtr) {
    time = bigintToI53Checked(time);
    var date = new Date(time * 1e3);
    HEAP32[tmPtr >> 2] = date.getSeconds();
    HEAP32[tmPtr + 4 >> 2] = date.getMinutes();
    HEAP32[tmPtr + 8 >> 2] = date.getHours();
    HEAP32[tmPtr + 12 >> 2] = date.getDate();
    HEAP32[tmPtr + 16 >> 2] = date.getMonth();
    HEAP32[tmPtr + 20 >> 2] = date.getFullYear() - 1900;
    HEAP32[tmPtr + 24 >> 2] = date.getDay();
    var yday = ydayFromDate(date) | 0;
    HEAP32[tmPtr + 28 >> 2] = yday;
    HEAP32[tmPtr + 36 >> 2] = -(date.getTimezoneOffset() * 60);
    var start3 = new Date(date.getFullYear(), 0, 1);
    var summerOffset = new Date(
      date.getFullYear(),
      6,
      1
    ).getTimezoneOffset();
    var winterOffset = start3.getTimezoneOffset();
    var dst = (summerOffset != winterOffset && date.getTimezoneOffset() == Math.min(winterOffset, summerOffset)) | 0;
    HEAP32[tmPtr + 32 >> 2] = dst;
  }
  __localtime_js.sig = "vjp";
  var __mktime_js = function(tmPtr) {
    var ret = (() => {
      var date = new Date(
        HEAP32[tmPtr + 20 >> 2] + 1900,
        HEAP32[tmPtr + 16 >> 2],
        HEAP32[tmPtr + 12 >> 2],
        HEAP32[tmPtr + 8 >> 2],
        HEAP32[tmPtr + 4 >> 2],
        HEAP32[tmPtr >> 2],
        0
      );
      var dst = HEAP32[tmPtr + 32 >> 2];
      var guessedOffset = date.getTimezoneOffset();
      var start3 = new Date(date.getFullYear(), 0, 1);
      var summerOffset = new Date(
        date.getFullYear(),
        6,
        1
      ).getTimezoneOffset();
      var winterOffset = start3.getTimezoneOffset();
      var dstOffset = Math.min(winterOffset, summerOffset);
      if (dst < 0) {
        HEAP32[tmPtr + 32 >> 2] = Number(
          summerOffset != winterOffset && dstOffset == guessedOffset
        );
      } else if (dst > 0 != (dstOffset == guessedOffset)) {
        var nonDstOffset = Math.max(winterOffset, summerOffset);
        var trueOffset = dst > 0 ? dstOffset : nonDstOffset;
        date.setTime(
          date.getTime() + (trueOffset - guessedOffset) * 6e4
        );
      }
      HEAP32[tmPtr + 24 >> 2] = date.getDay();
      var yday = ydayFromDate(date) | 0;
      HEAP32[tmPtr + 28 >> 2] = yday;
      HEAP32[tmPtr >> 2] = date.getSeconds();
      HEAP32[tmPtr + 4 >> 2] = date.getMinutes();
      HEAP32[tmPtr + 8 >> 2] = date.getHours();
      HEAP32[tmPtr + 12 >> 2] = date.getDate();
      HEAP32[tmPtr + 16 >> 2] = date.getMonth();
      HEAP32[tmPtr + 20 >> 2] = date.getYear();
      var timeMs = date.getTime();
      if (isNaN(timeMs)) {
        return -1;
      }
      return timeMs / 1e3;
    })();
    return BigInt(ret);
  };
  __mktime_js.sig = "jp";
  function __mmap_js(len, prot, flags2, fd, offset, allocated, addr2) {
    offset = bigintToI53Checked(offset);
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      var res = FS.mmap(stream, len, offset, prot, flags2);
      var ptr = res.ptr;
      HEAP32[allocated >> 2] = res.allocated;
      HEAPU32[addr2 >> 2] = ptr;
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  __mmap_js.sig = "ipiiijpp";
  function __munmap_js(addr2, len, prot, flags2, fd, offset) {
    offset = bigintToI53Checked(offset);
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      if (prot & 2) {
        SYSCALLS.doMsync(addr2, stream, len, flags2, offset);
      }
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return -e.errno;
    }
  }
  __munmap_js.sig = "ippiiij";
  var timers = {};
  var handleException = (e) => {
    if (e instanceof ExitStatus || e == "unwind") {
      return EXITSTATUS;
    }
    quit_(1, e);
  };
  var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;
  var _proc_exit = (code) => {
    EXITSTATUS = code;
    if (!keepRuntimeAlive()) {
      Module["onExit"]?.(code);
      ABORT = true;
    }
    quit_(code, new ExitStatus(code));
  };
  _proc_exit.sig = "vi";
  var exitJS = (status, implicit) => {
    EXITSTATUS = status;
    if (!keepRuntimeAlive()) {
      exitRuntime();
    }
    _proc_exit(status);
  };
  var _exit = exitJS;
  _exit.sig = "vi";
  var maybeExit = () => {
    if (runtimeExited) {
      return;
    }
    if (!keepRuntimeAlive()) {
      try {
        _exit(EXITSTATUS);
      } catch (e) {
        handleException(e);
      }
    }
  };
  var callUserCallback = (func3) => {
    if (runtimeExited || ABORT) {
      return;
    }
    try {
      func3();
      maybeExit();
    } catch (e) {
      handleException(e);
    }
  };
  var _emscripten_get_now = () => performance.now();
  _emscripten_get_now.sig = "d";
  var __setitimer_js = (which, timeout_ms) => {
    if (timers[which]) {
      clearTimeout(timers[which].id);
      delete timers[which];
    }
    if (!timeout_ms) return 0;
    var id = setTimeout(() => {
      delete timers[which];
      callUserCallback(
        () => __emscripten_timeout(which, _emscripten_get_now())
      );
    }, timeout_ms);
    timers[which] = { id, timeout_ms };
    return 0;
  };
  __setitimer_js.sig = "iid";
  var __tzset_js = (timezone, daylight, std_name, dst_name) => {
    var currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    var winter = new Date(currentYear, 0, 1);
    var summer = new Date(currentYear, 6, 1);
    var winterOffset = winter.getTimezoneOffset();
    var summerOffset = summer.getTimezoneOffset();
    var stdTimezoneOffset = Math.max(winterOffset, summerOffset);
    HEAPU32[timezone >> 2] = stdTimezoneOffset * 60;
    HEAP32[daylight >> 2] = Number(winterOffset != summerOffset);
    var extractZone = (timezoneOffset) => {
      var sign = timezoneOffset >= 0 ? "-" : "+";
      var absOffset = Math.abs(timezoneOffset);
      var hours = String(Math.floor(absOffset / 60)).padStart(2, "0");
      var minutes = String(absOffset % 60).padStart(2, "0");
      return `UTC${sign}${hours}${minutes}`;
    };
    var winterName = extractZone(winterOffset);
    var summerName = extractZone(summerOffset);
    if (summerOffset < winterOffset) {
      stringToUTF8(winterName, std_name, 17);
      stringToUTF8(summerName, dst_name, 17);
    } else {
      stringToUTF8(winterName, dst_name, 17);
      stringToUTF8(summerName, std_name, 17);
    }
  };
  __tzset_js.sig = "vpppp";
  var _emscripten_date_now = () => Date.now();
  _emscripten_date_now.sig = "d";
  var nowIsMonotonic = 1;
  var checkWasiClock = (clock_id) => clock_id >= 0 && clock_id <= 3;
  function _clock_time_get(clk_id, ignored_precision, ptime) {
    ignored_precision = bigintToI53Checked(ignored_precision);
    if (!checkWasiClock(clk_id)) {
      return 28;
    }
    var now;
    if (clk_id === 0) {
      now = _emscripten_date_now();
    } else if (nowIsMonotonic) {
      now = _emscripten_get_now();
    } else {
      return 52;
    }
    var nsec = Math.round(now * 1e3 * 1e3);
    HEAP64[ptime >> 3] = BigInt(nsec);
    return 0;
  }
  _clock_time_get.sig = "iijp";
  var getHeapMax = () => 2147483648;
  var _emscripten_get_heap_max = () => getHeapMax();
  _emscripten_get_heap_max.sig = "p";
  var growMemory = (size) => {
    var oldHeapSize = wasmMemory.buffer.byteLength;
    var pages = (size - oldHeapSize + 65535) / 65536 | 0;
    try {
      wasmMemory.grow(pages);
      updateMemoryViews();
      return 1;
    } catch (e) {
    }
  };
  var _emscripten_resize_heap = (requestedSize) => {
    var oldSize = HEAPU8.length;
    requestedSize >>>= 0;
    var maxHeapSize = getHeapMax();
    if (requestedSize > maxHeapSize) {
      return false;
    }
    for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
      var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
      overGrownHeapSize = Math.min(
        overGrownHeapSize,
        requestedSize + 100663296
      );
      var newSize = Math.min(
        maxHeapSize,
        alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536)
      );
      var replacement = growMemory(newSize);
      if (replacement) {
        return true;
      }
    }
    return false;
  };
  _emscripten_resize_heap.sig = "ip";
  var runAndAbortIfError = (func3) => {
    try {
      return func3();
    } catch (e) {
      abort(e);
    }
  };
  var runtimeKeepalivePush = () => {
    runtimeKeepaliveCounter += 1;
  };
  runtimeKeepalivePush.sig = "v";
  var runtimeKeepalivePop = () => {
    runtimeKeepaliveCounter -= 1;
  };
  runtimeKeepalivePop.sig = "v";
  var Asyncify = {
    instrumentWasmImports(imports) {
      var importPattern = /^(invoke_i|invoke_ii|invoke_iii|invoke_iiii|invoke_iiiii|invoke_iiiiii|invoke_iiiiiii|invoke_iiiiiiii|invoke_iiiiiiiii|invoke_iiiiiiiiii|invoke_v|invoke_vi|invoke_vii|invoke_viidii|invoke_viii|invoke_viiii|invoke_viiiii|invoke_viiiiii|invoke_viiiiiii|invoke_viiiiiiiii|invoke_i|invoke_ii|invoke_iii|invoke_iiii|invoke_iiiii|invoke_iiiiii|invoke_iiiiiii|invoke_iiiiiiii|invoke_iiiiiiiiii|invoke_iij|invoke_iiji|invoke_iiij|invoke_iijii|invoke_iijiji|invoke_jii|invoke_jiii|invoke_viijii|invoke_vji|js_open_process|_js_open_process|_asyncjs__js_open_process|js_popen_to_file|_js_popen_to_file|_asyncjs__js_popen_to_file|__syscall_fcntl64|___syscall_fcntl64|_asyncjs___syscall_fcntl64|js_release_file_locks|_js_release_file_locks|_async_js_release_file_locks|js_flock|_js_flock|_async_js_flock|js_fd_read|_js_fd_read|fd_close|_fd_close|_asyncjs__fd_close|close|_close|js_module_onMessage|zend_hash_str_find|_js_module_onMessage|_asyncjs__js_module_onMessage|js_waitpid|_js_waitpid|_asyncjs__js_waitpid|wasm_poll_socket|_wasm_poll_socket|_asyncjs__wasm_poll_socket|_wasm_shutdown|_asyncjs__wasm_shutdown|recv|_recv|setsockopt|_setsockopt|wasm_connect|_wasm_connect|__asyncjs__.*)$/;
      for (let [x3, original] of Object.entries(imports)) {
        if (typeof original == "function") {
          let isAsyncifyImport = original.isAsync || importPattern.test(x3);
        }
      }
    },
    instrumentFunction(original) {
      var wrapper = (...args2) => {
        Asyncify.exportCallStack.push(original);
        try {
          return original(...args2);
        } finally {
          if (!ABORT) {
            var top = Asyncify.exportCallStack.pop();
            Asyncify.maybeStopUnwind();
          }
        }
      };
      Asyncify.funcWrappers.set(original, wrapper);
      wrapper.orig = original;
      return wrapper;
    },
    instrumentWasmExports(exports) {
      var ret = {};
      for (let [x3, original] of Object.entries(exports)) {
        if (typeof original == "function") {
          var wrapper = Asyncify.instrumentFunction(original);
          ret[x3] = wrapper;
        } else {
          ret[x3] = original;
        }
      }
      return ret;
    },
    State: { Normal: 0, Unwinding: 1, Rewinding: 2, Disabled: 3 },
    state: 0,
    StackSize: 4096,
    currData: null,
    handleSleepReturnValue: 0,
    exportCallStack: [],
    callstackFuncToId: /* @__PURE__ */ new Map(),
    callStackIdToFunc: /* @__PURE__ */ new Map(),
    funcWrappers: /* @__PURE__ */ new Map(),
    callStackId: 0,
    asyncPromiseHandlers: null,
    sleepCallbacks: [],
    getCallStackId(func3) {
      if (!Asyncify.callstackFuncToId.has(func3)) {
        var id = Asyncify.callStackId++;
        Asyncify.callstackFuncToId.set(func3, id);
        Asyncify.callStackIdToFunc.set(id, func3);
      }
      return Asyncify.callstackFuncToId.get(func3);
    },
    maybeStopUnwind() {
      if (Asyncify.currData && Asyncify.state === Asyncify.State.Unwinding && Asyncify.exportCallStack.length === 0) {
        Asyncify.state = Asyncify.State.Normal;
        runtimeKeepalivePush();
        runAndAbortIfError(_asyncify_stop_unwind);
        if (typeof Fibers != "undefined") {
          Fibers.trampoline();
        }
      }
    },
    whenDone() {
      return new Promise((resolve, reject) => {
        Asyncify.asyncPromiseHandlers = { resolve, reject };
      });
    },
    allocateData() {
      var ptr = _malloc(12 + Asyncify.StackSize);
      Asyncify.setDataHeader(ptr, ptr + 12, Asyncify.StackSize);
      Asyncify.setDataRewindFunc(ptr);
      return ptr;
    },
    setDataHeader(ptr, stack, stackSize) {
      HEAPU32[ptr >> 2] = stack;
      HEAPU32[ptr + 4 >> 2] = stack + stackSize;
    },
    setDataRewindFunc(ptr) {
      var bottomOfCallStack = Asyncify.exportCallStack[0];
      var rewindId = Asyncify.getCallStackId(bottomOfCallStack);
      HEAP32[ptr + 8 >> 2] = rewindId;
    },
    getDataRewindFunc(ptr) {
      var id = HEAP32[ptr + 8 >> 2];
      var func3 = Asyncify.callStackIdToFunc.get(id);
      return func3;
    },
    doRewind(ptr) {
      var original = Asyncify.getDataRewindFunc(ptr);
      var func3 = Asyncify.funcWrappers.get(original);
      runtimeKeepalivePop();
      return func3();
    },
    handleSleep(startAsync) {
      if (ABORT) return;
      if (Asyncify.state === Asyncify.State.Normal) {
        var reachedCallback = false;
        var reachedAfterCallback = false;
        startAsync((handleSleepReturnValue = 0) => {
          if (ABORT) return;
          Asyncify.handleSleepReturnValue = handleSleepReturnValue;
          reachedCallback = true;
          if (!reachedAfterCallback) {
            return;
          }
          Asyncify.state = Asyncify.State.Rewinding;
          runAndAbortIfError(
            () => _asyncify_start_rewind(Asyncify.currData)
          );
          if (typeof MainLoop != "undefined" && MainLoop.func) {
            MainLoop.resume();
          }
          var asyncWasmReturnValue, isError = false;
          try {
            asyncWasmReturnValue = Asyncify.doRewind(
              Asyncify.currData
            );
          } catch (err2) {
            asyncWasmReturnValue = err2;
            isError = true;
          }
          var handled = false;
          if (!Asyncify.currData) {
            var asyncPromiseHandlers = Asyncify.asyncPromiseHandlers;
            if (asyncPromiseHandlers) {
              Asyncify.asyncPromiseHandlers = null;
              (isError ? asyncPromiseHandlers.reject : asyncPromiseHandlers.resolve)(
                asyncWasmReturnValue
              );
              handled = true;
            }
          }
          if (isError && !handled) {
            throw asyncWasmReturnValue;
          }
        });
        reachedAfterCallback = true;
        if (!reachedCallback) {
          Asyncify.state = Asyncify.State.Unwinding;
          if (!Asyncify._cachedData) {
            Asyncify._cachedData = Asyncify.allocateData();
          } else {
            Asyncify.setDataHeader(
              Asyncify._cachedData,
              Asyncify._cachedData + 12,
              Asyncify.StackSize
            );
            Asyncify.setDataRewindFunc(Asyncify._cachedData);
          }
          Asyncify.currData = Asyncify._cachedData;
          if (typeof MainLoop != "undefined" && MainLoop.func) {
            MainLoop.pause();
          }
          runAndAbortIfError(
            () => _asyncify_start_unwind(Asyncify.currData)
          );
        }
      } else if (Asyncify.state === Asyncify.State.Rewinding) {
        Asyncify.state = Asyncify.State.Normal;
        runAndAbortIfError(_asyncify_stop_rewind);
        Asyncify.currData = null;
        Asyncify.sleepCallbacks.forEach(callUserCallback);
      } else {
        abort(`invalid state: ${Asyncify.state}`);
      }
      return Asyncify.handleSleepReturnValue;
    },
    handleAsync: (startAsync) => Asyncify.handleSleep((wakeUp) => {
      startAsync().then(wakeUp);
    })
  };
  var safeSetTimeout = (func3, timeout) => {
    runtimeKeepalivePush();
    return setTimeout(() => {
      runtimeKeepalivePop();
      callUserCallback(func3);
    }, timeout);
  };
  var _emscripten_sleep = function(ms) {
    return Asyncify.handleSleep((wakeUp) => {
      if (ms === 0 && globalThis.scheduler?.postTask) {
        runtimeKeepalivePush();
        globalThis.scheduler.postTask(() => {
          runtimeKeepalivePop();
          callUserCallback(wakeUp);
        });
      } else {
        safeSetTimeout(wakeUp, ms);
      }
    });
  };
  _emscripten_sleep.sig = "vi";
  _emscripten_sleep.isAsync = true;
  var ENV = PHPLoader.ENV || {};
  var getExecutableName = () => thisProgram || "./this.program";
  var getEnvStrings = () => {
    if (!getEnvStrings.strings) {
      var lang = (typeof navigator == "object" && navigator.language || "C").replace("-", "_") + ".UTF-8";
      var env = {
        USER: "web_user",
        LOGNAME: "web_user",
        PATH: "/",
        PWD: "/",
        HOME: "/home/web_user",
        LANG: lang,
        _: getExecutableName()
      };
      for (var x3 in ENV) {
        if (ENV[x3] === void 0) delete env[x3];
        else env[x3] = ENV[x3];
      }
      var strings = [];
      for (var x3 in env) {
        strings.push(`${x3}=${env[x3]}`);
      }
      getEnvStrings.strings = strings;
    }
    return getEnvStrings.strings;
  };
  var _environ_get = (__environ, environ_buf) => {
    var bufSize = 0;
    var envp = 0;
    for (var string of getEnvStrings()) {
      var ptr = environ_buf + bufSize;
      HEAPU32[__environ + envp >> 2] = ptr;
      bufSize += stringToUTF8(string, ptr, Infinity) + 1;
      envp += 4;
    }
    return 0;
  };
  _environ_get.sig = "ipp";
  var _environ_sizes_get = (penviron_count, penviron_buf_size) => {
    var strings = getEnvStrings();
    HEAPU32[penviron_count >> 2] = strings.length;
    var bufSize = 0;
    for (var string of strings) {
      bufSize += lengthBytesUTF8(string) + 1;
    }
    HEAPU32[penviron_buf_size >> 2] = bufSize;
    return 0;
  };
  _environ_sizes_get.sig = "ipp";
  function _fd_close(fd) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      FS.close(stream);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  }
  _fd_close.sig = "ii";
  function _fd_fdstat_get(fd, pbuf) {
    try {
      var rightsBase = 0;
      var rightsInheriting = 0;
      var flags2 = 0;
      {
        var stream = SYSCALLS.getStreamFromFD(fd);
        var type = stream.tty ? 2 : FS.isDir(stream.mode) ? 3 : FS.isLink(stream.mode) ? 7 : 4;
      }
      HEAP8[pbuf] = type;
      HEAP16[pbuf + 2 >> 1] = flags2;
      HEAP64[pbuf + 8 >> 3] = BigInt(rightsBase);
      HEAP64[pbuf + 16 >> 3] = BigInt(rightsInheriting);
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  }
  _fd_fdstat_get.sig = "iip";
  var doReadv = (stream, iov, iovcnt, offset) => {
    var ret = 0;
    for (var i = 0; i < iovcnt; i++) {
      var ptr = HEAPU32[iov >> 2];
      var len = HEAPU32[iov + 4 >> 2];
      iov += 8;
      var curr = FS.read(stream, HEAP8, ptr, len, offset);
      if (curr < 0) return -1;
      ret += curr;
      if (curr < len) break;
      if (typeof offset != "undefined") {
        offset += curr;
      }
    }
    return ret;
  };
  function _fd_read(fd, iov, iovcnt, pnum) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      var num = doReadv(stream, iov, iovcnt);
      HEAPU32[pnum >> 2] = num;
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  }
  _fd_read.sig = "iippp";
  function _fd_seek(fd, offset, whence, newOffset) {
    offset = bigintToI53Checked(offset);
    try {
      if (isNaN(offset)) return 61;
      var stream = SYSCALLS.getStreamFromFD(fd);
      FS.llseek(stream, offset, whence);
      HEAP64[newOffset >> 3] = BigInt(stream.position);
      if (stream.getdents && offset === 0 && whence === 0)
        stream.getdents = null;
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  }
  _fd_seek.sig = "iijip";
  var _fd_sync = function(fd) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      return Asyncify.handleSleep((wakeUp) => {
        var mount = stream.node.mount;
        if (!mount.type.syncfs) {
          wakeUp(0);
          return;
        }
        mount.type.syncfs(mount, false, (err2) => {
          wakeUp(err2 ? 29 : 0);
        });
      });
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  };
  _fd_sync.sig = "ii";
  _fd_sync.isAsync = true;
  var doWritev = (stream, iov, iovcnt, offset) => {
    var ret = 0;
    for (var i = 0; i < iovcnt; i++) {
      var ptr = HEAPU32[iov >> 2];
      var len = HEAPU32[iov + 4 >> 2];
      iov += 8;
      var curr = FS.write(stream, HEAP8, ptr, len, offset);
      if (curr < 0) return -1;
      ret += curr;
      if (curr < len) {
        break;
      }
      if (typeof offset != "undefined") {
        offset += curr;
      }
    }
    return ret;
  };
  function _fd_write(fd, iov, iovcnt, pnum) {
    try {
      var stream = SYSCALLS.getStreamFromFD(fd);
      var num = doWritev(stream, iov, iovcnt);
      HEAPU32[pnum >> 2] = num;
      return 0;
    } catch (e) {
      if (typeof FS == "undefined" || !(e.name === "ErrnoError")) throw e;
      return e.errno;
    }
  }
  _fd_write.sig = "iippp";
  var _getaddrinfo = (node, service, hint, out2) => {
    var addr2 = 0;
    var port = 0;
    var flags2 = 0;
    var family = 0;
    var type = 0;
    var proto = 0;
    var ai;
    function allocaddrinfo(family2, type2, proto2, canon, addr3, port2) {
      var sa, salen, ai2;
      var errno;
      salen = family2 === 10 ? 28 : 16;
      addr3 = family2 === 10 ? inetNtop6(addr3) : inetNtop4(addr3);
      sa = _malloc(salen);
      errno = writeSockaddr(sa, family2, addr3, port2);
      ai2 = _malloc(32);
      HEAP32[ai2 + 4 >> 2] = family2;
      HEAP32[ai2 + 8 >> 2] = type2;
      HEAP32[ai2 + 12 >> 2] = proto2;
      HEAPU32[ai2 + 24 >> 2] = canon;
      HEAPU32[ai2 + 20 >> 2] = sa;
      if (family2 === 10) {
        HEAP32[ai2 + 16 >> 2] = 28;
      } else {
        HEAP32[ai2 + 16 >> 2] = 16;
      }
      HEAP32[ai2 + 28 >> 2] = 0;
      return ai2;
    }
    if (hint) {
      flags2 = HEAP32[hint >> 2];
      family = HEAP32[hint + 4 >> 2];
      type = HEAP32[hint + 8 >> 2];
      proto = HEAP32[hint + 12 >> 2];
    }
    if (type && !proto) {
      proto = type === 2 ? 17 : 6;
    }
    if (!type && proto) {
      type = proto === 17 ? 2 : 1;
    }
    if (proto === 0) {
      proto = 6;
    }
    if (type === 0) {
      type = 1;
    }
    if (!node && !service) {
      return -2;
    }
    if (flags2 & ~(1 | 2 | 4 | 1024 | 8 | 16 | 32)) {
      return -1;
    }
    if (hint !== 0 && HEAP32[hint >> 2] & 2 && !node) {
      return -1;
    }
    if (flags2 & 32) {
      return -2;
    }
    if (type !== 0 && type !== 1 && type !== 2) {
      return -7;
    }
    if (family !== 0 && family !== 2 && family !== 10) {
      return -6;
    }
    if (service) {
      service = UTF8ToString(service);
      port = parseInt(service, 10);
      if (isNaN(port)) {
        if (flags2 & 1024) {
          return -2;
        }
        return -8;
      }
    }
    if (!node) {
      if (family === 0) {
        family = 2;
      }
      if ((flags2 & 1) === 0) {
        if (family === 2) {
          addr2 = _htonl(2130706433);
        } else {
          addr2 = [0, 0, 0, _htonl(1)];
        }
      }
      ai = allocaddrinfo(family, type, proto, null, addr2, port);
      HEAPU32[out2 >> 2] = ai;
      return 0;
    }
    node = UTF8ToString(node);
    addr2 = inetPton4(node);
    if (addr2 !== null) {
      if (family === 0 || family === 2) {
        family = 2;
      } else if (family === 10 && flags2 & 8) {
        addr2 = [0, 0, _htonl(65535), addr2];
        family = 10;
      } else {
        return -2;
      }
    } else {
      addr2 = inetPton6(node);
      if (addr2 !== null) {
        if (family === 0 || family === 10) {
          family = 10;
        } else {
          return -2;
        }
      }
    }
    if (addr2 != null) {
      ai = allocaddrinfo(family, type, proto, node, addr2, port);
      HEAPU32[out2 >> 2] = ai;
      return 0;
    }
    if (flags2 & 4) {
      return -2;
    }
    node = DNS.lookup_name(node);
    addr2 = inetPton4(node);
    if (family === 0) {
      family = 2;
    } else if (family === 10) {
      addr2 = [0, 0, _htonl(65535), addr2];
    }
    ai = allocaddrinfo(family, type, proto, null, addr2, port);
    HEAPU32[out2 >> 2] = ai;
    return 0;
  };
  _getaddrinfo.sig = "ipppp";
  var _getcontext = () => abort("missing function: ${name}");
  var _getdtablesize = () => abort("missing function: ${name}");
  var _getnameinfo = (sa, salen, node, nodelen, serv, servlen, flags2) => {
    var info2 = readSockaddr(sa, salen);
    if (info2.errno) {
      return -6;
    }
    var port = info2.port;
    var addr2 = info2.addr;
    var overflowed = false;
    if (node && nodelen) {
      var lookup;
      if (flags2 & 1 || !(lookup = DNS.lookup_addr(addr2))) {
        if (flags2 & 8) {
          return -2;
        }
      } else {
        addr2 = lookup;
      }
      var numBytesWrittenExclNull = stringToUTF8(addr2, node, nodelen);
      if (numBytesWrittenExclNull + 1 >= nodelen) {
        overflowed = true;
      }
    }
    if (serv && servlen) {
      port = "" + port;
      var numBytesWrittenExclNull = stringToUTF8(port, serv, servlen);
      if (numBytesWrittenExclNull + 1 >= servlen) {
        overflowed = true;
      }
    }
    if (overflowed) {
      return -12;
    }
    return 0;
  };
  _getnameinfo.sig = "ipipipii";
  var Protocols = { list: [], map: {} };
  var stringToAscii = (str, buffer) => {
    for (var i = 0; i < str.length; ++i) {
      HEAP8[buffer++] = str.charCodeAt(i);
    }
    HEAP8[buffer] = 0;
  };
  var _setprotoent = (stayopen) => {
    function allocprotoent(name2, proto, aliases) {
      var nameBuf = _malloc(name2.length + 1);
      stringToAscii(name2, nameBuf);
      var j3 = 0;
      var length = aliases.length;
      var aliasListBuf = _malloc((length + 1) * 4);
      for (var i = 0; i < length; i++, j3 += 4) {
        var alias = aliases[i];
        var aliasBuf = _malloc(alias.length + 1);
        stringToAscii(alias, aliasBuf);
        HEAPU32[aliasListBuf + j3 >> 2] = aliasBuf;
      }
      HEAPU32[aliasListBuf + j3 >> 2] = 0;
      var pe = _malloc(12);
      HEAPU32[pe >> 2] = nameBuf;
      HEAPU32[pe + 4 >> 2] = aliasListBuf;
      HEAP32[pe + 8 >> 2] = proto;
      return pe;
    }
    var list2 = Protocols.list;
    var map = Protocols.map;
    if (list2.length === 0) {
      var entry = allocprotoent("tcp", 6, ["TCP"]);
      list2.push(entry);
      map["tcp"] = map["6"] = entry;
      entry = allocprotoent("udp", 17, ["UDP"]);
      list2.push(entry);
      map["udp"] = map["17"] = entry;
    }
    _setprotoent.index = 0;
  };
  _setprotoent.sig = "vi";
  var _getprotobyname = (name2) => {
    name2 = UTF8ToString(name2);
    _setprotoent(true);
    var result = Protocols.map[name2];
    return result;
  };
  _getprotobyname.sig = "pp";
  var _getprotobynumber = (number) => {
    _setprotoent(true);
    var result = Protocols.map[number];
    return result;
  };
  _getprotobynumber.sig = "pi";
  function _js_open_process(command, argsPtr, argsLength, descriptorsPtr, descriptorsLength, cwdPtr, cwdLength, envPtr, envLength) {
    if (!command) {
      return -ERRNO_CODES.EINVAL;
    }
    const cmdstr = UTF8ToString(command);
    if (!cmdstr.length) {
      return -ERRNO_CODES.EINVAL;
    }
    let argsArray = [];
    if (argsLength) {
      for (var i = 0; i < argsLength; i++) {
        const charPointer = argsPtr + i * 4;
        argsArray.push(UTF8ToString(HEAPU32[charPointer >> 2]));
      }
    }
    const cwdstr = cwdPtr ? UTF8ToString(cwdPtr) : FS.cwd();
    let envObject = null;
    if (envLength) {
      envObject = {};
      for (var i = 0; i < envLength; i++) {
        const envPointer = envPtr + i * 4;
        const envEntry = UTF8ToString(HEAPU32[envPointer >> 2]);
        const splitAt = envEntry.indexOf("=");
        if (splitAt === -1) {
          continue;
        }
        const key = envEntry.substring(0, splitAt);
        const value = envEntry.substring(splitAt + 1);
        envObject[key] = value;
      }
    }
    var std = {};
    for (var i = 0; i < descriptorsLength; i++) {
      const descriptorPtr = HEAPU32[descriptorsPtr + i * 4 >> 2];
      std[HEAPU32[descriptorPtr >> 2]] = {
        child: HEAPU32[descriptorPtr + 4 >> 2],
        parent: HEAPU32[descriptorPtr + 8 >> 2]
      };
      if (i === 0) {
        HEAPU32[descriptorPtr + 8 >> 2] = std[HEAPU32[descriptorPtr >> 2]].parent;
        HEAPU32[descriptorPtr + 4 >> 2] = std[HEAPU32[descriptorPtr >> 2]].child;
      }
    }
    return Asyncify.handleAsync(async () => {
      let cp;
      try {
        const options = {};
        if (cwdstr !== null) {
          options.cwd = cwdstr;
        }
        if (envObject !== null) {
          options.env = envObject;
        }
        cp = PHPWASM.spawnProcess(cmdstr, argsArray, options);
        if (cp instanceof Promise) {
          cp = await cp;
        }
      } catch (e) {
        if (e.code === "SPAWN_UNSUPPORTED") {
          return -ERRNO_CODES.ENOSYS;
        }
        if (typeof FS == "undefined" || !(e.name === "ErrnoError"))
          throw e;
        return -e.errno;
      }
      const ProcInfo = { pid: cp.pid, exited: false };
      PHPWASM.processTable[ProcInfo.pid] = ProcInfo;
      const stdinParentFd = std[0]?.parent, stdinChildFd = std[0]?.child, stdoutChildFd = std[1]?.child, stdoutParentFd = std[1]?.parent, stderrChildFd = std[2]?.child, stderrParentFd = std[2]?.parent;
      const detachPipeDataListeners = [];
      let childPipesClosed = false;
      const closeChildPipes = function() {
        if (childPipesClosed) {
          return;
        }
        childPipesClosed = true;
        for (const detach of detachPipeDataListeners) {
          detach();
        }
        for (const fd of [stdoutChildFd, stderrChildFd, stdinChildFd]) {
          if (FS.streams[fd] && !FS.isClosed(FS.streams[fd])) {
            FS.close(FS.streams[fd]);
          }
        }
      };
      cp.on("exit", function(code) {
        closeChildPipes();
        ProcInfo.exitCode = code;
        ProcInfo.exited = true;
      });
      if (stdoutChildFd) {
        const stdoutStream = SYSCALLS.getStreamFromFD(stdoutChildFd);
        let stdoutAt = 0;
        const onStdoutData = function(data2) {
          try {
            stdoutStream.stream_ops.write(
              stdoutStream,
              data2,
              0,
              data2.length,
              stdoutAt
            );
            stdoutAt += data2.length;
          } catch {
            cp.stdout.off("data", onStdoutData);
          }
        };
        cp.stdout.on("data", onStdoutData);
        detachPipeDataListeners.push(
          () => cp.stdout.off("data", onStdoutData)
        );
      }
      if (stderrChildFd) {
        const stderrStream = SYSCALLS.getStreamFromFD(stderrChildFd);
        let stderrAt = 0;
        const onStderrData = function(data2) {
          try {
            stderrStream.stream_ops.write(
              stderrStream,
              data2,
              0,
              data2.length,
              stderrAt
            );
            stderrAt += data2.length;
          } catch {
            cp.stderr.off("data", onStderrData);
          }
        };
        cp.stderr.on("data", onStderrData);
        detachPipeDataListeners.push(
          () => cp.stderr.off("data", onStderrData)
        );
      }
      try {
        await new Promise((resolve, reject) => {
          let resolved = false;
          cp.on("spawn", () => {
            if (resolved) return;
            resolved = true;
            resolve();
          });
          cp.on("error", (e) => {
            if (resolved) return;
            resolved = true;
            reject(e);
          });
          cp.on("exit", function(code) {
            if (resolved) return;
            resolved = true;
            if (code === 0) {
              resolve();
            } else {
              reject(
                new Error(`Process exited with code ${code}`)
              );
            }
          });
          setTimeout(() => {
            if (resolved) return;
            resolved = true;
            reject(new Error("Process timed out"));
          }, 5e3);
        });
      } catch (e) {
        console.error(e);
        closeChildPipes();
        if (!ProcInfo.pid) {
          return -(ERRNO_CODES[e.code] ?? ERRNO_CODES.ECHILD);
        }
        return ProcInfo.pid;
      }
      if (stdinChildFd) {
        let pump = function() {
          try {
            while (true) {
              if (cp.killed) {
                stopPumpingAndCloseStdin();
                return;
              }
              const result = js_fd_read(
                stdinChildFd,
                iov,
                1,
                pnum,
                false
              );
              const bytesRead = HEAPU32[pnum >> 2];
              if (result === 0 && bytesRead > 0) {
                const wrote = HEAPU8.subarray(
                  buffer,
                  buffer + bytesRead
                );
                cp.stdin.write(wrote);
              } else if (result === 0 && bytesRead === 0) {
                stopPumpingAndCloseStdin();
                break;
              } else if (result === ERRNO_CODES.EAGAIN) {
                break;
              } else {
                throw new FS.ErrnoError(result);
              }
            }
          } catch (e) {
            if (typeof FS == "undefined" || !(e.name === "ErrnoError")) {
              throw e;
            }
            ___errno_location(e.errno);
            stopPumpingAndCloseStdin();
          }
        }, stopPumpingAndCloseStdin = function() {
          clearInterval(interval);
          if (!cp.stdin.closed) {
            cp.stdin.end();
          }
          _wasm_free(buffer);
          _wasm_free(iov);
          _wasm_free(pnum);
        };
        let stdinStream;
        try {
          stdinStream = SYSCALLS.getStreamFromFD(stdinChildFd);
        } catch (e) {
          ___errno_location(ERRNO_CODES.EBADF);
          return ProcInfo.pid;
        }
        if (!stdinStream?.node) {
          return ProcInfo.pid;
        }
        const CHUNK_SIZE = 1024;
        const iov = _malloc(16);
        const pnum = _malloc(4);
        const buffer = _malloc(CHUNK_SIZE);
        HEAPU32[iov >> 2] = buffer;
        HEAPU32[iov + 4 >> 2] = CHUNK_SIZE;
        const interval = setInterval(pump, 20);
        pump();
      } else {
        cp.stdin.end();
      }
      return ProcInfo.pid;
    });
  }
  function _js_popen_clear_pid_for_fd(fd) {
    for (const pid in PHPWASM.processTable) {
      if (PHPWASM.processTable[pid].fd === fd) {
        delete PHPWASM.processTable[pid].fd;
        return;
      }
    }
  }
  function _js_popen_get_pid_for_fd(fd) {
    for (const pid in PHPWASM.processTable) {
      if (PHPWASM.processTable[pid].fd === fd) {
        return PHPWASM.processTable[pid].pid;
      }
    }
    return -1;
  }
  function _js_popen_set_pid_for_fd(fd, pid) {
    if (PHPWASM.processTable[pid]) {
      PHPWASM.processTable[pid].fd = fd;
    }
  }
  function _js_process_status(pid, exitCodePtr) {
    if (!PHPWASM.processTable[pid]) {
      return -1;
    }
    if (PHPWASM.processTable[pid].exited) {
      HEAPU32[exitCodePtr >> 2] = PHPWASM.processTable[pid].exitCode;
      return 1;
    }
    return 0;
  }
  function _js_waitpid(pid, exitCodePtr) {
    if (!PHPWASM.processTable[pid]) {
      return -1;
    }
    return Asyncify.handleSleep((wakeUp) => {
      const poll = function() {
        if (PHPWASM.processTable[pid]?.exited) {
          HEAPU32[exitCodePtr >> 2] = PHPWASM.processTable[pid].exitCode;
          wakeUp(pid);
        } else {
          setTimeout(poll, 50);
        }
      };
      poll();
    });
  }
  var _makecontext = () => abort("missing function: ${name}");
  var arraySum = (array, index) => {
    var sum = 0;
    for (var i = 0; i <= index; sum += array[i++]) {
    }
    return sum;
  };
  var MONTH_DAYS_LEAP = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var MONTH_DAYS_REGULAR = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var addDays = (date, days) => {
    var newDate = new Date(date.getTime());
    while (days > 0) {
      var leap = isLeapYear(newDate.getFullYear());
      var currentMonth = newDate.getMonth();
      var daysInCurrentMonth = (leap ? MONTH_DAYS_LEAP : MONTH_DAYS_REGULAR)[currentMonth];
      if (days > daysInCurrentMonth - newDate.getDate()) {
        days -= daysInCurrentMonth - newDate.getDate() + 1;
        newDate.setDate(1);
        if (currentMonth < 11) {
          newDate.setMonth(currentMonth + 1);
        } else {
          newDate.setMonth(0);
          newDate.setFullYear(newDate.getFullYear() + 1);
        }
      } else {
        newDate.setDate(newDate.getDate() + days);
        return newDate;
      }
    }
    return newDate;
  };
  var _strptime = (buf, format, tm) => {
    var pattern = UTF8ToString(format);
    var SPECIAL_CHARS = "\\!@#$^&*()+=-[]/{}|:<>?,.";
    for (var i = 0, ii = SPECIAL_CHARS.length; i < ii; ++i) {
      pattern = pattern.replace(
        new RegExp("\\" + SPECIAL_CHARS[i], "g"),
        "\\" + SPECIAL_CHARS[i]
      );
    }
    var EQUIVALENT_MATCHERS = {
      A: "%a",
      B: "%b",
      c: "%a %b %d %H:%M:%S %Y",
      D: "%m\\/%d\\/%y",
      e: "%d",
      F: "%Y-%m-%d",
      h: "%b",
      R: "%H\\:%M",
      r: "%I\\:%M\\:%S\\s%p",
      T: "%H\\:%M\\:%S",
      x: "%m\\/%d\\/(?:%y|%Y)",
      X: "%H\\:%M\\:%S"
    };
    var DATE_PATTERNS = {
      a: "(?:Sun(?:day)?)|(?:Mon(?:day)?)|(?:Tue(?:sday)?)|(?:Wed(?:nesday)?)|(?:Thu(?:rsday)?)|(?:Fri(?:day)?)|(?:Sat(?:urday)?)",
      b: "(?:Jan(?:uary)?)|(?:Feb(?:ruary)?)|(?:Mar(?:ch)?)|(?:Apr(?:il)?)|May|(?:Jun(?:e)?)|(?:Jul(?:y)?)|(?:Aug(?:ust)?)|(?:Sep(?:tember)?)|(?:Oct(?:ober)?)|(?:Nov(?:ember)?)|(?:Dec(?:ember)?)",
      C: "\\d\\d",
      d: "0[1-9]|[1-9](?!\\d)|1\\d|2\\d|30|31",
      H: "\\d(?!\\d)|[0,1]\\d|20|21|22|23",
      I: "\\d(?!\\d)|0\\d|10|11|12",
      j: "00[1-9]|0?[1-9](?!\\d)|0?[1-9]\\d(?!\\d)|[1,2]\\d\\d|3[0-6]\\d",
      m: "0[1-9]|[1-9](?!\\d)|10|11|12",
      M: "0\\d|\\d(?!\\d)|[1-5]\\d",
      n: " ",
      p: "AM|am|PM|pm|A\\.M\\.|a\\.m\\.|P\\.M\\.|p\\.m\\.",
      S: "0\\d|\\d(?!\\d)|[1-5]\\d|60",
      U: "0\\d|\\d(?!\\d)|[1-4]\\d|50|51|52|53",
      W: "0\\d|\\d(?!\\d)|[1-4]\\d|50|51|52|53",
      w: "[0-6]",
      y: "\\d\\d",
      Y: "\\d\\d\\d\\d",
      t: " ",
      z: "Z|(?:[\\+\\-]\\d\\d:?(?:\\d\\d)?)"
    };
    var MONTH_NUMBERS = {
      JAN: 0,
      FEB: 1,
      MAR: 2,
      APR: 3,
      MAY: 4,
      JUN: 5,
      JUL: 6,
      AUG: 7,
      SEP: 8,
      OCT: 9,
      NOV: 10,
      DEC: 11
    };
    var DAY_NUMBERS_SUN_FIRST = {
      SUN: 0,
      MON: 1,
      TUE: 2,
      WED: 3,
      THU: 4,
      FRI: 5,
      SAT: 6
    };
    var DAY_NUMBERS_MON_FIRST = {
      MON: 0,
      TUE: 1,
      WED: 2,
      THU: 3,
      FRI: 4,
      SAT: 5,
      SUN: 6
    };
    var capture = [];
    var pattern_out = pattern.replace(/%(.)/g, (m2, c4) => EQUIVALENT_MATCHERS[c4] || m2).replace(/%(.)/g, (_3, c4) => {
      let pat = DATE_PATTERNS[c4];
      if (pat) {
        capture.push(c4);
        return `(${pat})`;
      } else {
        return c4;
      }
    }).replace(/\s+/g, "\\s*");
    var matches = new RegExp("^" + pattern_out, "i").exec(
      UTF8ToString(buf)
    );
    function initDate() {
      function fixup(value2, min, max) {
        return typeof value2 != "number" || isNaN(value2) ? min : value2 >= min ? value2 <= max ? value2 : max : min;
      }
      return {
        year: fixup(HEAP32[tm + 20 >> 2] + 1900, 1970, 9999),
        month: fixup(HEAP32[tm + 16 >> 2], 0, 11),
        day: fixup(HEAP32[tm + 12 >> 2], 1, 31),
        hour: fixup(HEAP32[tm + 8 >> 2], 0, 23),
        min: fixup(HEAP32[tm + 4 >> 2], 0, 59),
        sec: fixup(HEAP32[tm >> 2], 0, 59),
        gmtoff: 0
      };
    }
    if (matches) {
      var date = initDate();
      var value;
      var getMatch = (symbol) => {
        var pos = capture.indexOf(symbol);
        if (pos >= 0) {
          return matches[pos + 1];
        }
        return;
      };
      if (value = getMatch("S")) {
        date.sec = Number(value);
      }
      if (value = getMatch("M")) {
        date.min = Number(value);
      }
      if (value = getMatch("H")) {
        date.hour = Number(value);
      } else if (value = getMatch("I")) {
        var hour = Number(value);
        if (value = getMatch("p")) {
          hour += value.toUpperCase()[0] === "P" ? 12 : 0;
        }
        date.hour = hour;
      }
      if (value = getMatch("Y")) {
        date.year = Number(value);
      } else if (value = getMatch("y")) {
        var year = Number(value);
        if (value = getMatch("C")) {
          year += Number(value) * 100;
        } else {
          year += year < 69 ? 2e3 : 1900;
        }
        date.year = year;
      }
      if (value = getMatch("m")) {
        date.month = Number(value) - 1;
      } else if (value = getMatch("b")) {
        date.month = MONTH_NUMBERS[value.substring(0, 3).toUpperCase()] || 0;
      }
      if (value = getMatch("d")) {
        date.day = Number(value);
      } else if (value = getMatch("j")) {
        var day = Number(value);
        var leapYear = isLeapYear(date.year);
        for (var month = 0; month < 12; ++month) {
          var daysUntilMonth = arraySum(
            leapYear ? MONTH_DAYS_LEAP : MONTH_DAYS_REGULAR,
            month - 1
          );
          if (day <= daysUntilMonth + (leapYear ? MONTH_DAYS_LEAP : MONTH_DAYS_REGULAR)[month]) {
            date.day = day - daysUntilMonth;
          }
        }
      } else if (value = getMatch("a")) {
        var weekDay = value.substring(0, 3).toUpperCase();
        if (value = getMatch("U")) {
          var weekDayNumber = DAY_NUMBERS_SUN_FIRST[weekDay];
          var weekNumber = Number(value);
          var janFirst = new Date(date.year, 0, 1);
          var endDate;
          if (janFirst.getDay() === 0) {
            endDate = addDays(
              janFirst,
              weekDayNumber + 7 * (weekNumber - 1)
            );
          } else {
            endDate = addDays(
              janFirst,
              7 - janFirst.getDay() + weekDayNumber + 7 * (weekNumber - 1)
            );
          }
          date.day = endDate.getDate();
          date.month = endDate.getMonth();
        } else if (value = getMatch("W")) {
          var weekDayNumber = DAY_NUMBERS_MON_FIRST[weekDay];
          var weekNumber = Number(value);
          var janFirst = new Date(date.year, 0, 1);
          var endDate;
          if (janFirst.getDay() === 1) {
            endDate = addDays(
              janFirst,
              weekDayNumber + 7 * (weekNumber - 1)
            );
          } else {
            endDate = addDays(
              janFirst,
              7 - janFirst.getDay() + 1 + weekDayNumber + 7 * (weekNumber - 1)
            );
          }
          date.day = endDate.getDate();
          date.month = endDate.getMonth();
        }
      }
      if (value = getMatch("z")) {
        if (value.toLowerCase() === "z") {
          date.gmtoff = 0;
        } else {
          var match = value.match(/^((?:\-|\+)\d\d):?(\d\d)?/);
          date.gmtoff = match[1] * 3600;
          if (match[2]) {
            date.gmtoff += date.gmtoff > 0 ? match[2] * 60 : -match[2] * 60;
          }
        }
      }
      var fullDate = new Date(
        date.year,
        date.month,
        date.day,
        date.hour,
        date.min,
        date.sec,
        0
      );
      HEAP32[tm >> 2] = fullDate.getSeconds();
      HEAP32[tm + 4 >> 2] = fullDate.getMinutes();
      HEAP32[tm + 8 >> 2] = fullDate.getHours();
      HEAP32[tm + 12 >> 2] = fullDate.getDate();
      HEAP32[tm + 16 >> 2] = fullDate.getMonth();
      HEAP32[tm + 20 >> 2] = fullDate.getFullYear() - 1900;
      HEAP32[tm + 24 >> 2] = fullDate.getDay();
      HEAP32[tm + 28 >> 2] = arraySum(
        isLeapYear(fullDate.getFullYear()) ? MONTH_DAYS_LEAP : MONTH_DAYS_REGULAR,
        fullDate.getMonth() - 1
      ) + fullDate.getDate() - 1;
      HEAP32[tm + 32 >> 2] = 0;
      HEAP32[tm + 36 >> 2] = date.gmtoff;
      return buf + lengthBytesUTF8(matches[0]);
    }
    return 0;
  };
  _strptime.sig = "pppp";
  var _swapcontext = () => abort("missing function: ${name}");
  function _wasm_close(socketd) {
    return PHPWASM.shutdownSocket(socketd, 2);
  }
  function _wasm_setsockopt(socketd, level, optionName, optionValuePtr, optionLen) {
    const optionValue = HEAPU8[optionValuePtr];
    const SOL_SOCKET = 1;
    const SO_KEEPALIVE = 9;
    const SO_RCVTIMEO = 66;
    const SO_SNDTIMEO = 67;
    const IPPROTO_TCP = 6;
    const TCP_NODELAY = 1;
    if (level === SOL_SOCKET && (optionName === SO_RCVTIMEO || optionName === SO_SNDTIMEO)) {
      const timeoutMs = PHPWASM.parseSocketTimeout(
        optionValuePtr,
        optionLen
      );
      if (timeoutMs === null) {
        return -1;
      }
      const timeouts = PHPWASM.socketTimeouts.get(socketd) || {};
      if (optionName === SO_RCVTIMEO) {
        timeouts.receive = timeoutMs;
      } else {
        timeouts.send = timeoutMs;
      }
      PHPWASM.socketTimeouts.set(socketd, timeouts);
      return 0;
    }
    const isForwardable = level === SOL_SOCKET && optionName === SO_KEEPALIVE || level === IPPROTO_TCP && optionName === TCP_NODELAY;
    if (!isForwardable) {
      console.warn(
        `Unsupported socket option: ${level}, ${optionName}, ${optionValue}`
      );
      return -1;
    }
    const ws = PHPWASM.getAllWebSockets(socketd)[0];
    if (!ws) {
      return -1;
    }
    ws.setSocketOpt(level, optionName, optionValuePtr);
    return 0;
  }
  function _wasm_shutdown(socketd, how) {
    return PHPWASM.shutdownSocket(socketd, how);
  }
  var getCFunc = (ident) => {
    var func3 = Module["_" + ident];
    return func3;
  };
  var writeArrayToMemory = (array, buffer) => {
    HEAP8.set(array, buffer);
  };
  var ccall = (ident, returnType, argTypes, args2, opts) => {
    var toC = {
      string: (str) => {
        var ret2 = 0;
        if (str !== null && str !== void 0 && str !== 0) {
          ret2 = stringToUTF8OnStack(str);
        }
        return ret2;
      },
      array: (arr) => {
        var ret2 = stackAlloc(arr.length);
        writeArrayToMemory(arr, ret2);
        return ret2;
      }
    };
    function convertReturnValue(ret2) {
      if (returnType === "string") {
        return UTF8ToString(ret2);
      }
      if (returnType === "boolean") return Boolean(ret2);
      return ret2;
    }
    var func3 = getCFunc(ident);
    var cArgs = [];
    var stack = 0;
    if (args2) {
      for (var i = 0; i < args2.length; i++) {
        var converter = toC[argTypes[i]];
        if (converter) {
          if (stack === 0) stack = stackSave();
          cArgs[i] = converter(args2[i]);
        } else {
          cArgs[i] = args2[i];
        }
      }
    }
    var previousAsync = Asyncify.currData;
    var ret = func3(...cArgs);
    function onDone(ret2) {
      runtimeKeepalivePop();
      if (stack !== 0) stackRestore(stack);
      return convertReturnValue(ret2);
    }
    var asyncMode = opts?.async;
    runtimeKeepalivePush();
    if (Asyncify.currData != previousAsync) {
      return Asyncify.whenDone().then(onDone);
    }
    ret = onDone(ret);
    if (asyncMode) return Promise.resolve(ret);
    return ret;
  };
  var FS_createPath = (...args2) => FS.createPath(...args2);
  var FS_unlink = (...args2) => FS.unlink(...args2);
  var FS_createLazyFile = (...args2) => FS.createLazyFile(...args2);
  var FS_createDevice = (...args2) => FS.createDevice(...args2);
  class ExceptionInfo {
    constructor(excPtr) {
      this.excPtr = excPtr;
      this.ptr = excPtr - 24;
    }
    set_type(type) {
      HEAPU32[this.ptr + 4 >> 2] = type;
    }
    get_type() {
      return HEAPU32[this.ptr + 4 >> 2];
    }
    set_destructor(destructor) {
      HEAPU32[this.ptr + 8 >> 2] = destructor;
    }
    get_destructor() {
      return HEAPU32[this.ptr + 8 >> 2];
    }
    set_caught(caught) {
      caught = caught ? 1 : 0;
      HEAP8[this.ptr + 12] = caught;
    }
    get_caught() {
      return HEAP8[this.ptr + 12] != 0;
    }
    set_rethrown(rethrown) {
      rethrown = rethrown ? 1 : 0;
      HEAP8[this.ptr + 13] = rethrown;
    }
    get_rethrown() {
      return HEAP8[this.ptr + 13] != 0;
    }
    init(type, destructor) {
      this.set_adjusted_ptr(0);
      this.set_type(type);
      this.set_destructor(destructor);
    }
    set_adjusted_ptr(adjustedPtr) {
      HEAPU32[this.ptr + 16 >> 2] = adjustedPtr;
    }
    get_adjusted_ptr() {
      return HEAPU32[this.ptr + 16 >> 2];
    }
  }
  var exceptionLast = 0;
  var uncaughtExceptionCount = 0;
  var ___cxa_throw = (ptr, type, destructor) => {
    var info2 = new ExceptionInfo(ptr);
    info2.init(type, destructor);
    exceptionLast = ptr;
    uncaughtExceptionCount++;
    throw exceptionLast;
  };
  ___cxa_throw.sig = "vppp";
  registerWasmPlugin();
  FS.createPreloadedFile = FS_createPreloadedFile;
  FS.preloadFile = FS_preloadFile;
  FS.staticInit();
  PHPWASM.init();
  {
    if (Module["preloadPlugins"]) preloadPlugins = Module["preloadPlugins"];
    if (Module["noExitRuntime"]) noExitRuntime = Module["noExitRuntime"];
    if (Module["print"]) out = Module["print"];
    if (Module["printErr"]) err = Module["printErr"];
    if (Module["dynamicLibraries"])
      dynamicLibraries = Module["dynamicLibraries"];
    if (Module["wasmBinary"]) wasmBinary = Module["wasmBinary"];
    if (Module["arguments"]) arguments_ = Module["arguments"];
    if (Module["thisProgram"]) thisProgram = Module["thisProgram"];
    if (Module["quit"]) quit_ = Module["quit"];
    if (Module["preInit"]) {
      if (typeof Module["preInit"] == "function")
        Module["preInit"] = [Module["preInit"]];
      while (Module["preInit"].length > 0) {
        Module["preInit"].shift()();
      }
    }
  }
  Module["wasmExports"] = wasmExports;
  Module["addRunDependency"] = addRunDependency;
  Module["removeRunDependency"] = removeRunDependency;
  Module["ccall"] = ccall;
  Module["UTF8ToString"] = UTF8ToString;
  Module["stringToUTF8"] = stringToUTF8;
  Module["lengthBytesUTF8"] = lengthBytesUTF8;
  Module["FS_preloadFile"] = FS_preloadFile;
  Module["FS_unlink"] = FS_unlink;
  Module["FS_createPath"] = FS_createPath;
  Module["FS_createDevice"] = FS_createDevice;
  Module["FS_createDataFile"] = FS_createDataFile;
  Module["FS_createLazyFile"] = FS_createLazyFile;
  Module["PROXYFS"] = PROXYFS;
  Module["UTF8ToString"] = UTF8ToString;
  Module["lengthBytesUTF8"] = lengthBytesUTF8;
  Module["stringToUTF8"] = stringToUTF8;
  Module["FS"] = FS;
  Module["___asyncify_data"] = ___asyncify_data;
  Module["___asyncify_state"] = ___asyncify_state;
  Module["_exit"] = _exit;
  Module["_emscripten_sleep"] = _emscripten_sleep;
  Module["___cxa_throw"] = ___cxa_throw;
  var ASM_CONSTS = {};
  function js_popen_to_file(command, mode, exitCodePtr) {
    const returnCallback = (resolver) => Asyncify.handleSleep(resolver);
    if (!command) return 1;
    const cmdstr = UTF8ToString(command);
    if (!cmdstr.length) return 0;
    const modestr = UTF8ToString(mode);
    if (!modestr.length) return 0;
    if (modestr === "w") {
      console.error('popen($cmd, "w") is not implemented yet');
    }
    return returnCallback(async (wakeUp) => {
      let cp;
      try {
        cp = PHPWASM.spawnProcess(cmdstr, []);
        if (cp instanceof Promise) {
          cp = await cp;
        }
      } catch (e) {
        console.error(e);
        if (e.code === "SPAWN_UNSUPPORTED") {
          return 1;
        }
        throw e;
      }
      const outByteArrays = [];
      cp.stdout.on("data", function(data2) {
        outByteArrays.push(data2);
      });
      const outputPath = "/tmp/popen_output";
      cp.on("exit", function(exitCode) {
        const outBytes = new Uint8Array(
          outByteArrays.reduce((acc, curr) => acc + curr.length, 0)
        );
        let offset = 0;
        for (const byteArray of outByteArrays) {
          outBytes.set(byteArray, offset);
          offset += byteArray.length;
        }
        FS.writeFile(outputPath, outBytes);
        HEAPU8[exitCodePtr] = exitCode;
        wakeUp(allocateUTF8OnStack(outputPath));
      });
    });
  }
  js_popen_to_file.sig = "iiii";
  function wasm_poll_socket(socketd, events, timeout) {
    const returnCallback = (resolver) => Asyncify.handleSleep(resolver);
    const POLLIN = 1;
    const POLLPRI = 2;
    const POLLOUT = 4;
    const POLLERR = 8;
    const POLLHUP = 16;
    const POLLNVAL = 32;
    return returnCallback((wakeUp) => {
      const polls = [];
      const stream = FS.getStream(socketd);
      if (FS.isSocket(stream?.node.mode)) {
        const sock = getSocketFromFD(socketd);
        if (!sock) {
          wakeUp(0);
          return;
        }
        const lookingFor = /* @__PURE__ */ new Set();
        if (events & POLLIN || events & POLLPRI) {
          if (sock.server) {
            for (const client of sock.pending) {
              if ((client.recv_queue || []).length > 0) {
                wakeUp(1);
                return;
              }
            }
          } else if ((sock.recv_queue || []).length > 0) {
            wakeUp(1);
            return;
          }
        }
        const webSockets = PHPWASM.getAllWebSockets(sock);
        if (!webSockets.length) {
          wakeUp(0);
          return;
        }
        for (const ws of webSockets) {
          if (events & POLLIN || events & POLLPRI) {
            polls.push(PHPWASM.awaitData(ws));
            lookingFor.add("POLLIN");
          }
          if (events & POLLOUT) {
            polls.push(PHPWASM.awaitConnection(ws));
            lookingFor.add("POLLOUT");
          }
          if (events & POLLHUP || events & POLLIN || events & POLLOUT || events & POLLERR) {
            polls.push(PHPWASM.awaitClose(ws));
            lookingFor.add("POLLHUP");
          }
          if (events & POLLERR || events & POLLNVAL) {
            polls.push(PHPWASM.awaitError(ws));
            lookingFor.add("POLLERR");
          }
        }
      } else if (stream?.stream_ops?.poll) {
        let interrupted = false;
        async function poll() {
          try {
            while (true) {
              var mask = POLLNVAL;
              mask = SYSCALLS.DEFAULT_POLLMASK;
              if (FS.isClosed(stream)) {
                return ERRNO_CODES.EBADF;
              }
              if (stream.stream_ops?.poll) {
                mask = stream.stream_ops.poll(stream, -1);
              }
              mask &= events | POLLERR | POLLHUP;
              if (mask) {
                return mask;
              }
              if (interrupted) {
                return ERRNO_CODES.ETIMEDOUT;
              }
              await new Promise(
                (resolve) => setTimeout(resolve, 10)
              );
            }
          } catch (e) {
            if (typeof FS == "undefined" || !(e.name === "ErrnoError"))
              throw e;
            return -e.errno;
          }
        }
        polls.push([
          poll(),
          () => {
            interrupted = true;
          }
        ]);
      } else {
        setTimeout(function() {
          wakeUp(1);
        }, timeout);
        return;
      }
      if (polls.length === 0) {
        console.warn(
          "Unsupported poll event " + events + ", defaulting to setTimeout()."
        );
        setTimeout(function() {
          wakeUp(0);
        }, timeout);
        return;
      }
      const promises = polls.map(([promise]) => promise);
      const clearPolling = () => polls.forEach(([, clear]) => clear());
      let awaken = false;
      let timeoutId;
      Promise.race(promises).then(function(results) {
        if (!awaken) {
          awaken = true;
          wakeUp(1);
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
          clearPolling();
        }
      });
      if (timeout !== -1) {
        timeoutId = setTimeout(function() {
          if (!awaken) {
            awaken = true;
            wakeUp(0);
            clearPolling();
          }
        }, timeout);
      }
    });
  }
  wasm_poll_socket.sig = "iiii";
  function js_fd_read(fd, iov, iovcnt, pnum) {
    const returnCallback = (resolver) => Asyncify.handleSleep(resolver);
    const pollAsync = arguments[4] === void 0 ? true : !!arguments[4];
    if (Asyncify?.State?.Normal === void 0 || Asyncify?.state === Asyncify?.State?.Normal) {
      var stream;
      try {
        stream = SYSCALLS.getStreamFromFD(fd);
        HEAPU32[pnum >> 2] = doReadv(stream, iov, iovcnt);
        return 0;
      } catch (e) {
        if (typeof FS == "undefined" || !(e.name === "ErrnoError")) {
          throw e;
        }
        if (e.errno !== ERRNO_CODES.EWOULDBLOCK && e.errno !== ERRNO_CODES.EAGAIN) {
          return e.errno;
        }
        const nonBlocking = stream.flags & PHPWASM.O_NONBLOCK;
        if (nonBlocking) {
          return e.errno;
        }
      }
    }
    if (false === pollAsync) {
      return ERRNO_CODES.EWOULDBLOCK;
    }
    return returnCallback(async (wakeUp) => {
      var interval = 50;
      while (true) {
        var returnCode;
        var stream2;
        let num;
        try {
          stream2 = SYSCALLS.getStreamFromFD(fd);
          num = doReadv(stream2, iov, iovcnt);
          returnCode = 0;
        } catch (e) {
          if (typeof FS == "undefined" || !(e.name === "ErrnoError")) {
            console.error(e);
            throw e;
          }
          returnCode = e.errno;
        }
        if (returnCode === 0) {
          HEAPU32[pnum >> 2] = num;
          return wakeUp(0);
        }
        if (!stream2 || FS.isClosed(stream2) || returnCode !== ERRNO_CODES.EWOULDBLOCK || "pipe" in stream2.node && stream2.node.pipe.refcnt < 2) {
          HEAPU32[pnum >> 2] = num;
          return wakeUp(returnCode);
        }
        await new Promise((resolve) => setTimeout(resolve, interval));
      }
    });
  }
  js_fd_read.sig = "iiiii";
  function __asyncjs__js_module_onMessage(data2, response_buffer) {
    return Asyncify.handleAsync(async () => {
      if (Module["onMessage"]) {
        const dataStr = UTF8ToString(data2);
        return Module["onMessage"](dataStr).then((response) => {
          const responseBytes = typeof response === "string" ? new TextEncoder().encode(response) : response;
          const responseSize = responseBytes.byteLength;
          const responsePtr = _malloc(responseSize + 1);
          HEAPU8.set(responseBytes, responsePtr);
          HEAPU8[responsePtr + responseSize] = 0;
          HEAPU8[response_buffer] = responsePtr;
          HEAPU8[response_buffer + 1] = responsePtr >> 8;
          HEAPU8[response_buffer + 2] = responsePtr >> 16;
          HEAPU8[response_buffer + 3] = responsePtr >> 24;
          return responseSize;
        }).catch((e) => {
          console.error(e);
          return -1;
        });
      }
    });
  }
  __asyncjs__js_module_onMessage.sig = "iii";
  var _php_date_get_date_ce, _php_date_get_interface_ce, _php_date_get_timezone_ce, _get_timezone_info, _php_info_print_table_header, _php_info_print_table_row, _php_info_print_table_start, _php_info_print_table_end, _php_error_docref, _ap_php_slprintf, _ap_php_snprintf, _ap_php_vsnprintf, _display_ini_entries, __efree, __emalloc_24, __emalloc_32, __emalloc_40, __emalloc_56, __emalloc_112, __emalloc_128, __emalloc_320, __emalloc_1280, __efree_56, __emalloc, __erealloc, __safe_emalloc, ___zend_malloc, __safe_erealloc, ___zend_realloc, __ecalloc, __estrdup, __estrndup, _zend_register_long_constant, _zend_register_string_constant, _get_active_class_name, _get_active_function_name, __call_user_function_impl, _zend_call_function, _zend_call_known_function, _zend_call_known_instance_method_with_2_params, __is_numeric_string_ex, _convert_to_long, _zval_get_long_func, _convert_to_double, __try_convert_to_string, _zval_get_double_func, _zval_get_string_func, _numeric_compare_function, _compare_function, _instanceof_function_slow, _zend_str_tolower, _zend_memnstr_ex, _zval_ptr_dtor, _zval_add_ref, _zend_spprintf, _zend_strpprintf, _zend_error, _zend_throw_error, _zend_argument_count_error, _zend_get_parameters_array_ex, _zend_wrong_parameters_none_error, _zend_wrong_parameters_count_error, _zend_wrong_parameter_error, _zend_argument_type_error, _zend_argument_value_error, _zend_argument_error, _zend_parse_arg_long_slow, _zend_parse_arg_str_slow, _zend_parse_arg_str_or_long_slow, _zend_release_fcall_info_cache, _zend_parse_parameters, _zend_parse_method_parameters, _object_properties_init, _object_init_ex, _add_assoc_long_ex, _add_assoc_bool_ex, _add_assoc_str_ex, _add_assoc_string_ex, _add_index_string, _add_next_index_long, _add_next_index_str, _add_next_index_string, _add_next_index_stringl, _zend_register_internal_class_ex, _zend_class_implements, _zend_fcall_info_init, _zend_declare_typed_property, _zend_try_assign_typed_ref_bool, _zend_try_assign_typed_ref_long, _zend_try_assign_typed_ref_str, _zend_try_assign_typed_ref_arr, _zend_declare_class_constant_ex, _zend_update_property, _zend_replace_error_handling, _zend_restore_error_handling, _zend_hash_str_find, __zend_hash_init, __zend_new_array_0, __zend_new_array, _zend_hash_update, _zend_hash_str_update, _zend_hash_next_index_insert, _zend_hash_index_update, _zend_hash_destroy, _zend_array_destroy, _zend_hash_copy, _zend_hash_index_find, _zend_hash_sort_ex, _zend_register_ini_entries_ex, _zend_unregister_ini_entries_ex, _zend_alter_ini_entry, _zend_ini_boolean_displayer_cb, _OnUpdateBool, _OnUpdateLong, _OnUpdateStringUnempty, _zend_sort, _zend_iterator_init, _zend_call_method, _zend_create_internal_iterator_zval, _zend_throw_exception, _zend_throw_exception_ex, _zend_strtod, _gc_possible_root, _zend_get_gc_buffer_create, _zend_get_gc_buffer_grow, _zend_object_std_init, _zend_object_std_dtor, _zend_objects_clone_members, _zend_std_get_properties, _zend_std_compare_objects, _zend_objects_store_del, _smart_str_erealloc, _strtoll, _strlen, _memcmp, _free, _mmap, ___errno_location, _munmap, _dlopen, _dlsym, _dlclose, _strcmp, _getenv, _explicit_bzero, _malloc, _snprintf, _atoi, _strchr, _strrchr, _realloc, _strcasecmp, _memchr, _isalnum, _strncmp, _tolower, _strtok_r, _unlink, _strncasecmp, _fileno, _fread, _fclose, _strtoul, _strstr, _close, _fseek, _fwrite, _gettimeofday, _stat, _fopen, _open, _rename, _mkdir, _rmdir, _opendir, _strncpy, _siprintf, _localtime_r, _strtol, _pow, _strtod, _sin, _cos, _atan2, _acos, _setlocale, _tan, _asin, _atan, _log, _fmod, _sscanf, _wasm_php_exec, _php_pollfd_for, _htons, _ntohs, _htonl, _strcpy, _strcat, _tzset, _wasm_sleep, _isdigit, _fflush, _expf, _qsort, _abort, _calloc, _fgets, _initgroups, _atol, _closedir, _readdir, _ftell, _wasm_read, _feof, _strncat, ___ctype_get_mb_cur_max, ___wrap_usleep, _wasm_popen, _wasm_pclose, ___wrap_select, _wasm_set_sapi_name, _wasm_set_phpini_path, _wasm_add_cli_arg, _run_cli, _wasm_add_SERVER_entry, _wasm_add_ENV_entry, _wasm_set_query_string, _wasm_set_path_translated, _wasm_set_skip_shebang, _wasm_set_request_uri, _wasm_set_request_method, _wasm_set_request_host, _wasm_set_content_type, _wasm_set_request_body, _wasm_set_content_length, _wasm_set_cookies, _wasm_set_request_port, _wasm_sapi_request_shutdown, _wasm_sapi_handle_request, _php_wasm_init, _wasm_free, _wasm_trace, _sqlite3_auto_extension, _sqlite3_cancel_auto_extension, _rewind, _modf, _round, ___funcs_on_exit, ___cxa_atexit, _div, ___dl_seterr, __emscripten_find_dylib, _mbstowcs, _emscripten_builtin_memalign, __emscripten_timeout, ___extenddftf2, ___letf2, _tanhf, _wcstombs, _emscripten_get_sbrk_ptr, _setThrew, ___floatunditf, __emscripten_stack_restore, __emscripten_stack_alloc, _emscripten_stack_get_current, __ZNSt3__211__call_onceERVmPvPFvS2_E, __ZNSt3__218condition_variable10notify_allEv, __ZNSt3__25mutex4lockEv, __ZNSt3__25mutex6unlockEv, ___cxa_bad_typeid, ___cxa_allocate_exception, ___cxa_pure_virtual, ___dynamic_cast, __ZNSt20bad_array_new_lengthD1Ev, __ZNSt12length_errorD1Ev, dynCall_vii, dynCall_vi, dynCall_viiiii, dynCall_iii, dynCall_iiii, dynCall_ii, dynCall_iiiii, dynCall_iiiiii, dynCall_viii, dynCall_iij, dynCall_v, dynCall_i, dynCall_viiii, dynCall_iiiiiii, dynCall_iijii, dynCall_jii, dynCall_jiii, dynCall_vij, dynCall_ji, dynCall_jijj, dynCall_viiiiiiii, dynCall_iiiiiiiiii, dynCall_vjiii, dynCall_iiji, dynCall_iidddd, dynCall_iijjjj, dynCall_vijii, dynCall_vji, dynCall_vijj, dynCall_iiij, dynCall_iijiji, dynCall_iiiiiiii, dynCall_iiiij, dynCall_jiji, dynCall_viiiiii, dynCall_viiiiiii, dynCall_viiij, dynCall_iiiiiiiii, dynCall_viiiiiiiii, dynCall_vidi, dynCall_vj, dynCall_viijii, dynCall_viidii, dynCall_jiiji, dynCall_jj, dynCall_jiiiji, dynCall_jiij, dynCall_iiiji, dynCall_ij, dynCall_iiiiiij, dynCall_iiid, dynCall_dii, dynCall_vid, dynCall_di, dynCall_iiiiijii, dynCall_j, dynCall_iiiiji, dynCall_iiiijii, dynCall_viiji, dynCall_iiiiiiiiiii, dynCall_iiiijji, dynCall_dd, dynCall_ddd, dynCall_iiijii, dynCall_diiii, dynCall_diiiiiiii, dynCall_fi, dynCall_fii, dynCall_jiiiii, dynCall_iiiiiiiiiiii, dynCall_viiiiiiiiiii, dynCall_viiiiiiiiiiiii, dynCall_viiiiiiiiiiiiiii, dynCall_iiiijj, dynCall_jiiiiiiiii, dynCall_jiiiiii, dynCall_jiiiiiiii, dynCall_iidiiii, _asyncify_start_unwind, _asyncify_stop_unwind, _asyncify_start_rewind, _asyncify_stop_rewind, memory, ___stack_pointer, __indirect_function_table, wasmTable, wasmMemory;
  function assignWasmExports(wasmExports2) {
    _php_date_get_date_ce = Module["_php_date_get_date_ce"] = wasmExports2["php_date_get_date_ce"];
    _php_date_get_interface_ce = Module["_php_date_get_interface_ce"] = wasmExports2["php_date_get_interface_ce"];
    _php_date_get_timezone_ce = Module["_php_date_get_timezone_ce"] = wasmExports2["php_date_get_timezone_ce"];
    _get_timezone_info = Module["_get_timezone_info"] = wasmExports2["get_timezone_info"];
    _php_info_print_table_header = Module["_php_info_print_table_header"] = wasmExports2["php_info_print_table_header"];
    _php_info_print_table_row = Module["_php_info_print_table_row"] = wasmExports2["php_info_print_table_row"];
    _php_info_print_table_start = Module["_php_info_print_table_start"] = wasmExports2["php_info_print_table_start"];
    _php_info_print_table_end = Module["_php_info_print_table_end"] = wasmExports2["php_info_print_table_end"];
    _php_error_docref = Module["_php_error_docref"] = wasmExports2["php_error_docref"];
    _ap_php_slprintf = Module["_ap_php_slprintf"] = wasmExports2["ap_php_slprintf"];
    _ap_php_snprintf = Module["_ap_php_snprintf"] = wasmExports2["ap_php_snprintf"];
    _ap_php_vsnprintf = Module["_ap_php_vsnprintf"] = wasmExports2["ap_php_vsnprintf"];
    _display_ini_entries = Module["_display_ini_entries"] = wasmExports2["display_ini_entries"];
    __efree = Module["__efree"] = wasmExports2["_efree"];
    __emalloc_24 = Module["__emalloc_24"] = wasmExports2["_emalloc_24"];
    __emalloc_32 = Module["__emalloc_32"] = wasmExports2["_emalloc_32"];
    __emalloc_40 = Module["__emalloc_40"] = wasmExports2["_emalloc_40"];
    __emalloc_56 = Module["__emalloc_56"] = wasmExports2["_emalloc_56"];
    __emalloc_112 = Module["__emalloc_112"] = wasmExports2["_emalloc_112"];
    __emalloc_128 = Module["__emalloc_128"] = wasmExports2["_emalloc_128"];
    __emalloc_320 = Module["__emalloc_320"] = wasmExports2["_emalloc_320"];
    __emalloc_1280 = Module["__emalloc_1280"] = wasmExports2["_emalloc_1280"];
    __efree_56 = Module["__efree_56"] = wasmExports2["_efree_56"];
    __emalloc = Module["__emalloc"] = wasmExports2["_emalloc"];
    __erealloc = Module["__erealloc"] = wasmExports2["_erealloc"];
    __safe_emalloc = Module["__safe_emalloc"] = wasmExports2["_safe_emalloc"];
    ___zend_malloc = Module["___zend_malloc"] = wasmExports2["__zend_malloc"];
    __safe_erealloc = Module["__safe_erealloc"] = wasmExports2["_safe_erealloc"];
    ___zend_realloc = Module["___zend_realloc"] = wasmExports2["__zend_realloc"];
    __ecalloc = Module["__ecalloc"] = wasmExports2["_ecalloc"];
    __estrdup = Module["__estrdup"] = wasmExports2["_estrdup"];
    __estrndup = Module["__estrndup"] = wasmExports2["_estrndup"];
    _zend_register_long_constant = Module["_zend_register_long_constant"] = wasmExports2["zend_register_long_constant"];
    _zend_register_string_constant = Module["_zend_register_string_constant"] = wasmExports2["zend_register_string_constant"];
    _get_active_class_name = Module["_get_active_class_name"] = wasmExports2["get_active_class_name"];
    _get_active_function_name = Module["_get_active_function_name"] = wasmExports2["get_active_function_name"];
    __call_user_function_impl = Module["__call_user_function_impl"] = wasmExports2["_call_user_function_impl"];
    _zend_call_function = Module["_zend_call_function"] = wasmExports2["zend_call_function"];
    _zend_call_known_function = Module["_zend_call_known_function"] = wasmExports2["zend_call_known_function"];
    _zend_call_known_instance_method_with_2_params = Module["_zend_call_known_instance_method_with_2_params"] = wasmExports2["zend_call_known_instance_method_with_2_params"];
    __is_numeric_string_ex = Module["__is_numeric_string_ex"] = wasmExports2["_is_numeric_string_ex"];
    _convert_to_long = Module["_convert_to_long"] = wasmExports2["convert_to_long"];
    _zval_get_long_func = Module["_zval_get_long_func"] = wasmExports2["zval_get_long_func"];
    _convert_to_double = Module["_convert_to_double"] = wasmExports2["convert_to_double"];
    __try_convert_to_string = Module["__try_convert_to_string"] = wasmExports2["_try_convert_to_string"];
    _zval_get_double_func = Module["_zval_get_double_func"] = wasmExports2["zval_get_double_func"];
    _zval_get_string_func = Module["_zval_get_string_func"] = wasmExports2["zval_get_string_func"];
    _numeric_compare_function = Module["_numeric_compare_function"] = wasmExports2["numeric_compare_function"];
    _compare_function = Module["_compare_function"] = wasmExports2["compare_function"];
    _instanceof_function_slow = Module["_instanceof_function_slow"] = wasmExports2["instanceof_function_slow"];
    _zend_str_tolower = Module["_zend_str_tolower"] = wasmExports2["zend_str_tolower"];
    _zend_memnstr_ex = Module["_zend_memnstr_ex"] = wasmExports2["zend_memnstr_ex"];
    _zval_ptr_dtor = Module["_zval_ptr_dtor"] = wasmExports2["zval_ptr_dtor"];
    _zval_add_ref = Module["_zval_add_ref"] = wasmExports2["zval_add_ref"];
    _zend_spprintf = Module["_zend_spprintf"] = wasmExports2["zend_spprintf"];
    _zend_strpprintf = Module["_zend_strpprintf"] = wasmExports2["zend_strpprintf"];
    _zend_error = Module["_zend_error"] = wasmExports2["zend_error"];
    _zend_throw_error = Module["_zend_throw_error"] = wasmExports2["zend_throw_error"];
    _zend_argument_count_error = Module["_zend_argument_count_error"] = wasmExports2["zend_argument_count_error"];
    _zend_get_parameters_array_ex = Module["_zend_get_parameters_array_ex"] = wasmExports2["zend_get_parameters_array_ex"];
    _zend_wrong_parameters_none_error = Module["_zend_wrong_parameters_none_error"] = wasmExports2["zend_wrong_parameters_none_error"];
    _zend_wrong_parameters_count_error = Module["_zend_wrong_parameters_count_error"] = wasmExports2["zend_wrong_parameters_count_error"];
    _zend_wrong_parameter_error = Module["_zend_wrong_parameter_error"] = wasmExports2["zend_wrong_parameter_error"];
    _zend_argument_type_error = Module["_zend_argument_type_error"] = wasmExports2["zend_argument_type_error"];
    _zend_argument_value_error = Module["_zend_argument_value_error"] = wasmExports2["zend_argument_value_error"];
    _zend_argument_error = Module["_zend_argument_error"] = wasmExports2["zend_argument_error"];
    _zend_parse_arg_long_slow = Module["_zend_parse_arg_long_slow"] = wasmExports2["zend_parse_arg_long_slow"];
    _zend_parse_arg_str_slow = Module["_zend_parse_arg_str_slow"] = wasmExports2["zend_parse_arg_str_slow"];
    _zend_parse_arg_str_or_long_slow = Module["_zend_parse_arg_str_or_long_slow"] = wasmExports2["zend_parse_arg_str_or_long_slow"];
    _zend_release_fcall_info_cache = Module["_zend_release_fcall_info_cache"] = wasmExports2["zend_release_fcall_info_cache"];
    _zend_parse_parameters = Module["_zend_parse_parameters"] = wasmExports2["zend_parse_parameters"];
    _zend_parse_method_parameters = Module["_zend_parse_method_parameters"] = wasmExports2["zend_parse_method_parameters"];
    _object_properties_init = Module["_object_properties_init"] = wasmExports2["object_properties_init"];
    _object_init_ex = Module["_object_init_ex"] = wasmExports2["object_init_ex"];
    _add_assoc_long_ex = Module["_add_assoc_long_ex"] = wasmExports2["add_assoc_long_ex"];
    _add_assoc_bool_ex = Module["_add_assoc_bool_ex"] = wasmExports2["add_assoc_bool_ex"];
    _add_assoc_str_ex = Module["_add_assoc_str_ex"] = wasmExports2["add_assoc_str_ex"];
    _add_assoc_string_ex = Module["_add_assoc_string_ex"] = wasmExports2["add_assoc_string_ex"];
    _add_index_string = Module["_add_index_string"] = wasmExports2["add_index_string"];
    _add_next_index_long = Module["_add_next_index_long"] = wasmExports2["add_next_index_long"];
    _add_next_index_str = Module["_add_next_index_str"] = wasmExports2["add_next_index_str"];
    _add_next_index_string = Module["_add_next_index_string"] = wasmExports2["add_next_index_string"];
    _add_next_index_stringl = Module["_add_next_index_stringl"] = wasmExports2["add_next_index_stringl"];
    _zend_register_internal_class_ex = Module["_zend_register_internal_class_ex"] = wasmExports2["zend_register_internal_class_ex"];
    _zend_class_implements = Module["_zend_class_implements"] = wasmExports2["zend_class_implements"];
    _zend_fcall_info_init = Module["_zend_fcall_info_init"] = wasmExports2["zend_fcall_info_init"];
    _zend_declare_typed_property = Module["_zend_declare_typed_property"] = wasmExports2["zend_declare_typed_property"];
    _zend_try_assign_typed_ref_bool = Module["_zend_try_assign_typed_ref_bool"] = wasmExports2["zend_try_assign_typed_ref_bool"];
    _zend_try_assign_typed_ref_long = Module["_zend_try_assign_typed_ref_long"] = wasmExports2["zend_try_assign_typed_ref_long"];
    _zend_try_assign_typed_ref_str = Module["_zend_try_assign_typed_ref_str"] = wasmExports2["zend_try_assign_typed_ref_str"];
    _zend_try_assign_typed_ref_arr = Module["_zend_try_assign_typed_ref_arr"] = wasmExports2["zend_try_assign_typed_ref_arr"];
    _zend_declare_class_constant_ex = Module["_zend_declare_class_constant_ex"] = wasmExports2["zend_declare_class_constant_ex"];
    _zend_update_property = Module["_zend_update_property"] = wasmExports2["zend_update_property"];
    _zend_replace_error_handling = Module["_zend_replace_error_handling"] = wasmExports2["zend_replace_error_handling"];
    _zend_restore_error_handling = Module["_zend_restore_error_handling"] = wasmExports2["zend_restore_error_handling"];
    _zend_hash_str_find = Module["_zend_hash_str_find"] = wasmExports2["zend_hash_str_find"];
    __zend_hash_init = Module["__zend_hash_init"] = wasmExports2["_zend_hash_init"];
    __zend_new_array_0 = Module["__zend_new_array_0"] = wasmExports2["_zend_new_array_0"];
    __zend_new_array = Module["__zend_new_array"] = wasmExports2["_zend_new_array"];
    _zend_hash_update = Module["_zend_hash_update"] = wasmExports2["zend_hash_update"];
    _zend_hash_str_update = Module["_zend_hash_str_update"] = wasmExports2["zend_hash_str_update"];
    _zend_hash_next_index_insert = Module["_zend_hash_next_index_insert"] = wasmExports2["zend_hash_next_index_insert"];
    _zend_hash_index_update = Module["_zend_hash_index_update"] = wasmExports2["zend_hash_index_update"];
    _zend_hash_destroy = Module["_zend_hash_destroy"] = wasmExports2["zend_hash_destroy"];
    _zend_array_destroy = Module["_zend_array_destroy"] = wasmExports2["zend_array_destroy"];
    _zend_hash_copy = Module["_zend_hash_copy"] = wasmExports2["zend_hash_copy"];
    _zend_hash_index_find = Module["_zend_hash_index_find"] = wasmExports2["zend_hash_index_find"];
    _zend_hash_sort_ex = Module["_zend_hash_sort_ex"] = wasmExports2["zend_hash_sort_ex"];
    _zend_register_ini_entries_ex = Module["_zend_register_ini_entries_ex"] = wasmExports2["zend_register_ini_entries_ex"];
    _zend_unregister_ini_entries_ex = Module["_zend_unregister_ini_entries_ex"] = wasmExports2["zend_unregister_ini_entries_ex"];
    _zend_alter_ini_entry = Module["_zend_alter_ini_entry"] = wasmExports2["zend_alter_ini_entry"];
    _zend_ini_boolean_displayer_cb = Module["_zend_ini_boolean_displayer_cb"] = wasmExports2["zend_ini_boolean_displayer_cb"];
    _OnUpdateBool = Module["_OnUpdateBool"] = wasmExports2["OnUpdateBool"];
    _OnUpdateLong = Module["_OnUpdateLong"] = wasmExports2["OnUpdateLong"];
    _OnUpdateStringUnempty = Module["_OnUpdateStringUnempty"] = wasmExports2["OnUpdateStringUnempty"];
    _zend_sort = Module["_zend_sort"] = wasmExports2["zend_sort"];
    _zend_iterator_init = Module["_zend_iterator_init"] = wasmExports2["zend_iterator_init"];
    _zend_call_method = Module["_zend_call_method"] = wasmExports2["zend_call_method"];
    _zend_create_internal_iterator_zval = Module["_zend_create_internal_iterator_zval"] = wasmExports2["zend_create_internal_iterator_zval"];
    _zend_throw_exception = Module["_zend_throw_exception"] = wasmExports2["zend_throw_exception"];
    _zend_throw_exception_ex = Module["_zend_throw_exception_ex"] = wasmExports2["zend_throw_exception_ex"];
    _zend_strtod = Module["_zend_strtod"] = wasmExports2["zend_strtod"];
    _gc_possible_root = Module["_gc_possible_root"] = wasmExports2["gc_possible_root"];
    _zend_get_gc_buffer_create = Module["_zend_get_gc_buffer_create"] = wasmExports2["zend_get_gc_buffer_create"];
    _zend_get_gc_buffer_grow = Module["_zend_get_gc_buffer_grow"] = wasmExports2["zend_get_gc_buffer_grow"];
    _zend_object_std_init = Module["_zend_object_std_init"] = wasmExports2["zend_object_std_init"];
    _zend_object_std_dtor = Module["_zend_object_std_dtor"] = wasmExports2["zend_object_std_dtor"];
    _zend_objects_clone_members = Module["_zend_objects_clone_members"] = wasmExports2["zend_objects_clone_members"];
    _zend_std_get_properties = Module["_zend_std_get_properties"] = wasmExports2["zend_std_get_properties"];
    _zend_std_compare_objects = Module["_zend_std_compare_objects"] = wasmExports2["zend_std_compare_objects"];
    _zend_objects_store_del = Module["_zend_objects_store_del"] = wasmExports2["zend_objects_store_del"];
    _smart_str_erealloc = Module["_smart_str_erealloc"] = wasmExports2["smart_str_erealloc"];
    _strtoll = Module["_strtoll"] = wasmExports2["strtoll"];
    _strlen = Module["_strlen"] = wasmExports2["strlen"];
    _memcmp = Module["_memcmp"] = wasmExports2["memcmp"];
    _free = Module["_free"] = wasmExports2["free"];
    _mmap = Module["_mmap"] = wasmExports2["mmap"];
    ___errno_location = Module["___errno_location"] = wasmExports2["__errno_location"];
    _munmap = Module["_munmap"] = wasmExports2["munmap"];
    _dlopen = Module["_dlopen"] = wasmExports2["dlopen"];
    _dlsym = Module["_dlsym"] = wasmExports2["dlsym"];
    _dlclose = Module["_dlclose"] = wasmExports2["dlclose"];
    _strcmp = Module["_strcmp"] = wasmExports2["strcmp"];
    _getenv = Module["_getenv"] = wasmExports2["getenv"];
    _explicit_bzero = Module["_explicit_bzero"] = wasmExports2["explicit_bzero"];
    _malloc = PHPLoader["malloc"] = Module["_malloc"] = wasmExports2["malloc"];
    _snprintf = Module["_snprintf"] = wasmExports2["snprintf"];
    _atoi = Module["_atoi"] = wasmExports2["atoi"];
    _strchr = Module["_strchr"] = wasmExports2["strchr"];
    _strrchr = Module["_strrchr"] = wasmExports2["strrchr"];
    _realloc = Module["_realloc"] = wasmExports2["realloc"];
    _strcasecmp = Module["_strcasecmp"] = wasmExports2["strcasecmp"];
    _memchr = Module["_memchr"] = wasmExports2["memchr"];
    _isalnum = Module["_isalnum"] = wasmExports2["isalnum"];
    _strncmp = Module["_strncmp"] = wasmExports2["strncmp"];
    _tolower = Module["_tolower"] = wasmExports2["tolower"];
    _strtok_r = Module["_strtok_r"] = wasmExports2["strtok_r"];
    _unlink = Module["_unlink"] = wasmExports2["unlink"];
    _strncasecmp = Module["_strncasecmp"] = wasmExports2["strncasecmp"];
    _fileno = Module["_fileno"] = wasmExports2["fileno"];
    _fread = Module["_fread"] = wasmExports2["fread"];
    _fclose = Module["_fclose"] = wasmExports2["fclose"];
    _strtoul = Module["_strtoul"] = wasmExports2["strtoul"];
    _strstr = Module["_strstr"] = wasmExports2["strstr"];
    _close = Module["_close"] = wasmExports2["close"];
    _fseek = Module["_fseek"] = wasmExports2["fseek"];
    _fwrite = Module["_fwrite"] = wasmExports2["fwrite"];
    _gettimeofday = Module["_gettimeofday"] = wasmExports2["gettimeofday"];
    _stat = Module["_stat"] = wasmExports2["stat"];
    _fopen = Module["_fopen"] = wasmExports2["fopen"];
    _open = Module["_open"] = wasmExports2["open"];
    _rename = Module["_rename"] = wasmExports2["rename"];
    _mkdir = Module["_mkdir"] = wasmExports2["mkdir"];
    _rmdir = Module["_rmdir"] = wasmExports2["rmdir"];
    _opendir = Module["_opendir"] = wasmExports2["opendir"];
    _strncpy = Module["_strncpy"] = wasmExports2["strncpy"];
    _siprintf = Module["_siprintf"] = wasmExports2["siprintf"];
    _localtime_r = Module["_localtime_r"] = wasmExports2["localtime_r"];
    _strtol = Module["_strtol"] = wasmExports2["strtol"];
    _pow = Module["_pow"] = wasmExports2["pow"];
    _strtod = Module["_strtod"] = wasmExports2["strtod"];
    _sin = Module["_sin"] = wasmExports2["sin"];
    _cos = Module["_cos"] = wasmExports2["cos"];
    _atan2 = Module["_atan2"] = wasmExports2["atan2"];
    _acos = Module["_acos"] = wasmExports2["acos"];
    _setlocale = Module["_setlocale"] = wasmExports2["setlocale"];
    _tan = Module["_tan"] = wasmExports2["tan"];
    _asin = Module["_asin"] = wasmExports2["asin"];
    _atan = Module["_atan"] = wasmExports2["atan"];
    _log = Module["_log"] = wasmExports2["log"];
    _fmod = Module["_fmod"] = wasmExports2["fmod"];
    _sscanf = Module["_sscanf"] = wasmExports2["sscanf"];
    _wasm_php_exec = Module["_wasm_php_exec"] = wasmExports2["wasm_php_exec"];
    _php_pollfd_for = Module["_php_pollfd_for"] = wasmExports2["php_pollfd_for"];
    _htons = wasmExports2["htons"];
    _ntohs = wasmExports2["ntohs"];
    _htonl = wasmExports2["htonl"];
    _strcpy = Module["_strcpy"] = wasmExports2["strcpy"];
    _strcat = Module["_strcat"] = wasmExports2["strcat"];
    _tzset = Module["_tzset"] = wasmExports2["tzset"];
    _wasm_sleep = Module["_wasm_sleep"] = wasmExports2["wasm_sleep"];
    _isdigit = Module["_isdigit"] = wasmExports2["isdigit"];
    _fflush = Module["_fflush"] = wasmExports2["fflush"];
    _expf = Module["_expf"] = wasmExports2["expf"];
    _qsort = Module["_qsort"] = wasmExports2["qsort"];
    _abort = Module["_abort"] = wasmExports2["abort"];
    _calloc = wasmExports2["calloc"];
    _fgets = Module["_fgets"] = wasmExports2["fgets"];
    _initgroups = Module["_initgroups"] = wasmExports2["initgroups"];
    _atol = Module["_atol"] = wasmExports2["atol"];
    _closedir = Module["_closedir"] = wasmExports2["closedir"];
    _readdir = Module["_readdir"] = wasmExports2["readdir"];
    _ftell = Module["_ftell"] = wasmExports2["ftell"];
    _wasm_read = Module["_wasm_read"] = wasmExports2["wasm_read"];
    _feof = Module["_feof"] = wasmExports2["feof"];
    _strncat = Module["_strncat"] = wasmExports2["strncat"];
    ___ctype_get_mb_cur_max = Module["___ctype_get_mb_cur_max"] = wasmExports2["__ctype_get_mb_cur_max"];
    ___wrap_usleep = Module["___wrap_usleep"] = wasmExports2["__wrap_usleep"];
    _wasm_popen = Module["_wasm_popen"] = wasmExports2["wasm_popen"];
    _wasm_pclose = Module["_wasm_pclose"] = wasmExports2["wasm_pclose"];
    ___wrap_select = Module["___wrap_select"] = wasmExports2["__wrap_select"];
    _wasm_set_sapi_name = Module["_wasm_set_sapi_name"] = wasmExports2["wasm_set_sapi_name"];
    _wasm_set_phpini_path = Module["_wasm_set_phpini_path"] = wasmExports2["wasm_set_phpini_path"];
    _wasm_add_cli_arg = Module["_wasm_add_cli_arg"] = wasmExports2["wasm_add_cli_arg"];
    _run_cli = Module["_run_cli"] = wasmExports2["run_cli"];
    _wasm_add_SERVER_entry = Module["_wasm_add_SERVER_entry"] = wasmExports2["wasm_add_SERVER_entry"];
    _wasm_add_ENV_entry = Module["_wasm_add_ENV_entry"] = wasmExports2["wasm_add_ENV_entry"];
    _wasm_set_query_string = Module["_wasm_set_query_string"] = wasmExports2["wasm_set_query_string"];
    _wasm_set_path_translated = Module["_wasm_set_path_translated"] = wasmExports2["wasm_set_path_translated"];
    _wasm_set_skip_shebang = Module["_wasm_set_skip_shebang"] = wasmExports2["wasm_set_skip_shebang"];
    _wasm_set_request_uri = Module["_wasm_set_request_uri"] = wasmExports2["wasm_set_request_uri"];
    _wasm_set_request_method = Module["_wasm_set_request_method"] = wasmExports2["wasm_set_request_method"];
    _wasm_set_request_host = Module["_wasm_set_request_host"] = wasmExports2["wasm_set_request_host"];
    _wasm_set_content_type = Module["_wasm_set_content_type"] = wasmExports2["wasm_set_content_type"];
    _wasm_set_request_body = Module["_wasm_set_request_body"] = wasmExports2["wasm_set_request_body"];
    _wasm_set_content_length = Module["_wasm_set_content_length"] = wasmExports2["wasm_set_content_length"];
    _wasm_set_cookies = Module["_wasm_set_cookies"] = wasmExports2["wasm_set_cookies"];
    _wasm_set_request_port = Module["_wasm_set_request_port"] = wasmExports2["wasm_set_request_port"];
    _wasm_sapi_request_shutdown = Module["_wasm_sapi_request_shutdown"] = wasmExports2["wasm_sapi_request_shutdown"];
    _wasm_sapi_handle_request = Module["_wasm_sapi_handle_request"] = wasmExports2["wasm_sapi_handle_request"];
    _php_wasm_init = Module["_php_wasm_init"] = wasmExports2["php_wasm_init"];
    _wasm_free = PHPLoader["free"] = Module["_wasm_free"] = wasmExports2["wasm_free"];
    _wasm_trace = Module["_wasm_trace"] = wasmExports2["wasm_trace"];
    _sqlite3_auto_extension = Module["_sqlite3_auto_extension"] = wasmExports2["sqlite3_auto_extension"];
    _sqlite3_cancel_auto_extension = Module["_sqlite3_cancel_auto_extension"] = wasmExports2["sqlite3_cancel_auto_extension"];
    _rewind = Module["_rewind"] = wasmExports2["rewind"];
    _modf = Module["_modf"] = wasmExports2["modf"];
    _round = Module["_round"] = wasmExports2["round"];
    ___funcs_on_exit = wasmExports2["__funcs_on_exit"];
    ___cxa_atexit = Module["___cxa_atexit"] = wasmExports2["__cxa_atexit"];
    _div = Module["_div"] = wasmExports2["div"];
    ___dl_seterr = wasmExports2["__dl_seterr"];
    __emscripten_find_dylib = wasmExports2["_emscripten_find_dylib"];
    _mbstowcs = Module["_mbstowcs"] = wasmExports2["mbstowcs"];
    _emscripten_builtin_memalign = wasmExports2["emscripten_builtin_memalign"];
    __emscripten_timeout = wasmExports2["_emscripten_timeout"];
    ___extenddftf2 = Module["___extenddftf2"] = wasmExports2["__extenddftf2"];
    ___letf2 = Module["___letf2"] = wasmExports2["__letf2"];
    _tanhf = Module["_tanhf"] = wasmExports2["tanhf"];
    _wcstombs = Module["_wcstombs"] = wasmExports2["wcstombs"];
    _emscripten_get_sbrk_ptr = wasmExports2["emscripten_get_sbrk_ptr"];
    _setThrew = wasmExports2["setThrew"];
    ___floatunditf = Module["___floatunditf"] = wasmExports2["__floatunditf"];
    __emscripten_stack_restore = wasmExports2["_emscripten_stack_restore"];
    __emscripten_stack_alloc = wasmExports2["_emscripten_stack_alloc"];
    _emscripten_stack_get_current = wasmExports2["emscripten_stack_get_current"];
    __ZNSt3__211__call_onceERVmPvPFvS2_E = Module["__ZNSt3__211__call_onceERVmPvPFvS2_E"] = wasmExports2["_ZNSt3__211__call_onceERVmPvPFvS2_E"];
    __ZNSt3__218condition_variable10notify_allEv = Module["__ZNSt3__218condition_variable10notify_allEv"] = wasmExports2["_ZNSt3__218condition_variable10notify_allEv"];
    __ZNSt3__25mutex4lockEv = Module["__ZNSt3__25mutex4lockEv"] = wasmExports2["_ZNSt3__25mutex4lockEv"];
    __ZNSt3__25mutex6unlockEv = Module["__ZNSt3__25mutex6unlockEv"] = wasmExports2["_ZNSt3__25mutex6unlockEv"];
    ___cxa_bad_typeid = Module["___cxa_bad_typeid"] = wasmExports2["__cxa_bad_typeid"];
    ___cxa_allocate_exception = Module["___cxa_allocate_exception"] = wasmExports2["__cxa_allocate_exception"];
    ___cxa_pure_virtual = Module["___cxa_pure_virtual"] = wasmExports2["__cxa_pure_virtual"];
    ___dynamic_cast = Module["___dynamic_cast"] = wasmExports2["__dynamic_cast"];
    __ZNSt20bad_array_new_lengthD1Ev = Module["__ZNSt20bad_array_new_lengthD1Ev"] = wasmExports2["_ZNSt20bad_array_new_lengthD1Ev"];
    __ZNSt12length_errorD1Ev = Module["__ZNSt12length_errorD1Ev"] = wasmExports2["_ZNSt12length_errorD1Ev"];
    dynCall_vii = dynCalls["vii"] = wasmExports2["dynCall_vii"];
    dynCall_vi = dynCalls["vi"] = wasmExports2["dynCall_vi"];
    dynCall_viiiii = dynCalls["viiiii"] = wasmExports2["dynCall_viiiii"];
    dynCall_iii = dynCalls["iii"] = wasmExports2["dynCall_iii"];
    dynCall_iiii = dynCalls["iiii"] = wasmExports2["dynCall_iiii"];
    dynCall_ii = dynCalls["ii"] = wasmExports2["dynCall_ii"];
    dynCall_iiiii = dynCalls["iiiii"] = wasmExports2["dynCall_iiiii"];
    dynCall_iiiiii = dynCalls["iiiiii"] = wasmExports2["dynCall_iiiiii"];
    dynCall_viii = dynCalls["viii"] = wasmExports2["dynCall_viii"];
    dynCall_iij = dynCalls["iij"] = wasmExports2["dynCall_iij"];
    dynCall_v = dynCalls["v"] = wasmExports2["dynCall_v"];
    dynCall_i = dynCalls["i"] = wasmExports2["dynCall_i"];
    dynCall_viiii = dynCalls["viiii"] = wasmExports2["dynCall_viiii"];
    dynCall_iiiiiii = dynCalls["iiiiiii"] = wasmExports2["dynCall_iiiiiii"];
    dynCall_iijii = dynCalls["iijii"] = wasmExports2["dynCall_iijii"];
    dynCall_jii = dynCalls["jii"] = wasmExports2["dynCall_jii"];
    dynCall_jiii = dynCalls["jiii"] = wasmExports2["dynCall_jiii"];
    dynCall_vij = dynCalls["vij"] = wasmExports2["dynCall_vij"];
    dynCall_ji = dynCalls["ji"] = wasmExports2["dynCall_ji"];
    dynCall_jijj = dynCalls["jijj"] = wasmExports2["dynCall_jijj"];
    dynCall_viiiiiiii = dynCalls["viiiiiiii"] = wasmExports2["dynCall_viiiiiiii"];
    dynCall_iiiiiiiiii = dynCalls["iiiiiiiiii"] = wasmExports2["dynCall_iiiiiiiiii"];
    dynCall_vjiii = dynCalls["vjiii"] = wasmExports2["dynCall_vjiii"];
    dynCall_iiji = dynCalls["iiji"] = wasmExports2["dynCall_iiji"];
    dynCall_iidddd = dynCalls["iidddd"] = wasmExports2["dynCall_iidddd"];
    dynCall_iijjjj = dynCalls["iijjjj"] = wasmExports2["dynCall_iijjjj"];
    dynCall_vijii = dynCalls["vijii"] = wasmExports2["dynCall_vijii"];
    dynCall_vji = dynCalls["vji"] = wasmExports2["dynCall_vji"];
    dynCall_vijj = dynCalls["vijj"] = wasmExports2["dynCall_vijj"];
    dynCall_iiij = dynCalls["iiij"] = wasmExports2["dynCall_iiij"];
    dynCall_iijiji = dynCalls["iijiji"] = wasmExports2["dynCall_iijiji"];
    dynCall_iiiiiiii = dynCalls["iiiiiiii"] = wasmExports2["dynCall_iiiiiiii"];
    dynCall_iiiij = dynCalls["iiiij"] = wasmExports2["dynCall_iiiij"];
    dynCall_jiji = dynCalls["jiji"] = wasmExports2["dynCall_jiji"];
    dynCall_viiiiii = dynCalls["viiiiii"] = wasmExports2["dynCall_viiiiii"];
    dynCall_viiiiiii = dynCalls["viiiiiii"] = wasmExports2["dynCall_viiiiiii"];
    dynCall_viiij = dynCalls["viiij"] = wasmExports2["dynCall_viiij"];
    dynCall_iiiiiiiii = dynCalls["iiiiiiiii"] = wasmExports2["dynCall_iiiiiiiii"];
    dynCall_viiiiiiiii = dynCalls["viiiiiiiii"] = wasmExports2["dynCall_viiiiiiiii"];
    dynCall_vidi = dynCalls["vidi"] = wasmExports2["dynCall_vidi"];
    dynCall_vj = dynCalls["vj"] = wasmExports2["dynCall_vj"];
    dynCall_viijii = dynCalls["viijii"] = wasmExports2["dynCall_viijii"];
    dynCall_viidii = dynCalls["viidii"] = wasmExports2["dynCall_viidii"];
    dynCall_jiiji = dynCalls["jiiji"] = wasmExports2["dynCall_jiiji"];
    dynCall_jj = dynCalls["jj"] = wasmExports2["dynCall_jj"];
    dynCall_jiiiji = dynCalls["jiiiji"] = wasmExports2["dynCall_jiiiji"];
    dynCall_jiij = dynCalls["jiij"] = wasmExports2["dynCall_jiij"];
    dynCall_iiiji = dynCalls["iiiji"] = wasmExports2["dynCall_iiiji"];
    dynCall_ij = dynCalls["ij"] = wasmExports2["dynCall_ij"];
    dynCall_iiiiiij = dynCalls["iiiiiij"] = wasmExports2["dynCall_iiiiiij"];
    dynCall_iiid = dynCalls["iiid"] = wasmExports2["dynCall_iiid"];
    dynCall_dii = dynCalls["dii"] = wasmExports2["dynCall_dii"];
    dynCall_vid = dynCalls["vid"] = wasmExports2["dynCall_vid"];
    dynCall_di = dynCalls["di"] = wasmExports2["dynCall_di"];
    dynCall_iiiiijii = dynCalls["iiiiijii"] = wasmExports2["dynCall_iiiiijii"];
    dynCall_j = dynCalls["j"] = wasmExports2["dynCall_j"];
    dynCall_iiiiji = dynCalls["iiiiji"] = wasmExports2["dynCall_iiiiji"];
    dynCall_iiiijii = dynCalls["iiiijii"] = wasmExports2["dynCall_iiiijii"];
    dynCall_viiji = dynCalls["viiji"] = wasmExports2["dynCall_viiji"];
    dynCall_iiiiiiiiiii = dynCalls["iiiiiiiiiii"] = wasmExports2["dynCall_iiiiiiiiiii"];
    dynCall_iiiijji = dynCalls["iiiijji"] = wasmExports2["dynCall_iiiijji"];
    dynCall_dd = dynCalls["dd"] = wasmExports2["dynCall_dd"];
    dynCall_ddd = dynCalls["ddd"] = wasmExports2["dynCall_ddd"];
    dynCall_iiijii = dynCalls["iiijii"] = wasmExports2["dynCall_iiijii"];
    dynCall_diiii = dynCalls["diiii"] = wasmExports2["dynCall_diiii"];
    dynCall_diiiiiiii = dynCalls["diiiiiiii"] = wasmExports2["dynCall_diiiiiiii"];
    dynCall_fi = dynCalls["fi"] = wasmExports2["dynCall_fi"];
    dynCall_fii = dynCalls["fii"] = wasmExports2["dynCall_fii"];
    dynCall_jiiiii = dynCalls["jiiiii"] = wasmExports2["dynCall_jiiiii"];
    dynCall_iiiiiiiiiiii = dynCalls["iiiiiiiiiiii"] = wasmExports2["dynCall_iiiiiiiiiiii"];
    dynCall_viiiiiiiiiii = dynCalls["viiiiiiiiiii"] = wasmExports2["dynCall_viiiiiiiiiii"];
    dynCall_viiiiiiiiiiiii = dynCalls["viiiiiiiiiiiii"] = wasmExports2["dynCall_viiiiiiiiiiiii"];
    dynCall_viiiiiiiiiiiiiii = dynCalls["viiiiiiiiiiiiiii"] = wasmExports2["dynCall_viiiiiiiiiiiiiii"];
    dynCall_iiiijj = dynCalls["iiiijj"] = wasmExports2["dynCall_iiiijj"];
    dynCall_jiiiiiiiii = dynCalls["jiiiiiiiii"] = wasmExports2["dynCall_jiiiiiiiii"];
    dynCall_jiiiiii = dynCalls["jiiiiii"] = wasmExports2["dynCall_jiiiiii"];
    dynCall_jiiiiiiii = dynCalls["jiiiiiiii"] = wasmExports2["dynCall_jiiiiiiii"];
    dynCall_iidiiii = dynCalls["iidiiii"] = wasmExports2["dynCall_iidiiii"];
    _asyncify_start_unwind = wasmExports2["asyncify_start_unwind"];
    _asyncify_stop_unwind = wasmExports2["asyncify_stop_unwind"];
    _asyncify_start_rewind = wasmExports2["asyncify_start_rewind"];
    _asyncify_stop_rewind = wasmExports2["asyncify_stop_rewind"];
    memory = wasmMemory = wasmExports2["memory"];
    ___stack_pointer = Module["___stack_pointer"] = wasmExports2["__stack_pointer"];
    __indirect_function_table = wasmTable = wasmExports2["__indirect_function_table"];
  }
  var _executor_globals = Module["_executor_globals"] = 13121368;
  var _zend_ce_aggregate = Module["_zend_ce_aggregate"] = 13009360;
  var _zend_ce_iterator = Module["_zend_ce_iterator"] = 13009364;
  var _zend_ce_countable = Module["_zend_ce_countable"] = 13009376;
  var _zend_ce_exception = Module["_zend_ce_exception"] = 13117488;
  var _zend_empty_string = Module["_zend_empty_string"] = 13118708;
  var _zend_string_init_interned = Module["_zend_string_init_interned"] = 13118780;
  var _std_object_handlers = Module["_std_object_handlers"] = 12271592;
  var ___memory_base = Module["___memory_base"] = 0;
  var ___table_base = Module["___table_base"] = 1;
  var _stdout = Module["_stdout"] = 13002512;
  var _timezone = Module["_timezone"] = 13452024;
  var _tzname = Module["_tzname"] = 13452032;
  var ___heap_base = 14513728;
  var __ZNSt3__25ctypeIcE2idE = Module["__ZNSt3__25ctypeIcE2idE"] = 13465140;
  var __ZTVN10__cxxabiv120__si_class_type_infoE = Module["__ZTVN10__cxxabiv120__si_class_type_infoE"] = 13002760;
  var __ZTVN10__cxxabiv117__class_type_infoE = Module["__ZTVN10__cxxabiv117__class_type_infoE"] = 13002720;
  var __ZTVN10__cxxabiv121__vmi_class_type_infoE = Module["__ZTVN10__cxxabiv121__vmi_class_type_infoE"] = 13002812;
  var __ZTISt20bad_array_new_length = Module["__ZTISt20bad_array_new_length"] = 13002884;
  var __ZTVSt12length_error = Module["__ZTVSt12length_error"] = 13002928;
  var __ZTISt12length_error = Module["__ZTISt12length_error"] = 13002948;
  var wasmImports = {
    __assert_fail: ___assert_fail,
    __asyncify_data: ___asyncify_data,
    __asyncify_state: ___asyncify_state,
    __asyncjs__js_module_onMessage,
    __call_sighandler: ___call_sighandler,
    __syscall_accept4: ___syscall_accept4,
    __syscall_bind: ___syscall_bind,
    __syscall_chdir: ___syscall_chdir,
    __syscall_chmod: ___syscall_chmod,
    __syscall_connect: ___syscall_connect,
    __syscall_dup: ___syscall_dup,
    __syscall_dup3: ___syscall_dup3,
    __syscall_faccessat: ___syscall_faccessat,
    __syscall_fchmod: ___syscall_fchmod,
    __syscall_fchown32: ___syscall_fchown32,
    __syscall_fchownat: ___syscall_fchownat,
    __syscall_fcntl64: ___syscall_fcntl64,
    __syscall_fdatasync: ___syscall_fdatasync,
    __syscall_fstat64: ___syscall_fstat64,
    __syscall_ftruncate64: ___syscall_ftruncate64,
    __syscall_getcwd: ___syscall_getcwd,
    __syscall_getdents64: ___syscall_getdents64,
    __syscall_getpeername: ___syscall_getpeername,
    __syscall_getsockname: ___syscall_getsockname,
    __syscall_getsockopt: ___syscall_getsockopt,
    __syscall_ioctl: ___syscall_ioctl,
    __syscall_listen: ___syscall_listen,
    __syscall_lstat64: ___syscall_lstat64,
    __syscall_mkdirat: ___syscall_mkdirat,
    __syscall_newfstatat: ___syscall_newfstatat,
    __syscall_openat: ___syscall_openat,
    __syscall_pipe: ___syscall_pipe,
    __syscall_poll: ___syscall_poll,
    __syscall_readlinkat: ___syscall_readlinkat,
    __syscall_recvfrom: ___syscall_recvfrom,
    __syscall_renameat: ___syscall_renameat,
    __syscall_rmdir: ___syscall_rmdir,
    __syscall_sendto: ___syscall_sendto,
    __syscall_socket: ___syscall_socket,
    __syscall_stat64: ___syscall_stat64,
    __syscall_statfs64: ___syscall_statfs64,
    __syscall_symlinkat: ___syscall_symlinkat,
    __syscall_unlinkat: ___syscall_unlinkat,
    __syscall_utimensat: ___syscall_utimensat,
    _abort_js: __abort_js,
    _dlopen_js: __dlopen_js,
    _dlsym_js: __dlsym_js,
    _emscripten_lookup_name: __emscripten_lookup_name,
    _emscripten_runtime_keepalive_clear: __emscripten_runtime_keepalive_clear,
    _emscripten_throw_longjmp: __emscripten_throw_longjmp,
    _gmtime_js: __gmtime_js,
    _localtime_js: __localtime_js,
    _mktime_js: __mktime_js,
    _mmap_js: __mmap_js,
    _munmap_js: __munmap_js,
    _setitimer_js: __setitimer_js,
    _tzset_js: __tzset_js,
    clock_time_get: _clock_time_get,
    emscripten_date_now: _emscripten_date_now,
    emscripten_get_heap_max: _emscripten_get_heap_max,
    emscripten_get_now: _emscripten_get_now,
    emscripten_resize_heap: _emscripten_resize_heap,
    emscripten_sleep: _emscripten_sleep,
    environ_get: _environ_get,
    environ_sizes_get: _environ_sizes_get,
    exit: _exit,
    fd_close: _fd_close,
    fd_fdstat_get: _fd_fdstat_get,
    fd_read: _fd_read,
    fd_seek: _fd_seek,
    fd_sync: _fd_sync,
    fd_write: _fd_write,
    getaddrinfo: _getaddrinfo,
    getcontext: _getcontext,
    getdtablesize: _getdtablesize,
    getnameinfo: _getnameinfo,
    getprotobyname: _getprotobyname,
    getprotobynumber: _getprotobynumber,
    invoke_i,
    invoke_ii,
    invoke_iii,
    invoke_iiii,
    invoke_iiiii,
    invoke_iiiiii,
    invoke_iiiiiii,
    invoke_iiiiiiii,
    invoke_iiiiiiiii,
    invoke_iiiiiiiiii,
    invoke_iiiiiiiiiii,
    invoke_iiiiiiiiiiii,
    invoke_iiiijj,
    invoke_iiij,
    invoke_iij,
    invoke_iiji,
    invoke_iijii,
    invoke_iijiji,
    invoke_ij,
    invoke_ji,
    invoke_jii,
    invoke_jiii,
    invoke_v,
    invoke_vi,
    invoke_vii,
    invoke_viidii,
    invoke_viii,
    invoke_viiii,
    invoke_viiiii,
    invoke_viiiiii,
    invoke_viiiiiii,
    invoke_viiiiiiii,
    invoke_viiiiiiiii,
    invoke_viiiiiiiiiii,
    invoke_viiiiiiiiiiiii,
    invoke_viiiiiiiiiiiiiii,
    invoke_viiij,
    invoke_viijii,
    invoke_vijj,
    invoke_vj,
    invoke_vji,
    js_fd_read,
    js_open_process: _js_open_process,
    js_popen_clear_pid_for_fd: _js_popen_clear_pid_for_fd,
    js_popen_get_pid_for_fd: _js_popen_get_pid_for_fd,
    js_popen_set_pid_for_fd: _js_popen_set_pid_for_fd,
    js_popen_to_file,
    js_process_status: _js_process_status,
    js_waitpid: _js_waitpid,
    js_wasm_trace: _js_wasm_trace,
    makecontext: _makecontext,
    proc_exit: _proc_exit,
    strptime: _strptime,
    swapcontext: _swapcontext,
    wasm_close: _wasm_close,
    wasm_poll_socket,
    wasm_setsockopt: _wasm_setsockopt,
    wasm_shutdown: _wasm_shutdown
  };
  function invoke_iiiiiii(index, a1, a2, a3, a4, a5, a6) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiii"](index, a1, a2, a3, a4, a5, a6);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_vi(index, a1) {
    var sp = stackSave();
    try {
      dynCalls["vi"](index, a1);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiii(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      return dynCalls["iiii"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iij(index, a1, a2) {
    var sp = stackSave();
    try {
      return dynCalls["iij"](index, a1, a2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_vii(index, a1, a2) {
    var sp = stackSave();
    try {
      dynCalls["vii"](index, a1, a2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_ii(index, a1) {
    var sp = stackSave();
    try {
      return dynCalls["ii"](index, a1);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viii(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      dynCalls["viii"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_v(index) {
    var sp = stackSave();
    try {
      dynCalls["v"](index);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iii(index, a1, a2) {
    var sp = stackSave();
    try {
      return dynCalls["iii"](index, a1, a2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_i(index) {
    var sp = stackSave();
    try {
      return dynCalls["i"](index);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiii(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
      dynCalls["viiii"](index, a1, a2, a3, a4);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiii(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      dynCalls["viiiii"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiii(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiii"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiii(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
      return dynCalls["iiiii"](index, a1, a2, a3, a4);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_jii(index, a1, a2) {
    var sp = stackSave();
    try {
      return dynCalls["jii"](index, a1, a2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
      return 0n;
    }
  }
  function invoke_vji(index, a1, a2) {
    var sp = stackSave();
    try {
      dynCalls["vji"](index, a1, a2);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_ji(index, a1) {
    var sp = stackSave();
    try {
      return dynCalls["ji"](index, a1);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
      return 0n;
    }
  }
  function invoke_vj(index, a1) {
    var sp = stackSave();
    try {
      dynCalls["vj"](index, a1);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viijii(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      dynCalls["viijii"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viidii(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      dynCalls["viidii"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiii(index, a1, a2, a3, a4, a5, a6) {
    var sp = stackSave();
    try {
      dynCalls["viiiiii"](index, a1, a2, a3, a4, a5, a6);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_jiii(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      return dynCalls["jiii"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
      return 0n;
    }
  }
  function invoke_vijj(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      dynCalls["vijj"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iijii(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
      return dynCalls["iijii"](index, a1, a2, a3, a4);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iijiji(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      return dynCalls["iijiji"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiiiii(index, a1, a2, a3, a4, a5, a6, a7) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiiii"](index, a1, a2, a3, a4, a5, a6, a7);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiji(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      return dynCalls["iiji"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiij(index, a1, a2, a3) {
    var sp = stackSave();
    try {
      return dynCalls["iiij"](index, a1, a2, a3);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiij(index, a1, a2, a3, a4) {
    var sp = stackSave();
    try {
      dynCalls["viiij"](index, a1, a2, a3, a4);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiii(index, a1, a2, a3, a4, a5, a6, a7) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiii"](index, a1, a2, a3, a4, a5, a6, a7);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiiiii"](index, a1, a2, a3, a4, a5, a6, a7, a8);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiiiii"](index, a1, a2, a3, a4, a5, a6, a7, a8, a9);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9,
        a10,
        a11,
        a12,
        a13
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiiiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13, a14, a15) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiiiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9,
        a10,
        a11,
        a12,
        a13,
        a14,
        a15
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9,
        a10,
        a11
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiijj(index, a1, a2, a3, a4, a5) {
    var sp = stackSave();
    try {
      return dynCalls["iiiijj"](index, a1, a2, a3, a4, a5);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_ij(index, a1) {
    var sp = stackSave();
    try {
      return dynCalls["ij"](index, a1);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_iiiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10) {
    var sp = stackSave();
    try {
      return dynCalls["iiiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9,
        a10
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiiii"](index, a1, a2, a3, a4, a5, a6, a7, a8);
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function invoke_viiiiiiiiiii(index, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11) {
    var sp = stackSave();
    try {
      dynCalls["viiiiiiiiiii"](
        index,
        a1,
        a2,
        a3,
        a4,
        a5,
        a6,
        a7,
        a8,
        a9,
        a10,
        a11
      );
    } catch (e) {
      stackRestore(sp);
      if (e !== e + 0) throw e;
      _setThrew(1, 0);
    }
  }
  function callMain(args2 = []) {
    var entryFunction = resolveGlobalSymbol("main").sym;
    if (!entryFunction) return;
    args2.unshift(thisProgram);
    var argc = args2.length;
    var argv = stackAlloc((argc + 1) * 4);
    var argv_ptr = argv;
    for (var arg2 of args2) {
      HEAPU32[argv_ptr >> 2] = stringToUTF8OnStack(arg2);
      argv_ptr += 4;
    }
    HEAPU32[argv_ptr >> 2] = 0;
    try {
      var ret = entryFunction(argc, argv);
      exitJS(ret, true);
      return ret;
    } catch (e) {
      return handleException(e);
    }
  }
  function run(args2 = arguments_) {
    if (runDependencies > 0) {
      dependenciesFulfilled = run;
      return;
    }
    preRun();
    if (runDependencies > 0) {
      dependenciesFulfilled = run;
      return;
    }
    function doRun() {
      Module["calledRun"] = true;
      if (ABORT) return;
      initRuntime();
      preMain();
      Module["onRuntimeInitialized"]?.();
      var noInitialRun = Module["noInitialRun"] || true;
      if (!noInitialRun) callMain(args2);
      postRun();
    }
    if (Module["setStatus"]) {
      Module["setStatus"]("Running...");
      setTimeout(() => {
        setTimeout(() => Module["setStatus"](""), 1);
        doRun();
      }, 1);
    } else {
      doRun();
    }
  }
  var wasmExports;
  createWasm();
  run();
  DNS.address_map.addrs.localhost = "127.0.0.1";
  PHPLoader.debug = "debug" in PHPLoader ? PHPLoader.debug : true;
  if (PHPLoader.debug && typeof Asyncify !== "undefined") {
    const originalHandleSleep = Asyncify.handleSleep;
    Asyncify.handleSleep = function(startAsync) {
      if (!ABORT) {
        Module["lastAsyncifyStackSource"] = new Error();
      }
      return originalHandleSleep(startAsync);
    };
  }
  const originalRemoveRunDependency = PHPLoader["removeRunDependency"];
  PHPLoader["removeRunDependency"] = function(...args2) {
    try {
      originalRemoveRunDependency(...args2);
    } catch (e) {
      PHPLoader["onAbort"](e);
    }
  };
  if (typeof NODEFS === "object") {
    const originalNodeFsCreateNode = NODEFS.createNode;
    NODEFS.createNode = function createNodeWithSharedFlag() {
      const node = originalNodeFsCreateNode.apply(NODEFS, arguments);
      node.isSharedFS = true;
      return node;
    };
    var originalHashAddNode = FS.hashAddNode;
    FS.hashAddNode = function hashAddNodeIfNotSharedFS(node) {
      if (node?.isSharedFS) {
        return;
      }
      return originalHashAddNode.apply(FS, arguments);
    };
  }
  PHPLoader["phpVersion"] = (() => {
    const [major, minor, patch] = phpVersionString.split(".").map(Number);
    return { major, minor, patch };
  })();
  return PHPLoader;
}

// worker.js
var dbPath = "/expim/var/expim.sqlite";
var request = (operation) => new Promise((resolve, reject) => {
  operation.onsuccess = () => resolve(operation.result);
  operation.onerror = () => reject(operation.error);
});
async function start2() {
  const storage = indexedDB.open("expim-pages-ledger", 1);
  storage.onupgradeneeded = () => storage.result.createObjectStore("files");
  const db = await request(storage);
  const php = new PHP(await loadPHPRuntime(php_8_3_exports));
  const files = await (await fetch("./files.json")).json();
  for (const folder of ["", "src", "database", "database/queries", "public", "var"])
    php.mkdir("/expim/" + folder);
  for (const [name2, text] of Object.entries(files)) php.writeFile("/expim/" + name2, text);
  php.writeFile(
    "/expim/public/demo.php",
    "<?php $_SERVER['REMOTE_ADDR']='127.0.0.1'; $_SERVER['HTTP_HOST']='localhost'; require __DIR__.'/index.php';"
  );
  return { php, db };
}
var engine;
async function run3({ path, opts }) {
  const { php, db } = await (engine ??= start2());
  const snapshot = await request(db.transaction("files").objectStore("files").get("ledger"));
  if (snapshot) php.writeFile(dbPath, snapshot);
  else if (php.fileExists(dbPath)) php.unlink(dbPath);
  const result = await php.run({
    scriptPath: "/expim/public/demo.php",
    relativeUri: path,
    method: opts.method || "GET",
    headers: opts.headers || {},
    body: opts.body
  });
  if (!result.text.startsWith("{")) throw new Error(result.errors || result.text.slice(0, 200));
  const data2 = JSON.parse(result.text);
  if (result.httpStatusCode < 300 && (!snapshot || opts.method === "POST" && path !== "/api/preview")) {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(php.readFileAsBuffer(dbPath), "ledger");
    await new Promise((ok, fail) => {
      tx.oncomplete = ok;
      tx.onabort = () => fail(tx.error);
    });
  }
  return { status: result.httpStatusCode, data: data2 };
}
self.onmessage = async ({ data: data2 }) => {
  try {
    const reply = await navigator.locks.request("expim-pages-db", () => run3(data2));
    postMessage({ id: data2.id, ...reply });
  } catch (e) {
    console.error(e);
    engine = null;
    postMessage({
      id: data2.id,
      status: 503,
      data: { error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0434\u0435\u043C\u043E. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435 \u0438 \u0434\u043E\u0441\u0442\u0443\u043F \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 \u043A \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0443 \u0441\u0430\u0439\u0442\u0430." }
    });
  }
};
/*! Bundled license information:

@php-wasm/universal/index.js:
  (**
   * Original, unmodified Comlink library from Google:
   *
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: Apache-2.0
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: Apache-2.0
   *)
*/
