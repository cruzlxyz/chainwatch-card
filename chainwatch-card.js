/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const D = globalThis, tt = D.ShadowRoot && (D.ShadyCSS === void 0 || D.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, et = Symbol(), nt = /* @__PURE__ */ new WeakMap();
let wt = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== et) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (tt && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = nt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && nt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const zt = (i) => new wt(typeof i == "string" ? i : i + "", void 0, et), Tt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + i[n + 1], i[0]);
  return new wt(e, i, et);
}, Pt = (i, t) => {
  if (tt) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), r = D.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = e.cssText, i.appendChild(s);
  }
}, at = tt ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return zt(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Nt, defineProperty: Ut, getOwnPropertyDescriptor: Rt, getOwnPropertyNames: Ht, getOwnPropertySymbols: Ot, getPrototypeOf: Lt } = Object, W = globalThis, ct = W.trustedTypes, Dt = ct ? ct.emptyScript : "", jt = W.reactiveElementPolyfillSupport, P = (i, t) => i, Q = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Dt : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, t) {
  let e = i;
  switch (t) {
    case Boolean:
      e = i !== null;
      break;
    case Number:
      e = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(i);
      } catch {
        e = null;
      }
  }
  return e;
} }, xt = (i, t) => !Nt(i, t), lt = { attribute: !0, type: String, converter: Q, reflect: !1, useDefault: !1, hasChanged: xt };
Symbol.metadata ??= Symbol("metadata"), W.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let A = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = lt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(t, s, e);
      r !== void 0 && Ut(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: r, set: n } = Rt(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: r, set(o) {
      const h = r?.call(this);
      n?.call(this, o), this.requestUpdate(t, h, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? lt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(P("elementProperties"))) return;
    const t = Lt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(P("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(P("properties"))) {
      const e = this.properties, s = [...Ht(e), ...Ot(e)];
      for (const r of s) this.createProperty(r, e[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, r] of e) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const r = this._$Eu(e, s);
      r !== void 0 && this._$Eh.set(r, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const r of s) e.unshift(at(r));
    } else t !== void 0 && e.push(at(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t) => t(this));
  }
  addController(t) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t), this.renderRoot !== void 0 && this.isConnected && t.hostConnected?.();
  }
  removeController(t) {
    this._$EO?.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Pt(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    const s = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, s);
    if (r !== void 0 && s.reflect === !0) {
      const n = (s.converter?.toAttribute !== void 0 ? s.converter : Q).toAttribute(e, s.type);
      this._$Em = t, n == null ? this.removeAttribute(r) : this.setAttribute(r, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    const s = this.constructor, r = s._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const n = s.getPropertyOptions(r), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : Q;
      this._$Em = r;
      const h = o.fromAttribute(e, n.type);
      this[r] = h ?? this._$Ej?.get(r) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, r = !1, n) {
    if (t !== void 0) {
      const o = this.constructor;
      if (r === !1 && (n = this[t]), s ??= o.getPropertyOptions(t), !((s.hasChanged ?? xt)(n, e) || s.useDefault && s.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: r, wrapped: n }, o) {
    s && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), r === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [r, n] of s) {
        const { wrapped: o } = n, h = this[r];
        o !== !0 || this._$AL.has(r) || h === void 0 || this.C(r, void 0, n, h);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), this._$EO?.forEach((s) => s.hostUpdate?.()), this.update(e)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[P("elementProperties")] = /* @__PURE__ */ new Map(), A[P("finalized")] = /* @__PURE__ */ new Map(), jt?.({ ReactiveElement: A }), (W.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const st = globalThis, ht = (i) => i, F = st.trustedTypes, pt = F ? F.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, vt = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, bt = "?" + w, Ft = `<${bt}>`, b = document, U = () => b.createComment(""), R = (i) => i === null || typeof i != "object" && typeof i != "function", it = Array.isArray, It = (i) => it(i) || typeof i?.[Symbol.iterator] == "function", K = `[ 	
\f\r]`, M = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, dt = /-->/g, ut = />/g, x = RegExp(`>|${K}(?:([^\\s"'>=/]+)(${K}*=${K}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ft = /'/g, mt = /"/g, yt = /^(?:script|style|textarea|title)$/i, At = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), m = At(1), Bt = At(2), k = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), gt = /* @__PURE__ */ new WeakMap(), v = b.createTreeWalker(b, 129);
function kt(i, t) {
  if (!it(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return pt !== void 0 ? pt.createHTML(t) : t;
}
const qt = (i, t) => {
  const e = i.length - 1, s = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = M;
  for (let h = 0; h < e; h++) {
    const a = i[h];
    let c, l, p = -1, f = 0;
    for (; f < a.length && (o.lastIndex = f, l = o.exec(a), l !== null); ) f = o.lastIndex, o === M ? l[1] === "!--" ? o = dt : l[1] !== void 0 ? o = ut : l[2] !== void 0 ? (yt.test(l[2]) && (r = RegExp("</" + l[2], "g")), o = x) : l[3] !== void 0 && (o = x) : o === x ? l[0] === ">" ? (o = r ?? M, p = -1) : l[1] === void 0 ? p = -2 : (p = o.lastIndex - l[2].length, c = l[1], o = l[3] === void 0 ? x : l[3] === '"' ? mt : ft) : o === mt || o === ft ? o = x : o === dt || o === ut ? o = M : (o = x, r = void 0);
    const u = o === x && i[h + 1].startsWith("/>") ? " " : "";
    n += o === M ? a + Ft : p >= 0 ? (s.push(c), a.slice(0, p) + vt + a.slice(p) + w + u) : a + w + (p === -2 ? h : u);
  }
  return [kt(i, n + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class H {
  constructor({ strings: t, _$litType$: e }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const h = t.length - 1, a = this.parts, [c, l] = qt(t, e);
    if (this.el = H.createElement(c, s), v.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (r = v.nextNode()) !== null && a.length < h; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const p of r.getAttributeNames()) if (p.endsWith(vt)) {
          const f = l[o++], u = r.getAttribute(p).split(w), g = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: n, name: g[2], strings: u, ctor: g[1] === "." ? Vt : g[1] === "?" ? Gt : g[1] === "@" ? Kt : V }), r.removeAttribute(p);
        } else p.startsWith(w) && (a.push({ type: 6, index: n }), r.removeAttribute(p));
        if (yt.test(r.tagName)) {
          const p = r.textContent.split(w), f = p.length - 1;
          if (f > 0) {
            r.textContent = F ? F.emptyScript : "";
            for (let u = 0; u < f; u++) r.append(p[u], U()), v.nextNode(), a.push({ type: 2, index: ++n });
            r.append(p[f], U());
          }
        }
      } else if (r.nodeType === 8) if (r.data === bt) a.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = r.data.indexOf(w, p + 1)) !== -1; ) a.push({ type: 7, index: n }), p += w.length - 1;
      }
      n++;
    }
  }
  static createElement(t, e) {
    const s = b.createElement("template");
    return s.innerHTML = t, s;
  }
}
function E(i, t, e = i, s) {
  if (t === k) return t;
  let r = s !== void 0 ? e._$Co?.[s] : e._$Cl;
  const n = R(t) ? void 0 : t._$litDirective$;
  return r?.constructor !== n && (r?._$AO?.(!1), n === void 0 ? r = void 0 : (r = new n(i), r._$AT(i, e, s)), s !== void 0 ? (e._$Co ??= [])[s] = r : e._$Cl = r), r !== void 0 && (t = E(i, r._$AS(i, t.values), r, s)), t;
}
class Wt {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: s } = this._$AD, r = (t?.creationScope ?? b).importNode(e, !0);
    v.currentNode = r;
    let n = v.nextNode(), o = 0, h = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let c;
        a.type === 2 ? c = new O(n, n.nextSibling, this, t) : a.type === 1 ? c = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (c = new Jt(n, this, t)), this._$AV.push(c), a = s[++h];
      }
      o !== a?.index && (n = v.nextNode(), o++);
    }
    return v.currentNode = b, r;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
}
class O {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, e, s, r) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && t?.nodeType === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = E(this, t, e), R(t) ? t === d || t == null || t === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : t !== this._$AH && t !== k && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : It(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== d && R(this._$AH) ? this._$AA.nextSibling.data = t : this.T(b.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: e, _$litType$: s } = t, r = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = H.createElement(kt(s.h, s.h[0]), this.options)), s);
    if (this._$AH?._$AD === r) this._$AH.p(e);
    else {
      const n = new Wt(r, this), o = n.u(this.options);
      n.p(e), this.T(o), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = gt.get(t.strings);
    return e === void 0 && gt.set(t.strings, e = new H(t)), e;
  }
  k(t) {
    it(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, r = 0;
    for (const n of t) r === e.length ? e.push(s = new O(this.O(U()), this.O(U()), this, this.options)) : s = e[r], s._$AI(n), r++;
    r < e.length && (this._$AR(s && s._$AB.nextSibling, r), e.length = r);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    for (this._$AP?.(!1, !0, e); t !== this._$AB; ) {
      const s = ht(t).nextSibling;
      ht(t).remove(), t = s;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class V {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, r, n) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = t, this.name = e, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = d;
  }
  _$AI(t, e = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = E(this, t, e, 0), o = !R(t) || t !== this._$AH && t !== k, o && (this._$AH = t);
    else {
      const h = t;
      let a, c;
      for (t = n[0], a = 0; a < n.length - 1; a++) c = E(this, h[s + a], e, a), c === k && (c = this._$AH[a]), o ||= !R(c) || c !== this._$AH[a], c === d ? t = d : t !== d && (t += (c ?? "") + n[a + 1]), this._$AH[a] = c;
    }
    o && !r && this.j(t);
  }
  j(t) {
    t === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Vt extends V {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === d ? void 0 : t;
  }
}
class Gt extends V {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== d);
  }
}
class Kt extends V {
  constructor(t, e, s, r, n) {
    super(t, e, s, r, n), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = E(this, t, e, 0) ?? d) === k) return;
    const s = this._$AH, r = t === d && s !== d || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, n = t !== d && (s === d || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Jt {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    E(this, t);
  }
}
const Zt = st.litHtmlPolyfillSupport;
Zt?.(H, O), (st.litHtmlVersions ??= []).push("3.3.3");
const Yt = (i, t, e) => {
  const s = e?.renderBefore ?? t;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = e?.renderBefore ?? null;
    s._$litPart$ = r = new O(t.insertBefore(U(), n), n, void 0, e ?? {});
  }
  return r._$AI(i), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rt = globalThis;
class N extends A {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Yt(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return k;
  }
}
N._$litElement$ = !0, N.finalized = !0, rt.litElementHydrateSupport?.({ LitElement: N });
const Qt = rt.litElementPolyfillSupport;
Qt?.({ LitElement: N });
(rt.litElementVersions ??= []).push("4.2.2");
const Et = 6e4, Xt = 5 * 6e4, St = "chainwatch:prices:v1", J = /* @__PURE__ */ new Map();
function te(i) {
  try {
    const t = localStorage.getItem(`${St}:${i}`);
    if (!t) return null;
    const e = JSON.parse(t);
    return !e?.at || Date.now() - e.at > Xt ? null : e;
  } catch {
    return null;
  }
}
function ee(i, t) {
  try {
    localStorage.setItem(`${St}:${i}`, JSON.stringify({ at: Date.now(), value: t }));
  } catch {
  }
}
async function ot(i) {
  const t = await fetch(i, { headers: { accept: "application/json" }, cache: "no-store" });
  if (!t.ok) throw new Error(`${t.status} ${t.statusText}`);
  return await t.json();
}
async function se(i) {
  const t = await ot(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${i}&page=1&price_change_percentage=24h&sparkline=false`
  );
  return {
    source: "CoinGecko",
    fetchedAt: Date.now(),
    rows: t.map((e) => ({
      key: e.id,
      symbol: e.symbol.toUpperCase(),
      name: e.name,
      price: e.current_price,
      change: typeof e.price_change_percentage_24h == "number" ? e.price_change_percentage_24h : null,
      marketCap: e.market_cap,
      logo: e.image
    }))
  };
}
function ie(i) {
  const t = i.quotes?.USD;
  return !t || typeof t.price != "number" ? null : {
    key: i.id,
    symbol: i.symbol.toUpperCase(),
    name: i.name,
    price: t.price,
    change: typeof t.percent_change_24h == "number" ? t.percent_change_24h : null,
    marketCap: typeof t.market_cap == "number" ? t.market_cap : 0,
    logo: `https://static.coinpaprika.com/coin/${i.id}/logo.png`
  };
}
async function Ct(i) {
  const e = (await ot(`https://api.coinpaprika.com/v1/tickers?limit=${Math.min(i, 250)}`)).map(ie).filter((s) => s !== null);
  return { source: "CoinPaprika", fetchedAt: Date.now(), rows: e };
}
async function re(i = 100) {
  const t = Number(i), e = Math.min(Math.max(Number.isFinite(t) ? Math.round(t) : 50, 4), 250), s = String(e), r = J.get(s);
  if (r && Date.now() - r.at < Et) return r.value;
  const n = te(s);
  if (n)
    return J.set(s, n), n.value;
  let o;
  try {
    o = await se(e);
  } catch {
    o = await Ct(e);
  }
  return J.set(s, { at: Date.now(), value: o }), ee(s, o), o;
}
const oe = {
  btc: "bitcoin",
  eth: "ethereum",
  sol: "solana",
  bnb: "binancecoin",
  xrp: "ripple",
  ada: "cardano",
  doge: "dogecoin",
  avax: "avalanche-2",
  link: "chainlink",
  dot: "polkadot",
  matic: "matic-network",
  ton: "the-open-network",
  trx: "tron",
  ltc: "litecoin",
  bch: "bitcoin-cash",
  near: "near",
  atom: "cosmos",
  uni: "uniswap",
  aave: "aave",
  sui: "sui",
  apt: "aptos",
  arb: "arbitrum",
  op: "optimism",
  inj: "injective-protocol",
  sei: "sei-network",
  pepe: "pepe",
  shib: "shiba-inu"
};
function ne(i) {
  return oe[i.toLowerCase()] ?? i.toLowerCase();
}
const Z = /* @__PURE__ */ new Map();
async function ae(i) {
  const t = ne(i), e = Z.get(t);
  if (e && Date.now() - e.at < Et) return e.value;
  try {
    const r = (await ot(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(t)}&price_change_percentage=24h&sparkline=true`
    ))?.[0];
    if (!r) throw new Error("not found");
    const n = {
      source: "CoinGecko",
      series: r.sparkline_in_7d?.price ?? [],
      row: {
        key: r.id,
        symbol: r.symbol.toUpperCase(),
        name: r.name,
        price: r.current_price,
        change: typeof r.price_change_percentage_24h == "number" ? r.price_change_percentage_24h : null,
        marketCap: r.market_cap,
        logo: r.image
      }
    };
    return Z.set(t, { at: Date.now(), value: n }), n;
  } catch {
    const s = await Ct(250), r = i.toUpperCase(), n = s.rows.find((h) => h.symbol === r) ?? s.rows.find((h) => h.key === t || h.name.toLowerCase() === i.toLowerCase());
    if (!n) throw new Error(`No price for "${i}" from CoinGecko or CoinPaprika`);
    const o = { row: n, series: [], source: "CoinPaprika" };
    return Z.set(t, { at: Date.now(), value: o }), o;
  }
}
const ce = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
  [1e3, "K"]
];
function Y(i, t = 2) {
  if (i == null || !Number.isFinite(i)) return "—";
  const e = Math.abs(i);
  for (const [n, o] of ce)
    if (e >= n) return `$${(i / n).toFixed(t)}${o}`;
  if (e >= 100) return `$${i.toFixed(0)}`;
  if (e >= 0.01) return `$${i.toFixed(t)}`;
  if (e === 0) return "$0.00";
  const s = Math.floor(Math.log10(e)), r = Math.min(Math.max(1 - s, 2), 12);
  return `$${i.toFixed(r)}`;
}
function L(i, t = 2) {
  if (i == null || !Number.isFinite(i)) return "—";
  const e = Number(i.toFixed(t));
  return `${e > 0 ? "+" : ""}${e.toFixed(t)}%`;
}
function $t(i) {
  const t = Math.max(0, Math.round((Date.now() - i) / 1e3));
  if (t < 45) return "just now";
  const e = Math.round(t / 60);
  if (e < 60) return `${e} min ago`;
  const s = Math.round(e / 60);
  return s < 24 ? `${s} h ago` : `${Math.round(s / 24)} d ago`;
}
function le(i) {
  if (i == null || !Number.isFinite(i)) return "—";
  const t = Math.abs(i);
  if (t >= 1e3) return `$${(i / 1e3).toFixed(1)}k`;
  if (t >= 10) return `$${i.toFixed(0)}`;
  if (t >= 1) return `$${i.toFixed(i >= 9.995 ? 1 : 2)}`;
  if (t >= 0.01) return `$${i.toFixed(3)}`;
  if (t === 0) return "$0.00";
  const e = Math.floor(Math.log10(t));
  return `$${i.toFixed(Math.min(Math.max(1 - e, 2), 8))}`;
}
const z = 100, T = 46;
function _t(i, t) {
  const e = i.reduce((h, a) => h + a, 0);
  if (e <= 0 || t <= 0) return 1 / 0;
  const s = Math.max(...i), r = Math.min(...i);
  if (r <= 0) return 1 / 0;
  const n = e * e, o = t * t;
  return Math.max(o * s / n, n / (o * r));
}
function he(i, t = z, e = T) {
  const s = i.filter((u) => u.value > 0).sort((u, g) => g.value - u.value);
  if (!s.length) return [];
  const r = s.reduce((u, g) => u + g.value, 0), n = t * e / r, o = s.map((u) => ({ ...u, area: u.value * n, share: u.value / r })), h = [];
  let a = 0, c = 0, l = t, p = e, f = 0;
  for (; f < o.length && l > 0.01 && p > 0.01; ) {
    const u = Math.min(l, p), g = l >= p;
    let y = [o[f].area], S = f + 1;
    for (; S < o.length; ) {
      const $ = [...y, o[S].area];
      if (_t($, u) > _t(y, u)) break;
      y = $, S += 1;
    }
    const Mt = y.reduce(($, C) => $ + C, 0), _ = u > 0 ? Mt / u : 0;
    let G = 0;
    for (let $ = f; $ < S; $ += 1) {
      const C = _ > 0 ? o[$].area / _ : 0;
      h.push(
        g ? { ...o[$], x: a, y: c + G, w: _, h: C } : { ...o[$], x: a + G, y: c, w: C, h: _ }
      ), G += C;
    }
    g ? (a += _, l -= _) : (c += _, p -= _), f = S;
  }
  return h;
}
const pe = 15, X = 320, j = 56;
function de(i) {
  const t = ue(i);
  if (!t) return d;
  const e = `cw-${Math.random().toString(36).slice(2, 8)}`, s = "var(--cw-line)";
  return Bt`
    <svg class="spark" viewBox="0 0 ${X} ${j}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id=${`${e}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color=${s} stop-opacity="0.16"></stop>
          <stop offset="100%" stop-color=${s} stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path d=${`${t} L ${X} ${j} L 0 ${j} Z`} fill=${`url(#${e}-fill)`}></path>
      <path d=${t} fill="none" stroke=${s} stroke-width="1.8"
            stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>
    </svg>
  `;
}
function ue(i) {
  const t = i.filter((a) => Number.isFinite(a));
  if (t.length < 2) return null;
  const e = Math.min(...t), r = Math.max(...t) - e || 1, n = 7, o = j - n * 2, h = X / (t.length - 1);
  return t.map((a, c) => {
    const l = c * h, p = n + o - (a - e) / r * o;
    return `${c === 0 ? "M" : "L"}${l.toFixed(2)} ${p.toFixed(2)}`;
  }).join(" ");
}
function fe(i) {
  return i === null || !Number.isFinite(i) ? 0 : Math.min(1, Math.abs(i) / 10);
}
const q = class q extends N {
  constructor() {
    super(), this._fetchedAt = 0, this._brokenLogos = /* @__PURE__ */ new Set(), this._loading = !0;
  }
  /** Home Assistant injects `hass`; this card only reads the public CoinGecko API. */
  set hass(t) {
  }
  setConfig(t) {
    if (!t || typeof t != "object") throw new Error("Invalid configuration");
    const e = t.layout ?? "heatmap";
    if (!["heatmap", "list", "tile"].includes(e))
      throw new Error("`layout` must be one of: heatmap, list, tile");
    if (e === "tile" && !t.id) throw new Error("`layout: tile` requires an `id` (e.g. btc)");
    this._config = { ...t, layout: e }, this._coins = void 0, this._detail = void 0, this._brokenLogos.clear(), this._startTimer(), this._refresh();
  }
  getCardSize() {
    switch (this._config?.layout ?? "heatmap") {
      case "heatmap":
        return 8;
      case "list":
        return Math.max(3, Math.min(10, Math.ceil((this._config?.limit ?? 10) / 2)));
      default:
        return 2;
    }
  }
  static getStubConfig() {
    return { type: "custom:chainwatch-card", layout: "heatmap", limit: 50 };
  }
  connectedCallback() {
    super.connectedCallback(), this._startTimer();
  }
  disconnectedCallback() {
    this._stopTimer(), super.disconnectedCallback();
  }
  _startTimer() {
    if (this._stopTimer(), !this._config) return;
    const t = Math.max(1, Number(this._config.refresh) || pe);
    this._timer = window.setInterval(() => void this._refresh(), t * 6e4);
  }
  _stopTimer() {
    this._timer !== void 0 && (window.clearInterval(this._timer), this._timer = void 0);
  }
  async _refresh() {
    const t = this._config;
    if (t)
      try {
        this._loading = !0, this._error = void 0, t.layout === "tile" ? this._detail = await ae(t.id) : this._coins = await re(t.limit ?? (t.layout === "list" ? 10 : 50)), this._fetchedAt = Date.now();
      } catch (e) {
        this._error = e instanceof Error ? e.message : String(e);
      } finally {
        this._loading = !1;
      }
  }
  render() {
    if (!this._config) return d;
    const t = this._config.layout ?? "heatmap", e = this._error ? m`<div class="wrap error">
          <div class="value small">Cannot load prices</div>
          <p>${this._error}</p>
          <button @click=${() => this._refresh()}>Retry</button>
        </div>` : t === "tile" ? this._renderTile() : t === "list" ? this._renderList() : this._renderHeatmap();
    return m`<ha-card>${e}</ha-card>`;
  }
  /* ---------------------------- heatmap --------------------------- */
  _renderHeatmap() {
    const t = this._coins, e = this._safeHeight(this._config?.height), s = e ? `height:${e}` : "", r = t ? this._heatmapRows(t).length : 0;
    return m`
      <div class="wrap">
        <div class="topbar">
          <span class="title">${this._config?.title ?? "Crypto · 24 h"}</span>
          <span class="stamp"
            >${t ? `${r} of ${t.rows.length} coins · ${t.source} · ${$t(this._fetchedAt)}` : ""}</span
          >
        </div>
        ${t ? m`<div class="tiles" style=${s}>${this._renderTiles(t)}</div>` : this._loading ? m`<div class="tiles skeleton-block" style=${s}></div>` : d}
        <div class="legend">
          <span class="neg">−10%</span>
          <span class="bar"></span>
          <span class="pos">+10%</span>
          <span class="note">area ∝ √market cap</span>
        </div>
      </div>
    `;
  }
  /** Only plain CSS lengths reach the style attribute (no `;` or `url(`). */
  _safeHeight(t) {
    if (!t) return;
    const e = t.trim();
    return /^(calc\([-\w\s.%()/*+]+\)|[\d.]+(px|%|vh|vw|rem|em))$/.test(e) ? e : void 0;
  }
  /**
   * Coins that get a tile at all. Anything under `minShare` (default 0.2 %) is
   * dropped instead of being drawn as an anonymous colour block — a tile too
   * small to carry a logo or a ticker is just noise on the map.
   */
  _heatmapRows(t) {
    const e = Number(this._config?.scale ?? 0.5), s = Number.isFinite(e) ? Math.min(Math.max(e, 0.1), 1) : 0.5, r = t.rows.map((c) => {
      const l = c.marketCap > 0 ? c.marketCap : c.price;
      return Number.isFinite(l) && l > 0 ? Math.pow(l, s) : 0;
    }), n = r.reduce((c, l) => c + l, 0), o = Number(this._config?.minShare ?? 0), h = Number.isFinite(o) ? Math.max(o, 0) : 0, a = t.rows.map((c, l) => ({
      coin: c,
      rank: l + 1,
      weight: r[l],
      share: n > 0 ? r[l] / n : 1
    })).filter((c) => c.share >= h);
    return a.length >= 4 ? a : t.rows.slice(0, 10).map((c, l) => ({
      coin: c,
      rank: l + 1,
      weight: c.marketCap > 0 ? c.marketCap : c.price,
      share: 1 / Math.max(t.rows.slice(0, 10).length, 1)
    }));
  }
  _renderTiles(t) {
    const e = this._heatmapRows(t), s = new Map(e.map((o) => [o.coin.key, o])), r = e.map((o) => ({ key: o.coin.key, value: o.weight }));
    return he(r, z, T).map((o) => {
      const h = s.get(o.key);
      if (!h) return d;
      const { coin: a } = h, c = (a.change ?? 0) >= 0, l = a.change === null || Math.abs(a.change) < 0.25, p = o.share, f = p > 0.05 ? "t-xl" : p > 0.02 ? "t-l" : p > 8e-3 ? "t-m" : "t-s", u = this._brokenLogos.has(a.key), g = !!a.logo && !u, y = !g;
      return m`<div
        class="tile ${l ? "flat" : c ? "pos" : "neg"}"
        style=${`left:${o.x / z * 100}%;top:${o.y / T * 100}%;width:${o.w / z * 100}%;height:${o.h / T * 100}%;--heat:${fe(a.change)}`}
        title=${`${a.name} · ${Y(a.price)} · ${L(a.change)}`}
      >
        <div class="tile-in ${f}">
          ${g ? m`<img
                class="tlogo"
                src=${a.logo}
                alt=""
                loading="lazy"
                @error=${() => {
        this._brokenLogos.add(a.key), this.requestUpdate();
      }}
              />` : y ? m`<span class="tletter">${a.symbol.slice(0, 3)}</span>` : d}
          <span class="tsym">${a.symbol}</span>
          <span class="tprice">${le(a.price)}</span>
          <span class="tchg">${L(a.change, 2)}</span>
        </div>
      </div>`;
    });
  }
  /* ----------------------------- list ----------------------------- */
  _renderList() {
    const t = this._coins;
    return m`
      <div class="wrap">
        <div class="topbar">
          <span class="title">${this._config?.title ?? "Top coins"}</span>
          <span class="stamp">${t ? `${t.source} · ${$t(this._fetchedAt)}` : ""}</span>
        </div>
        ${t ? m`<div class="rows" style=${this._safeHeight(this._config?.height) ? `max-height:${this._safeHeight(this._config?.height)}` : ""}>
              ${t.rows.map((e, s) => this._renderRow(e, s + 1))}
            </div>` : this._loading ? m`<div class="value skeleton">— — —</div>` : d}
      </div>
    `;
  }
  _renderRow(t, e) {
    const s = (t.change ?? 0) >= 0;
    return m`
      <div class="r">
        <span class="rank">${e}</span>
        ${t.logo ? m`<img class="rlogo" src=${t.logo} alt="" loading="lazy" />` : d}
        <span class="rname">
          <span class="rn">${t.name}</span>
          <span class="rs">${t.symbol}</span>
        </span>
        <span class="rval">${Y(t.price)}</span>
        <span class="rchg ${s ? "pos" : "neg"}">${L(t.change, 1)}</span>
      </div>
    `;
  }
  /* ----------------------------- tile ----------------------------- */
  _renderTile() {
    const t = this._detail, e = t?.row, s = (e?.change ?? 0) >= 0, r = t?.series ?? [];
    return m`
      <div class="wrap">
        <div class="topbar">
          <span class="who">
            ${e?.logo ? m`<img class="logo" src=${e.logo} alt="" />` : d}
            <span class="title">${e?.name ?? this._config?.id}</span>
          </span>
          <span class="stamp">${e?.symbol ?? ""}</span>
        </div>
        <div class="value">${e ? Y(e.price) : this._loading ? "— — —" : "—"}</div>
        ${e ? m`<div class="row">
              <span class="pill ${s ? "up" : "down"}">${s ? "▲" : "▼"} ${L(e.change)}</span>
              <span class="sub">24 h · ${t?.source ?? "CoinGecko"}</span>
            </div>` : d}
        ${r.length > 1 ? m`<div class="chart">${de(r)}</div>` : d}
      </div>
    `;
  }
};
q.properties = {
  _coins: { state: !0 },
  _detail: { state: !0 },
  _error: { state: !0 },
  _loading: { state: !0 }
}, q.styles = Tt`
    :host {
      display: block;
      --cw-up: var(--success-color, #34d399);
      --cw-down: var(--error-color, #f87171);
      --cw-line: var(--primary-color, var(--accent-color, #7aa2f7));
    }
    ha-card {
      box-sizing: border-box;
      overflow: hidden;
      padding: 0;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      color: var(--primary-text-color, #212121);
      border-radius: inherit;
    }
    .wrap {
      box-sizing: border-box;
      width: 100%;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }
    .who {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .stamp {
      font-size: 10px;
      letter-spacing: 0.02em;
      color: var(--secondary-text-color, #727272);
      white-space: nowrap;
      flex: 0 0 auto;
    }
    .logo {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      object-fit: contain;
    }
    /* heatmap */
    .tiles {
      position: relative;
      width: 100%;
      aspect-ratio: ${z} / ${T};
      min-height: 240px;
      border-radius: 8px;
      overflow: hidden;
    }
    .tile {
      position: absolute;
      padding: 1px;
      box-sizing: border-box;
    }
    .tile-in {
      width: 100%;
      height: 100%;
      border-radius: 3px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      overflow: hidden;
      color: #fff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
      transition: filter 120ms ease;
    }
    .tile:hover .tile-in {
      filter: brightness(1.15);
    }
    .tile.pos .tile-in {
      background: #2f6b4f;
      background: color-mix(in srgb, var(--cw-up) calc(34% + var(--heat) * 58%), #171a21);
    }
    .tile.neg .tile-in {
      background: #6b3434;
      background: color-mix(in srgb, var(--cw-down) calc(34% + var(--heat) * 58%), #171a21);
    }
    .tile.flat .tile-in {
      background: #333944;
    }
    .tile-in {
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    }
    .tlogo {
      width: clamp(8px, 26%, 30px);
      height: auto;
      max-height: 38%;
      object-fit: contain;
      border-radius: 50%;
    }
    .tletter {
      font-size: clamp(7px, 0.75vw, 11px);
      font-weight: 800;
      letter-spacing: 0.02em;
      line-height: 1;
      opacity: 0.92;
      max-width: 96%;
      overflow: hidden;
      white-space: nowrap;
    }
    /* Four type scales — the tile size decides which one applies. */
    .tile-in.t-xl .tlogo {
      width: clamp(26px, 30%, 96px);
      max-height: 42%;
    }
    .tile-in.t-xl .tsym {
      font-size: clamp(16px, 1.9vw, 30px);
    }
    .tile-in.t-xl .tprice {
      font-size: clamp(14px, 1.6vw, 24px);
    }
    .tile-in.t-xl .tchg {
      font-size: clamp(13px, 1.4vw, 20px);
    }
    .tile-in.t-xl .tletter {
      font-size: clamp(16px, 1.8vw, 28px);
    }
    .tile-in.t-l .tlogo {
      width: clamp(18px, 26%, 56px);
      max-height: 40%;
    }
    .tile-in.t-l .tsym {
      font-size: clamp(12px, 1.2vw, 18px);
    }
    .tile-in.t-l .tprice {
      font-size: clamp(11px, 1.05vw, 16px);
    }
    .tile-in.t-l .tchg {
      font-size: clamp(10px, 0.95vw, 14px);
    }
    .tile-in.t-m .tlogo {
      width: clamp(14px, 24%, 34px);
      max-height: 36%;
    }
    .tile-in.t-m .tsym {
      font-size: clamp(10px, 0.85vw, 14px);
    }
    .tile-in.t-m .tprice {
      font-size: clamp(9px, 0.78vw, 13px);
    }
    .tile-in.t-m .tchg {
      font-size: clamp(8px, 0.72vw, 12px);
    }
    .tile-in.t-s .tlogo {
      width: clamp(12px, 24%, 26px);
      max-height: 34%;
    }
    .tile-in.t-s .tsym {
      font-size: clamp(9px, 0.72vw, 12px);
    }
    .tile-in.t-s .tprice {
      font-size: clamp(8px, 0.66vw, 11px);
    }
    .tile-in.t-s .tchg {
      font-size: clamp(8px, 0.6vw, 10px);
    }
    .tchg {
      font-size: clamp(8px, 0.9vw, 12px);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      opacity: 0.85;
      line-height: 1.1;
    }
    .tsym {
      font-size: clamp(8px, 0.92vw, 12px);
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.1;
      max-width: 96%;
      overflow: hidden;
      white-space: nowrap;
    }
    .tprice {
      font-size: clamp(8px, 0.9vw, 12px);
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      opacity: 0.92;
      line-height: 1.1;
    }
    .legend {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      color: var(--secondary-text-color, #727272);
    }
    .legend .bar {
      flex: 0 0 80px;
      height: 6px;
      border-radius: 3px;
      background: linear-gradient(90deg, #b91c1c, #4b5563 50%, #15803d);
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--cw-down) 80%, #232833),
        color-mix(in srgb, var(--cw-down) 25%, #232833) 45%,
        color-mix(in srgb, var(--cw-up) 25%, #232833) 55%,
        color-mix(in srgb, var(--cw-up) 80%, #232833)
      );
    }
    .legend .note {
      margin-left: auto;
      opacity: 0.75;
    }
    .skeleton-block {
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.05));
    }
    /* list */
    .rows {
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: var(--divider-color, rgba(0, 0, 0, 0.2)) transparent;
      overscroll-behavior: contain;
    }
    .rows::-webkit-scrollbar {
      width: 8px;
    }
    .rows::-webkit-scrollbar-thumb {
      border-radius: 4px;
      background: var(--divider-color, rgba(0, 0, 0, 0.2));
    }
    .r {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
      min-width: 0;
    }
    .r:last-child {
      border-bottom: 0;
    }
    .rank {
      flex: 0 0 14px;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color, #727272);
      opacity: 0.7;
    }
    .rlogo {
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
      border-radius: 50%;
      object-fit: contain;
    }
    .rname {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }
    .rn {
      font-size: 13px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .rs {
      font-size: 10px;
      color: var(--secondary-text-color, #727272);
    }
    .rval {
      flex: 0 0 auto;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .rchg {
      flex: 0 0 52px;
      text-align: right;
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .pos {
      color: var(--cw-up);
    }
    .neg {
      color: var(--cw-down);
    }
    /* tile */
    .value {
      font-size: 36px;
      line-height: 1.05;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    .value.small {
      font-size: 16px;
    }
    .value.skeleton {
      color: var(--disabled-text-color, #bdbdbd);
      letter-spacing: 0.08em;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: -2px;
    }
    .pill {
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      padding: 3px 7px;
      border-radius: 6px;
    }
    .pill.up {
      color: var(--cw-up);
      background: color-mix(in srgb, var(--cw-up) 15%, transparent);
    }
    .pill.down {
      color: var(--cw-down);
      background: color-mix(in srgb, var(--cw-down) 15%, transparent);
    }
    .sub {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .chart {
      margin: 2px -14px -8px;
      height: 48px;
      line-height: 0;
    }
    .chart svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .error p {
      margin: 2px 0 8px;
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
      word-break: break-word;
    }
    .error button {
      font: inherit;
      font-size: 12px;
      padding: 5px 11px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
  `;
let I = q;
customElements.get("chainwatch-card") || customElements.define("chainwatch-card", I);
const B = "chainwatch-card";
window.customCards = window.customCards || [];
window.customCards.some((i) => i.type === B) || window.customCards.push({
  type: B,
  name: "Chainwatch",
  description: "Crypto and DeFi metrics: tiles, ranked lists and a 24h heatmap — TVL, fees, prices.",
  preview: !0,
  documentationURL: "https://github.com/cruzlxyz/chainwatch-card"
});
console.info(
  "%c CHAINWATCH %c https://github.com/cruzlxyz/chainwatch-card ",
  "color:#0a0a0a;background:#e8e8e8;padding:2px 4px;border-radius:4px 0 0 4px;font-weight:700",
  "color:#e8e8e8;background:#0a0a0a;padding:2px 4px;border-radius:0 4px 4px 0"
);
customElements.get(B) || customElements.define(B, I);
export {
  I as ChainwatchCard
};
