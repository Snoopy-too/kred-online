var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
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

// node_modules/lodash.isplainobject/index.js
var require_lodash = __commonJS({
  "node_modules/lodash.isplainobject/index.js"(exports2, module2) {
    var objectTag = "[object Object]";
    function isHostObject(value) {
      var result = false;
      if (value != null && typeof value.toString != "function") {
        try {
          result = !!(value + "");
        } catch (e) {
        }
      }
      return result;
    }
    function overArg(func, transform) {
      return function(arg) {
        return func(transform(arg));
      };
    }
    var funcProto = Function.prototype;
    var objectProto = Object.prototype;
    var funcToString = funcProto.toString;
    var hasOwnProperty = objectProto.hasOwnProperty;
    var objectCtorString = funcToString.call(Object);
    var objectToString = objectProto.toString;
    var getPrototype = overArg(Object.getPrototypeOf, Object);
    function isObjectLike(value) {
      return !!value && typeof value == "object";
    }
    function isPlainObject2(value) {
      if (!isObjectLike(value) || objectToString.call(value) != objectTag || isHostObject(value)) {
        return false;
      }
      var proto = getPrototype(value);
      if (proto === null) {
        return true;
      }
      var Ctor = hasOwnProperty.call(proto, "constructor") && proto.constructor;
      return typeof Ctor == "function" && Ctor instanceof Ctor && funcToString.call(Ctor) == objectCtorString;
    }
    module2.exports = isPlainObject2;
  }
});

// src/domain/types.js
var PIECE_TYPES = {
  MARK: "Mark",
  HEEL: "Heel",
  PAWN: "Pawn"
};
var MOVE_TYPES = {
  ADVANCE: "Advance",
  WITHDRAW: "Withdraw",
  ORGANIZE: "Organize",
  REMOVE: "Remove",
  INFLUENCE: "Influence",
  ASSIST: "Assist"
};
var TILES = {
  "-1+": { id: "-1+", moves: [MOVE_TYPES.REMOVE, MOVE_TYPES.ADVANCE], funding: 1 },
  "-2+": { id: "-2+", moves: [MOVE_TYPES.REMOVE, MOVE_TYPES.ADVANCE], funding: 2 },
  "^0+": { id: "^0+", moves: [MOVE_TYPES.INFLUENCE, MOVE_TYPES.ADVANCE], funding: 0 },
  "^1+": { id: "^1+", moves: [MOVE_TYPES.INFLUENCE, MOVE_TYPES.ADVANCE], funding: 1 },
  "_2+": { id: "_2+", moves: [MOVE_TYPES.ADVANCE], funding: 2 },
  "_3+": { id: "_3+", moves: [MOVE_TYPES.ADVANCE], funding: 3 },
  "+4+": { id: "+4+", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.ADVANCE], funding: 4 },
  "+5+": { id: "+5+", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.ADVANCE], funding: 5 },
  "-1^": { id: "-1^", moves: [MOVE_TYPES.REMOVE, MOVE_TYPES.ORGANIZE], funding: 1 },
  "-2^": { id: "-2^", moves: [MOVE_TYPES.REMOVE, MOVE_TYPES.ORGANIZE], funding: 2 },
  "^4_": { id: "^4_", moves: [MOVE_TYPES.INFLUENCE], funding: 4 },
  "_5^": { id: "_5^", moves: [MOVE_TYPES.ORGANIZE], funding: 5 },
  "+5^": { id: "+5^", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.ORGANIZE], funding: 5 },
  "+6^": { id: "+6^", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.ORGANIZE], funding: 6 },
  "-3_": { id: "-3_", moves: [MOVE_TYPES.REMOVE], funding: 3 },
  "-4_": { id: "-4_", moves: [MOVE_TYPES.REMOVE], funding: 4 },
  "^3-": { id: "^3-", moves: [MOVE_TYPES.INFLUENCE, MOVE_TYPES.WITHDRAW], funding: 3 },
  "^4-": { id: "^4-", moves: [MOVE_TYPES.INFLUENCE, MOVE_TYPES.WITHDRAW], funding: 4 },
  "_6-": { id: "_6-", moves: [MOVE_TYPES.WITHDRAW], funding: 6 },
  "_7-": { id: "_7-", moves: [MOVE_TYPES.WITHDRAW], funding: 7 },
  "_8-": { id: "_8-", moves: [MOVE_TYPES.WITHDRAW], funding: 8 },
  "+7-": { id: "+7-", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.WITHDRAW], funding: 7 },
  "+8-": { id: "+8-", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.WITHDRAW], funding: 8 },
  "+9-": { id: "+9-", moves: [MOVE_TYPES.ASSIST, MOVE_TYPES.WITHDRAW], funding: 9 },
  "___": { id: "___", moves: [], funding: 0, isWild: true }
};
var INITIAL_PIECE_COUNTS = {
  3: { MARKS: 12, HEELS: 9, PAWNS: 3, TILES_PER_PLAYER: 8, HAS_BLANK: false },
  4: { MARKS: 15, HEELS: 13, PAWNS: 4, TILES_PER_PLAYER: 6, HAS_BLANK: false },
  5: { MARKS: 18, HEELS: 17, PAWNS: 5, TILES_PER_PLAYER: 5, HAS_BLANK: true }
};
var BUREAUCRACY_PRICES = {
  3: { PROMOTE_OFFICE: 18, EXTRA_ACTION: 15, PROMOTE_ROSTRUM: 12, BASIC_ACTION: 9, PROMOTE_SEAT: 6, RESTORE_CRED: 3 },
  4: { PROMOTE_OFFICE: 12, EXTRA_ACTION: 10, PROMOTE_ROSTRUM: 8, BASIC_ACTION: 6, PROMOTE_SEAT: 4, RESTORE_CRED: 2 },
  5: { PROMOTE_OFFICE: 6, EXTRA_ACTION: 5, PROMOTE_ROSTRUM: 4, BASIC_ACTION: 3, PROMOTE_SEAT: 2, RESTORE_CRED: 1 }
};
var VALID_MOVE_TYPES = new Set(Object.values(MOVE_TYPES));
var TurnSubmissionSchema = {
  safeParse(payload) {
    if (!payload || typeof payload !== "object") return { success: false, error: "Invalid payload" };
    const { tileId, receiverId, moves } = payload;
    if (typeof tileId !== "string" || typeof receiverId !== "string" || !Array.isArray(moves) || moves.length > 2) {
      return { success: false, error: "Invalid turn fields" };
    }
    for (const m of moves) {
      if (!m || typeof m !== "object" || !VALID_MOVE_TYPES.has(m.type) || typeof m.from !== "string" || typeof m.to !== "string") {
        return { success: false, error: "Invalid move action" };
      }
      if (m.pieceId !== void 0 && typeof m.pieceId !== "string") {
        return { success: false, error: "Invalid pieceId" };
      }
    }
    return { success: true, data: { tileId, receiverId, moves } };
  }
};

// node_modules/immer/dist/immer.esm.mjs
function n(n2) {
  for (var r2 = arguments.length, t2 = Array(r2 > 1 ? r2 - 1 : 0), e = 1; e < r2; e++) t2[e - 1] = arguments[e];
  if ("production" !== process.env.NODE_ENV) {
    var i2 = Y[n2], o2 = i2 ? "function" == typeof i2 ? i2.apply(null, t2) : i2 : "unknown error nr: " + n2;
    throw Error("[Immer] " + o2);
  }
  throw Error("[Immer] minified error nr: " + n2 + (t2.length ? " " + t2.map(function(n3) {
    return "'" + n3 + "'";
  }).join(",") : "") + ". Find the full error at: https://bit.ly/3cXEKWf");
}
function r(n2) {
  return !!n2 && !!n2[Q];
}
function t(n2) {
  var r2;
  return !!n2 && (function(n3) {
    if (!n3 || "object" != typeof n3) return false;
    var r3 = Object.getPrototypeOf(n3);
    if (null === r3) return true;
    var t2 = Object.hasOwnProperty.call(r3, "constructor") && r3.constructor;
    return t2 === Object || "function" == typeof t2 && Function.toString.call(t2) === Z;
  }(n2) || Array.isArray(n2) || !!n2[L] || !!(null === (r2 = n2.constructor) || void 0 === r2 ? void 0 : r2[L]) || s(n2) || v(n2));
}
function i(n2, r2, t2) {
  void 0 === t2 && (t2 = false), 0 === o(n2) ? (t2 ? Object.keys : nn)(n2).forEach(function(e) {
    t2 && "symbol" == typeof e || r2(e, n2[e], n2);
  }) : n2.forEach(function(t3, e) {
    return r2(e, t3, n2);
  });
}
function o(n2) {
  var r2 = n2[Q];
  return r2 ? r2.i > 3 ? r2.i - 4 : r2.i : Array.isArray(n2) ? 1 : s(n2) ? 2 : v(n2) ? 3 : 0;
}
function u(n2, r2) {
  return 2 === o(n2) ? n2.has(r2) : Object.prototype.hasOwnProperty.call(n2, r2);
}
function a(n2, r2) {
  return 2 === o(n2) ? n2.get(r2) : n2[r2];
}
function f(n2, r2, t2) {
  var e = o(n2);
  2 === e ? n2.set(r2, t2) : 3 === e ? n2.add(t2) : n2[r2] = t2;
}
function c(n2, r2) {
  return n2 === r2 ? 0 !== n2 || 1 / n2 == 1 / r2 : n2 != n2 && r2 != r2;
}
function s(n2) {
  return X && n2 instanceof Map;
}
function v(n2) {
  return q && n2 instanceof Set;
}
function p(n2) {
  return n2.o || n2.t;
}
function l(n2) {
  if (Array.isArray(n2)) return Array.prototype.slice.call(n2);
  var r2 = rn(n2);
  delete r2[Q];
  for (var t2 = nn(r2), e = 0; e < t2.length; e++) {
    var i2 = t2[e], o2 = r2[i2];
    false === o2.writable && (o2.writable = true, o2.configurable = true), (o2.get || o2.set) && (r2[i2] = { configurable: true, writable: true, enumerable: o2.enumerable, value: n2[i2] });
  }
  return Object.create(Object.getPrototypeOf(n2), r2);
}
function d(n2, e) {
  return void 0 === e && (e = false), y(n2) || r(n2) || !t(n2) || (o(n2) > 1 && (n2.set = n2.add = n2.clear = n2.delete = h), Object.freeze(n2), e && i(n2, function(n3, r2) {
    return d(r2, true);
  }, true)), n2;
}
function h() {
  n(2);
}
function y(n2) {
  return null == n2 || "object" != typeof n2 || Object.isFrozen(n2);
}
function b(r2) {
  var t2 = tn[r2];
  return t2 || n(18, r2), t2;
}
function _() {
  return "production" === process.env.NODE_ENV || U || n(0), U;
}
function j(n2, r2) {
  r2 && (b("Patches"), n2.u = [], n2.s = [], n2.v = r2);
}
function g(n2) {
  O(n2), n2.p.forEach(S), n2.p = null;
}
function O(n2) {
  n2 === U && (U = n2.l);
}
function w(n2) {
  return U = { p: [], l: U, h: n2, m: true, _: 0 };
}
function S(n2) {
  var r2 = n2[Q];
  0 === r2.i || 1 === r2.i ? r2.j() : r2.g = true;
}
function P(r2, e) {
  e._ = e.p.length;
  var i2 = e.p[0], o2 = void 0 !== r2 && r2 !== i2;
  return e.h.O || b("ES5").S(e, r2, o2), o2 ? (i2[Q].P && (g(e), n(4)), t(r2) && (r2 = M(e, r2), e.l || x(e, r2)), e.u && b("Patches").M(i2[Q].t, r2, e.u, e.s)) : r2 = M(e, i2, []), g(e), e.u && e.v(e.u, e.s), r2 !== H ? r2 : void 0;
}
function M(n2, r2, t2) {
  if (y(r2)) return r2;
  var e = r2[Q];
  if (!e) return i(r2, function(i2, o3) {
    return A(n2, e, r2, i2, o3, t2);
  }, true), r2;
  if (e.A !== n2) return r2;
  if (!e.P) return x(n2, e.t, true), e.t;
  if (!e.I) {
    e.I = true, e.A._--;
    var o2 = 4 === e.i || 5 === e.i ? e.o = l(e.k) : e.o, u2 = o2, a2 = false;
    3 === e.i && (u2 = new Set(o2), o2.clear(), a2 = true), i(u2, function(r3, i2) {
      return A(n2, e, o2, r3, i2, t2, a2);
    }), x(n2, o2, false), t2 && n2.u && b("Patches").N(e, t2, n2.u, n2.s);
  }
  return e.o;
}
function A(e, i2, o2, a2, c2, s2, v2) {
  if ("production" !== process.env.NODE_ENV && c2 === o2 && n(5), r(c2)) {
    var p2 = M(e, c2, s2 && i2 && 3 !== i2.i && !u(i2.R, a2) ? s2.concat(a2) : void 0);
    if (f(o2, a2, p2), !r(p2)) return;
    e.m = false;
  } else v2 && o2.add(c2);
  if (t(c2) && !y(c2)) {
    if (!e.h.D && e._ < 1) return;
    M(e, c2), i2 && i2.A.l || x(e, c2);
  }
}
function x(n2, r2, t2) {
  void 0 === t2 && (t2 = false), !n2.l && n2.h.D && n2.m && d(r2, t2);
}
function z(n2, r2) {
  var t2 = n2[Q];
  return (t2 ? p(t2) : n2)[r2];
}
function I(n2, r2) {
  if (r2 in n2) for (var t2 = Object.getPrototypeOf(n2); t2; ) {
    var e = Object.getOwnPropertyDescriptor(t2, r2);
    if (e) return e;
    t2 = Object.getPrototypeOf(t2);
  }
}
function k(n2) {
  n2.P || (n2.P = true, n2.l && k(n2.l));
}
function E(n2) {
  n2.o || (n2.o = l(n2.t));
}
function N(n2, r2, t2) {
  var e = s(r2) ? b("MapSet").F(r2, t2) : v(r2) ? b("MapSet").T(r2, t2) : n2.O ? function(n3, r3) {
    var t3 = Array.isArray(n3), e2 = { i: t3 ? 1 : 0, A: r3 ? r3.A : _(), P: false, I: false, R: {}, l: r3, t: n3, k: null, o: null, j: null, C: false }, i2 = e2, o2 = en;
    t3 && (i2 = [e2], o2 = on);
    var u2 = Proxy.revocable(i2, o2), a2 = u2.revoke, f2 = u2.proxy;
    return e2.k = f2, e2.j = a2, f2;
  }(r2, t2) : b("ES5").J(r2, t2);
  return (t2 ? t2.A : _()).p.push(e), e;
}
function R(e) {
  return r(e) || n(22, e), function n2(r2) {
    if (!t(r2)) return r2;
    var e2, u2 = r2[Q], c2 = o(r2);
    if (u2) {
      if (!u2.P && (u2.i < 4 || !b("ES5").K(u2))) return u2.t;
      u2.I = true, e2 = D(r2, c2), u2.I = false;
    } else e2 = D(r2, c2);
    return i(e2, function(r3, t2) {
      u2 && a(u2.t, r3) === t2 || f(e2, r3, n2(t2));
    }), 3 === c2 ? new Set(e2) : e2;
  }(e);
}
function D(n2, r2) {
  switch (r2) {
    case 2:
      return new Map(n2);
    case 3:
      return Array.from(n2);
  }
  return l(n2);
}
var G;
var U;
var W = "undefined" != typeof Symbol && "symbol" == typeof Symbol("x");
var X = "undefined" != typeof Map;
var q = "undefined" != typeof Set;
var B = "undefined" != typeof Proxy && void 0 !== Proxy.revocable && "undefined" != typeof Reflect;
var H = W ? Symbol.for("immer-nothing") : ((G = {})["immer-nothing"] = true, G);
var L = W ? Symbol.for("immer-draftable") : "__$immer_draftable";
var Q = W ? Symbol.for("immer-state") : "__$immer_state";
var Y = { 0: "Illegal state", 1: "Immer drafts cannot have computed properties", 2: "This object has been frozen and should not be mutated", 3: function(n2) {
  return "Cannot use a proxy that has been revoked. Did you pass an object from inside an immer function to an async process? " + n2;
}, 4: "An immer producer returned a new value *and* modified its draft. Either return a new value *or* modify the draft.", 5: "Immer forbids circular references", 6: "The first or second argument to `produce` must be a function", 7: "The third argument to `produce` must be a function or undefined", 8: "First argument to `createDraft` must be a plain object, an array, or an immerable object", 9: "First argument to `finishDraft` must be a draft returned by `createDraft`", 10: "The given draft is already finalized", 11: "Object.defineProperty() cannot be used on an Immer draft", 12: "Object.setPrototypeOf() cannot be used on an Immer draft", 13: "Immer only supports deleting array indices", 14: "Immer only supports setting array indices and the 'length' property", 15: function(n2) {
  return "Cannot apply patch, path doesn't resolve: " + n2;
}, 16: 'Sets cannot have "replace" patches.', 17: function(n2) {
  return "Unsupported patch operation: " + n2;
}, 18: function(n2) {
  return "The plugin for '" + n2 + "' has not been loaded into Immer. To enable the plugin, import and call `enable" + n2 + "()` when initializing your application.";
}, 20: "Cannot use proxies if Proxy, Proxy.revocable or Reflect are not available", 21: function(n2) {
  return "produce can only be called on things that are draftable: plain objects, arrays, Map, Set or classes that are marked with '[immerable]: true'. Got '" + n2 + "'";
}, 22: function(n2) {
  return "'current' expects a draft, got: " + n2;
}, 23: function(n2) {
  return "'original' expects a draft, got: " + n2;
}, 24: "Patching reserved attributes like __proto__, prototype and constructor is not allowed" };
var Z = "" + Object.prototype.constructor;
var nn = "undefined" != typeof Reflect && Reflect.ownKeys ? Reflect.ownKeys : void 0 !== Object.getOwnPropertySymbols ? function(n2) {
  return Object.getOwnPropertyNames(n2).concat(Object.getOwnPropertySymbols(n2));
} : Object.getOwnPropertyNames;
var rn = Object.getOwnPropertyDescriptors || function(n2) {
  var r2 = {};
  return nn(n2).forEach(function(t2) {
    r2[t2] = Object.getOwnPropertyDescriptor(n2, t2);
  }), r2;
};
var tn = {};
var en = { get: function(n2, r2) {
  if (r2 === Q) return n2;
  var e = p(n2);
  if (!u(e, r2)) return function(n3, r3, t2) {
    var e2, i3 = I(r3, t2);
    return i3 ? "value" in i3 ? i3.value : null === (e2 = i3.get) || void 0 === e2 ? void 0 : e2.call(n3.k) : void 0;
  }(n2, e, r2);
  var i2 = e[r2];
  return n2.I || !t(i2) ? i2 : i2 === z(n2.t, r2) ? (E(n2), n2.o[r2] = N(n2.A.h, i2, n2)) : i2;
}, has: function(n2, r2) {
  return r2 in p(n2);
}, ownKeys: function(n2) {
  return Reflect.ownKeys(p(n2));
}, set: function(n2, r2, t2) {
  var e = I(p(n2), r2);
  if (null == e ? void 0 : e.set) return e.set.call(n2.k, t2), true;
  if (!n2.P) {
    var i2 = z(p(n2), r2), o2 = null == i2 ? void 0 : i2[Q];
    if (o2 && o2.t === t2) return n2.o[r2] = t2, n2.R[r2] = false, true;
    if (c(t2, i2) && (void 0 !== t2 || u(n2.t, r2))) return true;
    E(n2), k(n2);
  }
  return n2.o[r2] === t2 && (void 0 !== t2 || r2 in n2.o) || Number.isNaN(t2) && Number.isNaN(n2.o[r2]) || (n2.o[r2] = t2, n2.R[r2] = true), true;
}, deleteProperty: function(n2, r2) {
  return void 0 !== z(n2.t, r2) || r2 in n2.t ? (n2.R[r2] = false, E(n2), k(n2)) : delete n2.R[r2], n2.o && delete n2.o[r2], true;
}, getOwnPropertyDescriptor: function(n2, r2) {
  var t2 = p(n2), e = Reflect.getOwnPropertyDescriptor(t2, r2);
  return e ? { writable: true, configurable: 1 !== n2.i || "length" !== r2, enumerable: e.enumerable, value: t2[r2] } : e;
}, defineProperty: function() {
  n(11);
}, getPrototypeOf: function(n2) {
  return Object.getPrototypeOf(n2.t);
}, setPrototypeOf: function() {
  n(12);
} };
var on = {};
i(en, function(n2, r2) {
  on[n2] = function() {
    return arguments[0] = arguments[0][0], r2.apply(this, arguments);
  };
}), on.deleteProperty = function(r2, t2) {
  return "production" !== process.env.NODE_ENV && isNaN(parseInt(t2)) && n(13), on.set.call(this, r2, t2, void 0);
}, on.set = function(r2, t2, e) {
  return "production" !== process.env.NODE_ENV && "length" !== t2 && isNaN(parseInt(t2)) && n(14), en.set.call(this, r2[0], t2, e, r2[0]);
};
var un = function() {
  function e(r2) {
    var e2 = this;
    this.O = B, this.D = true, this.produce = function(r3, i3, o2) {
      if ("function" == typeof r3 && "function" != typeof i3) {
        var u2 = i3;
        i3 = r3;
        var a2 = e2;
        return function(n2) {
          var r4 = this;
          void 0 === n2 && (n2 = u2);
          for (var t2 = arguments.length, e3 = Array(t2 > 1 ? t2 - 1 : 0), o3 = 1; o3 < t2; o3++) e3[o3 - 1] = arguments[o3];
          return a2.produce(n2, function(n3) {
            var t3;
            return (t3 = i3).call.apply(t3, [r4, n3].concat(e3));
          });
        };
      }
      var f2;
      if ("function" != typeof i3 && n(6), void 0 !== o2 && "function" != typeof o2 && n(7), t(r3)) {
        var c2 = w(e2), s2 = N(e2, r3, void 0), v2 = true;
        try {
          f2 = i3(s2), v2 = false;
        } finally {
          v2 ? g(c2) : O(c2);
        }
        return "undefined" != typeof Promise && f2 instanceof Promise ? f2.then(function(n2) {
          return j(c2, o2), P(n2, c2);
        }, function(n2) {
          throw g(c2), n2;
        }) : (j(c2, o2), P(f2, c2));
      }
      if (!r3 || "object" != typeof r3) {
        if (void 0 === (f2 = i3(r3)) && (f2 = r3), f2 === H && (f2 = void 0), e2.D && d(f2, true), o2) {
          var p2 = [], l2 = [];
          b("Patches").M(r3, f2, p2, l2), o2(p2, l2);
        }
        return f2;
      }
      n(21, r3);
    }, this.produceWithPatches = function(n2, r3) {
      if ("function" == typeof n2) return function(r4) {
        for (var t3 = arguments.length, i4 = Array(t3 > 1 ? t3 - 1 : 0), o3 = 1; o3 < t3; o3++) i4[o3 - 1] = arguments[o3];
        return e2.produceWithPatches(r4, function(r5) {
          return n2.apply(void 0, [r5].concat(i4));
        });
      };
      var t2, i3, o2 = e2.produce(n2, r3, function(n3, r4) {
        t2 = n3, i3 = r4;
      });
      return "undefined" != typeof Promise && o2 instanceof Promise ? o2.then(function(n3) {
        return [n3, t2, i3];
      }) : [o2, t2, i3];
    }, "boolean" == typeof (null == r2 ? void 0 : r2.useProxies) && this.setUseProxies(r2.useProxies), "boolean" == typeof (null == r2 ? void 0 : r2.autoFreeze) && this.setAutoFreeze(r2.autoFreeze);
  }
  var i2 = e.prototype;
  return i2.createDraft = function(e2) {
    t(e2) || n(8), r(e2) && (e2 = R(e2));
    var i3 = w(this), o2 = N(this, e2, void 0);
    return o2[Q].C = true, O(i3), o2;
  }, i2.finishDraft = function(r2, t2) {
    var e2 = r2 && r2[Q];
    "production" !== process.env.NODE_ENV && (e2 && e2.C || n(9), e2.I && n(10));
    var i3 = e2.A;
    return j(i3, t2), P(void 0, i3);
  }, i2.setAutoFreeze = function(n2) {
    this.D = n2;
  }, i2.setUseProxies = function(r2) {
    r2 && !B && n(20), this.O = r2;
  }, i2.applyPatches = function(n2, t2) {
    var e2;
    for (e2 = t2.length - 1; e2 >= 0; e2--) {
      var i3 = t2[e2];
      if (0 === i3.path.length && "replace" === i3.op) {
        n2 = i3.value;
        break;
      }
    }
    e2 > -1 && (t2 = t2.slice(e2 + 1));
    var o2 = b("Patches").$;
    return r(n2) ? o2(n2, t2) : this.produce(n2, function(n3) {
      return o2(n3, t2);
    });
  }, e;
}();
var an = new un();
var fn = an.produce;
var cn = an.produceWithPatches.bind(an);
var sn = an.setAutoFreeze.bind(an);
var vn = an.setUseProxies.bind(an);
var pn = an.applyPatches.bind(an);
var ln = an.createDraft.bind(an);
var dn = an.finishDraft.bind(an);
var immer_esm_default = fn;

// node_modules/boardgame.io/dist/esm/plugin-random-087f861e.js
var Alea = class {
  constructor(seed) {
    const mash = Mash();
    this.c = 1;
    this.s0 = mash(" ");
    this.s1 = mash(" ");
    this.s2 = mash(" ");
    this.s0 -= mash(seed);
    if (this.s0 < 0) {
      this.s0 += 1;
    }
    this.s1 -= mash(seed);
    if (this.s1 < 0) {
      this.s1 += 1;
    }
    this.s2 -= mash(seed);
    if (this.s2 < 0) {
      this.s2 += 1;
    }
  }
  next() {
    const t2 = 2091639 * this.s0 + this.c * 23283064365386963e-26;
    this.s0 = this.s1;
    this.s1 = this.s2;
    return this.s2 = t2 - (this.c = Math.trunc(t2));
  }
};
function Mash() {
  let n2 = 4022871197;
  const mash = function(data) {
    const str = data.toString();
    for (let i2 = 0; i2 < str.length; i2++) {
      n2 += str.charCodeAt(i2);
      let h2 = 0.02519603282416938 * n2;
      n2 = h2 >>> 0;
      h2 -= n2;
      h2 *= n2;
      n2 = h2 >>> 0;
      h2 -= n2;
      n2 += h2 * 4294967296;
    }
    return (n2 >>> 0) * 23283064365386963e-26;
  };
  return mash;
}
function copy(f2, t2) {
  t2.c = f2.c;
  t2.s0 = f2.s0;
  t2.s1 = f2.s1;
  t2.s2 = f2.s2;
  return t2;
}
function alea(seed, state) {
  const xg = new Alea(seed);
  const prng = xg.next.bind(xg);
  if (state)
    copy(state, xg);
  prng.state = () => copy(xg, {});
  return prng;
}
var Random = class {
  /**
   * constructor
   * @param {object} ctx - The ctx object to initialize from.
   */
  constructor(state) {
    this.state = state || { seed: "0" };
    this.used = false;
  }
  /**
   * Generates a new seed from the current date / time.
   */
  static seed() {
    return Date.now().toString(36).slice(-10);
  }
  isUsed() {
    return this.used;
  }
  getState() {
    return this.state;
  }
  /**
   * Generate a random number.
   */
  _random() {
    this.used = true;
    const R2 = this.state;
    const seed = R2.prngstate ? "" : R2.seed;
    const rand = alea(seed, R2.prngstate);
    const number = rand();
    this.state = {
      ...R2,
      prngstate: rand.state()
    };
    return number;
  }
  api() {
    const random = this._random.bind(this);
    const SpotValue = {
      D4: 4,
      D6: 6,
      D8: 8,
      D10: 10,
      D12: 12,
      D20: 20
    };
    const predefined = {};
    for (const key in SpotValue) {
      const spotvalue = SpotValue[key];
      predefined[key] = (diceCount) => {
        return diceCount === void 0 ? Math.floor(random() * spotvalue) + 1 : Array.from({ length: diceCount }).map(() => Math.floor(random() * spotvalue) + 1);
      };
    }
    function Die(spotvalue = 6, diceCount) {
      return diceCount === void 0 ? Math.floor(random() * spotvalue) + 1 : Array.from({ length: diceCount }).map(() => Math.floor(random() * spotvalue) + 1);
    }
    return {
      /**
       * Similar to Die below, but with fixed spot values.
       * Supports passing a diceCount
       *    if not defined, defaults to 1 and returns the value directly.
       *    if defined, returns an array containing the random dice values.
       *
       * D4: (diceCount) => value
       * D6: (diceCount) => value
       * D8: (diceCount) => value
       * D10: (diceCount) => value
       * D12: (diceCount) => value
       * D20: (diceCount) => value
       */
      ...predefined,
      /**
       * Roll a die of specified spot value.
       *
       * @param {number} spotvalue - The die dimension (default: 6).
       * @param {number} diceCount - number of dice to throw.
       *                             if not defined, defaults to 1 and returns the value directly.
       *                             if defined, returns an array containing the random dice values.
       */
      Die,
      /**
       * Generate a random number between 0 and 1.
       */
      Number: () => {
        return random();
      },
      /**
       * Shuffle an array.
       *
       * @param {Array} deck - The array to shuffle. Does not mutate
       *                       the input, but returns the shuffled array.
       */
      Shuffle: (deck) => {
        const clone = [...deck];
        let sourceIndex = deck.length;
        let destinationIndex = 0;
        const shuffled = Array.from({ length: sourceIndex });
        while (sourceIndex) {
          const randomIndex = Math.trunc(sourceIndex * random());
          shuffled[destinationIndex++] = clone[randomIndex];
          clone[randomIndex] = clone[--sourceIndex];
        }
        return shuffled;
      },
      _private: this
    };
  }
};
var RandomPlugin = {
  name: "random",
  noClient: ({ api }) => {
    return api._private.isUsed();
  },
  flush: ({ api }) => {
    return api._private.getState();
  },
  api: ({ data }) => {
    const random = new Random(data);
    return random.api();
  },
  setup: ({ game }) => {
    let { seed } = game;
    if (seed === void 0) {
      seed = Random.seed();
    }
    return { seed };
  },
  playerView: () => void 0
};

// node_modules/boardgame.io/dist/esm/turn-order-8cc4909b.js
var import_lodash = __toESM(require_lodash());
var GAME_EVENT = "GAME_EVENT";
var automaticGameEvent = (type, args, playerID, credentials) => ({
  type: GAME_EVENT,
  payload: { type, args, playerID, credentials },
  automatic: true
});
var INVALID_MOVE = "INVALID_MOVE";
var ImmerPlugin = {
  name: "plugin-immer",
  fnWrap: (move) => (context, ...args) => {
    let isInvalid = false;
    const newG = immer_esm_default(context.G, (G2) => {
      const result = move({ ...context, G: G2 }, ...args);
      if (result === INVALID_MOVE) {
        isInvalid = true;
        return;
      }
      return result;
    });
    if (isInvalid)
      return INVALID_MOVE;
    return newG;
  }
};
var GameMethod;
(function(GameMethod2) {
  GameMethod2["MOVE"] = "MOVE";
  GameMethod2["GAME_ON_END"] = "GAME_ON_END";
  GameMethod2["PHASE_ON_BEGIN"] = "PHASE_ON_BEGIN";
  GameMethod2["PHASE_ON_END"] = "PHASE_ON_END";
  GameMethod2["TURN_ON_BEGIN"] = "TURN_ON_BEGIN";
  GameMethod2["TURN_ON_MOVE"] = "TURN_ON_MOVE";
  GameMethod2["TURN_ON_END"] = "TURN_ON_END";
})(GameMethod || (GameMethod = {}));
var Errors;
(function(Errors2) {
  Errors2["CalledOutsideHook"] = "Events must be called from moves or the `onBegin`, `onEnd`, and `onMove` hooks.\nThis error probably means you called an event from other game code, like an `endIf` trigger or one of the `turn.order` methods.";
  Errors2["EndTurnInOnEnd"] = "`endTurn` is disallowed in `onEnd` hooks \u2014 the turn is already ending.";
  Errors2["MaxTurnEndings"] = "Maximum number of turn endings exceeded for this update.\nThis likely means game code is triggering an infinite loop.";
  Errors2["PhaseEventInOnEnd"] = "`setPhase` & `endPhase` are disallowed in a phase\u2019s `onEnd` hook \u2014 the phase is already ending.\nIf you\u2019re trying to dynamically choose the next phase when a phase ends, use the phase\u2019s `next` trigger.";
  Errors2["StageEventInOnEnd"] = "`setStage`, `endStage` & `setActivePlayers` are disallowed in `onEnd` hooks.";
  Errors2["StageEventInPhaseBegin"] = "`setStage`, `endStage` & `setActivePlayers` are disallowed in a phase\u2019s `onBegin` hook.\nUse `setActivePlayers` in a `turn.onBegin` hook or declare stages with `turn.activePlayers` instead.";
  Errors2["StageEventInTurnBegin"] = "`setStage` & `endStage` are disallowed in `turn.onBegin`.\nUse `setActivePlayers` or declare stages with `turn.activePlayers` instead.";
})(Errors || (Errors = {}));
var Events = class {
  constructor(flow, ctx, playerID) {
    this.flow = flow;
    this.playerID = playerID;
    this.dispatch = [];
    this.initialTurn = ctx.turn;
    this.updateTurnContext(ctx, void 0);
    this.maxEndedTurnsPerAction = ctx.numPlayers * 100;
  }
  api() {
    const events = {
      _private: this
    };
    for (const type of this.flow.eventNames) {
      events[type] = (...args) => {
        this.dispatch.push({
          type,
          args,
          phase: this.currentPhase,
          turn: this.currentTurn,
          calledFrom: this.currentMethod,
          // Used to capture a stack trace in case it is needed later.
          error: new Error("Events Plugin Error")
        });
      };
    }
    return events;
  }
  isUsed() {
    return this.dispatch.length > 0;
  }
  updateTurnContext(ctx, methodType) {
    this.currentPhase = ctx.phase;
    this.currentTurn = ctx.turn;
    this.currentMethod = methodType;
  }
  unsetCurrentMethod() {
    this.currentMethod = void 0;
  }
  /**
   * Updates ctx with the triggered events.
   * @param {object} state - The state object { G, ctx }.
   */
  update(state) {
    const initialState = state;
    const stateWithError = ({ stack }, message) => ({
      ...initialState,
      plugins: {
        ...initialState.plugins,
        events: {
          ...initialState.plugins.events,
          data: { error: message + "\n" + stack }
        }
      }
    });
    EventQueue: for (let i2 = 0; i2 < this.dispatch.length; i2++) {
      const event = this.dispatch[i2];
      const turnHasEnded = event.turn !== state.ctx.turn;
      const endedTurns = this.currentTurn - this.initialTurn;
      if (endedTurns >= this.maxEndedTurnsPerAction) {
        return stateWithError(event.error, Errors.MaxTurnEndings);
      }
      if (event.calledFrom === void 0) {
        return stateWithError(event.error, Errors.CalledOutsideHook);
      }
      if (state.ctx.gameover)
        break EventQueue;
      switch (event.type) {
        case "endStage":
        case "setStage":
        case "setActivePlayers": {
          switch (event.calledFrom) {
            case GameMethod.TURN_ON_END:
            case GameMethod.PHASE_ON_END:
              return stateWithError(event.error, Errors.StageEventInOnEnd);
            case GameMethod.PHASE_ON_BEGIN:
              return stateWithError(event.error, Errors.StageEventInPhaseBegin);
            case GameMethod.TURN_ON_BEGIN:
              if (event.type === "setActivePlayers")
                break;
              return stateWithError(event.error, Errors.StageEventInTurnBegin);
          }
          if (turnHasEnded)
            continue EventQueue;
          break;
        }
        case "endTurn": {
          if (event.calledFrom === GameMethod.TURN_ON_END || event.calledFrom === GameMethod.PHASE_ON_END) {
            return stateWithError(event.error, Errors.EndTurnInOnEnd);
          }
          if (turnHasEnded)
            continue EventQueue;
          break;
        }
        case "endPhase":
        case "setPhase": {
          if (event.calledFrom === GameMethod.PHASE_ON_END) {
            return stateWithError(event.error, Errors.PhaseEventInOnEnd);
          }
          if (event.phase !== state.ctx.phase)
            continue EventQueue;
          break;
        }
      }
      const action = automaticGameEvent(event.type, event.args, this.playerID);
      state = this.flow.processEvent(state, action);
    }
    return state;
  }
};
var EventsPlugin = {
  name: "events",
  noClient: ({ api }) => api._private.isUsed(),
  isInvalid: ({ data }) => data.error || false,
  // Update the events plugin’s internal turn context each time a move
  // or hook is called. This allows events called after turn or phase
  // endings to dispatch the current turn and phase correctly.
  fnWrap: (method, methodType) => (context, ...args) => {
    const api = context.events;
    if (api)
      api._private.updateTurnContext(context.ctx, methodType);
    const G2 = method(context, ...args);
    if (api)
      api._private.unsetCurrentMethod();
    return G2;
  },
  dangerouslyFlushRawState: ({ state, api }) => api._private.update(state),
  api: ({ game, ctx, playerID }) => new Events(game.flow, ctx, playerID).api()
};
var LogPlugin = {
  name: "log",
  flush: () => ({}),
  api: ({ data }) => {
    return {
      setMetadata: (metadata) => {
        data.metadata = metadata;
      }
    };
  },
  setup: () => ({})
};
function isSerializable(value) {
  if (value === void 0 || value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") {
    return true;
  }
  if (!(0, import_lodash.default)(value) && !Array.isArray(value)) {
    return false;
  }
  for (const key in value) {
    if (!isSerializable(value[key]))
      return false;
  }
  return true;
}
var SerializablePlugin = {
  name: "plugin-serializable",
  fnWrap: (move) => (context, ...args) => {
    const result = move(context, ...args);
    if (process.env.NODE_ENV !== "production" && !isSerializable(result)) {
      throw new Error("Move state is not JSON-serialiazable.\nSee https://boardgame.io/documentation/#/?id=state for more information.");
    }
    return result;
  }
};
var production = process.env.NODE_ENV === "production";
var CORE_PLUGINS = [ImmerPlugin, RandomPlugin, LogPlugin, SerializablePlugin];
var DEFAULT_PLUGINS = [...CORE_PLUGINS, EventsPlugin];
var Stage = {
  NULL: null
};
var ActivePlayers = {
  /**
   * ALL
   *
   * The turn stays with one player, but any player can play (in any order)
   * until the phase ends.
   */
  ALL: { all: Stage.NULL },
  /**
   * ALL_ONCE
   *
   * The turn stays with one player, but any player can play (once, and in any order).
   * This is typically used in a phase where you want to elicit a response
   * from every player in the game.
   */
  ALL_ONCE: { all: Stage.NULL, minMoves: 1, maxMoves: 1 },
  /**
   * OTHERS
   *
   * The turn stays with one player, and every *other* player can play (in any order)
   * until the phase ends.
   */
  OTHERS: { others: Stage.NULL },
  /**
   * OTHERS_ONCE
   *
   * The turn stays with one player, and every *other* player can play (once, and in any order).
   * This is typically used in a phase where you want to elicit a response
   * from every *other* player in the game.
   */
  OTHERS_ONCE: { others: Stage.NULL, minMoves: 1, maxMoves: 1 }
};

// node_modules/boardgame.io/dist/esm/core.js
var import_lodash2 = __toESM(require_lodash());

// src/domain/board.js
function getValidReceivers(G2, moverId) {
  if (!G2 || !G2.players) return [];
  const mId = String(moverId);
  const allIds = Object.keys(G2.players);
  const np = G2.numPlayers || allIds.length || 3;
  const tilesPerPlayer = (INITIAL_PIECE_COUNTS[np] || INITIAL_PIECE_COUNTS[3]).TILES_PER_PLAYER;
  const bankLen = (p2) => {
    const pl = G2.players[p2];
    return typeof pl?.bankCount === "number" ? pl.bankCount : (pl?.bank || []).length;
  };
  const handLen = (p2) => {
    const pl = G2.players[p2];
    return typeof pl?.handCount === "number" ? pl.handCount : (pl?.hand || []).length;
  };
  const hasOpenSlot = (p2) => bankLen(p2) < tilesPerPlayer;
  const totalRemainingTiles = allIds.reduce((sum, p2) => sum + handLen(p2), 0);
  const isLastTileOfCampaign = totalRemainingTiles <= 1;
  if (!isLastTileOfCampaign) {
    const oppWithTiles = allIds.filter((p2) => p2 !== mId && hasOpenSlot(p2) && handLen(p2) > 0);
    if (oppWithTiles.length > 0) return oppWithTiles;
    if (hasOpenSlot(mId) && handLen(mId) > 1) return [mId];
  }
  const openOpps = allIds.filter((p2) => p2 !== mId && hasOpenSlot(p2));
  if (openOpps.length > 0) return openOpps;
  return hasOpenSlot(mId) ? [mId] : [];
}
function parseLocation(loc) {
  if (!loc) return null;
  if (loc === "community" || loc.startsWith("community_")) return { type: "community" };
  const match = loc.match(/^p(\d+)_([0-8])$/);
  if (!match) return null;
  const domainNum = parseInt(match[1], 10);
  const playerId = String(domainNum - 1);
  const index = parseInt(match[2], 10);
  const type = index === 0 ? "office" : index <= 2 ? "rostrum" : "seat";
  return {
    domainNum,
    playerId,
    type,
    index
  };
}
function getClockwiseOrder(numPlayers) {
  const order = [];
  for (let i2 = 0; i2 < numPlayers; i2++) {
    order.push(String(i2));
  }
  return order;
}
function getNextPlayer(currentId, numPlayers) {
  const order = getClockwiseOrder(numPlayers);
  const idx = order.indexOf(String(currentId));
  return order[(idx + 1) % order.length];
}
function getPrevPlayer(currentId, numPlayers) {
  const order = getClockwiseOrder(numPlayers);
  const idx = order.indexOf(String(currentId));
  return order[(idx - 1 + order.length) % order.length];
}
function getOrderedChallengers(G2) {
  if (!G2 || !G2.pendingPlay) return [];
  const np = G2.numPlayers || 3;
  const recIdx = parseInt(G2.pendingPlay.receiverId, 10);
  const list = [];
  for (let i2 = 1; i2 < np; i2++) {
    const candidateIdx = (recIdx + i2) % np;
    const candidateId = String(candidateIdx);
    if (candidateId !== G2.pendingPlay.moverId && candidateId !== G2.pendingPlay.receiverId && (G2.players[candidateId]?.credibilityNotchesLost || 0) < 3) {
      list.push(candidateId);
    }
  }
  return list;
}
function areSeatsAdjacent(locA, locB, numPlayers) {
  const pA = parseLocation(locA);
  const pB = parseLocation(locB);
  if (!pA || !pB || pA.type !== "seat" || pB.type !== "seat") return false;
  if (pA.playerId === pB.playerId) {
    return Math.abs(pA.index - pB.index) === 1;
  }
  const nextP = getNextPlayer(pA.playerId, numPlayers);
  const prevP = getPrevPlayer(pA.playerId, numPlayers);
  if (pB.playerId === nextP && pA.index === 3 && pB.index === 8) return true;
  if (pB.playerId === prevP && pA.index === 8 && pB.index === 3) return true;
  return false;
}
function areRostrumsAdjacent(locA, locB, numPlayers) {
  const pA = parseLocation(locA);
  const pB = parseLocation(locB);
  if (!pA || !pB || pA.type !== "rostrum" || pB.type !== "rostrum") return false;
  if (pA.playerId === pB.playerId) return false;
  const nextP = getNextPlayer(pA.playerId, numPlayers);
  const prevP = getPrevPlayer(pA.playerId, numPlayers);
  if (pB.playerId === nextP && pA.index === 1 && pB.index === 2) return true;
  if (pB.playerId === prevP && pA.index === 2 && pB.index === 1) return true;
  return false;
}
function findUnsupportedPiece(boardState, numPlayers) {
  if (!boardState) return null;
  for (let p2 = 0; p2 < numPlayers; p2++) {
    const domainKey = `p${p2 + 1}`;
    const ownerId = String(p2);
    const officeLoc = `${domainKey}_0`;
    const r1Loc = `${domainKey}_1`;
    const r2Loc = `${domainKey}_2`;
    if (boardState[officeLoc] && !boardState[r1Loc] && !boardState[r2Loc]) {
      return { ownerId, from: officeLoc, validDestinations: [r1Loc, r2Loc] };
    }
    const r1Seats = [`${domainKey}_3`, `${domainKey}_4`, `${domainKey}_5`];
    if (boardState[r1Loc] && r1Seats.every((s2) => !boardState[s2])) {
      return { ownerId, from: r1Loc, validDestinations: r1Seats };
    }
    const r2Seats = [`${domainKey}_6`, `${domainKey}_7`, `${domainKey}_8`];
    if (boardState[r2Loc] && r2Seats.every((s2) => !boardState[s2])) {
      return { ownerId, from: r2Loc, validDestinations: r2Seats };
    }
  }
  return null;
}
function checkVictory(boardState, pId) {
  const domainKey = `p${parseInt(pId, 10) + 1}`;
  const seatsOccupied = [3, 4, 5, 6, 7, 8].every((i2) => boardState[`${domainKey}_${i2}`] !== null);
  const rostrum1Heel = boardState[`${domainKey}_1`]?.type === "Heel";
  const rostrum2Heel = boardState[`${domainKey}_2`]?.type === "Heel";
  const officePawn = boardState[`${domainKey}_0`]?.type === "Pawn";
  return seatsOccupied && rostrum1Heel && rostrum2Heel && officePawn;
}

// src/domain/sharedMoves.js
function sanitizeLoadedState(targetG) {
  if (!targetG || !targetG.players) return;
  const hasBlank = targetG.numPlayers === 5;
  const ALL_TILE_IDS = Object.keys(TILES).filter((k2) => k2 !== "___" || hasBlank);
  const usedTileIds = /* @__PURE__ */ new Set();
  Object.values(targetG.players).forEach((p2) => {
    (p2.hand || []).forEach((t2) => {
      if (t2 && t2 !== "HIDDEN") usedTileIds.add(t2);
    });
    (p2.bank || []).forEach((b2) => {
      if (b2 && b2.tileId && b2.tileId !== "HIDDEN") usedTileIds.add(b2.tileId);
    });
  });
  if (targetG.draftPacks) {
    Object.values(targetG.draftPacks).forEach((pack) => {
      (pack || []).forEach((t2) => {
        if (t2 && t2 !== "HIDDEN") usedTileIds.add(t2);
      });
    });
  }
  const unusedTiles = ALL_TILE_IDS.filter((id) => !usedTileIds.has(id));
  Object.values(targetG.players).forEach((p2) => {
    if (p2.hand) {
      p2.hand = p2.hand.map((t2) => t2 === "HIDDEN" || !t2 ? unusedTiles.pop() || "-1+" : t2);
    }
    if (p2.bank) {
      p2.bank = p2.bank.map((b2) => b2 && b2.tileId === "HIDDEN" ? { ...b2, tileId: unusedTiles.pop() || "-1+" } : b2);
    }
  });
  if (targetG.draftPacks) {
    Object.keys(targetG.draftPacks).forEach((pId) => {
      if (Array.isArray(targetG.draftPacks[pId])) {
        targetG.draftPacks[pId] = targetG.draftPacks[pId].map(
          (t2) => t2 === "HIDDEN" || !t2 ? unusedTiles.pop() || "-1+" : t2
        );
      }
    });
  }
}
function handleLoadSaveState({ G: G2, ctx, events }, savedSnapshot) {
  if (!savedSnapshot || typeof savedSnapshot !== "object") return INVALID_MOVE;
  const targetG = savedSnapshot.G || savedSnapshot;
  if (!targetG || typeof targetG !== "object") return INVALID_MOVE;
  sanitizeLoadedState(targetG);
  if (targetG.boardState) G2.boardState = JSON.parse(JSON.stringify(targetG.boardState));
  if (targetG.community) G2.community = JSON.parse(JSON.stringify(targetG.community));
  if (targetG.players) G2.players = JSON.parse(JSON.stringify(targetG.players));
  if (targetG.draftPacks) G2.draftPacks = JSON.parse(JSON.stringify(targetG.draftPacks));
  if (targetG.draftSelectionsThisRound) G2.draftSelectionsThisRound = JSON.parse(JSON.stringify(targetG.draftSelectionsThisRound));
  if (targetG.numPlayers) G2.numPlayers = targetG.numPlayers;
  G2.pendingPlay = targetG.pendingPlay ? JSON.parse(JSON.stringify(targetG.pendingPlay)) : null;
  G2.pendingSupport = targetG.pendingSupport ? JSON.parse(JSON.stringify(targetG.pendingSupport)) : null;
  G2.nextMoverId = targetG.nextMoverId !== void 0 ? targetG.nextMoverId : null;
  G2.winner = targetG.winner || null;
  if (targetG.history) G2.history = JSON.parse(JSON.stringify(targetG.history));
  const targetPhase = savedSnapshot.phase || targetG.phase;
  if (targetPhase && events && events.setPhase) {
    events.setPhase(targetPhase);
  }
  const targetPlayer = savedSnapshot.currentPlayer !== void 0 ? savedSnapshot.currentPlayer : targetG.currentPlayer;
  if (targetPlayer !== void 0 && events && events.endTurn) {
    events.endTurn({ next: String(targetPlayer) });
  }
}

// src/domain/phases/draftPhase.js
function createDraftPhase() {
  const autoPickForSkippedPlayers = (G2, random) => {
    const skipped = G2.draftSkippedPlayers || {};
    for (const pId of Object.keys(G2.players || {})) {
      if (!skipped[pId] || G2.draftSelectionsThisRound?.[pId]) continue;
      const pack = G2.draftPacks?.[pId] || [];
      if (pack.length === 0) continue;
      const randVal = random && typeof random.Number === "function" ? random.Number() : Math.random();
      const idx = Math.floor(randVal * pack.length);
      const tileId = pack[idx];
      G2.players[pId].hand.push(tileId);
      G2.draftPacks[pId] = pack.filter((t2) => t2 !== tileId);
      G2.draftSelectionsThisRound[pId] = true;
    }
  };
  const advanceDraftRounds = (G2, random, events) => {
    for (let guard = 0; guard < 12; guard++) {
      autoPickForSkippedPlayers(G2, random);
      const playerIds = Object.keys(G2.players || {});
      const allSelected = playerIds.length > 0 && playerIds.every((id) => G2.draftSelectionsThisRound?.[id]);
      if (!allSelected) break;
      const order = getClockwiseOrder(G2.numPlayers);
      const newPacks = {};
      for (let i2 = 0; i2 < order.length; i2++) {
        const currentP = order[i2];
        const nextP = order[(i2 + 1) % order.length];
        newPacks[nextP] = G2.draftPacks[currentP];
      }
      G2.draftPacks = newPacks;
      G2.draftSelectionsThisRound = {};
      const hasMoreTiles = Object.values(G2.draftPacks).some((p2) => p2 && p2.length > 0);
      if (!hasMoreTiles) {
        if (events && events.setPhase) {
          events.setPhase("campaign");
        }
        break;
      }
    }
  };
  const handleSkipDraft = ({ G: G2, playerID, random, events }) => {
    const pId = String(playerID);
    if (!G2.players?.[pId]) return INVALID_MOVE;
    if (!G2.draftSkippedPlayers) G2.draftSkippedPlayers = {};
    G2.draftSkippedPlayers[pId] = true;
    advanceDraftRounds(G2, random, events);
  };
  const handleSelectDraftTile = ({ G: G2, ctx, playerID, random, events }, tileId) => {
    const pId = String(playerID);
    if (G2.draftSelectionsThisRound && G2.draftSelectionsThisRound[pId]) {
      console.log("[selectDraftTile] INVALID: player", pId, "already selected this round");
      return INVALID_MOVE;
    }
    const pack = G2.draftPacks ? G2.draftPacks[pId] : null;
    if (!pack || !pack.includes(tileId)) {
      console.log("[selectDraftTile] INVALID: player", pId, "tileId", tileId, "pack", pack);
      return INVALID_MOVE;
    }
    G2.players[pId].hand.push(tileId);
    G2.draftPacks[pId] = pack.filter((t2) => t2 !== tileId);
    G2.draftSelectionsThisRound[pId] = true;
    console.log("[selectDraftTile] Player", pId, "picked", tileId);
    advanceDraftRounds(G2, random, events);
  };
  return {
    start: true,
    moves: {
      skipDraftPhase: { move: handleSkipDraft, client: false },
      loadSaveState: handleLoadSaveState,
      selectDraftTile: { move: handleSelectDraftTile, client: false }
    },
    turn: {
      activePlayers: { all: "drafting" },
      moves: {
        skipDraftPhase: { move: handleSkipDraft, client: false },
        loadSaveState: handleLoadSaveState,
        selectDraftTile: { move: handleSelectDraftTile, client: false }
      }
    },
    next: "campaign",
    endIf: ({ G: G2 }) => {
      if (!G2 || !G2.draftPacks) return false;
      return Object.values(G2.draftPacks).every((pack) => Array.isArray(pack) && pack.length === 0);
    }
  };
}

// src/domain/moves.js
function isCommunityPieceAvailable(pieceType, boardState, community, stagedMoves = []) {
  let hasMarks = false;
  let hasHeels = false;
  const movedPieceId = stagedMoves?.[0]?.pieceId || null;
  if (boardState) {
    for (const k2 of Object.keys(boardState)) {
      if (!k2.startsWith("community_") || !boardState[k2]) continue;
      const piece = boardState[k2];
      if (movedPieceId && piece.id === movedPieceId) continue;
      if (piece.type === PIECE_TYPES.MARK) hasMarks = true;
      if (piece.type === PIECE_TYPES.HEEL) hasHeels = true;
    }
  } else if (community) {
    hasMarks = community.marks > 0;
    hasHeels = community.heels > 0;
  }
  if (pieceType === PIECE_TYPES.HEEL && hasMarks) return false;
  if (pieceType === PIECE_TYPES.PAWN && (hasMarks || hasHeels)) return false;
  return true;
}
function validateSingleMove(move, moverId, boardState, community, numPlayers, stagedMoves = []) {
  const { type, from, to } = move;
  const pFrom = parseLocation(from);
  const pTo = parseLocation(to);
  if (!pFrom || !pTo) return { valid: false, reason: "Invalid location identifier" };
  switch (type) {
    case MOVE_TYPES.ADVANCE: {
      if (pTo.playerId !== String(moverId)) {
        return { valid: false, reason: "Advance must target your own domain" };
      }
      if (pFrom.type === "community" && pTo.type === "seat") {
        if (boardState[to] !== null) return { valid: false, reason: "Seat is occupied" };
        let pieceType = PIECE_TYPES.MARK;
        if (typeof from === "string" && from.startsWith("community_")) {
          const piece = boardState[from];
          if (!piece) return { valid: false, reason: "No piece at selected community spot" };
          pieceType = piece.type;
        } else {
          const commPieces = Object.keys(boardState).filter((k2) => k2.startsWith("community_")).map((k2) => boardState[k2]).filter(Boolean);
          const hasExplicitComm = Object.keys(boardState).some((k2) => k2.startsWith("community_"));
          if (hasExplicitComm) {
            if (commPieces.some((p2) => p2.type === PIECE_TYPES.MARK)) pieceType = PIECE_TYPES.MARK;
            else if (commPieces.some((p2) => p2.type === PIECE_TYPES.HEEL)) pieceType = PIECE_TYPES.HEEL;
            else if (commPieces.some((p2) => p2.type === PIECE_TYPES.PAWN)) pieceType = PIECE_TYPES.PAWN;
            else return { valid: false, reason: "No pieces available in Community" };
          } else {
            if (community && !community.marks && !community.heels && !community.pawns) {
              return { valid: false, reason: "No pieces available in Community" };
            }
            pieceType = community?.marks > 0 ? PIECE_TYPES.MARK : community?.heels > 0 ? PIECE_TYPES.HEEL : PIECE_TYPES.PAWN;
          }
        }
        if (!isCommunityPieceAvailable(pieceType, boardState, community, stagedMoves)) {
          return { valid: false, reason: `${pieceType}s cannot be taken from Community until lower tier pieces are depleted` };
        }
        if (pieceType === PIECE_TYPES.PAWN && Object.keys(boardState).some((k2) => k2.startsWith(`p${pTo.domainNum}_`) && boardState[k2]?.type === PIECE_TYPES.PAWN)) {
          return { valid: false, reason: "A player may only own 1 Pawn at a time" };
        }
        return { valid: true };
      }
      if (pFrom.type === "seat" && pTo.type === "rostrum") {
        if (pFrom.playerId !== String(moverId)) return { valid: false, reason: "Must move piece from your own seat" };
        const piece = boardState[from];
        if (!piece) return { valid: false, reason: "No piece at source seat" };
        if (boardState[to] !== null) return { valid: false, reason: "Destination rostrum is occupied" };
        const isFaction1Seat = [3, 4, 5].includes(pFrom.index);
        const isFaction2Seat = [6, 7, 8].includes(pFrom.index);
        if (pTo.index === 1 && !isFaction1Seat) {
          return { valid: false, reason: "Seats 6, 7, and 8 cannot advance to Rostrum 1" };
        }
        if (pTo.index === 2 && !isFaction2Seat) {
          return { valid: false, reason: "Seats 3, 4, and 5 cannot advance to Rostrum 2" };
        }
        const factionSeats = isFaction1Seat ? [`p${pFrom.domainNum}_3`, `p${pFrom.domainNum}_4`, `p${pFrom.domainNum}_5`] : [`p${pFrom.domainNum}_6`, `p${pFrom.domainNum}_7`, `p${pFrom.domainNum}_8`];
        if (factionSeats.some((s2) => boardState[s2] === null)) {
          return { valid: false, reason: "All 3 seats of faction must be occupied to Advance to Rostrum" };
        }
        return { valid: true };
      }
      if (pFrom.type === "rostrum" && pTo.type === "office") {
        if (pFrom.playerId !== String(moverId)) return { valid: false, reason: "Must move piece from your own rostrum" };
        const piece = boardState[from];
        if (!piece) return { valid: false, reason: "No piece at source rostrum" };
        if (boardState[to] !== null) return { valid: false, reason: "Office is occupied" };
        const r1 = `p${pFrom.domainNum}_1`;
        const r2 = `p${pFrom.domainNum}_2`;
        if (boardState[r1] === null || boardState[r2] === null) {
          return { valid: false, reason: "Both rostrums must be occupied to Advance to Office" };
        }
        return { valid: true };
      }
      return { valid: false, reason: "Invalid Advance pathway" };
    }
    case MOVE_TYPES.WITHDRAW: {
      if (pFrom.playerId !== String(moverId) && pFrom.type !== "community") {
        return { valid: false, reason: "Withdraw must originate from your own domain" };
      }
      if (pFrom.type === "office" && pTo.type === "rostrum") {
        if (pFrom.playerId !== String(moverId)) return { valid: false, reason: "Withdraw must originate from your own domain" };
        if (pTo.domainNum !== pFrom.domainNum) return { valid: false, reason: "Withdraw must target your own domain" };
        if (!boardState[from]) return { valid: false, reason: "Office is empty" };
        if (boardState[to] !== null) return { valid: false, reason: "Target rostrum is occupied" };
        return { valid: true };
      }
      if (pFrom.type === "rostrum" && pTo.type === "seat") {
        if (pFrom.playerId !== String(moverId)) return { valid: false, reason: "Withdraw must originate from your own domain" };
        if (pTo.domainNum !== pFrom.domainNum) return { valid: false, reason: "Withdraw must target a seat in your own domain" };
        if (!boardState[from]) return { valid: false, reason: "Rostrum is empty" };
        if (boardState[to] !== null) return { valid: false, reason: "Target seat is occupied" };
        const inFaction1 = pFrom.index === 1 && [3, 4, 5].includes(pTo.index);
        const inFaction2 = pFrom.index === 2 && [6, 7, 8].includes(pTo.index);
        if (!inFaction1 && !inFaction2) {
          return { valid: false, reason: "Seat must be within the same faction" };
        }
        return { valid: true };
      }
      if (pFrom.type === "seat" && pTo.type === "community") {
        if (pFrom.playerId !== String(moverId)) return { valid: false, reason: "Withdraw must originate from your own domain" };
        if (!boardState[from]) return { valid: false, reason: "Seat is empty" };
        return { valid: true };
      }
      return { valid: false, reason: "Invalid Withdraw pathway" };
    }
    case MOVE_TYPES.ORGANIZE: {
      if (pFrom.playerId !== String(moverId)) {
        return { valid: false, reason: "Organize must originate from your own piece" };
      }
      const piece = boardState[from];
      if (!piece) return { valid: false, reason: "No piece at source location" };
      if (pFrom.type === "seat" && pTo.type === "seat") {
        if (!areSeatsAdjacent(from, to, numPlayers)) {
          return { valid: false, reason: "Target seat is not adjacent" };
        }
        if (boardState[to] !== null) return { valid: false, reason: "Target seat is occupied" };
        return { valid: true };
      }
      if (pFrom.type === "rostrum" && pTo.type === "rostrum") {
        if (!areRostrumsAdjacent(from, to, numPlayers)) {
          return { valid: false, reason: "Target rostrum is not adjacent" };
        }
        if (boardState[to] !== null) return { valid: false, reason: "Target rostrum is occupied" };
        return { valid: true };
      }
      return { valid: false, reason: "Invalid Organize pathway" };
    }
    case MOVE_TYPES.REMOVE: {
      if (pFrom.playerId === String(moverId)) {
        return { valid: false, reason: "Cannot Remove pieces from your own domain" };
      }
      if (pFrom.type !== "seat" || pTo.type !== "community") {
        return { valid: false, reason: "Remove must target an opponent seat and send piece to Community" };
      }
      const piece = boardState[from];
      if (!piece) return { valid: false, reason: "Target seat is empty" };
      if (piece.type !== PIECE_TYPES.MARK) {
        return { valid: false, reason: "Can only Remove Marks (not Heels or Pawns)" };
      }
      return { valid: true };
    }
    case MOVE_TYPES.INFLUENCE: {
      if (pFrom.playerId === String(moverId)) {
        return { valid: false, reason: "Influence must target an opponent piece" };
      }
      const piece = boardState[from];
      if (!piece) return { valid: false, reason: "Target location is empty" };
      if (piece.type === PIECE_TYPES.PAWN) {
        return { valid: false, reason: "Pawns cannot be Influenced" };
      }
      if (pFrom.type === "seat" && pTo.type === "seat") {
        if (!areSeatsAdjacent(from, to, numPlayers)) {
          return { valid: false, reason: "Target seat is not adjacent" };
        }
        if (boardState[to] !== null) return { valid: false, reason: "Target seat is occupied" };
        return { valid: true };
      }
      if (pFrom.type === "rostrum" && pTo.type === "rostrum") {
        if (!areRostrumsAdjacent(from, to, numPlayers)) {
          return { valid: false, reason: "Target rostrum is not adjacent" };
        }
        if (boardState[to] !== null) return { valid: false, reason: "Target rostrum is occupied" };
        return { valid: true };
      }
      return { valid: false, reason: "Invalid Influence pathway" };
    }
    case MOVE_TYPES.ASSIST: {
      if (pFrom.type !== "community" || pTo.type !== "seat") {
        return { valid: false, reason: "Assist must place piece from Community into a seat" };
      }
      if (pTo.playerId === String(moverId)) {
        return { valid: false, reason: "Cannot Assist yourself -- must target opponent domain" };
      }
      if (boardState[to] !== null) return { valid: false, reason: "Target seat is occupied" };
      if (typeof from === "string" && from.startsWith("community_")) {
        const piece = boardState[from];
        if (!piece) return { valid: false, reason: "No piece at selected community spot" };
        if (piece.type !== PIECE_TYPES.MARK && piece.type !== PIECE_TYPES.HEEL) {
          return { valid: false, reason: "Only Marks and Heels can be placed in Seats" };
        }
        if (!isCommunityPieceAvailable(piece.type, boardState, community, stagedMoves)) {
          return { valid: false, reason: `${piece.type}s cannot be taken from Community until lower tier pieces are depleted` };
        }
      } else {
        if (community && community.marks === 0 && community.heels === 0) {
          return { valid: false, reason: "No Marks or Heels available in Community" };
        }
        const pType = community?.marks > 0 ? PIECE_TYPES.MARK : PIECE_TYPES.HEEL;
        if (!isCommunityPieceAvailable(pType, boardState, community, stagedMoves)) {
          return { valid: false, reason: `${pType}s cannot be taken from Community until lower tier pieces are depleted` };
        }
      }
      return { valid: true };
    }
    default:
      return { valid: false, reason: "Unknown move type" };
  }
}
function validateMoveCombination(moves, moverId, boardState, community, numPlayers) {
  if (!Array.isArray(moves)) return { valid: false, reason: "Moves must be an array" };
  if (moves.length > 2) return { valid: false, reason: "Cannot make more than 2 moves" };
  if (moves.length === 0) return { valid: true };
  const v1 = validateSingleMove(moves[0], moverId, boardState, community, numPlayers);
  if (!v1.valid) return v1;
  if (moves.length === 1) return { valid: true };
  const tempBoard = JSON.parse(JSON.stringify(boardState));
  const tempCommunity = { ...community };
  applyMoveToState(moves[0], tempBoard, tempCommunity);
  const v2 = validateSingleMove(moves[1], moverId, tempBoard, tempCommunity, numPlayers, [moves[0]]);
  if (!v2.valid) return v2;
  const piece1 = boardState[moves[0].from];
  const piece1Id = piece1 ? piece1.id : null;
  const piece2 = tempBoard[moves[1].from];
  const piece2Id = piece2 ? piece2.id : null;
  if (piece1Id && piece2Id && piece1Id === piece2Id) {
    return { valid: false, reason: "A piece may only move ONCE during a player's turn" };
  }
  const from1 = moves[0].from;
  const to1 = moves[0].to;
  const from2 = moves[1].from;
  const to2 = moves[1].to;
  const normTo1 = typeof to1 === "string" && to1.startsWith("community_") ? "community" : to1;
  const normFrom2 = typeof from2 === "string" && from2.startsWith("community_") ? "community" : from2;
  if (normTo1 !== "community" && normTo1 === normFrom2) {
    return { valid: false, reason: "Two moves in a turn must affect separate pieces" };
  }
  if (from1 === from2 && from1 !== "community") {
    return { valid: false, reason: "Two moves in a turn must affect separate pieces" };
  }
  const selfMoves = [MOVE_TYPES.WITHDRAW, MOVE_TYPES.ADVANCE, MOVE_TYPES.ORGANIZE];
  const move1Self = selfMoves.includes(moves[0].type);
  const move2Self = selfMoves.includes(moves[1].type);
  if (move1Self === move2Self) {
    return {
      valid: false,
      reason: "A 2-move turn must combine 1 Self Move (Withdraw/Advance/Organize) and 1 Opponent Move (Assist/Remove/Influence)"
    };
  }
  const pair = /* @__PURE__ */ new Set([moves[0].type, moves[1].type]);
  if (pair.has(MOVE_TYPES.REMOVE) && pair.has(MOVE_TYPES.WITHDRAW) || pair.has(MOVE_TYPES.INFLUENCE) && pair.has(MOVE_TYPES.ORGANIZE)) {
    return {
      valid: false,
      reason: "No tile combines Remove with Withdraw or Influence with Organize"
    };
  }
  return { valid: true };
}
function adjustCommunityCount(community, pieceType, delta) {
  if (!community || !pieceType) return;
  const key = pieceType === PIECE_TYPES.MARK ? "marks" : pieceType === PIECE_TYPES.HEEL ? "heels" : pieceType === PIECE_TYPES.PAWN ? "pawns" : null;
  if (key && typeof community[key] === "number") community[key] = Math.max(0, community[key] + delta);
}
function applyMoveToState(move, boardState, community) {
  const { from, to } = move;
  let pieceToMove = null;
  const isFromComm = from === "community" || from.startsWith("community_");
  const isToComm = to === "community" || to.startsWith("community_");
  if (isFromComm) {
    if (from !== "community" && boardState[from]) {
      pieceToMove = boardState[from];
      boardState[from] = null;
      adjustCommunityCount(community, pieceToMove.type, -1);
    } else {
      const commKeys = Object.keys(boardState).filter((k2) => k2.startsWith("community_")).sort((a2, b2) => parseInt(a2.replace("community_", ""), 10) - parseInt(b2.replace("community_", ""), 10));
      const commKey = commKeys.find((k2) => boardState[k2]?.type === PIECE_TYPES.MARK) || commKeys.find((k2) => boardState[k2]?.type === PIECE_TYPES.HEEL) || commKeys.find((k2) => boardState[k2] !== null);
      if (commKey) {
        pieceToMove = boardState[commKey];
        boardState[commKey] = null;
        adjustCommunityCount(community, pieceToMove.type, -1);
      } else if (community?.marks > 0) {
        community.marks--;
        pieceToMove = { id: `m_${Date.now()}_${Math.random()}`, type: PIECE_TYPES.MARK };
      } else if (community?.heels > 0) {
        community.heels--;
        pieceToMove = { id: `h_${Date.now()}_${Math.random()}`, type: PIECE_TYPES.HEEL };
      } else if (community?.pawns > 0) {
        community.pawns--;
        pieceToMove = { id: `p_${Date.now()}_${Math.random()}`, type: PIECE_TYPES.PAWN };
      }
    }
  } else {
    pieceToMove = boardState[from];
    boardState[from] = null;
  }
  if (isToComm) {
    if (to !== "community" && to.startsWith("community_") && boardState[to] == null) {
      boardState[to] = pieceToMove;
    } else {
      const emptyCommKey = Object.keys(boardState).filter((k2) => k2.startsWith("community_")).sort((a2, b2) => parseInt(a2.replace("community_", ""), 10) - parseInt(b2.replace("community_", ""), 10)).find((k2) => boardState[k2] === null);
      if (emptyCommKey) boardState[emptyCommKey] = pieceToMove;
    }
    adjustCommunityCount(community, pieceToMove?.type, 1);
  } else {
    boardState[to] = pieceToMove;
  }
}
function isMoveTypePossible(moveType, moverId, boardState, community, numPlayers, priorMoves = [], preMoveBoard = null) {
  if (!boardState) return true;
  const hasPrior = priorMoves.length === 1 && preMoveBoard;
  let priorFrom = null;
  let priorNormTo = null;
  let priorPieceId = null;
  if (hasPrior) {
    const m1 = priorMoves[0];
    const selfMoves = [MOVE_TYPES.WITHDRAW, MOVE_TYPES.ADVANCE, MOVE_TYPES.ORGANIZE];
    if (selfMoves.includes(m1.type) === selfMoves.includes(moveType)) {
      return false;
    }
    priorFrom = m1.from;
    priorNormTo = typeof m1.to === "string" && m1.to.startsWith("community_") ? "community" : m1.to;
    priorPieceId = preMoveBoard[priorFrom]?.id || null;
  }
  const candidateKeys = Object.keys(boardState);
  const hasExplicitComm = candidateKeys.some((k2) => k2.startsWith("community_"));
  const fromCandidates = candidateKeys.filter((k2) => !k2.startsWith("community_") || boardState[k2] !== null);
  if (!hasExplicitComm && !fromCandidates.includes("community")) fromCandidates.push("community");
  const toCandidates = candidateKeys.filter((k2) => !k2.startsWith("community_"));
  if (!toCandidates.includes("community")) toCandidates.push("community");
  for (const fromLoc of fromCandidates) {
    if (hasPrior) {
      const normFrom2 = fromLoc.startsWith("community_") ? "community" : fromLoc;
      if (priorNormTo !== "community" && priorNormTo === normFrom2) continue;
      if (priorFrom === fromLoc && priorFrom !== "community") continue;
      const piece2Id = boardState[fromLoc]?.id || null;
      if (priorPieceId && piece2Id && priorPieceId === piece2Id) continue;
    }
    for (const toLoc of toCandidates) {
      if (fromLoc === toLoc) continue;
      const moveCandidate = { type: moveType, from: fromLoc, to: toLoc };
      const val = validateSingleMove(moveCandidate, moverId, boardState, community, numPlayers, priorMoves);
      if (val.valid) return true;
    }
  }
  return false;
}
function classifyPlay(movesMade, tileIdPlayed, moverId = "0", boardState = null, community = null, numPlayers = 3) {
  const moveTypesMade = (movesMade || []).map((m) => m.type).sort();
  const playedTile = TILES[tileIdPlayed];
  if (!playedTile) return "Dishonest";
  if (playedTile.isWild) return "Honest";
  const playedTileMoveTypes = [...playedTile.moves].sort();
  const isMatchWithPlayedTile = moveTypesMade.length === playedTileMoveTypes.length && moveTypesMade.every((val, idx) => val === playedTileMoveTypes[idx]);
  if (isMatchWithPlayedTile) return "Honest";
  if (boardState) {
    const unperformedMoves = [...playedTile.moves];
    let hasUnmatchedMove = false;
    for (const m of movesMade || []) {
      const idx = unperformedMoves.indexOf(m.type);
      if (idx !== -1) unperformedMoves.splice(idx, 1);
      else hasUnmatchedMove = true;
    }
    if (hasUnmatchedMove) return "Dishonest";
    const tempBoard = JSON.parse(JSON.stringify(boardState));
    const tempComm = community ? JSON.parse(JSON.stringify(community)) : null;
    for (const m of movesMade || []) {
      applyMoveToState(m, tempBoard, tempComm);
    }
    const allUnperformedImpossible = unperformedMoves.every((reqType) => {
      return !isMoveTypePossible(
        reqType,
        moverId,
        tempBoard,
        tempComm,
        numPlayers,
        movesMade || [],
        boardState
      );
    });
    if (allUnperformedImpossible) {
      return "Honest";
    }
  }
  return "Dishonest";
}

// src/domain/gameLog.js
var PIECE_SHORT = { Mark: "M", Heel: "H", Pawn: "P" };
function captureBoardSnapshot(boardState) {
  if (!boardState) return null;
  const snap = {};
  for (const k2 of Object.keys(boardState)) {
    const p2 = boardState[k2];
    if (p2 && p2.type) snap[k2] = PIECE_SHORT[p2.type] || p2.type;
  }
  return snap;
}
function captureTileSnapshot(G2) {
  if (!G2?.players) return null;
  const players = {};
  for (const id of Object.keys(G2.players)) {
    const p2 = G2.players[id] || {};
    players[id] = {
      hand: Array.isArray(p2.hand) ? [...p2.hand] : [],
      bank: Array.isArray(p2.bank) ? p2.bank.map((b2) => ({ tileId: b2.tileId, faceDown: Boolean(b2.faceDown) })) : [],
      cred: p2.credibilityNotchesLost || 0
    };
  }
  const pp = G2.pendingPlay;
  const drop = pp && (pp.step === "receipt" || pp.step === "challenge") ? { receiverId: String(pp.receiverId), step: pp.step } : null;
  return { players, drop };
}
function appendGameLog(G2, text, tone = "info") {
  if (!G2 || !text) return;
  if (!Array.isArray(G2.history)) G2.history = [];
  const nextId = G2.history.length > 0 ? (G2.history[G2.history.length - 1].id || G2.history.length) + 1 : 1;
  const snap = captureBoardSnapshot(G2.boardState);
  const tiles = captureTileSnapshot(G2);
  const entry = { id: nextId, text, tone };
  if (snap) entry.snap = snap;
  if (tiles) entry.tiles = tiles;
  G2.history.push(entry);
  if (G2.history.length > 150) {
    G2.history.splice(0, G2.history.length - 150);
  }
}
function ownerFromLoc(loc) {
  if (typeof loc !== "string") return null;
  const m = loc.match(/^p(\d+)_/);
  return m ? String(parseInt(m[1], 10) - 1) : null;
}
function formatMovePastClause(move) {
  if (!move || !move.type) return "";
  switch (move.type) {
    case "Advance":
      return "Advanced";
    case "Withdraw":
      return "Withdrew";
    case "Organize":
      return "Organized";
    case "Assist": {
      const target = ownerFromLoc(move.to);
      return target !== null ? `Assisted Player ${target}` : "Assisted";
    }
    case "Remove": {
      const target = ownerFromLoc(move.from);
      return target !== null ? `Removed Player ${target}` : "Removed";
    }
    case "Influence": {
      const target = ownerFromLoc(move.from) ?? ownerFromLoc(move.to);
      return target !== null ? `Influenced Player ${target}` : "Influenced";
    }
    default:
      return move.type;
  }
}
function formatMoveInfinitive(move) {
  if (!move || !move.type) return "move a piece";
  switch (move.type) {
    case "Advance":
      return "Advance";
    case "Withdraw":
      return "Withdraw";
    case "Organize":
      return "Organize";
    case "Assist": {
      const target = ownerFromLoc(move.to);
      return target !== null ? `Assist Player ${target}` : "Assist";
    }
    case "Remove": {
      const target = ownerFromLoc(move.from);
      return target !== null ? `Remove Player ${target}` : "Remove";
    }
    case "Influence": {
      const target = ownerFromLoc(move.from) ?? ownerFromLoc(move.to);
      return target !== null ? `Influence Player ${target}` : "Influence";
    }
    default:
      return move.type;
  }
}
function formatTurnMovesLog(moverId, moveActions = []) {
  const clauses = (moveActions || []).map(formatMovePastClause).filter(Boolean);
  if (clauses.length === 0) return "";
  return `Player ${moverId} ${clauses.join(" and ")}.`;
}
function createEmptyPlayerStats() {
  return {
    whistlesBlown: 0,
    challengesMade: 0,
    tilesPlayedToSelf: 0,
    bureaucracyFunding: []
  };
}
function recordPlayerStat(G2, playerID, key, delta = 1) {
  if (!G2 || playerID === void 0 || playerID === null) return;
  if (!G2.matchStats) G2.matchStats = {};
  const id = String(playerID);
  if (!G2.matchStats[id]) G2.matchStats[id] = createEmptyPlayerStats();
  G2.matchStats[id][key] = (G2.matchStats[id][key] || 0) + delta;
}
function recordBureaucracyFunding(G2) {
  if (!G2 || !G2.players) return;
  if (!G2.matchStats) G2.matchStats = {};
  for (const pId of Object.keys(G2.players)) {
    if (!G2.matchStats[pId]) G2.matchStats[pId] = createEmptyPlayerStats();
    G2.matchStats[pId].bureaucracyFunding.push(G2.players[pId]?.funding || 0);
  }
}

// src/domain/kgn.js
var PIECE_CODE = {
  Mark: "m",
  Heel: "h",
  Pawn: "p"
};
function formatKgnPlayer(playerId) {
  const idx = parseInt(playerId, 10);
  return Number.isInteger(idx) && idx >= 0 && idx < 26 ? String.fromCharCode(65 + idx) : String(playerId);
}
function formatKgnLoc(loc) {
  if (!loc) return "?";
  const p2 = parseLocation(loc);
  if (!p2) return String(loc);
  if (p2.type === "community") return "c";
  return `${formatKgnPlayer(p2.playerId)}${p2.index}`;
}
function formatKgnMove(move, boardBefore = null, boardAfter = null) {
  if (!move || !move.from || !move.to) return "";
  let fromStr = formatKgnLoc(move.from);
  if (fromStr === "c") {
    const pieceType = boardBefore?.[move.from]?.type || boardAfter?.[move.to]?.type || move.pieceType;
    if (PIECE_CODE[pieceType]) fromStr = PIECE_CODE[pieceType];
  }
  return `${fromStr}>${formatKgnLoc(move.to)}`;
}
function formatKgnMoves(moves = [], boardBefore = null, boardAfter = null) {
  const parts = (moves || []).map((m) => formatKgnMove(m, boardBefore, boardAfter)).filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "pass";
}
function formatKgnBureaucracyAction({ actionType, targetLoc, pieceType, subAction, boardBefore = null, boardAfter = null }) {
  if (actionType === "RESTORE_CRED") return "+1";
  if (actionType === "PROMOTE_SEAT" || actionType === "PROMOTE_ROSTRUM" || actionType === "PROMOTE_OFFICE") {
    const pCode = PIECE_CODE[pieceType] || pieceType || "?";
    return `${formatKgnLoc(targetLoc)}>${pCode}`;
  }
  if (subAction) return formatKgnMove(subAction, boardBefore, boardAfter);
  return String(actionType || "");
}
function pushKgnLine(G2, text, tone = "info", meta = null) {
  if (!G2 || !text) return null;
  if (!Array.isArray(G2.kgnLines)) G2.kgnLines = [];
  const nextId = G2.kgnLines.length > 0 ? (G2.kgnLines[G2.kgnLines.length - 1].id || G2.kgnLines.length) + 1 : 1;
  const entry = meta ? { id: nextId, text, tone, ...meta } : { id: nextId, text, tone };
  G2.kgnLines.push(entry);
  return entry;
}
function logKgnPhase(G2, phase) {
  if (!G2) return;
  if (phase === "campaign") {
    G2.kgnCampaignCount = (G2.kgnCampaignCount || 0) + 1;
  } else if (phase === "bureaucracy") {
    G2.kgnBureaucracyCount = (G2.kgnBureaucracyCount || 0) + 1;
  }
}
function logKgnCampaignPlay(G2, moverId, receiverId, moves = [], boardBefore = null) {
  if (!G2) return;
  G2.kgnTurnCount = (G2.kgnTurnCount || 0) + 1;
  const text = `${G2.kgnTurnCount}.${formatKgnPlayer(moverId)} ${formatKgnMoves(moves, boardBefore, G2.boardState)} @${formatKgnPlayer(receiverId)}`;
  pushKgnLine(G2, text, "play", { kgnKind: "turn", kgnReceiver: String(receiverId), kgnResolved: false });
}
function logKgnOutcome(G2, code, { challengerId = null, receiverId = null, tileId = null } = {}) {
  if (!G2) return;
  const tone = code === "Q" ? "accept" : code === "W" ? "warn" : "alert";
  let entry = null;
  if (Array.isArray(G2.kgnLines)) {
    for (let i2 = G2.kgnLines.length - 1; i2 >= 0; i2--) {
      if (G2.kgnLines[i2].kgnKind === "turn" && !G2.kgnLines[i2].kgnResolved) {
        entry = G2.kgnLines[i2];
        break;
      }
    }
  }
  if (entry) {
    if (code === "B") {
      entry.text = `${entry.text}!${tileId ? ` [${tileId}]` : ""}`;
    } else if (code !== "Q") {
      const mark = code === "W" ? "?" : "!";
      const actorPart = challengerId !== null && challengerId !== void 0 ? `${formatKgnPlayer(challengerId)}${mark}` : mark;
      const tilePart = tileId ? `[${tileId}]` : "";
      const suffix = [actorPart, tilePart].filter(Boolean).join(" ");
      if (suffix) entry.text = `${entry.text} ${suffix}`;
    }
    entry.tone = tone;
    entry.kgnResolved = true;
    return;
  }
  if (code !== "Q") {
    const mark = code === "W" ? "?" : "!";
    const actorId = code === "B" ? receiverId : challengerId;
    const actorPart = actorId !== null && actorId !== void 0 ? `${formatKgnPlayer(actorId)}${mark}` : mark;
    const tilePart = tileId ? `[${tileId}]` : "";
    const suffix = [actorPart, tilePart].filter(Boolean).join(" ");
    if (suffix) pushKgnLine(G2, suffix, tone);
  }
}
function logKgnSubLine(G2, text, tone = "info") {
  if (!G2 || !text) return;
  if (Array.isArray(G2.kgnLines) && G2.kgnLines.length > 0) {
    const last = G2.kgnLines[G2.kgnLines.length - 1];
    if (last.kgnKind === "turn" || last.kgnKind === "bureaucracy") {
      last.text = `${last.text} ${text}`;
      return;
    }
  }
  pushKgnLine(G2, text, tone);
}
function logKgnReward(G2, reward) {
  if (!G2 || !reward) return;
  const token = reward.startsWith("+") ? reward : `+${reward}`;
  logKgnSubLine(G2, token);
}
function findOrStartBureaucracyLine(G2, playerId) {
  const pTag = formatKgnPlayer(playerId);
  if (Array.isArray(G2.kgnLines) && G2.kgnLines.length > 0) {
    const last = G2.kgnLines[G2.kgnLines.length - 1];
    if (last.kgnKind === "bureaucracy" && last.kgnPlayer === String(playerId) && !last.kgnEnded) {
      return last;
    }
  }
  G2.kgnBureaucracyTurnNum = (G2.kgnBureaucracyTurnNum || 0) + 1;
  const initFund = G2.players?.[playerId]?.bureaucracyInitialFunding ?? G2.players?.[playerId]?.funding ?? 0;
  return pushKgnLine(G2, `$${G2.kgnBureaucracyTurnNum}.${pTag}(${initFund})`, "info", {
    kgnKind: "bureaucracy",
    kgnPlayer: String(playerId),
    kgnEnded: false
  });
}
function logKgnBureaucracyAction(G2, playerId, actionInfo) {
  if (!G2) return;
  const entry = findOrStartBureaucracyLine(G2, playerId);
  const token = formatKgnBureaucracyAction(actionInfo);
  if (!token) return;
  if (token === "+1" && / \+(\d+)$/.test(entry.text)) {
    entry.text = entry.text.replace(/ \+(\d+)$/, (_2, n2) => ` +${Number(n2) + 1}`);
  } else {
    entry.text = `${entry.text} ${token}`;
  }
}
function logKgnBureaucracyEnd(G2, playerId) {
  if (!G2) return;
  const entry = findOrStartBureaucracyLine(G2, playerId);
  entry.kgnEnded = true;
}
function logKgnResult(G2) {
  if (!G2 || !G2.winner) return;
  const resTag = G2.winner === "draw" ? "Draw" : formatKgnPlayer(G2.winner);
  if (Array.isArray(G2.kgnLines) && G2.kgnLines.length > 0) {
    const last = G2.kgnLines[G2.kgnLines.length - 1];
    if (!last.text.includes(" # ")) {
      last.text = `${last.text} # ${resTag}`;
      last.tone = "win";
      return;
    }
  }
  pushKgnLine(G2, `# ${resTag}`, "win");
}

// src/domain/phases/campaignResolution.js
function applyVictoryCheck(G2, tileId) {
  if (!G2 || !G2.players || tileId === "___") return;
  const prevWinner = G2.winner;
  const winners = Object.keys(G2.players).filter((p2) => checkVictory(G2.boardState, p2));
  if (winners.length > 1) G2.winner = "draw";
  else if (winners.length === 1) G2.winner = winners[0];
  if (G2.winner && G2.winner !== prevWinner) {
    appendGameLog(G2, G2.winner === "draw" ? "Match ended in a draw." : `Player ${G2.winner} won the game!`, "win");
    logKgnResult(G2);
  }
}
function resolvePlayToBank(G2) {
  if (!G2 || !G2.pendingPlay) return;
  const { moverId, receiverId, tileIdPlayed } = G2.pendingPlay;
  G2.players[receiverId].bank.push({ tileId: tileIdPlayed, faceDown: true });
  G2.nextMoverId = receiverId;
  G2.pendingPlay = null;
  G2.lastOutcomeNotice = {
    title: "Quiet is Kept!",
    type: "quiet",
    moverId,
    receiverId,
    tileIdPlayed,
    text: `Player ${receiverId} banked Player ${moverId}'s tile.`
  };
  appendGameLog(G2, "Quiet is Kept!", "accept");
  logKgnOutcome(G2, "Q");
  applyVictoryCheck(G2, tileIdPlayed);
}
function finishPendingPlayOrReward(G2) {
  const challengerId = G2.pendingPlay?.successfulChallengerId;
  const receiverId = G2.pendingPlay?.receiverId || G2.nextMoverId;
  const tileId = G2.pendingPlay?.reexecuteTileId || G2.pendingPlay?.tileIdPlayed;
  applyVictoryCheck(G2, tileId);
  if (challengerId && G2.players[challengerId]) {
    const hasFacedownTiles = (G2.players[challengerId].bank || []).some((t2) => t2.faceDown);
    if (hasFacedownTiles) {
      G2.pendingPlay.step = "challengerReward";
      return;
    } else {
      if (G2.players[challengerId].credibilityNotchesLost > 0) {
        G2.players[challengerId].credibilityNotchesLost--;
      }
      logKgnReward(G2, "1");
    }
  }
  G2.pendingPlay = null;
  if (receiverId !== void 0 && receiverId !== null) {
    G2.nextMoverId = receiverId;
  }
}
function findNextPlayerWithTiles(G2, startId) {
  const np = G2 && G2.numPlayers || 3;
  let targetId = String(startId ?? "0");
  let searchCount = 0;
  while (G2 && G2.players && G2.players[targetId] && (G2.players[targetId].hand || []).length === 0 && searchCount < np) {
    targetId = getNextPlayer(targetId, np);
    searchCount++;
  }
  return parseInt(targetId, 10);
}

// src/domain/supportRule.js
function formatSupportSpot(loc) {
  const p2 = parseLocation(loc);
  if (!p2) return loc;
  if (p2.type === "office") return "Office";
  if (p2.type === "rostrum") return `Rostrum ${p2.index}`;
  if (p2.type === "seat") return `Seat ${p2.index}`;
  return loc;
}
function hasWinningSetup(G2, tileId) {
  if (!G2 || !G2.players || tileId === "___") return false;
  return Object.keys(G2.players).some((p2) => checkVictory(G2.boardState, p2));
}
function queuePendingSupport(G2, options = {}) {
  if (G2.winner) return false;
  const tileId = options.tileId ?? G2.pendingPlay?.reexecuteTileId ?? G2.pendingPlay?.tileIdPlayed;
  const isBureaucracyEnd = options.phase === "bureaucracy" && G2.bureaucracyTurnIndex >= (G2.bureaucracyTurnOrder?.length ?? Infinity);
  if ((options.afterResolve || isBureaucracyEnd) && hasWinningSetup(G2, tileId)) {
    return false;
  }
  const unsupported = findUnsupportedPiece(G2.boardState, G2.numPlayers);
  if (!unsupported) return false;
  G2.pendingSupport = {
    ...unsupported,
    phase: options.phase || "campaign",
    afterResolve: options.afterResolve || null,
    returnToPlayerId: options.returnToPlayerId ?? null,
    tileId: options.tileId || null
  };
  return true;
}
function handleResolveSupportDrop({ G: G2, playerID, events }, toLoc) {
  const ps = G2?.pendingSupport;
  const pId = String(playerID);
  if (!ps || String(ps.ownerId) !== pId) return INVALID_MOVE;
  if (!ps.validDestinations.includes(toLoc)) return INVALID_MOVE;
  if (!G2.boardState[ps.from] || G2.boardState[toLoc] !== null) return INVALID_MOVE;
  G2.boardState[toLoc] = G2.boardState[ps.from];
  G2.boardState[ps.from] = null;
  appendGameLog(G2, `Player ${pId} moved unsupported piece to ${formatSupportSpot(toLoc)}.`, "info");
  logKgnSubLine(G2, `-${formatKgnLoc(ps.from)}>${formatKgnLoc(toLoc)}`);
  const nextUnsupported = findUnsupportedPiece(G2.boardState, G2.numPlayers);
  if (nextUnsupported) {
    G2.pendingSupport = {
      ...nextUnsupported,
      phase: ps.phase,
      afterResolve: ps.afterResolve,
      returnToPlayerId: ps.returnToPlayerId,
      tileId: ps.tileId
    };
    if (String(nextUnsupported.ownerId) !== pId) {
      events.endTurn();
    }
    return;
  }
  G2.pendingSupport = null;
  if (ps.afterResolve === "resolvePlayToBank") {
    resolvePlayToBank(G2);
  } else if (ps.afterResolve === "finishPendingPlayOrReward") {
    finishPendingPlayOrReward(G2);
  } else if (ps.afterResolve === "finishChallengerReward") {
    const receiverId = G2.pendingPlay?.receiverId;
    G2.pendingPlay = null;
    if (receiverId !== void 0 && receiverId !== null) G2.nextMoverId = receiverId;
    applyVictoryCheck(G2, ps.tileId);
  } else if (ps.afterResolve === "victoryCheck") {
    applyVictoryCheck(G2, ps.tileId);
  }
  if (ps.phase === "bureaucracy") {
    if (ps.returnToPlayerId === null || String(ps.returnToPlayerId) !== pId) {
      events.endTurn();
    }
  } else {
    events.endTurn();
  }
}

// src/domain/bureaucracy.js
function selectBestBankTilesToPay(facedownBankTiles, cost) {
  if (!facedownBankTiles || facedownBankTiles.length === 0 || cost <= 0) return [];
  let bestSubset = null;
  let bestFundingSum = Infinity;
  let bestTileCount = Infinity;
  const n2 = facedownBankTiles.length;
  const numSubsets = 1 << n2;
  for (let i2 = 1; i2 < numSubsets; i2++) {
    const subset = [];
    let sum = 0;
    for (let j2 = 0; j2 < n2; j2++) {
      if ((i2 & 1 << j2) !== 0) {
        subset.push(facedownBankTiles[j2]);
        sum += TILES[facedownBankTiles[j2].tileId]?.funding || 0;
      }
    }
    if (sum >= cost) {
      const isBetter = sum < bestFundingSum || sum === bestFundingSum && subset.length < bestTileCount;
      if (isBetter) {
        bestFundingSum = sum;
        bestTileCount = subset.length;
        bestSubset = subset;
      }
    }
  }
  return bestSubset || [];
}
var COMMUNITY_COUNT_KEY = {
  [PIECE_TYPES.MARK]: "marks",
  [PIECE_TYPES.HEEL]: "heels",
  [PIECE_TYPES.PAWN]: "pawns"
};
function getPromotionTargetType(pieceType, community, playerHasPawn) {
  if (pieceType === PIECE_TYPES.MARK) {
    if ((community?.heels || 0) > 0) return PIECE_TYPES.HEEL;
    if ((community?.pawns || 0) > 0 && !playerHasPawn) return PIECE_TYPES.PAWN;
  } else if (pieceType === PIECE_TYPES.HEEL) {
    if ((community?.pawns || 0) > 0 && !playerHasPawn) return PIECE_TYPES.PAWN;
  }
  return null;
}
function promoteSwapInState(G2, targetLoc, targetType, higherType) {
  const commKey = Object.keys(G2.boardState).find(
    (k2) => k2.startsWith("community_") && G2.boardState[k2]?.type === higherType
  );
  if (!commKey) return false;
  const targetPiece = G2.boardState[targetLoc];
  const commPiece = G2.boardState[commKey];
  G2.boardState[targetLoc] = commPiece;
  G2.boardState[commKey] = targetPiece;
  const returnKey = COMMUNITY_COUNT_KEY[targetType];
  const takeKey = COMMUNITY_COUNT_KEY[higherType];
  if (returnKey) G2.community[returnKey] = (G2.community[returnKey] || 0) + 1;
  if (takeKey) G2.community[takeKey] = Math.max(0, (G2.community[takeKey] || 0) - 1);
  return true;
}
function getBureaucracyActionCost(prices, actionType) {
  if (!prices) return 0;
  return prices[actionType] || 0;
}
function logBureaucracyAction(G2, pId, { actionType, targetLoc, subAction, cost, preBoard, postBoard, pieceType }) {
  const resolvedPieceType = pieceType ?? G2.boardState[targetLoc]?.type;
  logKgnBureaucracyAction(G2, pId, {
    actionType,
    targetLoc,
    pieceType: resolvedPieceType,
    subAction,
    boardBefore: preBoard,
    boardAfter: postBoard || G2.boardState
  });
  if (actionType === "RESTORE_CRED") {
    appendGameLog(G2, `Player ${pId} spent K${cost} to restore credibility.`, "info");
  } else if (actionType === "PROMOTE_SEAT" || actionType === "PROMOTE_ROSTRUM" || actionType === "PROMOTE_OFFICE") {
    const spotWord = actionType === "PROMOTE_SEAT" ? "seat" : actionType === "PROMOTE_ROSTRUM" ? "rostrum" : "office";
    appendGameLog(G2, `Player ${pId} spent K${cost} to Promote to ${resolvedPieceType || "piece"} in ${spotWord}.`, "info");
  } else if (subAction) {
    appendGameLog(G2, `Player ${pId} spent K${cost} to ${formatMoveInfinitive(subAction)}.`, "info");
  }
}
function initBureaucracy(G2) {
  if (!G2 || !G2.players) return;
  Object.keys(G2.players).forEach((pId) => {
    const funding = G2.players[pId].bank ? G2.players[pId].bank.reduce((sum, item) => {
      if (item.faceDown) {
        return sum + (TILES[item.tileId]?.funding || 0);
      }
      return sum;
    }, 0) : 0;
    G2.players[pId].funding = funding;
    G2.players[pId].bureaucracyInitialFunding = funding;
  });
  const order = Object.keys(G2.players).sort((a2, b2) => {
    if (G2.players[b2].funding !== G2.players[a2].funding) {
      return G2.players[b2].funding - G2.players[a2].funding;
    }
    const pawnA = Object.keys(G2.boardState).some((k2) => k2.startsWith(`p${parseInt(a2, 10) + 1}_`) && G2.boardState[k2]?.type === "Pawn");
    const pawnB = Object.keys(G2.boardState).some((k2) => k2.startsWith(`p${parseInt(b2, 10) + 1}_`) && G2.boardState[k2]?.type === "Pawn");
    if (pawnA !== pawnB) return pawnB ? 1 : -1;
    const countHeels = (id) => Object.keys(G2.boardState).filter((k2) => k2.startsWith(`p${parseInt(id, 10) + 1}_`) && G2.boardState[k2]?.type === "Heel").length;
    if (countHeels(b2) !== countHeels(a2)) return countHeels(b2) - countHeels(a2);
    const countMarks = (id) => Object.keys(G2.boardState).filter((k2) => k2.startsWith(`p${parseInt(id, 10) + 1}_`) && G2.boardState[k2]?.type === "Mark").length;
    if (countMarks(b2) !== countMarks(a2)) return countMarks(b2) - countMarks(a2);
    return G2.players[a2].credibilityNotchesLost - G2.players[b2].credibilityNotchesLost;
  });
  G2.bureaucracyTurnOrder = order;
  G2.bureaucracyTurnIndex = 0;
  G2.lastBureaucracyReplay = null;
}
function cleanupBureaucracy(G2) {
  if (!G2 || !G2.players) return;
  delete G2.bureaucracyTurnOrder;
  delete G2.bureaucracyTurnIndex;
  delete G2.lastBureaucracyReplay;
  G2.lastOutcomeNotice = null;
  Object.keys(G2.players).forEach((pId) => {
    delete G2.players[pId].bureaucracyInitialFunding;
    if (G2.players[pId].bank) {
      G2.players[pId].hand = G2.players[pId].bank.map((b2) => b2.tileId);
      G2.players[pId].bank = [];
    }
  });
  G2.nextMoverId = Object.keys(G2.players).find((pId) => G2.players[pId].hand?.includes("^0+")) ?? "0";
  const prevWinner = G2.winner;
  const winners = Object.keys(G2.players).filter((pId) => checkVictory(G2.boardState, pId));
  if (winners.length > 1) G2.winner = "draw";
  else if (winners.length === 1) G2.winner = winners[0];
  if (G2.winner && G2.winner !== prevWinner) logKgnResult(G2);
}
function applyChallengerBureaucracyAction(G2, pId, { actionType, targetLoc, subAction }) {
  const player = G2.players[pId];
  const facedownTiles = (player?.bank || []).filter((t2) => t2.faceDown);
  const prices = BUREAUCRACY_PRICES[G2.numPlayers] || BUREAUCRACY_PRICES[3];
  let cost = 0;
  if (actionType === "RESTORE_CRED") cost = prices.RESTORE_CRED;
  else if (actionType === "PROMOTE_SEAT") cost = prices.PROMOTE_SEAT;
  else if (actionType === "PROMOTE_ROSTRUM") cost = prices.PROMOTE_ROSTRUM;
  else if (actionType === "PROMOTE_OFFICE") cost = prices.PROMOTE_OFFICE;
  else if (actionType === "BASIC_ACTION") cost = prices.BASIC_ACTION;
  else if (actionType === "EXTRA_ACTION") cost = prices.EXTRA_ACTION;
  const tilesToPay = selectBestBankTilesToPay(facedownTiles, cost);
  if (tilesToPay.length === 0) return false;
  const preBoard = { ...G2.boardState };
  const success = executeBureaucracyActionPayload(G2, pId, { actionType, targetLoc, subAction });
  if (!success) return false;
  tilesToPay.forEach((t2) => {
    t2.faceDown = false;
  });
  const actionStr = formatKgnBureaucracyAction({
    actionType,
    targetLoc,
    pieceType: G2.boardState[targetLoc]?.type,
    subAction,
    boardBefore: preBoard,
    boardAfter: G2.boardState
  });
  logKgnReward(G2, actionStr);
  if (actionType === "RESTORE_CRED") {
    appendGameLog(G2, `Player ${pId} spent K${cost} to restore credibility.`, "info");
  } else if (actionType === "PROMOTE_SEAT" || actionType === "PROMOTE_ROSTRUM" || actionType === "PROMOTE_OFFICE") {
    const pieceType = G2.boardState[targetLoc]?.type || "piece";
    const spotWord = actionType === "PROMOTE_SEAT" ? "seat" : actionType === "PROMOTE_ROSTRUM" ? "rostrum" : "office";
    appendGameLog(G2, `Player ${pId} spent K${cost} to Promote to ${pieceType} in ${spotWord}.`, "info");
  } else if (subAction) {
    appendGameLog(G2, `Player ${pId} spent K${cost} to ${formatMoveInfinitive(subAction)}.`, "info");
  }
  return true;
}
function executeBureaucracyActionPayload(G2, pId, { actionType, targetLoc, subAction }) {
  const prices = BUREAUCRACY_PRICES[G2.numPlayers] || BUREAUCRACY_PRICES[3];
  const player = G2.players[pId];
  if (!player) return false;
  const playerHasPawn = Object.keys(G2.boardState).some((k2) => k2.startsWith(`p${parseInt(pId, 10) + 1}_`) && G2.boardState[k2]?.type === PIECE_TYPES.PAWN);
  if (actionType === "RESTORE_CRED") {
    if (player.credibilityNotchesLost === 0) return false;
    player.credibilityNotchesLost--;
    return true;
  }
  if (actionType === "PROMOTE_SEAT" || actionType === "PROMOTE_ROSTRUM" || actionType === "PROMOTE_OFFICE") {
    const piece = G2.boardState[targetLoc];
    if (!piece) return false;
    const higherType = getPromotionTargetType(piece.type, G2.community, playerHasPawn);
    if (!higherType) return false;
    return promoteSwapInState(G2, targetLoc, piece.type, higherType);
  }
  if (actionType === "BASIC_ACTION" || actionType === "EXTRA_ACTION") {
    if (!subAction || !subAction.type || !subAction.from || !subAction.to) return false;
    const isBasic = actionType === "BASIC_ACTION";
    const allowedTypes = isBasic ? ["Advance", "Withdraw", "Organize"] : ["Assist", "Remove", "Influence"];
    if (!allowedTypes.includes(subAction.type)) return false;
    const val = validateSingleMove(subAction, pId, G2.boardState, G2.community, G2.numPlayers);
    if (!val.valid) return false;
    applyMoveToState(subAction, G2.boardState, G2.community);
    return true;
  }
  return false;
}
function createBureaucracyPhase() {
  return {
    onBegin: ({ G: G2 }) => {
      initBureaucracy(G2);
      recordBureaucracyFunding(G2);
      appendGameLog(G2, "BUREAUCRACY", "phase");
      logKgnPhase(G2, "bureaucracy");
    },
    turn: {
      order: {
        first: ({ G: G2 }) => G2 && G2.bureaucracyTurnOrder && G2.bureaucracyTurnOrder.length > 0 ? parseInt(G2.bureaucracyTurnOrder[0], 10) : 0,
        next: ({ G: G2 }) => {
          if (G2 && G2.pendingSupport) return parseInt(G2.pendingSupport.ownerId, 10);
          if (!G2 || !G2.bureaucracyTurnOrder || G2.bureaucracyTurnIndex === void 0) return void 0;
          if (G2.bureaucracyTurnIndex < G2.bureaucracyTurnOrder.length) {
            return parseInt(G2.bureaucracyTurnOrder[G2.bureaucracyTurnIndex], 10);
          }
          return void 0;
        }
      }
    },
    moves: {
      loadSaveState: handleLoadSaveState,
      resolveSupportDrop: handleResolveSupportDrop,
      buyBureaucracyAction: ({ G: G2, ctx, playerID, events }, { actionType, targetLoc, subAction }) => {
        if (G2.pendingSupport) return INVALID_MOVE;
        const pId = String(playerID);
        const prices = BUREAUCRACY_PRICES[G2.numPlayers] || BUREAUCRACY_PRICES[3];
        const player = G2.players[pId];
        const cost = getBureaucracyActionCost(prices, actionType);
        if (cost === 0 || player.funding < cost) return INVALID_MOVE;
        const preBoard = JSON.parse(JSON.stringify(G2.boardState));
        const success = executeBureaucracyActionPayload(G2, pId, { actionType, targetLoc, subAction });
        if (!success) return INVALID_MOVE;
        player.funding -= cost;
        logBureaucracyAction(G2, pId, { actionType, targetLoc, subAction, cost, preBoard });
        if (subAction) {
          G2.lastBureaucracyReplay = {
            seq: (G2.lastBureaucracyReplay?.seq || 0) + 1,
            playerId: pId,
            movesMade: [subAction],
            backupBoard: preBoard
          };
        }
        if (queuePendingSupport(G2, { phase: "bureaucracy", returnToPlayerId: pId })) {
          if (String(G2.pendingSupport.ownerId) !== pId) {
            events.endTurn();
          }
        }
      },
      submitBureaucracyTurn: ({ G: G2, playerID, events }, actions = []) => {
        if (G2.pendingSupport || !Array.isArray(actions)) return INVALID_MOVE;
        const pId = String(playerID);
        const prices = BUREAUCRACY_PRICES[G2.numPlayers] || BUREAUCRACY_PRICES[3];
        const player = G2.players[pId];
        if (!player) return INVALID_MOVE;
        const preTurnBoard = JSON.parse(JSON.stringify(G2.boardState));
        const preTurnCommunity = JSON.parse(JSON.stringify(G2.community));
        const preTurnFunding = player.funding;
        const preTurnCred = player.credibilityNotchesLost;
        const appliedLogs = [];
        const movesMade = [];
        for (const act of actions) {
          const { actionType, targetLoc, subAction } = act || {};
          const cost = getBureaucracyActionCost(prices, actionType);
          const preBoard = JSON.parse(JSON.stringify(G2.boardState));
          if (cost === 0 || player.funding < cost || !executeBureaucracyActionPayload(G2, pId, { actionType, targetLoc, subAction })) {
            G2.boardState = preTurnBoard;
            G2.community = preTurnCommunity;
            player.funding = preTurnFunding;
            player.credibilityNotchesLost = preTurnCred;
            return INVALID_MOVE;
          }
          player.funding -= cost;
          appliedLogs.push({
            actionType,
            targetLoc,
            subAction,
            cost,
            preBoard,
            postBoard: JSON.parse(JSON.stringify(G2.boardState)),
            pieceType: G2.boardState[targetLoc]?.type
          });
          if (subAction) movesMade.push(subAction);
        }
        for (const item of appliedLogs) {
          logBureaucracyAction(G2, pId, item);
        }
        if (movesMade.length > 0) {
          G2.lastBureaucracyReplay = {
            seq: (G2.lastBureaucracyReplay?.seq || 0) + 1,
            playerId: pId,
            movesMade,
            backupBoard: preTurnBoard
          };
        }
        appendGameLog(G2, `Player ${pId} ended their Bureaucracy turn.`, "info");
        logKgnBureaucracyEnd(G2, pId);
        G2.bureaucracyTurnIndex = (G2.bureaucracyTurnIndex || 0) + 1;
        queuePendingSupport(G2, { phase: "bureaucracy", returnToPlayerId: null });
        events.endTurn();
      },
      endBureaucracyTurn: ({ G: G2, playerID, events }) => {
        if (G2?.pendingSupport) return INVALID_MOVE;
        if (G2) {
          if (playerID !== void 0 && playerID !== null) {
            appendGameLog(G2, `Player ${playerID} ended their Bureaucracy turn.`, "info");
            logKgnBureaucracyEnd(G2, playerID);
          }
          G2.bureaucracyTurnIndex = (G2.bureaucracyTurnIndex || 0) + 1;
        }
        events.endTurn();
      }
    },
    endIf: ({ G: G2 }) => {
      if (!G2 || G2.pendingSupport || G2.bureaucracyTurnIndex === void 0 || !G2.bureaucracyTurnOrder) return false;
      return G2.bureaucracyTurnIndex >= G2.bureaucracyTurnOrder.length;
    },
    next: ({ G: G2 }) => {
      if (G2 && G2.winner) return void 0;
      return "campaign";
    },
    onEnd: ({ G: G2 }) => {
      cleanupBureaucracy(G2);
    }
  };
}

// src/domain/phases/campaignPhase.js
function finalizeCampaignPlay(G2, moverId, tileId, receiverId, moveActions, backupBoard, backupCommunity, alreadyAnimatedLive = false) {
  const playType = classifyPlay(moveActions, tileId, moverId, backupBoard, backupCommunity, G2.numPlayers);
  G2.nextMoverId = receiverId;
  G2.pendingPlay = {
    moverId,
    receiverId,
    tileIdPlayed: tileId,
    movesMade: moveActions,
    playType,
    backupBoard,
    backupCommunity,
    moverStartCredNotches: G2.players[moverId].credibilityNotchesLost,
    step: "receipt",
    challengesPassed: [],
    ...alreadyAnimatedLive ? { alreadyAnimatedLive: true } : {}
  };
  G2.lastOutcomeNotice = null;
  if (receiverId === moverId) {
    recordPlayerStat(G2, moverId, "tilesPlayedToSelf");
  }
  const movesLog = formatTurnMovesLog(moverId, moveActions);
  if (movesLog) appendGameLog(G2, movesLog, "info");
  appendGameLog(G2, `Player ${moverId} played a tile to Player ${receiverId}.`, "play");
  logKgnCampaignPlay(G2, moverId, receiverId, moveActions, backupBoard);
  if (receiverId === moverId || G2.players[receiverId].credibilityNotchesLost >= 3) {
    if (getOrderedChallengers(G2).length === 0) {
      resolvePlayToBank(G2);
      queuePendingSupport(G2, { phase: "campaign", afterResolve: "victoryCheck", tileId });
    } else {
      G2.pendingPlay.step = "challenge";
    }
  }
}
function createCampaignPhase() {
  return {
    onBegin: ({ G: G2 }) => {
      if (!G2 || !G2.players) return;
      G2.liveTurn = null;
      G2.lastOutcomeNotice = null;
      appendGameLog(G2, "CAMPAIGN", "phase");
      logKgnPhase(G2, "campaign");
      if (G2.nextMoverId === void 0 || G2.nextMoverId === null) {
        let startP = "0";
        Object.keys(G2.players).forEach((pId) => {
          if (G2.players[pId].hand && G2.players[pId].hand.includes("^0+")) startP = pId;
        });
        G2.nextMoverId = startP;
      }
    },
    turn: {
      order: {
        first: ({ G: G2 }) => {
          if (!G2 || !G2.players) return 0;
          if (G2.nextMoverId !== void 0 && G2.nextMoverId !== null) {
            return findNextPlayerWithTiles(G2, G2.nextMoverId);
          }
          let startP = "0";
          Object.keys(G2.players).forEach((pId) => {
            if (G2.players[pId].hand && G2.players[pId].hand.includes("^0+")) startP = pId;
          });
          return findNextPlayerWithTiles(G2, startP);
        },
        next: ({ G: G2, ctx }) => {
          if (G2 && G2.pendingSupport) {
            return parseInt(G2.pendingSupport.ownerId, 10);
          }
          if (G2 && G2.pendingPlay) {
            if (G2.pendingPlay.step === "receipt") {
              return parseInt(G2.pendingPlay.receiverId, 10);
            }
            if (G2.pendingPlay.step === "challenge") {
              const eligibleChallengers = getOrderedChallengers(G2);
              const remaining = eligibleChallengers.filter(
                (id) => !G2.pendingPlay.challengesPassed.includes(id)
              );
              if (remaining.length > 0) {
                return parseInt(remaining[0], 10);
              }
              return parseInt(G2.pendingPlay.receiverId, 10);
            }
            if (G2.pendingPlay.step === "reexecute" || G2.pendingPlay.step === "penaltyWithdraw") {
              return parseInt(G2.pendingPlay.moverId, 10);
            }
            if (G2.pendingPlay.step === "receiverReward" || G2.pendingPlay.step === "freeAdvance") {
              return parseInt(G2.pendingPlay.receiverId, 10);
            }
            if (G2.pendingPlay.step === "challengerReward") {
              return parseInt(G2.pendingPlay.successfulChallengerId, 10);
            }
            if (G2.pendingPlay.nextMoverId !== void 0) {
              return parseInt(G2.pendingPlay.nextMoverId, 10);
            }
          }
          const targetId = G2 && G2.nextMoverId !== void 0 && G2.nextMoverId !== null ? String(G2.nextMoverId) : String(ctx.currentPlayer);
          return findNextPlayerWithTiles(G2, targetId);
        }
      }
    },
    moves: {
      loadSaveState: handleLoadSaveState,
      resolveSupportDrop: handleResolveSupportDrop,
      submitTurnMovesAndTile: ({ G: G2, ctx, playerID, events }, payload) => {
        if (G2.pendingSupport) return INVALID_MOVE;
        const parsed = TurnSubmissionSchema.safeParse(payload);
        if (!parsed.success) {
          console.warn("[submitTurnMovesAndTile] Invalid payload schema:", parsed.error);
          return INVALID_MOVE;
        }
        const moverId = String(playerID);
        const { tileId, receiverId, moves: moveActions } = parsed.data;
        if (!G2.players[moverId] || !G2.players[moverId].hand.includes(tileId)) {
          console.warn(`[submitTurnMovesAndTile] Tile ${tileId} not in player ${moverId} hand:`, G2.players[moverId]?.hand);
          return INVALID_MOVE;
        }
        const validReceivers = getValidReceivers(G2, moverId);
        if (!validReceivers.includes(receiverId)) {
          console.warn(`[submitTurnMovesAndTile] Receiver ${receiverId} is not a valid receiver:`, validReceivers);
          return INVALID_MOVE;
        }
        const val = validateMoveCombination(moveActions, moverId, G2.boardState, G2.community, G2.numPlayers);
        if (!val.valid) {
          console.warn("[submitTurnMovesAndTile] Move combination validation failed:", val.reason);
          return INVALID_MOVE;
        }
        const backupBoard = JSON.parse(JSON.stringify(G2.boardState));
        const backupCommunity = JSON.parse(JSON.stringify(G2.community));
        moveActions.forEach((m) => applyMoveToState(m, G2.boardState, G2.community));
        G2.players[moverId].hand = G2.players[moverId].hand.filter((t2) => t2 !== tileId);
        G2.liveTurn = null;
        finalizeCampaignPlay(G2, moverId, tileId, receiverId, moveActions, backupBoard, backupCommunity, false);
        events.endTurn();
      },
      commitExpertMove: ({ G: G2, playerID }, moveAction) => {
        if (!G2.expertMode || G2.pendingSupport || G2.pendingPlay || !moveAction) return INVALID_MOVE;
        const moverId = String(playerID);
        if (!G2.liveTurn) {
          G2.liveTurn = {
            moverId,
            backupBoard: JSON.parse(JSON.stringify(G2.boardState)),
            backupCommunity: JSON.parse(JSON.stringify(G2.community)),
            moves: [],
            tileId: null,
            receiverId: null
          };
        }
        if (G2.liveTurn.moverId !== moverId || G2.liveTurn.moves.length >= 2) return INVALID_MOVE;
        const nextMoves = [...G2.liveTurn.moves, moveAction];
        const val = validateMoveCombination(nextMoves, moverId, G2.liveTurn.backupBoard, G2.liveTurn.backupCommunity, G2.numPlayers);
        if (!val.valid) return INVALID_MOVE;
        applyMoveToState(moveAction, G2.boardState, G2.community);
        G2.liveTurn.moves.push(moveAction);
      },
      commitExpertTileDrop: ({ G: G2, playerID, events }, { tileId, receiverId } = {}) => {
        if (!G2.expertMode || G2.pendingSupport || G2.pendingPlay || !tileId || !receiverId) return INVALID_MOVE;
        const moverId = String(playerID);
        const targetReceiver = String(receiverId);
        if (G2.liveTurn && G2.liveTurn.moverId !== moverId) return INVALID_MOVE;
        if (!G2.players[moverId] || !G2.players[moverId].hand.includes(tileId)) return INVALID_MOVE;
        if (!getValidReceivers(G2, moverId).includes(targetReceiver)) return INVALID_MOVE;
        const movesMade = G2.liveTurn ? G2.liveTurn.moves : [];
        const backupBoard = G2.liveTurn ? G2.liveTurn.backupBoard : JSON.parse(JSON.stringify(G2.boardState));
        const backupCommunity = G2.liveTurn ? G2.liveTurn.backupCommunity : JSON.parse(JSON.stringify(G2.community));
        G2.players[moverId].hand = G2.players[moverId].hand.filter((t2) => t2 !== tileId);
        G2.liveTurn = null;
        finalizeCampaignPlay(G2, moverId, tileId, targetReceiver, movesMade, backupBoard, backupCommunity, true);
        events.endTurn();
      },
      acceptTile: ({ G: G2, ctx, playerID, events }) => {
        const pId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "receipt" || G2.pendingPlay.receiverId !== pId) {
          return INVALID_MOVE;
        }
        const eligibleChallengers = getOrderedChallengers(G2);
        const tileId = G2.pendingPlay.tileIdPlayed;
        appendGameLog(G2, `Player ${pId} accepted Player ${G2.pendingPlay.moverId}'s tile.`, "info");
        if (eligibleChallengers.length === 0) {
          resolvePlayToBank(G2);
          queuePendingSupport(G2, { phase: "campaign", afterResolve: "victoryCheck", tileId });
        } else {
          G2.pendingPlay.step = "challenge";
        }
        events.endTurn();
      },
      rejectTile: ({ G: G2, ctx, playerID, events }) => {
        const pId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "receipt" || G2.pendingPlay.receiverId !== pId) {
          return INVALID_MOVE;
        }
        if (G2.pendingPlay.playType === "Honest") {
          return INVALID_MOVE;
        }
        const { moverId, receiverId, tileIdPlayed, playType, backupBoard, backupCommunity } = G2.pendingPlay;
        G2.nextMoverId = receiverId;
        if (playType === "Dishonest" || playType === "Illegal") {
          G2.boardState = backupBoard;
          G2.community = backupCommunity;
          if (G2.players[moverId].credibilityNotchesLost < 3) {
            G2.players[moverId].credibilityNotchesLost++;
          } else {
            G2.players[moverId].pendingPenaltyWithdraw = true;
          }
          G2.players[receiverId].bank.push({ tileId: tileIdPlayed, faceDown: false });
          G2.pendingPlay.whistleblownByReceiver = true;
          G2.pendingPlay.reexecuteTileId = tileIdPlayed;
          G2.pendingPlay.nextMoverId = receiverId;
          G2.pendingPlay.step = "reexecute";
          G2.lastOutcomeNotice = {
            title: "\u{1F6A8} Whistle Blown! (Play Rejected)",
            type: "reject",
            moverId,
            receiverId,
            tileIdPlayed,
            text: `Player ${receiverId} exposed Player ${moverId}'s dishonest play with Tile ${tileIdPlayed}! Board moves were reset.`
          };
          recordPlayerStat(G2, receiverId, "whistlesBlown");
          appendGameLog(G2, `Whistle Blown! Player ${receiverId} exposed Player ${moverId}.`, "alert");
          logKgnOutcome(G2, "B", { receiverId: pId, tileId: tileIdPlayed });
        } else {
          G2.players[receiverId].bank.push({ tileId: tileIdPlayed, faceDown: true });
          G2.pendingPlay = null;
          G2.lastOutcomeNotice = {
            title: "\u2705 Play Accepted",
            type: "honest",
            moverId,
            receiverId,
            tileIdPlayed,
            text: `Receiver Player ${receiverId} inspected Player ${moverId}'s play and it was HONEST!`
          };
          applyVictoryCheck(G2, tileIdPlayed);
        }
        events.endTurn();
      },
      challengeTile: {
        client: false,
        move: ({ G: G2, ctx, playerID, events }) => {
          const pId = String(playerID);
          if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "challenge") return INVALID_MOVE;
          if (G2.players[pId].credibilityNotchesLost >= 3) return INVALID_MOVE;
          const eligibleChallengers = getOrderedChallengers(G2);
          const remaining = eligibleChallengers.filter(
            (id) => !G2.pendingPlay.challengesPassed.includes(id)
          );
          if (remaining.length === 0 || remaining[0] !== pId) return INVALID_MOVE;
          const challengerId = pId;
          recordPlayerStat(G2, challengerId, "challengesMade");
          const { moverId, receiverId, tileIdPlayed, playType, backupBoard, backupCommunity, moverStartCredNotches } = G2.pendingPlay;
          G2.nextMoverId = receiverId;
          if (playType === "Dishonest" || playType === "Illegal") {
            G2.boardState = backupBoard;
            G2.community = backupCommunity;
            const isSelfPlay = String(receiverId) === String(moverId);
            const receiverKeepsFunding = isSelfPlay || (G2.players[receiverId]?.credibilityNotchesLost || 0) >= 3;
            if (G2.players[moverId].credibilityNotchesLost < 3) {
              G2.players[moverId].credibilityNotchesLost++;
            } else {
              G2.players[moverId].pendingPenaltyWithdraw = true;
            }
            G2.pendingPlay.successfulChallengerId = challengerId;
            if (!isSelfPlay && G2.players[receiverId].credibilityNotchesLost < 3) {
              G2.players[receiverId].credibilityNotchesLost++;
            }
            G2.players[receiverId].bank.push({ tileId: tileIdPlayed, faceDown: receiverKeepsFunding });
            G2.pendingPlay.reexecuteTileId = tileIdPlayed;
            G2.pendingPlay.nextMoverId = receiverId;
            G2.pendingPlay.step = "reexecute";
            G2.lastOutcomeNotice = {
              title: "\u{1F525} Challenge Succeeded! (Smoking Gun)",
              type: "challengeSuccess",
              challengerId,
              moverId,
              receiverId,
              tileIdPlayed,
              text: `Challenger Player ${challengerId} exposed Player ${moverId}'s dishonest play! Player ${moverId} lost 1 credibility notch and board moves were reset.`
            };
            appendGameLog(G2, `Smoking Gun! Player ${challengerId} exposed Player ${moverId}.`, "alert");
            logKgnOutcome(G2, "G", { challengerId, tileId: tileIdPlayed });
          } else {
            if (moverStartCredNotches < 3 && G2.players[moverId].credibilityNotchesLost > 0) {
              G2.players[moverId].credibilityNotchesLost--;
            }
            if (G2.players[challengerId].credibilityNotchesLost < 3) {
              G2.players[challengerId].credibilityNotchesLost++;
            }
            G2.players[receiverId].bank.push({ tileId: tileIdPlayed, faceDown: true });
            G2.pendingPlay = null;
            G2.lastOutcomeNotice = {
              title: "\u274C Challenge Failed! (Witch Hunt)",
              type: "challengeFailed",
              challengerId,
              moverId,
              receiverId,
              tileIdPlayed,
              text: `Player ${challengerId} challenged Player ${moverId}, but the play with Tile ${tileIdPlayed} was HONEST! Player ${challengerId} lost 1 credibility notch.`
            };
            appendGameLog(G2, `Witch Hunt! Player ${challengerId} challenged an honest play.`, "warn");
            logKgnOutcome(G2, "W", { challengerId, tileId: tileIdPlayed });
            if (!queuePendingSupport(G2, { phase: "campaign", afterResolve: "victoryCheck", tileId: tileIdPlayed })) {
              applyVictoryCheck(G2, tileIdPlayed);
            }
          }
          events.endTurn();
        }
      },
      passChallenge: {
        client: false,
        move: ({ G: G2, ctx, playerID, events }) => {
          const pId = String(playerID);
          if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "challenge") return INVALID_MOVE;
          const eligibleChallengers = getOrderedChallengers(G2);
          const remaining = eligibleChallengers.filter(
            (id) => !G2.pendingPlay.challengesPassed.includes(id)
          );
          if (remaining.length === 0 || remaining[0] !== pId) return INVALID_MOVE;
          const tileId = G2.pendingPlay.tileIdPlayed;
          G2.pendingPlay.challengesPassed.push(pId);
          appendGameLog(G2, `Player ${pId} passed on challenging.`, "info");
          if (G2.pendingPlay.challengesPassed.length >= eligibleChallengers.length) {
            resolvePlayToBank(G2);
            queuePendingSupport(G2, { phase: "campaign", afterResolve: "victoryCheck", tileId });
          }
          events.endTurn();
        }
      },
      reexecuteHonestly: ({ G: G2, ctx, playerID, events }, payload) => {
        const moverId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "reexecute" || G2.pendingPlay.moverId !== moverId) return INVALID_MOVE;
        const moveActions = payload;
        const tileId = G2.pendingPlay.reexecuteTileId;
        const val = validateMoveCombination(moveActions, moverId, G2.boardState, G2.community, G2.numPlayers);
        if (!val.valid) return INVALID_MOVE;
        const playType = classifyPlay(moveActions, tileId, moverId, G2.boardState, G2.community, G2.numPlayers);
        if (playType !== "Honest") return INVALID_MOVE;
        const preReexecBoard = { ...G2.boardState };
        moveActions.forEach((m) => applyMoveToState(m, G2.boardState, G2.community));
        const reexecLog = formatTurnMovesLog(moverId, moveActions);
        appendGameLog(G2, reexecLog || `Player ${moverId} re-executed honestly.`, "info");
        logKgnSubLine(G2, formatKgnMoves(moveActions, preReexecBoard, G2.boardState));
        if (G2.players[moverId].pendingPenaltyWithdraw) {
          G2.pendingPlay.step = "penaltyWithdraw";
          queuePendingSupport(G2, { phase: "campaign" });
        } else if (G2.pendingPlay.whistleblownByReceiver) {
          G2.pendingPlay.step = "receiverReward";
          queuePendingSupport(G2, { phase: "campaign" });
        } else if (!queuePendingSupport(G2, { phase: "campaign", afterResolve: "finishPendingPlayOrReward" })) {
          finishPendingPlayOrReward(G2);
        }
        events.endTurn();
      },
      executePenaltyWithdraw: ({ G: G2, ctx, playerID, events }, moveAction) => {
        const moverId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "penaltyWithdraw" || G2.pendingPlay.moverId !== moverId) return INVALID_MOVE;
        if (moveAction) {
          if (moveAction.type !== MOVE_TYPES.WITHDRAW) return INVALID_MOVE;
          const val = validateSingleMove(moveAction, moverId, G2.boardState, G2.community, G2.numPlayers);
          if (!val.valid) return INVALID_MOVE;
          applyMoveToState(moveAction, G2.boardState, G2.community);
        } else if (isMoveTypePossible(MOVE_TYPES.WITHDRAW, moverId, G2.boardState, G2.community, G2.numPlayers)) {
          return INVALID_MOVE;
        }
        G2.players[moverId].pendingPenaltyWithdraw = false;
        logKgnSubLine(G2, `-${moveAction ? formatKgnMove(moveAction) : "pass"}`);
        if (G2.pendingPlay.whistleblownByReceiver) {
          G2.pendingPlay.step = "receiverReward";
          queuePendingSupport(G2, { phase: "campaign" });
        } else if (!queuePendingSupport(G2, { phase: "campaign", afterResolve: "finishPendingPlayOrReward" })) {
          finishPendingPlayOrReward(G2);
        }
        events.endTurn();
      },
      claimReceiverCredibilityReward: ({ G: G2, ctx, playerID, events }) => {
        const receiverId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || !["receiverReward", "freeAdvance"].includes(G2.pendingPlay.step) || G2.pendingPlay.receiverId !== receiverId) {
          return INVALID_MOVE;
        }
        if (G2.players[receiverId].credibilityNotchesLost > 0) {
          G2.players[receiverId].credibilityNotchesLost = 0;
        }
        logKgnReward(G2, "2");
        finishPendingPlayOrReward(G2);
        events.endTurn();
      },
      chooseReceiverAdvanceReward: ({ G: G2, ctx, playerID, events }) => {
        const receiverId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "receiverReward" || G2.pendingPlay.receiverId !== receiverId) {
          return INVALID_MOVE;
        }
        G2.pendingPlay.step = "freeAdvance";
        events.endTurn();
      },
      executeFreeAdvance: ({ G: G2, ctx, playerID, events }, moveAction) => {
        const receiverId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || !["freeAdvance", "receiverReward"].includes(G2.pendingPlay.step) || G2.pendingPlay.receiverId !== receiverId) return INVALID_MOVE;
        const preFreeBoard = { ...G2.boardState };
        if (moveAction) {
          if (moveAction.type !== MOVE_TYPES.ADVANCE) return INVALID_MOVE;
          const val = validateSingleMove(moveAction, receiverId, G2.boardState, G2.community, G2.numPlayers);
          if (!val.valid) return INVALID_MOVE;
          applyMoveToState(moveAction, G2.boardState, G2.community);
        } else if (isMoveTypePossible(MOVE_TYPES.ADVANCE, receiverId, G2.boardState, G2.community, G2.numPlayers)) {
          return INVALID_MOVE;
        }
        logKgnReward(G2, moveAction ? formatKgnMove(moveAction, preFreeBoard, G2.boardState) : "pass");
        if (!queuePendingSupport(G2, { phase: "campaign", afterResolve: "finishPendingPlayOrReward" })) {
          finishPendingPlayOrReward(G2);
        }
        events.endTurn();
      },
      claimChallengerCredibility: ({ G: G2, ctx, playerID, events }) => {
        const pId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "challengerReward" || String(G2.pendingPlay.successfulChallengerId) !== pId) {
          return INVALID_MOVE;
        }
        if (G2.players[pId].credibilityNotchesLost > 0) {
          G2.players[pId].credibilityNotchesLost--;
        }
        logKgnReward(G2, "1");
        const receiverId = G2.pendingPlay.receiverId;
        G2.pendingPlay = null;
        if (receiverId !== void 0 && receiverId !== null) G2.nextMoverId = receiverId;
        events.endTurn();
      },
      buyChallengerBureaucracyAction: ({ G: G2, ctx, playerID, events }, payload) => {
        const pId = String(playerID);
        if (G2.pendingSupport || !G2.pendingPlay || G2.pendingPlay.step !== "challengerReward" || String(G2.pendingPlay.successfulChallengerId) !== pId) {
          return INVALID_MOVE;
        }
        const success = applyChallengerBureaucracyAction(G2, pId, payload);
        if (!success) return INVALID_MOVE;
        const tileId = G2.pendingPlay.reexecuteTileId || G2.pendingPlay.tileIdPlayed;
        if (!queuePendingSupport(G2, { phase: "campaign", afterResolve: "finishChallengerReward", tileId })) {
          const receiverId = G2.pendingPlay.receiverId;
          G2.pendingPlay = null;
          if (receiverId !== void 0 && receiverId !== null) G2.nextMoverId = receiverId;
          applyVictoryCheck(G2, tileId);
        }
        events.endTurn();
      }
    },
    next: "bureaucracy",
    endIf: ({ G: G2 }) => {
      if (!G2 || !G2.players) return false;
      return Object.values(G2.players).every((p2) => p2 && p2.hand && p2.hand.length === 0) && !G2.liveTurn && !G2.pendingPlay && !G2.pendingSupport;
    }
  };
}

// src/game.js
function filterSoloPlayerView(G2, playerID) {
  if (!G2 || playerID === null || playerID === void 0) return G2;
  const pId = String(playerID);
  const nextG = JSON.parse(JSON.stringify(G2));
  if (nextG.players) {
    Object.keys(nextG.players).forEach((id) => {
      if (id !== pId) {
        const p2 = nextG.players[id];
        if (Array.isArray(p2.hand)) p2.hand = p2.hand.map(() => "HIDDEN");
        if (Array.isArray(p2.bank)) {
          p2.bank = p2.bank.map((item) => item.faceDown ? { ...item, tileId: "HIDDEN" } : item);
        }
      }
    });
  }
  if (nextG.draftPacks) {
    Object.keys(nextG.draftPacks).forEach((id) => {
      if (id !== pId && Array.isArray(nextG.draftPacks[id])) {
        nextG.draftPacks[id] = nextG.draftPacks[id].map(() => "HIDDEN");
      }
    });
  }
  if (nextG.liveTurn && String(nextG.liveTurn.moverId) !== pId && nextG.liveTurn.tileId) {
    nextG.liveTurn.tileId = "HIDDEN";
  }
  if (nextG.pendingPlay && (nextG.pendingPlay.step === "receipt" || nextG.pendingPlay.step === "challenge")) {
    const pp = nextG.pendingPlay;
    const isMover = String(pp.moverId) === pId;
    const isInspectingReceiver = pp.step === "receipt" && String(pp.receiverId) === pId && (G2.players?.[pId]?.credibilityNotchesLost || 0) < 3;
    if (!isMover && !isInspectingReceiver) {
      pp.tileIdPlayed = "HIDDEN";
      pp.playType = "HIDDEN";
    }
  }
  if (Array.isArray(nextG.history)) {
    nextG.history.forEach((entry) => {
      const tp = entry?.tiles?.players;
      if (!tp) return;
      Object.keys(tp).forEach((id) => {
        if (id !== pId) {
          if (Array.isArray(tp[id].hand)) tp[id].hand = tp[id].hand.map(() => "HIDDEN");
          if (Array.isArray(tp[id].bank)) {
            tp[id].bank = tp[id].bank.map((b2) => b2.faceDown ? { ...b2, tileId: "HIDDEN" } : b2);
          }
        }
      });
    });
  }
  return nextG;
}
function createKredGame(numPlayers, skipDraft = false, options = {}) {
  const { hideOpponentHands = false } = options;
  return {
    name: "kred",
    minPlayers: 3,
    maxPlayers: 5,
    setup: ({ ctx, random }, setupData) => {
      const np = numPlayers || ctx.numPlayers || 3;
      const effectiveSkipDraft = Boolean(skipDraft || setupData?.skipDraft || setupData?.mode === "quick");
      const effectiveExpertMode = Boolean(options?.expertMode || setupData?.expertMode);
      console.log("[KredGame Setup] numPlayers:", np, "skipDraft:", effectiveSkipDraft, "expertMode:", effectiveExpertMode, "ctx.numPlayers:", ctx.numPlayers);
      const config = INITIAL_PIECE_COUNTS[np] || INITIAL_PIECE_COUNTS[3];
      const boardState = {};
      for (let p2 = 0; p2 < np; p2++) {
        const domainKey = `p${p2 + 1}`;
        boardState[`${domainKey}_0`] = null;
        boardState[`${domainKey}_1`] = null;
        boardState[`${domainKey}_2`] = null;
        for (let s2 = 3; s2 <= 8; s2++) {
          if (s2 % 2 === 1) {
            boardState[`${domainKey}_${s2}`] = { id: `init_m_${domainKey}_s${s2}`, type: PIECE_TYPES.MARK };
          } else {
            boardState[`${domainKey}_${s2}`] = null;
          }
        }
      }
      const commMarksCount = config.MARKS - np * 3;
      const commHeelsCount = config.HEELS;
      const commPawnsCount = config.PAWNS;
      const totalCommSpots = commMarksCount + commHeelsCount + commPawnsCount + 5;
      let cIdx = 1;
      for (let i2 = 0; i2 < commMarksCount; i2++) {
        boardState[`community_${cIdx}`] = { id: `comm_mark_${cIdx}`, type: PIECE_TYPES.MARK };
        cIdx++;
      }
      for (let i2 = 0; i2 < commHeelsCount; i2++) {
        boardState[`community_${cIdx}`] = { id: `comm_heel_${cIdx}`, type: PIECE_TYPES.HEEL };
        cIdx++;
      }
      for (let i2 = 0; i2 < commPawnsCount; i2++) {
        boardState[`community_${cIdx}`] = { id: `comm_pawn_${cIdx}`, type: PIECE_TYPES.PAWN };
        cIdx++;
      }
      for (; cIdx <= totalCommSpots; cIdx++) {
        boardState[`community_${cIdx}`] = null;
      }
      const community = {
        marks: commMarksCount,
        heels: commHeelsCount,
        pawns: commPawnsCount
      };
      const tileIds = Object.keys(TILES).filter((id) => id !== "___" || config.HAS_BLANK);
      const shuffledDeck = random.Shuffle(tileIds);
      const draftPacks = {};
      const players = {};
      for (let p2 = 0; p2 < np; p2++) {
        const pId = String(p2);
        const dealtTiles = shuffledDeck.slice(p2 * config.TILES_PER_PLAYER, (p2 + 1) * config.TILES_PER_PLAYER);
        if (effectiveSkipDraft) {
          draftPacks[pId] = [];
          players[pId] = {
            credibilityNotchesLost: 0,
            hand: dealtTiles,
            bank: [],
            draftSelections: dealtTiles,
            funding: 0,
            pendingPenaltyWithdraw: false
          };
        } else {
          draftPacks[pId] = dealtTiles;
          players[pId] = {
            credibilityNotchesLost: 0,
            hand: [],
            bank: [],
            draftSelections: [],
            funding: 0,
            pendingPenaltyWithdraw: false
          };
        }
      }
      const matchStats = {};
      for (let p2 = 0; p2 < np; p2++) {
        matchStats[String(p2)] = createEmptyPlayerStats();
      }
      return {
        numPlayers: np,
        expertMode: effectiveExpertMode,
        boardState,
        community,
        players,
        draftPacks,
        draftSelectionsThisRound: {},
        draftSkippedPlayers: {},
        liveTurn: null,
        pendingPlay: null,
        pendingSupport: null,
        nextMoverId: null,
        winner: null,
        history: effectiveSkipDraft ? [] : [{ id: 1, text: "DRAFT", tone: "phase" }],
        matchStats
      };
    },
    playerView: ({ G: G2, playerID }) => {
      return hideOpponentHands ? filterSoloPlayerView(G2, playerID) : G2;
    },
    endIf: ({ G: G2 }) => {
      if (G2 && G2.winner) {
        return { winner: G2.winner };
      }
      return void 0;
    },
    phases: {
      draft: createDraftPhase(),
      campaign: createCampaignPhase(),
      bureaucracy: createBureaucracyPhase()
    }
  };
}
var KredGame = createKredGame(3);

// server-entry.cjs
var kredGame = createKredGame(void 0, false, { hideOpponentHands: true });
module.exports = kredGame;
module.exports.default = kredGame;
module.exports.KredGame = kredGame;
module.exports.createKredGame = createKredGame;
