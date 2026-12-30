var F0=Object.create;var xu=Object.defineProperty;var B0=Object.getOwnPropertyDescriptor;var z0=Object.getOwnPropertyNames;var $0=Object.getPrototypeOf,H0=Object.prototype.hasOwnProperty;var Wm=(i,e)=>()=>(i&&(e=i(i=0)),e);var V0=(i,e)=>()=>(e||i((e={exports:{}}).exports,e),e.exports),wu=(i,e)=>{for(var t in e)xu(i,t,{get:e[t],enumerable:!0})},G0=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of z0(e))!H0.call(i,s)&&s!==t&&xu(i,s,{get:()=>e[s],enumerable:!(n=B0(e,s))||n.enumerable});return i};var W0=(i,e,t)=>(t=i!=null?F0($0(i)):{},G0(e||!i||!i.__esModule?xu(t,"default",{value:i,enumerable:!0}):t,i));var Km={};wu(Km,{ApiError:()=>Yr,TOKEN_KEY:()=>Ic,USER_KEY:()=>Pc,api:()=>q,clearSession:()=>ha,getStoredUser:()=>ua,getToken:()=>Ti,request:()=>Ts,setSession:()=>Lc,setUnauthorizedHandler:()=>Eu,unwrap:()=>qm,validationMessages:()=>Mu});function Eu(i){Su=i||(()=>{})}function Ti(){return sessionStorage.getItem(Ic)||""}function Lc(i,e){i?sessionStorage.setItem(Ic,i):sessionStorage.removeItem(Ic),e?sessionStorage.setItem(Pc,JSON.stringify(e)):sessionStorage.removeItem(Pc)}function ua(){try{return JSON.parse(sessionStorage.getItem(Pc)||"null")}catch{return null}}function ha(){Lc("",null)}function qm(i){if(i&&typeof i=="object"&&!Array.isArray(i)){let e=Object.prototype.hasOwnProperty.call(i,"data")?i.data:i;if(Array.isArray(e)){let t={current_page:i.current_page??i.meta?.current_page??1,last_page:i.last_page??i.meta?.last_page??1,per_page:i.per_page??i.meta?.per_page??e.length,total:i.total??i.meta?.total??e.length};return Object.defineProperty(e,"pagination",{value:t,enumerable:!1}),e}return e}return i}function jm(i,e){let t=String(window.AIO_CONFIG&&window.AIO_CONFIG.apiBase||"/api").replace(/\/+$/,""),n=String(i||""),s;if(/^https?:\/\//i.test(n)||n===t||n.startsWith(`${t}/`)?s=n:s=`${t}${n.startsWith("/")?n:`/${n}`}`,!e)return s;let r=new URLSearchParams;for(let[a,c]of Object.entries(e))c==null||c===""||(Array.isArray(c)?c.forEach(l=>r.append(`${a}[]`,String(l))):r.set(a,String(c)));let o=r.toString();return o?`${s}${s.includes("?")?"&":"?"}${o}`:s}function Xm(i={}){let e={Accept:"application/json",...i.headers||{}},t=Ti();t&&(e.Authorization=`Bearer ${t}`);let n=typeof FormData<"u"&&i.body instanceof FormData;if(i.body!==void 0&&i.body!==null&&!n&&!e["Content-Type"]&&(e["Content-Type"]="application/json"),!e["X-CSRF-TOKEN"]){let r=document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");r&&(e["X-CSRF-TOKEN"]=r)}return e}async function Ym(i){let e=await i.text();if(!e)return null;try{return JSON.parse(e)}catch{return{message:e}}}async function Ts(i,e={}){let{params:t,method:n="GET",body:s,...r}=e,o=jm(i,t),a=Xm({...r,body:s}),c=typeof FormData<"u"&&s instanceof FormData,l={method:n.toUpperCase(),headers:a,credentials:"same-origin",...r};s!=null&&(l.body=c||typeof s=="string"||s instanceof Blob?s:JSON.stringify(s));let d;try{d=await fetch(o,l)}catch{throw new Yr("Network error \u2014 check your connection and try again.",0,null,null)}let u=await Ym(d);if(!d.ok){d.status===401&&(ha(),Su());let h=u?.message||u?.errors&&Object.values(u.errors).flat()[0]||`Request failed (${d.status})`;throw new Yr(h,d.status,u?.errors||null,u)}return qm(u)}function Mu(i){return i?i.errors&&typeof i.errors=="object"?Object.entries(i.errors).flatMap(([e,t])=>(Array.isArray(t)?t:[t]).map(n=>`${e.replace(/_/g," ")}: ${n}`)):[i.message||"Operation failed"]:[]}var Ic,Pc,Yr,Su,q,Ft=Wm(()=>{Ic="aio_token",Pc="aio_user",Yr=class extends Error{constructor(e,t=0,n=null,s=null){super(e||"Request failed"),this.name="ApiError",this.status=t,this.errors=n,this.body=s}},Su=()=>{};q={request:Ts,get:(i,e,t={})=>Ts(i,{...t,method:"GET",params:e}),post:(i,e={},t={})=>Ts(i,{...t,method:"POST",body:e}),put:(i,e={},t={})=>Ts(i,{...t,method:"PUT",body:e}),patch:(i,e={},t={})=>Ts(i,{...t,method:"PATCH",body:e}),delete:(i,e,t={})=>Ts(i,{...t,method:"DELETE",body:e,params:t.params}),async list(i,e={}){let t=await Ts(i,{method:"GET",params:e}),n=Array.isArray(t)?t:Array.isArray(t?.data)?t.data:Array.isArray(t?.items)?t.items:[],s=t?.pagination||t?.meta||{};return{items:n,pagination:{current_page:Number(s.current_page||1),last_page:Number(s.last_page||1),per_page:Number(s.per_page||n.length||15),total:Number(s.total||n.length)}}},async download(i,e,t={}){let n=jm(i,t.params),s=Xm(t);delete s.Accept;let r=await fetch(n,{method:t.method||"GET",headers:s,credentials:"same-origin"});if(!r.ok){let l=await Ym(r);throw r.status===401&&(ha(),Su()),new Yr(l?.message||`Download failed (${r.status})`,r.status,l?.errors||null,l)}let o=await r.blob(),a=URL.createObjectURL(o),c=document.createElement("a");return c.href=a,c.download=e||r.headers.get("content-disposition")?.match(/filename="?([^";]+)"?/i)?.[1]||"download",document.body.appendChild(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(a),4e3),o}}});var Jm={};wu(Jm,{isCeo:()=>Tu,store:()=>Oe,userRole:()=>Zm});function Zm(){return(Oe.get("user")?.role||"ceo").toLowerCase()}function Tu(){return Zm()==="ceo"}var Au,Oe,Dn=Wm(()=>{Ft();Au=class extends EventTarget{constructor(){super(),this.state={user:ua(),token:Ti(),route:{name:"dashboard",params:{}},wsStatus:"connecting",departments:[],employees:[],projects:[],layout:null,positions:[],notifications:[],unreadNotifications:0,pendingApprovals:0,unreadMessages:0,activeMeeting:null,officeEvents:[]}}get(e){return this.state[e]}set(e,t){this.state[e]=t,this.emit(`change:${e}`,t),this.emit("change",{key:e,value:t})}patch(e){for(let[t,n]of Object.entries(e))this.set(t,n)}on(e,t){return this.addEventListener(e,t),()=>this.removeEventListener(e,t)}emit(e,t=null){this.dispatchEvent(new CustomEvent(e,{detail:t}))}},Oe=new Au});var Bv=V0((pl,xh)=>{(function(e,t){typeof pl=="object"&&typeof xh=="object"?xh.exports=t():typeof define=="function"&&define.amd?define([],t):typeof pl=="object"?pl.Pusher=t():e.Pusher=t()})(self,()=>(()=>{var i={594(s,r){"use strict";var o=this&&this.__extends||function(){var g=function(p,w){return g=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(S,x){S.__proto__=x}||function(S,x){for(var k in x)x.hasOwnProperty(k)&&(S[k]=x[k])},g(p,w)};return function(p,w){g(p,w);function S(){this.constructor=p}p.prototype=w===null?Object.create(w):(S.prototype=w.prototype,new S)}}();Object.defineProperty(r,"__esModule",{value:!0});var a=256,c=function(){function g(p){p===void 0&&(p="="),this._paddingCharacter=p}return g.prototype.encodedLength=function(p){return this._paddingCharacter?(p+2)/3*4|0:(p*8+5)/6|0},g.prototype.encode=function(p){for(var w="",S=0;S<p.length-2;S+=3){var x=p[S]<<16|p[S+1]<<8|p[S+2];w+=this._encodeByte(x>>>3*6&63),w+=this._encodeByte(x>>>2*6&63),w+=this._encodeByte(x>>>1*6&63),w+=this._encodeByte(x>>>0*6&63)}var k=p.length-S;if(k>0){var x=p[S]<<16|(k===2?p[S+1]<<8:0);w+=this._encodeByte(x>>>3*6&63),w+=this._encodeByte(x>>>2*6&63),k===2?w+=this._encodeByte(x>>>1*6&63):w+=this._paddingCharacter||"",w+=this._paddingCharacter||""}return w},g.prototype.maxDecodedLength=function(p){return this._paddingCharacter?p/4*3|0:(p*6+7)/8|0},g.prototype.decodedLength=function(p){return this.maxDecodedLength(p.length-this._getPaddingLength(p))},g.prototype.decode=function(p){if(p.length===0)return new Uint8Array(0);for(var w=this._getPaddingLength(p),S=p.length-w,x=new Uint8Array(this.maxDecodedLength(S)),k=0,C=0,P=0,O=0,A=0,E=0,D=0;C<S-4;C+=4)O=this._decodeChar(p.charCodeAt(C+0)),A=this._decodeChar(p.charCodeAt(C+1)),E=this._decodeChar(p.charCodeAt(C+2)),D=this._decodeChar(p.charCodeAt(C+3)),x[k++]=O<<2|A>>>4,x[k++]=A<<4|E>>>2,x[k++]=E<<6|D,P|=O&a,P|=A&a,P|=E&a,P|=D&a;if(C<S-1&&(O=this._decodeChar(p.charCodeAt(C)),A=this._decodeChar(p.charCodeAt(C+1)),x[k++]=O<<2|A>>>4,P|=O&a,P|=A&a),C<S-2&&(E=this._decodeChar(p.charCodeAt(C+2)),x[k++]=A<<4|E>>>2,P|=E&a),C<S-3&&(D=this._decodeChar(p.charCodeAt(C+3)),x[k++]=E<<6|D,P|=D&a),P!==0)throw new Error("Base64Coder: incorrect characters for decoding");return x},g.prototype._encodeByte=function(p){var w=p;return w+=65,w+=25-p>>>8&6,w+=51-p>>>8&-75,w+=61-p>>>8&-15,w+=62-p>>>8&3,String.fromCharCode(w)},g.prototype._decodeChar=function(p){var w=a;return w+=(42-p&p-44)>>>8&-a+p-43+62,w+=(46-p&p-48)>>>8&-a+p-47+63,w+=(47-p&p-58)>>>8&-a+p-48+52,w+=(64-p&p-91)>>>8&-a+p-65+0,w+=(96-p&p-123)>>>8&-a+p-97+26,w},g.prototype._getPaddingLength=function(p){var w=0;if(this._paddingCharacter){for(var S=p.length-1;S>=0&&p[S]===this._paddingCharacter;S--)w++;if(p.length<4||w>2)throw new Error("Base64Coder: incorrect padding")}return w},g}();r.Coder=c;var l=new c;function d(g){return l.encode(g)}r.encode=d;function u(g){return l.decode(g)}r.decode=u;var h=function(g){o(p,g);function p(){return g!==null&&g.apply(this,arguments)||this}return p.prototype._encodeByte=function(w){var S=w;return S+=65,S+=25-w>>>8&6,S+=51-w>>>8&-75,S+=61-w>>>8&-13,S+=62-w>>>8&49,String.fromCharCode(S)},p.prototype._decodeChar=function(w){var S=a;return S+=(44-w&w-46)>>>8&-a+w-45+62,S+=(94-w&w-96)>>>8&-a+w-95+63,S+=(47-w&w-58)>>>8&-a+w-48+52,S+=(64-w&w-91)>>>8&-a+w-65+0,S+=(96-w&w-123)>>>8&-a+w-97+26,S},p}(c);r.URLSafeCoder=h;var f=new h;function v(g){return f.encode(g)}r.encodeURLSafe=v;function _(g){return f.decode(g)}r.decodeURLSafe=_,r.encodedLength=function(g){return l.encodedLength(g)},r.maxDecodedLength=function(g){return l.maxDecodedLength(g)},r.decodedLength=function(g){return l.decodedLength(g)}},978(s,r){"use strict";var o;o={value:!0};var a="utf8: invalid string",c="utf8: invalid source encoding";function l(h){for(var f=new Uint8Array(d(h)),v=0,_=0;_<h.length;_++){var g=h.charCodeAt(_);g<128?f[v++]=g:g<2048?(f[v++]=192|g>>6,f[v++]=128|g&63):g<55296?(f[v++]=224|g>>12,f[v++]=128|g>>6&63,f[v++]=128|g&63):(_++,g=(g&1023)<<10,g|=h.charCodeAt(_)&1023,g+=65536,f[v++]=240|g>>18,f[v++]=128|g>>12&63,f[v++]=128|g>>6&63,f[v++]=128|g&63)}return f}o=l;function d(h){for(var f=0,v=0;v<h.length;v++){var _=h.charCodeAt(v);if(_<128)f+=1;else if(_<2048)f+=2;else if(_<55296)f+=3;else if(_<=57343){if(v>=h.length-1)throw new Error(a);v++,f+=4}else throw new Error(a)}return f}o=d;function u(h){for(var f=[],v=0;v<h.length;v++){var _=h[v];if(_&128){var g=void 0;if(_<224){if(v>=h.length)throw new Error(c);var p=h[++v];if((p&192)!==128)throw new Error(c);_=(_&31)<<6|p&63,g=128}else if(_<240){if(v>=h.length-1)throw new Error(c);var p=h[++v],w=h[++v];if((p&192)!==128||(w&192)!==128)throw new Error(c);_=(_&15)<<12|(p&63)<<6|w&63,g=2048}else if(_<248){if(v>=h.length-2)throw new Error(c);var p=h[++v],w=h[++v],S=h[++v];if((p&192)!==128||(w&192)!==128||(S&192)!==128)throw new Error(c);_=(_&15)<<18|(p&63)<<12|(w&63)<<6|S&63,g=65536}else throw new Error(c);if(_<g||_>=55296&&_<=57343)throw new Error(c);if(_>=65536){if(_>1114111)throw new Error(c);_-=65536,f.push(String.fromCharCode(55296|_>>10)),_=56320|_&1023}}f.push(String.fromCharCode(_))}return f.join("")}r.D4=u},721(s,r,o){s.exports=o(207).default},207(s,r,o){"use strict";o.d(r,{default:()=>Cc});class a{constructor(m,b){this.lastId=0,this.prefix=m,this.name=b}create(m){this.lastId++;var b=this.lastId,R=this.prefix+b,N=this.name+"["+b+"]",ee=!1,pe=function(){ee||(m.apply(null,arguments),ee=!0)};return this[b]=pe,{number:b,id:R,name:N,callback:pe}}remove(m){delete this[m.number]}}var c=new a("_pusher_script_","Pusher.ScriptReceivers"),l={VERSION:"8.6.0",PROTOCOL:7,wsPort:80,wssPort:443,wsPath:"",httpHost:"sockjs.pusher.com",httpPort:80,httpsPort:443,httpPath:"/pusher",stats_host:"stats.pusher.com",authEndpoint:"/pusher/auth",authTransport:"ajax",activityTimeout:12e4,pongTimeout:3e4,unavailableTimeout:1e4,userAuthentication:{endpoint:"/pusher/user-auth",transport:"ajax"},channelAuthorization:{endpoint:"/pusher/auth",transport:"ajax"},cdn_http:"http://js.pusher.com",cdn_https:"https://js.pusher.com",dependency_suffix:""};let d=l;class u{constructor(m){this.options=m,this.receivers=m.receivers||c,this.loading={}}load(m,b,R){var N=this;if(N.loading[m]&&N.loading[m].length>0)N.loading[m].push(R);else{N.loading[m]=[R];var ee=at.createScriptRequest(N.getPath(m,b)),pe=N.receivers.create(function(ke){if(N.receivers.remove(pe),N.loading[m]){var nt=N.loading[m];delete N.loading[m];for(var xt=function(en){en||ee.cleanup()},At=0;At<nt.length;At++)nt[At](ke,xt)}});ee.send(pe)}}getRoot(m){var b,R=at.getDocument().location.protocol;return m&&m.useTLS||R==="https:"?b=this.options.cdn_https:b=this.options.cdn_http,b.replace(/\/*$/,"")+"/"+this.options.version}getPath(m,b){return this.getRoot(b)+"/"+m+this.options.suffix+".js"}}var h=new a("_pusher_dependencies","Pusher.DependenciesReceivers"),f=new u({cdn_http:d.cdn_http,cdn_https:d.cdn_https,version:d.VERSION,suffix:d.dependency_suffix,receivers:h});let v={baseUrl:"https://pusher.com",urls:{authenticationEndpoint:{path:"/docs/channels/server_api/authenticating_users"},authorizationEndpoint:{path:"/docs/channels/server_api/authorizing-users/"},javascriptQuickStart:{path:"/docs/javascript_quick_start"},triggeringClientEvents:{path:"/docs/client_api_guide/client_events#trigger-events"},encryptedChannelSupport:{fullUrl:"https://github.com/pusher/pusher-js/tree/cc491015371a4bde5743d1c87a0fbac0feb53195#encrypted-channel-support"}}},g={buildLogSuffix:function(y){let m="See:",b=v.urls[y];if(!b)return"";let R;return b.fullUrl?R=b.fullUrl:b.path&&(R=v.baseUrl+b.path),R?`${m} ${R}`:""}};var p;(function(y){y.UserAuthentication="user-authentication",y.ChannelAuthorization="channel-authorization"})(p||(p={}));class w extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class S extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class x extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class k extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class C extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class P extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class O extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class A extends Error{constructor(m){super(m),Object.setPrototypeOf(this,new.target.prototype)}}class E extends Error{constructor(m,b){super(b),this.status=m,Object.setPrototypeOf(this,new.target.prototype)}}let V=function(y,m,b,R,N){let ee=at.createXHR();ee.open("POST",b.endpoint,!0),ee.setRequestHeader("Content-Type","application/x-www-form-urlencoded");for(var pe in b.headers)ee.setRequestHeader(pe,b.headers[pe]);if(b.headersProvider!=null){let ke=b.headersProvider();for(var pe in ke)ee.setRequestHeader(pe,ke[pe])}return ee.onreadystatechange=function(){if(ee.readyState===4)if(ee.status===200){let ke,nt=!1;try{ke=JSON.parse(ee.responseText),nt=!0}catch{N(new E(200,`JSON returned from ${R.toString()} endpoint was invalid, yet status code was 200. Data was: ${ee.responseText}`),null)}nt&&N(null,ke)}else{let ke="";switch(R){case p.UserAuthentication:ke=g.buildLogSuffix("authenticationEndpoint");break;case p.ChannelAuthorization:ke=`Clients must be authorized to join private or presence channels. ${g.buildLogSuffix("authorizationEndpoint")}`;break}N(new E(ee.status,`Unable to retrieve auth string from ${R.toString()} endpoint - received status: ${ee.status} from ${b.endpoint}. ${ke}`),null)}},ee.send(m),ee};function H(y){return He(se(y))}for(var W=String.fromCharCode,J="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",Y={},ae=0,K=J.length;ae<K;ae++)Y[J.charAt(ae)]=ae;var ie=function(y){var m=y.charCodeAt(0);return m<128?y:m<2048?W(192|m>>>6)+W(128|m&63):W(224|m>>>12&15)+W(128|m>>>6&63)+W(128|m&63)},se=function(y){return y.replace(/[^\x00-\x7F]/g,ie)},we=function(y){var m=[0,2,1][y.length%3],b=y.charCodeAt(0)<<16|(y.length>1?y.charCodeAt(1):0)<<8|(y.length>2?y.charCodeAt(2):0),R=[J.charAt(b>>>18),J.charAt(b>>>12&63),m>=2?"=":J.charAt(b>>>6&63),m>=1?"=":J.charAt(b&63)];return R.join("")},He=typeof window<"u"&&window.btoa||function(y){return y.replace(/[\s\S]{1,3}/g,we)};class ht{constructor(m,b,R,N){this.clear=b,this.timer=m(()=>{this.timer&&(this.timer=N(this.timer))},R)}isRunning(){return this.timer!==null}ensureAborted(){this.timer&&(this.clear(this.timer),this.timer=null)}}let Q=ht;function oe(y){window.clearTimeout(y)}function Ae(y){window.clearInterval(y)}class fe extends Q{constructor(m,b){super(setTimeout,oe,m,function(R){return b(),null})}}class Ue extends Q{constructor(m,b){super(setInterval,Ae,m,function(R){return b(),R})}}var je={now(){return Date.now?Date.now():new Date().valueOf()},defer(y){return new fe(0,y)},method(y,...m){var b=Array.prototype.slice.call(arguments,1);return function(R){return R[y].apply(R,b.concat(arguments))}}};let ze=je;function rt(y,...m){for(var b=0;b<m.length;b++){var R=m[b];for(var N in R)N==="__proto__"||N==="constructor"||N==="prototype"||(R[N]&&R[N].constructor&&R[N].constructor===Object?y[N]=rt(y[N]||{},R[N]):y[N]=R[N])}return y}function ft(){for(var y=["Pusher"],m=0;m<arguments.length;m++)typeof arguments[m]=="string"?y.push(arguments[m]):y.push(ge(arguments[m]));return y.join(" : ")}function Lt(y,m){var b=Array.prototype.indexOf;if(y===null)return-1;if(b&&y.indexOf===b)return y.indexOf(m);for(var R=0,N=y.length;R<N;R++)if(y[R]===m)return R;return-1}function B(y,m){for(var b in y)Object.prototype.hasOwnProperty.call(y,b)&&m(y[b],b,y)}function vn(y){var m=[];return B(y,function(b,R){m.push(R)}),m}function dt(y){var m=[];return B(y,function(b){m.push(b)}),m}function et(y,m,b){for(var R=0;R<y.length;R++)m.call(b||window,y[R],R,y)}function $e(y,m){for(var b=[],R=0;R<y.length;R++)b.push(m(y[R],R,y,b));return b}function Mt(y,m){var b={};return B(y,function(R,N){b[N]=m(R)}),b}function Pe(y,m){m=m||function(N){return!!N};for(var b=[],R=0;R<y.length;R++)m(y[R],R,y,b)&&b.push(y[R]);return b}function L(y,m){var b={};return B(y,function(R,N){(m&&m(R,N,y,b)||R)&&(b[N]=R)}),b}function M(y){var m=[];return B(y,function(b,R){m.push([R,b])}),m}function G(y,m){for(var b=0;b<y.length;b++)if(m(y[b],b,y))return!0;return!1}function ne(y,m){for(var b=0;b<y.length;b++)if(!m(y[b],b,y))return!1;return!0}function ce(y){return Mt(y,function(m){return m===null?"":(typeof m=="object"&&(m=ge(m)),encodeURIComponent(H(m.toString())))})}function te(y){var m=L(y,function(R){return R!==void 0}),b=$e(M(ce(m)),ze.method("join","=")).join("&");return b}function Le(y){var m=[],b=[];return function R(N,ee){var pe,ke,nt;switch(typeof N){case"object":if(!N)return null;for(pe=0;pe<m.length;pe+=1)if(m[pe]===N)return{$ref:b[pe]};if(m.push(N),b.push(ee),Object.prototype.toString.apply(N)==="[object Array]")for(nt=[],pe=0;pe<N.length;pe+=1)nt[pe]=R(N[pe],ee+"["+pe+"]");else{nt={};for(ke in N)Object.prototype.hasOwnProperty.call(N,ke)&&(nt[ke]=R(N[ke],ee+"["+JSON.stringify(ke)+"]"))}return nt;case"number":case"string":case"boolean":return N}}(y,"$")}function ge(y){try{return JSON.stringify(y)}catch{return JSON.stringify(Le(y))}}class Ee{constructor(){this.globalLog=m=>{window.console&&window.console.log&&window.console.log(m)}}debug(...m){this.log(this.globalLog,m)}warn(...m){this.log(this.globalLogWarn,m)}error(...m){this.log(this.globalLogError,m)}globalLogWarn(m){window.console&&window.console.warn?window.console.warn(m):this.globalLog(m)}globalLogError(m){window.console&&window.console.error?window.console.error(m):this.globalLogWarn(m)}log(m,...b){var R=ft.apply(this,arguments);Cc.log?Cc.log(R):Cc.logToConsole&&m.bind(this)(R)}}let Fe=new Ee;var he=function(y,m,b,R,N){(b.headers!==void 0||b.headersProvider!=null)&&Fe.warn(`To send headers with the ${R.toString()} request, you must use AJAX, rather than JSONP.`);var ee=y.nextAuthCallbackID.toString();y.nextAuthCallbackID++;var pe=y.getDocument(),ke=pe.createElement("script");y.auth_callbacks[ee]=function(At){N(null,At)};var nt="Pusher.auth_callbacks['"+ee+"']";ke.src=b.endpoint+"?callback="+encodeURIComponent(nt)+"&"+m;var xt=pe.getElementsByTagName("head")[0]||pe.documentElement;xt.insertBefore(ke,xt.firstChild)};let Te=he;class qe{constructor(m){this.src=m}send(m){var b=this,R="Error loading "+b.src;b.script=document.createElement("script"),b.script.id=m.id,b.script.src=b.src,b.script.type="text/javascript",b.script.charset="UTF-8",b.script.addEventListener?(b.script.onerror=function(){m.callback(R)},b.script.onload=function(){m.callback(null)}):b.script.onreadystatechange=function(){(b.script.readyState==="loaded"||b.script.readyState==="complete")&&m.callback(null)},b.script.async===void 0&&document.attachEvent&&/opera/i.test(navigator.userAgent)?(b.errorScript=document.createElement("script"),b.errorScript.id=m.id+"_error",b.errorScript.text=m.name+"('"+R+"');",b.script.async=b.errorScript.async=!1):b.script.async=!0;var N=document.getElementsByTagName("head")[0];N.insertBefore(b.script,N.firstChild),b.errorScript&&N.insertBefore(b.errorScript,b.script.nextSibling)}cleanup(){this.script&&(this.script.onload=this.script.onerror=null,this.script.onreadystatechange=null),this.script&&this.script.parentNode&&this.script.parentNode.removeChild(this.script),this.errorScript&&this.errorScript.parentNode&&this.errorScript.parentNode.removeChild(this.errorScript),this.script=null,this.errorScript=null}}class Ke{constructor(m,b){this.url=m,this.data=b}send(m){if(!this.request){var b=te(this.data),R=this.url+"/"+m.number+"?"+b;this.request=at.createScriptRequest(R),this.request.send(m)}}cleanup(){this.request&&this.request.cleanup()}}var Ce=function(y,m){return function(b,R){var N="http"+(m?"s":"")+"://",ee=N+(y.host||y.options.host)+y.options.path,pe=at.createJSONPRequest(ee,b),ke=at.ScriptReceivers.create(function(nt,xt){c.remove(ke),pe.cleanup(),xt&&xt.host&&(y.host=xt.host),R&&R(nt,xt)});pe.send(ke)}},mt={name:"jsonp",getAgent:Ce};let ot=mt;function Et(y,m,b){var R=y+(m.useTLS?"s":""),N=m.useTLS?m.hostTLS:m.hostNonTLS;return R+"://"+N+b}function F(y,m){var b="/app/"+y,R="?protocol="+d.PROTOCOL+"&client=js&version="+d.VERSION+(m?"&"+m:"");return b+R}var be={getInitial:function(y,m){var b=(m.httpPath||"")+F(y,"flash=false");return Et("ws",m,b)}},Z={getInitial:function(y,m){var b=(m.httpPath||"/pusher")+F(y);return Et("http",m,b)}},re={getInitial:function(y,m){return Et("http",m,m.httpPath||"/pusher")},getPath:function(y,m){return F(y)}};class Se{constructor(){this._callbacks={}}get(m){return this._callbacks[ye(m)]}add(m,b,R){var N=ye(m);this._callbacks[N]=this._callbacks[N]||[],this._callbacks[N].push({fn:b,context:R})}remove(m,b,R){if(!m&&!b&&!R){this._callbacks={};return}var N=m?[ye(m)]:vn(this._callbacks);b||R?this.removeCallback(N,b,R):this.removeAllCallbacks(N)}removeCallback(m,b,R){et(m,function(N){this._callbacks[N]=Pe(this._callbacks[N]||[],function(ee){return b&&b!==ee.fn||R&&R!==ee.context}),this._callbacks[N].length===0&&delete this._callbacks[N]},this)}removeAllCallbacks(m){et(m,function(b){delete this._callbacks[b]},this)}}function ye(y){return"_"+y}class We{constructor(m){this.callbacks=new Se,this.global_callbacks=[],this.failThrough=m}bind(m,b,R){return this.callbacks.add(m,b,R),this}bind_global(m){return this.global_callbacks.push(m),this}unbind(m,b,R){return this.callbacks.remove(m,b,R),this}unbind_global(m){return m?(this.global_callbacks=Pe(this.global_callbacks||[],b=>b!==m),this):(this.global_callbacks=[],this)}unbind_all(){return this.unbind(),this.unbind_global(),this}emit(m,b,R){for(var N=0;N<this.global_callbacks.length;N++)this.global_callbacks[N](m,b);var ee=this.callbacks.get(m),pe=[];if(R?pe.push(b,R):b&&pe.push(b),ee&&ee.length>0)for(var N=0;N<ee.length;N++)ee[N].fn.apply(ee[N].context||window,pe);else this.failThrough&&this.failThrough(m,b);return this}}class Ut extends We{constructor(m,b,R,N,ee){super(),this.initialize=at.transportConnectionInitializer,this.hooks=m,this.name=b,this.priority=R,this.key=N,this.options=ee,this.state="new",this.timeline=ee.timeline,this.activityTimeout=ee.activityTimeout,this.id=this.timeline.generateUniqueID()}handlesActivityChecks(){return!!this.hooks.handlesActivityChecks}supportsPing(){return!!this.hooks.supportsPing}connect(){if(this.socket||this.state!=="initialized")return!1;var m=this.hooks.urls.getInitial(this.key,this.options);try{this.socket=this.hooks.getSocket(m,this.options)}catch(b){return ze.defer(()=>{this.onError(b),this.changeState("closed")}),!1}return this.bindListeners(),Fe.debug("Connecting",{transport:this.name,url:m}),this.changeState("connecting"),!0}close(){return this.socket?(this.socket.close(),!0):!1}send(m){return this.state==="open"?(ze.defer(()=>{this.socket&&this.socket.send(m)}),!0):!1}ping(){this.state==="open"&&this.supportsPing()&&this.socket.ping()}onOpen(){this.hooks.beforeOpen&&this.hooks.beforeOpen(this.socket,this.hooks.urls.getPath(this.key,this.options)),this.changeState("open"),this.socket.onopen=void 0}onError(m){this.emit("error",{type:"WebSocketError",error:m}),this.timeline.error(this.buildTimelineMessage({error:m.toString()}))}onClose(m){m?this.changeState("closed",{code:m.code,reason:m.reason,wasClean:m.wasClean}):this.changeState("closed"),this.unbindListeners(),this.socket=void 0}onMessage(m){this.emit("message",m)}onActivity(){this.emit("activity")}bindListeners(){this.socket.onopen=()=>{this.onOpen()},this.socket.onerror=m=>{this.onError(m)},this.socket.onclose=m=>{this.onClose(m)},this.socket.onmessage=m=>{this.onMessage(m)},this.supportsPing()&&(this.socket.onactivity=()=>{this.onActivity()})}unbindListeners(){this.socket&&(this.socket.onopen=void 0,this.socket.onerror=void 0,this.socket.onclose=void 0,this.socket.onmessage=void 0,this.supportsPing()&&(this.socket.onactivity=void 0))}changeState(m,b){this.state=m,this.timeline.info(this.buildTimelineMessage({state:m,params:b})),this.emit(m,b)}buildTimelineMessage(m){return rt({cid:this.id},m)}}class Ht{constructor(m){this.hooks=m}isSupported(m){return this.hooks.isSupported(m)}createConnection(m,b,R,N){return new Ut(this.hooks,m,b,R,N)}}var wt=new Ht({urls:be,handlesActivityChecks:!1,supportsPing:!1,isInitialized:function(){return!!at.getWebSocketAPI()},isSupported:function(){return!!at.getWebSocketAPI()},getSocket:function(y){return at.createWebSocket(y)}}),zn={urls:Z,handlesActivityChecks:!1,supportsPing:!0,isInitialized:function(){return!0}},ci=rt({getSocket:function(y){return at.HTTPFactory.createStreamingSocket(y)}},zn),oa=rt({getSocket:function(y){return at.HTTPFactory.createPollingSocket(y)}},zn),aa={isSupported:function(){return at.isXHRSupported()}},Zi=new Ht(rt({},ci,aa)),ca=new Ht(rt({},oa,aa)),Ec={ws:wt,xhr_streaming:Zi,xhr_polling:ca};let rr=Ec;var jr=new Ht({file:"sockjs",urls:re,handlesActivityChecks:!0,supportsPing:!1,isSupported:function(){return!0},isInitialized:function(){return window.SockJS!==void 0},getSocket:function(y,m){return new window.SockJS(y,null,{js_path:f.getPath("sockjs",{useTLS:m.useTLS}),ignore_null_origin:m.ignoreNullOrigin})},beforeOpen:function(y,m){y.send(JSON.stringify({path:m}))}}),la={isSupported:function(y){var m=at.isXDRSupported(y.useTLS);return m}},Xr=new Ht(rt({},ci,la)),Mc=new Ht(rt({},oa,la));rr.xdr_streaming=Xr,rr.xdr_polling=Mc,rr.sockjs=jr;let Ac=rr;class pu extends We{constructor(){super();var m=this;typeof window<"u"&&window.addEventListener!==void 0&&(window.addEventListener("online",function(){m.emit("online")},!1),window.addEventListener("offline",function(){m.emit("offline")},!1))}isOnline(){return window.navigator.onLine===void 0?!0:window.navigator.onLine}}var mu=new pu;class gu{constructor(m,b,R){this.manager=m,this.transport=b,this.minPingDelay=R.minPingDelay,this.maxPingDelay=R.maxPingDelay,this.pingDelay=void 0}createConnection(m,b,R,N){N=rt({},N,{activityTimeout:this.pingDelay});var ee=this.transport.createConnection(m,b,R,N),pe=null,ke=function(){ee.unbind("open",ke),ee.bind("closed",nt),pe=ze.now()},nt=xt=>{if(ee.unbind("closed",nt),xt.code===1002||xt.code===1003)this.manager.reportDeath();else if(!xt.wasClean&&pe){var At=ze.now()-pe;At<2*this.maxPingDelay&&(this.manager.reportDeath(),this.pingDelay=Math.max(At/2,this.minPingDelay))}};return ee.bind("open",ke),ee}isSupported(m){return this.manager.isAlive()&&this.transport.isSupported(m)}}let T={decodeMessage:function(y){try{var m=JSON.parse(y.data),b=m.data;if(typeof b=="string")try{b=JSON.parse(m.data)}catch{}var R={event:m.event,channel:m.channel,data:b};return m.user_id&&(R.user_id=m.user_id),R}catch(N){throw{type:"MessageParseError",error:N,data:y.data}}},encodeMessage:function(y){return JSON.stringify(y)},processHandshake:function(y){var m=T.decodeMessage(y);if(m.event==="pusher:connection_established"){if(!m.data.activity_timeout)throw"No activity timeout specified in handshake";return{action:"connected",id:m.data.socket_id,activityTimeout:m.data.activity_timeout*1e3}}else{if(m.event==="pusher:error")return{action:this.getCloseAction(m.data),error:this.getCloseError(m.data)};throw"Invalid handshake"}},getCloseAction:function(y){return y.code<4e3?y.code>=1002&&y.code<=1004?"backoff":null:y.code===4e3?"tls_only":y.code<4100?"refused":y.code<4200?"backoff":y.code<4300?"retry":"refused"},getCloseError:function(y){return y.code!==1e3&&y.code!==1001?{type:"PusherError",data:{code:y.code,message:y.reason||y.message}}:null}},z=T;class j extends We{constructor(m,b){super(),this.id=m,this.transport=b,this.activityTimeout=b.activityTimeout,this.bindListeners()}handlesActivityChecks(){return this.transport.handlesActivityChecks()}send(m){return this.transport.send(m)}send_event(m,b,R){var N={event:m,data:b};return R&&(N.channel=R),Fe.debug("Event sent",N),this.send(z.encodeMessage(N))}ping(){this.transport.supportsPing()?this.transport.ping():this.send_event("pusher:ping",{})}close(){this.transport.close()}bindListeners(){var m={message:R=>{var N;try{N=z.decodeMessage(R)}catch(ee){this.emit("error",{type:"MessageParseError",error:ee,data:R.data})}if(N!==void 0){switch(Fe.debug("Event recd",N),N.event){case"pusher:error":this.emit("error",{type:"PusherError",data:N.data});break;case"pusher:ping":this.emit("ping");break;case"pusher:pong":this.emit("pong");break}this.emit("message",N)}},activity:()=>{this.emit("activity")},error:R=>{this.emit("error",R)},closed:R=>{b(),R&&R.code&&this.handleCloseEvent(R),this.transport=null,this.emit("closed")}},b=()=>{B(m,(R,N)=>{this.transport.unbind(N,R)})};B(m,(R,N)=>{this.transport.bind(N,R)})}handleCloseEvent(m){var b=z.getCloseAction(m),R=z.getCloseError(m);R&&this.emit("error",R),b&&this.emit(b,{action:b,error:R})}}class X{constructor(m,b){this.transport=m,this.callback=b,this.bindListeners()}close(){this.unbindListeners(),this.transport.close()}bindListeners(){this.onMessage=m=>{this.unbindListeners();var b;try{b=z.processHandshake(m)}catch(R){this.finish("error",{error:R}),this.transport.close();return}b.action==="connected"?this.finish("connected",{connection:new j(b.id,this.transport),activityTimeout:b.activityTimeout}):(this.finish(b.action,{error:b.error}),this.transport.close())},this.onClosed=m=>{this.unbindListeners();var b=z.getCloseAction(m)||"backoff",R=z.getCloseError(m);this.finish(b,{error:R})},this.transport.bind("message",this.onMessage),this.transport.bind("closed",this.onClosed)}unbindListeners(){this.transport.unbind("message",this.onMessage),this.transport.unbind("closed",this.onClosed)}finish(m,b){this.callback(rt({transport:this.transport,action:m},b))}}class ${constructor(m,b){this.timeline=m,this.options=b||{}}send(m,b){this.timeline.isEmpty()||this.timeline.send(at.TimelineTransport.getAgent(this,m),b)}}class ue extends We{constructor(m,b){super(function(R,N){Fe.debug("No callbacks on "+m+" for "+R)}),this.name=m,this.pusher=b,this.subscribed=!1,this.subscriptionPending=!1,this.subscriptionCancelled=!1}authorize(m,b){return b(null,{auth:""})}trigger(m,b){if(m.indexOf("client-")!==0)throw new w("Event '"+m+"' does not start with 'client-'");if(!this.subscribed){var R=g.buildLogSuffix("triggeringClientEvents");Fe.warn(`Client event triggered before channel 'subscription_succeeded' event . ${R}`)}return this.pusher.send_event(m,b,this.name)}disconnect(){this.subscribed=!1,this.subscriptionPending=!1}handleEvent(m){var b=m.event,R=m.data;if(b==="pusher_internal:subscription_succeeded")this.handleSubscriptionSucceededEvent(m);else if(b==="pusher_internal:subscription_count")this.handleSubscriptionCountEvent(m);else if(b.indexOf("pusher_internal:")!==0){var N={};this.emit(b,R,N)}}handleSubscriptionSucceededEvent(m){this.subscriptionPending=!1,this.subscribed=!0,this.subscriptionCancelled?this.pusher.unsubscribe(this.name):this.emit("pusher:subscription_succeeded",m.data)}handleSubscriptionCountEvent(m){m.data.subscription_count&&(this.subscriptionCount=m.data.subscription_count),this.emit("pusher:subscription_count",m.data)}subscribe(){this.subscribed||(this.subscriptionPending=!0,this.subscriptionCancelled=!1,this.authorize(this.pusher.connection.socket_id,(m,b)=>{m?(this.subscriptionPending=!1,Fe.error(m.toString()),this.emit("pusher:subscription_error",Object.assign({},{type:"AuthError",error:m.message},m instanceof E?{status:m.status}:{}))):this.pusher.send_event("pusher:subscribe",{auth:b.auth,channel_data:b.channel_data,channel:this.name})}))}unsubscribe(){this.subscribed=!1,this.pusher.send_event("pusher:unsubscribe",{channel:this.name})}cancelSubscription(){this.subscriptionCancelled=!0}reinstateSubscription(){this.subscriptionCancelled=!1}}class xe extends ue{authorize(m,b){return this.pusher.config.channelAuthorizer({channelName:this.name,socketId:m},b)}}class Ne{constructor(){this.reset()}get(m){return Object.prototype.hasOwnProperty.call(this.members,m)?{id:m,info:this.members[m]}:null}each(m){B(this.members,(b,R)=>{m(this.get(R))})}setMyID(m){this.myID=m}onSubscription(m){this.members=m.presence.hash,this.count=m.presence.count,this.me=this.get(this.myID)}addMember(m){return this.get(m.user_id)===null&&this.count++,this.members[m.user_id]=m.user_info,this.get(m.user_id)}removeMember(m){var b=this.get(m.user_id);return b&&(delete this.members[m.user_id],this.count--),b}reset(){this.members={},this.count=0,this.myID=null,this.me=null}}var De=function(y,m,b,R){function N(ee){return ee instanceof b?ee:new b(function(pe){pe(ee)})}return new(b||(b=Promise))(function(ee,pe){function ke(At){try{xt(R.next(At))}catch(en){pe(en)}}function nt(At){try{xt(R.throw(At))}catch(en){pe(en)}}function xt(At){At.done?ee(At.value):N(At.value).then(ke,nt)}xt((R=R.apply(y,m||[])).next())})};class Je extends xe{constructor(m,b){super(m,b),this.members=new Ne}authorize(m,b){super.authorize(m,(R,N)=>De(this,void 0,void 0,function*(){if(!R)if(N=N,N.channel_data!=null){var ee=JSON.parse(N.channel_data);this.members.setMyID(ee.user_id)}else if(yield this.pusher.user.signinDonePromise,this.pusher.user.user_data!=null)this.members.setMyID(this.pusher.user.user_data.id);else{let pe=g.buildLogSuffix("authorizationEndpoint");Fe.error(`Invalid auth response for channel '${this.name}', expected 'channel_data' field. ${pe}, or the user should be signed in.`),b("Invalid auth response");return}b(R,N)}))}handleEvent(m){var b=m.event;if(b.indexOf("pusher_internal:")===0)this.handleInternalEvent(m);else{var R=m.data,N={};m.user_id&&(N.user_id=m.user_id),this.emit(b,R,N)}}handleInternalEvent(m){var b=m.event,R=m.data;switch(b){case"pusher_internal:subscription_succeeded":this.handleSubscriptionSucceededEvent(m);break;case"pusher_internal:subscription_count":this.handleSubscriptionCountEvent(m);break;case"pusher_internal:member_added":var N=this.members.addMember(R);this.emit("pusher:member_added",N);break;case"pusher_internal:member_removed":var ee=this.members.removeMember(R);ee&&this.emit("pusher:member_removed",ee);break}}handleSubscriptionSucceededEvent(m){this.subscriptionPending=!1,this.subscribed=!0,this.subscriptionCancelled?this.pusher.unsubscribe(this.name):(this.members.onSubscription(m.data),this.emit("pusher:subscription_succeeded",this.members))}disconnect(){this.members.reset(),super.disconnect()}}var tt=o(978),Ie=o(594);class _t extends xe{constructor(m,b,R){super(m,b),this.key=null,this.nacl=R}authorize(m,b){super.authorize(m,(R,N)=>{if(R){b(R,N);return}let ee=N.shared_secret;if(!ee){b(new Error(`No shared_secret key in auth payload for encrypted channel: ${this.name}`),null);return}this.key=(0,Ie.decode)(ee),delete N.shared_secret,b(null,N)})}trigger(m,b){throw new P("Client events are not currently supported for encrypted channels")}handleEvent(m){var b=m.event,R=m.data;if(b.indexOf("pusher_internal:")===0||b.indexOf("pusher:")===0){super.handleEvent(m);return}this.handleEncryptedEvent(b,R)}handleEncryptedEvent(m,b){if(!this.key){Fe.debug("Received encrypted event before key has been retrieved from the authEndpoint");return}if(!b.ciphertext||!b.nonce){Fe.error("Unexpected format for encrypted event, expected object with `ciphertext` and `nonce` fields, got: "+b);return}let R=(0,Ie.decode)(b.ciphertext);if(R.length<this.nacl.secretbox.overheadLength){Fe.error(`Expected encrypted event ciphertext length to be ${this.nacl.secretbox.overheadLength}, got: ${R.length}`);return}let N=(0,Ie.decode)(b.nonce);if(N.length<this.nacl.secretbox.nonceLength){Fe.error(`Expected encrypted event nonce length to be ${this.nacl.secretbox.nonceLength}, got: ${N.length}`);return}let ee=this.nacl.secretbox.open(R,N,this.key);if(ee===null){Fe.debug("Failed to decrypt an event, probably because it was encrypted with a different key. Fetching a new key from the authEndpoint..."),this.authorize(this.pusher.connection.socket_id,(pe,ke)=>{if(pe){Fe.error(`Failed to make a request to the authEndpoint: ${ke}. Unable to fetch new key, so dropping encrypted event`);return}if(ee=this.nacl.secretbox.open(R,N,this.key),ee===null){Fe.error("Failed to decrypt event with new key. Dropping encrypted event");return}this.emit(m,this.getDataToEmit(ee))});return}this.emit(m,this.getDataToEmit(ee))}getDataToEmit(m){let b=(0,tt.D4)(m);try{return JSON.parse(b)}catch{return b}}}class Ct extends We{constructor(m,b){super(),this.state="initialized",this.connection=null,this.key=m,this.options=b,this.timeline=this.options.timeline,this.usingTLS=this.options.useTLS,this.errorCallbacks=this.buildErrorCallbacks(),this.connectionCallbacks=this.buildConnectionCallbacks(this.errorCallbacks),this.handshakeCallbacks=this.buildHandshakeCallbacks(this.errorCallbacks);var R=at.getNetwork();R.bind("online",()=>{this.timeline.info({netinfo:"online"}),(this.state==="connecting"||this.state==="unavailable")&&this.retryIn(0)}),R.bind("offline",()=>{this.timeline.info({netinfo:"offline"}),this.connection&&this.sendActivityCheck()}),this.updateStrategy()}switchCluster(m){this.key=m,this.updateStrategy(),this.retryIn(0)}connect(){if(!(this.connection||this.runner)){if(!this.strategy.isSupported()){this.updateState("failed");return}this.updateState("connecting"),this.startConnecting(),this.setUnavailableTimer()}}send(m){return this.connection?this.connection.send(m):!1}send_event(m,b,R){return this.connection?this.connection.send_event(m,b,R):!1}disconnect(){this.disconnectInternally(),this.updateState("disconnected")}isUsingTLS(){return this.usingTLS}startConnecting(){var m=(b,R)=>{b?this.runner=this.strategy.connect(0,m):R.action==="error"?(this.emit("error",{type:"HandshakeError",error:R.error}),this.timeline.error({handshakeError:R.error})):(this.abortConnecting(),this.handshakeCallbacks[R.action](R))};this.runner=this.strategy.connect(0,m)}abortConnecting(){this.runner&&(this.runner.abort(),this.runner=null)}disconnectInternally(){if(this.abortConnecting(),this.clearRetryTimer(),this.clearUnavailableTimer(),this.connection){var m=this.abandonConnection();m.close()}}updateStrategy(){this.strategy=this.options.getStrategy({key:this.key,timeline:this.timeline,useTLS:this.usingTLS})}retryIn(m){this.timeline.info({action:"retry",delay:m}),m>0&&this.emit("connecting_in",Math.round(m/1e3)),this.retryTimer=new fe(m||0,()=>{this.disconnectInternally(),this.connect()})}clearRetryTimer(){this.retryTimer&&(this.retryTimer.ensureAborted(),this.retryTimer=null)}setUnavailableTimer(){this.unavailableTimer=new fe(this.options.unavailableTimeout,()=>{this.updateState("unavailable")})}clearUnavailableTimer(){this.unavailableTimer&&this.unavailableTimer.ensureAborted()}sendActivityCheck(){this.stopActivityCheck(),this.connection.ping(),this.activityTimer=new fe(this.options.pongTimeout,()=>{this.timeline.error({pong_timed_out:this.options.pongTimeout}),this.retryIn(0)})}resetActivityCheck(){this.stopActivityCheck(),this.connection&&!this.connection.handlesActivityChecks()&&(this.activityTimer=new fe(this.activityTimeout,()=>{this.sendActivityCheck()}))}stopActivityCheck(){this.activityTimer&&this.activityTimer.ensureAborted()}buildConnectionCallbacks(m){return rt({},m,{message:b=>{this.resetActivityCheck(),this.emit("message",b)},ping:()=>{this.send_event("pusher:pong",{})},activity:()=>{this.resetActivityCheck()},error:b=>{this.emit("error",b)},closed:()=>{this.abandonConnection(),this.shouldRetry()&&this.retryIn(1e3)}})}buildHandshakeCallbacks(m){return rt({},m,{connected:b=>{this.activityTimeout=Math.min(this.options.activityTimeout,b.activityTimeout,b.connection.activityTimeout||1/0),this.clearUnavailableTimer(),this.setConnection(b.connection),this.socket_id=this.connection.id,this.updateState("connected",{socket_id:this.socket_id})}})}buildErrorCallbacks(){let m=b=>R=>{R.error&&this.emit("error",{type:"WebSocketError",error:R.error}),b(R)};return{tls_only:m(()=>{this.usingTLS=!0,this.updateStrategy(),this.retryIn(0)}),refused:m(()=>{this.disconnect()}),backoff:m(()=>{this.retryIn(1e3)}),retry:m(()=>{this.retryIn(0)})}}setConnection(m){this.connection=m;for(var b in this.connectionCallbacks)this.connection.bind(b,this.connectionCallbacks[b]);this.resetActivityCheck()}abandonConnection(){if(this.connection){this.stopActivityCheck();for(var m in this.connectionCallbacks)this.connection.unbind(m,this.connectionCallbacks[m]);var b=this.connection;return this.connection=null,b}}updateState(m,b){var R=this.state;if(this.state=m,R!==m){var N=m;N==="connected"&&(N+=" with new socket ID "+b.socket_id),Fe.debug("State changed",R+" -> "+N),this.timeline.info({state:m,params:b}),this.emit("state_change",{previous:R,current:m}),this.emit(m,b)}}shouldRetry(){return this.state==="connecting"||this.state==="connected"}}class Nt{constructor(){this.channels={}}add(m,b){return this.channels[m]||(this.channels[m]=Mn(m,b)),this.channels[m]}all(){return dt(this.channels)}find(m){return this.channels[m]}remove(m){var b=this.channels[m];return delete this.channels[m],b}disconnect(){B(this.channels,function(m){m.disconnect()})}}function Mn(y,m){if(y.indexOf("private-encrypted-")===0){if(m.config.nacl)return Me.createEncryptedChannel(y,m,m.config.nacl);let b="Tried to subscribe to a private-encrypted- channel but no nacl implementation available",R=g.buildLogSuffix("encryptedChannelSupport");throw new P(`${b}. ${R}`)}else{if(y.indexOf("private-")===0)return Me.createPrivateChannel(y,m);if(y.indexOf("presence-")===0)return Me.createPresenceChannel(y,m);if(y.indexOf("#")===0)throw new S('Cannot create a channel with name "'+y+'".');return Me.createChannel(y,m)}}var yt={createChannels(){return new Nt},createConnectionManager(y,m){return new Ct(y,m)},createChannel(y,m){return new ue(y,m)},createPrivateChannel(y,m){return new xe(y,m)},createPresenceChannel(y,m){return new Je(y,m)},createEncryptedChannel(y,m,b){return new _t(y,m,b)},createTimelineSender(y,m){return new $(y,m)},createHandshake(y,m){return new X(y,m)},createAssistantToTheTransportManager(y,m,b){return new gu(y,m,b)}};let Me=yt;class li{constructor(m){this.options=m||{},this.livesLeft=this.options.lives||1/0}getAssistant(m){return Me.createAssistantToTheTransportManager(this,m,{minPingDelay:this.options.minPingDelay,maxPingDelay:this.options.maxPingDelay})}isAlive(){return this.livesLeft>0}reportDeath(){this.livesLeft-=1}}class ut{constructor(m,b){this.strategies=m,this.loop=!!b.loop,this.failFast=!!b.failFast,this.timeout=b.timeout,this.timeoutLimit=b.timeoutLimit}isSupported(){return G(this.strategies,ze.method("isSupported"))}connect(m,b){var R=this.strategies,N=0,ee=this.timeout,pe=null,ke=(nt,xt)=>{xt?b(null,xt):(N=N+1,this.loop&&(N=N%R.length),N<R.length?(ee&&(ee=ee*2,this.timeoutLimit&&(ee=Math.min(ee,this.timeoutLimit))),pe=this.tryStrategy(R[N],m,{timeout:ee,failFast:this.failFast},ke)):b(!0))};return pe=this.tryStrategy(R[N],m,{timeout:ee,failFast:this.failFast},ke),{abort:function(){pe.abort()},forceMinPriority:function(nt){m=nt,pe&&pe.forceMinPriority(nt)}}}tryStrategy(m,b,R,N){var ee=null,pe=null;return R.timeout>0&&(ee=new fe(R.timeout,function(){pe.abort(),N(!0)})),pe=m.connect(b,function(ke,nt){ke&&ee&&ee.isRunning()&&!R.failFast||(ee&&ee.ensureAborted(),N(ke,nt))}),{abort:function(){ee&&ee.ensureAborted(),pe.abort()},forceMinPriority:function(ke){pe.forceMinPriority(ke)}}}}class Ln{constructor(m){this.strategies=m}isSupported(){return G(this.strategies,ze.method("isSupported"))}connect(m,b){return Ms(this.strategies,m,function(R,N){return function(ee,pe){if(N[R].error=ee,ee){Nn(N)&&b(!0);return}et(N,function(ke){ke.forceMinPriority(pe.transport.priority)}),b(null,pe)}})}}function Ms(y,m,b){var R=$e(y,function(N,ee,pe,ke){return N.connect(m,b(ee,ke))});return{abort:function(){et(R,or)},forceMinPriority:function(N){et(R,function(ee){ee.forceMinPriority(N)})}}}function Nn(y){return ne(y,function(m){return!!m.error})}function or(y){!y.error&&!y.aborted&&(y.abort(),y.aborted=!0)}class Dt{constructor(m,b,R){this.strategy=m,this.transports=b,this.ttl=R.ttl||18e5,this.usingTLS=R.useTLS,this.timeline=R.timeline}isSupported(){return this.strategy.isSupported()}connect(m,b){var R=this.usingTLS,N=ar(R),ee=N&&N.cacheSkipCount?N.cacheSkipCount:0,pe=[this.strategy];if(N&&N.timestamp+this.ttl>=ze.now()){var ke=this.transports[N.transport];ke&&(["ws","wss"].includes(N.transport)||ee>3?(this.timeline.info({cached:!0,transport:N.transport,latency:N.latency}),pe.push(new ut([ke],{timeout:N.latency*2+1e3,failFast:!0}))):ee++)}var nt=ze.now(),xt=pe.pop().connect(m,function At(en,Rc){en?(Ai(R),pe.length>0?(nt=ze.now(),xt=pe.pop().connect(m,At)):b(en)):(Hn(R,Rc.transport.name,ze.now()-nt,ee),b(null,Rc))});return{abort:function(){xt.abort()},forceMinPriority:function(At){m=At,xt&&xt.forceMinPriority(At)}}}}function $n(y){return"pusherTransport"+(y?"TLS":"NonTLS")}function ar(y){var m=at.getLocalStorage();if(m)try{var b=m[$n(y)];if(b)return JSON.parse(b)}catch{Ai(y)}return null}function Hn(y,m,b,R){var N=at.getLocalStorage();if(N)try{N[$n(y)]=ge({timestamp:ze.now(),transport:m,latency:b,cacheSkipCount:R})}catch{}}function Ai(y){var m=at.getLocalStorage();if(m)try{delete m[$n(y)]}catch{}}class ti{constructor(m,{delay:b}){this.strategy=m,this.options={delay:b}}isSupported(){return this.strategy.isSupported()}connect(m,b){var R=this.strategy,N,ee=new fe(this.options.delay,function(){N=R.connect(m,b)});return{abort:function(){ee.ensureAborted(),N&&N.abort()},forceMinPriority:function(pe){m=pe,N&&N.forceMinPriority(pe)}}}}class As{constructor(m,b,R){this.test=m,this.trueBranch=b,this.falseBranch=R}isSupported(){var m=this.test()?this.trueBranch:this.falseBranch;return m.isSupported()}connect(m,b){var R=this.test()?this.trueBranch:this.falseBranch;return R.connect(m,b)}}class Oy{constructor(m){this.strategy=m}isSupported(){return this.strategy.isSupported()}connect(m,b){var R=this.strategy.connect(m,function(N,ee){ee&&R.abort(),b(N,ee)});return R}}function da(y){return function(){return y.isSupported()}}var Uy=function(y,m,b){var R={};function N(Vm,D0,k0,O0,U0){var Gm=b(y,Vm,D0,k0,O0,U0);return R[Vm]=Gm,Gm}var ee=Object.assign({},m,{hostNonTLS:y.wsHost+":"+y.wsPort,hostTLS:y.wsHost+":"+y.wssPort,httpPath:y.wsPath}),pe=Object.assign({},ee,{useTLS:!0}),ke=Object.assign({},m,{hostNonTLS:y.httpHost+":"+y.httpPort,hostTLS:y.httpHost+":"+y.httpsPort,httpPath:y.httpPath}),nt={loop:!0,timeout:15e3,timeoutLimit:6e4},xt=new li({minPingDelay:1e4,maxPingDelay:y.activityTimeout}),At=new li({lives:2,minPingDelay:1e4,maxPingDelay:y.activityTimeout}),en=N("ws","ws",3,ee,xt),Rc=N("wss","ws",3,pe,xt),R0=N("sockjs","sockjs",1,ke),Um=N("xhr_streaming","xhr_streaming",1,ke,At),I0=N("xdr_streaming","xdr_streaming",1,ke,At),Fm=N("xhr_polling","xhr_polling",1,ke),P0=N("xdr_polling","xdr_polling",1,ke),Bm=new ut([en],nt),L0=new ut([Rc],nt),N0=new ut([R0],nt),zm=new ut([new As(da(Um),Um,I0)],nt),$m=new ut([new As(da(Fm),Fm,P0)],nt),Hm=new ut([new As(da(zm),new Ln([zm,new ti($m,{delay:4e3})]),$m)],nt),bu=new As(da(Hm),Hm,N0),yu;return m.useTLS?yu=new Ln([Bm,new ti(bu,{delay:2e3})]):yu=new Ln([Bm,new ti(L0,{delay:2e3}),new ti(bu,{delay:5e3})]),new Dt(new Oy(new As(da(en),yu,bu)),R,{ttl:18e5,timeline:m.timeline,useTLS:m.useTLS})};let Fy=Uy;function By(){var y=this;y.timeline.info(y.buildTimelineMessage({transport:y.name+(y.options.useTLS?"s":"")})),y.hooks.isInitialized()?y.changeState("initialized"):y.hooks.file?(y.changeState("initializing"),f.load(y.hooks.file,{useTLS:y.options.useTLS},function(m,b){y.hooks.isInitialized()?(y.changeState("initialized"),b(!0)):(m&&y.onError(m),y.onClose(),b(!1))})):y.onClose()}var zy={getRequest:function(y){var m=new window.XDomainRequest;return m.ontimeout=function(){y.emit("error",new x),y.close()},m.onerror=function(b){y.emit("error",b),y.close()},m.onprogress=function(){m.responseText&&m.responseText.length>0&&y.onChunk(200,m.responseText)},m.onload=function(){m.responseText&&m.responseText.length>0&&y.onChunk(200,m.responseText),y.emit("finished",200),y.close()},m},abortRequest:function(y){y.ontimeout=y.onerror=y.onprogress=y.onload=null,y.abort()}};let $y=zy,Hy=256*1024;class Vy extends We{constructor(m,b,R){super(),this.hooks=m,this.method=b,this.url=R}start(m){this.position=0,this.xhr=this.hooks.getRequest(this),this.unloader=()=>{this.close()},at.addUnloadListener(this.unloader),this.xhr.open(this.method,this.url,!0),this.xhr.setRequestHeader&&this.xhr.setRequestHeader("Content-Type","application/json"),this.xhr.send(m)}close(){this.unloader&&(at.removeUnloadListener(this.unloader),this.unloader=null),this.xhr&&(this.hooks.abortRequest(this.xhr),this.xhr=null)}onChunk(m,b){for(;;){var R=this.advanceBuffer(b);if(R)this.emit("chunk",{status:m,data:R});else break}this.isBufferTooLong(b)&&this.emit("buffer_too_long")}advanceBuffer(m){var b=m.slice(this.position),R=b.indexOf(`
`);return R!==-1?(this.position+=R+1,b.slice(0,R)):null}isBufferTooLong(m){return this.position===m.length&&m.length>Hy}}var vu;(function(y){y[y.CONNECTING=0]="CONNECTING",y[y.OPEN=1]="OPEN",y[y.CLOSED=3]="CLOSED"})(vu||(vu={}));let cr=vu;var Gy=1;class Wy{constructor(m,b){this.hooks=m,this.session=Lm(1e3)+"/"+Yy(8),this.location=qy(b),this.readyState=cr.CONNECTING,this.openStream()}send(m){return this.sendRaw(JSON.stringify([m]))}ping(){this.hooks.sendHeartbeat(this)}close(m,b){this.onClose(m,b,!0)}sendRaw(m){if(this.readyState===cr.OPEN)try{return at.createSocketRequest("POST",Pm(jy(this.location,this.session))).start(m),!0}catch{return!1}else return!1}reconnect(){this.closeStream(),this.openStream()}onClose(m,b,R){this.closeStream(),this.readyState=cr.CLOSED,this.onclose&&this.onclose({code:m,reason:b,wasClean:R})}onChunk(m){if(m.status===200){this.readyState===cr.OPEN&&this.onActivity();var b,R=m.data.slice(0,1);switch(R){case"o":b=JSON.parse(m.data.slice(1)||"{}"),this.onOpen(b);break;case"a":b=JSON.parse(m.data.slice(1)||"[]");for(var N=0;N<b.length;N++)this.onEvent(b[N]);break;case"m":b=JSON.parse(m.data.slice(1)||"null"),this.onEvent(b);break;case"h":this.hooks.onHeartbeat(this);break;case"c":b=JSON.parse(m.data.slice(1)||"[]"),this.onClose(b[0],b[1],!0);break}}}onOpen(m){this.readyState===cr.CONNECTING?(m&&m.hostname&&(this.location.base=Xy(this.location.base,m.hostname)),this.readyState=cr.OPEN,this.onopen&&this.onopen()):this.onClose(1006,"Server lost session",!0)}onEvent(m){this.readyState===cr.OPEN&&this.onmessage&&this.onmessage({data:m})}onActivity(){this.onactivity&&this.onactivity()}onError(m){this.onerror&&this.onerror(m)}openStream(){this.stream=at.createSocketRequest("POST",Pm(this.hooks.getReceiveURL(this.location,this.session))),this.stream.bind("chunk",m=>{this.onChunk(m)}),this.stream.bind("finished",m=>{this.hooks.onFinished(this,m)}),this.stream.bind("buffer_too_long",()=>{this.reconnect()});try{this.stream.start()}catch(m){ze.defer(()=>{this.onError(m),this.onClose(1006,"Could not start streaming",!1)})}}closeStream(){this.stream&&(this.stream.unbind_all(),this.stream.close(),this.stream=null)}}function qy(y){var m=/([^\?]*)\/*(\??.*)/.exec(y);return{base:m[1],queryString:m[2]}}function jy(y,m){return y.base+"/"+m+"/xhr_send"}function Pm(y){var m=y.indexOf("?")===-1?"?":"&";return y+m+"t="+ +new Date+"&n="+Gy++}function Xy(y,m){var b=/(https?:\/\/)([^\/:]+)((\/|:)?.*)/.exec(y);return b[1]+m+b[3]}function Lm(y){return at.randomInt(y)}function Yy(y){for(var m=[],b=0;b<y;b++)m.push(Lm(32).toString(32));return m.join("")}let Ky=Wy;var Zy={getReceiveURL:function(y,m){return y.base+"/"+m+"/xhr_streaming"+y.queryString},onHeartbeat:function(y){y.sendRaw("[]")},sendHeartbeat:function(y){y.sendRaw("[]")},onFinished:function(y,m){y.onClose(1006,"Connection interrupted ("+m+")",!1)}};let Jy=Zy;var Qy={getReceiveURL:function(y,m){return y.base+"/"+m+"/xhr"+y.queryString},onHeartbeat:function(){},sendHeartbeat:function(y){y.sendRaw("[]")},onFinished:function(y,m){m===200?y.reconnect():y.onClose(1006,"Connection interrupted ("+m+")",!1)}};let e0=Qy;var t0={getRequest:function(y){var m=at.getXHRAPI(),b=new m;return b.onreadystatechange=b.onprogress=function(){switch(b.readyState){case 3:b.responseText&&b.responseText.length>0&&y.onChunk(b.status,b.responseText);break;case 4:b.responseText&&b.responseText.length>0&&y.onChunk(b.status,b.responseText),y.emit("finished",b.status),y.close();break}},b},abortRequest:function(y){y.onreadystatechange=null,y.abort()}};let n0=t0;var i0={createStreamingSocket(y){return this.createSocket(Jy,y)},createPollingSocket(y){return this.createSocket(e0,y)},createSocket(y,m){return new Ky(y,m)},createXHR(y,m){return this.createRequest(n0,y,m)},createRequest(y,m,b){return new Vy(y,m,b)}};let Nm=i0;Nm.createXDR=function(y,m){return this.createRequest($y,y,m)};var s0={nextAuthCallbackID:1,auth_callbacks:{},ScriptReceivers:c,DependenciesReceivers:h,getDefaultStrategy:Fy,Transports:Ac,transportConnectionInitializer:By,HTTPFactory:Nm,TimelineTransport:ot,getXHRAPI(){return window.XMLHttpRequest},getWebSocketAPI(){return window.WebSocket||window.MozWebSocket},setup(y){if(typeof window<"u"){window.Pusher=y;var m=()=>{this.onDocumentBody(y.ready)};window.JSON?m():f.load("json2",{},m)}},getDocument(){return document},getProtocol(){return this.getDocument().location.protocol},getAuthorizers(){return{ajax:V,jsonp:Te}},onDocumentBody(y){document.body?y():setTimeout(()=>{this.onDocumentBody(y)},0)},createJSONPRequest(y,m){return new Ke(y,m)},createScriptRequest(y){return new qe(y)},getLocalStorage(){try{return window.localStorage}catch{return}},createXHR(){return this.getXHRAPI()?this.createXMLHttpRequest():this.createMicrosoftXHR()},createXMLHttpRequest(){var y=this.getXHRAPI();return new y},createMicrosoftXHR(){return new ActiveXObject("Microsoft.XMLHTTP")},getNetwork(){return mu},createWebSocket(y){var m=this.getWebSocketAPI();return new m(y)},createSocketRequest(y,m){if(this.isXHRSupported())return this.HTTPFactory.createXHR(y,m);if(this.isXDRSupported(m.indexOf("https:")===0))return this.HTTPFactory.createXDR(y,m);throw"Cross-origin HTTP requests are not supported"},isXHRSupported(){var y=this.getXHRAPI();return!!y&&new y().withCredentials!==void 0},isXDRSupported(y){var m=y?"https:":"http:",b=this.getProtocol();return!!window.XDomainRequest&&b===m},addUnloadListener(y){window.addEventListener!==void 0?window.addEventListener("pagehide",y,!1):window.attachEvent!==void 0&&window.attachEvent("onunload",y)},removeUnloadListener(y){window.addEventListener!==void 0?window.removeEventListener("pagehide",y,!1):window.detachEvent!==void 0&&window.detachEvent("onunload",y)},randomInt(y){let m=window.crypto||window.msCrypto,b=Math.floor(Math.pow(2,32)/y)*y,R;do R=m.getRandomValues(new Uint32Array(1))[0];while(R>=b);return R%y}};let at=s0;var _u;(function(y){y[y.ERROR=3]="ERROR",y[y.INFO=6]="INFO",y[y.DEBUG=7]="DEBUG"})(_u||(_u={}));let Tc=_u;class r0{constructor(m,b,R){this.key=m,this.session=b,this.events=[],this.options=R||{},this.sent=0,this.uniqueID=0}log(m,b){m<=this.options.level&&(this.events.push(rt({},b,{timestamp:ze.now()})),this.options.limit&&this.events.length>this.options.limit&&this.events.shift())}error(m){this.log(Tc.ERROR,m)}info(m){this.log(Tc.INFO,m)}debug(m){this.log(Tc.DEBUG,m)}isEmpty(){return this.events.length===0}send(m,b){var R=rt({session:this.session,bundle:this.sent+1,key:this.key,lib:"js",version:this.options.version,cluster:this.options.cluster,features:this.options.features,timeline:this.events},this.options.params);return this.events=[],m(R,(N,ee)=>{N||this.sent++,b&&b(N,ee)}),!0}generateUniqueID(){return this.uniqueID++,this.uniqueID}}class o0{constructor(m,b,R,N){this.name=m,this.priority=b,this.transport=R,this.options=N||{}}isSupported(){return this.transport.isSupported({useTLS:this.options.useTLS})}connect(m,b){if(this.isSupported()){if(this.priority<m)return Dm(new k,b)}else return Dm(new A,b);var R=!1,N=this.transport.createConnection(this.name,this.priority,this.options.key,this.options),ee=null,pe=function(){N.unbind("initialized",pe),N.connect()},ke=function(){ee=Me.createHandshake(N,function(en){R=!0,At(),b(null,en)})},nt=function(en){At(),b(en)},xt=function(){At();var en;en=ge(N),b(new C(en))},At=function(){N.unbind("initialized",pe),N.unbind("open",ke),N.unbind("error",nt),N.unbind("closed",xt)};return N.bind("initialized",pe),N.bind("open",ke),N.bind("error",nt),N.bind("closed",xt),N.initialize(),{abort:()=>{R||(At(),ee?ee.close():N.close())},forceMinPriority:en=>{R||this.priority<en&&(ee?ee.close():N.close())}}}}function Dm(y,m){return ze.defer(function(){m(y)}),{abort:function(){},forceMinPriority:function(){}}}let{Transports:a0}=at;var c0=function(y,m,b,R,N,ee){var pe=a0[b];if(!pe)throw new O(b);var ke=(!y.enabledTransports||Lt(y.enabledTransports,m)!==-1)&&(!y.disabledTransports||Lt(y.disabledTransports,m)===-1),nt;return ke?(N=Object.assign({ignoreNullOrigin:y.ignoreNullOrigin},N),nt=new o0(m,R,ee?ee.getAssistant(pe):pe,N)):nt=l0,nt},l0={isSupported:function(){return!1},connect:function(y,m){var b=ze.defer(function(){m(new A)});return{abort:function(){b.ensureAborted()},forceMinPriority:function(){}}}};function d0(y){if(y==null)throw"You must pass an options object";if(y.cluster==null)throw"Options object must provide a cluster";"disableStats"in y&&Fe.warn("The disableStats option is deprecated in favor of enableStats")}let u0=(y,m)=>{var b="socket_id="+encodeURIComponent(y.socketId);for(var R in m.params)b+="&"+encodeURIComponent(R)+"="+encodeURIComponent(m.params[R]);if(m.paramsProvider!=null){let N=m.paramsProvider();for(var R in N)b+="&"+encodeURIComponent(R)+"="+encodeURIComponent(N[R])}return b},h0=y=>{if(typeof at.getAuthorizers()[y.transport]>"u")throw`'${y.transport}' is not a recognized auth transport`;return(m,b)=>{let R=u0(m,y);at.getAuthorizers()[y.transport](at,R,y,p.UserAuthentication,b)}},f0=(y,m)=>{var b="socket_id="+encodeURIComponent(y.socketId);b+="&channel_name="+encodeURIComponent(y.channelName);for(var R in m.params)b+="&"+encodeURIComponent(R)+"="+encodeURIComponent(m.params[R]);if(m.paramsProvider!=null){let N=m.paramsProvider();for(var R in N)b+="&"+encodeURIComponent(R)+"="+encodeURIComponent(N[R])}return b},p0=y=>{if(typeof at.getAuthorizers()[y.transport]>"u")throw`'${y.transport}' is not a recognized auth transport`;return(m,b)=>{let R=f0(m,y);at.getAuthorizers()[y.transport](at,R,y,p.ChannelAuthorization,b)}},m0=(y,m,b)=>{let R={authTransport:m.transport,authEndpoint:m.endpoint,auth:{params:m.params,headers:m.headers}};return(N,ee)=>{let pe=y.channel(N.channelName);b(pe,R).authorize(N.socketId,ee)}};function km(y,m){let b={activityTimeout:y.activityTimeout||d.activityTimeout,cluster:y.cluster,httpPath:y.httpPath||d.httpPath,httpPort:y.httpPort||d.httpPort,httpsPort:y.httpsPort||d.httpsPort,pongTimeout:y.pongTimeout||d.pongTimeout,statsHost:y.statsHost||d.stats_host,unavailableTimeout:y.unavailableTimeout||d.unavailableTimeout,wsPath:y.wsPath||d.wsPath,wsPort:y.wsPort||d.wsPort,wssPort:y.wssPort||d.wssPort,enableStats:y0(y),httpHost:g0(y),useTLS:b0(y),wsHost:v0(y),userAuthenticator:x0(y),channelAuthorizer:S0(y,m)};return"disabledTransports"in y&&(b.disabledTransports=y.disabledTransports),"enabledTransports"in y&&(b.enabledTransports=y.enabledTransports),"ignoreNullOrigin"in y&&(b.ignoreNullOrigin=y.ignoreNullOrigin),"timelineParams"in y&&(b.timelineParams=y.timelineParams),"nacl"in y&&(b.nacl=y.nacl),b}function g0(y){return y.httpHost?y.httpHost:y.cluster?`sockjs-${y.cluster}.pusher.com`:d.httpHost}function v0(y){return y.wsHost?y.wsHost:_0(y.cluster)}function _0(y){return`ws-${y}.pusher.com`}function b0(y){return at.getProtocol()==="https:"?!0:y.forceTLS!==!1}function y0(y){return"enableStats"in y?y.enableStats:"disableStats"in y?!y.disableStats:!1}let Om=y=>"customHandler"in y&&y.customHandler!=null;function x0(y){let m=Object.assign(Object.assign({},d.userAuthentication),y.userAuthentication);return Om(m)?m.customHandler:h0(m)}function w0(y,m){let b;return"channelAuthorization"in y?b=Object.assign(Object.assign({},d.channelAuthorization),y.channelAuthorization):(b={transport:y.authTransport||d.authTransport,endpoint:y.authEndpoint||d.authEndpoint},"auth"in y&&("params"in y.auth&&(b.params=y.auth.params),"headers"in y.auth&&(b.headers=y.auth.headers)),"authorizer"in y&&(b.customHandler=m0(m,b,y.authorizer))),b}function S0(y,m){let b=w0(y,m);return Om(b)?b.customHandler:p0(b)}class E0 extends We{constructor(m){super(function(b,R){Fe.debug(`No callbacks on watchlist events for ${b}`)}),this.pusher=m,this.bindWatchlistInternalEvent()}handleEvent(m){m.data.events.forEach(b=>{this.emit(b.name,b)})}bindWatchlistInternalEvent(){this.pusher.connection.bind("message",m=>{var b=m.event;b==="pusher_internal:watchlist_events"&&this.handleEvent(m)})}}function M0(){let y,m;return{promise:new Promise((R,N)=>{y=R,m=N}),resolve:y,reject:m}}let A0=M0;class T0 extends We{constructor(m){super(function(b,R){Fe.debug("No callbacks on user for "+b)}),this.signin_requested=!1,this.user_data=null,this.serverToUserChannel=null,this.signinDonePromise=null,this._signinDoneResolve=null,this._onAuthorize=(b,R)=>{if(b){Fe.warn(`Error during signin: ${b}`),this.emit("pusher:signin_error",Object.assign({},{type:"AuthError",error:b.message},b instanceof E?{status:b.status}:{})),this._cleanup();return}this.pusher.send_event("pusher:signin",{auth:R.auth,user_data:R.user_data})},this.pusher=m,this.pusher.connection.bind("state_change",({previous:b,current:R})=>{b!=="connected"&&R==="connected"&&this._signin(),b==="connected"&&R!=="connected"&&(this._cleanup(),this._newSigninPromiseIfNeeded())}),this.watchlist=new E0(m),this.pusher.connection.bind("message",b=>{var R=b.event;R==="pusher:signin_success"&&this._onSigninSuccess(b.data),this.serverToUserChannel&&this.serverToUserChannel.name===b.channel&&this.serverToUserChannel.handleEvent(b)})}signin(){this.signin_requested||(this.signin_requested=!0,this._signin())}_signin(){this.signin_requested&&(this._newSigninPromiseIfNeeded(),this.pusher.connection.state==="connected"&&this.pusher.config.userAuthenticator({socketId:this.pusher.connection.socket_id},this._onAuthorize))}_onSigninSuccess(m){try{this.user_data=JSON.parse(m.user_data)}catch{Fe.error(`Failed parsing user data after signin: ${m.user_data}`),this._cleanup();return}if(typeof this.user_data.id!="string"||this.user_data.id===""){Fe.error(`user_data doesn't contain an id. user_data: ${this.user_data}`),this._cleanup();return}this._signinDoneResolve(),this._subscribeChannels()}_subscribeChannels(){let m=b=>{b.subscriptionPending&&b.subscriptionCancelled?b.reinstateSubscription():!b.subscriptionPending&&this.pusher.connection.state==="connected"&&b.subscribe()};this.serverToUserChannel=new ue(`#server-to-user-${this.user_data.id}`,this.pusher),this.serverToUserChannel.bind_global((b,R)=>{b.indexOf("pusher_internal:")===0||b.indexOf("pusher:")===0||this.emit(b,R)}),m(this.serverToUserChannel)}_cleanup(){this.user_data=null,this.serverToUserChannel&&(this.serverToUserChannel.unbind_all(),this.serverToUserChannel.disconnect(),this.serverToUserChannel=null),this.signin_requested&&this._signinDoneResolve()}_newSigninPromiseIfNeeded(){if(!this.signin_requested||this.signinDonePromise&&!this.signinDonePromise.done)return;let{promise:m,resolve:b,reject:R}=A0();m.done=!1;let N=()=>{m.done=!0};m.then(N).catch(N),this.signinDonePromise=m,this._signinDoneResolve=b}}class _n{static ready(){_n.isReady=!0;for(var m=0,b=_n.instances.length;m<b;m++)_n.instances[m].connect()}static getClientFeatures(){return vn(L({ws:at.Transports.ws},function(m){return m.isSupported({})}))}constructor(m,b){C0(m),d0(b),this.key=m,this.options=b,this.config=km(this.options,this),this.channels=Me.createChannels(),this.global_emitter=new We,this.sessionID=at.randomInt(1e9),this.timeline=new r0(this.key,this.sessionID,{cluster:this.config.cluster,features:_n.getClientFeatures(),params:this.config.timelineParams||{},limit:50,level:Tc.INFO,version:d.VERSION}),this.config.enableStats&&(this.timelineSender=Me.createTimelineSender(this.timeline,{host:this.config.statsHost,path:"/timeline/v2/"+at.TimelineTransport.name}));var R=N=>at.getDefaultStrategy(this.config,N,c0);this.connection=Me.createConnectionManager(this.key,{getStrategy:R,timeline:this.timeline,activityTimeout:this.config.activityTimeout,pongTimeout:this.config.pongTimeout,unavailableTimeout:this.config.unavailableTimeout,useTLS:!!this.config.useTLS}),this.connection.bind("connected",()=>{this.subscribeAll(),this.timelineSender&&this.timelineSender.send(this.connection.isUsingTLS())}),this.connection.bind("message",N=>{var ee=N.event,pe=ee.indexOf("pusher_internal:")===0;if(N.channel){var ke=this.channel(N.channel);ke&&ke.handleEvent(N)}pe||this.global_emitter.emit(N.event,N.data)}),this.connection.bind("connecting",()=>{this.channels.disconnect()}),this.connection.bind("disconnected",()=>{this.channels.disconnect()}),this.connection.bind("error",N=>{Fe.warn(N)}),_n.instances.push(this),this.timeline.info({instances:_n.instances.length}),this.user=new T0(this),_n.isReady&&this.connect()}switchCluster(m){let{appKey:b,cluster:R}=m;this.key=b,this.options=Object.assign(Object.assign({},this.options),{cluster:R}),this.config=km(this.options,this),this.connection.switchCluster(this.key)}channel(m){return this.channels.find(m)}allChannels(){return this.channels.all()}connect(){if(this.connection.connect(),this.timelineSender&&!this.timelineSenderTimer){var m=this.connection.isUsingTLS(),b=this.timelineSender;this.timelineSenderTimer=new Ue(6e4,function(){b.send(m)})}}disconnect(){this.connection.disconnect(),this.timelineSenderTimer&&(this.timelineSenderTimer.ensureAborted(),this.timelineSenderTimer=null)}bind(m,b,R){return this.global_emitter.bind(m,b,R),this}unbind(m,b,R){return this.global_emitter.unbind(m,b,R),this}bind_global(m){return this.global_emitter.bind_global(m),this}unbind_global(m){return this.global_emitter.unbind_global(m),this}unbind_all(m){return this.global_emitter.unbind_all(),this}subscribeAll(){var m;for(m in this.channels.channels)this.channels.channels.hasOwnProperty(m)&&this.subscribe(m)}subscribe(m){var b=this.channels.add(m,this);return b.subscriptionPending&&b.subscriptionCancelled?b.reinstateSubscription():!b.subscriptionPending&&this.connection.state==="connected"&&b.subscribe(),b}unsubscribe(m){var b=this.channels.find(m);b&&b.subscriptionPending?b.cancelSubscription():(b=this.channels.remove(m),b&&b.subscribed&&b.unsubscribe())}send_event(m,b,R){return this.connection.send_event(m,b,R)}shouldUseTLS(){return this.config.useTLS}signin(){this.user.signin()}}_n.instances=[],_n.isReady=!1,_n.logToConsole=!1,_n.Runtime=at,_n.ScriptReceivers=at.ScriptReceivers,_n.DependenciesReceivers=at.DependenciesReceivers,_n.auth_callbacks=at.auth_callbacks;let Cc=_n;function C0(y){if(y==null)throw"You must pass your app key when you instantiate Pusher."}at.setup(_n)}},e={};function t(s){var r=e[s];if(r!==void 0)return r.exports;var o=e[s]={exports:{}};return i[s].call(o.exports,o,o.exports,t),o.exports}t.d=(s,r)=>{for(var o in r)t.o(r,o)&&!t.o(s,o)&&Object.defineProperty(s,o,{enumerable:!0,get:r[o]})},t.o=(s,r)=>Object.prototype.hasOwnProperty.call(s,r);var n=t(721);return n})())});Ft();Dn();var Hc={};wu(Hc,{afterMain:()=>sg,afterRead:()=>tg,afterWrite:()=>ag,applyStyles:()=>Zr,arrow:()=>Dc,auto:()=>fa,basePlacements:()=>Ji,beforeMain:()=>ng,beforeRead:()=>Qm,beforeWrite:()=>rg,bottom:()=>tn,clippingParents:()=>Cu,computeStyles:()=>Qr,createPopper:()=>wa,createPopperBase:()=>gg,createPopperLite:()=>vg,detectOverflow:()=>On,end:()=>Cs,eventListeners:()=>eo,flip:()=>Fc,hide:()=>Bc,left:()=>Yt,main:()=>ig,modifierPhases:()=>Iu,offset:()=>zc,placements:()=>ma,popper:()=>lr,popperGenerator:()=>vr,popperOffsets:()=>so,preventOverflow:()=>$c,read:()=>eg,reference:()=>Ru,right:()=>Qt,start:()=>zi,top:()=>Vt,variationPlacements:()=>Nc,viewport:()=>pa,write:()=>og});var Vt="top",tn="bottom",Qt="right",Yt="left",fa="auto",Ji=[Vt,tn,Qt,Yt],zi="start",Cs="end",Cu="clippingParents",pa="viewport",lr="popper",Ru="reference",Nc=Ji.reduce(function(i,e){return i.concat([e+"-"+zi,e+"-"+Cs])},[]),ma=[].concat(Ji,[fa]).reduce(function(i,e){return i.concat([e,e+"-"+zi,e+"-"+Cs])},[]),Qm="beforeRead",eg="read",tg="afterRead",ng="beforeMain",ig="main",sg="afterMain",rg="beforeWrite",og="write",ag="afterWrite",Iu=[Qm,eg,tg,ng,ig,sg,rg,og,ag];function un(i){return i?(i.nodeName||"").toLowerCase():null}function Bt(i){if(i==null)return window;if(i.toString()!=="[object Window]"){var e=i.ownerDocument;return e&&e.defaultView||window}return i}function di(i){var e=Bt(i).Element;return i instanceof e||i instanceof Element}function rn(i){var e=Bt(i).HTMLElement;return i instanceof e||i instanceof HTMLElement}function Kr(i){if(typeof ShadowRoot>"u")return!1;var e=Bt(i).ShadowRoot;return i instanceof e||i instanceof ShadowRoot}function q0(i){var e=i.state;Object.keys(e.elements).forEach(function(t){var n=e.styles[t]||{},s=e.attributes[t]||{},r=e.elements[t];!rn(r)||!un(r)||(Object.assign(r.style,n),Object.keys(s).forEach(function(o){var a=s[o];a===!1?r.removeAttribute(o):r.setAttribute(o,a===!0?"":a)}))})}function j0(i){var e=i.state,t={popper:{position:e.options.strategy,left:"0",top:"0",margin:"0"},arrow:{position:"absolute"},reference:{}};return Object.assign(e.elements.popper.style,t.popper),e.styles=t,e.elements.arrow&&Object.assign(e.elements.arrow.style,t.arrow),function(){Object.keys(e.elements).forEach(function(n){var s=e.elements[n],r=e.attributes[n]||{},o=Object.keys(e.styles.hasOwnProperty(n)?e.styles[n]:t[n]),a=o.reduce(function(c,l){return c[l]="",c},{});!rn(s)||!un(s)||(Object.assign(s.style,a),Object.keys(r).forEach(function(c){s.removeAttribute(c)}))})}}var Zr={name:"applyStyles",enabled:!0,phase:"write",fn:q0,effect:j0,requires:["computeStyles"]};function hn(i){return i.split("-")[0]}var Ci=Math.max,dr=Math.min,Qi=Math.round;function Jr(){var i=navigator.userAgentData;return i!=null&&i.brands&&Array.isArray(i.brands)?i.brands.map(function(e){return e.brand+"/"+e.version}).join(" "):navigator.userAgent}function ga(){return!/^((?!chrome|android).)*safari/i.test(Jr())}function ui(i,e,t){e===void 0&&(e=!1),t===void 0&&(t=!1);var n=i.getBoundingClientRect(),s=1,r=1;e&&rn(i)&&(s=i.offsetWidth>0&&Qi(n.width)/i.offsetWidth||1,r=i.offsetHeight>0&&Qi(n.height)/i.offsetHeight||1);var o=di(i)?Bt(i):window,a=o.visualViewport,c=!ga()&&t,l=(n.left+(c&&a?a.offsetLeft:0))/s,d=(n.top+(c&&a?a.offsetTop:0))/r,u=n.width/s,h=n.height/r;return{width:u,height:h,top:d,right:l+u,bottom:d+h,left:l,x:l,y:d}}function ur(i){var e=ui(i),t=i.offsetWidth,n=i.offsetHeight;return Math.abs(e.width-t)<=1&&(t=e.width),Math.abs(e.height-n)<=1&&(n=e.height),{x:i.offsetLeft,y:i.offsetTop,width:t,height:n}}function va(i,e){var t=e.getRootNode&&e.getRootNode();if(i.contains(e))return!0;if(t&&Kr(t)){var n=e;do{if(n&&i.isSameNode(n))return!0;n=n.parentNode||n.host}while(n)}return!1}function kn(i){return Bt(i).getComputedStyle(i)}function Pu(i){return["table","td","th"].indexOf(un(i))>=0}function bn(i){return((di(i)?i.ownerDocument:i.document)||window.document).documentElement}function es(i){return un(i)==="html"?i:i.assignedSlot||i.parentNode||(Kr(i)?i.host:null)||bn(i)}function cg(i){return!rn(i)||kn(i).position==="fixed"?null:i.offsetParent}function X0(i){var e=/firefox/i.test(Jr()),t=/Trident/i.test(Jr());if(t&&rn(i)){var n=kn(i);if(n.position==="fixed")return null}var s=es(i);for(Kr(s)&&(s=s.host);rn(s)&&["html","body"].indexOf(un(s))<0;){var r=kn(s);if(r.transform!=="none"||r.perspective!=="none"||r.contain==="paint"||["transform","perspective"].indexOf(r.willChange)!==-1||e&&r.willChange==="filter"||e&&r.filter&&r.filter!=="none")return s;s=s.parentNode}return null}function Ri(i){for(var e=Bt(i),t=cg(i);t&&Pu(t)&&kn(t).position==="static";)t=cg(t);return t&&(un(t)==="html"||un(t)==="body"&&kn(t).position==="static")?e:t||X0(i)||e}function hr(i){return["top","bottom"].indexOf(i)>=0?"x":"y"}function fr(i,e,t){return Ci(i,dr(e,t))}function lg(i,e,t){var n=fr(i,e,t);return n>t?t:n}function _a(){return{top:0,right:0,bottom:0,left:0}}function ba(i){return Object.assign({},_a(),i)}function ya(i,e){return e.reduce(function(t,n){return t[n]=i,t},{})}var Y0=function(e,t){return e=typeof e=="function"?e(Object.assign({},t.rects,{placement:t.placement})):e,ba(typeof e!="number"?e:ya(e,Ji))};function K0(i){var e,t=i.state,n=i.name,s=i.options,r=t.elements.arrow,o=t.modifiersData.popperOffsets,a=hn(t.placement),c=hr(a),l=[Yt,Qt].indexOf(a)>=0,d=l?"height":"width";if(!(!r||!o)){var u=Y0(s.padding,t),h=ur(r),f=c==="y"?Vt:Yt,v=c==="y"?tn:Qt,_=t.rects.reference[d]+t.rects.reference[c]-o[c]-t.rects.popper[d],g=o[c]-t.rects.reference[c],p=Ri(r),w=p?c==="y"?p.clientHeight||0:p.clientWidth||0:0,S=_/2-g/2,x=u[f],k=w-h[d]-u[v],C=w/2-h[d]/2+S,P=fr(x,C,k),O=c;t.modifiersData[n]=(e={},e[O]=P,e.centerOffset=P-C,e)}}function Z0(i){var e=i.state,t=i.options,n=t.element,s=n===void 0?"[data-popper-arrow]":n;s!=null&&(typeof s=="string"&&(s=e.elements.popper.querySelector(s),!s)||va(e.elements.popper,s)&&(e.elements.arrow=s))}var Dc={name:"arrow",enabled:!0,phase:"main",fn:K0,effect:Z0,requires:["popperOffsets"],requiresIfExists:["preventOverflow"]};function hi(i){return i.split("-")[1]}var J0={top:"auto",right:"auto",bottom:"auto",left:"auto"};function Q0(i,e){var t=i.x,n=i.y,s=e.devicePixelRatio||1;return{x:Qi(t*s)/s||0,y:Qi(n*s)/s||0}}function dg(i){var e,t=i.popper,n=i.popperRect,s=i.placement,r=i.variation,o=i.offsets,a=i.position,c=i.gpuAcceleration,l=i.adaptive,d=i.roundOffsets,u=i.isFixed,h=o.x,f=h===void 0?0:h,v=o.y,_=v===void 0?0:v,g=typeof d=="function"?d({x:f,y:_}):{x:f,y:_};f=g.x,_=g.y;var p=o.hasOwnProperty("x"),w=o.hasOwnProperty("y"),S=Yt,x=Vt,k=window;if(l){var C=Ri(t),P="clientHeight",O="clientWidth";if(C===Bt(t)&&(C=bn(t),kn(C).position!=="static"&&a==="absolute"&&(P="scrollHeight",O="scrollWidth")),C=C,s===Vt||(s===Yt||s===Qt)&&r===Cs){x=tn;var A=u&&C===k&&k.visualViewport?k.visualViewport.height:C[P];_-=A-n.height,_*=c?1:-1}if(s===Yt||(s===Vt||s===tn)&&r===Cs){S=Qt;var E=u&&C===k&&k.visualViewport?k.visualViewport.width:C[O];f-=E-n.width,f*=c?1:-1}}var D=Object.assign({position:a},l&&J0),V=d===!0?Q0({x:f,y:_},Bt(t)):{x:f,y:_};if(f=V.x,_=V.y,c){var H;return Object.assign({},D,(H={},H[x]=w?"0":"",H[S]=p?"0":"",H.transform=(k.devicePixelRatio||1)<=1?"translate("+f+"px, "+_+"px)":"translate3d("+f+"px, "+_+"px, 0)",H))}return Object.assign({},D,(e={},e[x]=w?_+"px":"",e[S]=p?f+"px":"",e.transform="",e))}function ex(i){var e=i.state,t=i.options,n=t.gpuAcceleration,s=n===void 0?!0:n,r=t.adaptive,o=r===void 0?!0:r,a=t.roundOffsets,c=a===void 0?!0:a,l={placement:hn(e.placement),variation:hi(e.placement),popper:e.elements.popper,popperRect:e.rects.popper,gpuAcceleration:s,isFixed:e.options.strategy==="fixed"};e.modifiersData.popperOffsets!=null&&(e.styles.popper=Object.assign({},e.styles.popper,dg(Object.assign({},l,{offsets:e.modifiersData.popperOffsets,position:e.options.strategy,adaptive:o,roundOffsets:c})))),e.modifiersData.arrow!=null&&(e.styles.arrow=Object.assign({},e.styles.arrow,dg(Object.assign({},l,{offsets:e.modifiersData.arrow,position:"absolute",adaptive:!1,roundOffsets:c})))),e.attributes.popper=Object.assign({},e.attributes.popper,{"data-popper-placement":e.placement})}var Qr={name:"computeStyles",enabled:!0,phase:"beforeWrite",fn:ex,data:{}};var kc={passive:!0};function tx(i){var e=i.state,t=i.instance,n=i.options,s=n.scroll,r=s===void 0?!0:s,o=n.resize,a=o===void 0?!0:o,c=Bt(e.elements.popper),l=[].concat(e.scrollParents.reference,e.scrollParents.popper);return r&&l.forEach(function(d){d.addEventListener("scroll",t.update,kc)}),a&&c.addEventListener("resize",t.update,kc),function(){r&&l.forEach(function(d){d.removeEventListener("scroll",t.update,kc)}),a&&c.removeEventListener("resize",t.update,kc)}}var eo={name:"eventListeners",enabled:!0,phase:"write",fn:function(){},effect:tx,data:{}};var nx={left:"right",right:"left",bottom:"top",top:"bottom"};function to(i){return i.replace(/left|right|bottom|top/g,function(e){return nx[e]})}var ix={start:"end",end:"start"};function Oc(i){return i.replace(/start|end/g,function(e){return ix[e]})}function pr(i){var e=Bt(i),t=e.pageXOffset,n=e.pageYOffset;return{scrollLeft:t,scrollTop:n}}function mr(i){return ui(bn(i)).left+pr(i).scrollLeft}function Lu(i,e){var t=Bt(i),n=bn(i),s=t.visualViewport,r=n.clientWidth,o=n.clientHeight,a=0,c=0;if(s){r=s.width,o=s.height;var l=ga();(l||!l&&e==="fixed")&&(a=s.offsetLeft,c=s.offsetTop)}return{width:r,height:o,x:a+mr(i),y:c}}function Nu(i){var e,t=bn(i),n=pr(i),s=(e=i.ownerDocument)==null?void 0:e.body,r=Ci(t.scrollWidth,t.clientWidth,s?s.scrollWidth:0,s?s.clientWidth:0),o=Ci(t.scrollHeight,t.clientHeight,s?s.scrollHeight:0,s?s.clientHeight:0),a=-n.scrollLeft+mr(i),c=-n.scrollTop;return kn(s||t).direction==="rtl"&&(a+=Ci(t.clientWidth,s?s.clientWidth:0)-r),{width:r,height:o,x:a,y:c}}function gr(i){var e=kn(i),t=e.overflow,n=e.overflowX,s=e.overflowY;return/auto|scroll|overlay|hidden/.test(t+s+n)}function Uc(i){return["html","body","#document"].indexOf(un(i))>=0?i.ownerDocument.body:rn(i)&&gr(i)?i:Uc(es(i))}function Rs(i,e){var t;e===void 0&&(e=[]);var n=Uc(i),s=n===((t=i.ownerDocument)==null?void 0:t.body),r=Bt(n),o=s?[r].concat(r.visualViewport||[],gr(n)?n:[]):n,a=e.concat(o);return s?a:a.concat(Rs(es(o)))}function no(i){return Object.assign({},i,{left:i.x,top:i.y,right:i.x+i.width,bottom:i.y+i.height})}function sx(i,e){var t=ui(i,!1,e==="fixed");return t.top=t.top+i.clientTop,t.left=t.left+i.clientLeft,t.bottom=t.top+i.clientHeight,t.right=t.left+i.clientWidth,t.width=i.clientWidth,t.height=i.clientHeight,t.x=t.left,t.y=t.top,t}function ug(i,e,t){return e===pa?no(Lu(i,t)):di(e)?sx(e,t):no(Nu(bn(i)))}function rx(i){var e=Rs(es(i)),t=["absolute","fixed"].indexOf(kn(i).position)>=0,n=t&&rn(i)?Ri(i):i;return di(n)?e.filter(function(s){return di(s)&&va(s,n)&&un(s)!=="body"}):[]}function Du(i,e,t,n){var s=e==="clippingParents"?rx(i):[].concat(e),r=[].concat(s,[t]),o=r[0],a=r.reduce(function(c,l){var d=ug(i,l,n);return c.top=Ci(d.top,c.top),c.right=dr(d.right,c.right),c.bottom=dr(d.bottom,c.bottom),c.left=Ci(d.left,c.left),c},ug(i,o,n));return a.width=a.right-a.left,a.height=a.bottom-a.top,a.x=a.left,a.y=a.top,a}function xa(i){var e=i.reference,t=i.element,n=i.placement,s=n?hn(n):null,r=n?hi(n):null,o=e.x+e.width/2-t.width/2,a=e.y+e.height/2-t.height/2,c;switch(s){case Vt:c={x:o,y:e.y-t.height};break;case tn:c={x:o,y:e.y+e.height};break;case Qt:c={x:e.x+e.width,y:a};break;case Yt:c={x:e.x-t.width,y:a};break;default:c={x:e.x,y:e.y}}var l=s?hr(s):null;if(l!=null){var d=l==="y"?"height":"width";switch(r){case zi:c[l]=c[l]-(e[d]/2-t[d]/2);break;case Cs:c[l]=c[l]+(e[d]/2-t[d]/2);break;default:}}return c}function On(i,e){e===void 0&&(e={});var t=e,n=t.placement,s=n===void 0?i.placement:n,r=t.strategy,o=r===void 0?i.strategy:r,a=t.boundary,c=a===void 0?Cu:a,l=t.rootBoundary,d=l===void 0?pa:l,u=t.elementContext,h=u===void 0?lr:u,f=t.altBoundary,v=f===void 0?!1:f,_=t.padding,g=_===void 0?0:_,p=ba(typeof g!="number"?g:ya(g,Ji)),w=h===lr?Ru:lr,S=i.rects.popper,x=i.elements[v?w:h],k=Du(di(x)?x:x.contextElement||bn(i.elements.popper),c,d,o),C=ui(i.elements.reference),P=xa({reference:C,element:S,strategy:"absolute",placement:s}),O=no(Object.assign({},S,P)),A=h===lr?O:C,E={top:k.top-A.top+p.top,bottom:A.bottom-k.bottom+p.bottom,left:k.left-A.left+p.left,right:A.right-k.right+p.right},D=i.modifiersData.offset;if(h===lr&&D){var V=D[s];Object.keys(E).forEach(function(H){var W=[Qt,tn].indexOf(H)>=0?1:-1,J=[Vt,tn].indexOf(H)>=0?"y":"x";E[H]+=V[J]*W})}return E}function ku(i,e){e===void 0&&(e={});var t=e,n=t.placement,s=t.boundary,r=t.rootBoundary,o=t.padding,a=t.flipVariations,c=t.allowedAutoPlacements,l=c===void 0?ma:c,d=hi(n),u=d?a?Nc:Nc.filter(function(v){return hi(v)===d}):Ji,h=u.filter(function(v){return l.indexOf(v)>=0});h.length===0&&(h=u);var f=h.reduce(function(v,_){return v[_]=On(i,{placement:_,boundary:s,rootBoundary:r,padding:o})[hn(_)],v},{});return Object.keys(f).sort(function(v,_){return f[v]-f[_]})}function ox(i){if(hn(i)===fa)return[];var e=to(i);return[Oc(i),e,Oc(e)]}function ax(i){var e=i.state,t=i.options,n=i.name;if(!e.modifiersData[n]._skip){for(var s=t.mainAxis,r=s===void 0?!0:s,o=t.altAxis,a=o===void 0?!0:o,c=t.fallbackPlacements,l=t.padding,d=t.boundary,u=t.rootBoundary,h=t.altBoundary,f=t.flipVariations,v=f===void 0?!0:f,_=t.allowedAutoPlacements,g=e.options.placement,p=hn(g),w=p===g,S=c||(w||!v?[to(g)]:ox(g)),x=[g].concat(S).reduce(function(Q,oe){return Q.concat(hn(oe)===fa?ku(e,{placement:oe,boundary:d,rootBoundary:u,padding:l,flipVariations:v,allowedAutoPlacements:_}):oe)},[]),k=e.rects.reference,C=e.rects.popper,P=new Map,O=!0,A=x[0],E=0;E<x.length;E++){var D=x[E],V=hn(D),H=hi(D)===zi,W=[Vt,tn].indexOf(V)>=0,J=W?"width":"height",Y=On(e,{placement:D,boundary:d,rootBoundary:u,altBoundary:h,padding:l}),ae=W?H?Qt:Yt:H?tn:Vt;k[J]>C[J]&&(ae=to(ae));var K=to(ae),ie=[];if(r&&ie.push(Y[V]<=0),a&&ie.push(Y[ae]<=0,Y[K]<=0),ie.every(function(Q){return Q})){A=D,O=!1;break}P.set(D,ie)}if(O)for(var se=v?3:1,we=function(oe){var Ae=x.find(function(fe){var Ue=P.get(fe);if(Ue)return Ue.slice(0,oe).every(function(je){return je})});if(Ae)return A=Ae,"break"},He=se;He>0;He--){var ht=we(He);if(ht==="break")break}e.placement!==A&&(e.modifiersData[n]._skip=!0,e.placement=A,e.reset=!0)}}var Fc={name:"flip",enabled:!0,phase:"main",fn:ax,requiresIfExists:["offset"],data:{_skip:!1}};function hg(i,e,t){return t===void 0&&(t={x:0,y:0}),{top:i.top-e.height-t.y,right:i.right-e.width+t.x,bottom:i.bottom-e.height+t.y,left:i.left-e.width-t.x}}function fg(i){return[Vt,Qt,tn,Yt].some(function(e){return i[e]>=0})}function cx(i){var e=i.state,t=i.name,n=e.rects.reference,s=e.rects.popper,r=e.modifiersData.preventOverflow,o=On(e,{elementContext:"reference"}),a=On(e,{altBoundary:!0}),c=hg(o,n),l=hg(a,s,r),d=fg(c),u=fg(l);e.modifiersData[t]={referenceClippingOffsets:c,popperEscapeOffsets:l,isReferenceHidden:d,hasPopperEscaped:u},e.attributes.popper=Object.assign({},e.attributes.popper,{"data-popper-reference-hidden":d,"data-popper-escaped":u})}var Bc={name:"hide",enabled:!0,phase:"main",requiresIfExists:["preventOverflow"],fn:cx};function lx(i,e,t){var n=hn(i),s=[Yt,Vt].indexOf(n)>=0?-1:1,r=typeof t=="function"?t(Object.assign({},e,{placement:i})):t,o=r[0],a=r[1];return o=o||0,a=(a||0)*s,[Yt,Qt].indexOf(n)>=0?{x:a,y:o}:{x:o,y:a}}function dx(i){var e=i.state,t=i.options,n=i.name,s=t.offset,r=s===void 0?[0,0]:s,o=ma.reduce(function(d,u){return d[u]=lx(u,e.rects,r),d},{}),a=o[e.placement],c=a.x,l=a.y;e.modifiersData.popperOffsets!=null&&(e.modifiersData.popperOffsets.x+=c,e.modifiersData.popperOffsets.y+=l),e.modifiersData[n]=o}var zc={name:"offset",enabled:!0,phase:"main",requires:["popperOffsets"],fn:dx};function ux(i){var e=i.state,t=i.name;e.modifiersData[t]=xa({reference:e.rects.reference,element:e.rects.popper,strategy:"absolute",placement:e.placement})}var so={name:"popperOffsets",enabled:!0,phase:"read",fn:ux,data:{}};function Ou(i){return i==="x"?"y":"x"}function hx(i){var e=i.state,t=i.options,n=i.name,s=t.mainAxis,r=s===void 0?!0:s,o=t.altAxis,a=o===void 0?!1:o,c=t.boundary,l=t.rootBoundary,d=t.altBoundary,u=t.padding,h=t.tether,f=h===void 0?!0:h,v=t.tetherOffset,_=v===void 0?0:v,g=On(e,{boundary:c,rootBoundary:l,padding:u,altBoundary:d}),p=hn(e.placement),w=hi(e.placement),S=!w,x=hr(p),k=Ou(x),C=e.modifiersData.popperOffsets,P=e.rects.reference,O=e.rects.popper,A=typeof _=="function"?_(Object.assign({},e.rects,{placement:e.placement})):_,E=typeof A=="number"?{mainAxis:A,altAxis:A}:Object.assign({mainAxis:0,altAxis:0},A),D=e.modifiersData.offset?e.modifiersData.offset[e.placement]:null,V={x:0,y:0};if(C){if(r){var H,W=x==="y"?Vt:Yt,J=x==="y"?tn:Qt,Y=x==="y"?"height":"width",ae=C[x],K=ae+g[W],ie=ae-g[J],se=f?-O[Y]/2:0,we=w===zi?P[Y]:O[Y],He=w===zi?-O[Y]:-P[Y],ht=e.elements.arrow,Q=f&&ht?ur(ht):{width:0,height:0},oe=e.modifiersData["arrow#persistent"]?e.modifiersData["arrow#persistent"].padding:_a(),Ae=oe[W],fe=oe[J],Ue=fr(0,P[Y],Q[Y]),je=S?P[Y]/2-se-Ue-Ae-E.mainAxis:we-Ue-Ae-E.mainAxis,ze=S?-P[Y]/2+se+Ue+fe+E.mainAxis:He+Ue+fe+E.mainAxis,rt=e.elements.arrow&&Ri(e.elements.arrow),ft=rt?x==="y"?rt.clientTop||0:rt.clientLeft||0:0,Lt=(H=D?.[x])!=null?H:0,B=ae+je-Lt-ft,vn=ae+ze-Lt,dt=fr(f?dr(K,B):K,ae,f?Ci(ie,vn):ie);C[x]=dt,V[x]=dt-ae}if(a){var et,$e=x==="x"?Vt:Yt,Mt=x==="x"?tn:Qt,Pe=C[k],L=k==="y"?"height":"width",M=Pe+g[$e],G=Pe-g[Mt],ne=[Vt,Yt].indexOf(p)!==-1,ce=(et=D?.[k])!=null?et:0,te=ne?M:Pe-P[L]-O[L]-ce+E.altAxis,Le=ne?Pe+P[L]+O[L]-ce-E.altAxis:G,ge=f&&ne?lg(te,Pe,Le):fr(f?te:M,Pe,f?Le:G);C[k]=ge,V[k]=ge-Pe}e.modifiersData[n]=V}}var $c={name:"preventOverflow",enabled:!0,phase:"main",fn:hx,requiresIfExists:["offset"]};function Uu(i){return{scrollLeft:i.scrollLeft,scrollTop:i.scrollTop}}function Fu(i){return i===Bt(i)||!rn(i)?pr(i):Uu(i)}function fx(i){var e=i.getBoundingClientRect(),t=Qi(e.width)/i.offsetWidth||1,n=Qi(e.height)/i.offsetHeight||1;return t!==1||n!==1}function Bu(i,e,t){t===void 0&&(t=!1);var n=rn(e),s=rn(e)&&fx(e),r=bn(e),o=ui(i,s,t),a={scrollLeft:0,scrollTop:0},c={x:0,y:0};return(n||!n&&!t)&&((un(e)!=="body"||gr(r))&&(a=Fu(e)),rn(e)?(c=ui(e,!0),c.x+=e.clientLeft,c.y+=e.clientTop):r&&(c.x=mr(r))),{x:o.left+a.scrollLeft-c.x,y:o.top+a.scrollTop-c.y,width:o.width,height:o.height}}function px(i){var e=new Map,t=new Set,n=[];i.forEach(function(r){e.set(r.name,r)});function s(r){t.add(r.name);var o=[].concat(r.requires||[],r.requiresIfExists||[]);o.forEach(function(a){if(!t.has(a)){var c=e.get(a);c&&s(c)}}),n.push(r)}return i.forEach(function(r){t.has(r.name)||s(r)}),n}function zu(i){var e=px(i);return Iu.reduce(function(t,n){return t.concat(e.filter(function(s){return s.phase===n}))},[])}function $u(i){var e;return function(){return e||(e=new Promise(function(t){Promise.resolve().then(function(){e=void 0,t(i())})})),e}}function Hu(i){var e=i.reduce(function(t,n){var s=t[n.name];return t[n.name]=s?Object.assign({},s,n,{options:Object.assign({},s.options,n.options),data:Object.assign({},s.data,n.data)}):n,t},{});return Object.keys(e).map(function(t){return e[t]})}var pg={placement:"bottom",modifiers:[],strategy:"absolute"};function mg(){for(var i=arguments.length,e=new Array(i),t=0;t<i;t++)e[t]=arguments[t];return!e.some(function(n){return!(n&&typeof n.getBoundingClientRect=="function")})}function vr(i){i===void 0&&(i={});var e=i,t=e.defaultModifiers,n=t===void 0?[]:t,s=e.defaultOptions,r=s===void 0?pg:s;return function(a,c,l){l===void 0&&(l=r);var d={placement:"bottom",orderedModifiers:[],options:Object.assign({},pg,r),modifiersData:{},elements:{reference:a,popper:c},attributes:{},styles:{}},u=[],h=!1,f={state:d,setOptions:function(p){var w=typeof p=="function"?p(d.options):p;_(),d.options=Object.assign({},r,d.options,w),d.scrollParents={reference:di(a)?Rs(a):a.contextElement?Rs(a.contextElement):[],popper:Rs(c)};var S=zu(Hu([].concat(n,d.options.modifiers)));return d.orderedModifiers=S.filter(function(x){return x.enabled}),v(),f.update()},forceUpdate:function(){if(!h){var p=d.elements,w=p.reference,S=p.popper;if(mg(w,S)){d.rects={reference:Bu(w,Ri(S),d.options.strategy==="fixed"),popper:ur(S)},d.reset=!1,d.placement=d.options.placement,d.orderedModifiers.forEach(function(E){return d.modifiersData[E.name]=Object.assign({},E.data)});for(var x=0;x<d.orderedModifiers.length;x++){if(d.reset===!0){d.reset=!1,x=-1;continue}var k=d.orderedModifiers[x],C=k.fn,P=k.options,O=P===void 0?{}:P,A=k.name;typeof C=="function"&&(d=C({state:d,options:O,name:A,instance:f})||d)}}}},update:$u(function(){return new Promise(function(g){f.forceUpdate(),g(d)})}),destroy:function(){_(),h=!0}};if(!mg(a,c))return f;f.setOptions(l).then(function(g){!h&&l.onFirstUpdate&&l.onFirstUpdate(g)});function v(){d.orderedModifiers.forEach(function(g){var p=g.name,w=g.options,S=w===void 0?{}:w,x=g.effect;if(typeof x=="function"){var k=x({state:d,name:p,instance:f,options:S}),C=function(){};u.push(k||C)}})}function _(){u.forEach(function(g){return g()}),u=[]}return f}}var gg=vr();var mx=[eo,so,Qr,Zr],vg=vr({defaultModifiers:mx});var gx=[eo,so,Qr,Zr,zc,Fc,$c,Dc,Bc],wa=vr({defaultModifiers:gx});var Is=new Map,Vu={set(i,e,t){Is.has(i)||Is.set(i,new Map);let n=Is.get(i);if(!n.has(e)&&n.size!==0){console.error(`Bootstrap doesn't allow more than one instance per element. Bound instance: ${Array.from(n.keys())[0]}.`);return}n.set(e,t)},get(i,e){return Is.has(i)&&Is.get(i).get(e)||null},remove(i,e){if(!Is.has(i))return;let t=Is.get(i);t.delete(e),t.size===0&&Is.delete(i)}},vx=1e6,_x=1e3,rh="transitionend",qg=i=>(i&&window.CSS&&window.CSS.escape&&(i=i.replace(/#([^\s"#']+)/g,(e,t)=>`#${CSS.escape(t)}`)),i),bx=i=>i==null?`${i}`:Object.prototype.toString.call(i).match(/\s([a-z]+)/i)[1].toLowerCase(),yx=i=>{do i+=Math.floor(Math.random()*vx);while(document.getElementById(i));return i},xx=i=>{if(!i)return 0;let{transitionDuration:e,transitionDelay:t}=window.getComputedStyle(i),n=Number.parseFloat(e),s=Number.parseFloat(t);return!n&&!s?0:(e=e.split(",")[0],t=t.split(",")[0],(Number.parseFloat(e)+Number.parseFloat(t))*_x)},jg=i=>{i.dispatchEvent(new Event(rh))},ts=i=>!i||typeof i!="object"?!1:(typeof i.jquery<"u"&&(i=i[0]),typeof i.nodeType<"u"),Ps=i=>ts(i)?i.jquery?i[0]:i:typeof i=="string"&&i.length>0?document.querySelector(qg(i)):null,ho=i=>{if(!ts(i)||i.getClientRects().length===0)return!1;let e=getComputedStyle(i).getPropertyValue("visibility")==="visible",t=i.closest("details:not([open])");if(!t)return e;if(t!==i){let n=i.closest("summary");if(n&&n.parentNode!==t||n===null)return!1}return e},Ls=i=>!i||i.nodeType!==Node.ELEMENT_NODE||i.classList.contains("disabled")?!0:typeof i.disabled<"u"?i.disabled:i.hasAttribute("disabled")&&i.getAttribute("disabled")!=="false",Xg=i=>{if(!document.documentElement.attachShadow)return null;if(typeof i.getRootNode=="function"){let e=i.getRootNode();return e instanceof ShadowRoot?e:null}return i instanceof ShadowRoot?i:i.parentNode?Xg(i.parentNode):null},Zc=()=>{},Ca=i=>{i.offsetHeight},Yg=()=>window.jQuery&&!document.body.hasAttribute("data-bs-no-jquery")?window.jQuery:null,Gu=[],wx=i=>{document.readyState==="loading"?(Gu.length||document.addEventListener("DOMContentLoaded",()=>{for(let e of Gu)e()}),Gu.push(i)):i()},fi=()=>document.documentElement.dir==="rtl",mi=i=>{wx(()=>{let e=Yg();if(e){let t=i.NAME,n=e.fn[t];e.fn[t]=i.jQueryInterface,e.fn[t].Constructor=i,e.fn[t].noConflict=()=>(e.fn[t]=n,i.jQueryInterface)}})},Vn=(i,e=[],t=i)=>typeof i=="function"?i.call(...e):t,Kg=(i,e,t=!0)=>{if(!t){Vn(i);return}let s=xx(e)+5,r=!1,o=({target:a})=>{a===e&&(r=!0,e.removeEventListener(rh,o),Vn(i))};e.addEventListener(rh,o),setTimeout(()=>{r||jg(e)},s)},dh=(i,e,t,n)=>{let s=i.length,r=i.indexOf(e);return r===-1?!t&&n?i[s-1]:i[0]:(r+=t?1:-1,n&&(r=(r+s)%s),i[Math.max(0,Math.min(r,s-1))])},Sx=/[^.]*(?=\..*)\.|.*/,Ex=/\..*/,Mx=/::\d+$/,Wu={},_g=1,Zg={mouseenter:"mouseover",mouseleave:"mouseout"},Ax=new Set(["click","dblclick","mouseup","mousedown","contextmenu","mousewheel","DOMMouseScroll","mouseover","mouseout","mousemove","selectstart","selectend","keydown","keypress","keyup","orientationchange","touchstart","touchmove","touchend","touchcancel","pointerdown","pointermove","pointerup","pointerleave","pointercancel","gesturestart","gesturechange","gestureend","focus","blur","change","reset","select","submit","focusin","focusout","load","unload","beforeunload","resize","move","DOMContentLoaded","readystatechange","error","abort","scroll"]);function Jg(i,e){return e&&`${e}::${_g++}`||i.uidEvent||_g++}function Qg(i){let e=Jg(i);return i.uidEvent=e,Wu[e]=Wu[e]||{},Wu[e]}function Tx(i,e){return function t(n){return uh(n,{delegateTarget:i}),t.oneOff&&de.off(i,n.type,e),e.apply(i,[n])}}function Cx(i,e,t){return function n(s){let r=i.querySelectorAll(e);for(let{target:o}=s;o&&o!==this;o=o.parentNode)for(let a of r)if(a===o)return uh(s,{delegateTarget:o}),n.oneOff&&de.off(i,s.type,e,t),t.apply(o,[s])}}function ev(i,e,t=null){return Object.values(i).find(n=>n.callable===e&&n.delegationSelector===t)}function tv(i,e,t){let n=typeof e=="string",s=n?t:e||t,r=nv(i);return Ax.has(r)||(r=i),[n,s,r]}function bg(i,e,t,n,s){if(typeof e!="string"||!i)return;let[r,o,a]=tv(e,t,n);e in Zg&&(o=(v=>function(_){if(!_.relatedTarget||_.relatedTarget!==_.delegateTarget&&!_.delegateTarget.contains(_.relatedTarget))return v.call(this,_)})(o));let c=Qg(i),l=c[a]||(c[a]={}),d=ev(l,o,r?t:null);if(d){d.oneOff=d.oneOff&&s;return}let u=Jg(o,e.replace(Sx,"")),h=r?Cx(i,t,o):Tx(i,o);h.delegationSelector=r?t:null,h.callable=o,h.oneOff=s,h.uidEvent=u,l[u]=h,i.addEventListener(a,h,r)}function oh(i,e,t,n,s){let r=ev(e[t],n,s);r&&(i.removeEventListener(t,r,!!s),delete e[t][r.uidEvent])}function Rx(i,e,t,n){let s=e[t]||{};for(let[r,o]of Object.entries(s))r.includes(n)&&oh(i,e,t,o.callable,o.delegationSelector)}function nv(i){return i=i.replace(Ex,""),Zg[i]||i}var de={on(i,e,t,n){bg(i,e,t,n,!1)},one(i,e,t,n){bg(i,e,t,n,!0)},off(i,e,t,n){if(typeof e!="string"||!i)return;let[s,r,o]=tv(e,t,n),a=o!==e,c=Qg(i),l=c[o]||{},d=e.startsWith(".");if(typeof r<"u"){if(!Object.keys(l).length)return;oh(i,c,o,r,s?t:null);return}if(d)for(let u of Object.keys(c))Rx(i,c,u,e.slice(1));for(let[u,h]of Object.entries(l)){let f=u.replace(Mx,"");(!a||e.includes(f))&&oh(i,c,o,h.callable,h.delegationSelector)}},trigger(i,e,t){if(typeof e!="string"||!i)return null;let n=Yg(),s=nv(e),r=e!==s,o=null,a=!0,c=!0,l=!1;r&&n&&(o=n.Event(e,t),n(i).trigger(o),a=!o.isPropagationStopped(),c=!o.isImmediatePropagationStopped(),l=o.isDefaultPrevented());let d=uh(new Event(e,{bubbles:a,cancelable:!0}),t);return l&&d.preventDefault(),c&&i.dispatchEvent(d),d.defaultPrevented&&o&&o.preventDefault(),d}};function uh(i,e={}){for(let[t,n]of Object.entries(e))try{i[t]=n}catch{Object.defineProperty(i,t,{configurable:!0,get(){return n}})}return i}function yg(i){if(i==="true")return!0;if(i==="false")return!1;if(i===Number(i).toString())return Number(i);if(i===""||i==="null")return null;if(typeof i!="string")return i;try{return JSON.parse(decodeURIComponent(i))}catch{return i}}function qu(i){return i.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}var ns={setDataAttribute(i,e,t){i.setAttribute(`data-bs-${qu(e)}`,t)},removeDataAttribute(i,e){i.removeAttribute(`data-bs-${qu(e)}`)},getDataAttributes(i){if(!i)return{};let e={},t=Object.keys(i.dataset).filter(n=>n.startsWith("bs")&&!n.startsWith("bsConfig"));for(let n of t){let s=n.replace(/^bs/,"");s=s.charAt(0).toLowerCase()+s.slice(1),e[s]=yg(i.dataset[n])}return e},getDataAttribute(i,e){return yg(i.getAttribute(`data-bs-${qu(e)}`))}},yr=class{static get Default(){return{}}static get DefaultType(){return{}}static get NAME(){throw new Error('You have to implement the static method "NAME", for each component!')}_getConfig(e){return e=this._mergeConfigObj(e),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}_configAfterMerge(e){return e}_mergeConfigObj(e,t){let n=ts(t)?ns.getDataAttribute(t,"config"):{};return{...this.constructor.Default,...typeof n=="object"?n:{},...ts(t)?ns.getDataAttributes(t):{},...typeof e=="object"?e:{}}}_typeCheckConfig(e,t=this.constructor.DefaultType){for(let[n,s]of Object.entries(t)){let r=e[n],o=ts(r)?"element":bx(r);if(!new RegExp(s).test(o))throw new TypeError(`${this.constructor.NAME.toUpperCase()}: Option "${n}" provided type "${o}" but expected type "${s}".`)}}},Ix="5.3.9",ni=class extends yr{constructor(e,t){super(),e=Ps(e),e&&(this._element=e,this._config=this._getConfig(t),Vu.set(this._element,this.constructor.DATA_KEY,this))}dispose(){Vu.remove(this._element,this.constructor.DATA_KEY),de.off(this._element,this.constructor.EVENT_KEY);for(let e of Object.getOwnPropertyNames(this))this[e]=null}_queueCallback(e,t,n=!0){Kg(e,t,n)}_getConfig(e){return e=this._mergeConfigObj(e,this._element),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}static getInstance(e){return Vu.get(Ps(e),this.DATA_KEY)}static getOrCreateInstance(e,t={}){return this.getInstance(e)||new this(e,typeof t=="object"?t:null)}static get VERSION(){return Ix}static get DATA_KEY(){return`bs.${this.NAME}`}static get EVENT_KEY(){return`.${this.DATA_KEY}`}static eventName(e){return`${e}${this.EVENT_KEY}`}},ju=i=>{let e=i.getAttribute("data-bs-target");if(!e||e==="#"){let t=i.getAttribute("href");if(!t||!t.includes("#")&&!t.startsWith("."))return null;t.includes("#")&&!t.startsWith("#")&&(t=`#${t.split("#")[1]}`),e=t&&t!=="#"?t.trim():null}return e?e.split(",").map(t=>qg(t)).join(","):null},Ve={find(i,e=document.documentElement){return[].concat(...Element.prototype.querySelectorAll.call(e,i))},findOne(i,e=document.documentElement){return Element.prototype.querySelector.call(e,i)},children(i,e){return[].concat(...i.children).filter(t=>t.matches(e))},parents(i,e){let t=[],n=i.parentNode.closest(e);for(;n;)t.push(n),n=n.parentNode.closest(e);return t},prev(i,e){let t=i.previousElementSibling;for(;t;){if(t.matches(e))return[t];t=t.previousElementSibling}return[]},next(i,e){let t=i.nextElementSibling;for(;t;){if(t.matches(e))return[t];t=t.nextElementSibling}return[]},focusableChildren(i){let e=["a","button","input","textarea","select","details","[tabindex]",'[contenteditable="true"]'].map(t=>`${t}:not([tabindex^="-"])`).join(",");return this.find(e,i).filter(t=>!Ls(t)&&ho(t))},getSelectorFromElement(i){let e=ju(i);return e&&Ve.findOne(e)?e:null},getElementFromSelector(i){let e=ju(i);return e?Ve.findOne(e):null},getMultipleElementsFromSelector(i){let e=ju(i);return e?Ve.find(e):[]}},al=(i,e="hide")=>{let t=`click.dismiss${i.EVENT_KEY}`,n=i.NAME;de.on(document,t,`[data-bs-dismiss="${n}"]`,function(s){if(["A","AREA"].includes(this.tagName)&&s.preventDefault(),Ls(this))return;let r=Ve.getElementFromSelector(this)||this.closest(`.${n}`);i.getOrCreateInstance(r)[e]()})},Px="alert",Lx="bs.alert",iv=`.${Lx}`,Nx=`close${iv}`,Dx=`closed${iv}`,kx="fade",Ox="show",Jc=class i extends ni{static get NAME(){return Px}close(){if(de.trigger(this._element,Nx).defaultPrevented)return;this._element.classList.remove(Ox);let t=this._element.classList.contains(kx);this._queueCallback(()=>this._destroyElement(),this._element,t)}_destroyElement(){this._element.remove(),de.trigger(this._element,Dx),this.dispose()}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this);if(typeof e=="string"){if(t[e]===void 0||e.startsWith("_")||e==="constructor")throw new TypeError(`No method named "${e}"`);t[e](this)}})}};al(Jc,"close");mi(Jc);var Ux="button",Fx="bs.button",Bx=`.${Fx}`,zx=".data-api",$x="active",xg='[data-bs-toggle="button"]',Hx=`click${Bx}${zx}`,Qc=class i extends ni{static get NAME(){return Ux}toggle(){this._element.setAttribute("aria-pressed",this._element.classList.toggle($x))}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this);e==="toggle"&&t[e]()})}};de.on(document,Hx,xg,i=>{i.preventDefault();let e=i.target.closest(xg);Qc.getOrCreateInstance(e).toggle()});mi(Qc);var Vx="swipe",fo=".bs.swipe",Gx=`touchstart${fo}`,Wx=`touchmove${fo}`,qx=`touchend${fo}`,jx=`pointerdown${fo}`,Xx=`pointerup${fo}`,Yx="touch",Kx="pen",Zx="pointer-event",Jx=40,Qx={endCallback:null,leftCallback:null,rightCallback:null},ew={endCallback:"(function|null)",leftCallback:"(function|null)",rightCallback:"(function|null)"},el=class i extends yr{constructor(e,t){super(),this._element=e,!(!e||!i.isSupported())&&(this._config=this._getConfig(t),this._startX=0,this._deltaX=0,this._supportPointerEvents=!!window.PointerEvent,this._initEvents())}static get Default(){return Qx}static get DefaultType(){return ew}static get NAME(){return Vx}dispose(){de.off(this._element,fo)}_start(e){if(this._deltaX=0,!this._supportPointerEvents){this._startX=e.touches[0].clientX;return}this._eventIsPointerPenTouch(e)&&(this._startX=e.clientX)}_end(e){this._eventIsPointerPenTouch(e)&&(this._deltaX=e.clientX-this._startX),this._handleSwipe(),Vn(this._config.endCallback)}_move(e){this._deltaX=e.touches&&e.touches.length>1?0:e.touches[0].clientX-this._startX}_handleSwipe(){let e=Math.abs(this._deltaX);if(e<=Jx)return;let t=e/this._deltaX;this._deltaX=0,t&&Vn(t>0?this._config.rightCallback:this._config.leftCallback)}_initEvents(){this._supportPointerEvents?(de.on(this._element,jx,e=>this._start(e)),de.on(this._element,Xx,e=>this._end(e)),this._element.classList.add(Zx)):(de.on(this._element,Gx,e=>this._start(e)),de.on(this._element,Wx,e=>this._move(e)),de.on(this._element,qx,e=>this._end(e)))}_eventIsPointerPenTouch(e){return this._supportPointerEvents&&(e.pointerType===Kx||e.pointerType===Yx)}static isSupported(){return"ontouchstart"in document.documentElement||navigator.maxTouchPoints>0}},tw="carousel",nw="bs.carousel",Os=`.${nw}`,sv=".data-api",iw="ArrowLeft",sw="ArrowRight",rw=500,Sa="next",ro="prev",ao="left",Yc="right",ow=`slide${Os}`,Xu=`slid${Os}`,aw=`keydown${Os}`,cw=`mouseenter${Os}`,lw=`mouseleave${Os}`,dw=`dragstart${Os}`,uw=`load${Os}${sv}`,hw=`click${Os}${sv}`,rv="carousel",Vc="active",fw="slide",pw="carousel-item-end",mw="carousel-item-start",gw="carousel-item-next",vw="carousel-item-prev",ov=".active",av=".carousel-item",_w=ov+av,bw=".carousel-item img",yw=".carousel-indicators",xw="[data-bs-slide], [data-bs-slide-to]",ww='[data-bs-ride="carousel"]',Sw={[iw]:Yc,[sw]:ao},Ew={interval:5e3,keyboard:!0,pause:"hover",ride:!1,touch:!0,wrap:!0},Mw={interval:"(number|boolean)",keyboard:"boolean",pause:"(string|boolean)",ride:"(boolean|string)",touch:"boolean",wrap:"boolean"},Ma=class i extends ni{constructor(e,t){super(e,t),this._interval=null,this._activeElement=null,this._isSliding=!1,this.touchTimeout=null,this._swipeHelper=null,this._indicatorsElement=Ve.findOne(yw,this._element),this._addEventListeners(),this._config.ride===rv&&this.cycle()}static get Default(){return Ew}static get DefaultType(){return Mw}static get NAME(){return tw}next(){this._slide(Sa)}nextWhenVisible(){!document.hidden&&ho(this._element)&&this.next()}prev(){this._slide(ro)}pause(){this._isSliding&&jg(this._element),this._clearInterval()}cycle(){this._clearInterval(),this._updateInterval(),this._interval=setInterval(()=>this.nextWhenVisible(),this._config.interval)}_maybeEnableCycle(){if(this._config.ride){if(this._isSliding){de.one(this._element,Xu,()=>this.cycle());return}this.cycle()}}to(e){let t=this._getItems();if(e>t.length-1||e<0)return;if(this._isSliding){de.one(this._element,Xu,()=>this.to(e));return}let n=this._getItemIndex(this._getActive());if(n===e)return;let s=e>n?Sa:ro;this._slide(s,t[e])}dispose(){this._swipeHelper&&this._swipeHelper.dispose(),super.dispose()}_configAfterMerge(e){return e.defaultInterval=e.interval,e}_addEventListeners(){this._config.keyboard&&de.on(this._element,aw,e=>this._keydown(e)),this._config.pause==="hover"&&(de.on(this._element,cw,()=>this.pause()),de.on(this._element,lw,()=>this._maybeEnableCycle())),this._config.touch&&el.isSupported()&&this._addTouchEventListeners()}_addTouchEventListeners(){for(let n of Ve.find(bw,this._element))de.on(n,dw,s=>s.preventDefault());let t={leftCallback:()=>this._slide(this._directionToOrder(ao)),rightCallback:()=>this._slide(this._directionToOrder(Yc)),endCallback:()=>{this._config.pause==="hover"&&(this.pause(),this.touchTimeout&&clearTimeout(this.touchTimeout),this.touchTimeout=setTimeout(()=>this._maybeEnableCycle(),rw+this._config.interval))}};this._swipeHelper=new el(this._element,t)}_keydown(e){if(/input|textarea/i.test(e.target.tagName))return;let t=Sw[e.key];t&&(e.preventDefault(),this._slide(this._directionToOrder(t)))}_getItemIndex(e){return this._getItems().indexOf(e)}_setActiveIndicatorElement(e){if(!this._indicatorsElement)return;let t=Ve.findOne(ov,this._indicatorsElement);t&&(t.classList.remove(Vc),t.removeAttribute("aria-current"));let n=Ve.findOne(`[data-bs-slide-to="${e}"]`,this._indicatorsElement);n&&(n.classList.add(Vc),n.setAttribute("aria-current","true"))}_updateInterval(){let e=this._activeElement||this._getActive();if(!e)return;let t=Number.parseInt(e.getAttribute("data-bs-interval"),10);this._config.interval=t||this._config.defaultInterval}_slide(e,t=null){if(this._isSliding)return;let n=this._getActive(),s=e===Sa,r=t||dh(this._getItems(),n,s,this._config.wrap);if(r===n)return;let o=this._getItemIndex(r),a=f=>de.trigger(this._element,f,{relatedTarget:r,direction:this._orderToDirection(e),from:this._getItemIndex(n),to:o});if(a(ow).defaultPrevented||!n||!r)return;let l=!!this._interval;this.pause(),this._isSliding=!0,this._setActiveIndicatorElement(o),this._activeElement=r;let d=s?mw:pw,u=s?gw:vw;r.classList.add(u),Ca(r),n.classList.add(d),r.classList.add(d);let h=()=>{r.classList.remove(d,u),r.classList.add(Vc),n.classList.remove(Vc,u,d),this._isSliding=!1,a(Xu)};this._queueCallback(h,n,this._isAnimated()),l&&this.cycle()}_isAnimated(){return this._element.classList.contains(fw)}_getActive(){return Ve.findOne(_w,this._element)}_getItems(){return Ve.find(av,this._element)}_clearInterval(){this._interval&&(clearInterval(this._interval),this._interval=null)}_directionToOrder(e){return fi()?e===ao?ro:Sa:e===ao?Sa:ro}_orderToDirection(e){return fi()?e===ro?ao:Yc:e===ro?Yc:ao}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="number"){t.to(e);return}if(typeof e=="string"){if(t[e]===void 0||e.startsWith("_")||e==="constructor")throw new TypeError(`No method named "${e}"`);t[e]()}})}};de.on(document,hw,xw,function(i){let e=Ve.getElementFromSelector(this);if(!e||!e.classList.contains(rv))return;i.preventDefault();let t=Ma.getOrCreateInstance(e),n=this.getAttribute("data-bs-slide-to");if(n){t.to(n),t._maybeEnableCycle();return}if(ns.getDataAttribute(this,"slide")==="next"){t.next(),t._maybeEnableCycle();return}t.prev(),t._maybeEnableCycle()});de.on(window,uw,()=>{let i=Ve.find(ww);for(let e of i)Ma.getOrCreateInstance(e)});mi(Ma);var Aw="collapse",Tw="bs.collapse",Ra=`.${Tw}`,Cw=".data-api",Rw=`show${Ra}`,Iw=`shown${Ra}`,Pw=`hide${Ra}`,Lw=`hidden${Ra}`,Nw=`click${Ra}${Cw}`,Yu="show",lo="collapse",Gc="collapsing",Dw="collapsed",kw=`:scope .${lo} .${lo}`,Ow="collapse-horizontal",Uw="width",Fw="height",Bw=".collapse.show, .collapse.collapsing",ah='[data-bs-toggle="collapse"]',zw={parent:null,toggle:!0},$w={parent:"(null|element)",toggle:"boolean"},tl=class i extends ni{constructor(e,t){super(e,t),this._isTransitioning=!1,this._triggerArray=[];let n=Ve.find(ah);for(let s of n){let r=Ve.getSelectorFromElement(s),o=Ve.find(r).filter(a=>a===this._element);r!==null&&o.length&&this._triggerArray.push(s)}this._initializeChildren(),this._config.parent||this._addAriaAndCollapsedClass(this._triggerArray,this._isShown()),this._config.toggle&&this.toggle()}static get Default(){return zw}static get DefaultType(){return $w}static get NAME(){return Aw}toggle(){this._isShown()?this.hide():this.show()}show(){if(this._isTransitioning||this._isShown())return;let e=[];if(this._config.parent&&(e=this._getFirstLevelChildren(Bw).filter(a=>a!==this._element).map(a=>i.getOrCreateInstance(a,{toggle:!1}))),e.length&&e[0]._isTransitioning||de.trigger(this._element,Rw).defaultPrevented)return;for(let a of e)a.hide();let n=this._getDimension();this._element.classList.remove(lo),this._element.classList.add(Gc),this._element.style[n]=0,this._addAriaAndCollapsedClass(this._triggerArray,!0),this._isTransitioning=!0;let s=()=>{this._isTransitioning=!1,this._element.classList.remove(Gc),this._element.classList.add(lo,Yu),this._element.style[n]="",de.trigger(this._element,Iw)},o=`scroll${n[0].toUpperCase()+n.slice(1)}`;this._queueCallback(s,this._element,!0),this._element.style[n]=`${this._element[o]}px`}hide(){if(this._isTransitioning||!this._isShown()||de.trigger(this._element,Pw).defaultPrevented)return;let t=this._getDimension();this._element.style[t]=`${this._element.getBoundingClientRect()[t]}px`,Ca(this._element),this._element.classList.add(Gc),this._element.classList.remove(lo,Yu);for(let s of this._triggerArray){let r=Ve.getElementFromSelector(s);r&&!this._isShown(r)&&this._addAriaAndCollapsedClass([s],!1)}this._isTransitioning=!0;let n=()=>{this._isTransitioning=!1,this._element.classList.remove(Gc),this._element.classList.add(lo),de.trigger(this._element,Lw)};this._element.style[t]="",this._queueCallback(n,this._element,!0)}_isShown(e=this._element){return e.classList.contains(Yu)}_configAfterMerge(e){return e.toggle=!!e.toggle,e.parent=Ps(e.parent),e}_getDimension(){return this._element.classList.contains(Ow)?Uw:Fw}_initializeChildren(){if(!this._config.parent)return;let e=this._getFirstLevelChildren(ah);for(let t of e){let n=Ve.getElementFromSelector(t);n&&this._addAriaAndCollapsedClass([t],this._isShown(n))}}_getFirstLevelChildren(e){let t=Ve.find(kw,this._config.parent);return Ve.find(e,this._config.parent).filter(n=>!t.includes(n))}_addAriaAndCollapsedClass(e,t){if(e.length)for(let n of e)n.classList.toggle(Dw,!t),n.setAttribute("aria-expanded",t)}static jQueryInterface(e){let t={};return typeof e=="string"&&/show|hide/.test(e)&&(t.toggle=!1),this.each(function(){let n=i.getOrCreateInstance(this,t);if(typeof e=="string"){if(typeof n[e]>"u")throw new TypeError(`No method named "${e}"`);n[e]()}})}};de.on(document,Nw,ah,function(i){(i.target.tagName==="A"||i.delegateTarget&&i.delegateTarget.tagName==="A")&&i.preventDefault();for(let e of Ve.getMultipleElementsFromSelector(this))tl.getOrCreateInstance(e,{toggle:!1}).toggle()});mi(tl);var wg="dropdown",Hw="bs.dropdown",xr=`.${Hw}`,hh=".data-api",Vw="Escape",Sg="Tab",Gw="ArrowUp",Eg="ArrowDown",Ww=2,qw=`hide${xr}`,jw=`hidden${xr}`,Xw=`show${xr}`,Yw=`shown${xr}`,cv=`click${xr}${hh}`,lv=`keydown${xr}${hh}`,Kw=`keyup${xr}${hh}`,co="show",Zw="dropup",Jw="dropend",Qw="dropstart",eS="dropup-center",tS="dropdown-center",_r='[data-bs-toggle="dropdown"]:not(.disabled):not(:disabled)',nS=`${_r}.${co}`,Kc=".dropdown-menu",iS=".navbar",sS=".navbar-nav",rS=".dropdown-menu .dropdown-item:not(.disabled):not(:disabled)",oS=fi()?"top-end":"top-start",aS=fi()?"top-start":"top-end",cS=fi()?"bottom-end":"bottom-start",lS=fi()?"bottom-start":"bottom-end",dS=fi()?"left-start":"right-start",uS=fi()?"right-start":"left-start",hS="top",fS="bottom",pS={autoClose:!0,boundary:"clippingParents",display:"dynamic",offset:[0,2],popperConfig:null,reference:"toggle"},mS={autoClose:"(boolean|string)",boundary:"(string|element)",display:"string",offset:"(array|string|function)",popperConfig:"(null|object|function)",reference:"(string|element|object)"},Ns=class i extends ni{constructor(e,t){super(e,t),this._popper=null,this._parent=this._element.parentNode,this._menu=Ve.next(this._element,Kc)[0]||Ve.prev(this._element,Kc)[0]||Ve.findOne(Kc,this._parent),this._inNavbar=this._detectNavbar()}static get Default(){return pS}static get DefaultType(){return mS}static get NAME(){return wg}toggle(){return this._isShown()?this.hide():this.show()}show(){if(Ls(this._element)||this._isShown())return;let e={relatedTarget:this._element};if(!de.trigger(this._element,Xw,e).defaultPrevented){if(this._createPopper(),"ontouchstart"in document.documentElement&&!this._parent.closest(sS))for(let n of[].concat(...document.body.children))de.on(n,"mouseover",Zc);this._element.focus(),this._element.setAttribute("aria-expanded",!0),this._menu.classList.add(co),this._element.classList.add(co),de.trigger(this._element,Yw,e)}}hide(){if(Ls(this._element)||!this._isShown())return;let e={relatedTarget:this._element};this._completeHide(e)}dispose(){this._popper&&this._popper.destroy(),super.dispose()}update(){this._inNavbar=this._detectNavbar(),this._popper&&this._popper.update()}_completeHide(e){if(!de.trigger(this._element,qw,e).defaultPrevented){if("ontouchstart"in document.documentElement)for(let n of[].concat(...document.body.children))de.off(n,"mouseover",Zc);this._popper&&this._popper.destroy(),this._menu.classList.remove(co),this._element.classList.remove(co),this._element.setAttribute("aria-expanded","false"),ns.removeDataAttribute(this._menu,"popper"),de.trigger(this._element,jw,e)}}_getConfig(e){if(e=super._getConfig(e),typeof e.reference=="object"&&!ts(e.reference)&&typeof e.reference.getBoundingClientRect!="function")throw new TypeError(`${wg.toUpperCase()}: Option "reference" provided type "object" without a required "getBoundingClientRect" method.`);return e}_createPopper(){if(typeof Hc>"u")throw new TypeError("Bootstrap's dropdowns require Popper (https://github.com/floating-ui/popper-docs/blob/main/docs/v2/index.md)");let e=this._element;this._config.reference==="parent"?e=this._parent:ts(this._config.reference)?e=Ps(this._config.reference):typeof this._config.reference=="object"&&(e=this._config.reference);let t=this._getPopperConfig();this._popper=wa(e,this._menu,t)}_isShown(){return this._menu.classList.contains(co)}_getPlacement(){let e=this._parent;if(e.classList.contains(Jw))return dS;if(e.classList.contains(Qw))return uS;if(e.classList.contains(eS))return hS;if(e.classList.contains(tS))return fS;let t=getComputedStyle(this._menu).getPropertyValue("--bs-position").trim()==="end";return e.classList.contains(Zw)?t?aS:oS:t?lS:cS}_detectNavbar(){return this._element.closest(iS)!==null}_getOffset(){let{offset:e}=this._config;return typeof e=="string"?e.split(",").map(t=>Number.parseInt(t,10)):typeof e=="function"?t=>e(t,this._element):e}_getPopperConfig(){let e={placement:this._getPlacement(),modifiers:[{name:"preventOverflow",options:{boundary:this._config.boundary}},{name:"offset",options:{offset:this._getOffset()}}]};return(this._inNavbar||this._config.display==="static")&&(ns.setDataAttribute(this._menu,"popper","static"),e.modifiers=[{name:"applyStyles",enabled:!1}]),{...e,...Vn(this._config.popperConfig,[void 0,e])}}_selectMenuItem({key:e,target:t}){let n=Ve.find(rS,this._menu).filter(s=>ho(s));n.length&&dh(n,t,e===Eg,!n.includes(t)).focus()}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(typeof t[e]>"u")throw new TypeError(`No method named "${e}"`);t[e]()}})}static clearMenus(e){if(e.button===Ww||e.type==="keyup"&&e.key!==Sg)return;let t=Ve.find(nS);for(let n of t){let s=i.getInstance(n);if(!s||s._config.autoClose===!1)continue;let r=e.composedPath(),o=r.includes(s._menu);if(r.includes(s._element)||s._config.autoClose==="inside"&&!o||s._config.autoClose==="outside"&&o||s._menu.contains(e.target)&&(e.type==="keyup"&&e.key===Sg||/input|select|option|textarea|form/i.test(e.target.tagName)))continue;let a={relatedTarget:s._element};e.type==="click"&&(a.clickEvent=e),s._completeHide(a)}}static dataApiKeydownHandler(e){let t=/input|textarea/i.test(e.target.tagName),n=e.key===Vw,s=[Gw,Eg].includes(e.key);if(!s&&!n||t&&!n)return;e.preventDefault();let r=this.matches(_r)?this:Ve.prev(this,_r)[0]||Ve.next(this,_r)[0]||Ve.findOne(_r,e.delegateTarget.parentNode),o=i.getOrCreateInstance(r);if(s){e.stopPropagation(),o.show(),o._selectMenuItem(e);return}o._isShown()&&(e.stopPropagation(),o.hide(),r.focus())}};de.on(document,lv,_r,Ns.dataApiKeydownHandler);de.on(document,lv,Kc,Ns.dataApiKeydownHandler);de.on(document,cv,Ns.clearMenus);de.on(document,Kw,Ns.clearMenus);de.on(document,cv,_r,function(i){i.preventDefault(),Ns.getOrCreateInstance(this).toggle()});mi(Ns);var dv="backdrop",gS="fade",Mg="show",Ag=`mousedown.bs.${dv}`,vS={className:"modal-backdrop",clickCallback:null,isAnimated:!1,isVisible:!0,rootElement:"body"},_S={className:"string",clickCallback:"(function|null)",isAnimated:"boolean",isVisible:"boolean",rootElement:"(element|string)"},nl=class extends yr{constructor(e){super(),this._config=this._getConfig(e),this._isAppended=!1,this._element=null}static get Default(){return vS}static get DefaultType(){return _S}static get NAME(){return dv}show(e){if(!this._config.isVisible){Vn(e);return}this._append();let t=this._getElement();this._config.isAnimated&&Ca(t),t.classList.add(Mg),this._emulateAnimation(()=>{Vn(e)})}hide(e){if(!this._config.isVisible){Vn(e);return}this._getElement().classList.remove(Mg),this._emulateAnimation(()=>{this.dispose(),Vn(e)})}dispose(){this._isAppended&&(de.off(this._element,Ag),this._element.remove(),this._isAppended=!1)}_getElement(){if(!this._element){let e=document.createElement("div");e.className=this._config.className,this._config.isAnimated&&e.classList.add(gS),this._element=e}return this._element}_configAfterMerge(e){return e.rootElement=Ps(e.rootElement),e}_append(){if(this._isAppended)return;let e=this._getElement();this._config.rootElement.append(e),de.on(e,Ag,()=>{Vn(this._config.clickCallback)}),this._isAppended=!0}_emulateAnimation(e){Kg(e,this._getElement(),this._config.isAnimated)}},bS="focustrap",yS="bs.focustrap",il=`.${yS}`,xS=`focusin${il}`,wS=`keydown.tab${il}`,SS="Tab",ES="forward",Tg="backward",MS={autofocus:!0,trapElement:null},AS={autofocus:"boolean",trapElement:"element"},sl=class extends yr{constructor(e){super(),this._config=this._getConfig(e),this._isActive=!1,this._lastTabNavDirection=null}static get Default(){return MS}static get DefaultType(){return AS}static get NAME(){return bS}activate(){this._isActive||(this._config.autofocus&&this._config.trapElement.focus(),de.off(document,il),de.on(document,xS,e=>this._handleFocusin(e)),de.on(document,wS,e=>this._handleKeydown(e)),this._isActive=!0)}deactivate(){this._isActive&&(this._isActive=!1,de.off(document,il))}_handleFocusin(e){let{trapElement:t}=this._config;if(e.target===document||e.target===t||t.contains(e.target))return;let n=Ve.focusableChildren(t);n.length===0?t.focus():this._lastTabNavDirection===Tg?n[n.length-1].focus():n[0].focus()}_handleKeydown(e){e.key===SS&&(this._lastTabNavDirection=e.shiftKey?Tg:ES)}},Cg=".fixed-top, .fixed-bottom, .is-fixed, .sticky-top",Rg=".sticky-top",Wc="padding-right",Ig="margin-right",Aa=class{constructor(){this._element=document.body}getWidth(){let e=document.documentElement.clientWidth;return Math.abs(window.innerWidth-e)}hide(){let e=this.getWidth();this._disableOverFlow(),this._setElementAttributes(this._element,Wc,t=>t+e),this._setElementAttributes(Cg,Wc,t=>t+e),this._setElementAttributes(Rg,Ig,t=>t-e)}reset(){this._resetElementAttributes(this._element,"overflow"),this._resetElementAttributes(this._element,Wc),this._resetElementAttributes(Cg,Wc),this._resetElementAttributes(Rg,Ig)}isOverflowing(){return this.getWidth()>0}_disableOverFlow(){this._saveInitialAttribute(this._element,"overflow"),this._element.style.overflow="hidden"}_setElementAttributes(e,t,n){let s=this.getWidth(),r=o=>{if(o!==this._element&&window.innerWidth>o.clientWidth+s)return;this._saveInitialAttribute(o,t);let a=window.getComputedStyle(o).getPropertyValue(t);o.style.setProperty(t,`${n(Number.parseFloat(a))}px`)};this._applyManipulationCallback(e,r)}_saveInitialAttribute(e,t){let n=e.style.getPropertyValue(t);n&&ns.setDataAttribute(e,t,n)}_resetElementAttributes(e,t){let n=s=>{let r=ns.getDataAttribute(s,t);if(r===null){s.style.removeProperty(t);return}ns.removeDataAttribute(s,t),s.style.setProperty(t,r)};this._applyManipulationCallback(e,n)}_applyManipulationCallback(e,t){if(ts(e)){t(e);return}for(let n of Ve.find(e,this._element))t(n)}},TS="modal",CS="bs.modal",pi=`.${CS}`,RS=".data-api",IS="Escape",PS=`hide${pi}`,LS=`hidePrevented${pi}`,uv=`hidden${pi}`,hv=`show${pi}`,NS=`shown${pi}`,DS=`resize${pi}`,kS=`click.dismiss${pi}`,OS=`mousedown.dismiss${pi}`,US=`keydown.dismiss${pi}`,FS=`click${pi}${RS}`,Pg="modal-open",BS="fade",Lg="show",Ku="modal-static",zS=".modal.show",$S=".modal-dialog",HS=".modal-body",VS='[data-bs-toggle="modal"]',GS={backdrop:!0,focus:!0,keyboard:!0},WS={backdrop:"(boolean|string)",focus:"boolean",keyboard:"boolean"},Ds=class i extends ni{constructor(e,t){super(e,t),this._dialog=Ve.findOne($S,this._element),this._backdrop=this._initializeBackDrop(),this._focustrap=this._initializeFocusTrap(),this._isShown=!1,this._isTransitioning=!1,this._scrollBar=new Aa,this._addEventListeners()}static get Default(){return GS}static get DefaultType(){return WS}static get NAME(){return TS}toggle(e){return this._isShown?this.hide():this.show(e)}show(e){this._isShown||this._isTransitioning||de.trigger(this._element,hv,{relatedTarget:e}).defaultPrevented||(this._isShown=!0,this._isTransitioning=!0,this._scrollBar.hide(),document.body.classList.add(Pg),this._adjustDialog(),this._backdrop.show(()=>this._showElement(e)))}hide(){!this._isShown||this._isTransitioning||de.trigger(this._element,PS).defaultPrevented||(this._isShown=!1,this._isTransitioning=!0,this._focustrap.deactivate(),this._element.classList.remove(Lg),this._queueCallback(()=>this._hideModal(),this._element,this._isAnimated()))}dispose(){de.off(window,pi),de.off(this._dialog,pi),this._backdrop.dispose(),this._focustrap.deactivate(),super.dispose()}handleUpdate(){this._adjustDialog()}_initializeBackDrop(){return new nl({isVisible:!!this._config.backdrop,isAnimated:this._isAnimated()})}_initializeFocusTrap(){return new sl({trapElement:this._element})}_showElement(e){document.body.contains(this._element)||document.body.append(this._element),this._element.style.display="block",this._element.removeAttribute("aria-hidden"),this._element.setAttribute("aria-modal",!0),this._element.setAttribute("role","dialog"),this._element.scrollTop=0;let t=Ve.findOne(HS,this._dialog);t&&(t.scrollTop=0),Ca(this._element),this._element.classList.add(Lg);let n=()=>{this._config.focus&&this._focustrap.activate(),this._isTransitioning=!1,de.trigger(this._element,NS,{relatedTarget:e})};this._queueCallback(n,this._dialog,this._isAnimated())}_addEventListeners(){de.on(this._element,US,e=>{if(e.key===IS){if(this._config.keyboard){this.hide();return}this._triggerBackdropTransition()}}),de.on(window,DS,()=>{this._isShown&&!this._isTransitioning&&this._adjustDialog()}),de.on(this._element,OS,e=>{de.one(this._element,kS,t=>{if(!(this._element!==e.target||this._element!==t.target)){if(this._config.backdrop==="static"){this._triggerBackdropTransition();return}this._config.backdrop&&this.hide()}})})}_hideModal(){this._element.style.display="none",this._element.setAttribute("aria-hidden",!0),this._element.removeAttribute("aria-modal"),this._element.removeAttribute("role"),this._isTransitioning=!1,this._backdrop.hide(()=>{document.body.classList.remove(Pg),this._resetAdjustments(),this._scrollBar.reset(),de.trigger(this._element,uv)})}_isAnimated(){return this._element.classList.contains(BS)}_triggerBackdropTransition(){if(de.trigger(this._element,LS).defaultPrevented)return;let t=this._element.scrollHeight>document.documentElement.clientHeight,n=this._element.style.overflowY;n==="hidden"||this._element.classList.contains(Ku)||(t||(this._element.style.overflowY="hidden"),this._element.classList.add(Ku),this._queueCallback(()=>{this._element.classList.remove(Ku),this._queueCallback(()=>{this._element.style.overflowY=n},this._dialog)},this._dialog),this._element.focus())}_adjustDialog(){let e=this._element.scrollHeight>document.documentElement.clientHeight,t=this._scrollBar.getWidth(),n=t>0;if(n&&!e){let s=fi()?"paddingLeft":"paddingRight";this._element.style[s]=`${t}px`}if(!n&&e){let s=fi()?"paddingRight":"paddingLeft";this._element.style[s]=`${t}px`}}_resetAdjustments(){this._element.style.paddingLeft="",this._element.style.paddingRight=""}static jQueryInterface(e,t){return this.each(function(){let n=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(typeof n[e]>"u")throw new TypeError(`No method named "${e}"`);n[e](t)}})}};de.on(document,FS,VS,function(i){let e=Ve.getElementFromSelector(this);["A","AREA"].includes(this.tagName)&&i.preventDefault(),de.one(e,hv,s=>{s.defaultPrevented||de.one(e,uv,()=>{ho(this)&&this.focus()})});let t=Ve.findOne(zS);t&&Ds.getInstance(t).hide(),Ds.getOrCreateInstance(e).toggle(this)});al(Ds);mi(Ds);var qS="offcanvas",jS="bs.offcanvas",is=`.${jS}`,fv=".data-api",XS=`load${is}${fv}`,YS="Escape",Ng="show",Dg="showing",kg="hiding",KS="offcanvas-backdrop",pv=".offcanvas.show",ZS=`show${is}`,JS=`shown${is}`,QS=`hide${is}`,Og=`hidePrevented${is}`,mv=`hidden${is}`,eE=`resize${is}`,tE=`click${is}${fv}`,nE=`keydown.dismiss${is}`,iE='[data-bs-toggle="offcanvas"]',sE={backdrop:!0,keyboard:!0,scroll:!1},rE={backdrop:"(boolean|string)",keyboard:"boolean",scroll:"boolean"},ks=class i extends ni{constructor(e,t){super(e,t),this._isShown=!1,this._backdrop=this._initializeBackDrop(),this._focustrap=this._initializeFocusTrap(),this._addEventListeners()}static get Default(){return sE}static get DefaultType(){return rE}static get NAME(){return qS}toggle(e){return this._isShown?this.hide():this.show(e)}show(e){if(this._isShown||de.trigger(this._element,ZS,{relatedTarget:e}).defaultPrevented)return;this._isShown=!0,this._backdrop.show(),this._config.scroll||new Aa().hide(),this._element.setAttribute("aria-modal",!0),this._element.setAttribute("role","dialog"),this._element.classList.add(Dg);let n=()=>{(!this._config.scroll||this._config.backdrop)&&this._focustrap.activate(),this._element.classList.add(Ng),this._element.classList.remove(Dg),de.trigger(this._element,JS,{relatedTarget:e})};this._queueCallback(n,this._element,!0)}hide(){if(!this._isShown||de.trigger(this._element,QS).defaultPrevented)return;this._focustrap.deactivate(),this._element.blur(),this._isShown=!1,this._element.classList.add(kg),this._backdrop.hide();let t=()=>{this._element.classList.remove(Ng,kg),this._element.removeAttribute("aria-modal"),this._element.removeAttribute("role"),this._config.scroll||new Aa().reset(),de.trigger(this._element,mv)};this._queueCallback(t,this._element,!0)}dispose(){this._backdrop.dispose(),this._focustrap.deactivate(),super.dispose()}_initializeBackDrop(){let e=()=>{if(this._config.backdrop==="static"){de.trigger(this._element,Og);return}this.hide()},t=!!this._config.backdrop;return new nl({className:KS,isVisible:t,isAnimated:!0,rootElement:this._element.parentNode,clickCallback:t?e:null})}_initializeFocusTrap(){return new sl({trapElement:this._element})}_addEventListeners(){de.on(this._element,nE,e=>{if(e.key===YS){if(this._config.keyboard){this.hide();return}de.trigger(this._element,Og)}})}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(t[e]===void 0||e.startsWith("_")||e==="constructor")throw new TypeError(`No method named "${e}"`);t[e](this)}})}};de.on(document,tE,iE,function(i){let e=Ve.getElementFromSelector(this);if(["A","AREA"].includes(this.tagName)&&i.preventDefault(),Ls(this))return;de.one(e,mv,()=>{ho(this)&&this.focus()});let t=Ve.findOne(pv);t&&t!==e&&ks.getInstance(t).hide(),ks.getOrCreateInstance(e).toggle(this)});de.on(window,XS,()=>{for(let i of Ve.find(pv))ks.getOrCreateInstance(i).show()});de.on(window,eE,()=>{for(let i of Ve.find("[aria-modal][class*=show][class*=offcanvas-]"))getComputedStyle(i).position!=="fixed"&&ks.getOrCreateInstance(i).hide()});al(ks);mi(ks);var oE=/^aria-[\w-]*$/i,gv={"*":["class","dir","id","lang","role",oE],a:["target","href","title","rel"],area:[],b:[],br:[],col:[],code:[],dd:[],div:[],dl:[],dt:[],em:[],hr:[],h1:[],h2:[],h3:[],h4:[],h5:[],h6:[],i:[],img:["src","srcset","alt","title","width","height"],li:[],ol:[],p:[],pre:[],s:[],small:[],span:[],sub:[],sup:[],strong:[],u:[],ul:[]},aE=new Set(["background","cite","href","itemtype","longdesc","poster","src","xlink:href"]),cE=/^(?!javascript:)(?:[a-z0-9+.-]+:|[^&:/?#]*(?:[/?#]|$))/i,lE=(i,e)=>{let t=i.nodeName.toLowerCase();return e.includes(t)?aE.has(t)?!!cE.test(i.nodeValue):!0:e.filter(n=>n instanceof RegExp).some(n=>n.test(t))};function dE(i,e,t){if(!i.length)return i;if(t&&typeof t=="function")return t(i);let s=new window.DOMParser().parseFromString(i,"text/html"),r=[].concat(...s.body.querySelectorAll("*"));for(let o of r){let a=o.nodeName.toLowerCase();if(!Object.keys(e).includes(a)){o.remove();continue}let c=[].concat(...o.attributes),l=[].concat(e["*"]||[],e[a]||[]);for(let d of c)lE(d,l)||o.removeAttribute(d.nodeName)}return s.body.innerHTML}var uE="TemplateFactory",hE={allowList:gv,content:{},extraClass:"",html:!1,sanitize:!0,sanitizeFn:null,template:"<div></div>"},fE={allowList:"object",content:"object",extraClass:"(string|function)",html:"boolean",sanitize:"boolean",sanitizeFn:"(null|function)",template:"string"},pE={entry:"(string|element|function|null)",selector:"(string|element)"},ch=class extends yr{constructor(e){super(),this._config=this._getConfig(e)}static get Default(){return hE}static get DefaultType(){return fE}static get NAME(){return uE}getContent(){return Object.values(this._config.content).map(e=>this._resolvePossibleFunction(e)).filter(Boolean)}hasContent(){return this.getContent().length>0}changeContent(e){return this._checkContent(e),this._config.content={...this._config.content,...e},this}toHtml(){let e=document.createElement("div");e.innerHTML=this._maybeSanitize(this._config.template);for(let[s,r]of Object.entries(this._config.content))this._setContent(e,r,s);let t=e.children[0],n=this._resolvePossibleFunction(this._config.extraClass);return n&&t.classList.add(...n.split(" ")),t}_typeCheckConfig(e){super._typeCheckConfig(e),this._checkContent(e.content)}_checkContent(e){for(let[t,n]of Object.entries(e))super._typeCheckConfig({selector:t,entry:n},pE)}_setContent(e,t,n){let s=Ve.findOne(n,e);if(s){if(t=this._resolvePossibleFunction(t),!t){s.remove();return}if(ts(t)){this._putElementInTemplate(Ps(t),s);return}if(this._config.html){s.innerHTML=this._maybeSanitize(t);return}s.textContent=t}}_maybeSanitize(e){return this._config.sanitize?dE(e,this._config.allowList,this._config.sanitizeFn):e}_resolvePossibleFunction(e){return Vn(e,[void 0,this])}_putElementInTemplate(e,t){if(this._config.html){t.innerHTML="",t.append(e);return}t.textContent=e.textContent}},mE="tooltip",gE=new Set(["sanitize","allowList","sanitizeFn"]),Zu="fade",vE="modal",qc="show",_E=".tooltip-inner",Ug=`.${vE}`,Fg="hide.bs.modal",Ea="hover",Ju="focus",Qu="click",bE="manual",yE="hide",xE="hidden",wE="show",SE="shown",EE="inserted",ME="click",AE="focusin",TE="focusout",CE="mouseenter",RE="mouseleave",IE={AUTO:"auto",TOP:"top",RIGHT:fi()?"left":"right",BOTTOM:"bottom",LEFT:fi()?"right":"left"},PE={allowList:gv,animation:!0,boundary:"clippingParents",container:!1,customClass:"",delay:0,fallbackPlacements:["top","right","bottom","left"],html:!1,offset:[0,6],placement:"top",popperConfig:null,sanitize:!0,sanitizeFn:null,selector:!1,template:'<div class="tooltip" role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div>',title:"",trigger:"hover focus"},LE={allowList:"object",animation:"boolean",boundary:"(string|element)",container:"(string|element|boolean)",customClass:"(string|function)",delay:"(number|object)",fallbackPlacements:"array",html:"boolean",offset:"(array|string|function)",placement:"(string|function)",popperConfig:"(null|object|function)",sanitize:"boolean",sanitizeFn:"(null|function)",selector:"(string|boolean)",template:"string",title:"(string|element|function)",trigger:"string"},uo=class i extends ni{constructor(e,t){if(typeof Hc>"u")throw new TypeError("Bootstrap's tooltips require Popper (https://github.com/floating-ui/popper-docs/blob/main/docs/v2/index.md)");super(e,t),this._isEnabled=!0,this._timeout=0,this._isHovered=null,this._activeTrigger={},this._popper=null,this._templateFactory=null,this._newContent=null,this.tip=null,this._setListeners(),this._config.selector||this._fixTitle()}static get Default(){return PE}static get DefaultType(){return LE}static get NAME(){return mE}enable(){this._isEnabled=!0}disable(){this._isEnabled=!1}toggleEnabled(){this._isEnabled=!this._isEnabled}toggle(){if(this._isEnabled){if(this._isShown()){this._leave();return}this._enter()}}dispose(){clearTimeout(this._timeout),de.off(this._element.closest(Ug),Fg,this._hideModalHandler),this._element.getAttribute("data-bs-original-title")&&this._element.setAttribute("title",this._element.getAttribute("data-bs-original-title")),this._disposePopper(),super.dispose()}show(){if(this._element.style.display==="none")throw new Error("Please use show on visible elements");if(!(this._isWithContent()&&this._isEnabled))return;let e=de.trigger(this._element,this.constructor.eventName(wE)),n=(Xg(this._element)||this._element.ownerDocument.documentElement).contains(this._element);if(e.defaultPrevented||!n)return;this._disposePopper();let s=this._getTipElement();this._element.setAttribute("aria-describedby",s.getAttribute("id"));let{container:r}=this._config;if(this._element.ownerDocument.documentElement.contains(this.tip)||(r.append(s),de.trigger(this._element,this.constructor.eventName(EE))),this._popper=this._createPopper(s),s.classList.add(qc),"ontouchstart"in document.documentElement)for(let a of[].concat(...document.body.children))de.on(a,"mouseover",Zc);let o=()=>{de.trigger(this._element,this.constructor.eventName(SE)),this._isHovered===!1&&this._leave(),this._isHovered=!1};this._queueCallback(o,this.tip,this._isAnimated())}hide(){if(!this._isShown()||de.trigger(this._element,this.constructor.eventName(yE)).defaultPrevented)return;if(this._getTipElement().classList.remove(qc),"ontouchstart"in document.documentElement)for(let s of[].concat(...document.body.children))de.off(s,"mouseover",Zc);this._activeTrigger[Qu]=!1,this._activeTrigger[Ju]=!1,this._activeTrigger[Ea]=!1,this._isHovered=null;let n=()=>{this._isWithActiveTrigger()||(this._isHovered||this._disposePopper(),this._element.removeAttribute("aria-describedby"),de.trigger(this._element,this.constructor.eventName(xE)))};this._queueCallback(n,this.tip,this._isAnimated())}update(){this._popper&&this._popper.update()}_isWithContent(){return!!this._getTitle()}_getTipElement(){return this.tip||(this.tip=this._createTipElement(this._newContent||this._getContentForTemplate())),this.tip}_createTipElement(e){let t=this._getTemplateFactory(e).toHtml();if(!t)return null;t.classList.remove(Zu,qc),t.classList.add(`bs-${this.constructor.NAME}-auto`);let n=yx(this.constructor.NAME).toString();return t.setAttribute("id",n),this._isAnimated()&&t.classList.add(Zu),t}setContent(e){this._newContent=e,this._isShown()&&(this._disposePopper(),this.show())}_getTemplateFactory(e){return this._templateFactory?this._templateFactory.changeContent(e):this._templateFactory=new ch({...this._config,content:e,extraClass:this._resolvePossibleFunction(this._config.customClass)}),this._templateFactory}_getContentForTemplate(){return{[_E]:this._getTitle()}}_getTitle(){return this._resolvePossibleFunction(this._config.title)||this._element.getAttribute("data-bs-original-title")}_initializeOnDelegatedTarget(e){return this.constructor.getOrCreateInstance(e.delegateTarget,this._getDelegateConfig())}_isAnimated(){return this._config.animation||this.tip&&this.tip.classList.contains(Zu)}_isShown(){return this.tip&&this.tip.classList.contains(qc)}_createPopper(e){let t=Vn(this._config.placement,[this,e,this._element]),n=IE[t.toUpperCase()];return wa(this._element,e,this._getPopperConfig(n))}_getOffset(){let{offset:e}=this._config;return typeof e=="string"?e.split(",").map(t=>Number.parseInt(t,10)):typeof e=="function"?t=>e(t,this._element):e}_resolvePossibleFunction(e){return Vn(e,[this._element,this._element])}_getPopperConfig(e){let t={placement:e,modifiers:[{name:"flip",options:{fallbackPlacements:this._config.fallbackPlacements}},{name:"offset",options:{offset:this._getOffset()}},{name:"preventOverflow",options:{boundary:this._config.boundary}},{name:"arrow",options:{element:`.${this.constructor.NAME}-arrow`}},{name:"preSetPlacement",enabled:!0,phase:"beforeMain",fn:n=>{this._getTipElement().setAttribute("data-popper-placement",n.state.placement)}}]};return{...t,...Vn(this._config.popperConfig,[void 0,t])}}_setListeners(){let e=this._config.trigger.split(" ");for(let t of e)if(t==="click")de.on(this._element,this.constructor.eventName(ME),this._config.selector,n=>{let s=this._initializeOnDelegatedTarget(n);s._activeTrigger[Qu]=!(s._isShown()&&s._activeTrigger[Qu]),s.toggle()});else if(t!==bE){let n=t===Ea?this.constructor.eventName(CE):this.constructor.eventName(AE),s=t===Ea?this.constructor.eventName(RE):this.constructor.eventName(TE);de.on(this._element,n,this._config.selector,r=>{let o=this._initializeOnDelegatedTarget(r);o._activeTrigger[r.type==="focusin"?Ju:Ea]=!0,o._enter()}),de.on(this._element,s,this._config.selector,r=>{let o=this._initializeOnDelegatedTarget(r);o._activeTrigger[r.type==="focusout"?Ju:Ea]=o._element.contains(r.relatedTarget),o._leave()})}this._hideModalHandler=()=>{this._element&&this.hide()},de.on(this._element.closest(Ug),Fg,this._hideModalHandler)}_fixTitle(){let e=this._element.getAttribute("title");e&&(!this._element.getAttribute("aria-label")&&!this._element.textContent.trim()&&this._element.setAttribute("aria-label",e),this._element.setAttribute("data-bs-original-title",e),this._element.removeAttribute("title"))}_enter(){if(this._isShown()||this._isHovered){this._isHovered=!0;return}this._isHovered=!0,this._setTimeout(()=>{this._isHovered&&this.show()},this._config.delay.show)}_leave(){this._isWithActiveTrigger()||(this._isHovered=!1,this._setTimeout(()=>{this._isHovered||this.hide()},this._config.delay.hide))}_setTimeout(e,t){clearTimeout(this._timeout),this._timeout=setTimeout(e,t)}_isWithActiveTrigger(){return Object.values(this._activeTrigger).includes(!0)}_getConfig(e){let t=ns.getDataAttributes(this._element),n=this._element.getAttribute("data-bs-title"),s=this._element.getAttribute("data-bs-content");n!==null&&(t.title=n),s!==null&&(t.content=s);for(let r of Object.keys(t))gE.has(r)&&delete t[r];return e={...t,...typeof e=="object"&&e?e:{}},e=this._mergeConfigObj(e),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}_configAfterMerge(e){return e.container=e.container===!1?document.body:Ps(e.container),typeof e.delay=="number"&&(e.delay={show:e.delay,hide:e.delay}),typeof e.title=="number"&&(e.title=e.title.toString()),typeof e.content=="number"&&(e.content=e.content.toString()),e}_getDelegateConfig(){let e={};for(let[t,n]of Object.entries(this._config))this.constructor.Default[t]!==n&&(e[t]=n);return e.selector=!1,e.trigger="manual",e}_disposePopper(){this._popper&&(this._popper.destroy(),this._popper=null),this.tip&&(this.tip.remove(),this.tip=null)}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(typeof t[e]>"u")throw new TypeError(`No method named "${e}"`);t[e]()}})}};mi(uo);var NE="popover",DE=".popover-header",kE=".popover-body",OE={...uo.Default,content:"",offset:[0,8],placement:"right",template:'<div class="popover" role="tooltip"><div class="popover-arrow"></div><h3 class="popover-header"></h3><div class="popover-body"></div></div>',trigger:"click"},UE={...uo.DefaultType,content:"(null|string|element|function)"},lh=class i extends uo{static get Default(){return OE}static get DefaultType(){return UE}static get NAME(){return NE}_isWithContent(){return this._getTitle()||this._getContent()}_getContentForTemplate(){return{[DE]:this._getTitle(),[kE]:this._getContent()}}_getContent(){return this._resolvePossibleFunction(this._config.content)}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(typeof t[e]>"u")throw new TypeError(`No method named "${e}"`);t[e]()}})}};mi(lh);var FE="scrollspy",BE="bs.scrollspy",fh=`.${BE}`,zE=".data-api",$E=`activate${fh}`,Bg=`click${fh}`,HE=`load${fh}${zE}`,VE="dropdown-item",oo="active",GE='[data-bs-spy="scroll"]',eh="[href]",WE=".nav, .list-group",zg=".nav-link",qE=".nav-item",jE=".list-group-item",XE=`${zg}, ${qE} > ${zg}, ${jE}`,YE=".dropdown",KE=".dropdown-toggle",ZE={offset:null,rootMargin:"0px 0px -25%",smoothScroll:!1,target:null,threshold:[.1,.5,1]},JE={offset:"(number|null)",rootMargin:"string",smoothScroll:"boolean",target:"element",threshold:"array"},rl=class i extends ni{constructor(e,t){super(e,t),this._targetLinks=new Map,this._observableSections=new Map,this._rootElement=getComputedStyle(this._element).overflowY==="visible"?null:this._element,this._activeTarget=null,this._observer=null,this._previousScrollData={visibleEntryTop:0,parentScrollTop:0},this.refresh()}static get Default(){return ZE}static get DefaultType(){return JE}static get NAME(){return FE}refresh(){this._initializeTargetsAndObservables(),this._maybeEnableSmoothScroll(),this._observer?this._observer.disconnect():this._observer=this._getNewObserver();for(let e of this._observableSections.values())this._observer.observe(e)}dispose(){this._observer.disconnect(),super.dispose()}_configAfterMerge(e){return e.target=Ps(e.target)||document.body,e.rootMargin=e.offset?`${e.offset}px 0px -30%`:e.rootMargin,typeof e.threshold=="string"&&(e.threshold=e.threshold.split(",").map(t=>Number.parseFloat(t))),e}_maybeEnableSmoothScroll(){this._config.smoothScroll&&(de.off(this._config.target,Bg),de.on(this._config.target,Bg,eh,e=>{let t=this._observableSections.get(e.delegateTarget.hash);if(t){e.preventDefault();let n=this._rootElement||window,s=t.offsetTop-this._element.offsetTop;if(n.scrollTo){n.scrollTo({top:s,behavior:"smooth"});return}n.scrollTop=s}}))}_getNewObserver(){let e={root:this._rootElement,threshold:this._config.threshold,rootMargin:this._config.rootMargin};return new IntersectionObserver(t=>this._observerCallback(t),e)}_observerCallback(e){let t=o=>this._targetLinks.get(`#${o.target.id}`),n=o=>{this._previousScrollData.visibleEntryTop=o.target.offsetTop,this._process(t(o))},s=(this._rootElement||document.documentElement).scrollTop,r=s>=this._previousScrollData.parentScrollTop;this._previousScrollData.parentScrollTop=s;for(let o of e){if(!o.isIntersecting){this._activeTarget=null,this._clearActiveClass(t(o));continue}let a=o.target.offsetTop>=this._previousScrollData.visibleEntryTop;if(r&&a){if(n(o),!s)return;continue}!r&&!a&&n(o)}}_initializeTargetsAndObservables(){this._targetLinks=new Map,this._observableSections=new Map;let e=Ve.find(eh,this._config.target);for(let t of e){if(!t.hash||Ls(t))continue;let n=Ve.findOne(decodeURI(t.hash),this._element);ho(n)&&(this._targetLinks.set(decodeURI(t.hash),t),this._observableSections.set(t.hash,n))}}_process(e){this._activeTarget!==e&&(this._clearActiveClass(this._config.target),this._activeTarget=e,e.classList.add(oo),this._activateParents(e),de.trigger(this._element,$E,{relatedTarget:e}))}_activateParents(e){if(e.classList.contains(VE)){Ve.findOne(KE,e.closest(YE)).classList.add(oo);return}for(let t of Ve.parents(e,WE))for(let n of Ve.prev(t,XE))n.classList.add(oo)}_clearActiveClass(e){e.classList.remove(oo);let t=Ve.find(`${eh}.${oo}`,e);for(let n of t)n.classList.remove(oo)}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(t[e]===void 0||e.startsWith("_")||e==="constructor")throw new TypeError(`No method named "${e}"`);t[e]()}})}};de.on(window,HE,()=>{for(let i of Ve.find(GE))rl.getOrCreateInstance(i)});mi(rl);var QE="tab",eM="bs.tab",wr=`.${eM}`,tM=`hide${wr}`,nM=`hidden${wr}`,iM=`show${wr}`,sM=`shown${wr}`,rM=`click${wr}`,oM=`keydown${wr}`,aM=`load${wr}`,cM="ArrowLeft",$g="ArrowRight",lM="ArrowUp",Hg="ArrowDown",th="Home",Vg="End",br="active",Gg="fade",nh="show",dM="dropdown",vv=".dropdown-toggle",uM=".dropdown-menu",ih=`:not(${vv})`,hM='.list-group, .nav, [role="tablist"]',fM=".nav-item, .list-group-item",pM=`.nav-link${ih}, .list-group-item${ih}, [role="tab"]${ih}`,_v='[data-bs-toggle="tab"], [data-bs-toggle="pill"], [data-bs-toggle="list"]',sh=`${pM}, ${_v}`,mM=`.${br}[data-bs-toggle="tab"], .${br}[data-bs-toggle="pill"], .${br}[data-bs-toggle="list"]`,Ta=class i extends ni{constructor(e){super(e),this._parent=this._element.closest(hM),this._parent&&(this._setInitialAttributes(this._parent,this._getChildren()),de.on(this._element,oM,t=>this._keydown(t)))}static get NAME(){return QE}show(){let e=this._element;if(this._elemIsActive(e))return;let t=this._getActiveElem(),n=t?de.trigger(t,tM,{relatedTarget:e}):null;de.trigger(e,iM,{relatedTarget:t}).defaultPrevented||n&&n.defaultPrevented||(this._deactivate(t,e),this._activate(e,t))}_activate(e,t){if(!e)return;e.classList.add(br),this._activate(Ve.getElementFromSelector(e));let n=()=>{if(e.getAttribute("role")!=="tab"){e.classList.add(nh);return}e.removeAttribute("tabindex"),e.setAttribute("aria-selected",!0),this._toggleDropDown(e,!0),de.trigger(e,sM,{relatedTarget:t})};this._queueCallback(n,e,e.classList.contains(Gg))}_deactivate(e,t){if(!e)return;e.classList.remove(br),e.blur(),this._deactivate(Ve.getElementFromSelector(e));let n=()=>{if(e.getAttribute("role")!=="tab"){e.classList.remove(nh);return}e.setAttribute("aria-selected",!1),e.setAttribute("tabindex","-1"),this._toggleDropDown(e,!1),de.trigger(e,nM,{relatedTarget:t})};this._queueCallback(n,e,e.classList.contains(Gg))}_keydown(e){if(![cM,$g,lM,Hg,th,Vg].includes(e.key))return;e.stopPropagation(),e.preventDefault();let t=this._getChildren().filter(s=>!Ls(s)),n;if([th,Vg].includes(e.key))n=t[e.key===th?0:t.length-1];else{let s=[$g,Hg].includes(e.key);n=dh(t,e.target,s,!0)}n&&(n.focus({preventScroll:!0}),i.getOrCreateInstance(n).show())}_getChildren(){return Ve.find(sh,this._parent)}_getActiveElem(){return this._getChildren().find(e=>this._elemIsActive(e))||null}_setInitialAttributes(e,t){this._setAttributeIfNotExists(e,"role","tablist");for(let n of t)this._setInitialAttributesOnChild(n)}_setInitialAttributesOnChild(e){e=this._getInnerElement(e);let t=this._elemIsActive(e),n=this._getOuterElement(e);e.setAttribute("aria-selected",t),n!==e&&this._setAttributeIfNotExists(n,"role","presentation"),t||e.setAttribute("tabindex","-1"),this._setAttributeIfNotExists(e,"role","tab"),this._setInitialAttributesOnTargetPanel(e)}_setInitialAttributesOnTargetPanel(e){let t=Ve.getElementFromSelector(e);t&&(this._setAttributeIfNotExists(t,"role","tabpanel"),e.id&&this._setAttributeIfNotExists(t,"aria-labelledby",`${e.id}`))}_toggleDropDown(e,t){let n=this._getOuterElement(e);if(!n.classList.contains(dM))return;let s=(r,o)=>{let a=Ve.findOne(r,n);a&&a.classList.toggle(o,t)};s(vv,br),s(uM,nh),n.setAttribute("aria-expanded",t)}_setAttributeIfNotExists(e,t,n){e.hasAttribute(t)||e.setAttribute(t,n)}_elemIsActive(e){return e.classList.contains(br)}_getInnerElement(e){return e.matches(sh)?e:Ve.findOne(sh,e)}_getOuterElement(e){return e.closest(fM)||e}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this);if(typeof e=="string"){if(t[e]===void 0||e.startsWith("_")||e==="constructor")throw new TypeError(`No method named "${e}"`);t[e]()}})}};de.on(document,rM,_v,function(i){["A","AREA"].includes(this.tagName)&&i.preventDefault(),!Ls(this)&&Ta.getOrCreateInstance(this).show()});de.on(window,aM,()=>{for(let i of Ve.find(mM))Ta.getOrCreateInstance(i)});mi(Ta);var gM="toast",vM="bs.toast",Us=`.${vM}`,_M=`mouseover${Us}`,bM=`mouseout${Us}`,yM=`focusin${Us}`,xM=`focusout${Us}`,wM=`hide${Us}`,SM=`hidden${Us}`,EM=`show${Us}`,MM=`shown${Us}`,AM="fade",Wg="hide",jc="show",Xc="showing",TM={animation:"boolean",autohide:"boolean",delay:"number"},CM={animation:!0,autohide:!0,delay:5e3},ol=class i extends ni{constructor(e,t){super(e,t),this._timeout=null,this._hasMouseInteraction=!1,this._hasKeyboardInteraction=!1,this._setListeners()}static get Default(){return CM}static get DefaultType(){return TM}static get NAME(){return gM}show(){if(de.trigger(this._element,EM).defaultPrevented)return;this._clearTimeout(),this._config.animation&&this._element.classList.add(AM);let t=()=>{this._element.classList.remove(Xc),de.trigger(this._element,MM),this._maybeScheduleHide()};this._element.classList.remove(Wg),Ca(this._element),this._element.classList.add(jc,Xc),this._queueCallback(t,this._element,this._config.animation)}hide(){if(!this.isShown()||de.trigger(this._element,wM).defaultPrevented)return;let t=()=>{this._element.classList.add(Wg),this._element.classList.remove(Xc,jc),de.trigger(this._element,SM)};this._element.classList.add(Xc),this._queueCallback(t,this._element,this._config.animation)}dispose(){this._clearTimeout(),this.isShown()&&this._element.classList.remove(jc),super.dispose()}isShown(){return this._element.classList.contains(jc)}_maybeScheduleHide(){this._config.autohide&&(this._hasMouseInteraction||this._hasKeyboardInteraction||(this._timeout=setTimeout(()=>{this.hide()},this._config.delay)))}_onInteraction(e,t){switch(e.type){case"mouseover":case"mouseout":{this._hasMouseInteraction=t;break}case"focusin":case"focusout":{this._hasKeyboardInteraction=t;break}}if(t){this._clearTimeout();return}let n=e.relatedTarget;this._element===n||this._element.contains(n)||this._maybeScheduleHide()}_setListeners(){de.on(this._element,_M,e=>this._onInteraction(e,!0)),de.on(this._element,bM,e=>this._onInteraction(e,!1)),de.on(this._element,yM,e=>this._onInteraction(e,!0)),de.on(this._element,xM,e=>this._onInteraction(e,!1))}_clearTimeout(){clearTimeout(this._timeout),this._timeout=null}static jQueryInterface(e){return this.each(function(){let t=i.getOrCreateInstance(this,e);if(typeof e=="string"){if(typeof t[e]>"u")throw new TypeError(`No method named "${e}"`);t[e](this)}})}};al(ol);mi(ol);Ft();function I(i){return i==null?"":String(i).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cl(i){return i.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/__([^_]+)__/g,"<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>").replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()]*\))+)\)/g,(e,t,n)=>/^(https?:\/\/|mailto:|#|\/)/i.test(n)?`<a href="${n}" target="_blank" rel="noopener noreferrer">${t}</a>`:`${t} (unsafe link removed)`)}function Gn(i){if(i==null||i==="")return"";let e=typeof i=="string"?i:JSON.stringify(i,null,2),t=I(e).replace(/\r\n?/g,`
`),n=[],r=t.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g,(u,h,f)=>{let v=`\0CODE${n.length}\0`;return n.push(`<pre class="md-code"><code${h?` class="language-${h}"`:""}>${f.replace(/\n$/,"")}</code></pre>`),v}).split(`
`),o=[],a=[],c=null,l=()=>{a.length&&(o.push(`<p>${cl(a.join(" "))}</p>`),a=[])},d=()=>{c&&(o.push(`</${c}>`),c=null)};for(let u of r){if(/^\u0000CODE\d+\u0000$/.test(u.trim())){l(),d(),o.push(u.trim());continue}if(!u.trim()){l(),d();continue}let h=u.match(/^(#{1,4})\s+(.+)$/);if(h){l(),d();let g=h[1].length;o.push(`<h${g}>${cl(h[2].trim())}</h${g}>`);continue}if(/^\s*([-*_])\s*\1\s*\1[\s-]*$/.test(u)){l(),d(),o.push("<hr>");continue}let f=u.match(/^>\s?(.*)$/);if(f){l(),d(),o.push(`<blockquote>${cl(f[1])}</blockquote>`);continue}let v=u.match(/^\s*[-*+]\s+(.+)$/),_=u.match(/^\s*\d+\.\s+(.+)$/);if(v||_){l();let g=v?"ul":"ol";c!==g&&(d(),o.push(`<${g}>`),c=g),o.push(`<li>${cl((v||_)[1])}</li>`);continue}d(),a.push(u.trim())}return l(),d(),o.join(`
`).replace(/\u0000CODE(\d+)\u0000/g,(u,h)=>n[Number(h)]||"")}function it(i,e=0){let t=Number(i);return Number.isFinite(t)?t.toLocaleString(void 0,{minimumFractionDigits:e,maximumFractionDigits:e}):"0"}function Ia(i){let e=Number(i);if(!Number.isFinite(e)||e<=0)return"0 B";let t=["B","KB","MB","GB"],n=0,s=e;for(;s>=1024&&n<t.length-1;)s/=1024,n++;return`${s.toFixed(n===0?0:1)} ${t[n]}`}function on(i,e={}){if(!i)return"\u2014";let t=new Date(i);return Number.isNaN(t.getTime())?String(i):t.toLocaleString(void 0,{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",...e})}function Rt(i){if(!i)return"\u2014";let e=new Date(i);if(Number.isNaN(e.getTime()))return String(i);let t=Math.round((Date.now()-e.getTime())/1e3),n=Math.abs(t);return n<60?t>=0?"just now":"in a moment":n<3600?`${Math.floor(n/60)}m ${t>=0?"ago":"from now"}`:n<86400?`${Math.floor(n/3600)}h ${t>=0?"ago":"from now"}`:n<604800?`${Math.floor(n/86400)}d ${t>=0?"ago":"from now"}`:on(i,{hour:void 0,minute:void 0})}function bv(i){return String(i||"?").trim().split(/\s+/).slice(0,2).map(e=>e[0]||"").join("").toUpperCase()}function Sr(i,e=250){let t;return(...n)=>{clearTimeout(t),t=setTimeout(()=>i(...n),e)}}function Wn(i){return String(i||"").replace(/[_-]+/g," ").replace(/\b\w/g,e=>e.toUpperCase())}function yv(i="el"){return`${i}-${Math.random().toString(36).slice(2,9)}`}var RM={IDLE:"secondary",WORKING:"primary",RESEARCHING:"info",COMMUNICATING:"warning",MEETING:"purple",WAITING:"light",ERROR:"danger",PAUSED:"warning",OFFLINE:"danger",CREATED:"secondary",ASSIGNED:"info",ACCEPTED:"info",IN_PROGRESS:"primary",BLOCKED:"danger",REWORK:"warning",REVIEW:"warning",APPROVED:"success",COMPLETED:"success",FAILED:"danger",CANCELLED:"secondary",PENDING:"warning",REJECTED:"danger",DRAFT:"secondary",PLANNING:"info",ACTIVE:"primary",ON_HOLD:"warning",SCHEDULED:"info",STARTING:"info",SUCCESS:"success",AVAILABLE:"success",ONLINE:"success"};function IM(i){return RM[String(i||"").toUpperCase()]||"secondary"}function Xe(i,e=""){let t=String(i||"\u2014");return`<span class="badge bg-${IM(t)} ${e}">${I(Wn(t))}</span>`}function xv(i){let e=String(i||"default"),t=0;for(let n=0;n<e.length;n++)t=t*31+e.charCodeAt(n)|0;return`hsl(${Math.abs(t)%360}, 68%, 56%)`}var wv={success:"text-bg-success",error:"text-bg-danger",warning:"text-bg-warning",info:"text-bg-primary",dark:"text-bg-dark"},Sv={success:"bi-check-circle",error:"bi-exclamation-triangle",warning:"bi-exclamation-circle",info:"bi-info-circle",dark:"bi-bell"},ph=new Map;function ve(i,e="info",t={}){let n=t.key||`${e}:${String(i).slice(0,120)}`,s=Date.now();if(ph.get(n)&&s-ph.get(n)<2200)return null;ph.set(n,s);let r=document.getElementById("aio-toast-stack");r||(r=document.createElement("div"),r.id="aio-toast-stack",r.className="toast-container position-fixed top-0 end-0 p-3",r.style.zIndex="1090",document.body.appendChild(r));let o=yv("toast"),a=document.createElement("div");a.id=o,a.className=`toast align-items-center border-0 ${wv[e]||wv.info} shadow-sm`,a.setAttribute("role","alert"),a.innerHTML=`<div class="d-flex"><div class="toast-body d-flex align-items-start gap-2">
    <i class="bi ${Sv[e]||Sv.info} mt-1"></i><span>${I(i)}</span>
  </div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`,r.appendChild(a),setTimeout(()=>{a.classList.add("show")},10);let c=()=>{a.classList.remove("show"),setTimeout(()=>a.remove(),300)};return a.querySelector(".btn-close")?.addEventListener("click",c),setTimeout(c,t.duration||(e==="error"?6500:4e3)),a}function me(i,e=""){let t=Mu(i),n=(e?`${e}: `:"")+t.join(" \u2022 ");return ve(n,"error"),t}function le(i,e=""){return`<i class="bi bi-${i} ${e}" aria-hidden="true"></i>`}function nn(i,e,t=34){let n=e||xv(i);return`<span class="aio-avatar" style="--av-bg:${I(n)};width:${t}px;height:${t}px;font-size:${Math.round(t*.38)}px">${I(bv(i))}</span>`}function Ye(i="Nothing here yet",e="",t="bi-inbox",n=""){return`<div class="aio-empty text-center py-5">
    <div class="aio-empty-icon"><i class="bi ${t}"></i></div>
    <h6 class="mt-3 mb-1">${I(i)}</h6>
    ${e?`<p class="text-muted small mb-3">${I(e)}</p>`:""}
    ${n}
  </div>`}function zt(i="Loading\u2026"){return`<div class="aio-loading text-center py-5 text-muted">
    <div class="spinner-border spinner-border-sm text-primary mb-2" role="status"></div>
    <div>${I(i)}</div>
  </div>`}function Gt({title:i="",body:e="",footer:t="",size:n="lg",onMount:s,backdrop:r="static",centered:o=!0}={}){let a=document.createElement("div");a.className="modal fade aio-modal",a.tabIndex=-1,a.innerHTML=`<div class="modal-dialog ${n==="xl"?"modal-xl":n==="sm"?"modal-sm":n==="md"?"":"modal-lg"} ${o?"modal-dialog-centered":""} modal-dialog-scrollable">
    <div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">${I(i)}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">${e}</div>
      ${t?`<div class="modal-footer">${t}</div>`:""}
    </div></div>`,document.body.appendChild(a);let c=new Ds(a,{backdrop:r}),l=()=>{c.dispose(),a.remove()};return a.addEventListener("hidden.bs.modal",l,{once:!0}),s&&s(a,{close:()=>c.hide()}),c.show(),{el:a,bs:c,close:()=>c.hide()}}function yn({title:i="Confirm action",message:e="Are you sure?",confirmText:t="Confirm",danger:n=!0,requireText:s=""}={}){return new Promise(r=>{let o=s?`<div class="mt-3"><label class="form-label small">Type <strong>${I(s)}</strong> to confirm</label>
         <input class="form-control" data-confirm-text placeholder="${I(s)}"></div>`:"",a=!1,c=(d,u)=>{a||(a=!0,u.close(),r(d))},l=Gt({title:i,size:"sm",body:`<p class="mb-0">${I(e)}</p>${o}`,footer:`<button class="btn btn-light" data-cancel>Cancel</button>
               <button class="btn ${n?"btn-danger":"btn-primary"}" data-ok ${s?"disabled":""}>${I(t)}</button>`,onMount(d){let u=d.querySelector("[data-ok]"),h=d.querySelector("[data-confirm-text]");d.querySelector("[data-cancel]")?.addEventListener("click",()=>c(!1,l)),u?.addEventListener("click",()=>c(!0,l)),h?.addEventListener("input",()=>{u.disabled=h.value.trim()!==s}),s||u?.focus()}});l.el.addEventListener("hidden.bs.modal",()=>{a||r(!1)},{once:!0})})}function ll(i={}){let e=Number(i.current_page||1),t=Number(i.last_page||1),n=Number(i.total||0);return t<=1?`<div class="aio-pagination small text-muted">${n} record${n===1?"":"s"}</div>`:`<div class="aio-pagination d-flex align-items-center justify-content-between">
    <span class="small text-muted">Page ${e} of ${t} \xB7 ${n} total</span>
    <div class="btn-group btn-group-sm">
      <button class="btn btn-outline-secondary" data-page="${e-1}" ${e<=1?"disabled":""}>${le("chevron-left")}</button>
      <button class="btn btn-outline-secondary" data-page="${e+1}" ${e>=t?"disabled":""}>${le("chevron-right")}</button>
    </div>
  </div>`}function dl(i,e){i.querySelectorAll("[data-page]").forEach(t=>t.addEventListener("click",()=>{let n=Number(t.dataset.page);n>0&&e(n)}))}function $i(i,e){if(i.querySelectorAll(".is-invalid").forEach(t=>t.classList.remove("is-invalid")),i.querySelectorAll(".field-error").forEach(t=>t.remove()),!!e?.errors)for(let[t,n]of Object.entries(e.errors)){let s=i.querySelector(`[name="${t}"]`),r=Array.isArray(n)?n[0]:n;if(s){s.classList.add("is-invalid");let o=document.createElement("div");o.className="invalid-feedback field-error d-block",o.textContent=r,s.closest(".mb-3, .col, .form-group")?.appendChild(o)||s.after(o)}}}function Un(i,e="primary",t=7){let n=Math.max(0,Math.min(100,Number(i)||0));return`<div class="progress" style="height:${t}px"><div class="progress-bar bg-${e}" style="width:${n}%">${n>=20?`${Math.round(n)}%`:""}</div></div>`}async function Hi(i,e,t="Working\u2026"){if(!i)return e();let n=i.innerHTML,s=i.disabled;i.disabled=!0,i.innerHTML=`<span class="spinner-border spinner-border-sm me-1"></span>${I(t)}`;try{return await e()}finally{i.disabled=s,i.innerHTML=n}}function Ge(i,e,t,n={}){return`<div class="mb-3 ${n.col||""}">
    <label class="form-label small fw-semibold" for="f-${I(e)}">${I(i)}${n.required?' <span class="text-danger">*</span>':""}</label>
    ${t.replace(/id=""/,`id="f-${I(e)}"`)}
    ${n.hint?`<div class="form-text">${I(n.hint)}</div>`:""}
  </div>`}function ul(i,e,t=4,n="{}"){let s=typeof e=="string"?e:e?JSON.stringify(e,null,2):"";return`<textarea class="form-control font-monospace small" name="${I(i)}" rows="${t}" placeholder="${I(n)}">${I(s)}</textarea>`}function Ev(i,e,t=`deliverable-${e+1}`){return q.download(`/api/tasks/${i}/deliverables/${e}/download`,t).then(()=>ve("Download started","success")).catch(n=>me(n,"Download failed"))}Dn();var Mv=[{name:"dashboard",path:/^\/?$/,href:"/",title:"Dashboard",icon:"bi-speedometer2"},{name:"office",path:/^\/office(?:\/.*)?$/,href:"/office",title:"3D Virtual Office",icon:"bi-buildings"},{name:"employees",path:/^\/employees(?:\/.*)?$/,href:"/employees",title:"Employees",icon:"bi-people"},{name:"projects",path:/^\/projects$/,href:"/projects",title:"Projects",icon:"bi-folder2-open"},{name:"projectDetail",path:/^\/projects\/(\d+)(?:\/(.*))?$/,href:"/projects",title:"Project Detail",icon:"bi-kanban"},{name:"tasks",path:/^\/tasks(?:\/.*)?$/,href:"/tasks",title:"Tasks & Kanban",icon:"bi-list-check"},{name:"approvals",path:/^\/approvals$/,href:"/approvals",title:"Approvals",icon:"bi-patch-check"},{name:"communication",path:/^\/communication(?:\/.*)?$/,href:"/communication",title:"Communication",icon:"bi-chat-dots"},{name:"meetings",path:/^\/meetings(?:\/.*)?$/,href:"/meetings",title:"Meetings",icon:"bi-camera-video"},{name:"providers",path:/^\/providers$/,href:"/providers",title:"AI Providers & Routing",icon:"bi-cpu"},{name:"analytics",path:/^\/analytics$/,href:"/analytics",title:"Analytics",icon:"bi-bar-chart-line"},{name:"logs",path:/^\/logs(?:\/.*)?$/,href:"/logs",title:"Execution Logs",icon:"bi-journal-code"},{name:"settings",path:/^\/settings$/,href:"/settings",title:"Settings",icon:"bi-gear"}],gh=Mv.filter(i=>i.name!=="projectDetail");function PM(i=window.location.hash){let e=String(i||"").replace(/^#/,"")||"/",[t,n]=e.split("?"),s=t.startsWith("/")?t:"/"+t,r=Object.fromEntries(new URLSearchParams(n||""));for(let o of Mv){let a=s.match(o.path);if(a)return{name:o.name,title:o.title,params:{id:a[1]?Number(a[1]):void 0,tab:a[2],...r},path:s}}return{name:"dashboard",title:"Dashboard",params:{...r},path:"/"}}function Er(i){let e=i.startsWith("#")?i:"#"+(i.startsWith("/")?i:"/"+i);window.location.hash===e?mh():window.location.hash=e}var Av=()=>{};function LM(i){Av=i}function mh(){let i=PM();Oe.set("route",i),Av(i)}function Tv(i){LM(i),window.addEventListener("hashchange",mh),window.location.hash||(window.location.hash="#/"),mh()}Ft();Dn();function Cv(i,e){let t=window.AIO_CONFIG||{},n=t.isLocal&&t.demoCredentials;i.innerHTML=`<div class="login-page min-vh-100 d-flex align-items-center justify-content-center p-3">
    <div class="login-card card border-0 shadow-lg overflow-hidden">
      <div class="row g-0">
        <div class="col-md-5 login-hero d-none d-md-flex flex-column justify-content-between p-4">
          <div class="d-flex align-items-center gap-2">
            <img src="/assets/office/images/logo.svg" alt="Logo" width="34" height="34">
            <span class="fw-bold text-white">AI Virtual Office</span>
          </div>
          <div>
            <h2 class="fw-bold text-white mb-3">Your AI company,<br>working in real time.</h2>
            <p class="text-white-50 small">Coordinate 20 specialized employees across departments, watch them work in an interactive 3D office, and approve real deliverables.</p>
          </div>
          <div class="small text-white-50"><i class="bi bi-shield-lock me-1"></i>CEO / Administrator access only</div>
        </div>
        <div class="col-md-7 p-4 p-lg-5 bg-white">
          <div class="d-flex align-items-center gap-2 mb-4 d-md-none">
            <img src="/assets/office/images/logo.svg" alt="Logo" width="32" height="32">
            <span class="fw-bold">AI Virtual Office</span>
          </div>
          <h4 class="fw-bold mb-1">Welcome back</h4>
          <p class="text-muted small mb-4">Sign in to control your virtual workforce</p>
          <form id="login-form" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="login-email">Email address</label>
              <div class="input-group"><span class="input-group-text"><i class="bi bi-envelope"></i></span>
                <input id="login-email" name="email" type="email" class="form-control" placeholder="ceo@example.com" autocomplete="username" required></div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="login-password">Password</label>
              <div class="input-group"><span class="input-group-text"><i class="bi bi-lock"></i></span>
                <input id="login-password" name="password" type="password" class="form-control" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" autocomplete="current-password" required></div>
            </div>
            <div id="login-error" class="alert alert-danger py-2 small d-none"></div>
            <button class="btn btn-primary w-100 fw-semibold py-2" type="submit" id="login-submit">
              <i class="bi bi-box-arrow-in-right me-1"></i>Sign in
            </button>
          </form>
          ${n?`<div class="mt-4 pt-3 border-top d-flex align-items-center justify-content-between gap-2">
            <span class="small text-muted"><i class="bi bi-info-circle me-1"></i>Local development</span>
            <button type="button" class="btn btn-sm btn-outline-primary" id="fill-demo">Use local demo credentials</button>
          </div>`:""}
          <p class="text-muted small mt-4 mb-0 text-center">All AI actions require CEO approval &amp; use local models by default.</p>
        </div>
      </div>
    </div>
  </div>`;let s=i.querySelector("#login-form"),r=i.querySelector("#login-submit"),o=i.querySelector("#login-error");i.querySelector("#fill-demo")?.addEventListener("click",()=>{i.querySelector("#login-email").value=n.email||"ceo@example.com",i.querySelector("#login-password").value=n.password||"",i.querySelector("#login-submit").focus()}),s.addEventListener("submit",async a=>{a.preventDefault(),o.classList.add("d-none");let c=s.email.value.trim(),l=s.password.value;if(!c||!l){o.textContent="Please enter both email and password.",o.classList.remove("d-none");return}r.disabled=!0,r.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span>Signing in\u2026';try{let d=await q.post("/auth/login",{email:c,password:l}),u=d?.token,h=d?.user||{email:c,role:"ceo"};if(!u)throw new Error("Login succeeded but no token was returned.");Lc(u,h),Oe.patch({token:u,user:h}),e(h)}catch(d){o.textContent=d?.message||"Invalid credentials",o.classList.remove("d-none"),me(d,"Login")}finally{r.disabled=!1,r.innerHTML='<i class="bi bi-box-arrow-in-right me-1"></i>Sign in'}})}async function Rv(){try{await q.post("/auth/logout",{})}catch{}let{clearSession:i}=await Promise.resolve().then(()=>(Ft(),Km));i(),Oe.patch({token:"",user:null})}function Pa(i){"@babel/helpers - typeof";return Pa=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},Pa(i)}function fn(i,e){if(!(i instanceof e))throw new TypeError("Cannot call a class as a function")}function Iv(i,e){for(var t=0;t<e.length;t++){var n=e[t];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(i,n.key,n)}}function pn(i,e,t){return e&&Iv(i.prototype,e),t&&Iv(i,t),Object.defineProperty(i,"prototype",{writable:!1}),i}function La(){return La=Object.assign||function(i){for(var e=1;e<arguments.length;e++){var t=arguments[e];for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(i[n]=t[n])}return i},La.apply(this,arguments)}function qn(i,e){if(typeof e!="function"&&e!==null)throw new TypeError("Super expression must either be null or a function");i.prototype=Object.create(e&&e.prototype,{constructor:{value:i,writable:!0,configurable:!0}}),Object.defineProperty(i,"prototype",{writable:!1}),e&&vh(i,e)}function hl(i){return hl=Object.setPrototypeOf?Object.getPrototypeOf:function(t){return t.__proto__||Object.getPrototypeOf(t)},hl(i)}function vh(i,e){return vh=Object.setPrototypeOf||function(n,s){return n.__proto__=s,n},vh(i,e)}function NM(){if(typeof Reflect>"u"||!Reflect.construct||Reflect.construct.sham)return!1;if(typeof Proxy=="function")return!0;try{return Boolean.prototype.valueOf.call(Reflect.construct(Boolean,[],function(){})),!0}catch{return!1}}function DM(i){if(i===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return i}function kM(i,e){if(e&&(typeof e=="object"||typeof e=="function"))return e;if(e!==void 0)throw new TypeError("Derived constructors may only return object or undefined");return DM(i)}function jn(i){var e=NM();return function(){var n=hl(i),s;if(e){var r=hl(this).constructor;s=Reflect.construct(n,arguments,r)}else s=n.apply(this,arguments);return kM(this,s)}}var _h=function(){function i(){fn(this,i)}return pn(i,[{key:"listenForWhisper",value:function(t,n){return this.listen(".client-"+t,n)}},{key:"notification",value:function(t){return this.listen(".Illuminate\\Notifications\\Events\\BroadcastNotificationCreated",t)}},{key:"stopListeningForWhisper",value:function(t,n){return this.stopListening(".client-"+t,n)}}]),i}(),Nv=function(){function i(e){fn(this,i),this.namespace=e}return pn(i,[{key:"format",value:function(t){return[".","\\"].includes(t.charAt(0))?t.substring(1):(this.namespace&&(t=this.namespace+"."+t),t.replace(/\./g,"\\"))}},{key:"setNamespace",value:function(t){this.namespace=t}}]),i}();function OM(i){try{new i}catch(e){if(e.message.includes("is not a constructor"))return!1}return!0}var bh=function(i){qn(t,i);var e=jn(t);function t(n,s,r){var o;return fn(this,t),o=e.call(this),o.name=s,o.pusher=n,o.options=r,o.eventFormatter=new Nv(o.options.namespace),o.subscribe(),o}return pn(t,[{key:"subscribe",value:function(){this.subscription=this.pusher.subscribe(this.name)}},{key:"unsubscribe",value:function(){this.pusher.unsubscribe(this.name)}},{key:"listen",value:function(s,r){return this.on(this.eventFormatter.format(s),r),this}},{key:"listenToAll",value:function(s){var r=this;return this.subscription.bind_global(function(o,a){if(!o.startsWith("pusher:")){var c=r.options.namespace.replace(/\./g,"\\"),l=o.startsWith(c)?o.substring(c.length+1):"."+o;s(l,a)}}),this}},{key:"stopListening",value:function(s,r){return r?this.subscription.unbind(this.eventFormatter.format(s),r):this.subscription.unbind(this.eventFormatter.format(s)),this}},{key:"stopListeningToAll",value:function(s){return s?this.subscription.unbind_global(s):this.subscription.unbind_global(),this}},{key:"subscribed",value:function(s){return this.on("pusher:subscription_succeeded",function(){s()}),this}},{key:"error",value:function(s){return this.on("pusher:subscription_error",function(r){s(r)}),this}},{key:"on",value:function(s,r){return this.subscription.bind(s,r),this}}]),t}(_h),Dv=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"whisper",value:function(s,r){return this.pusher.channels.channels[this.name].trigger("client-".concat(s),r),this}}]),t}(bh),UM=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"whisper",value:function(s,r){return this.pusher.channels.channels[this.name].trigger("client-".concat(s),r),this}}]),t}(bh),FM=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"here",value:function(s){return this.on("pusher:subscription_succeeded",function(r){s(Object.keys(r.members).map(function(o){return r.members[o]}))}),this}},{key:"joining",value:function(s){return this.on("pusher:member_added",function(r){s(r.info)}),this}},{key:"whisper",value:function(s,r){return this.pusher.channels.channels[this.name].trigger("client-".concat(s),r),this}},{key:"leaving",value:function(s){return this.on("pusher:member_removed",function(r){s(r.info)}),this}}]),t}(Dv),kv=function(i){qn(t,i);var e=jn(t);function t(n,s,r){var o;return fn(this,t),o=e.call(this),o.events={},o.listeners={},o.name=s,o.socket=n,o.options=r,o.eventFormatter=new Nv(o.options.namespace),o.subscribe(),o}return pn(t,[{key:"subscribe",value:function(){this.socket.emit("subscribe",{channel:this.name,auth:this.options.auth||{}})}},{key:"unsubscribe",value:function(){this.unbind(),this.socket.emit("unsubscribe",{channel:this.name,auth:this.options.auth||{}})}},{key:"listen",value:function(s,r){return this.on(this.eventFormatter.format(s),r),this}},{key:"stopListening",value:function(s,r){return this.unbindEvent(this.eventFormatter.format(s),r),this}},{key:"subscribed",value:function(s){return this.on("connect",function(r){s(r)}),this}},{key:"error",value:function(s){return this}},{key:"on",value:function(s,r){var o=this;return this.listeners[s]=this.listeners[s]||[],this.events[s]||(this.events[s]=function(a,c){o.name===a&&o.listeners[s]&&o.listeners[s].forEach(function(l){return l(c)})},this.socket.on(s,this.events[s])),this.listeners[s].push(r),this}},{key:"unbind",value:function(){var s=this;Object.keys(this.events).forEach(function(r){s.unbindEvent(r)})}},{key:"unbindEvent",value:function(s,r){this.listeners[s]=this.listeners[s]||[],r&&(this.listeners[s]=this.listeners[s].filter(function(o){return o!==r})),(!r||this.listeners[s].length===0)&&(this.events[s]&&(this.socket.removeListener(s,this.events[s]),delete this.events[s]),delete this.listeners[s])}}]),t}(_h),Ov=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"whisper",value:function(s,r){return this.socket.emit("client event",{channel:this.name,event:"client-".concat(s),data:r}),this}}]),t}(kv),BM=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"here",value:function(s){return this.on("presence:subscribed",function(r){s(r.map(function(o){return o.user_info}))}),this}},{key:"joining",value:function(s){return this.on("presence:joining",function(r){return s(r.user_info)}),this}},{key:"whisper",value:function(s,r){return this.socket.emit("client event",{channel:this.name,event:"client-".concat(s),data:r}),this}},{key:"leaving",value:function(s){return this.on("presence:leaving",function(r){return s(r.user_info)}),this}}]),t}(Ov),fl=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"subscribe",value:function(){}},{key:"unsubscribe",value:function(){}},{key:"listen",value:function(s,r){return this}},{key:"listenToAll",value:function(s){return this}},{key:"stopListening",value:function(s,r){return this}},{key:"subscribed",value:function(s){return this}},{key:"error",value:function(s){return this}},{key:"on",value:function(s,r){return this}}]),t}(_h),Uv=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"whisper",value:function(s,r){return this}}]),t}(fl),zM=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"whisper",value:function(s,r){return this}}]),t}(fl),$M=function(i){qn(t,i);var e=jn(t);function t(){return fn(this,t),e.apply(this,arguments)}return pn(t,[{key:"here",value:function(s){return this}},{key:"joining",value:function(s){return this}},{key:"whisper",value:function(s,r){return this}},{key:"leaving",value:function(s){return this}}]),t}(Uv),yh=function(){function i(e){fn(this,i),this._defaultOptions={auth:{headers:{}},authEndpoint:"/broadcasting/auth",userAuthentication:{endpoint:"/broadcasting/user-auth",headers:{}},broadcaster:"pusher",csrfToken:null,bearerToken:null,host:null,key:null,namespace:"App.Events"},this.setOptions(e),this.connect()}return pn(i,[{key:"setOptions",value:function(t){this.options=La(this._defaultOptions,t);var n=this.csrfToken();return n&&(this.options.auth.headers["X-CSRF-TOKEN"]=n,this.options.userAuthentication.headers["X-CSRF-TOKEN"]=n),n=this.options.bearerToken,n&&(this.options.auth.headers.Authorization="Bearer "+n,this.options.userAuthentication.headers.Authorization="Bearer "+n),t}},{key:"csrfToken",value:function(){var t;return typeof window<"u"&&window.Laravel&&window.Laravel.csrfToken?window.Laravel.csrfToken:this.options.csrfToken?this.options.csrfToken:typeof document<"u"&&typeof document.querySelector=="function"&&(t=document.querySelector('meta[name="csrf-token"]'))?t.getAttribute("content"):null}}]),i}(),Pv=function(i){qn(t,i);var e=jn(t);function t(){var n;return fn(this,t),n=e.apply(this,arguments),n.channels={},n}return pn(t,[{key:"connect",value:function(){typeof this.options.client<"u"?this.pusher=this.options.client:this.options.Pusher?this.pusher=new this.options.Pusher(this.options.key,this.options):this.pusher=new Pusher(this.options.key,this.options)}},{key:"signin",value:function(){this.pusher.signin()}},{key:"listen",value:function(s,r,o){return this.channel(s).listen(r,o)}},{key:"channel",value:function(s){return this.channels[s]||(this.channels[s]=new bh(this.pusher,s,this.options)),this.channels[s]}},{key:"privateChannel",value:function(s){return this.channels["private-"+s]||(this.channels["private-"+s]=new Dv(this.pusher,"private-"+s,this.options)),this.channels["private-"+s]}},{key:"encryptedPrivateChannel",value:function(s){return this.channels["private-encrypted-"+s]||(this.channels["private-encrypted-"+s]=new UM(this.pusher,"private-encrypted-"+s,this.options)),this.channels["private-encrypted-"+s]}},{key:"presenceChannel",value:function(s){return this.channels["presence-"+s]||(this.channels["presence-"+s]=new FM(this.pusher,"presence-"+s,this.options)),this.channels["presence-"+s]}},{key:"leave",value:function(s){var r=this,o=[s,"private-"+s,"private-encrypted-"+s,"presence-"+s];o.forEach(function(a,c){r.leaveChannel(a)})}},{key:"leaveChannel",value:function(s){this.channels[s]&&(this.channels[s].unsubscribe(),delete this.channels[s])}},{key:"socketId",value:function(){return this.pusher.connection.socket_id}},{key:"disconnect",value:function(){this.pusher.disconnect()}}]),t}(yh),Lv=function(i){qn(t,i);var e=jn(t);function t(){var n;return fn(this,t),n=e.apply(this,arguments),n.channels={},n}return pn(t,[{key:"connect",value:function(){var s=this,r=this.getSocketIO();return this.socket=r(this.options.host,this.options),this.socket.on("reconnect",function(){Object.values(s.channels).forEach(function(o){o.subscribe()})}),this.socket}},{key:"getSocketIO",value:function(){if(typeof this.options.client<"u")return this.options.client;if(typeof io<"u")return io;throw new Error("Socket.io client not found. Should be globally available or passed via options.client")}},{key:"listen",value:function(s,r,o){return this.channel(s).listen(r,o)}},{key:"channel",value:function(s){return this.channels[s]||(this.channels[s]=new kv(this.socket,s,this.options)),this.channels[s]}},{key:"privateChannel",value:function(s){return this.channels["private-"+s]||(this.channels["private-"+s]=new Ov(this.socket,"private-"+s,this.options)),this.channels["private-"+s]}},{key:"presenceChannel",value:function(s){return this.channels["presence-"+s]||(this.channels["presence-"+s]=new BM(this.socket,"presence-"+s,this.options)),this.channels["presence-"+s]}},{key:"leave",value:function(s){var r=this,o=[s,"private-"+s,"presence-"+s];o.forEach(function(a){r.leaveChannel(a)})}},{key:"leaveChannel",value:function(s){this.channels[s]&&(this.channels[s].unsubscribe(),delete this.channels[s])}},{key:"socketId",value:function(){return this.socket.id}},{key:"disconnect",value:function(){this.socket.disconnect()}}]),t}(yh),HM=function(i){qn(t,i);var e=jn(t);function t(){var n;return fn(this,t),n=e.apply(this,arguments),n.channels={},n}return pn(t,[{key:"connect",value:function(){}},{key:"listen",value:function(s,r,o){return new fl}},{key:"channel",value:function(s){return new fl}},{key:"privateChannel",value:function(s){return new Uv}},{key:"encryptedPrivateChannel",value:function(s){return new zM}},{key:"presenceChannel",value:function(s){return new $M}},{key:"leave",value:function(s){}},{key:"leaveChannel",value:function(s){}},{key:"socketId",value:function(){return"fake-socket-id"}},{key:"disconnect",value:function(){}}]),t}(yh),Fv=function(){function i(e){fn(this,i),this.options=e,this.connect(),this.options.withoutInterceptors||this.registerInterceptors()}return pn(i,[{key:"channel",value:function(t){return this.connector.channel(t)}},{key:"connect",value:function(){if(this.options.broadcaster=="reverb")this.connector=new Pv(La(La({},this.options),{cluster:""}));else if(this.options.broadcaster=="pusher")this.connector=new Pv(this.options);else if(this.options.broadcaster=="socket.io")this.connector=new Lv(this.options);else if(this.options.broadcaster=="null")this.connector=new HM(this.options);else if(typeof this.options.broadcaster=="function"&&OM(this.options.broadcaster))this.connector=new this.options.broadcaster(this.options);else throw new Error("Broadcaster ".concat(Pa(this.options.broadcaster)," ").concat(this.options.broadcaster," is not supported."))}},{key:"disconnect",value:function(){this.connector.disconnect()}},{key:"join",value:function(t){return this.connector.presenceChannel(t)}},{key:"leave",value:function(t){this.connector.leave(t)}},{key:"leaveChannel",value:function(t){this.connector.leaveChannel(t)}},{key:"leaveAllChannels",value:function(){for(var t in this.connector.channels)this.leaveChannel(t)}},{key:"listen",value:function(t,n,s){return this.connector.listen(t,n,s)}},{key:"private",value:function(t){return this.connector.privateChannel(t)}},{key:"encryptedPrivate",value:function(t){if(this.connector instanceof Lv)throw new Error("Broadcaster ".concat(Pa(this.options.broadcaster)," ").concat(this.options.broadcaster," does not support encrypted private channels."));return this.connector.encryptedPrivateChannel(t)}},{key:"socketId",value:function(){return this.connector.socketId()}},{key:"registerInterceptors",value:function(){typeof Vue=="function"&&Vue.http&&this.registerVueRequestInterceptor(),typeof axios=="function"&&this.registerAxiosRequestInterceptor(),typeof jQuery=="function"&&this.registerjQueryAjaxSetup(),(typeof Turbo>"u"?"undefined":Pa(Turbo))==="object"&&this.registerTurboRequestInterceptor()}},{key:"registerVueRequestInterceptor",value:function(){var t=this;Vue.http.interceptors.push(function(n,s){t.socketId()&&n.headers.set("X-Socket-ID",t.socketId()),s()})}},{key:"registerAxiosRequestInterceptor",value:function(){var t=this;axios.interceptors.request.use(function(n){return t.socketId()&&(n.headers["X-Socket-Id"]=t.socketId()),n})}},{key:"registerjQueryAjaxSetup",value:function(){var t=this;typeof jQuery.ajax<"u"&&jQuery.ajaxPrefilter(function(n,s,r){t.socketId()&&r.setRequestHeader("X-Socket-Id",t.socketId())})}},{key:"registerTurboRequestInterceptor",value:function(){var t=this;document.addEventListener("turbo:before-fetch-request",function(n){n.detail.fetchOptions.headers["X-Socket-Id"]=t.socketId()})}}]),i}();var $v=W0(Bv(),1);Ft();Dn();window.Pusher=$v.default;var VM=["agent.online","agent.offline","agent.status_changed","agent.movement_started","agent.movement_completed","agent.task_assigned","agent.task_started","agent.task_progress","agent.task_completed","agent.task_failed","agent.message_received","meeting.started","meeting.ended","approval.required"],Gi=null,Hv=[],Sh=null,Eh=null;function Vv(i){Hv=i}function Na(i,e){let t={name:i,payload:e,at:Date.now()};Oe.emit("realtime:event",t),Oe.emit(`realtime:${i}`,t)}function Gv(i,e){let t=e&&typeof e=="object"?e:{};t.data&&typeof t.data=="object"&&(t={...t,...t.data});let n=t.agent||t.employee||t.agent_data||{},s=t.agent_id??t.employee_id??n.id??t.position?.agent_id,r=t.destination||t.target||t.to||t.movement_destination||null,o=t.position||t.from||t.current_position||(t.x!==void 0?{x:t.x,z:t.z}:null);return{name:i,payload:t,agent:n,agentId:s,destination:r,position:o}}function Vi(i){Oe.get("wsStatus")!==i&&Oe.set("wsStatus",i)}function zv(){Wv(),Sh=setInterval(()=>{Oe.get("route")?.name==="office"&&Oe.get("token")&&Na("_poll:positions",{reason:"safety"})},2e4),Eh=setInterval(()=>{Oe.get("token")&&document.visibilityState==="visible"&&Na("_poll:dashboard",{reason:"fallback"})},15e3)}function Wv(){clearInterval(Sh),clearInterval(Eh),Sh=null,Eh=null}function wh(){Vi("online"),Hv.forEach(i=>{try{i()}catch(e){console.warn("refresh",e)}})}function qv(){ml();let i=window.AIO_CONFIG&&window.AIO_CONFIG.reverb||{},e=Ti();if(!e||!i.key)return Vi("offline"),null;let t=i.scheme==="https"?"https":"http",n=Number(i.port||(t==="https"?443:8080));Vi("connecting");try{Gi=new Fv({broadcaster:"reverb",key:i.key,wsHost:i.host||window.location.hostname,wsPort:t==="https"?80:n,wssPort:t==="https"?n:443,forceTLS:t==="https",enabledTransports:["ws","wss"],authEndpoint:"/broadcasting/auth",auth:{headers:{Authorization:`Bearer ${e}`}},withCredentials:!1});let s=Gi.private("office");VM.forEach(o=>{s.listen(`.${o}`,a=>Na(o,a))});let r=Gi.connector?.pusher;return r?.connection&&(r.connection.bind("connected",wh),r.connection.bind("reconnected",wh),r.connection.bind("connecting",()=>Vi("connecting")),r.connection.bind("unavailable",()=>Vi("offline")),r.connection.bind("failed",()=>Vi("offline")),r.connection.bind("disconnected",()=>Vi("connecting"))),typeof Gi.connector?.onConnectionChange=="function"&&Gi.connector.onConnectionChange(o=>{o?.connected?wh():o?.connecting?Vi("connecting"):Vi("offline")}),zv(),Gi}catch(s){return console.warn("Realtime connection failed",s),Vi("offline"),zv(),null}}function ml(){if(Wv(),Gi){try{Gi.leave("office"),Gi.disconnect()}catch{}Gi=null}}Ft();Dn();var GM=[{key:"total_employees",label:"Employees",icon:"bi-people",tone:"primary"},{key:"online_employees",label:"Online",icon:"bi-person-check",tone:"success"},{key:"active_employees",label:"Active",icon:"bi-lightning-charge",tone:"info"},{key:"idle_employees",label:"Idle",icon:"bi-hourglass-split",tone:"secondary"},{key:"active_projects",label:"Active Projects",icon:"bi-folder2-open",tone:"primary"},{key:"running_tasks",label:"Running Tasks",icon:"bi-arrow-repeat",tone:"warning"},{key:"completed_tasks",label:"Completed Tasks",icon:"bi-check2-circle",tone:"success"},{key:"failed_tasks",label:"Failed Tasks",icon:"bi-x-circle",tone:"danger"},{key:"pending_approvals",label:"Pending Approvals",icon:"bi-patch-check",tone:"warning"},{key:"local_requests",label:"Local Requests",icon:"bi-hdd",tone:"success"},{key:"cloud_requests",label:"Cloud Requests",icon:"bi-cloud",tone:"info"},{key:"total_tokens",label:"Total Tokens",icon:"bi-cpu",tone:"purple"},{key:"estimated_cost",label:"Est. Cost ($)",icon:"bi-currency-dollar",tone:"dark"}],Mh=null,gl=null;async function jv(i){return vl(),i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Executive Dashboard</h4>
        <div class="text-muted small">Live overview of your AI workforce, projects, approvals and model usage</div></div>
      <button class="btn btn-sm btn-outline-primary" id="dash-refresh">${le("arrow-repeat")} Refresh</button>
    </div>
    <div id="dash-content"><div class="text-center py-5"><div class="spinner-border text-primary"></div></div></div>
  </div>`,i.querySelector("#dash-refresh").addEventListener("click",()=>Mr(!0)),gl=Oe.on("realtime:event",e=>{(e.detail.name==="_poll:dashboard"||e.detail.name==="approval.required"||e.detail.name==="agent.task_completed"||e.detail.name==="agent.task_failed")&&Mr()}),Mh=setInterval(()=>{document.visibilityState==="visible"&&Mr()},15e3),await Mr(),{cleanup:vl}}function vl(){clearInterval(Mh),Mh=null,gl&&(gl(),gl=null)}async function Mr(i=!1){let e=document.querySelector("#dash-content");if(e)try{let[t,n]=await Promise.all([q.get("/dashboard"),q.get("/analytics").catch(()=>null)]),s=t?.metrics||{},r=Number(s.local_requests||0),o=Number(s.cloud_requests||0),a=r+o,c=a?Math.round(r/a*100):100,l=n?.task_status_counts||t?.task_status_counts||{},d=Object.values(l).reduce((v,_)=>v+(Number(_)||0),0)||1,u={COMPLETED:"#22c55e",IN_PROGRESS:"#3b82f6",REVIEW:"#f59e0b",BLOCKED:"#ef4444",FAILED:"#dc2626",CREATED:"#94a3b8",ASSIGNED:"#0ea5e9",CANCELLED:"#64748b"},h=0,f=Object.entries(l).filter(([,v])=>Number(v)>0).map(([v,_])=>{let g=Number(_)/d*100,p=`${u[v.toUpperCase()]||"#8b5cf6"} ${h}% ${h+g}%`;return h+=g,p}).join(", ")||"#e2e8f0 0% 100%";e.innerHTML=`<div class="row g-3 mb-4">
      ${GM.map(v=>`<div class="col-6 col-md-4 col-xl-2">
        <div class="card border-0 shadow-sm h-100 aio-metric">
          <div class="card-body p-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="aio-metric-icon bg-${v.tone}-subtle text-${v.tone}"><i class="bi ${v.icon}"></i></span>
            </div>
            <div class="fw-bold fs-4 mb-0">${v.key==="estimated_cost"?"$"+it(s[v.key]||0,2):it(s[v.key]||0)}</div>
            <div class="small text-muted">${v.label}</div>
          </div>
        </div></div>`).join("")}
    </div>

    <div class="row g-3">
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Model Routing Mix</div>
          <div class="card-body">
            <div class="d-flex align-items-center gap-4">
              <div class="aio-donut" style="--segments:${I(f)}"><div class="aio-donut-hole"><strong>${c}%</strong><span>local</span></div></div>
              <div class="flex-grow-1 small">
                <div class="d-flex justify-content-between mb-1"><span><i class="bi bi-hdd text-success me-1"></i>Local requests</span><strong>${it(r)}</strong></div>
                ${Un(c,"success")}
                <div class="d-flex justify-content-between mt-3 mb-1"><span><i class="bi bi-cloud text-info me-1"></i>Cloud requests</span><strong>${it(o)}</strong></div>
                ${Un(100-c,"info")}
                <div class="mt-3 text-muted">${it(s.total_tokens||0)} tokens \xB7 $${it(s.estimated_cost||0,4)} estimated</div>
              </div>
            </div>
          </div></div>
      </div>
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Task Outcomes</div>
          <div class="card-body">
            ${Object.keys(l).length?Object.entries(l).map(([v,_])=>`<div class="d-flex align-items-center gap-2 mb-2 small"><span style="width:10px;height:10px;border-radius:50%;background:${u[v.toUpperCase()]||"#8b5cf6"}"></span>
              <span class="flex-grow-1">${I(v.replace(/_/g," "))}</span><strong>${it(_)}</strong></div>`).join(""):Ye("No task data yet","Tasks appear here as projects are planned and executed.","bi-clipboard-data")}
          </div></div>
      </div>
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0 d-flex justify-content-between align-items-center">
          <span>Pending Approvals</span><a href="#/approvals" class="small">View all \u2192</a></div>
          <div class="card-body">
            ${(t.pending_approvals||[]).length?t.pending_approvals.slice(0,5).map(v=>`<div class="d-flex justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                <div class="min-w-0"><div class="small fw-semibold text-truncate">${I(v.title||`Approval #${v.id}`)}</div>
                  <div class="text-muted small">${I(v.type||"")} \xB7 ${Rt(v.created_at)}</div></div>
                <div class="btn-group btn-group-sm flex-shrink-0">
                  <button class="btn btn-outline-success" data-approve="${v.id}">${le("check-lg")}</button>
                  <button class="btn btn-outline-danger" data-reject="${v.id}">${le("x-lg")}</button>
                </div></div>`).join(""):Ye("All caught up","No approvals waiting for CEO decision.","bi-patch-check")}
          </div></div>
      </div>
    </div>

    <div class="row g-3 mt-1">
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Running Tasks</div>
          <div class="card-body">
            ${(t.running_tasks||[]).length?t.running_tasks.slice(0,8).map(v=>`<div class="mb-3"><div class="d-flex justify-content-between small mb-1">
                <a href="#/tasks?focus=${v.id}" class="fw-semibold text-truncate">${I(v.title||`Task #${v.id}`)}</a>
                <span class="text-muted ms-2">${I(v.assigned_agent?.name||"Unassigned")}</span></div>
                ${Un(v.progress||0,"primary",6)}</div>`).join(""):Ye("No running tasks","Start a project to see live task progress here.","bi-list-check")}
          </div></div>
      </div>
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Live Activity</div>
          <div class="card-body aio-feed">
            ${(t.recent_activity||[]).length?t.recent_activity.slice(0,10).map(v=>`<div class="d-flex gap-2 mb-3"><span class="aio-metric-icon bg-light text-primary"><i class="bi ${v.event?.includes("task")?"bi-list-task":"bi-activity"}"></i></span>
                <div class="small"><div>${I(v.description||v.event||"Activity")}</div>
                <div class="text-muted">${v.agent?.name?I(v.agent.name)+" \xB7 ":""}${Rt(v.created_at)}</div></div></div>`).join(""):Ye("No recent activity","Employee actions and task events will stream here.","bi-clock-history")}
          </div></div>
      </div>
    </div>
    ${t.project_progress?.length?`<div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pb-0">Project Progress</div>
      <div class="card-body"><div class="row g-3">${t.project_progress.map(v=>`<div class="col-md-4"><div class="d-flex justify-content-between small mb-1"><a href="#/projects/${v.id}">${I(v.name)}</a>${Xe(v.status)}</div>${Un(v.progress||0)}</div>`).join("")}</div></div></div>`:""}
  </div>`,e.querySelectorAll("[data-approve]").forEach(v=>v.addEventListener("click",async()=>{v.disabled=!0;try{await q.post(`/approvals/${v.dataset.approve}/approve`,{}),ve("Approval granted","success"),Mr()}catch(_){me(_,"Approve"),v.disabled=!1}})),e.querySelectorAll("[data-reject]").forEach(v=>v.addEventListener("click",async()=>{v.disabled=!0;try{await q.post(`/approvals/${v.dataset.reject}/reject`,{decision_notes:"Rejected from dashboard"}),ve("Approval rejected","warning"),Mr()}catch(_){me(_,"Reject"),v.disabled=!1}})),Oe.set("pendingApprovals",Number(s.pending_approvals||0)),i&&ve("Dashboard refreshed","success")}catch(t){e.innerHTML=`<div class="alert alert-danger">${le("exclamation-triangle")} ${I(t.message)} <button class="btn btn-sm btn-outline-danger ms-2" id="dash-retry">Retry</button></div>`,e.querySelector("#dash-retry")?.addEventListener("click",()=>Mr())}}Ft();Dn();var bp="170",$r={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Hr={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},WM=0,Xv=1,qM=2;var vb=1,yp=2,ds=3,_i=0,Yn=1,Di=2,js=0,ko=1,Yv=2,Kv=3,Zv=4,jM=5,Nr=100,XM=101,YM=102,KM=103,ZM=104,JM=200,QM=201,eA=202,tA=203,of=204,af=205,nA=206,iA=207,sA=208,rA=209,oA=210,aA=211,cA=212,lA=213,dA=214,cf=0,lf=1,df=2,Bo=3,uf=4,hf=5,ff=6,pf=7,_b=0,uA=1,hA=2,Xs=0,fA=1,pA=2,mA=3,xp=4,gA=5,vA=6,_A=7,Jv="attached",bA="detached",bb=300,zo=301,$o=302,mf=303,gf=304,Dd=306,kr=1e3,us=1001,Za=1002,Cn=1003,wp=1004;var No=1005;var Xn=1006,ja=1007;var qi=1008;var ps=1009,yb=1010,xb=1011,Ja=1012,Sp=1013,Or=1014,Oi=1015,lc=1016,Ep=1017,Mp=1018,Ho=1020,wb=35902,Sb=1021,Eb=1022,vi=1023,Mb=1024,Ab=1025,Oo=1026,Vo=1027,Ap=1028,Tp=1029,Tb=1030,Cp=1031;var Rp=1033,Xl=33776,Yl=33777,Kl=33778,Zl=33779,vf=35840,_f=35841,bf=35842,yf=35843,xf=36196,wf=37492,Sf=37496,Ef=37808,Mf=37809,Af=37810,Tf=37811,Cf=37812,Rf=37813,If=37814,Pf=37815,Lf=37816,Nf=37817,Df=37818,kf=37819,Of=37820,Uf=37821,Jl=36492,Ff=36494,Bf=36495,Cb=36283,zf=36284,$f=36285,Hf=36286;var Go=2300,Wo=2301,Ah=2302,Qv=2400,e_=2401,t_=2402,yA=2500;var Rb=0,kd=1,dc=2,xA=3200,wA=3201;var Ib=0,SA=1,Gs="",Kt="srgb",Rn="srgb-linear",Od="linear",It="srgb";var po=7680;var n_=519,EA=512,MA=513,AA=514,Pb=515,TA=516,CA=517,RA=518,IA=519,Vf=35044;var i_="300 es",hs=2e3,Ql=2001,ms=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},An=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],s_=1234567,Xa=Math.PI/180,qo=180/Math.PI;function Ui(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(An[i&255]+An[i>>8&255]+An[i>>16&255]+An[i>>24&255]+"-"+An[e&255]+An[e>>8&255]+"-"+An[e>>16&15|64]+An[e>>24&255]+"-"+An[t&63|128]+An[t>>8&255]+"-"+An[t>>16&255]+An[t>>24&255]+An[n&255]+An[n>>8&255]+An[n>>16&255]+An[n>>24&255]).toLowerCase()}function xn(i,e,t){return Math.max(e,Math.min(t,i))}function Ip(i,e){return(i%e+e)%e}function PA(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function LA(i,e,t){return i!==e?(t-i)/(e-i):0}function Ya(i,e,t){return(1-t)*i+t*e}function NA(i,e,t,n){return Ya(i,e,1-Math.exp(-t*n))}function DA(i,e=1){return e-Math.abs(Ip(i,e*2)-e)}function kA(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function OA(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function UA(i,e){return i+Math.floor(Math.random()*(e-i+1))}function FA(i,e){return i+Math.random()*(e-i)}function BA(i){return i*(.5-Math.random())}function zA(i){i!==void 0&&(s_=i);let e=s_+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function $A(i){return i*Xa}function HA(i){return i*qo}function VA(i){return(i&i-1)===0&&i!==0}function GA(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function WA(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function qA(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),d=o((e+n)/2),u=r((e-n)/2),h=o((e-n)/2),f=r((n-e)/2),v=o((n-e)/2);switch(s){case"XYX":i.set(a*d,c*u,c*h,a*l);break;case"YZY":i.set(c*h,a*d,c*u,a*l);break;case"ZXZ":i.set(c*u,c*h,a*d,a*l);break;case"XZX":i.set(a*d,c*v,c*f,a*l);break;case"YXY":i.set(c*f,a*d,c*v,a*l);break;case"ZYZ":i.set(c*v,c*f,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ki(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Tt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ud={DEG2RAD:Xa,RAD2DEG:qo,generateUUID:Ui,clamp:xn,euclideanModulo:Ip,mapLinear:PA,inverseLerp:LA,lerp:Ya,damp:NA,pingpong:DA,smoothstep:kA,smootherstep:OA,randInt:UA,randFloat:FA,randFloatSpread:BA,seededRandom:zA,degToRad:$A,radToDeg:HA,isPowerOfTwo:VA,ceilPowerOfTwo:GA,floorPowerOfTwo:WA,setQuaternionFromProperEuler:qA,normalize:Tt,denormalize:ki},Be=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ct=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let d=this.elements;return d[0]=e,d[1]=s,d[2]=a,d[3]=t,d[4]=r,d[5]=c,d[6]=n,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],d=n[4],u=n[7],h=n[2],f=n[5],v=n[8],_=s[0],g=s[3],p=s[6],w=s[1],S=s[4],x=s[7],k=s[2],C=s[5],P=s[8];return r[0]=o*_+a*w+c*k,r[3]=o*g+a*S+c*C,r[6]=o*p+a*x+c*P,r[1]=l*_+d*w+u*k,r[4]=l*g+d*S+u*C,r[7]=l*p+d*x+u*P,r[2]=h*_+f*w+v*k,r[5]=h*g+f*S+v*C,r[8]=h*p+f*x+v*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8];return t*o*d-t*a*l-n*r*d+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],u=d*o-a*l,h=a*c-d*r,f=l*r-o*c,v=t*u+n*h+s*f;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/v;return e[0]=u*_,e[1]=(s*l-d*n)*_,e[2]=(a*n-s*o)*_,e[3]=h*_,e[4]=(d*t-s*c)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(n*c-l*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Th.makeScale(e,t)),this}rotate(e){return this.premultiply(Th.makeRotation(-e)),this}translate(e,t){return this.premultiply(Th.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Th=new ct;function Lb(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Qa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function jA(){let i=Qa("canvas");return i.style.display="block",i}var r_={};function Wa(i){i in r_||(r_[i]=!0,console.warn(i))}function XA(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function YA(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function KA(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var gt={enabled:!0,workingColorSpace:Rn,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===It&&(i.r=fs(i.r),i.g=fs(i.g),i.b=fs(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===It&&(i.r=Uo(i.r),i.g=Uo(i.g),i.b=Uo(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Gs?Od:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function fs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Uo(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var o_=[.64,.33,.3,.6,.15,.06],a_=[.2126,.7152,.0722],c_=[.3127,.329],l_=new ct().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),d_=new ct().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);gt.define({[Rn]:{primaries:o_,whitePoint:c_,transfer:Od,toXYZ:l_,fromXYZ:d_,luminanceCoefficients:a_,workingColorSpaceConfig:{unpackColorSpace:Kt},outputColorSpaceConfig:{drawingBufferColorSpace:Kt}},[Kt]:{primaries:o_,whitePoint:c_,transfer:It,toXYZ:l_,fromXYZ:d_,luminanceCoefficients:a_,outputColorSpaceConfig:{drawingBufferColorSpace:Kt}}});var mo,Gf=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{mo===void 0&&(mo=Qa("canvas")),mo.width=e.width,mo.height=e.height;let n=mo.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=mo}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Qa("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=fs(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(fs(t[n]/255)*255):t[n]=fs(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ZA=0,ed=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ZA++}),this.uuid=Ui(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ch(s[o].image)):r.push(Ch(s[o]))}else r=Ch(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Ch(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Gf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var JA=0,gn=class i extends ms{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=us,s=us,r=Xn,o=qi,a=vi,c=ps,l=i.DEFAULT_ANISOTROPY,d=Gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:JA++}),this.uuid=Ui(),this.name="",this.source=new ed(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ct,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==bb)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case kr:e.x=e.x-Math.floor(e.x);break;case us:e.x=e.x<0?0:1;break;case Za:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case kr:e.y=e.y-Math.floor(e.y);break;case us:e.y=e.y<0?0:1;break;case Za:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=bb;gn.DEFAULT_ANISOTROPY=1;var St=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],d=c[4],u=c[8],h=c[1],f=c[5],v=c[9],_=c[2],g=c[6],p=c[10];if(Math.abs(d-h)<.01&&Math.abs(u-_)<.01&&Math.abs(v-g)<.01){if(Math.abs(d+h)<.1&&Math.abs(u+_)<.1&&Math.abs(v+g)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(l+1)/2,x=(f+1)/2,k=(p+1)/2,C=(d+h)/4,P=(u+_)/4,O=(v+g)/4;return S>x&&S>k?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=C/n,r=P/n):x>k?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=C/s,r=O/s):k<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(k),n=P/r,s=O/r),this.set(n,s,r,t),this}let w=Math.sqrt((g-v)*(g-v)+(u-_)*(u-_)+(h-d)*(h-d));return Math.abs(w)<.001&&(w=1),this.x=(g-v)/w,this.y=(u-_)/w,this.z=(h-d)/w,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Wf=class extends ms{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new St(0,0,e,t),this.scissorTest=!1,this.viewport=new St(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Xn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new gn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new ed(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},gs=class extends Wf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},td=class extends gn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=us,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var qf=class extends gn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=us,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Kn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],d=n[s+2],u=n[s+3],h=r[o+0],f=r[o+1],v=r[o+2],_=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=d,e[t+3]=u;return}if(a===1){e[t+0]=h,e[t+1]=f,e[t+2]=v,e[t+3]=_;return}if(u!==_||c!==h||l!==f||d!==v){let g=1-a,p=c*h+l*f+d*v+u*_,w=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){let k=Math.sqrt(S),C=Math.atan2(k,p*w);g=Math.sin(g*C)/k,a=Math.sin(a*C)/k}let x=a*w;if(c=c*g+h*x,l=l*g+f*x,d=d*g+v*x,u=u*g+_*x,g===1-a){let k=1/Math.sqrt(c*c+l*l+d*d+u*u);c*=k,l*=k,d*=k,u*=k}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],d=n[s+3],u=r[o],h=r[o+1],f=r[o+2],v=r[o+3];return e[t]=a*v+d*u+c*f-l*h,e[t+1]=c*v+d*h+l*u-a*f,e[t+2]=l*v+d*f+a*h-c*u,e[t+3]=d*v-a*u-c*h-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),d=a(s/2),u=a(r/2),h=c(n/2),f=c(s/2),v=c(r/2);switch(o){case"XYZ":this._x=h*d*u+l*f*v,this._y=l*f*u-h*d*v,this._z=l*d*v+h*f*u,this._w=l*d*u-h*f*v;break;case"YXZ":this._x=h*d*u+l*f*v,this._y=l*f*u-h*d*v,this._z=l*d*v-h*f*u,this._w=l*d*u+h*f*v;break;case"ZXY":this._x=h*d*u-l*f*v,this._y=l*f*u+h*d*v,this._z=l*d*v+h*f*u,this._w=l*d*u-h*f*v;break;case"ZYX":this._x=h*d*u-l*f*v,this._y=l*f*u+h*d*v,this._z=l*d*v-h*f*u,this._w=l*d*u+h*f*v;break;case"YZX":this._x=h*d*u+l*f*v,this._y=l*f*u+h*d*v,this._z=l*d*v-h*f*u,this._w=l*d*u-h*f*v;break;case"XZY":this._x=h*d*u-l*f*v,this._y=l*f*u-h*d*v,this._z=l*d*v+h*f*u,this._w=l*d*u+h*f*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],d=t[6],u=t[10],h=n+a+u;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(d-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+d)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,d=t._w;return this._x=n*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-n*l,this._z=r*d+o*l+n*c-s*a,this._w=o*d-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),d=Math.atan2(l,a),u=Math.sin((1-t)*d)/l,h=Math.sin(t*d)/l;return this._w=o*u+this._w*h,this._x=n*u+this._x*h,this._y=s*u+this._y*h,this._z=r*u+this._z*h,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(u_.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(u_.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),d=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*d,this.y=n+c*d+a*l-r*u,this.z=s+c*u+r*d-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Rh.copy(this).projectOnVector(e),this.sub(Rh)}reflect(e){return this.sub(Rh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Rh=new U,u_=new Kn,Zn=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ii.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ii.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ii.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Ii):Ii.fromBufferAttribute(r,o),Ii.applyMatrix4(e.matrixWorld),this.expandByPoint(Ii);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),_l.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),_l.copy(n.boundingBox)),_l.applyMatrix4(e.matrixWorld),this.union(_l)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ii),Ii.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Da),bl.subVectors(this.max,Da),go.subVectors(e.a,Da),vo.subVectors(e.b,Da),_o.subVectors(e.c,Da),Fs.subVectors(vo,go),Bs.subVectors(_o,vo),Ar.subVectors(go,_o);let t=[0,-Fs.z,Fs.y,0,-Bs.z,Bs.y,0,-Ar.z,Ar.y,Fs.z,0,-Fs.x,Bs.z,0,-Bs.x,Ar.z,0,-Ar.x,-Fs.y,Fs.x,0,-Bs.y,Bs.x,0,-Ar.y,Ar.x,0];return!Ih(t,go,vo,_o,bl)||(t=[1,0,0,0,1,0,0,0,1],!Ih(t,go,vo,_o,bl))?!1:(yl.crossVectors(Fs,Bs),t=[yl.x,yl.y,yl.z],Ih(t,go,vo,_o,bl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ii).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ii).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ss[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ss[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ss[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ss[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ss[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ss[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ss[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ss[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ss),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},ss=[new U,new U,new U,new U,new U,new U,new U,new U],Ii=new U,_l=new Zn,go=new U,vo=new U,_o=new U,Fs=new U,Bs=new U,Ar=new U,Da=new U,bl=new U,yl=new U,Tr=new U;function Ih(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Tr.fromArray(i,r);let a=s.x*Math.abs(Tr.x)+s.y*Math.abs(Tr.y)+s.z*Math.abs(Tr.z),c=e.dot(Tr),l=t.dot(Tr),d=n.dot(Tr);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}var QA=new Zn,ka=new U,Ph=new U,ri=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):QA.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ka.subVectors(e,this.center);let t=ka.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ka,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ph.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ka.copy(e.center).add(Ph)),this.expandByPoint(ka.copy(e.center).sub(Ph))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},rs=new U,Lh=new U,xl=new U,zs=new U,Nh=new U,wl=new U,Dh=new U,vs=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,rs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=rs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(rs.copy(this.origin).addScaledVector(this.direction,t),rs.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Lh.copy(e).add(t).multiplyScalar(.5),xl.copy(t).sub(e).normalize(),zs.copy(this.origin).sub(Lh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(xl),a=zs.dot(this.direction),c=-zs.dot(xl),l=zs.lengthSq(),d=Math.abs(1-o*o),u,h,f,v;if(d>0)if(u=o*c-a,h=o*a-c,v=r*d,u>=0)if(h>=-v)if(h<=v){let _=1/d;u*=_,h*=_,f=u*(u+o*h+2*a)+h*(o*u+h+2*c)+l}else h=r,u=Math.max(0,-(o*h+a)),f=-u*u+h*(h+2*c)+l;else h=-r,u=Math.max(0,-(o*h+a)),f=-u*u+h*(h+2*c)+l;else h<=-v?(u=Math.max(0,-(-o*r+a)),h=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+h*(h+2*c)+l):h<=v?(u=0,h=Math.min(Math.max(-r,-c),r),f=h*(h+2*c)+l):(u=Math.max(0,-(o*r+a)),h=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+h*(h+2*c)+l);else h=o>0?-r:r,u=Math.max(0,-(o*h+a)),f=-u*u+h*(h+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Lh).addScaledVector(xl,h),f}intersectSphere(e,t){rs.subVectors(e.center,this.origin);let n=rs.dot(this.direction),s=rs.dot(rs)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,d=1/this.direction.y,u=1/this.direction.z,h=this.origin;return l>=0?(n=(e.min.x-h.x)*l,s=(e.max.x-h.x)*l):(n=(e.max.x-h.x)*l,s=(e.min.x-h.x)*l),d>=0?(r=(e.min.y-h.y)*d,o=(e.max.y-h.y)*d):(r=(e.max.y-h.y)*d,o=(e.min.y-h.y)*d),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-h.z)*u,c=(e.max.z-h.z)*u):(a=(e.max.z-h.z)*u,c=(e.min.z-h.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,rs)!==null}intersectTriangle(e,t,n,s,r){Nh.subVectors(t,e),wl.subVectors(n,e),Dh.crossVectors(Nh,wl);let o=this.direction.dot(Dh),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;zs.subVectors(this.origin,e);let c=a*this.direction.dot(wl.crossVectors(zs,wl));if(c<0)return null;let l=a*this.direction.dot(Nh.cross(zs));if(l<0||c+l>o)return null;let d=-a*zs.dot(Dh);return d<0?null:this.at(d/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},st=class i{constructor(e,t,n,s,r,o,a,c,l,d,u,h,f,v,_,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,d,u,h,f,v,_,g)}set(e,t,n,s,r,o,a,c,l,d,u,h,f,v,_,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=d,p[10]=u,p[14]=h,p[3]=f,p[7]=v,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/bo.setFromMatrixColumn(e,0).length(),r=1/bo.setFromMatrixColumn(e,1).length(),o=1/bo.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let h=o*d,f=o*u,v=a*d,_=a*u;t[0]=c*d,t[4]=-c*u,t[8]=l,t[1]=f+v*l,t[5]=h-_*l,t[9]=-a*c,t[2]=_-h*l,t[6]=v+f*l,t[10]=o*c}else if(e.order==="YXZ"){let h=c*d,f=c*u,v=l*d,_=l*u;t[0]=h+_*a,t[4]=v*a-f,t[8]=o*l,t[1]=o*u,t[5]=o*d,t[9]=-a,t[2]=f*a-v,t[6]=_+h*a,t[10]=o*c}else if(e.order==="ZXY"){let h=c*d,f=c*u,v=l*d,_=l*u;t[0]=h-_*a,t[4]=-o*u,t[8]=v+f*a,t[1]=f+v*a,t[5]=o*d,t[9]=_-h*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let h=o*d,f=o*u,v=a*d,_=a*u;t[0]=c*d,t[4]=v*l-f,t[8]=h*l+_,t[1]=c*u,t[5]=_*l+h,t[9]=f*l-v,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let h=o*c,f=o*l,v=a*c,_=a*l;t[0]=c*d,t[4]=_-h*u,t[8]=v*u+f,t[1]=u,t[5]=o*d,t[9]=-a*d,t[2]=-l*d,t[6]=f*u+v,t[10]=h-_*u}else if(e.order==="XZY"){let h=o*c,f=o*l,v=a*c,_=a*l;t[0]=c*d,t[4]=-u,t[8]=l*d,t[1]=h*u+_,t[5]=o*d,t[9]=f*u-v,t[2]=v*u-f,t[6]=a*d,t[10]=_*u+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(eT,e,tT)}lookAt(e,t,n){let s=this.elements;return ii.subVectors(e,t),ii.lengthSq()===0&&(ii.z=1),ii.normalize(),$s.crossVectors(n,ii),$s.lengthSq()===0&&(Math.abs(n.z)===1?ii.x+=1e-4:ii.z+=1e-4,ii.normalize(),$s.crossVectors(n,ii)),$s.normalize(),Sl.crossVectors(ii,$s),s[0]=$s.x,s[4]=Sl.x,s[8]=ii.x,s[1]=$s.y,s[5]=Sl.y,s[9]=ii.y,s[2]=$s.z,s[6]=Sl.z,s[10]=ii.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],d=n[1],u=n[5],h=n[9],f=n[13],v=n[2],_=n[6],g=n[10],p=n[14],w=n[3],S=n[7],x=n[11],k=n[15],C=s[0],P=s[4],O=s[8],A=s[12],E=s[1],D=s[5],V=s[9],H=s[13],W=s[2],J=s[6],Y=s[10],ae=s[14],K=s[3],ie=s[7],se=s[11],we=s[15];return r[0]=o*C+a*E+c*W+l*K,r[4]=o*P+a*D+c*J+l*ie,r[8]=o*O+a*V+c*Y+l*se,r[12]=o*A+a*H+c*ae+l*we,r[1]=d*C+u*E+h*W+f*K,r[5]=d*P+u*D+h*J+f*ie,r[9]=d*O+u*V+h*Y+f*se,r[13]=d*A+u*H+h*ae+f*we,r[2]=v*C+_*E+g*W+p*K,r[6]=v*P+_*D+g*J+p*ie,r[10]=v*O+_*V+g*Y+p*se,r[14]=v*A+_*H+g*ae+p*we,r[3]=w*C+S*E+x*W+k*K,r[7]=w*P+S*D+x*J+k*ie,r[11]=w*O+S*V+x*Y+k*se,r[15]=w*A+S*H+x*ae+k*we,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],d=e[2],u=e[6],h=e[10],f=e[14],v=e[3],_=e[7],g=e[11],p=e[15];return v*(+r*c*u-s*l*u-r*a*h+n*l*h+s*a*f-n*c*f)+_*(+t*c*f-t*l*h+r*o*h-s*o*f+s*l*d-r*c*d)+g*(+t*l*u-t*a*f-r*o*u+n*o*f+r*a*d-n*l*d)+p*(-s*a*d-t*c*u+t*a*h+s*o*u-n*o*h+n*c*d)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],u=e[9],h=e[10],f=e[11],v=e[12],_=e[13],g=e[14],p=e[15],w=u*g*l-_*h*l+_*c*f-a*g*f-u*c*p+a*h*p,S=v*h*l-d*g*l-v*c*f+o*g*f+d*c*p-o*h*p,x=d*_*l-v*u*l+v*a*f-o*_*f-d*a*p+o*u*p,k=v*u*c-d*_*c-v*a*h+o*_*h+d*a*g-o*u*g,C=t*w+n*S+s*x+r*k;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/C;return e[0]=w*P,e[1]=(_*h*r-u*g*r-_*s*f+n*g*f+u*s*p-n*h*p)*P,e[2]=(a*g*r-_*c*r+_*s*l-n*g*l-a*s*p+n*c*p)*P,e[3]=(u*c*r-a*h*r-u*s*l+n*h*l+a*s*f-n*c*f)*P,e[4]=S*P,e[5]=(d*g*r-v*h*r+v*s*f-t*g*f-d*s*p+t*h*p)*P,e[6]=(v*c*r-o*g*r-v*s*l+t*g*l+o*s*p-t*c*p)*P,e[7]=(o*h*r-d*c*r+d*s*l-t*h*l-o*s*f+t*c*f)*P,e[8]=x*P,e[9]=(v*u*r-d*_*r-v*n*f+t*_*f+d*n*p-t*u*p)*P,e[10]=(o*_*r-v*a*r+v*n*l-t*_*l-o*n*p+t*a*p)*P,e[11]=(d*a*r-o*u*r-d*n*l+t*u*l+o*n*f-t*a*f)*P,e[12]=k*P,e[13]=(d*_*s-v*u*s+v*n*h-t*_*h-d*n*g+t*u*g)*P,e[14]=(v*a*s-o*_*s-v*n*c+t*_*c+o*n*g-t*a*g)*P,e[15]=(o*u*s-d*a*s+d*n*c-t*u*c-o*n*h+t*a*h)*P,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,d=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+n,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,d=o+o,u=a+a,h=r*l,f=r*d,v=r*u,_=o*d,g=o*u,p=a*u,w=c*l,S=c*d,x=c*u,k=n.x,C=n.y,P=n.z;return s[0]=(1-(_+p))*k,s[1]=(f+x)*k,s[2]=(v-S)*k,s[3]=0,s[4]=(f-x)*C,s[5]=(1-(h+p))*C,s[6]=(g+w)*C,s[7]=0,s[8]=(v+S)*P,s[9]=(g-w)*P,s[10]=(1-(h+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=bo.set(s[0],s[1],s[2]).length(),o=bo.set(s[4],s[5],s[6]).length(),a=bo.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Pi.copy(this);let l=1/r,d=1/o,u=1/a;return Pi.elements[0]*=l,Pi.elements[1]*=l,Pi.elements[2]*=l,Pi.elements[4]*=d,Pi.elements[5]*=d,Pi.elements[6]*=d,Pi.elements[8]*=u,Pi.elements[9]*=u,Pi.elements[10]*=u,t.setFromRotationMatrix(Pi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=hs){let c=this.elements,l=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),h=(n+s)/(n-s),f,v;if(a===hs)f=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Ql)f=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=h,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=hs){let c=this.elements,l=1/(t-e),d=1/(n-s),u=1/(o-r),h=(t+e)*l,f=(n+s)*d,v,_;if(a===hs)v=(o+r)*u,_=-2*u;else if(a===Ql)v=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-h,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},bo=new U,Pi=new st,eT=new U(0,0,0),tT=new U(1,1,1),$s=new U,Sl=new U,ii=new U,h_=new st,f_=new Kn,ji=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],u=s[2],h=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(xn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(xn(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-xn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-xn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return h_.makeRotationFromQuaternion(e),this.setFromRotationMatrix(h_,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return f_.setFromEuler(this),this.setFromQuaternion(f_,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ji.DEFAULT_ORDER="XYZ";var ec=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},nT=0,p_=new U,yo=new Kn,os=new st,El=new U,Oa=new U,iT=new U,sT=new Kn,m_=new U(1,0,0),g_=new U(0,1,0),v_=new U(0,0,1),__={type:"added"},rT={type:"removed"},xo={type:"childadded",child:null},kh={type:"childremoved",child:null},$t=class i extends ms{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nT++}),this.uuid=Ui(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new U,t=new ji,n=new Kn,s=new U(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new st},normalMatrix:{value:new ct}}),this.matrix=new st,this.matrixWorld=new st,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ec,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return yo.setFromAxisAngle(e,t),this.quaternion.multiply(yo),this}rotateOnWorldAxis(e,t){return yo.setFromAxisAngle(e,t),this.quaternion.premultiply(yo),this}rotateX(e){return this.rotateOnAxis(m_,e)}rotateY(e){return this.rotateOnAxis(g_,e)}rotateZ(e){return this.rotateOnAxis(v_,e)}translateOnAxis(e,t){return p_.copy(e).applyQuaternion(this.quaternion),this.position.add(p_.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(m_,e)}translateY(e){return this.translateOnAxis(g_,e)}translateZ(e){return this.translateOnAxis(v_,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(os.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?El.copy(e):El.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Oa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?os.lookAt(Oa,El,this.up):os.lookAt(El,Oa,this.up),this.quaternion.setFromRotationMatrix(os),s&&(os.extractRotation(s.matrixWorld),yo.setFromRotationMatrix(os),this.quaternion.premultiply(yo.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(__),xo.child=e,this.dispatchEvent(xo),xo.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(rT),kh.child=e,this.dispatchEvent(kh),kh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),os.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),os.multiply(e.parent.matrixWorld)),e.applyMatrix4(os),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(__),xo.child=e,this.dispatchEvent(xo),xo.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oa,e,iT),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oa,sT,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),d=o(e.images),u=o(e.shapes),h=o(e.skeletons),f=o(e.animations),v=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),d.length>0&&(n.images=d),u.length>0&&(n.shapes=u),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),v.length>0&&(n.nodes=v)}return n.object=s,n;function o(a){let c=[];for(let l in a){let d=a[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};$t.DEFAULT_UP=new U(0,1,0);$t.DEFAULT_MATRIX_AUTO_UPDATE=!0;$t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Li=new U,as=new U,Oh=new U,cs=new U,wo=new U,So=new U,b_=new U,Uh=new U,Fh=new U,Bh=new U,zh=new St,$h=new St,Hh=new St,Ws=class i{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Li.subVectors(e,t),s.cross(Li);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Li.subVectors(s,t),as.subVectors(n,t),Oh.subVectors(e,t);let o=Li.dot(Li),a=Li.dot(as),c=Li.dot(Oh),l=as.dot(as),d=as.dot(Oh),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let h=1/u,f=(l*c-a*d)*h,v=(o*d-a*c)*h;return r.set(1-f-v,v,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,cs)===null?!1:cs.x>=0&&cs.y>=0&&cs.x+cs.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,cs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,cs.x),c.addScaledVector(o,cs.y),c.addScaledVector(a,cs.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return zh.setScalar(0),$h.setScalar(0),Hh.setScalar(0),zh.fromBufferAttribute(e,t),$h.fromBufferAttribute(e,n),Hh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(zh,r.x),o.addScaledVector($h,r.y),o.addScaledVector(Hh,r.z),o}static isFrontFacing(e,t,n,s){return Li.subVectors(n,t),as.subVectors(e,t),Li.cross(as).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Li.subVectors(this.c,this.b),as.subVectors(this.a,this.b),Li.cross(as).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;wo.subVectors(s,n),So.subVectors(r,n),Uh.subVectors(e,n);let c=wo.dot(Uh),l=So.dot(Uh);if(c<=0&&l<=0)return t.copy(n);Fh.subVectors(e,s);let d=wo.dot(Fh),u=So.dot(Fh);if(d>=0&&u<=d)return t.copy(s);let h=c*u-d*l;if(h<=0&&c>=0&&d<=0)return o=c/(c-d),t.copy(n).addScaledVector(wo,o);Bh.subVectors(e,r);let f=wo.dot(Bh),v=So.dot(Bh);if(v>=0&&f<=v)return t.copy(r);let _=f*l-c*v;if(_<=0&&l>=0&&v<=0)return a=l/(l-v),t.copy(n).addScaledVector(So,a);let g=d*v-f*u;if(g<=0&&u-d>=0&&f-v>=0)return b_.subVectors(r,s),a=(u-d)/(u-d+(f-v)),t.copy(s).addScaledVector(b_,a);let p=1/(g+_+h);return o=_*p,a=h*p,t.copy(n).addScaledVector(wo,o).addScaledVector(So,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Nb={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hs={h:0,s:0,l:0},Ml={h:0,s:0,l:0};function Vh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Re=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Kt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=gt.workingColorSpace){return this.r=e,this.g=t,this.b=n,gt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=gt.workingColorSpace){if(e=Ip(e,1),t=xn(t,0,1),n=xn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Vh(o,r,e+1/3),this.g=Vh(o,r,e),this.b=Vh(o,r,e-1/3)}return gt.toWorkingColorSpace(this,s),this}setStyle(e,t=Kt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Kt){let n=Nb[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fs(e.r),this.g=fs(e.g),this.b=fs(e.b),this}copyLinearToSRGB(e){return this.r=Uo(e.r),this.g=Uo(e.g),this.b=Uo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Kt){return gt.fromWorkingColorSpace(Tn.copy(this),e),Math.round(xn(Tn.r*255,0,255))*65536+Math.round(xn(Tn.g*255,0,255))*256+Math.round(xn(Tn.b*255,0,255))}getHexString(e=Kt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gt.workingColorSpace){gt.fromWorkingColorSpace(Tn.copy(this),t);let n=Tn.r,s=Tn.g,r=Tn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,d=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=d<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=gt.workingColorSpace){return gt.fromWorkingColorSpace(Tn.copy(this),t),e.r=Tn.r,e.g=Tn.g,e.b=Tn.b,e}getStyle(e=Kt){gt.fromWorkingColorSpace(Tn.copy(this),e);let t=Tn.r,n=Tn.g,s=Tn.b;return e!==Kt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Hs),this.setHSL(Hs.h+e,Hs.s+t,Hs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Hs),e.getHSL(Ml);let n=Ya(Hs.h,Ml.h,t),s=Ya(Hs.s,Ml.s,t),r=Ya(Hs.l,Ml.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Tn=new Re;Re.NAMES=Nb;var oT=0,Jn=class extends ms{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:oT++}),this.uuid=Ui(),this.name="",this.blending=ko,this.side=_i,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=of,this.blendDst=af,this.blendEquation=Nr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Re(0,0,0),this.blendAlpha=0,this.depthFunc=Bo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=n_,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=po,this.stencilZFail=po,this.stencilZPass=po,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ko&&(n.blending=this.blending),this.side!==_i&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==of&&(n.blendSrc=this.blendSrc),this.blendDst!==af&&(n.blendDst=this.blendDst),this.blendEquation!==Nr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Bo&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==n_&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==po&&(n.stencilFail=this.stencilFail),this.stencilZFail!==po&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==po&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Xi=class extends Jn{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ji,this.combine=_b,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var sn=new U,Al=new Be,an=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Vf,this.updateRanges=[],this.gpuType=Oi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Al.fromBufferAttribute(this,t),Al.applyMatrix3(e),this.setXY(t,Al.x,Al.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix3(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix4(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyNormalMatrix(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.transformDirection(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ki(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ki(t,this.array)),t}setX(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ki(t,this.array)),t}setY(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ki(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ki(t,this.array)),t}setW(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array),r=Tt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Vf&&(e.usage=this.usage),e}};var nd=class extends an{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var id=class extends an{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var qt=class extends an{constructor(e,t,n){super(new Float32Array(e),t,n)}},aT=0,gi=new st,Gh=new $t,Eo=new U,si=new Zn,Ua=new Zn,mn=new U,Sn=class i extends ms{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:aT++}),this.uuid=Ui(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Lb(e)?id:nd)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ct().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return gi.makeRotationFromQuaternion(e),this.applyMatrix4(gi),this}rotateX(e){return gi.makeRotationX(e),this.applyMatrix4(gi),this}rotateY(e){return gi.makeRotationY(e),this.applyMatrix4(gi),this}rotateZ(e){return gi.makeRotationZ(e),this.applyMatrix4(gi),this}translate(e,t,n){return gi.makeTranslation(e,t,n),this.applyMatrix4(gi),this}scale(e,t,n){return gi.makeScale(e,t,n),this.applyMatrix4(gi),this}lookAt(e){return Gh.lookAt(e),Gh.updateMatrix(),this.applyMatrix4(Gh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Eo).negate(),this.translate(Eo.x,Eo.y,Eo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new qt(n,3))}else{for(let n=0,s=t.count;n<s;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];si.setFromBufferAttribute(r),this.morphTargetsRelative?(mn.addVectors(this.boundingBox.min,si.min),this.boundingBox.expandByPoint(mn),mn.addVectors(this.boundingBox.max,si.max),this.boundingBox.expandByPoint(mn)):(this.boundingBox.expandByPoint(si.min),this.boundingBox.expandByPoint(si.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ri);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let n=this.boundingSphere.center;if(si.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ua.setFromBufferAttribute(a),this.morphTargetsRelative?(mn.addVectors(si.min,Ua.min),si.expandByPoint(mn),mn.addVectors(si.max,Ua.max),si.expandByPoint(mn)):(si.expandByPoint(Ua.min),si.expandByPoint(Ua.max))}si.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)mn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(mn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)mn.fromBufferAttribute(a,l),c&&(Eo.fromBufferAttribute(e,l),mn.add(Eo)),s=Math.max(s,n.distanceToSquared(mn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new an(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let O=0;O<n.count;O++)a[O]=new U,c[O]=new U;let l=new U,d=new U,u=new U,h=new Be,f=new Be,v=new Be,_=new U,g=new U;function p(O,A,E){l.fromBufferAttribute(n,O),d.fromBufferAttribute(n,A),u.fromBufferAttribute(n,E),h.fromBufferAttribute(r,O),f.fromBufferAttribute(r,A),v.fromBufferAttribute(r,E),d.sub(l),u.sub(l),f.sub(h),v.sub(h);let D=1/(f.x*v.y-v.x*f.y);isFinite(D)&&(_.copy(d).multiplyScalar(v.y).addScaledVector(u,-f.y).multiplyScalar(D),g.copy(u).multiplyScalar(f.x).addScaledVector(d,-v.x).multiplyScalar(D),a[O].add(_),a[A].add(_),a[E].add(_),c[O].add(g),c[A].add(g),c[E].add(g))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let O=0,A=w.length;O<A;++O){let E=w[O],D=E.start,V=E.count;for(let H=D,W=D+V;H<W;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}let S=new U,x=new U,k=new U,C=new U;function P(O){k.fromBufferAttribute(s,O),C.copy(k);let A=a[O];S.copy(A),S.sub(k.multiplyScalar(k.dot(A))).normalize(),x.crossVectors(C,A);let D=x.dot(c[O])<0?-1:1;o.setXYZW(O,S.x,S.y,S.z,D)}for(let O=0,A=w.length;O<A;++O){let E=w[O],D=E.start,V=E.count;for(let H=D,W=D+V;H<W;H+=3)P(e.getX(H+0)),P(e.getX(H+1)),P(e.getX(H+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new an(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);let s=new U,r=new U,o=new U,a=new U,c=new U,l=new U,d=new U,u=new U;if(e)for(let h=0,f=e.count;h<f;h+=3){let v=e.getX(h+0),_=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,g),d.subVectors(o,r),u.subVectors(s,r),d.cross(u),a.fromBufferAttribute(n,v),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),a.add(d),c.add(d),l.add(d),n.setXYZ(v,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let h=0,f=t.count;h<f;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),d.subVectors(o,r),u.subVectors(s,r),d.cross(u),n.setXYZ(h+0,d.x,d.y,d.z),n.setXYZ(h+1,d.x,d.y,d.z),n.setXYZ(h+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mn.fromBufferAttribute(e,t),mn.normalize(),e.setXYZ(t,mn.x,mn.y,mn.z)}toNonIndexed(){function e(a,c){let l=a.array,d=a.itemSize,u=a.normalized,h=new l.constructor(c.length*d),f=0,v=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*d;for(let p=0;p<d;p++)h[v++]=l[f++]}return new an(h,d,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let d=0,u=l.length;d<u;d++){let h=l[d],f=e(h,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],d=[];for(let u=0,h=l.length;u<h;u++){let f=l[u];d.push(f.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let l in s){let d=s[l];this.setAttribute(l,d.clone(t))}let r=e.morphAttributes;for(let l in r){let d=[],u=r[l];for(let h=0,f=u.length;h<f;h++)d.push(u[h].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,d=o.length;l<d;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},y_=new st,Cr=new vs,Tl=new ri,x_=new U,Cl=new U,Rl=new U,Il=new U,Wh=new U,Pl=new U,w_=new U,Ll=new U,Wt=class extends $t{constructor(e=new Sn,t=new Xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Pl.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let d=a[c],u=r[c];d!==0&&(Wh.fromBufferAttribute(u,e),o?Pl.addScaledVector(Wh,d):Pl.addScaledVector(Wh.sub(t),d))}t.add(Pl)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Tl.copy(n.boundingSphere),Tl.applyMatrix4(r),Cr.copy(e.ray).recast(e.near),!(Tl.containsPoint(Cr.origin)===!1&&(Cr.intersectSphere(Tl,x_)===null||Cr.origin.distanceToSquared(x_)>(e.far-e.near)**2))&&(y_.copy(r).invert(),Cr.copy(e.ray).applyMatrix4(y_),!(n.boundingBox!==null&&Cr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Cr)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,u=r.attributes.normal,h=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let v=0,_=h.length;v<_;v++){let g=h[v],p=o[g.materialIndex],w=Math.max(g.start,f.start),S=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let x=w,k=S;x<k;x+=3){let C=a.getX(x),P=a.getX(x+1),O=a.getX(x+2);s=Nl(this,p,e,n,l,d,u,C,P,O),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let g=v,p=_;g<p;g+=3){let w=a.getX(g),S=a.getX(g+1),x=a.getX(g+2);s=Nl(this,o,e,n,l,d,u,w,S,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let v=0,_=h.length;v<_;v++){let g=h[v],p=o[g.materialIndex],w=Math.max(g.start,f.start),S=Math.min(c.count,Math.min(g.start+g.count,f.start+f.count));for(let x=w,k=S;x<k;x+=3){let C=x,P=x+1,O=x+2;s=Nl(this,p,e,n,l,d,u,C,P,O),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let g=v,p=_;g<p;g+=3){let w=g,S=g+1,x=g+2;s=Nl(this,o,e,n,l,d,u,w,S,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function cT(i,e,t,n,s,r,o,a){let c;if(e.side===Yn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===_i,a),c===null)return null;Ll.copy(a),Ll.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Ll);return l<t.near||l>t.far?null:{distance:l,point:Ll.clone(),object:i}}function Nl(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Cl),i.getVertexPosition(c,Rl),i.getVertexPosition(l,Il);let d=cT(i,e,t,n,Cl,Rl,Il,w_);if(d){let u=new U;Ws.getBarycoord(w_,Cl,Rl,Il,u),s&&(d.uv=Ws.getInterpolatedAttribute(s,a,c,l,u,new Be)),r&&(d.uv1=Ws.getInterpolatedAttribute(r,a,c,l,u,new Be)),o&&(d.normal=Ws.getInterpolatedAttribute(o,a,c,l,u,new U),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let h={a,b:c,c:l,normal:new U,materialIndex:0};Ws.getNormal(Cl,Rl,Il,h.normal),d.face=h,d.barycoord=u}return d}var jt=class i extends Sn{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],d=[],u=[],h=0,f=0;v("z","y","x",-1,-1,n,t,e,o,r,0),v("z","y","x",1,-1,n,t,-e,o,r,1),v("x","z","y",1,1,e,n,t,s,o,2),v("x","z","y",1,-1,e,n,-t,s,o,3),v("x","y","z",1,-1,e,t,n,s,r,4),v("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new qt(l,3)),this.setAttribute("normal",new qt(d,3)),this.setAttribute("uv",new qt(u,2));function v(_,g,p,w,S,x,k,C,P,O,A){let E=x/P,D=k/O,V=x/2,H=k/2,W=C/2,J=P+1,Y=O+1,ae=0,K=0,ie=new U;for(let se=0;se<Y;se++){let we=se*D-H;for(let He=0;He<J;He++){let ht=He*E-V;ie[_]=ht*w,ie[g]=we*S,ie[p]=W,l.push(ie.x,ie.y,ie.z),ie[_]=0,ie[g]=0,ie[p]=C>0?1:-1,d.push(ie.x,ie.y,ie.z),u.push(He/P),u.push(1-se/O),ae+=1}}for(let se=0;se<O;se++)for(let we=0;we<P;we++){let He=h+we+J*se,ht=h+we+J*(se+1),Q=h+(we+1)+J*(se+1),oe=h+(we+1)+J*se;c.push(He,ht,oe),c.push(ht,Q,oe),K+=6}a.addGroup(f,K,A),f+=K,h+=ae}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function jo(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Bn(i){let e={};for(let t=0;t<i.length;t++){let n=jo(i[t]);for(let s in n)e[s]=n[s]}return e}function lT(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Db(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:gt.workingColorSpace}var dT={clone:jo,merge:Bn},uT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hT=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yi=class extends Jn{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=uT,this.fragmentShader=hT,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=jo(e.uniforms),this.uniformsGroups=lT(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},sd=class extends $t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new st,this.projectionMatrix=new st,this.projectionMatrixInverse=new st,this.coordinateSystem=hs}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Vs=new U,S_=new Be,E_=new Be,wn=class extends sd{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=qo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Xa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return qo*2*Math.atan(Math.tan(Xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z),Vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z)}getViewSize(e,t){return this.getViewBounds(e,S_,E_),t.subVectors(E_,S_)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Xa*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Mo=-90,Ao=1,jf=class extends $t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new wn(Mo,Ao,e,t);s.layers=this.layers,this.add(s);let r=new wn(Mo,Ao,e,t);r.layers=this.layers,this.add(r);let o=new wn(Mo,Ao,e,t);o.layers=this.layers,this.add(o);let a=new wn(Mo,Ao,e,t);a.layers=this.layers,this.add(a);let c=new wn(Mo,Ao,e,t);c.layers=this.layers,this.add(c);let l=new wn(Mo,Ao,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===hs)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Ql)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,d]=this.children,u=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(u,h,f),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},rd=class extends gn{constructor(e,t,n,s,r,o,a,c,l,d){e=e!==void 0?e:[],t=t!==void 0?t:zo,super(e,t,n,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xf=class extends gs{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new rd(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Xn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new jt(5,5,5),r=new Yi({name:"CubemapFromEquirect",uniforms:jo(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Yn,blending:js});r.uniforms.tEquirect.value=t;let o=new Wt(s,r),a=t.minFilter;return t.minFilter===qi&&(t.minFilter=Xn),new jf(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},qh=new U,fT=new U,pT=new ct,Ni=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=qh.subVectors(n,t).cross(fT.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(qh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||pT.getNormalMatrix(e),s=this.coplanarPoint(qh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Rr=new ri,Dl=new U,tc=class{constructor(e=new Ni,t=new Ni,n=new Ni,s=new Ni,r=new Ni,o=new Ni){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=hs){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],u=s[6],h=s[7],f=s[8],v=s[9],_=s[10],g=s[11],p=s[12],w=s[13],S=s[14],x=s[15];if(n[0].setComponents(c-r,h-l,g-f,x-p).normalize(),n[1].setComponents(c+r,h+l,g+f,x+p).normalize(),n[2].setComponents(c+o,h+d,g+v,x+w).normalize(),n[3].setComponents(c-o,h-d,g-v,x-w).normalize(),n[4].setComponents(c-a,h-u,g-_,x-S).normalize(),t===hs)n[5].setComponents(c+a,h+u,g+_,x+S).normalize();else if(t===Ql)n[5].setComponents(a,u,_,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Rr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Rr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Rr)}intersectsSprite(e){return Rr.center.set(0,0,0),Rr.radius=.7071067811865476,Rr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Rr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Dl.x=s.normal.x>0?e.max.x:e.min.x,Dl.y=s.normal.y>0?e.max.y:e.min.y,Dl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Dl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function kb(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function mT(i){let e=new WeakMap;function t(a,c){let l=a.array,d=a.usage,u=l.byteLength,h=i.createBuffer();i.bindBuffer(c,h),i.bufferData(c,l,d),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let d=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,d);else{u.sort((f,v)=>f.start-v.start);let h=0;for(let f=1;f<u.length;f++){let v=u[h],_=u[f];_.start<=v.start+v.count+1?v.count=Math.max(v.count,_.start+_.count-v.start):(++h,u[h]=_)}u.length=h+1;for(let f=0,v=u.length;f<v;f++){let _=u[f];i.bufferSubData(l,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let d=e.get(a);(!d||d.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var od=class i extends Sn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,d=c+1,u=e/a,h=t/c,f=[],v=[],_=[],g=[];for(let p=0;p<d;p++){let w=p*h-o;for(let S=0;S<l;S++){let x=S*u-r;v.push(x,-w,0),_.push(0,0,1),g.push(S/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let w=0;w<a;w++){let S=w+l*p,x=w+l*(p+1),k=w+1+l*(p+1),C=w+1+l*p;f.push(S,x,C),f.push(x,k,C)}this.setIndex(f),this.setAttribute("position",new qt(v,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},gT=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vT=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,_T=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,bT=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yT=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,xT=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,wT=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ST=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ET=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,MT=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,AT=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,TT=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,CT=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,RT=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,IT=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,PT=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,LT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,NT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,DT=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kT=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,OT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,UT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,FT=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,BT=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,zT=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,$T=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,HT=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,VT=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,GT=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,WT=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,qT="gl_FragColor = linearToOutputTexel( gl_FragColor );",jT=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,XT=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,YT=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,KT=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ZT=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,JT=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,QT=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,e1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,t1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,n1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,i1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,s1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,r1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,o1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,a1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,c1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,l1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,d1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,u1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,h1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,f1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,p1=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,m1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,g1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,v1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_1=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,b1=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,y1=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,x1=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,w1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,S1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,E1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,M1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,A1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,T1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,C1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,R1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,I1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,P1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,L1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,D1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,k1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,O1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,U1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,F1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,B1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,z1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,H1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,V1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,G1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,W1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,q1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,j1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,X1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Y1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,K1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Z1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,J1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Q1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,eC=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,tC=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,nC=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,iC=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,sC=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,rC=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,oC=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,aC=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cC=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,lC=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,dC=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uC=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hC=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fC=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,pC=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,mC=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,gC=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_C=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yC=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xC=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,wC=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,SC=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,EC=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,MC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,AC=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,TC=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,CC=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,RC=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,IC=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,PC=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,LC=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,NC=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,DC=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kC=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,OC=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,UC=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,FC=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,BC=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,zC=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$C=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,HC=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,VC=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,GC=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,WC=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qC=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,jC=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,XC=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,lt={alphahash_fragment:gT,alphahash_pars_fragment:vT,alphamap_fragment:_T,alphamap_pars_fragment:bT,alphatest_fragment:yT,alphatest_pars_fragment:xT,aomap_fragment:wT,aomap_pars_fragment:ST,batching_pars_vertex:ET,batching_vertex:MT,begin_vertex:AT,beginnormal_vertex:TT,bsdfs:CT,iridescence_fragment:RT,bumpmap_pars_fragment:IT,clipping_planes_fragment:PT,clipping_planes_pars_fragment:LT,clipping_planes_pars_vertex:NT,clipping_planes_vertex:DT,color_fragment:kT,color_pars_fragment:OT,color_pars_vertex:UT,color_vertex:FT,common:BT,cube_uv_reflection_fragment:zT,defaultnormal_vertex:$T,displacementmap_pars_vertex:HT,displacementmap_vertex:VT,emissivemap_fragment:GT,emissivemap_pars_fragment:WT,colorspace_fragment:qT,colorspace_pars_fragment:jT,envmap_fragment:XT,envmap_common_pars_fragment:YT,envmap_pars_fragment:KT,envmap_pars_vertex:ZT,envmap_physical_pars_fragment:c1,envmap_vertex:JT,fog_vertex:QT,fog_pars_vertex:e1,fog_fragment:t1,fog_pars_fragment:n1,gradientmap_pars_fragment:i1,lightmap_pars_fragment:s1,lights_lambert_fragment:r1,lights_lambert_pars_fragment:o1,lights_pars_begin:a1,lights_toon_fragment:l1,lights_toon_pars_fragment:d1,lights_phong_fragment:u1,lights_phong_pars_fragment:h1,lights_physical_fragment:f1,lights_physical_pars_fragment:p1,lights_fragment_begin:m1,lights_fragment_maps:g1,lights_fragment_end:v1,logdepthbuf_fragment:_1,logdepthbuf_pars_fragment:b1,logdepthbuf_pars_vertex:y1,logdepthbuf_vertex:x1,map_fragment:w1,map_pars_fragment:S1,map_particle_fragment:E1,map_particle_pars_fragment:M1,metalnessmap_fragment:A1,metalnessmap_pars_fragment:T1,morphinstance_vertex:C1,morphcolor_vertex:R1,morphnormal_vertex:I1,morphtarget_pars_vertex:P1,morphtarget_vertex:L1,normal_fragment_begin:N1,normal_fragment_maps:D1,normal_pars_fragment:k1,normal_pars_vertex:O1,normal_vertex:U1,normalmap_pars_fragment:F1,clearcoat_normal_fragment_begin:B1,clearcoat_normal_fragment_maps:z1,clearcoat_pars_fragment:$1,iridescence_pars_fragment:H1,opaque_fragment:V1,packing:G1,premultiplied_alpha_fragment:W1,project_vertex:q1,dithering_fragment:j1,dithering_pars_fragment:X1,roughnessmap_fragment:Y1,roughnessmap_pars_fragment:K1,shadowmap_pars_fragment:Z1,shadowmap_pars_vertex:J1,shadowmap_vertex:Q1,shadowmask_pars_fragment:eC,skinbase_vertex:tC,skinning_pars_vertex:nC,skinning_vertex:iC,skinnormal_vertex:sC,specularmap_fragment:rC,specularmap_pars_fragment:oC,tonemapping_fragment:aC,tonemapping_pars_fragment:cC,transmission_fragment:lC,transmission_pars_fragment:dC,uv_pars_fragment:uC,uv_pars_vertex:hC,uv_vertex:fC,worldpos_vertex:pC,background_vert:mC,background_frag:gC,backgroundCube_vert:vC,backgroundCube_frag:_C,cube_vert:bC,cube_frag:yC,depth_vert:xC,depth_frag:wC,distanceRGBA_vert:SC,distanceRGBA_frag:EC,equirect_vert:MC,equirect_frag:AC,linedashed_vert:TC,linedashed_frag:CC,meshbasic_vert:RC,meshbasic_frag:IC,meshlambert_vert:PC,meshlambert_frag:LC,meshmatcap_vert:NC,meshmatcap_frag:DC,meshnormal_vert:kC,meshnormal_frag:OC,meshphong_vert:UC,meshphong_frag:FC,meshphysical_vert:BC,meshphysical_frag:zC,meshtoon_vert:$C,meshtoon_frag:HC,points_vert:VC,points_frag:GC,shadow_vert:WC,shadow_frag:qC,sprite_vert:jC,sprite_frag:XC},_e={common:{diffuse:{value:new Re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ct},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ct}},envmap:{envMap:{value:null},envMapRotation:{value:new ct},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ct}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ct}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ct},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ct},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ct},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ct}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ct}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ct}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Re(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0},uvTransform:{value:new ct}},sprite:{diffuse:{value:new Re(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ct},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0}}},Wi={basic:{uniforms:Bn([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:lt.meshbasic_vert,fragmentShader:lt.meshbasic_frag},lambert:{uniforms:Bn([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Re(0)}}]),vertexShader:lt.meshlambert_vert,fragmentShader:lt.meshlambert_frag},phong:{uniforms:Bn([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Re(0)},specular:{value:new Re(1118481)},shininess:{value:30}}]),vertexShader:lt.meshphong_vert,fragmentShader:lt.meshphong_frag},standard:{uniforms:Bn([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag},toon:{uniforms:Bn([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Re(0)}}]),vertexShader:lt.meshtoon_vert,fragmentShader:lt.meshtoon_frag},matcap:{uniforms:Bn([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:lt.meshmatcap_vert,fragmentShader:lt.meshmatcap_frag},points:{uniforms:Bn([_e.points,_e.fog]),vertexShader:lt.points_vert,fragmentShader:lt.points_frag},dashed:{uniforms:Bn([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:lt.linedashed_vert,fragmentShader:lt.linedashed_frag},depth:{uniforms:Bn([_e.common,_e.displacementmap]),vertexShader:lt.depth_vert,fragmentShader:lt.depth_frag},normal:{uniforms:Bn([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:lt.meshnormal_vert,fragmentShader:lt.meshnormal_frag},sprite:{uniforms:Bn([_e.sprite,_e.fog]),vertexShader:lt.sprite_vert,fragmentShader:lt.sprite_frag},background:{uniforms:{uvTransform:{value:new ct},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:lt.background_vert,fragmentShader:lt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ct}},vertexShader:lt.backgroundCube_vert,fragmentShader:lt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:lt.cube_vert,fragmentShader:lt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:lt.equirect_vert,fragmentShader:lt.equirect_frag},distanceRGBA:{uniforms:Bn([_e.common,_e.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:lt.distanceRGBA_vert,fragmentShader:lt.distanceRGBA_frag},shadow:{uniforms:Bn([_e.lights,_e.fog,{color:{value:new Re(0)},opacity:{value:1}}]),vertexShader:lt.shadow_vert,fragmentShader:lt.shadow_frag}};Wi.physical={uniforms:Bn([Wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ct},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ct},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ct},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ct},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ct},sheen:{value:0},sheenColor:{value:new Re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ct},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ct},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ct},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ct},attenuationDistance:{value:0},attenuationColor:{value:new Re(0)},specularColor:{value:new Re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ct},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ct},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ct}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag};var kl={r:0,b:0,g:0},Ir=new ji,YC=new st;function KC(i,e,t,n,s,r,o){let a=new Re(0),c=r===!0?0:1,l,d,u=null,h=0,f=null;function v(w){let S=w.isScene===!0?w.background:null;return S&&S.isTexture&&(S=(w.backgroundBlurriness>0?t:e).get(S)),S}function _(w){let S=!1,x=v(w);x===null?p(a,c):x&&x.isColor&&(p(x,1),S=!0);let k=i.xr.getEnvironmentBlendMode();k==="additive"?n.buffers.color.setClear(0,0,0,1,o):k==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(w,S){let x=v(S);x&&(x.isCubeTexture||x.mapping===Dd)?(d===void 0&&(d=new Wt(new jt(1,1,1),new Yi({name:"BackgroundCubeMaterial",uniforms:jo(Wi.backgroundCube.uniforms),vertexShader:Wi.backgroundCube.vertexShader,fragmentShader:Wi.backgroundCube.fragmentShader,side:Yn,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(k,C,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Ir.copy(S.backgroundRotation),Ir.x*=-1,Ir.y*=-1,Ir.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Ir.y*=-1,Ir.z*=-1),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(YC.makeRotationFromEuler(Ir)),d.material.toneMapped=gt.getTransfer(x.colorSpace)!==It,(u!==x||h!==x.version||f!==i.toneMapping)&&(d.material.needsUpdate=!0,u=x,h=x.version,f=i.toneMapping),d.layers.enableAll(),w.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Wt(new od(2,2),new Yi({name:"BackgroundMaterial",uniforms:jo(Wi.background.uniforms),vertexShader:Wi.background.vertexShader,fragmentShader:Wi.background.fragmentShader,side:_i,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=gt.getTransfer(x.colorSpace)!==It,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||h!==x.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=x,h=x.version,f=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function p(w,S){w.getRGB(kl,Db(i)),n.buffers.color.setClear(kl.r,kl.g,kl.b,S,o)}return{getClearColor:function(){return a},setClearColor:function(w,S=1){a.set(w),c=S,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(w){c=w,p(a,c)},render:_,addToRenderList:g}}function ZC(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,o=!1;function a(E,D,V,H,W){let J=!1,Y=u(H,V,D);r!==Y&&(r=Y,l(r.object)),J=f(E,H,V,W),J&&v(E,H,V,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,x(E,D,V,H),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function c(){return i.createVertexArray()}function l(E){return i.bindVertexArray(E)}function d(E){return i.deleteVertexArray(E)}function u(E,D,V){let H=V.wireframe===!0,W=n[E.id];W===void 0&&(W={},n[E.id]=W);let J=W[D.id];J===void 0&&(J={},W[D.id]=J);let Y=J[H];return Y===void 0&&(Y=h(c()),J[H]=Y),Y}function h(E){let D=[],V=[],H=[];for(let W=0;W<t;W++)D[W]=0,V[W]=0,H[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:V,attributeDivisors:H,object:E,attributes:{},index:null}}function f(E,D,V,H){let W=r.attributes,J=D.attributes,Y=0,ae=V.getAttributes();for(let K in ae)if(ae[K].location>=0){let se=W[K],we=J[K];if(we===void 0&&(K==="instanceMatrix"&&E.instanceMatrix&&(we=E.instanceMatrix),K==="instanceColor"&&E.instanceColor&&(we=E.instanceColor)),se===void 0||se.attribute!==we||we&&se.data!==we.data)return!0;Y++}return r.attributesNum!==Y||r.index!==H}function v(E,D,V,H){let W={},J=D.attributes,Y=0,ae=V.getAttributes();for(let K in ae)if(ae[K].location>=0){let se=J[K];se===void 0&&(K==="instanceMatrix"&&E.instanceMatrix&&(se=E.instanceMatrix),K==="instanceColor"&&E.instanceColor&&(se=E.instanceColor));let we={};we.attribute=se,se&&se.data&&(we.data=se.data),W[K]=we,Y++}r.attributes=W,r.attributesNum=Y,r.index=H}function _(){let E=r.newAttributes;for(let D=0,V=E.length;D<V;D++)E[D]=0}function g(E){p(E,0)}function p(E,D){let V=r.newAttributes,H=r.enabledAttributes,W=r.attributeDivisors;V[E]=1,H[E]===0&&(i.enableVertexAttribArray(E),H[E]=1),W[E]!==D&&(i.vertexAttribDivisor(E,D),W[E]=D)}function w(){let E=r.newAttributes,D=r.enabledAttributes;for(let V=0,H=D.length;V<H;V++)D[V]!==E[V]&&(i.disableVertexAttribArray(V),D[V]=0)}function S(E,D,V,H,W,J,Y){Y===!0?i.vertexAttribIPointer(E,D,V,W,J):i.vertexAttribPointer(E,D,V,H,W,J)}function x(E,D,V,H){_();let W=H.attributes,J=V.getAttributes(),Y=D.defaultAttributeValues;for(let ae in J){let K=J[ae];if(K.location>=0){let ie=W[ae];if(ie===void 0&&(ae==="instanceMatrix"&&E.instanceMatrix&&(ie=E.instanceMatrix),ae==="instanceColor"&&E.instanceColor&&(ie=E.instanceColor)),ie!==void 0){let se=ie.normalized,we=ie.itemSize,He=e.get(ie);if(He===void 0)continue;let ht=He.buffer,Q=He.type,oe=He.bytesPerElement,Ae=Q===i.INT||Q===i.UNSIGNED_INT||ie.gpuType===Sp;if(ie.isInterleavedBufferAttribute){let fe=ie.data,Ue=fe.stride,je=ie.offset;if(fe.isInstancedInterleavedBuffer){for(let ze=0;ze<K.locationSize;ze++)p(K.location+ze,fe.meshPerAttribute);E.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let ze=0;ze<K.locationSize;ze++)g(K.location+ze);i.bindBuffer(i.ARRAY_BUFFER,ht);for(let ze=0;ze<K.locationSize;ze++)S(K.location+ze,we/K.locationSize,Q,se,Ue*oe,(je+we/K.locationSize*ze)*oe,Ae)}else{if(ie.isInstancedBufferAttribute){for(let fe=0;fe<K.locationSize;fe++)p(K.location+fe,ie.meshPerAttribute);E.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let fe=0;fe<K.locationSize;fe++)g(K.location+fe);i.bindBuffer(i.ARRAY_BUFFER,ht);for(let fe=0;fe<K.locationSize;fe++)S(K.location+fe,we/K.locationSize,Q,se,we*oe,we/K.locationSize*fe*oe,Ae)}}else if(Y!==void 0){let se=Y[ae];if(se!==void 0)switch(se.length){case 2:i.vertexAttrib2fv(K.location,se);break;case 3:i.vertexAttrib3fv(K.location,se);break;case 4:i.vertexAttrib4fv(K.location,se);break;default:i.vertexAttrib1fv(K.location,se)}}}}w()}function k(){O();for(let E in n){let D=n[E];for(let V in D){let H=D[V];for(let W in H)d(H[W].object),delete H[W];delete D[V]}delete n[E]}}function C(E){if(n[E.id]===void 0)return;let D=n[E.id];for(let V in D){let H=D[V];for(let W in H)d(H[W].object),delete H[W];delete D[V]}delete n[E.id]}function P(E){for(let D in n){let V=n[D];if(V[E.id]===void 0)continue;let H=V[E.id];for(let W in H)d(H[W].object),delete H[W];delete V[E.id]}}function O(){A(),o=!0,r!==s&&(r=s,l(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:O,resetDefaultState:A,dispose:k,releaseStatesOfGeometry:C,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:g,disableUnusedAttributes:w}}function JC(i,e,t){let n;function s(l){n=l}function r(l,d){i.drawArrays(n,l,d),t.update(d,n,1)}function o(l,d,u){u!==0&&(i.drawArraysInstanced(n,l,d,u),t.update(d,n,u))}function a(l,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,d,0,u);let f=0;for(let v=0;v<u;v++)f+=d[v];t.update(f,n,1)}function c(l,d,u,h){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let v=0;v<l.length;v++)o(l[v],d[v],h[v]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,d,0,h,0,u);let v=0;for(let _=0;_<u;_++)v+=d[_]*h[_];t.update(v,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function QC(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(P){return!(P!==vi&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(P){let O=P===lc&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==ps&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==Oi&&!O)}function c(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",d=c(l);d!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);let u=t.logarithmicDepthBuffer===!0,h=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),w=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),k=v>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:h,maxTextures:f,maxVertexTextures:v,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:w,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:k,maxSamples:C}}function eR(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Ni,a=new ct,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,h){let f=u.length!==0||h||n!==0||s;return s=h,n=u.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,h){t=d(u,h,0)},this.setState=function(u,h,f){let v=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!s||v===null||v.length===0||r&&!g)r?d(null):l();else{let w=r?0:n,S=w*4,x=p.clippingState||null;c.value=x,x=d(v,h,S,f);for(let k=0;k!==S;++k)x[k]=t[k];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=w}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(u,h,f,v){let _=u!==null?u.length:0,g=null;if(_!==0){if(g=c.value,v!==!0||g===null){let p=f+_*4,w=h.matrixWorldInverse;a.getNormalMatrix(w),(g===null||g.length<p)&&(g=new Float32Array(p));for(let S=0,x=f;S!==_;++S,x+=4)o.copy(u[S]).applyMatrix4(w,a),o.normal.toArray(g,x),g[x+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}function tR(i){let e=new WeakMap;function t(o,a){return a===mf?o.mapping=zo:a===gf&&(o.mapping=$o),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===mf||a===gf)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new Xf(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Ys=class extends sd{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Do=4,M_=[.125,.215,.35,.446,.526,.582],Dr=20,jh=new Ys,A_=new Re,Xh=null,Yh=0,Kh=0,Zh=!1,Lr=(1+Math.sqrt(5))/2,To=1/Lr,T_=[new U(-Lr,To,0),new U(Lr,To,0),new U(-To,0,Lr),new U(To,0,Lr),new U(0,Lr,-To),new U(0,Lr,To),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)],ad=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){Xh=this._renderer.getRenderTarget(),Yh=this._renderer.getActiveCubeFace(),Kh=this._renderer.getActiveMipmapLevel(),Zh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=I_(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=R_(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Xh,Yh,Kh),this._renderer.xr.enabled=Zh,e.scissorTest=!1,Ol(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===zo||e.mapping===$o?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Xh=this._renderer.getRenderTarget(),Yh=this._renderer.getActiveCubeFace(),Kh=this._renderer.getActiveMipmapLevel(),Zh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Xn,minFilter:Xn,generateMipmaps:!1,type:lc,format:vi,colorSpace:Rn,depthBuffer:!1},s=C_(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=C_(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=nR(r)),this._blurMaterial=iR(r,e,t)}return s}_compileMaterial(e){let t=new Wt(this._lodPlanes[0],e);this._renderer.compile(t,jh)}_sceneToCubeUV(e,t,n,s){let a=new wn(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,h=d.toneMapping;d.getClearColor(A_),d.toneMapping=Xs,d.autoClear=!1;let f=new Xi({name:"PMREM.Background",side:Yn,depthWrite:!1,depthTest:!1}),v=new Wt(new jt,f),_=!1,g=e.background;g?g.isColor&&(f.color.copy(g),e.background=null,_=!0):(f.color.copy(A_),_=!0);for(let p=0;p<6;p++){let w=p%3;w===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):w===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let S=this._cubeSize;Ol(s,w*S,p>2?S:0,S,S),d.setRenderTarget(s),_&&d.render(v,a),d.render(e,a)}v.geometry.dispose(),v.material.dispose(),d.toneMapping=h,d.autoClear=u,e.background=g}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===zo||e.mapping===$o;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=I_()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=R_());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Wt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;Ol(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,jh)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=T_[(s-r-1)%T_.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,u=new Wt(this._lodPlanes[s],l),h=l.uniforms,f=this._sizeLods[n]-1,v=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Dr-1),_=r/v,g=isFinite(r)?1+Math.floor(d*_):Dr;g>Dr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Dr}`);let p=[],w=0;for(let P=0;P<Dr;++P){let O=P/_,A=Math.exp(-O*O/2);p.push(A),P===0?w+=A:P<g&&(w+=2*A)}for(let P=0;P<p.length;P++)p[P]=p[P]/w;h.envMap.value=e.texture,h.samples.value=g,h.weights.value=p,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);let{_lodMax:S}=this;h.dTheta.value=v,h.mipInt.value=S-n;let x=this._sizeLods[s],k=3*x*(s>S-Do?s-S+Do:0),C=4*(this._cubeSize-x);Ol(t,k,C,3*x,2*x),c.setRenderTarget(t),c.render(u,jh)}};function nR(i){let e=[],t=[],n=[],s=i,r=i-Do+1+M_.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-Do?c=M_[o-i+Do-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),d=-l,u=1+l,h=[d,d,u,d,u,u,d,d,u,u,d,u],f=6,v=6,_=3,g=2,p=1,w=new Float32Array(_*v*f),S=new Float32Array(g*v*f),x=new Float32Array(p*v*f);for(let C=0;C<f;C++){let P=C%3*2/3-1,O=C>2?0:-1,A=[P,O,0,P+2/3,O,0,P+2/3,O+1,0,P,O,0,P+2/3,O+1,0,P,O+1,0];w.set(A,_*v*C),S.set(h,g*v*C);let E=[C,C,C,C,C,C];x.set(E,p*v*C)}let k=new Sn;k.setAttribute("position",new an(w,_)),k.setAttribute("uv",new an(S,g)),k.setAttribute("faceIndex",new an(x,p)),e.push(k),s>Do&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function C_(i,e,t){let n=new gs(i,e,t);return n.texture.mapping=Dd,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ol(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function iR(i,e,t){let n=new Float32Array(Dr),s=new U(0,1,0);return new Yi({name:"SphericalGaussianBlur",defines:{n:Dr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Pp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:js,depthTest:!1,depthWrite:!1})}function R_(){return new Yi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Pp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:js,depthTest:!1,depthWrite:!1})}function I_(){return new Yi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Pp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:js,depthTest:!1,depthWrite:!1})}function Pp(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function sR(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===mf||c===gf,d=c===zo||c===$o;if(l||d){let u=e.get(a),h=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==h)return t===null&&(t=new ad(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return l&&f&&f.height>0||d&&f&&s(f)?(t===null&&(t=new ad(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function rR(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Wa("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function oR(i,e,t,n){let s={},r=new WeakMap;function o(u){let h=u.target;h.index!==null&&e.remove(h.index);for(let v in h.attributes)e.remove(h.attributes[v]);for(let v in h.morphAttributes){let _=h.morphAttributes[v];for(let g=0,p=_.length;g<p;g++)e.remove(_[g])}h.removeEventListener("dispose",o),delete s[h.id];let f=r.get(h);f&&(e.remove(f),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function a(u,h){return s[h.id]===!0||(h.addEventListener("dispose",o),s[h.id]=!0,t.memory.geometries++),h}function c(u){let h=u.attributes;for(let v in h)e.update(h[v],i.ARRAY_BUFFER);let f=u.morphAttributes;for(let v in f){let _=f[v];for(let g=0,p=_.length;g<p;g++)e.update(_[g],i.ARRAY_BUFFER)}}function l(u){let h=[],f=u.index,v=u.attributes.position,_=0;if(f!==null){let w=f.array;_=f.version;for(let S=0,x=w.length;S<x;S+=3){let k=w[S+0],C=w[S+1],P=w[S+2];h.push(k,C,C,P,P,k)}}else if(v!==void 0){let w=v.array;_=v.version;for(let S=0,x=w.length/3-1;S<x;S+=3){let k=S+0,C=S+1,P=S+2;h.push(k,C,C,P,P,k)}}else return;let g=new(Lb(h)?id:nd)(h,1);g.version=_;let p=r.get(u);p&&e.remove(p),r.set(u,g)}function d(u){let h=r.get(u);if(h){let f=u.index;f!==null&&h.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:d}}function aR(i,e,t){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function c(h,f){i.drawElements(n,f,r,h*o),t.update(f,n,1)}function l(h,f,v){v!==0&&(i.drawElementsInstanced(n,f,r,h*o,v),t.update(f,n,v))}function d(h,f,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,v);let g=0;for(let p=0;p<v;p++)g+=f[p];t.update(g,n,1)}function u(h,f,v,_){if(v===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<h.length;p++)l(h[p]/o,f[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,h,0,_,0,v);let p=0;for(let w=0;w<v;w++)p+=f[w]*_[w];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=d,this.renderMultiDrawInstances=u}function cR(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function lR(i,e,t){let n=new WeakMap,s=new St;function r(o,a,c){let l=o.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=d!==void 0?d.length:0,h=n.get(a);if(h===void 0||h.count!==u){let A=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",A)};h!==void 0&&h.texture.dispose();let f=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],S=0;f===!0&&(S=1),v===!0&&(S=2),_===!0&&(S=3);let x=a.attributes.position.count*S,k=1;x>e.maxTextureSize&&(k=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let C=new Float32Array(x*k*4*u),P=new td(C,x,k,u);P.type=Oi,P.needsUpdate=!0;let O=S*4;for(let E=0;E<u;E++){let D=g[E],V=p[E],H=w[E],W=x*k*4*E;for(let J=0;J<D.count;J++){let Y=J*O;f===!0&&(s.fromBufferAttribute(D,J),C[W+Y+0]=s.x,C[W+Y+1]=s.y,C[W+Y+2]=s.z,C[W+Y+3]=0),v===!0&&(s.fromBufferAttribute(V,J),C[W+Y+4]=s.x,C[W+Y+5]=s.y,C[W+Y+6]=s.z,C[W+Y+7]=0),_===!0&&(s.fromBufferAttribute(H,J),C[W+Y+8]=s.x,C[W+Y+9]=s.y,C[W+Y+10]=s.z,C[W+Y+11]=H.itemSize===4?s.w:1)}}h={count:u,texture:P,size:new Be(x,k)},n.set(a,h),a.addEventListener("dispose",A)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<l.length;_++)f+=l[_];let v=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function dR(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,d=c.geometry,u=e.get(c,d);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let h=c.skeleton;s.get(h)!==l&&(h.update(),s.set(h,l))}return u}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var cd=class extends gn{constructor(e,t,n,s,r,o,a,c,l,d=Oo){if(d!==Oo&&d!==Vo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===Oo&&(n=Or),n===void 0&&d===Vo&&(n=Ho),super(null,s,r,o,a,c,d,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Cn,this.minFilter=c!==void 0?c:Cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ob=new gn,P_=new cd(1,1),Ub=new td,Fb=new qf,Bb=new rd,L_=[],N_=[],D_=new Float32Array(16),k_=new Float32Array(9),O_=new Float32Array(4);function Zo(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=L_[s];if(r===void 0&&(r=new Float32Array(s),L_[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function cn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function ln(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Fd(i,e){let t=N_[e];t===void 0&&(t=new Int32Array(e),N_[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function uR(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function hR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2fv(this.addr,e),ln(t,e)}}function fR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(cn(t,e))return;i.uniform3fv(this.addr,e),ln(t,e)}}function pR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4fv(this.addr,e),ln(t,e)}}function mR(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),ln(t,e)}else{if(cn(t,n))return;O_.set(n),i.uniformMatrix2fv(this.addr,!1,O_),ln(t,n)}}function gR(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),ln(t,e)}else{if(cn(t,n))return;k_.set(n),i.uniformMatrix3fv(this.addr,!1,k_),ln(t,n)}}function vR(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),ln(t,e)}else{if(cn(t,n))return;D_.set(n),i.uniformMatrix4fv(this.addr,!1,D_),ln(t,n)}}function _R(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function bR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2iv(this.addr,e),ln(t,e)}}function yR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;i.uniform3iv(this.addr,e),ln(t,e)}}function xR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4iv(this.addr,e),ln(t,e)}}function wR(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function SR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2uiv(this.addr,e),ln(t,e)}}function ER(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;i.uniform3uiv(this.addr,e),ln(t,e)}}function MR(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4uiv(this.addr,e),ln(t,e)}}function AR(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(P_.compareFunction=Pb,r=P_):r=Ob,t.setTexture2D(e||r,s)}function TR(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Fb,s)}function CR(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Bb,s)}function RR(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Ub,s)}function IR(i){switch(i){case 5126:return uR;case 35664:return hR;case 35665:return fR;case 35666:return pR;case 35674:return mR;case 35675:return gR;case 35676:return vR;case 5124:case 35670:return _R;case 35667:case 35671:return bR;case 35668:case 35672:return yR;case 35669:case 35673:return xR;case 5125:return wR;case 36294:return SR;case 36295:return ER;case 36296:return MR;case 35678:case 36198:case 36298:case 36306:case 35682:return AR;case 35679:case 36299:case 36307:return TR;case 35680:case 36300:case 36308:case 36293:return CR;case 36289:case 36303:case 36311:case 36292:return RR}}function PR(i,e){i.uniform1fv(this.addr,e)}function LR(i,e){let t=Zo(e,this.size,2);i.uniform2fv(this.addr,t)}function NR(i,e){let t=Zo(e,this.size,3);i.uniform3fv(this.addr,t)}function DR(i,e){let t=Zo(e,this.size,4);i.uniform4fv(this.addr,t)}function kR(i,e){let t=Zo(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function OR(i,e){let t=Zo(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function UR(i,e){let t=Zo(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function FR(i,e){i.uniform1iv(this.addr,e)}function BR(i,e){i.uniform2iv(this.addr,e)}function zR(i,e){i.uniform3iv(this.addr,e)}function $R(i,e){i.uniform4iv(this.addr,e)}function HR(i,e){i.uniform1uiv(this.addr,e)}function VR(i,e){i.uniform2uiv(this.addr,e)}function GR(i,e){i.uniform3uiv(this.addr,e)}function WR(i,e){i.uniform4uiv(this.addr,e)}function qR(i,e,t){let n=this.cache,s=e.length,r=Fd(t,s);cn(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Ob,r[o])}function jR(i,e,t){let n=this.cache,s=e.length,r=Fd(t,s);cn(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Fb,r[o])}function XR(i,e,t){let n=this.cache,s=e.length,r=Fd(t,s);cn(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Bb,r[o])}function YR(i,e,t){let n=this.cache,s=e.length,r=Fd(t,s);cn(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Ub,r[o])}function KR(i){switch(i){case 5126:return PR;case 35664:return LR;case 35665:return NR;case 35666:return DR;case 35674:return kR;case 35675:return OR;case 35676:return UR;case 5124:case 35670:return FR;case 35667:case 35671:return BR;case 35668:case 35672:return zR;case 35669:case 35673:return $R;case 5125:return HR;case 36294:return VR;case 36295:return GR;case 36296:return WR;case 35678:case 36198:case 36298:case 36306:case 35682:return qR;case 35679:case 36299:case 36307:return jR;case 35680:case 36300:case 36308:case 36293:return XR;case 36289:case 36303:case 36311:case 36292:return YR}}var Yf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=IR(t.type)}},Kf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=KR(t.type)}},Zf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Jh=/(\w+)(\])?(\[|\.)?/g;function U_(i,e){i.seq.push(e),i.map[e.id]=e}function ZR(i,e,t){let n=i.name,s=n.length;for(Jh.lastIndex=0;;){let r=Jh.exec(n),o=Jh.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){U_(t,l===void 0?new Yf(a,i,e):new Kf(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Zf(a),U_(t,u)),t=u}}}var Fo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);ZR(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function F_(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var JR=37297,QR=0;function eI(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var B_=new ct;function tI(i){gt._getMatrix(B_,gt.workingColorSpace,i);let e=`mat3( ${B_.elements.map(t=>t.toFixed(4))} )`;switch(gt.getTransfer(i)){case Od:return[e,"LinearTransferOETF"];case It:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function z_(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+eI(i.getShaderSource(e),o)}else return s}function nI(i,e){let t=tI(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function iI(i,e){let t;switch(e){case fA:t="Linear";break;case pA:t="Reinhard";break;case mA:t="Cineon";break;case xp:t="ACESFilmic";break;case vA:t="AgX";break;case _A:t="Neutral";break;case gA:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ul=new U;function sI(){gt.getLuminanceCoefficients(Ul);let i=Ul.x.toFixed(4),e=Ul.y.toFixed(4),t=Ul.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function rI(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(qa).join(`
`)}function oI(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function aI(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function qa(i){return i!==""}function $_(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function H_(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cI=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jf(i){return i.replace(cI,dI)}var lI=new Map;function dI(i,e){let t=lt[e];if(t===void 0){let n=lI.get(e);if(n!==void 0)t=lt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Jf(t)}var uI=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function V_(i){return i.replace(uI,hI)}function hI(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function G_(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function fI(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===vb?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===yp?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ds&&(e="SHADOWMAP_TYPE_VSM"),e}function pI(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case zo:case $o:e="ENVMAP_TYPE_CUBE";break;case Dd:e="ENVMAP_TYPE_CUBE_UV";break}return e}function mI(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case $o:e="ENVMAP_MODE_REFRACTION";break}return e}function gI(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case _b:e="ENVMAP_BLENDING_MULTIPLY";break;case uA:e="ENVMAP_BLENDING_MIX";break;case hA:e="ENVMAP_BLENDING_ADD";break}return e}function vI(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function _I(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=fI(t),l=pI(t),d=mI(t),u=gI(t),h=vI(t),f=rI(t),v=oI(r),_=s.createProgram(),g,p,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(qa).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(qa).join(`
`),p.length>0&&(p+=`
`)):(g=[G_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(qa).join(`
`),p=[G_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+u:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Xs?"#define TONE_MAPPING":"",t.toneMapping!==Xs?lt.tonemapping_pars_fragment:"",t.toneMapping!==Xs?iI("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",lt.colorspace_pars_fragment,nI("linearToOutputTexel",t.outputColorSpace),sI(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(qa).join(`
`)),o=Jf(o),o=$_(o,t),o=H_(o,t),a=Jf(a),a=$_(a,t),a=H_(a,t),o=V_(o),a=V_(a),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",t.glslVersion===i_?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===i_?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let S=w+g+o,x=w+p+a,k=F_(s,s.VERTEX_SHADER,S),C=F_(s,s.FRAGMENT_SHADER,x);s.attachShader(_,k),s.attachShader(_,C),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(D){if(i.debug.checkShaderErrors){let V=s.getProgramInfoLog(_).trim(),H=s.getShaderInfoLog(k).trim(),W=s.getShaderInfoLog(C).trim(),J=!0,Y=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,k,C);else{let ae=z_(s,k,"vertex"),K=z_(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+V+`
`+ae+`
`+K)}else V!==""?console.warn("THREE.WebGLProgram: Program Info Log:",V):(H===""||W==="")&&(Y=!1);Y&&(D.diagnostics={runnable:J,programLog:V,vertexShader:{log:H,prefix:g},fragmentShader:{log:W,prefix:p}})}s.deleteShader(k),s.deleteShader(C),O=new Fo(s,_),A=aI(s,_)}let O;this.getUniforms=function(){return O===void 0&&P(this),O};let A;this.getAttributes=function(){return A===void 0&&P(this),A};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(_,JR)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=QR++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=k,this.fragmentShader=C,this}var bI=0,Qf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ep(e),t.set(e,n)),n}},ep=class{constructor(e){this.id=bI++,this.code=e,this.usedTimes=0}};function yI(i,e,t,n,s,r,o){let a=new ec,c=new Qf,l=new Set,d=[],u=s.logarithmicDepthBuffer,h=s.vertexTextures,f=s.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(A){return l.add(A),A===0?"uv":`uv${A}`}function g(A,E,D,V,H){let W=V.fog,J=H.geometry,Y=A.isMeshStandardMaterial?V.environment:null,ae=(A.isMeshStandardMaterial?t:e).get(A.envMap||Y),K=ae&&ae.mapping===Dd?ae.image.height:null,ie=v[A.type];A.precision!==null&&(f=s.getMaxPrecision(A.precision),f!==A.precision&&console.warn("THREE.WebGLProgram.getParameters:",A.precision,"not supported, using",f,"instead."));let se=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,we=se!==void 0?se.length:0,He=0;J.morphAttributes.position!==void 0&&(He=1),J.morphAttributes.normal!==void 0&&(He=2),J.morphAttributes.color!==void 0&&(He=3);let ht,Q,oe,Ae;if(ie){let wt=Wi[ie];ht=wt.vertexShader,Q=wt.fragmentShader}else ht=A.vertexShader,Q=A.fragmentShader,c.update(A),oe=c.getVertexShaderID(A),Ae=c.getFragmentShaderID(A);let fe=i.getRenderTarget(),Ue=i.state.buffers.depth.getReversed(),je=H.isInstancedMesh===!0,ze=H.isBatchedMesh===!0,rt=!!A.map,ft=!!A.matcap,Lt=!!ae,B=!!A.aoMap,vn=!!A.lightMap,dt=!!A.bumpMap,et=!!A.normalMap,$e=!!A.displacementMap,Mt=!!A.emissiveMap,Pe=!!A.metalnessMap,L=!!A.roughnessMap,M=A.anisotropy>0,G=A.clearcoat>0,ne=A.dispersion>0,ce=A.iridescence>0,te=A.sheen>0,Le=A.transmission>0,ge=M&&!!A.anisotropyMap,Ee=G&&!!A.clearcoatMap,Fe=G&&!!A.clearcoatNormalMap,he=G&&!!A.clearcoatRoughnessMap,Te=ce&&!!A.iridescenceMap,qe=ce&&!!A.iridescenceThicknessMap,Ke=te&&!!A.sheenColorMap,Ce=te&&!!A.sheenRoughnessMap,mt=!!A.specularMap,ot=!!A.specularColorMap,Et=!!A.specularIntensityMap,F=Le&&!!A.transmissionMap,be=Le&&!!A.thicknessMap,Z=!!A.gradientMap,re=!!A.alphaMap,Se=A.alphaTest>0,ye=!!A.alphaHash,We=!!A.extensions,Ut=Xs;A.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(Ut=i.toneMapping);let Ht={shaderID:ie,shaderType:A.type,shaderName:A.name,vertexShader:ht,fragmentShader:Q,defines:A.defines,customVertexShaderID:oe,customFragmentShaderID:Ae,isRawShaderMaterial:A.isRawShaderMaterial===!0,glslVersion:A.glslVersion,precision:f,batching:ze,batchingColor:ze&&H._colorsTexture!==null,instancing:je,instancingColor:je&&H.instanceColor!==null,instancingMorph:je&&H.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:fe===null?i.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:Rn,alphaToCoverage:!!A.alphaToCoverage,map:rt,matcap:ft,envMap:Lt,envMapMode:Lt&&ae.mapping,envMapCubeUVHeight:K,aoMap:B,lightMap:vn,bumpMap:dt,normalMap:et,displacementMap:h&&$e,emissiveMap:Mt,normalMapObjectSpace:et&&A.normalMapType===SA,normalMapTangentSpace:et&&A.normalMapType===Ib,metalnessMap:Pe,roughnessMap:L,anisotropy:M,anisotropyMap:ge,clearcoat:G,clearcoatMap:Ee,clearcoatNormalMap:Fe,clearcoatRoughnessMap:he,dispersion:ne,iridescence:ce,iridescenceMap:Te,iridescenceThicknessMap:qe,sheen:te,sheenColorMap:Ke,sheenRoughnessMap:Ce,specularMap:mt,specularColorMap:ot,specularIntensityMap:Et,transmission:Le,transmissionMap:F,thicknessMap:be,gradientMap:Z,opaque:A.transparent===!1&&A.blending===ko&&A.alphaToCoverage===!1,alphaMap:re,alphaTest:Se,alphaHash:ye,combine:A.combine,mapUv:rt&&_(A.map.channel),aoMapUv:B&&_(A.aoMap.channel),lightMapUv:vn&&_(A.lightMap.channel),bumpMapUv:dt&&_(A.bumpMap.channel),normalMapUv:et&&_(A.normalMap.channel),displacementMapUv:$e&&_(A.displacementMap.channel),emissiveMapUv:Mt&&_(A.emissiveMap.channel),metalnessMapUv:Pe&&_(A.metalnessMap.channel),roughnessMapUv:L&&_(A.roughnessMap.channel),anisotropyMapUv:ge&&_(A.anisotropyMap.channel),clearcoatMapUv:Ee&&_(A.clearcoatMap.channel),clearcoatNormalMapUv:Fe&&_(A.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&_(A.clearcoatRoughnessMap.channel),iridescenceMapUv:Te&&_(A.iridescenceMap.channel),iridescenceThicknessMapUv:qe&&_(A.iridescenceThicknessMap.channel),sheenColorMapUv:Ke&&_(A.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&_(A.sheenRoughnessMap.channel),specularMapUv:mt&&_(A.specularMap.channel),specularColorMapUv:ot&&_(A.specularColorMap.channel),specularIntensityMapUv:Et&&_(A.specularIntensityMap.channel),transmissionMapUv:F&&_(A.transmissionMap.channel),thicknessMapUv:be&&_(A.thicknessMap.channel),alphaMapUv:re&&_(A.alphaMap.channel),vertexTangents:!!J.attributes.tangent&&(et||M),vertexColors:A.vertexColors,vertexAlphas:A.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!J.attributes.uv&&(rt||re),fog:!!W,useFog:A.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:A.flatShading===!0,sizeAttenuation:A.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ue,skinning:H.isSkinnedMesh===!0,morphTargets:J.morphAttributes.position!==void 0,morphNormals:J.morphAttributes.normal!==void 0,morphColors:J.morphAttributes.color!==void 0,morphTargetsCount:we,morphTextureStride:He,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:A.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ut,decodeVideoTexture:rt&&A.map.isVideoTexture===!0&&gt.getTransfer(A.map.colorSpace)===It,decodeVideoTextureEmissive:Mt&&A.emissiveMap.isVideoTexture===!0&&gt.getTransfer(A.emissiveMap.colorSpace)===It,premultipliedAlpha:A.premultipliedAlpha,doubleSided:A.side===Di,flipSided:A.side===Yn,useDepthPacking:A.depthPacking>=0,depthPacking:A.depthPacking||0,index0AttributeName:A.index0AttributeName,extensionClipCullDistance:We&&A.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(We&&A.extensions.multiDraw===!0||ze)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:A.customProgramCacheKey()};return Ht.vertexUv1s=l.has(1),Ht.vertexUv2s=l.has(2),Ht.vertexUv3s=l.has(3),l.clear(),Ht}function p(A){let E=[];if(A.shaderID?E.push(A.shaderID):(E.push(A.customVertexShaderID),E.push(A.customFragmentShaderID)),A.defines!==void 0)for(let D in A.defines)E.push(D),E.push(A.defines[D]);return A.isRawShaderMaterial===!1&&(w(E,A),S(E,A),E.push(i.outputColorSpace)),E.push(A.customProgramCacheKey),E.join()}function w(A,E){A.push(E.precision),A.push(E.outputColorSpace),A.push(E.envMapMode),A.push(E.envMapCubeUVHeight),A.push(E.mapUv),A.push(E.alphaMapUv),A.push(E.lightMapUv),A.push(E.aoMapUv),A.push(E.bumpMapUv),A.push(E.normalMapUv),A.push(E.displacementMapUv),A.push(E.emissiveMapUv),A.push(E.metalnessMapUv),A.push(E.roughnessMapUv),A.push(E.anisotropyMapUv),A.push(E.clearcoatMapUv),A.push(E.clearcoatNormalMapUv),A.push(E.clearcoatRoughnessMapUv),A.push(E.iridescenceMapUv),A.push(E.iridescenceThicknessMapUv),A.push(E.sheenColorMapUv),A.push(E.sheenRoughnessMapUv),A.push(E.specularMapUv),A.push(E.specularColorMapUv),A.push(E.specularIntensityMapUv),A.push(E.transmissionMapUv),A.push(E.thicknessMapUv),A.push(E.combine),A.push(E.fogExp2),A.push(E.sizeAttenuation),A.push(E.morphTargetsCount),A.push(E.morphAttributeCount),A.push(E.numDirLights),A.push(E.numPointLights),A.push(E.numSpotLights),A.push(E.numSpotLightMaps),A.push(E.numHemiLights),A.push(E.numRectAreaLights),A.push(E.numDirLightShadows),A.push(E.numPointLightShadows),A.push(E.numSpotLightShadows),A.push(E.numSpotLightShadowsWithMaps),A.push(E.numLightProbes),A.push(E.shadowMapType),A.push(E.toneMapping),A.push(E.numClippingPlanes),A.push(E.numClipIntersection),A.push(E.depthPacking)}function S(A,E){a.disableAll(),E.supportsVertexTextures&&a.enable(0),E.instancing&&a.enable(1),E.instancingColor&&a.enable(2),E.instancingMorph&&a.enable(3),E.matcap&&a.enable(4),E.envMap&&a.enable(5),E.normalMapObjectSpace&&a.enable(6),E.normalMapTangentSpace&&a.enable(7),E.clearcoat&&a.enable(8),E.iridescence&&a.enable(9),E.alphaTest&&a.enable(10),E.vertexColors&&a.enable(11),E.vertexAlphas&&a.enable(12),E.vertexUv1s&&a.enable(13),E.vertexUv2s&&a.enable(14),E.vertexUv3s&&a.enable(15),E.vertexTangents&&a.enable(16),E.anisotropy&&a.enable(17),E.alphaHash&&a.enable(18),E.batching&&a.enable(19),E.dispersion&&a.enable(20),E.batchingColor&&a.enable(21),A.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reverseDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),A.push(a.mask)}function x(A){let E=v[A.type],D;if(E){let V=Wi[E];D=dT.clone(V.uniforms)}else D=A.uniforms;return D}function k(A,E){let D;for(let V=0,H=d.length;V<H;V++){let W=d[V];if(W.cacheKey===E){D=W,++D.usedTimes;break}}return D===void 0&&(D=new _I(i,E,A,r),d.push(D)),D}function C(A){if(--A.usedTimes===0){let E=d.indexOf(A);d[E]=d[d.length-1],d.pop(),A.destroy()}}function P(A){c.remove(A)}function O(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:k,releaseProgram:C,releaseShaderCache:P,programs:d,dispose:O}}function xI(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function wI(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function W_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function q_(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,h,f,v,_,g){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:h,material:f,groupOrder:v,renderOrder:u.renderOrder,z:_,group:g},i[e]=p):(p.id=u.id,p.object=u,p.geometry=h,p.material=f,p.groupOrder=v,p.renderOrder=u.renderOrder,p.z=_,p.group=g),e++,p}function a(u,h,f,v,_,g){let p=o(u,h,f,v,_,g);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(u,h,f,v,_,g){let p=o(u,h,f,v,_,g);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,h){t.length>1&&t.sort(u||wI),n.length>1&&n.sort(h||W_),s.length>1&&s.sort(h||W_)}function d(){for(let u=e,h=i.length;u<h;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function SI(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new q_,i.set(n,[o])):s>=r.length?(o=new q_,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function EI(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new U,color:new Re};break;case"SpotLight":t={position:new U,direction:new U,color:new Re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new Re,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new Re,groundColor:new Re};break;case"RectAreaLight":t={color:new Re,position:new U,halfWidth:new U,halfHeight:new U};break}return i[e.id]=t,t}}}function MI(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var AI=0;function TI(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function CI(i){let e=new EI,t=MI(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new U);let s=new U,r=new st,o=new st;function a(l){let d=0,u=0,h=0;for(let A=0;A<9;A++)n.probe[A].set(0,0,0);let f=0,v=0,_=0,g=0,p=0,w=0,S=0,x=0,k=0,C=0,P=0;l.sort(TI);for(let A=0,E=l.length;A<E;A++){let D=l[A],V=D.color,H=D.intensity,W=D.distance,J=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)d+=V.r*H,u+=V.g*H,h+=V.b*H;else if(D.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(D.sh.coefficients[Y],H);P++}else if(D.isDirectionalLight){let Y=e.get(D);if(Y.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let ae=D.shadow,K=t.get(D);K.shadowIntensity=ae.intensity,K.shadowBias=ae.bias,K.shadowNormalBias=ae.normalBias,K.shadowRadius=ae.radius,K.shadowMapSize=ae.mapSize,n.directionalShadow[f]=K,n.directionalShadowMap[f]=J,n.directionalShadowMatrix[f]=D.shadow.matrix,w++}n.directional[f]=Y,f++}else if(D.isSpotLight){let Y=e.get(D);Y.position.setFromMatrixPosition(D.matrixWorld),Y.color.copy(V).multiplyScalar(H),Y.distance=W,Y.coneCos=Math.cos(D.angle),Y.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),Y.decay=D.decay,n.spot[_]=Y;let ae=D.shadow;if(D.map&&(n.spotLightMap[k]=D.map,k++,ae.updateMatrices(D),D.castShadow&&C++),n.spotLightMatrix[_]=ae.matrix,D.castShadow){let K=t.get(D);K.shadowIntensity=ae.intensity,K.shadowBias=ae.bias,K.shadowNormalBias=ae.normalBias,K.shadowRadius=ae.radius,K.shadowMapSize=ae.mapSize,n.spotShadow[_]=K,n.spotShadowMap[_]=J,x++}_++}else if(D.isRectAreaLight){let Y=e.get(D);Y.color.copy(V).multiplyScalar(H),Y.halfWidth.set(D.width*.5,0,0),Y.halfHeight.set(0,D.height*.5,0),n.rectArea[g]=Y,g++}else if(D.isPointLight){let Y=e.get(D);if(Y.color.copy(D.color).multiplyScalar(D.intensity),Y.distance=D.distance,Y.decay=D.decay,D.castShadow){let ae=D.shadow,K=t.get(D);K.shadowIntensity=ae.intensity,K.shadowBias=ae.bias,K.shadowNormalBias=ae.normalBias,K.shadowRadius=ae.radius,K.shadowMapSize=ae.mapSize,K.shadowCameraNear=ae.camera.near,K.shadowCameraFar=ae.camera.far,n.pointShadow[v]=K,n.pointShadowMap[v]=J,n.pointShadowMatrix[v]=D.shadow.matrix,S++}n.point[v]=Y,v++}else if(D.isHemisphereLight){let Y=e.get(D);Y.skyColor.copy(D.color).multiplyScalar(H),Y.groundColor.copy(D.groundColor).multiplyScalar(H),n.hemi[p]=Y,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=u,n.ambient[2]=h;let O=n.hash;(O.directionalLength!==f||O.pointLength!==v||O.spotLength!==_||O.rectAreaLength!==g||O.hemiLength!==p||O.numDirectionalShadows!==w||O.numPointShadows!==S||O.numSpotShadows!==x||O.numSpotMaps!==k||O.numLightProbes!==P)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=v,n.hemi.length=p,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=w,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=x+k-C,n.spotLightMap.length=k,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=P,O.directionalLength=f,O.pointLength=v,O.spotLength=_,O.rectAreaLength=g,O.hemiLength=p,O.numDirectionalShadows=w,O.numPointShadows=S,O.numSpotShadows=x,O.numSpotMaps=k,O.numLightProbes=P,n.version=AI++)}function c(l,d){let u=0,h=0,f=0,v=0,_=0,g=d.matrixWorldInverse;for(let p=0,w=l.length;p<w;p++){let S=l[p];if(S.isDirectionalLight){let x=n.directional[u];x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),u++}else if(S.isSpotLight){let x=n.spot[f];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),f++}else if(S.isRectAreaLight){let x=n.rectArea[v];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),o.identity(),r.copy(S.matrixWorld),r.premultiply(g),o.extractRotation(r),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),v++}else if(S.isPointLight){let x=n.point[h];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),h++}else if(S.isHemisphereLight){let x=n.hemi[_];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:n}}function j_(i){let e=new CI(i),t=[],n=[];function s(d){l.camera=d,t.length=0,n.length=0}function r(d){t.push(d)}function o(d){n.push(d)}function a(){e.setup(t)}function c(d){e.setupView(t,d)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function RI(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new j_(i),e.set(s,[a])):r>=o.length?(a=new j_(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var tp=class extends Jn{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=xA,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},np=class extends Jn{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},II=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,PI=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function LI(i,e,t){let n=new tc,s=new Be,r=new Be,o=new St,a=new tp({depthPacking:wA}),c=new np,l={},d=t.maxTextureSize,u={[_i]:Yn,[Yn]:_i,[Di]:Di},h=new Yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:II,fragmentShader:PI}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let v=new Sn;v.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Wt(v,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vb;let p=this.type;this.render=function(C,P,O){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;let A=i.getRenderTarget(),E=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),V=i.state;V.setBlending(js),V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);let H=p!==ds&&this.type===ds,W=p===ds&&this.type!==ds;for(let J=0,Y=C.length;J<Y;J++){let ae=C[J],K=ae.shadow;if(K===void 0){console.warn("THREE.WebGLShadowMap:",ae,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);let ie=K.getFrameExtents();if(s.multiply(ie),r.copy(K.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/ie.x),s.x=r.x*ie.x,K.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/ie.y),s.y=r.y*ie.y,K.mapSize.y=r.y)),K.map===null||H===!0||W===!0){let we=this.type!==ds?{minFilter:Cn,magFilter:Cn}:{};K.map!==null&&K.map.dispose(),K.map=new gs(s.x,s.y,we),K.map.texture.name=ae.name+".shadowMap",K.camera.updateProjectionMatrix()}i.setRenderTarget(K.map),i.clear();let se=K.getViewportCount();for(let we=0;we<se;we++){let He=K.getViewport(we);o.set(r.x*He.x,r.y*He.y,r.x*He.z,r.y*He.w),V.viewport(o),K.updateMatrices(ae,we),n=K.getFrustum(),x(P,O,K.camera,ae,this.type)}K.isPointLightShadow!==!0&&this.type===ds&&w(K,O),K.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(A,E,D)};function w(C,P){let O=e.update(_);h.defines.VSM_SAMPLES!==C.blurSamples&&(h.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new gs(s.x,s.y)),h.uniforms.shadow_pass.value=C.map.texture,h.uniforms.resolution.value=C.mapSize,h.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(P,null,O,h,_,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(P,null,O,f,_,null)}function S(C,P,O,A){let E=null,D=O.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(D!==void 0)E=D;else if(E=O.isPointLight===!0?c:a,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let V=E.uuid,H=P.uuid,W=l[V];W===void 0&&(W={},l[V]=W);let J=W[H];J===void 0&&(J=E.clone(),W[H]=J,P.addEventListener("dispose",k)),E=J}if(E.visible=P.visible,E.wireframe=P.wireframe,A===ds?E.side=P.shadowSide!==null?P.shadowSide:P.side:E.side=P.shadowSide!==null?P.shadowSide:u[P.side],E.alphaMap=P.alphaMap,E.alphaTest=P.alphaTest,E.map=P.map,E.clipShadows=P.clipShadows,E.clippingPlanes=P.clippingPlanes,E.clipIntersection=P.clipIntersection,E.displacementMap=P.displacementMap,E.displacementScale=P.displacementScale,E.displacementBias=P.displacementBias,E.wireframeLinewidth=P.wireframeLinewidth,E.linewidth=P.linewidth,O.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let V=i.properties.get(E);V.light=O}return E}function x(C,P,O,A,E){if(C.visible===!1)return;if(C.layers.test(P.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&E===ds)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,C.matrixWorld);let H=e.update(C),W=C.material;if(Array.isArray(W)){let J=H.groups;for(let Y=0,ae=J.length;Y<ae;Y++){let K=J[Y],ie=W[K.materialIndex];if(ie&&ie.visible){let se=S(C,ie,A,E);C.onBeforeShadow(i,C,P,O,H,se,K),i.renderBufferDirect(O,null,H,se,C,K),C.onAfterShadow(i,C,P,O,H,se,K)}}}else if(W.visible){let J=S(C,W,A,E);C.onBeforeShadow(i,C,P,O,H,J,null),i.renderBufferDirect(O,null,H,J,C,null),C.onAfterShadow(i,C,P,O,H,J,null)}}let V=C.children;for(let H=0,W=V.length;H<W;H++)x(V[H],P,O,A,E)}function k(C){C.target.removeEventListener("dispose",k);for(let O in l){let A=l[O],E=C.target.uuid;E in A&&(A[E].dispose(),delete A[E])}}}var NI={[cf]:lf,[df]:ff,[uf]:pf,[Bo]:hf,[lf]:cf,[ff]:df,[pf]:uf,[hf]:Bo};function DI(i,e){function t(){let F=!1,be=new St,Z=null,re=new St(0,0,0,0);return{setMask:function(Se){Z!==Se&&!F&&(i.colorMask(Se,Se,Se,Se),Z=Se)},setLocked:function(Se){F=Se},setClear:function(Se,ye,We,Ut,Ht){Ht===!0&&(Se*=Ut,ye*=Ut,We*=Ut),be.set(Se,ye,We,Ut),re.equals(be)===!1&&(i.clearColor(Se,ye,We,Ut),re.copy(be))},reset:function(){F=!1,Z=null,re.set(-1,0,0,0)}}}function n(){let F=!1,be=!1,Z=null,re=null,Se=null;return{setReversed:function(ye){if(be!==ye){let We=e.get("EXT_clip_control");be?We.clipControlEXT(We.LOWER_LEFT_EXT,We.ZERO_TO_ONE_EXT):We.clipControlEXT(We.LOWER_LEFT_EXT,We.NEGATIVE_ONE_TO_ONE_EXT);let Ut=Se;Se=null,this.setClear(Ut)}be=ye},getReversed:function(){return be},setTest:function(ye){ye?fe(i.DEPTH_TEST):Ue(i.DEPTH_TEST)},setMask:function(ye){Z!==ye&&!F&&(i.depthMask(ye),Z=ye)},setFunc:function(ye){if(be&&(ye=NI[ye]),re!==ye){switch(ye){case cf:i.depthFunc(i.NEVER);break;case lf:i.depthFunc(i.ALWAYS);break;case df:i.depthFunc(i.LESS);break;case Bo:i.depthFunc(i.LEQUAL);break;case uf:i.depthFunc(i.EQUAL);break;case hf:i.depthFunc(i.GEQUAL);break;case ff:i.depthFunc(i.GREATER);break;case pf:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}re=ye}},setLocked:function(ye){F=ye},setClear:function(ye){Se!==ye&&(be&&(ye=1-ye),i.clearDepth(ye),Se=ye)},reset:function(){F=!1,Z=null,re=null,Se=null,be=!1}}}function s(){let F=!1,be=null,Z=null,re=null,Se=null,ye=null,We=null,Ut=null,Ht=null;return{setTest:function(wt){F||(wt?fe(i.STENCIL_TEST):Ue(i.STENCIL_TEST))},setMask:function(wt){be!==wt&&!F&&(i.stencilMask(wt),be=wt)},setFunc:function(wt,zn,ci){(Z!==wt||re!==zn||Se!==ci)&&(i.stencilFunc(wt,zn,ci),Z=wt,re=zn,Se=ci)},setOp:function(wt,zn,ci){(ye!==wt||We!==zn||Ut!==ci)&&(i.stencilOp(wt,zn,ci),ye=wt,We=zn,Ut=ci)},setLocked:function(wt){F=wt},setClear:function(wt){Ht!==wt&&(i.clearStencil(wt),Ht=wt)},reset:function(){F=!1,be=null,Z=null,re=null,Se=null,ye=null,We=null,Ut=null,Ht=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,d={},u={},h=new WeakMap,f=[],v=null,_=!1,g=null,p=null,w=null,S=null,x=null,k=null,C=null,P=new Re(0,0,0),O=0,A=!1,E=null,D=null,V=null,H=null,W=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,ae=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(ae=parseFloat(/^WebGL (\d)/.exec(K)[1]),Y=ae>=1):K.indexOf("OpenGL ES")!==-1&&(ae=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),Y=ae>=2);let ie=null,se={},we=i.getParameter(i.SCISSOR_BOX),He=i.getParameter(i.VIEWPORT),ht=new St().fromArray(we),Q=new St().fromArray(He);function oe(F,be,Z,re){let Se=new Uint8Array(4),ye=i.createTexture();i.bindTexture(F,ye),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let We=0;We<Z;We++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(be,0,i.RGBA,1,1,re,0,i.RGBA,i.UNSIGNED_BYTE,Se):i.texImage2D(be+We,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Se);return ye}let Ae={};Ae[i.TEXTURE_2D]=oe(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=oe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=oe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=oe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),fe(i.DEPTH_TEST),o.setFunc(Bo),dt(!1),et(Xv),fe(i.CULL_FACE),B(js);function fe(F){d[F]!==!0&&(i.enable(F),d[F]=!0)}function Ue(F){d[F]!==!1&&(i.disable(F),d[F]=!1)}function je(F,be){return u[F]!==be?(i.bindFramebuffer(F,be),u[F]=be,F===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=be),F===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=be),!0):!1}function ze(F,be){let Z=f,re=!1;if(F){Z=h.get(be),Z===void 0&&(Z=[],h.set(be,Z));let Se=F.textures;if(Z.length!==Se.length||Z[0]!==i.COLOR_ATTACHMENT0){for(let ye=0,We=Se.length;ye<We;ye++)Z[ye]=i.COLOR_ATTACHMENT0+ye;Z.length=Se.length,re=!0}}else Z[0]!==i.BACK&&(Z[0]=i.BACK,re=!0);re&&i.drawBuffers(Z)}function rt(F){return v!==F?(i.useProgram(F),v=F,!0):!1}let ft={[Nr]:i.FUNC_ADD,[XM]:i.FUNC_SUBTRACT,[YM]:i.FUNC_REVERSE_SUBTRACT};ft[KM]=i.MIN,ft[ZM]=i.MAX;let Lt={[JM]:i.ZERO,[QM]:i.ONE,[eA]:i.SRC_COLOR,[of]:i.SRC_ALPHA,[oA]:i.SRC_ALPHA_SATURATE,[sA]:i.DST_COLOR,[nA]:i.DST_ALPHA,[tA]:i.ONE_MINUS_SRC_COLOR,[af]:i.ONE_MINUS_SRC_ALPHA,[rA]:i.ONE_MINUS_DST_COLOR,[iA]:i.ONE_MINUS_DST_ALPHA,[aA]:i.CONSTANT_COLOR,[cA]:i.ONE_MINUS_CONSTANT_COLOR,[lA]:i.CONSTANT_ALPHA,[dA]:i.ONE_MINUS_CONSTANT_ALPHA};function B(F,be,Z,re,Se,ye,We,Ut,Ht,wt){if(F===js){_===!0&&(Ue(i.BLEND),_=!1);return}if(_===!1&&(fe(i.BLEND),_=!0),F!==jM){if(F!==g||wt!==A){if((p!==Nr||x!==Nr)&&(i.blendEquation(i.FUNC_ADD),p=Nr,x=Nr),wt)switch(F){case ko:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yv:i.blendFunc(i.ONE,i.ONE);break;case Kv:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Zv:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case ko:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yv:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Kv:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Zv:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}w=null,S=null,k=null,C=null,P.set(0,0,0),O=0,g=F,A=wt}return}Se=Se||be,ye=ye||Z,We=We||re,(be!==p||Se!==x)&&(i.blendEquationSeparate(ft[be],ft[Se]),p=be,x=Se),(Z!==w||re!==S||ye!==k||We!==C)&&(i.blendFuncSeparate(Lt[Z],Lt[re],Lt[ye],Lt[We]),w=Z,S=re,k=ye,C=We),(Ut.equals(P)===!1||Ht!==O)&&(i.blendColor(Ut.r,Ut.g,Ut.b,Ht),P.copy(Ut),O=Ht),g=F,A=!1}function vn(F,be){F.side===Di?Ue(i.CULL_FACE):fe(i.CULL_FACE);let Z=F.side===Yn;be&&(Z=!Z),dt(Z),F.blending===ko&&F.transparent===!1?B(js):B(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);let re=F.stencilWrite;a.setTest(re),re&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Mt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):Ue(i.SAMPLE_ALPHA_TO_COVERAGE)}function dt(F){E!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),E=F)}function et(F){F!==WM?(fe(i.CULL_FACE),F!==D&&(F===Xv?i.cullFace(i.BACK):F===qM?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ue(i.CULL_FACE),D=F}function $e(F){F!==V&&(Y&&i.lineWidth(F),V=F)}function Mt(F,be,Z){F?(fe(i.POLYGON_OFFSET_FILL),(H!==be||W!==Z)&&(i.polygonOffset(be,Z),H=be,W=Z)):Ue(i.POLYGON_OFFSET_FILL)}function Pe(F){F?fe(i.SCISSOR_TEST):Ue(i.SCISSOR_TEST)}function L(F){F===void 0&&(F=i.TEXTURE0+J-1),ie!==F&&(i.activeTexture(F),ie=F)}function M(F,be,Z){Z===void 0&&(ie===null?Z=i.TEXTURE0+J-1:Z=ie);let re=se[Z];re===void 0&&(re={type:void 0,texture:void 0},se[Z]=re),(re.type!==F||re.texture!==be)&&(ie!==Z&&(i.activeTexture(Z),ie=Z),i.bindTexture(F,be||Ae[F]),re.type=F,re.texture=be)}function G(){let F=se[ie];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ne(){try{i.compressedTexImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ce(){try{i.compressedTexImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function te(){try{i.texSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Le(){try{i.texSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ge(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ee(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Fe(){try{i.texStorage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function he(){try{i.texStorage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Te(){try{i.texImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function qe(){try{i.texImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ke(F){ht.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),ht.copy(F))}function Ce(F){Q.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Q.copy(F))}function mt(F,be){let Z=l.get(be);Z===void 0&&(Z=new WeakMap,l.set(be,Z));let re=Z.get(F);re===void 0&&(re=i.getUniformBlockIndex(be,F.name),Z.set(F,re))}function ot(F,be){let re=l.get(be).get(F);c.get(be)!==re&&(i.uniformBlockBinding(be,re,F.__bindingPointIndex),c.set(be,re))}function Et(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},ie=null,se={},u={},h=new WeakMap,f=[],v=null,_=!1,g=null,p=null,w=null,S=null,x=null,k=null,C=null,P=new Re(0,0,0),O=0,A=!1,E=null,D=null,V=null,H=null,W=null,ht.set(0,0,i.canvas.width,i.canvas.height),Q.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:fe,disable:Ue,bindFramebuffer:je,drawBuffers:ze,useProgram:rt,setBlending:B,setMaterial:vn,setFlipSided:dt,setCullFace:et,setLineWidth:$e,setPolygonOffset:Mt,setScissorTest:Pe,activeTexture:L,bindTexture:M,unbindTexture:G,compressedTexImage2D:ne,compressedTexImage3D:ce,texImage2D:Te,texImage3D:qe,updateUBOMapping:mt,uniformBlockBinding:ot,texStorage2D:Fe,texStorage3D:he,texSubImage2D:te,texSubImage3D:Le,compressedTexSubImage2D:ge,compressedTexSubImage3D:Ee,scissor:Ke,viewport:Ce,reset:Et}}function X_(i,e,t,n){let s=kI(n);switch(t){case Sb:return i*e;case Mb:return i*e;case Ab:return i*e*2;case Ap:return i*e/s.components*s.byteLength;case Tp:return i*e/s.components*s.byteLength;case Tb:return i*e*2/s.components*s.byteLength;case Cp:return i*e*2/s.components*s.byteLength;case Eb:return i*e*3/s.components*s.byteLength;case vi:return i*e*4/s.components*s.byteLength;case Rp:return i*e*4/s.components*s.byteLength;case Xl:case Yl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Kl:case Zl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case _f:case yf:return Math.max(i,16)*Math.max(e,8)/4;case vf:case bf:return Math.max(i,8)*Math.max(e,8)/2;case xf:case wf:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Sf:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ef:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Mf:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Af:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Tf:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Cf:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Rf:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case If:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Pf:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Lf:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Nf:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Df:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case kf:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Of:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Uf:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Jl:case Ff:case Bf:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Cb:case zf:return Math.ceil(i/4)*Math.ceil(e/4)*8;case $f:case Hf:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function kI(i){switch(i){case ps:case yb:return{byteLength:1,components:1};case Ja:case xb:case lc:return{byteLength:2,components:1};case Ep:case Mp:return{byteLength:2,components:4};case Or:case Sp:case Oi:return{byteLength:4,components:1};case wb:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function OI(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Be,d=new WeakMap,u,h=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(L,M){return f?new OffscreenCanvas(L,M):Qa("canvas")}function _(L,M,G){let ne=1,ce=Pe(L);if((ce.width>G||ce.height>G)&&(ne=G/Math.max(ce.width,ce.height)),ne<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let te=Math.floor(ne*ce.width),Le=Math.floor(ne*ce.height);u===void 0&&(u=v(te,Le));let ge=M?v(te,Le):u;return ge.width=te,ge.height=Le,ge.getContext("2d").drawImage(L,0,0,te,Le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ce.width+"x"+ce.height+") to ("+te+"x"+Le+")."),ge}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ce.width+"x"+ce.height+")."),L;return L}function g(L){return L.generateMipmaps}function p(L){i.generateMipmap(L)}function w(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(L,M,G,ne,ce=!1){if(L!==null){if(i[L]!==void 0)return i[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let te=M;if(M===i.RED&&(G===i.FLOAT&&(te=i.R32F),G===i.HALF_FLOAT&&(te=i.R16F),G===i.UNSIGNED_BYTE&&(te=i.R8)),M===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.R8UI),G===i.UNSIGNED_SHORT&&(te=i.R16UI),G===i.UNSIGNED_INT&&(te=i.R32UI),G===i.BYTE&&(te=i.R8I),G===i.SHORT&&(te=i.R16I),G===i.INT&&(te=i.R32I)),M===i.RG&&(G===i.FLOAT&&(te=i.RG32F),G===i.HALF_FLOAT&&(te=i.RG16F),G===i.UNSIGNED_BYTE&&(te=i.RG8)),M===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RG8UI),G===i.UNSIGNED_SHORT&&(te=i.RG16UI),G===i.UNSIGNED_INT&&(te=i.RG32UI),G===i.BYTE&&(te=i.RG8I),G===i.SHORT&&(te=i.RG16I),G===i.INT&&(te=i.RG32I)),M===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RGB8UI),G===i.UNSIGNED_SHORT&&(te=i.RGB16UI),G===i.UNSIGNED_INT&&(te=i.RGB32UI),G===i.BYTE&&(te=i.RGB8I),G===i.SHORT&&(te=i.RGB16I),G===i.INT&&(te=i.RGB32I)),M===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(te=i.RGBA16UI),G===i.UNSIGNED_INT&&(te=i.RGBA32UI),G===i.BYTE&&(te=i.RGBA8I),G===i.SHORT&&(te=i.RGBA16I),G===i.INT&&(te=i.RGBA32I)),M===i.RGB&&G===i.UNSIGNED_INT_5_9_9_9_REV&&(te=i.RGB9_E5),M===i.RGBA){let Le=ce?Od:gt.getTransfer(ne);G===i.FLOAT&&(te=i.RGBA32F),G===i.HALF_FLOAT&&(te=i.RGBA16F),G===i.UNSIGNED_BYTE&&(te=Le===It?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(te=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(te=i.RGB5_A1)}return(te===i.R16F||te===i.R32F||te===i.RG16F||te===i.RG32F||te===i.RGBA16F||te===i.RGBA32F)&&e.get("EXT_color_buffer_float"),te}function x(L,M){let G;return L?M===null||M===Or||M===Ho?G=i.DEPTH24_STENCIL8:M===Oi?G=i.DEPTH32F_STENCIL8:M===Ja&&(G=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Or||M===Ho?G=i.DEPTH_COMPONENT24:M===Oi?G=i.DEPTH_COMPONENT32F:M===Ja&&(G=i.DEPTH_COMPONENT16),G}function k(L,M){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==Cn&&L.minFilter!==Xn?Math.log2(Math.max(M.width,M.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?M.mipmaps.length:1}function C(L){let M=L.target;M.removeEventListener("dispose",C),O(M),M.isVideoTexture&&d.delete(M)}function P(L){let M=L.target;M.removeEventListener("dispose",P),E(M)}function O(L){let M=n.get(L);if(M.__webglInit===void 0)return;let G=L.source,ne=h.get(G);if(ne){let ce=ne[M.__cacheKey];ce.usedTimes--,ce.usedTimes===0&&A(L),Object.keys(ne).length===0&&h.delete(G)}n.remove(L)}function A(L){let M=n.get(L);i.deleteTexture(M.__webglTexture);let G=L.source,ne=h.get(G);delete ne[M.__cacheKey],o.memory.textures--}function E(L){let M=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(M.__webglFramebuffer[ne]))for(let ce=0;ce<M.__webglFramebuffer[ne].length;ce++)i.deleteFramebuffer(M.__webglFramebuffer[ne][ce]);else i.deleteFramebuffer(M.__webglFramebuffer[ne]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[ne])}else{if(Array.isArray(M.__webglFramebuffer))for(let ne=0;ne<M.__webglFramebuffer.length;ne++)i.deleteFramebuffer(M.__webglFramebuffer[ne]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let ne=0;ne<M.__webglColorRenderbuffer.length;ne++)M.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[ne]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let G=L.textures;for(let ne=0,ce=G.length;ne<ce;ne++){let te=n.get(G[ne]);te.__webglTexture&&(i.deleteTexture(te.__webglTexture),o.memory.textures--),n.remove(G[ne])}n.remove(L)}let D=0;function V(){D=0}function H(){let L=D;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),D+=1,L}function W(L){let M=[];return M.push(L.wrapS),M.push(L.wrapT),M.push(L.wrapR||0),M.push(L.magFilter),M.push(L.minFilter),M.push(L.anisotropy),M.push(L.internalFormat),M.push(L.format),M.push(L.type),M.push(L.generateMipmaps),M.push(L.premultiplyAlpha),M.push(L.flipY),M.push(L.unpackAlignment),M.push(L.colorSpace),M.join()}function J(L,M){let G=n.get(L);if(L.isVideoTexture&&$e(L),L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){let ne=L.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Q(G,L,M);return}}t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+M)}function Y(L,M){let G=n.get(L);if(L.version>0&&G.__version!==L.version){Q(G,L,M);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+M)}function ae(L,M){let G=n.get(L);if(L.version>0&&G.__version!==L.version){Q(G,L,M);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+M)}function K(L,M){let G=n.get(L);if(L.version>0&&G.__version!==L.version){oe(G,L,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+M)}let ie={[kr]:i.REPEAT,[us]:i.CLAMP_TO_EDGE,[Za]:i.MIRRORED_REPEAT},se={[Cn]:i.NEAREST,[wp]:i.NEAREST_MIPMAP_NEAREST,[No]:i.NEAREST_MIPMAP_LINEAR,[Xn]:i.LINEAR,[ja]:i.LINEAR_MIPMAP_NEAREST,[qi]:i.LINEAR_MIPMAP_LINEAR},we={[EA]:i.NEVER,[IA]:i.ALWAYS,[MA]:i.LESS,[Pb]:i.LEQUAL,[AA]:i.EQUAL,[RA]:i.GEQUAL,[TA]:i.GREATER,[CA]:i.NOTEQUAL};function He(L,M){if(M.type===Oi&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===Xn||M.magFilter===ja||M.magFilter===No||M.magFilter===qi||M.minFilter===Xn||M.minFilter===ja||M.minFilter===No||M.minFilter===qi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,ie[M.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ie[M.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ie[M.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,se[M.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,se[M.minFilter]),M.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,we[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Cn||M.minFilter!==No&&M.minFilter!==qi||M.type===Oi&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(L,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ht(L,M){let G=!1;L.__webglInit===void 0&&(L.__webglInit=!0,M.addEventListener("dispose",C));let ne=M.source,ce=h.get(ne);ce===void 0&&(ce={},h.set(ne,ce));let te=W(M);if(te!==L.__cacheKey){ce[te]===void 0&&(ce[te]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ce[te].usedTimes++;let Le=ce[L.__cacheKey];Le!==void 0&&(ce[L.__cacheKey].usedTimes--,Le.usedTimes===0&&A(M)),L.__cacheKey=te,L.__webglTexture=ce[te].texture}return G}function Q(L,M,G){let ne=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(ne=i.TEXTURE_3D);let ce=ht(L,M),te=M.source;t.bindTexture(ne,L.__webglTexture,i.TEXTURE0+G);let Le=n.get(te);if(te.version!==Le.__version||ce===!0){t.activeTexture(i.TEXTURE0+G);let ge=gt.getPrimaries(gt.workingColorSpace),Ee=M.colorSpace===Gs?null:gt.getPrimaries(M.colorSpace),Fe=M.colorSpace===Gs||ge===Ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe);let he=_(M.image,!1,s.maxTextureSize);he=Mt(M,he);let Te=r.convert(M.format,M.colorSpace),qe=r.convert(M.type),Ke=S(M.internalFormat,Te,qe,M.colorSpace,M.isVideoTexture);He(ne,M);let Ce,mt=M.mipmaps,ot=M.isVideoTexture!==!0,Et=Le.__version===void 0||ce===!0,F=te.dataReady,be=k(M,he);if(M.isDepthTexture)Ke=x(M.format===Vo,M.type),Et&&(ot?t.texStorage2D(i.TEXTURE_2D,1,Ke,he.width,he.height):t.texImage2D(i.TEXTURE_2D,0,Ke,he.width,he.height,0,Te,qe,null));else if(M.isDataTexture)if(mt.length>0){ot&&Et&&t.texStorage2D(i.TEXTURE_2D,be,Ke,mt[0].width,mt[0].height);for(let Z=0,re=mt.length;Z<re;Z++)Ce=mt[Z],ot?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Ce.width,Ce.height,Te,qe,Ce.data):t.texImage2D(i.TEXTURE_2D,Z,Ke,Ce.width,Ce.height,0,Te,qe,Ce.data);M.generateMipmaps=!1}else ot?(Et&&t.texStorage2D(i.TEXTURE_2D,be,Ke,he.width,he.height),F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,he.width,he.height,Te,qe,he.data)):t.texImage2D(i.TEXTURE_2D,0,Ke,he.width,he.height,0,Te,qe,he.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ot&&Et&&t.texStorage3D(i.TEXTURE_2D_ARRAY,be,Ke,mt[0].width,mt[0].height,he.depth);for(let Z=0,re=mt.length;Z<re;Z++)if(Ce=mt[Z],M.format!==vi)if(Te!==null)if(ot){if(F)if(M.layerUpdates.size>0){let Se=X_(Ce.width,Ce.height,M.format,M.type);for(let ye of M.layerUpdates){let We=Ce.data.subarray(ye*Se/Ce.data.BYTES_PER_ELEMENT,(ye+1)*Se/Ce.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,ye,Ce.width,Ce.height,1,Te,We)}M.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,Ce.width,Ce.height,he.depth,Te,Ce.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Z,Ke,Ce.width,Ce.height,he.depth,0,Ce.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ot?F&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,Ce.width,Ce.height,he.depth,Te,qe,Ce.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Z,Ke,Ce.width,Ce.height,he.depth,0,Te,qe,Ce.data)}else{ot&&Et&&t.texStorage2D(i.TEXTURE_2D,be,Ke,mt[0].width,mt[0].height);for(let Z=0,re=mt.length;Z<re;Z++)Ce=mt[Z],M.format!==vi?Te!==null?ot?F&&t.compressedTexSubImage2D(i.TEXTURE_2D,Z,0,0,Ce.width,Ce.height,Te,Ce.data):t.compressedTexImage2D(i.TEXTURE_2D,Z,Ke,Ce.width,Ce.height,0,Ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ot?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Ce.width,Ce.height,Te,qe,Ce.data):t.texImage2D(i.TEXTURE_2D,Z,Ke,Ce.width,Ce.height,0,Te,qe,Ce.data)}else if(M.isDataArrayTexture)if(ot){if(Et&&t.texStorage3D(i.TEXTURE_2D_ARRAY,be,Ke,he.width,he.height,he.depth),F)if(M.layerUpdates.size>0){let Z=X_(he.width,he.height,M.format,M.type);for(let re of M.layerUpdates){let Se=he.data.subarray(re*Z/he.data.BYTES_PER_ELEMENT,(re+1)*Z/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,re,he.width,he.height,1,Te,qe,Se)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,Te,qe,he.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ke,he.width,he.height,he.depth,0,Te,qe,he.data);else if(M.isData3DTexture)ot?(Et&&t.texStorage3D(i.TEXTURE_3D,be,Ke,he.width,he.height,he.depth),F&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,Te,qe,he.data)):t.texImage3D(i.TEXTURE_3D,0,Ke,he.width,he.height,he.depth,0,Te,qe,he.data);else if(M.isFramebufferTexture){if(Et)if(ot)t.texStorage2D(i.TEXTURE_2D,be,Ke,he.width,he.height);else{let Z=he.width,re=he.height;for(let Se=0;Se<be;Se++)t.texImage2D(i.TEXTURE_2D,Se,Ke,Z,re,0,Te,qe,null),Z>>=1,re>>=1}}else if(mt.length>0){if(ot&&Et){let Z=Pe(mt[0]);t.texStorage2D(i.TEXTURE_2D,be,Ke,Z.width,Z.height)}for(let Z=0,re=mt.length;Z<re;Z++)Ce=mt[Z],ot?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Te,qe,Ce):t.texImage2D(i.TEXTURE_2D,Z,Ke,Te,qe,Ce);M.generateMipmaps=!1}else if(ot){if(Et){let Z=Pe(he);t.texStorage2D(i.TEXTURE_2D,be,Ke,Z.width,Z.height)}F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Te,qe,he)}else t.texImage2D(i.TEXTURE_2D,0,Ke,Te,qe,he);g(M)&&p(ne),Le.__version=te.version,M.onUpdate&&M.onUpdate(M)}L.__version=M.version}function oe(L,M,G){if(M.image.length!==6)return;let ne=ht(L,M),ce=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+G);let te=n.get(ce);if(ce.version!==te.__version||ne===!0){t.activeTexture(i.TEXTURE0+G);let Le=gt.getPrimaries(gt.workingColorSpace),ge=M.colorSpace===Gs?null:gt.getPrimaries(M.colorSpace),Ee=M.colorSpace===Gs||Le===ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);let Fe=M.isCompressedTexture||M.image[0].isCompressedTexture,he=M.image[0]&&M.image[0].isDataTexture,Te=[];for(let re=0;re<6;re++)!Fe&&!he?Te[re]=_(M.image[re],!0,s.maxCubemapSize):Te[re]=he?M.image[re].image:M.image[re],Te[re]=Mt(M,Te[re]);let qe=Te[0],Ke=r.convert(M.format,M.colorSpace),Ce=r.convert(M.type),mt=S(M.internalFormat,Ke,Ce,M.colorSpace),ot=M.isVideoTexture!==!0,Et=te.__version===void 0||ne===!0,F=ce.dataReady,be=k(M,qe);He(i.TEXTURE_CUBE_MAP,M);let Z;if(Fe){ot&&Et&&t.texStorage2D(i.TEXTURE_CUBE_MAP,be,mt,qe.width,qe.height);for(let re=0;re<6;re++){Z=Te[re].mipmaps;for(let Se=0;Se<Z.length;Se++){let ye=Z[Se];M.format!==vi?Ke!==null?ot?F&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se,0,0,ye.width,ye.height,Ke,ye.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se,mt,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ot?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se,0,0,ye.width,ye.height,Ke,Ce,ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se,mt,ye.width,ye.height,0,Ke,Ce,ye.data)}}}else{if(Z=M.mipmaps,ot&&Et){Z.length>0&&be++;let re=Pe(Te[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,be,mt,re.width,re.height)}for(let re=0;re<6;re++)if(he){ot?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,0,0,Te[re].width,Te[re].height,Ke,Ce,Te[re].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,mt,Te[re].width,Te[re].height,0,Ke,Ce,Te[re].data);for(let Se=0;Se<Z.length;Se++){let We=Z[Se].image[re].image;ot?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se+1,0,0,We.width,We.height,Ke,Ce,We.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se+1,mt,We.width,We.height,0,Ke,Ce,We.data)}}else{ot?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,0,0,Ke,Ce,Te[re]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,mt,Ke,Ce,Te[re]);for(let Se=0;Se<Z.length;Se++){let ye=Z[Se];ot?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se+1,0,0,Ke,Ce,ye.image[re]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,Se+1,mt,Ke,Ce,ye.image[re])}}}g(M)&&p(i.TEXTURE_CUBE_MAP),te.__version=ce.version,M.onUpdate&&M.onUpdate(M)}L.__version=M.version}function Ae(L,M,G,ne,ce,te){let Le=r.convert(G.format,G.colorSpace),ge=r.convert(G.type),Ee=S(G.internalFormat,Le,ge,G.colorSpace),Fe=n.get(M),he=n.get(G);if(he.__renderTarget=M,!Fe.__hasExternalTextures){let Te=Math.max(1,M.width>>te),qe=Math.max(1,M.height>>te);ce===i.TEXTURE_3D||ce===i.TEXTURE_2D_ARRAY?t.texImage3D(ce,te,Ee,Te,qe,M.depth,0,Le,ge,null):t.texImage2D(ce,te,Ee,Te,qe,0,Le,ge,null)}t.bindFramebuffer(i.FRAMEBUFFER,L),et(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,ce,he.__webglTexture,0,dt(M)):(ce===i.TEXTURE_2D||ce>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ce<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,ce,he.__webglTexture,te),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(L,M,G){if(i.bindRenderbuffer(i.RENDERBUFFER,L),M.depthBuffer){let ne=M.depthTexture,ce=ne&&ne.isDepthTexture?ne.type:null,te=x(M.stencilBuffer,ce),Le=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=dt(M);et(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge,te,M.width,M.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge,te,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,te,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Le,i.RENDERBUFFER,L)}else{let ne=M.textures;for(let ce=0;ce<ne.length;ce++){let te=ne[ce],Le=r.convert(te.format,te.colorSpace),ge=r.convert(te.type),Ee=S(te.internalFormat,Le,ge,te.colorSpace),Fe=dt(M);G&&et(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Fe,Ee,M.width,M.height):et(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Fe,Ee,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Ee,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ue(L,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,L),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ne=n.get(M.depthTexture);ne.__renderTarget=M,(!ne.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),J(M.depthTexture,0);let ce=ne.__webglTexture,te=dt(M);if(M.depthTexture.format===Oo)et(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ce,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ce,0);else if(M.depthTexture.format===Vo)et(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ce,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ce,0);else throw new Error("Unknown depthTexture format")}function je(L){let M=n.get(L),G=L.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==L.depthTexture){let ne=L.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),ne){let ce=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,ne.removeEventListener("dispose",ce)};ne.addEventListener("dispose",ce),M.__depthDisposeCallback=ce}M.__boundDepthTexture=ne}if(L.depthTexture&&!M.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");Ue(M.__webglFramebuffer,L)}else if(G){M.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[ne]),M.__webglDepthbuffer[ne]===void 0)M.__webglDepthbuffer[ne]=i.createRenderbuffer(),fe(M.__webglDepthbuffer[ne],L,!1);else{let ce=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=M.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,ce,i.RENDERBUFFER,te)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),fe(M.__webglDepthbuffer,L,!1);else{let ne=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ce),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,ce)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ze(L,M,G){let ne=n.get(L);M!==void 0&&Ae(ne.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&je(L)}function rt(L){let M=L.texture,G=n.get(L),ne=n.get(M);L.addEventListener("dispose",P);let ce=L.textures,te=L.isWebGLCubeRenderTarget===!0,Le=ce.length>1;if(Le||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=M.version,o.memory.textures++),te){G.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer[ge]=[];for(let Ee=0;Ee<M.mipmaps.length;Ee++)G.__webglFramebuffer[ge][Ee]=i.createFramebuffer()}else G.__webglFramebuffer[ge]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer=[];for(let ge=0;ge<M.mipmaps.length;ge++)G.__webglFramebuffer[ge]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(Le)for(let ge=0,Ee=ce.length;ge<Ee;ge++){let Fe=n.get(ce[ge]);Fe.__webglTexture===void 0&&(Fe.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&et(L)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ge=0;ge<ce.length;ge++){let Ee=ce[ge];G.__webglColorRenderbuffer[ge]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[ge]);let Fe=r.convert(Ee.format,Ee.colorSpace),he=r.convert(Ee.type),Te=S(Ee.internalFormat,Fe,he,Ee.colorSpace,L.isXRRenderTarget===!0),qe=dt(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,qe,Te,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,G.__webglColorRenderbuffer[ge])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),fe(G.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(te){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),He(i.TEXTURE_CUBE_MAP,M);for(let ge=0;ge<6;ge++)if(M.mipmaps&&M.mipmaps.length>0)for(let Ee=0;Ee<M.mipmaps.length;Ee++)Ae(G.__webglFramebuffer[ge][Ee],L,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ee);else Ae(G.__webglFramebuffer[ge],L,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);g(M)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Le){for(let ge=0,Ee=ce.length;ge<Ee;ge++){let Fe=ce[ge],he=n.get(Fe);t.bindTexture(i.TEXTURE_2D,he.__webglTexture),He(i.TEXTURE_2D,Fe),Ae(G.__webglFramebuffer,L,Fe,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,0),g(Fe)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let ge=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ge=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ge,ne.__webglTexture),He(ge,M),M.mipmaps&&M.mipmaps.length>0)for(let Ee=0;Ee<M.mipmaps.length;Ee++)Ae(G.__webglFramebuffer[Ee],L,M,i.COLOR_ATTACHMENT0,ge,Ee);else Ae(G.__webglFramebuffer,L,M,i.COLOR_ATTACHMENT0,ge,0);g(M)&&p(ge),t.unbindTexture()}L.depthBuffer&&je(L)}function ft(L){let M=L.textures;for(let G=0,ne=M.length;G<ne;G++){let ce=M[G];if(g(ce)){let te=w(L),Le=n.get(ce).__webglTexture;t.bindTexture(te,Le),p(te),t.unbindTexture()}}}let Lt=[],B=[];function vn(L){if(L.samples>0){if(et(L)===!1){let M=L.textures,G=L.width,ne=L.height,ce=i.COLOR_BUFFER_BIT,te=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Le=n.get(L),ge=M.length>1;if(ge)for(let Ee=0;Ee<M.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Ee=0;Ee<M.length;Ee++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(ce|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(ce|=i.STENCIL_BUFFER_BIT)),ge){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Le.__webglColorRenderbuffer[Ee]);let Fe=n.get(M[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Fe,0)}i.blitFramebuffer(0,0,G,ne,0,0,G,ne,ce,i.NEAREST),c===!0&&(Lt.length=0,B.length=0,Lt.push(i.COLOR_ATTACHMENT0+Ee),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Lt.push(te),B.push(te),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,B)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ge)for(let Ee=0;Ee<M.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,Le.__webglColorRenderbuffer[Ee]);let Fe=n.get(M[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,Fe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&c){let M=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function dt(L){return Math.min(s.maxSamples,L.samples)}function et(L){let M=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function $e(L){let M=o.render.frame;d.get(L)!==M&&(d.set(L,M),L.update())}function Mt(L,M){let G=L.colorSpace,ne=L.format,ce=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||G!==Rn&&G!==Gs&&(gt.getTransfer(G)===It?(ne!==vi||ce!==ps)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),M}function Pe(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=H,this.resetTextureUnits=V,this.setTexture2D=J,this.setTexture2DArray=Y,this.setTexture3D=ae,this.setTextureCube=K,this.rebindTextures=ze,this.setupRenderTarget=rt,this.updateRenderTargetMipmap=ft,this.updateMultisampleRenderTarget=vn,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=et}function UI(i,e){function t(n,s=Gs){let r,o=gt.getTransfer(s);if(n===ps)return i.UNSIGNED_BYTE;if(n===Ep)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Mp)return i.UNSIGNED_SHORT_5_5_5_1;if(n===wb)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===yb)return i.BYTE;if(n===xb)return i.SHORT;if(n===Ja)return i.UNSIGNED_SHORT;if(n===Sp)return i.INT;if(n===Or)return i.UNSIGNED_INT;if(n===Oi)return i.FLOAT;if(n===lc)return i.HALF_FLOAT;if(n===Sb)return i.ALPHA;if(n===Eb)return i.RGB;if(n===vi)return i.RGBA;if(n===Mb)return i.LUMINANCE;if(n===Ab)return i.LUMINANCE_ALPHA;if(n===Oo)return i.DEPTH_COMPONENT;if(n===Vo)return i.DEPTH_STENCIL;if(n===Ap)return i.RED;if(n===Tp)return i.RED_INTEGER;if(n===Tb)return i.RG;if(n===Cp)return i.RG_INTEGER;if(n===Rp)return i.RGBA_INTEGER;if(n===Xl||n===Yl||n===Kl||n===Zl)if(o===It)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Xl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Yl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Kl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Zl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Xl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Yl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Kl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Zl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===vf||n===_f||n===bf||n===yf)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===vf)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===_f)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===bf)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yf)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xf||n===wf||n===Sf)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===xf||n===wf)return o===It?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Sf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ef||n===Mf||n===Af||n===Tf||n===Cf||n===Rf||n===If||n===Pf||n===Lf||n===Nf||n===Df||n===kf||n===Of||n===Uf)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ef)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Mf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Af)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Tf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Cf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Rf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===If)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Pf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Lf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Nf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Df)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===kf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Of)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Uf)return o===It?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Jl||n===Ff||n===Bf)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Jl)return o===It?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ff)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Bf)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Cb||n===zf||n===$f||n===Hf)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Jl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===zf)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===$f)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Hf)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ho?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var ip=class extends wn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},vt=class extends $t{constructor(){super(),this.isGroup=!0,this.type="Group"}},FI={type:"move"},Ka=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let _ of e.hand.values()){let g=t.getJointPose(_,n),p=this._getHandJoint(l,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let d=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],h=d.position.distanceTo(u.position),f=.02,v=.005;l.inputState.pinching&&h>f+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=f-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(FI)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},BI=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zI=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,sp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new gn,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Yi({vertexShader:BI,fragmentShader:zI,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Wt(new od(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},rp=class extends ms{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,u=null,h=null,f=null,v=null,_=new sp,g=t.getContextAttributes(),p=null,w=null,S=[],x=[],k=new Be,C=null,P=new wn;P.viewport=new St;let O=new wn;O.viewport=new St;let A=[P,O],E=new ip,D=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let oe=S[Q];return oe===void 0&&(oe=new Ka,S[Q]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(Q){let oe=S[Q];return oe===void 0&&(oe=new Ka,S[Q]=oe),oe.getGripSpace()},this.getHand=function(Q){let oe=S[Q];return oe===void 0&&(oe=new Ka,S[Q]=oe),oe.getHandSpace()};function H(Q){let oe=x.indexOf(Q.inputSource);if(oe===-1)return;let Ae=S[oe];Ae!==void 0&&(Ae.update(Q.inputSource,Q.frame,l||o),Ae.dispatchEvent({type:Q.type,data:Q.inputSource}))}function W(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",J);for(let Q=0;Q<S.length;Q++){let oe=x[Q];oe!==null&&(x[Q]=null,S[Q].disconnect(oe))}D=null,V=null,_.reset(),e.setRenderTarget(p),f=null,h=null,u=null,s=null,w=null,ht.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(k.width,k.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){a=Q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Q){l=Q},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return u},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",W),s.addEventListener("inputsourceschange",J),g.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(k),s.renderState.layers===void 0){let oe={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,oe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new gs(f.framebufferWidth,f.framebufferHeight,{format:vi,type:ps,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let oe=null,Ae=null,fe=null;g.depth&&(fe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=g.stencil?Vo:Oo,Ae=g.stencil?Ho:Or);let Ue={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};u=new XRWebGLBinding(s,t),h=u.createProjectionLayer(Ue),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),w=new gs(h.textureWidth,h.textureHeight,{format:vi,type:ps,depthTexture:new cd(h.textureWidth,h.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ht.setContext(s),ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function J(Q){for(let oe=0;oe<Q.removed.length;oe++){let Ae=Q.removed[oe],fe=x.indexOf(Ae);fe>=0&&(x[fe]=null,S[fe].disconnect(Ae))}for(let oe=0;oe<Q.added.length;oe++){let Ae=Q.added[oe],fe=x.indexOf(Ae);if(fe===-1){for(let je=0;je<S.length;je++)if(je>=x.length){x.push(Ae),fe=je;break}else if(x[je]===null){x[je]=Ae,fe=je;break}if(fe===-1)break}let Ue=S[fe];Ue&&Ue.connect(Ae)}}let Y=new U,ae=new U;function K(Q,oe,Ae){Y.setFromMatrixPosition(oe.matrixWorld),ae.setFromMatrixPosition(Ae.matrixWorld);let fe=Y.distanceTo(ae),Ue=oe.projectionMatrix.elements,je=Ae.projectionMatrix.elements,ze=Ue[14]/(Ue[10]-1),rt=Ue[14]/(Ue[10]+1),ft=(Ue[9]+1)/Ue[5],Lt=(Ue[9]-1)/Ue[5],B=(Ue[8]-1)/Ue[0],vn=(je[8]+1)/je[0],dt=ze*B,et=ze*vn,$e=fe/(-B+vn),Mt=$e*-B;if(oe.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(Mt),Q.translateZ($e),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),Ue[10]===-1)Q.projectionMatrix.copy(oe.projectionMatrix),Q.projectionMatrixInverse.copy(oe.projectionMatrixInverse);else{let Pe=ze+$e,L=rt+$e,M=dt-Mt,G=et+(fe-Mt),ne=ft*rt/L*Pe,ce=Lt*rt/L*Pe;Q.projectionMatrix.makePerspective(M,G,ne,ce,Pe,L),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function ie(Q,oe){oe===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(oe.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let oe=Q.near,Ae=Q.far;_.texture!==null&&(_.depthNear>0&&(oe=_.depthNear),_.depthFar>0&&(Ae=_.depthFar)),E.near=O.near=P.near=oe,E.far=O.far=P.far=Ae,(D!==E.near||V!==E.far)&&(s.updateRenderState({depthNear:E.near,depthFar:E.far}),D=E.near,V=E.far),P.layers.mask=Q.layers.mask|2,O.layers.mask=Q.layers.mask|4,E.layers.mask=P.layers.mask|O.layers.mask;let fe=Q.parent,Ue=E.cameras;ie(E,fe);for(let je=0;je<Ue.length;je++)ie(Ue[je],fe);Ue.length===2?K(E,P,O):E.projectionMatrix.copy(P.projectionMatrix),se(Q,E,fe)};function se(Q,oe,Ae){Ae===null?Q.matrix.copy(oe.matrixWorld):(Q.matrix.copy(Ae.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(oe.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(oe.projectionMatrix),Q.projectionMatrixInverse.copy(oe.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=qo*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return E},this.getFoveation=function(){if(!(h===null&&f===null))return c},this.setFoveation=function(Q){c=Q,h!==null&&(h.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(E)};let we=null;function He(Q,oe){if(d=oe.getViewerPose(l||o),v=oe,d!==null){let Ae=d.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let fe=!1;Ae.length!==E.cameras.length&&(E.cameras.length=0,fe=!0);for(let je=0;je<Ae.length;je++){let ze=Ae[je],rt=null;if(f!==null)rt=f.getViewport(ze);else{let Lt=u.getViewSubImage(h,ze);rt=Lt.viewport,je===0&&(e.setRenderTargetTextures(w,Lt.colorTexture,h.ignoreDepthValues?void 0:Lt.depthStencilTexture),e.setRenderTarget(w))}let ft=A[je];ft===void 0&&(ft=new wn,ft.layers.enable(je),ft.viewport=new St,A[je]=ft),ft.matrix.fromArray(ze.transform.matrix),ft.matrix.decompose(ft.position,ft.quaternion,ft.scale),ft.projectionMatrix.fromArray(ze.projectionMatrix),ft.projectionMatrixInverse.copy(ft.projectionMatrix).invert(),ft.viewport.set(rt.x,rt.y,rt.width,rt.height),je===0&&(E.matrix.copy(ft.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale)),fe===!0&&E.cameras.push(ft)}let Ue=s.enabledFeatures;if(Ue&&Ue.includes("depth-sensing")){let je=u.getDepthInformation(Ae[0]);je&&je.isValid&&je.texture&&_.init(e,je,s.renderState)}}for(let Ae=0;Ae<S.length;Ae++){let fe=x[Ae],Ue=S[Ae];fe!==null&&Ue!==void 0&&Ue.update(fe,oe,l||o)}we&&we(Q,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),v=null}let ht=new kb;ht.setAnimationLoop(He),this.setAnimationLoop=function(Q){we=Q},this.dispose=function(){}}},Pr=new ji,$I=new st;function HI(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Db(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,w,S,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),d(g,p)):p.isMeshStandardMaterial?(r(g,p),h(g,p),p.isMeshPhysicalMaterial&&f(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),v(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),_(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,w,S):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Yn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Yn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let w=e.get(p),S=w.envMap,x=w.envMapRotation;S&&(g.envMap.value=S,Pr.copy(x),Pr.x*=-1,Pr.y*=-1,Pr.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Pr.y*=-1,Pr.z*=-1),g.envMapRotation.value.setFromMatrix4($I.makeRotationFromEuler(Pr)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,w,S){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*w,g.scale.value=S*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function d(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function h(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,w){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Yn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=w.texture,g.transmissionSamplerSize.value.set(w.width,w.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){let w=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(w.matrixWorld),g.nearDistance.value=w.shadow.camera.near,g.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function VI(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(w,S){let x=S.program;n.uniformBlockBinding(w,x)}function l(w,S){let x=s[w.id];x===void 0&&(v(w),x=d(w),s[w.id]=x,w.addEventListener("dispose",g));let k=S.program;n.updateUBOMapping(w,k);let C=e.render.frame;r[w.id]!==C&&(h(w),r[w.id]=C)}function d(w){let S=u();w.__bindingPointIndex=S;let x=i.createBuffer(),k=w.__size,C=w.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,k,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,x),x}function u(){for(let w=0;w<a;w++)if(o.indexOf(w)===-1)return o.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(w){let S=s[w.id],x=w.uniforms,k=w.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let C=0,P=x.length;C<P;C++){let O=Array.isArray(x[C])?x[C]:[x[C]];for(let A=0,E=O.length;A<E;A++){let D=O[A];if(f(D,C,A,k)===!0){let V=D.__offset,H=Array.isArray(D.value)?D.value:[D.value],W=0;for(let J=0;J<H.length;J++){let Y=H[J],ae=_(Y);typeof Y=="number"||typeof Y=="boolean"?(D.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,V+W,D.__data)):Y.isMatrix3?(D.__data[0]=Y.elements[0],D.__data[1]=Y.elements[1],D.__data[2]=Y.elements[2],D.__data[3]=0,D.__data[4]=Y.elements[3],D.__data[5]=Y.elements[4],D.__data[6]=Y.elements[5],D.__data[7]=0,D.__data[8]=Y.elements[6],D.__data[9]=Y.elements[7],D.__data[10]=Y.elements[8],D.__data[11]=0):(Y.toArray(D.__data,W),W+=ae.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,V,D.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(w,S,x,k){let C=w.value,P=S+"_"+x;if(k[P]===void 0)return typeof C=="number"||typeof C=="boolean"?k[P]=C:k[P]=C.clone(),!0;{let O=k[P];if(typeof C=="number"||typeof C=="boolean"){if(O!==C)return k[P]=C,!0}else if(O.equals(C)===!1)return O.copy(C),!0}return!1}function v(w){let S=w.uniforms,x=0,k=16;for(let P=0,O=S.length;P<O;P++){let A=Array.isArray(S[P])?S[P]:[S[P]];for(let E=0,D=A.length;E<D;E++){let V=A[E],H=Array.isArray(V.value)?V.value:[V.value];for(let W=0,J=H.length;W<J;W++){let Y=H[W],ae=_(Y),K=x%k,ie=K%ae.boundary,se=K+ie;x+=ie,se!==0&&k-se<ae.storage&&(x+=k-se),V.__data=new Float32Array(ae.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=x,x+=ae.storage}}}let C=x%k;return C>0&&(x+=k-C),w.__size=x,w.__cache={},this}function _(w){let S={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(S.boundary=4,S.storage=4):w.isVector2?(S.boundary=8,S.storage=8):w.isVector3||w.isColor?(S.boundary=16,S.storage=12):w.isVector4?(S.boundary=16,S.storage=16):w.isMatrix3?(S.boundary=48,S.storage=48):w.isMatrix4?(S.boundary=64,S.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),S}function g(w){let S=w.target;S.removeEventListener("dispose",g);let x=o.indexOf(S.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let w in s)i.deleteBuffer(s[w]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var ld=class{constructor(e={}){let{canvas:t=jA(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:h=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let v=new Uint32Array(4),_=new Int32Array(4),g=null,p=null,w=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Kt,this.toneMapping=Xs,this.toneMappingExposure=1;let x=this,k=!1,C=0,P=0,O=null,A=-1,E=null,D=new St,V=new St,H=null,W=new Re(0),J=0,Y=t.width,ae=t.height,K=1,ie=null,se=null,we=new St(0,0,Y,ae),He=new St(0,0,Y,ae),ht=!1,Q=new tc,oe=!1,Ae=!1,fe=new st,Ue=new st,je=new U,ze=new St,rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ft=!1;function Lt(){return O===null?K:1}let B=n;function vn(T,z){return t.getContext(T,z)}try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${bp}`),t.addEventListener("webglcontextlost",re,!1),t.addEventListener("webglcontextrestored",Se,!1),t.addEventListener("webglcontextcreationerror",ye,!1),B===null){let z="webgl2";if(B=vn(z,T),B===null)throw vn(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let dt,et,$e,Mt,Pe,L,M,G,ne,ce,te,Le,ge,Ee,Fe,he,Te,qe,Ke,Ce,mt,ot,Et,F;function be(){dt=new rR(B),dt.init(),ot=new UI(B,dt),et=new QC(B,dt,e,ot),$e=new DI(B,dt),et.reverseDepthBuffer&&h&&$e.buffers.depth.setReversed(!0),Mt=new cR(B),Pe=new xI,L=new OI(B,dt,$e,Pe,et,ot,Mt),M=new tR(x),G=new sR(x),ne=new mT(B),Et=new ZC(B,ne),ce=new oR(B,ne,Mt,Et),te=new dR(B,ce,ne,Mt),Ke=new lR(B,et,L),he=new eR(Pe),Le=new yI(x,M,G,dt,et,Et,he),ge=new HI(x,Pe),Ee=new SI,Fe=new RI(dt),qe=new KC(x,M,G,$e,te,f,c),Te=new LI(x,te,et),F=new VI(B,Mt,et,$e),Ce=new JC(B,dt,Mt),mt=new aR(B,dt,Mt),Mt.programs=Le.programs,x.capabilities=et,x.extensions=dt,x.properties=Pe,x.renderLists=Ee,x.shadowMap=Te,x.state=$e,x.info=Mt}be();let Z=new rp(x,B);this.xr=Z,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let T=dt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=dt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(T){T!==void 0&&(K=T,this.setSize(Y,ae,!1))},this.getSize=function(T){return T.set(Y,ae)},this.setSize=function(T,z,j=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=T,ae=z,t.width=Math.floor(T*K),t.height=Math.floor(z*K),j===!0&&(t.style.width=T+"px",t.style.height=z+"px"),this.setViewport(0,0,T,z)},this.getDrawingBufferSize=function(T){return T.set(Y*K,ae*K).floor()},this.setDrawingBufferSize=function(T,z,j){Y=T,ae=z,K=j,t.width=Math.floor(T*j),t.height=Math.floor(z*j),this.setViewport(0,0,T,z)},this.getCurrentViewport=function(T){return T.copy(D)},this.getViewport=function(T){return T.copy(we)},this.setViewport=function(T,z,j,X){T.isVector4?we.set(T.x,T.y,T.z,T.w):we.set(T,z,j,X),$e.viewport(D.copy(we).multiplyScalar(K).round())},this.getScissor=function(T){return T.copy(He)},this.setScissor=function(T,z,j,X){T.isVector4?He.set(T.x,T.y,T.z,T.w):He.set(T,z,j,X),$e.scissor(V.copy(He).multiplyScalar(K).round())},this.getScissorTest=function(){return ht},this.setScissorTest=function(T){$e.setScissorTest(ht=T)},this.setOpaqueSort=function(T){ie=T},this.setTransparentSort=function(T){se=T},this.getClearColor=function(T){return T.copy(qe.getClearColor())},this.setClearColor=function(){qe.setClearColor.apply(qe,arguments)},this.getClearAlpha=function(){return qe.getClearAlpha()},this.setClearAlpha=function(){qe.setClearAlpha.apply(qe,arguments)},this.clear=function(T=!0,z=!0,j=!0){let X=0;if(T){let $=!1;if(O!==null){let ue=O.texture.format;$=ue===Rp||ue===Cp||ue===Tp}if($){let ue=O.texture.type,xe=ue===ps||ue===Or||ue===Ja||ue===Ho||ue===Ep||ue===Mp,Ne=qe.getClearColor(),De=qe.getClearAlpha(),Je=Ne.r,tt=Ne.g,Ie=Ne.b;xe?(v[0]=Je,v[1]=tt,v[2]=Ie,v[3]=De,B.clearBufferuiv(B.COLOR,0,v)):(_[0]=Je,_[1]=tt,_[2]=Ie,_[3]=De,B.clearBufferiv(B.COLOR,0,_))}else X|=B.COLOR_BUFFER_BIT}z&&(X|=B.DEPTH_BUFFER_BIT),j&&(X|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",re,!1),t.removeEventListener("webglcontextrestored",Se,!1),t.removeEventListener("webglcontextcreationerror",ye,!1),Ee.dispose(),Fe.dispose(),Pe.dispose(),M.dispose(),G.dispose(),te.dispose(),Et.dispose(),F.dispose(),Le.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",oa),Z.removeEventListener("sessionend",aa),Zi.stop()};function re(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),k=!0}function Se(){console.log("THREE.WebGLRenderer: Context Restored."),k=!1;let T=Mt.autoReset,z=Te.enabled,j=Te.autoUpdate,X=Te.needsUpdate,$=Te.type;be(),Mt.autoReset=T,Te.enabled=z,Te.autoUpdate=j,Te.needsUpdate=X,Te.type=$}function ye(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function We(T){let z=T.target;z.removeEventListener("dispose",We),Ut(z)}function Ut(T){Ht(T),Pe.remove(T)}function Ht(T){let z=Pe.get(T).programs;z!==void 0&&(z.forEach(function(j){Le.releaseProgram(j)}),T.isShaderMaterial&&Le.releaseShaderCache(T))}this.renderBufferDirect=function(T,z,j,X,$,ue){z===null&&(z=rt);let xe=$.isMesh&&$.matrixWorld.determinant()<0,Ne=pu(T,z,j,X,$);$e.setMaterial(X,xe);let De=j.index,Je=1;if(X.wireframe===!0){if(De=ce.getWireframeAttribute(j),De===void 0)return;Je=2}let tt=j.drawRange,Ie=j.attributes.position,_t=tt.start*Je,Ct=(tt.start+tt.count)*Je;ue!==null&&(_t=Math.max(_t,ue.start*Je),Ct=Math.min(Ct,(ue.start+ue.count)*Je)),De!==null?(_t=Math.max(_t,0),Ct=Math.min(Ct,De.count)):Ie!=null&&(_t=Math.max(_t,0),Ct=Math.min(Ct,Ie.count));let Nt=Ct-_t;if(Nt<0||Nt===1/0)return;Et.setup($,X,Ne,j,De);let Mn,yt=Ce;if(De!==null&&(Mn=ne.get(De),yt=mt,yt.setIndex(Mn)),$.isMesh)X.wireframe===!0?($e.setLineWidth(X.wireframeLinewidth*Lt()),yt.setMode(B.LINES)):yt.setMode(B.TRIANGLES);else if($.isLine){let Me=X.linewidth;Me===void 0&&(Me=1),$e.setLineWidth(Me*Lt()),$.isLineSegments?yt.setMode(B.LINES):$.isLineLoop?yt.setMode(B.LINE_LOOP):yt.setMode(B.LINE_STRIP)}else $.isPoints?yt.setMode(B.POINTS):$.isSprite&&yt.setMode(B.TRIANGLES);if($.isBatchedMesh)if($._multiDrawInstances!==null)yt.renderMultiDrawInstances($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount,$._multiDrawInstances);else if(dt.get("WEBGL_multi_draw"))yt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let Me=$._multiDrawStarts,li=$._multiDrawCounts,ut=$._multiDrawCount,Ln=De?ne.get(De).bytesPerElement:1,Ms=Pe.get(X).currentProgram.getUniforms();for(let Nn=0;Nn<ut;Nn++)Ms.setValue(B,"_gl_DrawID",Nn),yt.render(Me[Nn]/Ln,li[Nn])}else if($.isInstancedMesh)yt.renderInstances(_t,Nt,$.count);else if(j.isInstancedBufferGeometry){let Me=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,li=Math.min(j.instanceCount,Me);yt.renderInstances(_t,Nt,li)}else yt.render(_t,Nt)};function wt(T,z,j){T.transparent===!0&&T.side===Di&&T.forceSinglePass===!1?(T.side=Yn,T.needsUpdate=!0,Xr(T,z,j),T.side=_i,T.needsUpdate=!0,Xr(T,z,j),T.side=Di):Xr(T,z,j)}this.compile=function(T,z,j=null){j===null&&(j=T),p=Fe.get(j),p.init(z),S.push(p),j.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),T!==j&&T.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),p.setupLights();let X=new Set;return T.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let ue=$.material;if(ue)if(Array.isArray(ue))for(let xe=0;xe<ue.length;xe++){let Ne=ue[xe];wt(Ne,j,$),X.add(Ne)}else wt(ue,j,$),X.add(ue)}),S.pop(),p=null,X},this.compileAsync=function(T,z,j=null){let X=this.compile(T,z,j);return new Promise($=>{function ue(){if(X.forEach(function(xe){Pe.get(xe).currentProgram.isReady()&&X.delete(xe)}),X.size===0){$(T);return}setTimeout(ue,10)}dt.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let zn=null;function ci(T){zn&&zn(T)}function oa(){Zi.stop()}function aa(){Zi.start()}let Zi=new kb;Zi.setAnimationLoop(ci),typeof self<"u"&&Zi.setContext(self),this.setAnimationLoop=function(T){zn=T,Z.setAnimationLoop(T),T===null?Zi.stop():Zi.start()},Z.addEventListener("sessionstart",oa),Z.addEventListener("sessionend",aa),this.render=function(T,z){if(z!==void 0&&z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(z),z=Z.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,z,O),p=Fe.get(T,S.length),p.init(z),S.push(p),Ue.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),Q.setFromProjectionMatrix(Ue),Ae=this.localClippingEnabled,oe=he.init(this.clippingPlanes,Ae),g=Ee.get(T,w.length),g.init(),w.push(g),Z.enabled===!0&&Z.isPresenting===!0){let ue=x.xr.getDepthSensingMesh();ue!==null&&ca(ue,z,-1/0,x.sortObjects)}ca(T,z,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(ie,se),ft=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,ft&&qe.addToRenderList(g,T),this.info.render.frame++,oe===!0&&he.beginShadows();let j=p.state.shadowsArray;Te.render(j,T,z),oe===!0&&he.endShadows(),this.info.autoReset===!0&&this.info.reset();let X=g.opaque,$=g.transmissive;if(p.setupLights(),z.isArrayCamera){let ue=z.cameras;if($.length>0)for(let xe=0,Ne=ue.length;xe<Ne;xe++){let De=ue[xe];rr(X,$,T,De)}ft&&qe.render(T);for(let xe=0,Ne=ue.length;xe<Ne;xe++){let De=ue[xe];Ec(g,T,De,De.viewport)}}else $.length>0&&rr(X,$,T,z),ft&&qe.render(T),Ec(g,T,z);O!==null&&(L.updateMultisampleRenderTarget(O),L.updateRenderTargetMipmap(O)),T.isScene===!0&&T.onAfterRender(x,T,z),Et.resetDefaultState(),A=-1,E=null,S.pop(),S.length>0?(p=S[S.length-1],oe===!0&&he.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,w.pop(),w.length>0?g=w[w.length-1]:g=null};function ca(T,z,j,X){if(T.visible===!1)return;if(T.layers.test(z.layers)){if(T.isGroup)j=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(z);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||Q.intersectsSprite(T)){X&&ze.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ue);let xe=te.update(T),Ne=T.material;Ne.visible&&g.push(T,xe,Ne,j,ze.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||Q.intersectsObject(T))){let xe=te.update(T),Ne=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),ze.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),ze.copy(xe.boundingSphere.center)),ze.applyMatrix4(T.matrixWorld).applyMatrix4(Ue)),Array.isArray(Ne)){let De=xe.groups;for(let Je=0,tt=De.length;Je<tt;Je++){let Ie=De[Je],_t=Ne[Ie.materialIndex];_t&&_t.visible&&g.push(T,xe,_t,j,ze.z,Ie)}}else Ne.visible&&g.push(T,xe,Ne,j,ze.z,null)}}let ue=T.children;for(let xe=0,Ne=ue.length;xe<Ne;xe++)ca(ue[xe],z,j,X)}function Ec(T,z,j,X){let $=T.opaque,ue=T.transmissive,xe=T.transparent;p.setupLightsView(j),oe===!0&&he.setGlobalState(x.clippingPlanes,j),X&&$e.viewport(D.copy(X)),$.length>0&&jr($,z,j),ue.length>0&&jr(ue,z,j),xe.length>0&&jr(xe,z,j),$e.buffers.depth.setTest(!0),$e.buffers.depth.setMask(!0),$e.buffers.color.setMask(!0),$e.setPolygonOffset(!1)}function rr(T,z,j,X){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new gs(1,1,{generateMipmaps:!0,type:dt.has("EXT_color_buffer_half_float")||dt.has("EXT_color_buffer_float")?lc:ps,minFilter:qi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:gt.workingColorSpace}));let ue=p.state.transmissionRenderTarget[X.id],xe=X.viewport||D;ue.setSize(xe.z,xe.w);let Ne=x.getRenderTarget();x.setRenderTarget(ue),x.getClearColor(W),J=x.getClearAlpha(),J<1&&x.setClearColor(16777215,.5),x.clear(),ft&&qe.render(j);let De=x.toneMapping;x.toneMapping=Xs;let Je=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),oe===!0&&he.setGlobalState(x.clippingPlanes,X),jr(T,j,X),L.updateMultisampleRenderTarget(ue),L.updateRenderTargetMipmap(ue),dt.has("WEBGL_multisampled_render_to_texture")===!1){let tt=!1;for(let Ie=0,_t=z.length;Ie<_t;Ie++){let Ct=z[Ie],Nt=Ct.object,Mn=Ct.geometry,yt=Ct.material,Me=Ct.group;if(yt.side===Di&&Nt.layers.test(X.layers)){let li=yt.side;yt.side=Yn,yt.needsUpdate=!0,la(Nt,j,X,Mn,yt,Me),yt.side=li,yt.needsUpdate=!0,tt=!0}}tt===!0&&(L.updateMultisampleRenderTarget(ue),L.updateRenderTargetMipmap(ue))}x.setRenderTarget(Ne),x.setClearColor(W,J),Je!==void 0&&(X.viewport=Je),x.toneMapping=De}function jr(T,z,j){let X=z.isScene===!0?z.overrideMaterial:null;for(let $=0,ue=T.length;$<ue;$++){let xe=T[$],Ne=xe.object,De=xe.geometry,Je=X===null?xe.material:X,tt=xe.group;Ne.layers.test(j.layers)&&la(Ne,z,j,De,Je,tt)}}function la(T,z,j,X,$,ue){T.onBeforeRender(x,z,j,X,$,ue),T.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),$.onBeforeRender(x,z,j,X,T,ue),$.transparent===!0&&$.side===Di&&$.forceSinglePass===!1?($.side=Yn,$.needsUpdate=!0,x.renderBufferDirect(j,z,X,$,T,ue),$.side=_i,$.needsUpdate=!0,x.renderBufferDirect(j,z,X,$,T,ue),$.side=Di):x.renderBufferDirect(j,z,X,$,T,ue),T.onAfterRender(x,z,j,X,$,ue)}function Xr(T,z,j){z.isScene!==!0&&(z=rt);let X=Pe.get(T),$=p.state.lights,ue=p.state.shadowsArray,xe=$.state.version,Ne=Le.getParameters(T,$.state,ue,z,j),De=Le.getProgramCacheKey(Ne),Je=X.programs;X.environment=T.isMeshStandardMaterial?z.environment:null,X.fog=z.fog,X.envMap=(T.isMeshStandardMaterial?G:M).get(T.envMap||X.environment),X.envMapRotation=X.environment!==null&&T.envMap===null?z.environmentRotation:T.envMapRotation,Je===void 0&&(T.addEventListener("dispose",We),Je=new Map,X.programs=Je);let tt=Je.get(De);if(tt!==void 0){if(X.currentProgram===tt&&X.lightsStateVersion===xe)return Ac(T,Ne),tt}else Ne.uniforms=Le.getUniforms(T),T.onBeforeCompile(Ne,x),tt=Le.acquireProgram(Ne,De),Je.set(De,tt),X.uniforms=Ne.uniforms;let Ie=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ie.clippingPlanes=he.uniform),Ac(T,Ne),X.needsLights=gu(T),X.lightsStateVersion=xe,X.needsLights&&(Ie.ambientLightColor.value=$.state.ambient,Ie.lightProbe.value=$.state.probe,Ie.directionalLights.value=$.state.directional,Ie.directionalLightShadows.value=$.state.directionalShadow,Ie.spotLights.value=$.state.spot,Ie.spotLightShadows.value=$.state.spotShadow,Ie.rectAreaLights.value=$.state.rectArea,Ie.ltc_1.value=$.state.rectAreaLTC1,Ie.ltc_2.value=$.state.rectAreaLTC2,Ie.pointLights.value=$.state.point,Ie.pointLightShadows.value=$.state.pointShadow,Ie.hemisphereLights.value=$.state.hemi,Ie.directionalShadowMap.value=$.state.directionalShadowMap,Ie.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Ie.spotShadowMap.value=$.state.spotShadowMap,Ie.spotLightMatrix.value=$.state.spotLightMatrix,Ie.spotLightMap.value=$.state.spotLightMap,Ie.pointShadowMap.value=$.state.pointShadowMap,Ie.pointShadowMatrix.value=$.state.pointShadowMatrix),X.currentProgram=tt,X.uniformsList=null,tt}function Mc(T){if(T.uniformsList===null){let z=T.currentProgram.getUniforms();T.uniformsList=Fo.seqWithValue(z.seq,T.uniforms)}return T.uniformsList}function Ac(T,z){let j=Pe.get(T);j.outputColorSpace=z.outputColorSpace,j.batching=z.batching,j.batchingColor=z.batchingColor,j.instancing=z.instancing,j.instancingColor=z.instancingColor,j.instancingMorph=z.instancingMorph,j.skinning=z.skinning,j.morphTargets=z.morphTargets,j.morphNormals=z.morphNormals,j.morphColors=z.morphColors,j.morphTargetsCount=z.morphTargetsCount,j.numClippingPlanes=z.numClippingPlanes,j.numIntersection=z.numClipIntersection,j.vertexAlphas=z.vertexAlphas,j.vertexTangents=z.vertexTangents,j.toneMapping=z.toneMapping}function pu(T,z,j,X,$){z.isScene!==!0&&(z=rt),L.resetTextureUnits();let ue=z.fog,xe=X.isMeshStandardMaterial?z.environment:null,Ne=O===null?x.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:Rn,De=(X.isMeshStandardMaterial?G:M).get(X.envMap||xe),Je=X.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,tt=!!j.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ie=!!j.morphAttributes.position,_t=!!j.morphAttributes.normal,Ct=!!j.morphAttributes.color,Nt=Xs;X.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Nt=x.toneMapping);let Mn=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,yt=Mn!==void 0?Mn.length:0,Me=Pe.get(X),li=p.state.lights;if(oe===!0&&(Ae===!0||T!==E)){let Hn=T===E&&X.id===A;he.setState(X,T,Hn)}let ut=!1;X.version===Me.__version?(Me.needsLights&&Me.lightsStateVersion!==li.state.version||Me.outputColorSpace!==Ne||$.isBatchedMesh&&Me.batching===!1||!$.isBatchedMesh&&Me.batching===!0||$.isBatchedMesh&&Me.batchingColor===!0&&$.colorTexture===null||$.isBatchedMesh&&Me.batchingColor===!1&&$.colorTexture!==null||$.isInstancedMesh&&Me.instancing===!1||!$.isInstancedMesh&&Me.instancing===!0||$.isSkinnedMesh&&Me.skinning===!1||!$.isSkinnedMesh&&Me.skinning===!0||$.isInstancedMesh&&Me.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Me.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Me.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Me.instancingMorph===!1&&$.morphTexture!==null||Me.envMap!==De||X.fog===!0&&Me.fog!==ue||Me.numClippingPlanes!==void 0&&(Me.numClippingPlanes!==he.numPlanes||Me.numIntersection!==he.numIntersection)||Me.vertexAlphas!==Je||Me.vertexTangents!==tt||Me.morphTargets!==Ie||Me.morphNormals!==_t||Me.morphColors!==Ct||Me.toneMapping!==Nt||Me.morphTargetsCount!==yt)&&(ut=!0):(ut=!0,Me.__version=X.version);let Ln=Me.currentProgram;ut===!0&&(Ln=Xr(X,z,$));let Ms=!1,Nn=!1,or=!1,Dt=Ln.getUniforms(),$n=Me.uniforms;if($e.useProgram(Ln.program)&&(Ms=!0,Nn=!0,or=!0),X.id!==A&&(A=X.id,Nn=!0),Ms||E!==T){$e.buffers.depth.getReversed()?(fe.copy(T.projectionMatrix),YA(fe),KA(fe),Dt.setValue(B,"projectionMatrix",fe)):Dt.setValue(B,"projectionMatrix",T.projectionMatrix),Dt.setValue(B,"viewMatrix",T.matrixWorldInverse);let Ai=Dt.map.cameraPosition;Ai!==void 0&&Ai.setValue(B,je.setFromMatrixPosition(T.matrixWorld)),et.logarithmicDepthBuffer&&Dt.setValue(B,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Dt.setValue(B,"isOrthographic",T.isOrthographicCamera===!0),E!==T&&(E=T,Nn=!0,or=!0)}if($.isSkinnedMesh){Dt.setOptional(B,$,"bindMatrix"),Dt.setOptional(B,$,"bindMatrixInverse");let Hn=$.skeleton;Hn&&(Hn.boneTexture===null&&Hn.computeBoneTexture(),Dt.setValue(B,"boneTexture",Hn.boneTexture,L))}$.isBatchedMesh&&(Dt.setOptional(B,$,"batchingTexture"),Dt.setValue(B,"batchingTexture",$._matricesTexture,L),Dt.setOptional(B,$,"batchingIdTexture"),Dt.setValue(B,"batchingIdTexture",$._indirectTexture,L),Dt.setOptional(B,$,"batchingColorTexture"),$._colorsTexture!==null&&Dt.setValue(B,"batchingColorTexture",$._colorsTexture,L));let ar=j.morphAttributes;if((ar.position!==void 0||ar.normal!==void 0||ar.color!==void 0)&&Ke.update($,j,Ln),(Nn||Me.receiveShadow!==$.receiveShadow)&&(Me.receiveShadow=$.receiveShadow,Dt.setValue(B,"receiveShadow",$.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&($n.envMap.value=De,$n.flipEnvMap.value=De.isCubeTexture&&De.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&z.environment!==null&&($n.envMapIntensity.value=z.environmentIntensity),Nn&&(Dt.setValue(B,"toneMappingExposure",x.toneMappingExposure),Me.needsLights&&mu($n,or),ue&&X.fog===!0&&ge.refreshFogUniforms($n,ue),ge.refreshMaterialUniforms($n,X,K,ae,p.state.transmissionRenderTarget[T.id]),Fo.upload(B,Mc(Me),$n,L)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Fo.upload(B,Mc(Me),$n,L),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Dt.setValue(B,"center",$.center),Dt.setValue(B,"modelViewMatrix",$.modelViewMatrix),Dt.setValue(B,"normalMatrix",$.normalMatrix),Dt.setValue(B,"modelMatrix",$.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let Hn=X.uniformsGroups;for(let Ai=0,ti=Hn.length;Ai<ti;Ai++){let As=Hn[Ai];F.update(As,Ln),F.bind(As,Ln)}}return Ln}function mu(T,z){T.ambientLightColor.needsUpdate=z,T.lightProbe.needsUpdate=z,T.directionalLights.needsUpdate=z,T.directionalLightShadows.needsUpdate=z,T.pointLights.needsUpdate=z,T.pointLightShadows.needsUpdate=z,T.spotLights.needsUpdate=z,T.spotLightShadows.needsUpdate=z,T.rectAreaLights.needsUpdate=z,T.hemisphereLights.needsUpdate=z}function gu(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(T,z,j){Pe.get(T.texture).__webglTexture=z,Pe.get(T.depthTexture).__webglTexture=j;let X=Pe.get(T);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=j===void 0,X.__autoAllocateDepthBuffer||dt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,z){let j=Pe.get(T);j.__webglFramebuffer=z,j.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(T,z=0,j=0){O=T,C=z,P=j;let X=!0,$=null,ue=!1,xe=!1;if(T){let De=Pe.get(T);if(De.__useDefaultFramebuffer!==void 0)$e.bindFramebuffer(B.FRAMEBUFFER,null),X=!1;else if(De.__webglFramebuffer===void 0)L.setupRenderTarget(T);else if(De.__hasExternalTextures)L.rebindTextures(T,Pe.get(T.texture).__webglTexture,Pe.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Ie=T.depthTexture;if(De.__boundDepthTexture!==Ie){if(Ie!==null&&Pe.has(Ie)&&(T.width!==Ie.image.width||T.height!==Ie.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(T)}}let Je=T.texture;(Je.isData3DTexture||Je.isDataArrayTexture||Je.isCompressedArrayTexture)&&(xe=!0);let tt=Pe.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(tt[z])?$=tt[z][j]:$=tt[z],ue=!0):T.samples>0&&L.useMultisampledRTT(T)===!1?$=Pe.get(T).__webglMultisampledFramebuffer:Array.isArray(tt)?$=tt[j]:$=tt,D.copy(T.viewport),V.copy(T.scissor),H=T.scissorTest}else D.copy(we).multiplyScalar(K).floor(),V.copy(He).multiplyScalar(K).floor(),H=ht;if($e.bindFramebuffer(B.FRAMEBUFFER,$)&&X&&$e.drawBuffers(T,$),$e.viewport(D),$e.scissor(V),$e.setScissorTest(H),ue){let De=Pe.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+z,De.__webglTexture,j)}else if(xe){let De=Pe.get(T.texture),Je=z||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.__webglTexture,j||0,Je)}A=-1},this.readRenderTargetPixels=function(T,z,j,X,$,ue,xe){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ne=Pe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&xe!==void 0&&(Ne=Ne[xe]),Ne){$e.bindFramebuffer(B.FRAMEBUFFER,Ne);try{let De=T.texture,Je=De.format,tt=De.type;if(!et.textureFormatReadable(Je)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!et.textureTypeReadable(tt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=T.width-X&&j>=0&&j<=T.height-$&&B.readPixels(z,j,X,$,ot.convert(Je),ot.convert(tt),ue)}finally{let De=O!==null?Pe.get(O).__webglFramebuffer:null;$e.bindFramebuffer(B.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(T,z,j,X,$,ue,xe){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ne=Pe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&xe!==void 0&&(Ne=Ne[xe]),Ne){let De=T.texture,Je=De.format,tt=De.type;if(!et.textureFormatReadable(Je))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!et.textureTypeReadable(tt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(z>=0&&z<=T.width-X&&j>=0&&j<=T.height-$){$e.bindFramebuffer(B.FRAMEBUFFER,Ne);let Ie=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Ie),B.bufferData(B.PIXEL_PACK_BUFFER,ue.byteLength,B.STREAM_READ),B.readPixels(z,j,X,$,ot.convert(Je),ot.convert(tt),0);let _t=O!==null?Pe.get(O).__webglFramebuffer:null;$e.bindFramebuffer(B.FRAMEBUFFER,_t);let Ct=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await XA(B,Ct,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Ie),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,ue),B.deleteBuffer(Ie),B.deleteSync(Ct),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,z=null,j=0){T.isTexture!==!0&&(Wa("WebGLRenderer: copyFramebufferToTexture function signature has changed."),z=arguments[0]||null,T=arguments[1]);let X=Math.pow(2,-j),$=Math.floor(T.image.width*X),ue=Math.floor(T.image.height*X),xe=z!==null?z.x:0,Ne=z!==null?z.y:0;L.setTexture2D(T,0),B.copyTexSubImage2D(B.TEXTURE_2D,j,0,0,xe,Ne,$,ue),$e.unbindTexture()},this.copyTextureToTexture=function(T,z,j=null,X=null,$=0){T.isTexture!==!0&&(Wa("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,T=arguments[1],z=arguments[2],$=arguments[3]||0,j=null);let ue,xe,Ne,De,Je,tt,Ie,_t,Ct,Nt=T.isCompressedTexture?T.mipmaps[$]:T.image;j!==null?(ue=j.max.x-j.min.x,xe=j.max.y-j.min.y,Ne=j.isBox3?j.max.z-j.min.z:1,De=j.min.x,Je=j.min.y,tt=j.isBox3?j.min.z:0):(ue=Nt.width,xe=Nt.height,Ne=Nt.depth||1,De=0,Je=0,tt=0),X!==null?(Ie=X.x,_t=X.y,Ct=X.z):(Ie=0,_t=0,Ct=0);let Mn=ot.convert(z.format),yt=ot.convert(z.type),Me;z.isData3DTexture?(L.setTexture3D(z,0),Me=B.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(L.setTexture2DArray(z,0),Me=B.TEXTURE_2D_ARRAY):(L.setTexture2D(z,0),Me=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,z.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,z.unpackAlignment);let li=B.getParameter(B.UNPACK_ROW_LENGTH),ut=B.getParameter(B.UNPACK_IMAGE_HEIGHT),Ln=B.getParameter(B.UNPACK_SKIP_PIXELS),Ms=B.getParameter(B.UNPACK_SKIP_ROWS),Nn=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,Nt.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Nt.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,De),B.pixelStorei(B.UNPACK_SKIP_ROWS,Je),B.pixelStorei(B.UNPACK_SKIP_IMAGES,tt);let or=T.isDataArrayTexture||T.isData3DTexture,Dt=z.isDataArrayTexture||z.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){let $n=Pe.get(T),ar=Pe.get(z),Hn=Pe.get($n.__renderTarget),Ai=Pe.get(ar.__renderTarget);$e.bindFramebuffer(B.READ_FRAMEBUFFER,Hn.__webglFramebuffer),$e.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ai.__webglFramebuffer);for(let ti=0;ti<Ne;ti++)or&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Pe.get(T).__webglTexture,$,tt+ti),T.isDepthTexture?(Dt&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Pe.get(z).__webglTexture,$,Ct+ti),B.blitFramebuffer(De,Je,ue,xe,Ie,_t,ue,xe,B.DEPTH_BUFFER_BIT,B.NEAREST)):Dt?B.copyTexSubImage3D(Me,$,Ie,_t,Ct+ti,De,Je,ue,xe):B.copyTexSubImage2D(Me,$,Ie,_t,Ct+ti,De,Je,ue,xe);$e.bindFramebuffer(B.READ_FRAMEBUFFER,null),$e.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Dt?T.isDataTexture||T.isData3DTexture?B.texSubImage3D(Me,$,Ie,_t,Ct,ue,xe,Ne,Mn,yt,Nt.data):z.isCompressedArrayTexture?B.compressedTexSubImage3D(Me,$,Ie,_t,Ct,ue,xe,Ne,Mn,Nt.data):B.texSubImage3D(Me,$,Ie,_t,Ct,ue,xe,Ne,Mn,yt,Nt):T.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,$,Ie,_t,ue,xe,Mn,yt,Nt.data):T.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,$,Ie,_t,Nt.width,Nt.height,Mn,Nt.data):B.texSubImage2D(B.TEXTURE_2D,$,Ie,_t,ue,xe,Mn,yt,Nt);B.pixelStorei(B.UNPACK_ROW_LENGTH,li),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ut),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Ln),B.pixelStorei(B.UNPACK_SKIP_ROWS,Ms),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Nn),$===0&&z.generateMipmaps&&B.generateMipmap(Me),$e.unbindTexture()},this.copyTextureToTexture3D=function(T,z,j=null,X=null,$=0){return T.isTexture!==!0&&(Wa("WebGLRenderer: copyTextureToTexture3D function signature has changed."),j=arguments[0]||null,X=arguments[1]||null,T=arguments[2],z=arguments[3],$=arguments[4]||0),Wa('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,z,j,X,$)},this.initRenderTarget=function(T){Pe.get(T).__webglFramebuffer===void 0&&L.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?L.setTextureCube(T,0):T.isData3DTexture?L.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?L.setTexture2DArray(T,0):L.setTexture2D(T,0),$e.unbindTexture()},this.resetState=function(){C=0,P=0,O=null,$e.reset(),Et.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return hs}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=gt._getDrawingBufferColorSpace(e),t.unpackColorSpace=gt._getUnpackColorSpace()}};var dd=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Re(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ud=class extends $t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ji,this.environmentIntensity=1,this.environmentRotation=new ji,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Xo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Vf,this.updateRanges=[],this.version=0,this.uuid=Ui()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ui()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ui()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Fn=new U,Ur=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyMatrix4(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyNormalMatrix(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.transformDirection(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=ki(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ki(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ki(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ki(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ki(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array),r=Tt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new an(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},nc=class extends Jn{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new Re(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Co,Fa=new U,Ro=new U,Io=new U,Po=new Be,Ba=new Be,zb=new st,Fl=new U,za=new U,Bl=new U,Y_=new Be,Qh=new Be,K_=new Be,hd=class extends $t{constructor(e=new nc){if(super(),this.isSprite=!0,this.type="Sprite",Co===void 0){Co=new Sn;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Xo(t,5);Co.setIndex([0,1,2,0,2,3]),Co.setAttribute("position",new Ur(n,3,0,!1)),Co.setAttribute("uv",new Ur(n,2,3,!1))}this.geometry=Co,this.material=e,this.center=new Be(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ro.setFromMatrixScale(this.matrixWorld),zb.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Io.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ro.multiplyScalar(-Io.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;zl(Fl.set(-.5,-.5,0),Io,o,Ro,s,r),zl(za.set(.5,-.5,0),Io,o,Ro,s,r),zl(Bl.set(.5,.5,0),Io,o,Ro,s,r),Y_.set(0,0),Qh.set(1,0),K_.set(1,1);let a=e.ray.intersectTriangle(Fl,za,Bl,!1,Fa);if(a===null&&(zl(za.set(-.5,.5,0),Io,o,Ro,s,r),Qh.set(0,1),a=e.ray.intersectTriangle(Fl,Bl,za,!1,Fa),a===null))return;let c=e.ray.origin.distanceTo(Fa);c<e.near||c>e.far||t.push({distance:c,point:Fa.clone(),uv:Ws.getInterpolation(Fa,Fl,za,Bl,Y_,Qh,K_,new Be),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function zl(i,e,t,n,s,r){Po.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Ba.x=r*Po.x-s*Po.y,Ba.y=s*Po.x+r*Po.y):Ba.copy(Po),i.copy(e),i.x+=Ba.x,i.y+=Ba.y,i.applyMatrix4(zb)}var Z_=new U,J_=new St,Q_=new St,GI=new U,eb=new st,$l=new U,ef=new ri,tb=new st,tf=new vs,fd=class extends Wt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Jv,this.bindMatrix=new st,this.bindMatrixInverse=new st,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Zn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$l),this.boundingBox.expandByPoint($l)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ri),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$l),this.boundingSphere.expandByPoint($l)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ef.copy(this.boundingSphere),ef.applyMatrix4(s),e.ray.intersectsSphere(ef)!==!1&&(tb.copy(s).invert(),tf.copy(e.ray).applyMatrix4(tb),!(this.boundingBox!==null&&tf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,tf)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new St,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Jv?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===bA?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;J_.fromBufferAttribute(s.attributes.skinIndex,e),Q_.fromBufferAttribute(s.attributes.skinWeight,e),Z_.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=Q_.getComponent(r);if(o!==0){let a=J_.getComponent(r);eb.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(GI.copy(Z_).applyMatrix4(eb),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},ic=class extends $t{constructor(){super(),this.isBone=!0,this.type="Bone"}},pd=class extends gn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=Cn,d=Cn,u,h){super(null,o,a,c,l,d,s,r,u,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},nb=new st,WI=new st,md=class i{constructor(e=[],t=[]){this.uuid=Ui(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new st)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new st;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:WI;nb.multiplyMatrices(a,t[r]),nb.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new pd(t,e,e,vi,Oi);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new ic),this.bones.push(o),this.boneInverses.push(new st().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Fr=class extends an{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Lo=new st,ib=new st,Hl=[],sb=new Zn,qI=new st,$a=new Wt,Ha=new ri,gd=class extends Wt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Fr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,qI)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Lo),sb.copy(e.boundingBox).applyMatrix4(Lo),this.boundingBox.union(sb)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ri),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Lo),Ha.copy(e.boundingSphere).applyMatrix4(Lo),this.boundingSphere.union(Ha)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if($a.geometry=this.geometry,$a.material=this.material,$a.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ha.copy(this.boundingSphere),Ha.applyMatrix4(n),e.ray.intersectsSphere(Ha)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Lo),ib.multiplyMatrices(n,Lo),$a.matrixWorld=ib,$a.raycast(e,Hl);for(let o=0,a=Hl.length;o<a;o++){let c=Hl[o];c.instanceId=r,c.object=this,t.push(c)}Hl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Fr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new pd(new Float32Array(s*this.count),s,this.count,Ap,Oi));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Yo=class extends Jn{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new Re(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},vd=new U,_d=new U,rb=new st,Va=new vs,Vl=new ri,nf=new U,ob=new U,Ko=class extends $t{constructor(e=new Sn,t=new Yo){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)vd.fromBufferAttribute(t,s-1),_d.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=vd.distanceTo(_d);e.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vl.copy(n.boundingSphere),Vl.applyMatrix4(s),Vl.radius+=r,e.ray.intersectsSphere(Vl)===!1)return;rb.copy(s).invert(),Va.copy(e.ray).applyMatrix4(rb);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,d=n.index,h=n.attributes.position;if(d!==null){let f=Math.max(0,o.start),v=Math.min(d.count,o.start+o.count);for(let _=f,g=v-1;_<g;_+=l){let p=d.getX(_),w=d.getX(_+1),S=Gl(this,e,Va,c,p,w);S&&t.push(S)}if(this.isLineLoop){let _=d.getX(v-1),g=d.getX(f),p=Gl(this,e,Va,c,_,g);p&&t.push(p)}}else{let f=Math.max(0,o.start),v=Math.min(h.count,o.start+o.count);for(let _=f,g=v-1;_<g;_+=l){let p=Gl(this,e,Va,c,_,_+1);p&&t.push(p)}if(this.isLineLoop){let _=Gl(this,e,Va,c,v-1,f);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Gl(i,e,t,n,s,r){let o=i.geometry.attributes.position;if(vd.fromBufferAttribute(o,s),_d.fromBufferAttribute(o,r),t.distanceSqToSegment(vd,_d,nf,ob)>n)return;nf.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(nf);if(!(c<e.near||c>e.far))return{distance:c,point:ob.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var ab=new U,cb=new U,sc=class extends Ko{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)ab.fromBufferAttribute(t,s),cb.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ab.distanceTo(cb);e.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},bd=class extends Ko{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},rc=class extends Jn{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Re(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},lb=new st,op=new vs,Wl=new ri,ql=new U,yd=class extends $t{constructor(e=new Sn,t=new rc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wl.copy(n.boundingSphere),Wl.applyMatrix4(s),Wl.radius+=r,e.ray.intersectsSphere(Wl)===!1)return;lb.copy(s).invert(),op.copy(e.ray).applyMatrix4(lb);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let h=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let v=h,_=f;v<_;v++){let g=l.getX(v);ql.fromBufferAttribute(u,g),db(ql,g,c,s,e,t,this)}}else{let h=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let v=h,_=f;v<_;v++)ql.fromBufferAttribute(u,v),db(ql,v,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function db(i,e,t,n,s,r,o){let a=op.distanceSqToPoint(i);if(a<t){let c=new U;op.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var xd=class extends gn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var wd=class i extends Sn{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let d=[],u=[],h=[],f=[],v=0,_=[],g=n/2,p=0;w(),o===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(d),this.setAttribute("position",new qt(u,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(f,2));function w(){let x=new U,k=new U,C=0,P=(t-e)/n;for(let O=0;O<=r;O++){let A=[],E=O/r,D=E*(t-e)+e;for(let V=0;V<=s;V++){let H=V/s,W=H*c+a,J=Math.sin(W),Y=Math.cos(W);k.x=D*J,k.y=-E*n+g,k.z=D*Y,u.push(k.x,k.y,k.z),x.set(J,P,Y).normalize(),h.push(x.x,x.y,x.z),f.push(H,1-E),A.push(v++)}_.push(A)}for(let O=0;O<s;O++)for(let A=0;A<r;A++){let E=_[A][O],D=_[A+1][O],V=_[A+1][O+1],H=_[A][O+1];(e>0||A!==0)&&(d.push(E,D,H),C+=3),(t>0||A!==r-1)&&(d.push(D,V,H),C+=3)}l.addGroup(p,C,0),p+=C}function S(x){let k=v,C=new Be,P=new U,O=0,A=x===!0?e:t,E=x===!0?1:-1;for(let V=1;V<=s;V++)u.push(0,g*E,0),h.push(0,E,0),f.push(.5,.5),v++;let D=v;for(let V=0;V<=s;V++){let W=V/s*c+a,J=Math.cos(W),Y=Math.sin(W);P.x=A*Y,P.y=g*E,P.z=A*J,u.push(P.x,P.y,P.z),h.push(0,E,0),C.x=J*.5+.5,C.y=Y*.5*E+.5,f.push(C.x,C.y),v++}for(let V=0;V<s;V++){let H=k+V,W=D+V;x===!0?d.push(W,W+1,H):d.push(W+1,W,H),O+=3}l.addGroup(p,O,x===!0?1:2),p+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var bi=class i extends Sn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,d=[],u=new U,h=new U,f=[],v=[],_=[],g=[];for(let p=0;p<=n;p++){let w=[],S=p/n,x=0;p===0&&o===0?x=.5/t:p===n&&c===Math.PI&&(x=-.5/t);for(let k=0;k<=t;k++){let C=k/t;u.x=-e*Math.cos(s+C*r)*Math.sin(o+S*a),u.y=e*Math.cos(o+S*a),u.z=e*Math.sin(s+C*r)*Math.sin(o+S*a),v.push(u.x,u.y,u.z),h.copy(u).normalize(),_.push(h.x,h.y,h.z),g.push(C+x,1-S),w.push(l++)}d.push(w)}for(let p=0;p<n;p++)for(let w=0;w<t;w++){let S=d[p][w+1],x=d[p][w],k=d[p+1][w],C=d[p+1][w+1];(p!==0||o>0)&&f.push(S,x,C),(p!==n-1||c<Math.PI)&&f.push(x,k,C)}this.setIndex(f),this.setAttribute("position",new qt(v,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Fi=class i extends Sn{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],d=new U,u=new U,h=new U;for(let f=0;f<=n;f++)for(let v=0;v<=s;v++){let _=v/s*r,g=f/n*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(_),u.y=(e+t*Math.cos(g))*Math.sin(_),u.z=t*Math.sin(g),a.push(u.x,u.y,u.z),d.x=e*Math.cos(_),d.y=e*Math.sin(_),h.subVectors(u,d).normalize(),c.push(h.x,h.y,h.z),l.push(v/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let v=1;v<=s;v++){let _=(s+1)*f+v-1,g=(s+1)*(f-1)+v-1,p=(s+1)*(f-1)+v,w=(s+1)*f+v;o.push(_,g,w),o.push(g,p,w)}this.setIndex(o),this.setAttribute("position",new qt(a,3)),this.setAttribute("normal",new qt(c,3)),this.setAttribute("uv",new qt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var oi=class extends Jn{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Re(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ib,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ji,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ai=class extends oi{static get type(){return"MeshPhysicalMaterial"}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Be(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return xn(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Re(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Re(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Re(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function jl(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function jI(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function XI(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function ub(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function $b(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push.apply(t,o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Ks=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ap=class extends Ks{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Qv,endingEnd:Qv}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case e_:r=e,a=2*t-n;break;case t_:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case e_:o=e,c=2*n-t;break;case t_:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,d=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*d,this._offsetNext=o*d}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,d=this._offsetPrev,u=this._offsetNext,h=this._weightPrev,f=this._weightNext,v=(n-t)/(s-t),_=v*v,g=_*v,p=-h*g+2*h*_-h*v,w=(1+h)*g+(-1.5-2*h)*_+(-.5+h)*v+1,S=(-1-f)*g+(1.5+f)*_+.5*v,x=f*g-f*_;for(let k=0;k!==a;++k)r[k]=p*o[d+k]+w*o[l+k]+S*o[c+k]+x*o[u+k];return r}},cp=class extends Ks{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,d=(n-t)/(s-t),u=1-d;for(let h=0;h!==a;++h)r[h]=o[l+h]*u+o[c+h]*d;return r}},lp=class extends Ks{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},yi=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=jl(t,this.TimeBufferType),this.values=jl(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:jl(e.times,Array),values:jl(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new lp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new cp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ap(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Go:t=this.InterpolantFactoryMethodDiscrete;break;case Wo:t=this.InterpolantFactoryMethodLinear;break;case Ah:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Go;case this.InterpolantFactoryMethodLinear:return Wo;case this.InterpolantFactoryMethodSmooth:return Ah}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&jI(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ah,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],d=e[a+1];if(l!==d&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,h=u-n,f=u+n;for(let v=0;v!==n;++v){let _=t[u+v];if(_!==t[h+v]||_!==t[f+v]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,h=o*n;for(let f=0;f!==n;++f)t[h+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};yi.prototype.TimeBufferType=Float32Array;yi.prototype.ValueBufferType=Float32Array;yi.prototype.DefaultInterpolation=Wo;var Zs=class extends yi{constructor(e,t,n){super(e,t,n)}};Zs.prototype.ValueTypeName="bool";Zs.prototype.ValueBufferType=Array;Zs.prototype.DefaultInterpolation=Go;Zs.prototype.InterpolantFactoryMethodLinear=void 0;Zs.prototype.InterpolantFactoryMethodSmooth=void 0;var Sd=class extends yi{};Sd.prototype.ValueTypeName="color";var _s=class extends yi{};_s.prototype.ValueTypeName="number";var dp=class extends Ks{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let d=l+a;l!==d;l+=4)Kn.slerpFlat(r,0,o,l-a,o,l,c);return r}},bs=class extends yi{InterpolantFactoryMethodLinear(e){return new dp(this.times,this.values,this.getValueSize(),e)}};bs.prototype.ValueTypeName="quaternion";bs.prototype.InterpolantFactoryMethodSmooth=void 0;var Js=class extends yi{constructor(e,t,n){super(e,t,n)}};Js.prototype.ValueTypeName="string";Js.prototype.ValueBufferType=Array;Js.prototype.DefaultInterpolation=Go;Js.prototype.InterpolantFactoryMethodLinear=void 0;Js.prototype.InterpolantFactoryMethodSmooth=void 0;var ys=class extends yi{};ys.prototype.ValueTypeName="vector";var Ed=class{constructor(e="",t=-1,n=[],s=yA){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Ui(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(KI(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,o=n.length;r!==o;++r)t.push(yi.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let d=XI(c);c=ub(c,1,d),l=ub(l,1,d),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new _s(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],d=l.name.match(r);if(d&&d.length>1){let u=d[1],h=s[u];h||(s[u]=h=[]),h.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,h,f,v,_){if(f.length!==0){let g=[],p=[];$b(f,g,p,v),g.length!==0&&_.push(new u(h,g,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let u=0;u<l.length;u++){let h=l[u].keys;if(!(!h||h.length===0))if(h[0].morphTargets){let f={},v;for(v=0;v<h.length;v++)if(h[v].morphTargets)for(let _=0;_<h[v].morphTargets.length;_++)f[h[v].morphTargets[_]]=-1;for(let _ in f){let g=[],p=[];for(let w=0;w!==h[v].morphTargets.length;++w){let S=h[v];g.push(S.time),p.push(S.morphTarget===_?1:0)}s.push(new _s(".morphTargetInfluence["+_+"]",g,p))}c=f.length*o}else{let f=".bones["+t[u].name+"]";n(ys,f+".position",h,"pos",s),n(bs,f+".quaternion",h,"rot",s),n(ys,f+".scale",h,"scl",s)}}return s.length===0?null:new this(r,c,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function YI(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return _s;case"vector":case"vector2":case"vector3":case"vector4":return ys;case"color":return Sd;case"quaternion":return bs;case"bool":case"boolean":return Zs;case"string":return Js}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function KI(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=YI(i.type);if(i.times===void 0){let t=[],n=[];$b(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var qs={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},up=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){a++,r===!1&&s.onStart!==void 0&&s.onStart(d,o,a),r=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return c?c(d):d},this.setURLModifier=function(d){return c=d,this},this.addHandler=function(d,u){return l.push(d,u),this},this.removeHandler=function(d){let u=l.indexOf(d);return u!==-1&&l.splice(u,2),this},this.getHandler=function(d){for(let u=0,h=l.length;u<h;u+=2){let f=l[u],v=l[u+1];if(f.global&&(f.lastIndex=0),f.test(d))return v}return null}}},ZI=new up,xs=class{constructor(e){this.manager=e!==void 0?e:ZI,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};xs.DEFAULT_MATERIAL_NAME="__DEFAULT";var ls={},hp=class extends Error{constructor(e,t){super(e),this.response=t}},oc=class extends xs{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=qs.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(ls[e]!==void 0){ls[e].push({onLoad:t,onProgress:n,onError:s});return}ls[e]=[],ls[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let d=ls[e],u=l.body.getReader(),h=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=h?parseInt(h):0,v=f!==0,_=0,g=new ReadableStream({start(p){w();function w(){u.read().then(({done:S,value:x})=>{if(S)p.close();else{_+=x.byteLength;let k=new ProgressEvent("progress",{lengthComputable:v,loaded:_,total:f});for(let C=0,P=d.length;C<P;C++){let O=d[C];O.onProgress&&O.onProgress(k)}p.enqueue(x),w()}},S=>{p.error(S)})}}});return new Response(g)}else throw new hp(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(d=>new DOMParser().parseFromString(d,a));case"json":return l.json();default:if(a===void 0)return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),h=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(h);return l.arrayBuffer().then(v=>f.decode(v))}}}).then(l=>{qs.add(e,l);let d=ls[e];delete ls[e];for(let u=0,h=d.length;u<h;u++){let f=d[u];f.onLoad&&f.onLoad(l)}}).catch(l=>{let d=ls[e];if(d===void 0)throw this.manager.itemError(e),l;delete ls[e];for(let u=0,h=d.length;u<h;u++){let f=d[u];f.onError&&f.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var fp=class extends xs{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=qs.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=Qa("img");function c(){d(),qs.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(u){d(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var Md=class extends xs{constructor(e){super(e)}load(e,t,n,s){let r=new gn,o=new fp(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Br=class extends $t{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Re(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Ad=class extends Br{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Re(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},sf=new st,hb=new U,fb=new U,ac=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.map=null,this.mapPass=null,this.matrix=new st,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new tc,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;hb.setFromMatrixPosition(e.matrixWorld),t.position.copy(hb),fb.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fb),t.updateMatrixWorld(),sf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(sf),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(sf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},pp=class extends ac{constructor(){super(new wn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=qo*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Td=class extends Br{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.target=new $t,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new pp}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},pb=new st,Ga=new U,rf=new U,mp=class extends ac{constructor(){super(new wn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Be(4,2),this._viewportCount=6,this._viewports=[new St(2,1,1,1),new St(0,1,1,1),new St(3,1,1,1),new St(1,1,1,1),new St(3,0,1,1),new St(1,0,1,1)],this._cubeDirections=[new U(1,0,0),new U(-1,0,0),new U(0,0,1),new U(0,0,-1),new U(0,1,0),new U(0,-1,0)],this._cubeUps=[new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,0,1),new U(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ga.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ga),rf.copy(n.position),rf.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(rf),n.updateMatrixWorld(),s.makeTranslation(-Ga.x,-Ga.y,-Ga.z),pb.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pb)}},Cd=class extends Br{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new mp}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},gp=class extends ac{constructor(){super(new Ys(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},zr=class extends Br{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.target=new $t,this.shadow=new gp}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Rd=class extends Br{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Qs=class{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Id=class extends xs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=qs.get(e);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return qs.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),qs.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});qs.add(e,c),r.manager.itemStart(e)}};var Lp="\\[\\]\\.:\\/",JI=new RegExp("["+Lp+"]","g"),Np="[^"+Lp+"]",QI="[^"+Lp.replace("\\.","")+"]",eP=/((?:WC+[\/:])*)/.source.replace("WC",Np),tP=/(WCOD+)?/.source.replace("WCOD",QI),nP=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Np),iP=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Np),sP=new RegExp("^"+eP+tP+nP+iP+"$"),rP=["material","materials","bones","map"],vp=class{constructor(e,t,n){let s=n||kt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},kt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(JI,"")}static parseTrackName(e){let t=sP.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);rP.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};kt.Composite=vp;kt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};kt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};kt.prototype.GetterByBindingType=[kt.prototype._getValue_direct,kt.prototype._getValue_array,kt.prototype._getValue_arrayElement,kt.prototype._getValue_toArray];kt.prototype.SetterByBindingTypeAndVersioning=[[kt.prototype._setValue_direct,kt.prototype._setValue_direct_setNeedsUpdate,kt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_array,kt.prototype._setValue_array_setNeedsUpdate,kt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_arrayElement,kt.prototype._setValue_arrayElement_setNeedsUpdate,kt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_fromArray,kt.prototype._setValue_fromArray_setNeedsUpdate,kt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var AO=new Float32Array(1);var mb=new st,Pd=class{constructor(e,t,n=0,s=1/0){this.ray=new vs(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ec,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return mb.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(mb),this}intersectObject(e,t=!0,n=[]){return _p(e,this,n,t),n.sort(gb),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)_p(e[s],this,n,t);return n.sort(gb),n}};function gb(i,e){return i.distance-e.distance}function _p(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)_p(r[o],e,t,!0)}}var cc=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(xn(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Ld=class extends sc{constructor(e=10,t=10,n=4473924,s=8947848){n=new Re(n),s=new Re(s);let r=t/2,o=e/t,a=e/2,c=[],l=[];for(let h=0,f=0,v=-a;h<=t;h++,v+=o){c.push(-a,0,v,a,0,v),c.push(v,0,-a,v,0,a);let _=h===r?n:s;_.toArray(l,f),f+=3,_.toArray(l,f),f+=3,_.toArray(l,f),f+=3,_.toArray(l,f),f+=3}let d=new Sn;d.setAttribute("position",new qt(c,3)),d.setAttribute("color",new qt(l,3));let u=new Yo({vertexColors:!0,toneMapped:!1});super(d,u),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var Nd=class extends ms{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:bp}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=bp);var Hb={type:"change"},kp={type:"start"},Gb={type:"end"},Bd=new vs,Vb=new Ni,oP=Math.cos(70*Ud.DEG2RAD),dn=new U,Qn=2*Math.PI,Pt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Dp=1e-6,zd=class extends Nd{constructor(e,t=null){super(e,t),this.state=Pt.NONE,this.enabled=!0,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:$r.ROTATE,MIDDLE:$r.DOLLY,RIGHT:$r.PAN},this.touches={ONE:Hr.ROTATE,TWO:Hr.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new Kn,this._lastTargetPosition=new U,this._quat=new Kn().setFromUnitVectors(e.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new cc,this._sphericalDelta=new cc,this._scale=1,this._panOffset=new U,this._rotateStart=new Be,this._rotateEnd=new Be,this._rotateDelta=new Be,this._panStart=new Be,this._panEnd=new Be,this._panDelta=new Be,this._dollyStart=new Be,this._dollyEnd=new Be,this._dollyDelta=new Be,this._dollyDirection=new U,this._mouse=new Be,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=cP.bind(this),this._onPointerDown=aP.bind(this),this._onPointerUp=lP.bind(this),this._onContextMenu=gP.bind(this),this._onMouseWheel=hP.bind(this),this._onKeyDown=fP.bind(this),this._onTouchStart=pP.bind(this),this._onTouchMove=mP.bind(this),this._onMouseDown=dP.bind(this),this._onMouseMove=uP.bind(this),this._interceptControlDown=vP.bind(this),this._interceptControlUp=_P.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Hb),this.update(),this.state=Pt.NONE}update(e=null){let t=this.object.position;dn.copy(t).sub(this.target),dn.applyQuaternion(this._quat),this._spherical.setFromVector3(dn),this.autoRotate&&this.state===Pt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Qn:n>Math.PI&&(n-=Qn),s<-Math.PI?s+=Qn:s>Math.PI&&(s-=Qn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(dn.setFromSpherical(this._spherical),dn.applyQuaternion(this._quatInverse),t.copy(this.target).add(dn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=dn.length();o=this._clampDistance(a*this._scale);let c=a-o;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let a=new U(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new U(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),o=dn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Bd.origin.copy(this.object.position),Bd.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Bd.direction))<oP?this.object.lookAt(this.target):(Vb.setFromNormalAndCoplanarPoint(this.object.up,this.target),Bd.intersectPlane(Vb,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Dp||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Dp||this._lastTargetPosition.distanceToSquared(this.target)>Dp?(this.dispatchEvent(Hb),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Qn/60*this.autoRotateSpeed*e:Qn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){dn.setFromMatrixColumn(t,0),dn.multiplyScalar(-e),this._panOffset.add(dn)}_panUp(e,t){this.screenSpacePanning===!0?dn.setFromMatrixColumn(t,1):(dn.setFromMatrixColumn(t,0),dn.crossVectors(this.object.up,dn)),dn.multiplyScalar(e),this._panOffset.add(dn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;dn.copy(s).sub(this.target);let r=dn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Qn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Qn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(Qn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(-Qn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(Qn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(-Qn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Qn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Qn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Be,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function aP(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function cP(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function lP(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Gb),this.state=Pt.NONE;break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function dP(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case $r.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Pt.DOLLY;break;case $r.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Pt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Pt.ROTATE}break;case $r.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Pt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Pt.PAN}break;default:this.state=Pt.NONE}this.state!==Pt.NONE&&this.dispatchEvent(kp)}function uP(i){switch(this.state){case Pt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Pt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Pt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function hP(i){this.enabled===!1||this.enableZoom===!1||this.state!==Pt.NONE||(i.preventDefault(),this.dispatchEvent(kp),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Gb))}function fP(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function pP(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Hr.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=Pt.TOUCH_ROTATE;break;case Hr.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=Pt.TOUCH_PAN;break;default:this.state=Pt.NONE}break;case 2:switch(this.touches.TWO){case Hr.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Pt.TOUCH_DOLLY_PAN;break;case Hr.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Pt.TOUCH_DOLLY_ROTATE;break;default:this.state=Pt.NONE}break;default:this.state=Pt.NONE}this.state!==Pt.NONE&&this.dispatchEvent(kp)}function mP(i){switch(this._trackPointer(i),this.state){case Pt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Pt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Pt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Pt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Pt.NONE}}function gP(i){this.enabled!==!1&&i.preventDefault()}function vP(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function _P(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function $d(i,e="#6366f1"){let t=document.createElement("canvas");t.width=512,t.height=112;let n=t.getContext("2d"),s=String(i||"Zone").slice(0,26);n.clearRect(0,0,t.width,t.height);let r=24;n.beginPath(),n.moveTo(r+8,12),n.lineTo(t.width-r-8,12),n.quadraticCurveTo(t.width-8,12,t.width-8,12+r),n.lineTo(t.width-8,t.height-12-r),n.quadraticCurveTo(t.width-8,t.height-12,t.width-r-8,t.height-12),n.lineTo(r+8,t.height-12),n.quadraticCurveTo(8,t.height-12,8,t.height-12-r),n.lineTo(8,12+r),n.quadraticCurveTo(8,12,r+8,12),n.closePath(),n.fillStyle="rgba(15, 23, 42, 0.86)",n.fill(),n.strokeStyle=e,n.lineWidth=4,n.stroke(),n.fillStyle=e,n.beginPath(),n.arc(42,56,10,0,Math.PI*2),n.fill(),n.font="600 34px system-ui, -apple-system, Segoe UI, sans-serif",n.fillStyle="#f8fafc",n.textBaseline="middle",n.fillText(s,66,58,t.width-90);let o=new xd(t);o.colorSpace=Kt,o.anisotropy=4;let a=new nc({map:o,transparent:!0,depthTest:!1}),c=new hd(a);return c.scale.set(4.2,.92,1),c.renderOrder=20,c}var Hd=new Map;function hc(i,e={}){let t=`${i}|${e.roughness??.75}|${e.metalness??.05}|${e.opacity??1}|${e.emissive||""}|${e.emissiveIntensity??0}`;return Hd.has(t)||Hd.set(t,new oi({color:new Re(i||"#94a3b8"),roughness:e.roughness??.75,metalness:e.metalness??.05,transparent:(e.opacity??1)<1,opacity:e.opacity??1,emissive:e.emissive?new Re(e.emissive):new Re(0),emissiveIntensity:e.emissiveIntensity??0,side:e.side||_i})),Hd.get(t)}function fc(i,e,t=0,n=0,s=0,r=!0,o=!0){let a=new Wt(i,e);return a.position.set(t,n,s),a.castShadow=r,a.receiveShadow=o,a}function Ze(i,e,t,n,s,r,o,a={}){return fc(new jt(i,e,t),hc(n,a),s,r,o,a.cast!==!1,a.receive!==!1)}function ws(i,e,t,n,s,r,o,a=12,c={}){return fc(new wd(i,e,t,a),hc(n,c),s,r,o)}function Qe(i,e=0){let t=Number(i);return Number.isFinite(t)?t:e}function Op(i){i.traverse(e=>{e.geometry&&e.geometry.dispose(),e.isSprite&&e.material?.map&&e.material.map.dispose(),e.material&&!Array.from(Hd.values()).includes(e.material)&&(Array.isArray(e.material)?e.material.forEach(t=>t.dispose()):e.material.dispose())})}var Vd=class{constructor(){this.group=new vt,this.group.name="OfficeFurniture",this.clickTargets=[],this.obstacles=[],this.zoneCenters=new Map,this.sprites=[]}build(e){let t=e.bounds||{min_x:-26,max_x:26,min_z:-20,max_z:20};return this.buildGround(t),(e.zones||[]).forEach(n=>this.buildZone(n)),(e.obstacles||[]).forEach(n=>this.buildObstacle(n)),(e.workstations||[]).forEach(n=>this.buildWorkstation(n)),this.buildMeetingArea(e),this.buildReception(e),this.buildBreakRoom(e),this.buildDecor(e,t),{group:this.group,obstacles:this.obstacles,zoneCenters:this.zoneCenters,clickTargets:this.clickTargets,sprites:this.sprites}}buildGround(e){let t=Qe(e.max_x,26)-Qe(e.min_x,-26)+4,n=Qe(e.max_z,20)-Qe(e.min_z,-20)+4,s=(Qe(e.max_x,26)+Qe(e.min_x,-26))/2,r=(Qe(e.max_z,20)+Qe(e.min_z,-20))/2,o=Ze(t,.16,n,"#dbe4ee",s,-.1,r,{cast:!1,roughness:.9});o.name="ground",this.group.add(o);let a=new Ld(Math.max(t,n),Math.round(Math.max(t,n)/2),11977940,13358561);a.position.set(s,-.01,r),a.material.transparent=!0,a.material.opacity=.45,this.group.add(a);let c="#e2e8f0";this.group.add(Ze(t,.45,.22,c,s,.22,r-n/2+.11,{opacity:.85})),this.group.add(Ze(t,.45,.22,c,s,.22,r+n/2-.11,{opacity:.85})),this.group.add(Ze(.22,.45,n,c,s-t/2+.11,.22,r,{opacity:.85})),this.group.add(Ze(.22,.45,n,c,s+t/2-.11,.22,r,{opacity:.85}))}buildZone(e){let t=e.metadata||{},n=t.bounds||{},s=Qe(n.min_x,NaN),r=Qe(n.max_x,NaN),o=Qe(n.min_z,NaN),a=Qe(n.max_z,NaN);Number.isFinite(s)||(s=Qe(e.x,0)-Qe(e.width,8)/2),Number.isFinite(r)||(r=Qe(e.x,0)+Qe(e.width,8)/2),Number.isFinite(o)||(o=Qe(e.z,0)-Qe(e.depth,7)/2),Number.isFinite(a)||(a=Qe(e.z,0)+Qe(e.depth,7)/2);let c=(s+r)/2,l=(o+a)/2,d=Math.max(1,r-s),u=Math.max(1,a-o),h=t.color||e.color||"#6366f1",f=String(e.zone_code||e.code||e.name||"zone");this.zoneCenters.set(f,{x:c,z:l,name:e.name||f,color:h,bounds:{min_x:s,max_x:r,min_z:o,max_z:a}});let v=Ze(d,.035,u,h,c,.02,l,{cast:!1,roughness:.9,opacity:.14});v.userData={zoneCode:f,clickable:"zone"},this.clickTargets.push(v),this.group.add(v),this.group.add(Ze(d-.6,.015,u-.6,"#f8fafc",c,.045,l,{cast:!1,opacity:.55,roughness:.95})),this.group.add(Ze(Math.min(3.2,d*.45),.018,Math.min(2.2,u*.35),h,c,.06,l,{cast:!1,opacity:.22,roughness:.95}));let _={opacity:.42,roughness:.35,cast:!1},g=.62,p=.12,w=Math.max(.5,(d-3)/2);w>.6&&(this.group.add(Ze(w,g,p,h,s+w/2,g/2+.05,o,_)),this.group.add(Ze(w,g,p,h,r-w/2,g/2+.05,o,_)),this.group.add(Ze(w,g,p,h,s+w/2,g/2+.05,a,_)),this.group.add(Ze(w,g,p,h,r-w/2,g/2+.05,a,_)));let S=Math.max(.5,(u-3)/2);S>.6&&(this.group.add(Ze(p,g,S,h,s,g/2+.05,o+S/2,_)),this.group.add(Ze(p,g,S,h,s,g/2+.05,a-S/2,_)),this.group.add(Ze(p,g,S,h,r,g/2+.05,o+S/2,_)),this.group.add(Ze(p,g,S,h,r,g/2+.05,a-S/2,_)));let x=$d(e.name||f,h);x.position.set(c,2.45,l),x.userData={zoneCode:f,clickable:"zone"},this.clickTargets.push(x),this.group.add(x),this.sprites.push(x),(t.obstacles||[]).forEach(k=>this.buildObstacle({...k,zone_code:f}))}buildObstacle(e){let t=Qe(e.x),n=Qe(e.z),s=Qe(e.width,1),r=Qe(e.depth,1);if(s<=0||r<=0)return;let o=String(e.type||"obstacle");if(o==="desk"||o==="workstation"||o==="meeting_table"){this.obstacles.push({x:t,z:n,width:s,depth:r,type:o,code:e.code||null});return}let a=o==="wall"?.7:.85,c=o==="wall"?"#94a3b8":e.color||"#cbd5e1",l=Ze(s,a,r,c,t,a/2+.05,n,{opacity:.68,roughness:.5});l.userData={obstacleCode:e.code||o,clickable:"obstacle"},this.group.add(l),this.obstacles.push({x:t,z:n,width:s,depth:r,type:o,code:e.code||null})}buildWorkstation(e){let t=e.metadata||{},n=Qe(t.desk_x,Qe(e.x,0)),s=Qe(t.desk_z,Qe(e.z,0)),r=Qe(t.desk_width,Qe(e.width,2.2)),o=Qe(t.desk_depth,Qe(e.depth,1.1)),a=Qe(t.chair_x,Qe(e.x,n)),c=Qe(t.chair_z,Qe(e.z,s+1.2)),l=e.color||"#6366f1",d=c>s?0:Math.PI,u=new vt;u.position.set(n,0,s),u.rotation.y=d,u.add(Ze(r,.09,o,"#c9a782",0,.76,0,{roughness:.6}));for(let f of[-1,1])for(let v of[-1,1])u.add(Ze(.08,.72,.08,"#475569",f*(r/2-.16),.38,v*(o/2-.14)));u.add(Ze(.34,.03,.22,"#334155",0,.82,-o*.28)),u.add(Ze(.06,.26,.06,"#334155",0,.96,-o*.28)),u.add(Ze(.92,.56,.06,"#1e293b",0,1.28,-o*.28)),u.add(Ze(.84,.47,.02,l,0,1.28,-o*.28+.04,{emissive:l,emissiveIntensity:.42,roughness:.25})),u.add(Ze(.62,.025,.2,"#e2e8f0",0,.82,.12)),u.add(Ze(.1,.025,.15,"#e2e8f0",.44,.82,.12)),u.add(ws(.055,.05,.12,"#f8fafc",-r*.36,.86,.14,10)),r>1.8&&(u.add(ws(.08,.06,.14,"#d97706",r*.38,.88,-.22,8)),u.add(fc(new bi(.13,8,8),hc("#22c55e"),r*.38,1.02,-.22))),this.group.add(u);let h=this.makeChair(l);h.position.set(a,0,c),h.rotation.y=d,this.group.add(h),this.obstacles.push({x:n,z:s,width:r,depth:o,type:"desk",code:e.code||null}),this.obstacles.some(f=>f.type==="meeting_table"&&Math.hypot(f.x-n,f.z-s)<.2)}makeChair(e="#475569"){let t=new vt;return t.add(ws(.28,.28,.05,"#334155",0,.05,0,10)),t.add(ws(.045,.045,.4,"#475569",0,.27,0,8)),t.add(Ze(.48,.09,.46,e,0,.49,0)),t.add(Ze(.46,.52,.08,e,0,.78,-.2)),t}buildMeetingArea(e){let t=e.meeting_seats||[],n=0,s=-1;if(t.length){let a=t[0].metadata||{};n=Qe(a.meeting_x,t.reduce((c,l)=>c+Qe(l.x),0)/t.length),s=Qe(a.meeting_z,t.reduce((c,l)=>c+Qe(l.z),0)/t.length)}else if(e.obstacles?.some(a=>a.type==="meeting_table")){let a=e.obstacles.find(c=>c.type==="meeting_table");n=Qe(a.x),s=Qe(a.z)}let r=new vt;r.position.set(n,0,s),r.add(Ze(5,.1,3,"#b4835a",0,.74,0,{roughness:.55}));for(let a of[-1,1])for(let c of[-1,1])r.add(ws(.07,.07,.7,"#334155",a*2,.36,c*1,10));r.add(Ze(1.1,.02,.7,"#e2e8f0",0,.8,0,{cast:!1})),this.group.add(r),this.obstacles.some(a=>a.type==="meeting_table")||this.obstacles.push({x:n,z:s,width:5,depth:3,type:"meeting_table",code:"MEETING"}),t.forEach(a=>{let c=this.makeChair("#6366f1");c.position.set(Qe(a.x),0,Qe(a.z)),c.rotation.y=Qe(a.rotation,0),this.group.add(c)});let o=new vt;o.add(Ze(4,1.6,.08,"#f8fafc",0,1.35,0)),o.add(Ze(4.1,.06,.12,"#64748b",0,.55,0)),o.add(Ze(.08,1.7,.08,"#64748b",-1.9,.85,0)),o.add(Ze(.08,1.7,.08,"#64748b",1.9,.85,0)),o.add(Ze(1.2,.16,.02,"#6366f1",-.8,1.65,.06)),o.add(Ze(1.6,.08,.02,"#94a3b8",.4,1.25,.06)),o.position.set(n,0,s-4.6),this.group.add(o)}buildReception(e){let s=new vt;s.position.set(-19.5,0,-1.2),s.add(Ze(4.4,1.05,1,"#334155",0,.52,0)),s.add(Ze(4.6,.1,1.15,"#6366f1",0,1.08,0)),s.add(Ze(1.4,.6,.06,"#1e293b",0,.55,.54,{emissive:"#6366f1",emissiveIntensity:.25})),this.group.add(s),this.obstacles.push({x:-19.5,z:-1.2,width:4.4,depth:1,type:"reception",code:"RECEPTION"});let r=$d("Reception","#64748b");r.position.set(-19.5,2.3,-1.2),this.group.add(r),this.sprites.push(r)}buildBreakRoom(e){let s=new vt;s.position.set(19.5,0,-1.2),s.add(Ze(7.2,.02,4.6,"#f59e0b",0,.06,0,{cast:!1,opacity:.18}));for(let o of[-1.35,1.35])s.add(Ze(2.6,.34,.8,"#14b8a6",-.8,.36,o)),s.add(Ze(2.6,.55,.18,"#0f766e",-.8,.7,o+(o<0?-.32:.32)));s.add(Ze(1.4,.08,.9,"#c9a782",-.8,.34,0)),s.add(Ze(1.2,.9,.75,"#475569",2.3,.45,-1.2)),s.add(Ze(.45,.5,.4,"#1e293b",2.3,1.15,-1.2)),s.add(ws(.22,.22,.9,"#38bdf8",2.75,.45,1.2,12,{opacity:.75})),s.add(ws(.25,.25,.25,"#0284c7",2.75,1.02,1.2,12)),this.group.add(s),this.obstacles.push({x:19.5+2.3,z:-1.2-1.2,width:1.2,depth:.75,type:"counter",code:"COFFEE"});let r=$d("Break Room","#f59e0b");r.position.set(19.5,2.3,-1.2),this.group.add(r),this.sprites.push(r)}buildDecor(e,t){[[-23,.5],[-11,-3.2],[11,-3.2],[23,.5],[-6,4.4],[6,4.4]].forEach(([r,o])=>{if(r<t.min_x||r>t.max_x||o<t.min_z||o>t.max_z)return;let a=new vt;a.add(ws(.24,.18,.36,"#d97706",0,.18,0,10)),a.add(ws(.03,.03,.5,"#15803d",0,.55,0,6)),a.add(fc(new bi(.34,10,8),hc("#22c55e"),0,.92,0)),a.add(fc(new bi(.24,8,8),hc("#16a34a"),.18,1.12,.08)),a.position.set(r,0,o),this.group.add(a)});let s=new vt;s.add(Ze(1.8,1.8,.35,"#92400e",0,.9,0));for(let r=0;r<3;r++){s.add(Ze(1.6,.08,.3,"#b45309",0,.45+r*.5,.04));for(let o=0;o<6;o++)s.add(Ze(.16,.3,.22,["#6366f1","#ef4444","#22c55e","#f59e0b","#0ea5e9","#ec4899"][(r+o)%6],-.65+o*.25,.64+r*.5,.05))}s.position.set(-23.2,0,2.4),this.group.add(s)}};var Wb=["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac","#d8a07b"],qb=["#1e1b18","#3b2417","#6b4423","#a16207","#4b5563","#111827"],wi={IDLE:"#94a3b8",WORKING:"#3b82f6",RESEARCHING:"#06b6d4",COMMUNICATING:"#f59e0b",MEETING:"#a855f7",WAITING:"#eab308",COMPLETED:"#22c55e",ERROR:"#ef4444",PAUSED:"#f97316",OFFLINE:"#475569"};function bP(i){let e=2166136261;for(let t=0;t<String(i||"avatar").length;t++)e^=String(i).charCodeAt(t),e=Math.imul(e,16777619);return Math.abs(e)}function xi(i,e={}){return new oi({color:new Re(i),roughness:e.roughness??.65,metalness:e.metalness??.05,emissive:e.emissive?new Re(e.emissive):new Re(0),emissiveIntensity:e.emissiveIntensity??0})}function Ot(i,e,t=0,n=0,s=0){let r=new Wt(i,e);return r.position.set(t,n,s),r.castShadow=!0,r.receiveShadow=!0,r}function yP(i,e,t){let n=new Re(i),s=new Re(e);return"#"+n.lerp(s,t).getHexString()}function pc(i={},e={}){let t=bP(i.avatar||i.employee_code||i.name||i.id),n=e.departmentColor||i.department?.color||i.color||"#6366f1",s=Wb[t%Wb.length],r=qb[(t>>3)%qb.length],o=yP(n,"#f8fafc",.18+t%5*.04),a=["#1e293b","#334155","#475569","#312e81","#0f172a"][(t>>5)%5],c=t%3===0,l=t%4===1,d=!0,u={skin:xi(s),hair:xi(r,{roughness:.9}),shirt:xi(o),pants:xi(a),shoes:xi("#111827",{roughness:.45}),eye:xi("#0f172a",{roughness:.2}),accent:xi(n,{emissive:n,emissiveIntensity:.2}),white:xi("#f8fafc")},h=new vt;h.name=`avatar-${i.id??i.agent_id??"unknown"}`,h.userData.agentId=i.id??i.agent_id,h.userData.clickable="agent";let f=Ot(new Fi(.44,.045,8,28),xi(wi.IDLE,{emissive:wi.IDLE,emissiveIntensity:.6}),0,.045,0);f.rotation.x=Math.PI/2,f.castShadow=!1,f.name="statusRing",h.add(f);let v=Ot(new Fi(.58,.035,8,32),xi("#facc15",{emissive:"#facc15",emissiveIntensity:.9}),0,.035,0);v.rotation.x=Math.PI/2,v.visible=!1,v.castShadow=!1,v.name="selectRing",h.add(v);let _=new vt;_.name="body",h.add(_);let g=new vt;g.name="leftLeg",g.position.set(-.12,.86,0),g.add(Ot(new jt(.17,.42,.19),u.pants,0,-.21,0));let p=new vt;p.name="leftShin",p.position.set(0,-.42,0),p.add(Ot(new jt(.15,.4,.17),u.pants,0,-.2,0)),p.add(Ot(new jt(.18,.09,.28),u.shoes,0,-.42,.05)),g.add(p),_.add(g);let w=new vt;w.name="rightLeg",w.position.set(.12,.86,0),w.add(Ot(new jt(.17,.42,.19),u.pants,0,-.21,0));let S=new vt;S.name="rightShin",S.position.set(0,-.42,0),S.add(Ot(new jt(.15,.4,.17),u.pants,0,-.2,0)),S.add(Ot(new jt(.18,.09,.28),u.shoes,0,-.42,.05)),w.add(S),_.add(w);let x=new vt;x.name="torso",x.position.set(0,.86,0),_.add(x),x.add(Ot(new jt(.44,.56,.25),u.shirt,0,.28,0)),x.add(Ot(new jt(.46,.08,.27),u.accent,0,.55,0)),d&&(x.add(Ot(new jt(.12,.16,.015),u.white,.13,.34,.135)),x.add(Ot(new jt(.08,.03,.016),u.accent,.13,.37,.145)));function k(ie){let se=new vt;se.name=ie<0?"leftArm":"rightArm",se.position.set(ie*.28,.51,0),se.add(Ot(new jt(.14,.3,.15),u.shirt,0,-.15,0));let we=new vt;return we.name=ie<0?"leftForearm":"rightForearm",we.position.set(0,-.3,0),we.add(Ot(new jt(.12,.26,.13),u.skin,0,-.13,0)),we.add(Ot(new bi(.07,8,8),u.skin,0,-.29,0)),se.add(we),x.add(se),{upper:se,lower:we}}let C=k(-1),P=k(1),O=new vt;O.name="head",O.position.set(0,.65,0),x.add(O),O.add(Ot(new bi(.19,14,12),u.skin,0,.16,0));let A=Ot(new bi(.198,14,10,0,Math.PI*2,0,Math.PI*.56),u.hair,0,.18,-.01);if(O.add(A),O.add(Ot(new bi(.022,6,6),u.eye,-.065,.17,.172)),O.add(Ot(new bi(.022,6,6),u.eye,.065,.17,.172)),c){let ie=xi("#334155",{metalness:.4});O.add(Ot(new Fi(.055,.008,6,12),ie,-.065,.17,.175)),O.add(Ot(new Fi(.055,.008,6,12),ie,.065,.17,.175)),O.add(Ot(new jt(.03,.008,.008),ie,0,.17,.175))}if(l){let ie=xi("#1e293b");O.add(Ot(new Fi(.205,.016,6,16,Math.PI),ie,0,.17,0)),O.add(Ot(new jt(.05,.11,.06),u.accent,.2,.14,.02)),O.add(Ot(new jt(.06,.02,.02),ie,.18,.1,.15))}let E={body:_,torso:x,head:O,leftLeg:g,rightLeg:w,leftShin:p,rightShin:S,leftArm:C.upper,rightArm:P.upper,leftForearm:C.lower,rightForearm:P.lower,statusRing:f,selectRing:v},D=performance.now()/1e3,V="",H="IDLE",W=!1;function J(ie){H=String(ie||"IDLE").toUpperCase();let se=wi[H]||wi.IDLE;f.material.color.set(se),f.material.emissive.set(se);let we=H==="OFFLINE";Object.values(u).forEach(He=>{He.transparent=we,He.opacity=we?.55:1})}function Y(ie){W=!!ie,v.visible=W}function ae(ie,se,we={}){let He=String(we.animation_state||we.status||H||"IDLE").toUpperCase();He!==V&&(D=se,V=He);let ht=Math.max(0,se-D),Q=7.5;switch(_.position.y=0,_.rotation.x=0,x.rotation.set(0,0,0),O.rotation.set(0,0,0),g.rotation.set(0,0,0),w.rotation.set(0,0,0),p.rotation.set(0,0,0),S.rotation.set(0,0,0),C.upper.rotation.set(0,0,.07),P.upper.rotation.set(0,0,-.07),C.lower.rotation.set(0,0,0),P.lower.rotation.set(0,0,0),He){case"WALKING":{let oe=Math.sin(se*Q)*.55;g.rotation.x=oe,w.rotation.x=-oe,p.rotation.x=Math.max(0,-oe)*.7,S.rotation.x=Math.max(0,oe)*.7,C.upper.rotation.x=-oe*.7,P.upper.rotation.x=oe*.7,_.position.y=Math.abs(Math.sin(se*Q))*.045,x.rotation.x=.07;break}case"WORKING":{_.position.y=-.12,g.rotation.x=-1.05,w.rotation.x=-1.05,p.rotation.x=1.15,S.rotation.x=1.15,x.rotation.x=.13,O.rotation.x=.16,C.upper.rotation.x=-.95,P.upper.rotation.x=-.95,C.lower.rotation.x=-.55+Math.sin(se*15+t)*.12,P.lower.rotation.x=-.55+Math.cos(se*14+t)*.12;break}case"RESEARCHING":{O.rotation.y=Math.sin(se*1.4)*.45,O.rotation.x=.1,P.upper.rotation.x=-.75+Math.sin(se*2)*.12,P.lower.rotation.x=-.65,x.rotation.y=Math.sin(se*.8)*.1;break}case"COMMUNICATING":{let oe=Math.sin(se*6);O.rotation.x=oe*.08,O.rotation.z=Math.sin(se*2.3)*.09,P.upper.rotation.x=-.55+oe*.25,P.upper.rotation.z=-.35,P.lower.rotation.x=-.6,C.upper.rotation.x=-.25+Math.cos(se*3)*.15;break}case"MEETING":{_.position.y=-.14,g.rotation.x=-1.25,w.rotation.x=-1.25,p.rotation.x=1.3,S.rotation.x=1.3,x.rotation.x=.04,O.rotation.x=Math.sin(se*1.6+t)*.08,C.upper.rotation.x=-.7,P.upper.rotation.x=-.7,C.lower.rotation.x=-.5,P.lower.rotation.x=-.5;break}case"WAITING":{O.rotation.y=Math.sin(se*.9+t)*.35,_.position.y=Math.sin(se*1.8)*.012;break}case"COMPLETED":{let oe=ht<2.6?Math.sin(ht*5):0;C.upper.rotation.z=2.4+oe*.22,P.upper.rotation.z=-2.4-oe*.22,_.position.y=Math.abs(Math.sin(se*6))*.09,O.rotation.x=-.12;break}case"ERROR":{O.rotation.y=Math.sin(se*14)*.28,x.rotation.z=Math.sin(se*8)*.05,f.material.emissiveIntensity=.5+Math.abs(Math.sin(se*5))*1.2;break}case"OFFLINE":case"PAUSED":default:{_.position.y=Math.sin(se*1.4+t)*.008,O.rotation.y=Math.sin(se*.5+t)*.12,C.upper.rotation.z=.1,P.upper.rotation.z=-.1;break}}He!=="ERROR"&&(f.material.emissiveIntensity=W?1:.55),W&&(v.rotation.z=se*.7),f.scale.setScalar(1+Math.sin(se*2.5+t)*.03)}function K(){h.traverse(ie=>{ie.geometry&&ie.geometry.dispose(),ie.material&&ie.material.dispose()})}return J(i.status||"IDLE"),{group:h,parts:E,animate:ae,setStatus:J,setSelected:Y,dispose:K}}function Up(i,e){if(e===Rb)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===dc||e===kd){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)o.push(c);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===dc)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var Gd=class extends xs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Gp(t)}),this.register(function(t){return new Wp(t)}),this.register(function(t){return new em(t)}),this.register(function(t){return new tm(t)}),this.register(function(t){return new nm(t)}),this.register(function(t){return new jp(t)}),this.register(function(t){return new Xp(t)}),this.register(function(t){return new Yp(t)}),this.register(function(t){return new Kp(t)}),this.register(function(t){return new Vp(t)}),this.register(function(t){return new Zp(t)}),this.register(function(t){return new qp(t)}),this.register(function(t){return new Qp(t)}),this.register(function(t){return new Jp(t)}),this.register(function(t){return new $p(t)}),this.register(function(t){return new im(t)}),this.register(function(t){return new sm(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=Qs.extractUrlBase(e);o=Qs.resolveURL(l,this.path)}else o=Qs.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new oc(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(d){t(d),r.manager.itemEnd(e)},a)}catch(d){a(d)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Zb){try{o[pt.KHR_BINARY_GLTF]=new rm(e)}catch(u){s&&s(u);return}r=JSON.parse(o[pt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new hm(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let d=0;d<this.pluginCallbacks.length;d++){let u=this.pluginCallbacks[d](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let d=0;d<r.extensionsUsed.length;++d){let u=r.extensionsUsed[d],h=r.extensionsRequired||[];switch(u){case pt.KHR_MATERIALS_UNLIT:o[u]=new Hp;break;case pt.KHR_DRACO_MESH_COMPRESSION:o[u]=new om(r,this.dracoLoader);break;case pt.KHR_TEXTURE_TRANSFORM:o[u]=new am;break;case pt.KHR_MESH_QUANTIZATION:o[u]=new cm;break;default:h.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function xP(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var pt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},$p=class{constructor(e){this.parser=e,this.name=pt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,d=new Re(16777215);c.color!==void 0&&d.setRGB(c.color[0],c.color[1],c.color[2],Rn);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new zr(d),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Cd(d),l.distance=u;break;case"spot":l=new Td(d),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),l.decay=2,Ss(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},Hp=class{constructor(){this.name=pt.KHR_MATERIALS_UNLIT}getMaterialType(){return Xi}extendParams(e,t,n){let s=[];e.color=new Re(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Rn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Kt))}return Promise.all(s)}},Vp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Gp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Be(a,a)}return Promise.all(r)}},Wp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},qp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},jp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new Re(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Rn)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,Kt)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},Xp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},Yp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new Re().setRGB(a[0],a[1],a[2],Rn),Promise.all(r)}},Kp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Zp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new Re().setRGB(a[0],a[1],a[2],Rn),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,Kt)),Promise.all(r)}},Jp=class{constructor(e){this.parser=e,this.name=pt.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},Qp=class{constructor(e){this.parser=e,this.name=pt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:ai}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},em=class{constructor(e){this.parser=e,this.name=pt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},tm=class{constructor(e){this.parser=e,this.name=pt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},nm=class{constructor(e){this.parser=e,this.name=pt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},im=class{constructor(e){this.name=pt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,d=s.count,u=s.byteStride,h=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(d,u,h,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(d*u);return o.decodeGltfBuffer(new Uint8Array(f),d,u,h,s.mode,s.filter),f})})}else return null}},sm=class{constructor(e){this.name=pt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Si.TRIANGLES&&l.mode!==Si.TRIANGLE_STRIP&&l.mode!==Si.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(d=>(c[l]=d,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let d=l.pop(),u=d.isGroup?d.children:[d],h=l[0].count,f=[];for(let v of u){let _=new st,g=new U,p=new Kn,w=new U(1,1,1),S=new gd(v.geometry,v.material,h);for(let x=0;x<h;x++)c.TRANSLATION&&g.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,x),c.SCALE&&w.fromBufferAttribute(c.SCALE,x),S.setMatrixAt(x,_.compose(g,p,w));for(let x in c)if(x==="_COLOR_0"){let k=c[x];S.instanceColor=new Fr(k.array,k.itemSize,k.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&v.geometry.setAttribute(x,c[x]);$t.prototype.copy.call(S,v),this.parser.assignFinalMaterial(S),f.push(S)}return d.isGroup?(d.clear(),d.add(...f),d):f[0]}))}},Zb="glTF",mc=12,jb={JSON:1313821514,BIN:5130562},rm=class{constructor(e){this.name=pt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,mc),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Zb)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-mc,r=new DataView(e,mc),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===jb.JSON){let l=new Uint8Array(e,mc+o,a);this.content=n.decode(l)}else if(c===jb.BIN){let l=mc+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},om=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=pt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let d in o){let u=dm[d]||d.toLowerCase();a[u]=o[d]}for(let d in e.attributes){let u=dm[d]||d.toLowerCase();if(o[d]!==void 0){let h=n.accessors[e.attributes[d]],f=Jo[h.componentType];l[u]=f.name,c[u]=h.normalized===!0}}return t.getDependency("bufferView",r).then(function(d){return new Promise(function(u,h){s.decodeDracoFile(d,function(f){for(let v in f.attributes){let _=f.attributes[v],g=c[v];g!==void 0&&(_.normalized=g)}u(f)},a,l,Rn,h)})})}},am=class{constructor(){this.name=pt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},cm=class{constructor(){this.name=pt.KHR_MESH_QUANTIZATION}},Wd=class extends Ks{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,d=s-t,u=(n-t)/d,h=u*u,f=h*u,v=e*l,_=v-l,g=-2*f+3*h,p=f-h,w=1-g,S=p-h+u;for(let x=0;x!==a;x++){let k=o[_+x+a],C=o[_+x+c]*d,P=o[v+x+a],O=o[v+x]*d;r[x]=w*k+S*C+g*P+p*O}return r}},wP=new Kn,lm=class extends Wd{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return wP.fromArray(r).normalize().toArray(r),r}},Si={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Jo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Xb={9728:Cn,9729:Xn,9984:wp,9985:ja,9986:No,9987:qi},Yb={33071:us,33648:Za,10497:kr},Fp={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},dm={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},er={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},SP={CUBICSPLINE:void 0,LINEAR:Wo,STEP:Go},Bp={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function EP(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new oi({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:_i})),i.DefaultMaterial}function Vr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Ss(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function MP(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,d=e.length;l<d;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,d=e.length;l<d;l++){let u=e[l];if(n){let h=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(h)}if(s){let h=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(h)}if(r){let h=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(h)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let d=l[0],u=l[1],h=l[2];return n&&(i.morphAttributes.position=d),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=h),i.morphTargetsRelative=!0,i})}function AP(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function TP(i){let e,t=i.extensions&&i.extensions[pt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+zp(t.attributes):e=i.indices+":"+zp(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+zp(i.targets[n]);return e}function zp(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function um(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function CP(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var RP=new st,hm=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new xP,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new Md(this.options.manager):this.textureLoader=new Id(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new oc(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return Vr(r,a,s),Ss(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,d]of o.children.entries())r(d,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[pt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Qs.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Fp[s.type],a=Jo[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new an(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Fp[s.type],l=Jo[s.componentType],d=l.BYTES_PER_ELEMENT,u=d*c,h=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,v=s.normalized===!0,_,g;if(f&&f!==u){let p=Math.floor(h/f),w="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,S=t.cache.get(w);S||(_=new l(a,p*f,s.count*f/d),S=new Xo(_,f/d),t.cache.add(w,S)),g=new Ur(S,c,h%f/d,v)}else a===null?_=new l(s.count*c):_=new l(a,h,s.count*c),g=new an(_,c,v);if(s.sparse!==void 0){let p=Fp.SCALAR,w=Jo[s.sparse.indices.componentType],S=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,k=new w(o[1],S,s.sparse.count*p),C=new l(o[2],x,s.sparse.count*c);a!==null&&(g=new an(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let P=0,O=k.length;P<O;P++){let A=k[P];if(g.setX(A,C[P*c]),c>=2&&g.setY(A,C[P*c+1]),c>=3&&g.setZ(A,C[P*c+2]),c>=4&&g.setW(A,C[P*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=v}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(d){d.flipY=!1,d.name=o.name||a.name||"",d.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(d.name=a.uri);let h=(r.samplers||{})[o.sampler]||{};return d.magFilter=Xb[h.magFilter]||Xn,d.minFilter=Xb[h.minFilter]||qi,d.wrapS=Yb[h.wrapS]||kr,d.wrapT=Yb[h.wrapT]||kr,d.generateMipmaps=!d.isCompressedTexture&&d.minFilter!==Cn&&d.minFilter!==Xn,s.associations.set(d,{textures:e}),d}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1;if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(u){l=!0;let h=new Blob([u],{type:o.mimeType});return c=a.createObjectURL(h),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let d=Promise.resolve(c).then(function(u){return new Promise(function(h,f){let v=h;t.isImageBitmapLoader===!0&&(v=function(_){let g=new gn(_);g.needsUpdate=!0,h(g)}),t.load(Qs.resolveURL(u,r.path),v,void 0,f)})}).then(function(u){return l===!0&&a.revokeObjectURL(c),Ss(u,o),u.userData.mimeType=o.mimeType||CP(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=d,d}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[pt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[pt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[pt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new rc,Jn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Yo,Jn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return oi}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[pt.KHR_MATERIALS_UNLIT]){let u=s[pt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),l.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new Re(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let h=u.baseColorFactor;a.color.setRGB(h[0],h[1],h[2],Rn),a.opacity=h[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",u.baseColorTexture,Kt)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Di);let d=r.alphaMode||Bp.OPAQUE;if(d===Bp.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,d===Bp.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Xi&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Be(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Xi&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Xi){let u=r.emissiveFactor;a.emissive=new Re().setRGB(u[0],u[1],u[2],Rn)}return r.emissiveTexture!==void 0&&o!==Xi&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Kt)),Promise.all(l).then(function(){let u=new o(a);return r.name&&(u.name=r.name),Ss(u,r),t.associations.set(u,{materials:e}),r.extensions&&Vr(s,u,r),u})}createUniqueName(e){let t=kt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[pt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return Kb(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],d=TP(l),u=s[d];if(u)o.push(u.promise);else{let h;l.extensions&&l.extensions[pt.KHR_DRACO_MESH_COMPRESSION]?h=r(l):h=Kb(new Sn,l,t),s[d]={primitive:l,promise:h},o.push(h)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let d=o[c].material===void 0?EP(this.cache):this.getDependency("material",o[c].material);a.push(d)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(c){let l=c.slice(0,c.length-1),d=c[c.length-1],u=[];for(let f=0,v=d.length;f<v;f++){let _=d[f],g=o[f],p,w=l[f];if(g.mode===Si.TRIANGLES||g.mode===Si.TRIANGLE_STRIP||g.mode===Si.TRIANGLE_FAN||g.mode===void 0)p=r.isSkinnedMesh===!0?new fd(_,w):new Wt(_,w),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),g.mode===Si.TRIANGLE_STRIP?p.geometry=Up(p.geometry,kd):g.mode===Si.TRIANGLE_FAN&&(p.geometry=Up(p.geometry,dc));else if(g.mode===Si.LINES)p=new sc(_,w);else if(g.mode===Si.LINE_STRIP)p=new Ko(_,w);else if(g.mode===Si.LINE_LOOP)p=new bd(_,w);else if(g.mode===Si.POINTS)p=new yd(_,w);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&AP(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Ss(p,r),g.extensions&&Vr(s,p,g),t.assignFinalMaterial(p),u.push(p)}for(let f=0,v=u.length;f<v;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Vr(s,u[0],r),u[0];let h=new vt;r.extensions&&Vr(s,h,r),t.associations.set(h,{meshes:e});for(let f=0,v=u.length;f<v;f++)h.add(u[f]);return h})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new wn(Ud.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Ys(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Ss(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,d=o.length;l<d;l++){let u=o[l];if(u){a.push(u);let h=new st;r!==null&&h.fromArray(r.array,l*16),c.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new md(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],d=[];for(let u=0,h=s.channels.length;u<h;u++){let f=s.channels[u],v=s.samplers[f.sampler],_=f.target,g=_.node,p=s.parameters!==void 0?s.parameters[v.input]:v.input,w=s.parameters!==void 0?s.parameters[v.output]:v.output;_.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",w)),l.push(v),d.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(d)]).then(function(u){let h=u[0],f=u[1],v=u[2],_=u[3],g=u[4],p=[];for(let w=0,S=h.length;w<S;w++){let x=h[w],k=f[w],C=v[w],P=_[w],O=g[w];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let A=n._createAnimationTracks(x,k,C,P,O);if(A)for(let E=0;E<A.length;E++)p.push(A[E])}return new Ed(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,d=a.length;l<d;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let d=l[0],u=l[1],h=l[2];h!==null&&d.traverse(function(f){f.isSkinnedMesh&&f.bind(h,RP)});for(let f=0,v=u.length;f<v;f++)d.add(u[f]);return d})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let d;if(r.isBone===!0?d=new ic:l.length>1?d=new vt:l.length===1?d=l[0]:d=new $t,d!==l[0])for(let u=0,h=l.length;u<h;u++)d.add(l[u]);if(r.name&&(d.userData.name=r.name,d.name=o),Ss(d,r),r.extensions&&Vr(n,d,r),r.matrix!==void 0){let u=new st;u.fromArray(r.matrix),d.applyMatrix4(u)}else r.translation!==void 0&&d.position.fromArray(r.translation),r.rotation!==void 0&&d.quaternion.fromArray(r.rotation),r.scale!==void 0&&d.scale.fromArray(r.scale);return s.associations.has(d)||s.associations.set(d,{}),s.associations.get(d).nodes=e,d}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new vt;n.name&&(r.name=s.createUniqueName(n.name)),Ss(r,n),n.extensions&&Vr(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let d=0,u=c.length;d<u;d++)r.add(c[d]);let l=d=>{let u=new Map;for(let[h,f]of s.associations)(h instanceof Jn||h instanceof gn)&&u.set(h,f);return d.traverse(h=>{let f=s.associations.get(h);f!=null&&u.set(h,f)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];er[r.path]===er.weights?e.traverse(function(h){h.morphTargetInfluences&&c.push(h.name?h.name:h.uuid)}):c.push(a);let l;switch(er[r.path]){case er.weights:l=_s;break;case er.rotation:l=bs;break;case er.position:case er.scale:l=ys;break;default:switch(n.itemSize){case 1:l=_s;break;case 2:case 3:default:l=ys;break}break}let d=s.interpolation!==void 0?SP[s.interpolation]:Wo,u=this._getArrayFromAccessor(n);for(let h=0,f=c.length;h<f;h++){let v=new l(c[h]+"."+er[r.path],t.array,u,d);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(v),o.push(v)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=um(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof bs?lm:Wd;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function IP(i,e,t){let n=e.attributes,s=new Zn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new U(c[0],c[1],c[2]),new U(l[0],l[1],l[2])),a.normalized){let d=um(Jo[a.componentType]);s.min.multiplyScalar(d),s.max.multiplyScalar(d)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new U,c=new U;for(let l=0,d=r.length;l<d;l++){let u=r[l];if(u.POSITION!==void 0){let h=t.json.accessors[u.POSITION],f=h.min,v=h.max;if(f!==void 0&&v!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(v[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(v[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(v[2]))),h.normalized){let _=um(Jo[h.componentType]);c.multiplyScalar(_)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new ri;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Kb(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=dm[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return gt.workingColorSpace!==Rn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${gt.workingColorSpace}" not supported.`),Ss(i,e),IP(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?MP(i,e.targets,t):i})}var PP=new Gd,Jb=new Set;async function Qb(i,e={}){let t=i.model_url||i.metadata?.model_url||i.office_location?.metadata?.model_url;if(!t||Jb.has(t))return pc(i,e);Jb.add(t);try{let s=(await PP.loadAsync(t)).scene,r=new Zn().setFromObject(s),o=new U;if(r.getSize(o),o.y>.01){let u=1.75/o.y;s.scale.setScalar(u),s.position.y=-r.min.y*u}s.traverse(u=>{u.isMesh&&(u.castShadow=!0,u.receiveShadow=!0)});let a=new vt;a.userData.agentId=i.id??i.agent_id,a.userData.clickable="agent",a.add(s);let c=new oi({color:wi.IDLE,emissive:wi.IDLE,emissiveIntensity:.6}),l=new Wt(new Fi(.44,.045,8,28),c);l.rotation.x=Math.PI/2,l.position.y=.045,l.name="statusRing",a.add(l);let d=new Wt(new Fi(.58,.035,8,32),new oi({color:"#facc15",emissive:"#facc15",emissiveIntensity:.9}));return d.rotation.x=Math.PI/2,d.position.y=.035,d.visible=!1,d.name="selectRing",a.add(d),{group:a,parts:{statusRing:l,selectRing:d},isGlb:!0,setStatus(u){let h=wi[String(u||"IDLE").toUpperCase()]||wi.IDLE;c.color.set(h),c.emissive.set(h)},setSelected(u){d.visible=!!u},animate(u,h,f={}){let v=String(f.animation_state||f.status||"IDLE").toUpperCase();s.position.y=v==="WALKING"?Math.abs(Math.sin(h*8))*.05:Math.sin(h*1.5)*.012,v==="COMMUNICATING"||v==="RESEARCHING"?s.rotation.y=Math.sin(h*2)*.12:s.rotation.y=0},dispose(){a.traverse(u=>{u.geometry&&u.geometry.dispose(),u.material&&u.material.dispose()})}}}catch{return console.info("[office] GLB unavailable, using procedural avatar:",t),pc(i,e)}}var gc=class{constructor(e={},t=[],n={}){this.bounds={min_x:Number(e.min_x??-26),max_x:Number(e.max_x??26),min_z:Number(e.min_z??-20),max_z:Number(e.max_z??20)},this.cellSize=Number(n.cellSize||.8),this.agentRadius=Number(n.agentRadius??.35),this.wallMargin=Number(n.wallMargin??.4),this.cols=Math.max(2,Math.floor((this.bounds.max_x-this.bounds.min_x)/this.cellSize)),this.rows=Math.max(2,Math.floor((this.bounds.max_z-this.bounds.min_z)/this.cellSize)),this.setObstacles(t)}setObstacles(e=[]){this.obstacles=(Array.isArray(e)?e:[]).map(t=>({x:Number(t.x??0),z:Number(t.z??0),width:Number(t.width??0),depth:Number(t.depth??0),type:t.type||"obstacle",code:t.code||null})).filter(t=>t.width>0&&t.depth>0).map(t=>({...t,minX:t.x-t.width/2-this.agentRadius,maxX:t.x+t.width/2+this.agentRadius,minZ:t.z-t.depth/2-this.agentRadius,maxZ:t.z+t.depth/2+this.agentRadius})),this.blockedGrid=new Uint8Array(this.cols*this.rows);for(let t=0;t<this.rows;t++)for(let n=0;n<this.cols;n++){let{x:s,z:r}=this.cellCenter(n,t);this.blockedGrid[t*this.cols+n]=this.isPointBlocked(s,r)?1:0}}cellCenter(e,t){return{x:this.bounds.min_x+(e+.5)*this.cellSize,z:this.bounds.min_z+(t+.5)*this.cellSize}}worldToCell(e,t){let n=Math.min(this.cols-1,Math.max(0,Math.floor((e-this.bounds.min_x)/this.cellSize))),s=Math.min(this.rows-1,Math.max(0,Math.floor((t-this.bounds.min_z)/this.cellSize)));return{col:n,row:s}}isInsideBounds(e,t){let n=this.wallMargin;return e>=this.bounds.min_x+n&&e<=this.bounds.max_x-n&&t>=this.bounds.min_z+n&&t<=this.bounds.max_z-n}isPointBlocked(e,t){if(!this.isInsideBounds(e,t))return!0;for(let n of this.obstacles)if(e>=n.minX&&e<=n.maxX&&t>=n.minZ&&t<=n.maxZ)return!0;return!1}isBlockedCell(e,t){return e<0||t<0||e>=this.cols||t>=this.rows?!0:this.blockedGrid[t*this.cols+e]===1}nearestFreeCell(e,t){if(e=Math.max(0,Math.min(this.cols-1,e)),t=Math.max(0,Math.min(this.rows-1,t)),!this.isBlockedCell(e,t))return{col:e,row:t};let n=Math.max(this.cols,this.rows);for(let s=1;s<=n;s++){let r=null,o=1/0;for(let a=-s;a<=s;a++)for(let c=-s;c<=s;c++){if(Math.max(Math.abs(a),Math.abs(c))!==s)continue;let l=e+c,d=t+a;if(this.isBlockedCell(l,d))continue;let u=c*c+a*a;u<o&&(o=u,r={col:l,row:d})}if(r)return r}return null}nearestFreePoint(e,t){if(!this.isPointBlocked(e,t))return{x:e,z:t};let{col:n,row:s}=this.worldToCell(e,t),r=this.nearestFreeCell(n,s);return r?this.cellCenter(r.col,r.row):null}lineOfSight(e,t){let n=t.x-e.x,s=t.z-e.z,r=Math.hypot(n,s),o=Math.max(1,Math.ceil(r/(this.cellSize/3)));for(let a=0;a<=o;a++){let c=a/o;if(this.isPointBlocked(e.x+n*c,e.z+s*c))return!1}return!0}findPath(e,t){if(!e||!t||!Number.isFinite(Number(e.x))||!Number.isFinite(Number(t.x)))return[];let n={x:Number(e.x),z:Number(e.z)},s={x:Number(t.x),z:Number(t.z)},r=this.isPointBlocked(n.x,n.z),o=this.isPointBlocked(s.x,s.z);if(!r&&!o&&this.lineOfSight(n,s))return[n,s];let a=this.nearestFreeCell(this.worldToCell(n.x,n.z).col,this.worldToCell(n.x,n.z).row),c=this.nearestFreeCell(this.worldToCell(s.x,s.z).col,this.worldToCell(s.x,s.z).row);if(!a||!c)return[];let l=(E,D)=>D*this.cols+E,d=l(a.col,a.row),u=l(c.col,c.row),h=new Float64Array(this.cols*this.rows).fill(1/0),f=new Float64Array(this.cols*this.rows).fill(1/0),v=new Int32Array(this.cols*this.rows).fill(-1),_=new Uint8Array(this.cols*this.rows),g=[d],p=new Uint8Array(this.cols*this.rows);p[d]=1;let w=(E,D)=>{let V=Math.abs(E-c.col),H=Math.abs(D-c.row);return(Math.max(V,H)+(Math.SQRT2-1)*Math.min(V,H))*this.cellSize};h[d]=0,f[d]=w(a.col,a.row);let S=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]],x=!1;for(;g.length;){let E=0;for(let W=1;W<g.length;W++)f[g[W]]<f[g[E]]&&(E=W);let D=g.splice(E,1)[0];if(p[D]=0,D===u){x=!0;break}_[D]=1;let V=D%this.cols,H=Math.floor(D/this.cols);for(let[W,J,Y]of S){let ae=V+W,K=H+J;if(this.isBlockedCell(ae,K)||W!==0&&J!==0&&(this.isBlockedCell(V+W,H)||this.isBlockedCell(V,H+J)))continue;let ie=l(ae,K);if(_[ie])continue;let se=h[D]+Y*this.cellSize;se<h[ie]&&(v[ie]=D,h[ie]=se,f[ie]=se+w(ae,K),p[ie]||(g.push(ie),p[ie]=1))}}if(!x)return[];let k=[],C=u;for(;C!==-1&&(k.push(this.cellCenter(C%this.cols,Math.floor(C/this.cols))),C!==d);)C=v[C];k.reverse();let P=r?[...k]:[n,...k];o||P.push(s);let O=[P[0]],A=0;for(;A<P.length-1;){let E=A+1;for(let D=P.length-1;D>A+1;D--)if(this.lineOfSight(P[A],P[D])){E=D;break}O.push(P[E]),A=E}return O}};Ft();var LP=2,ey=.22,fm=.72;function NP(i,e,t){let n=(e-i+Math.PI)%(Math.PI*2)-Math.PI;return n<-Math.PI&&(n+=Math.PI*2),i+n*t}var qd=class{constructor(e,t={}){this.pathfinder=e,this.active=new Map,this.onArrival=t.onArrival||((n,s,r)=>this.reportArrival(n,s,r)),this.onStateChange=t.onStateChange||(()=>{})}setPathfinder(e){this.pathfinder=e,this.active.clear()}isMoving(e){return this.active.has(e)}stop(e){this.active.delete(e)}setDestination(e,t,n={}){if(!e||!t||!Number.isFinite(Number(t.x))||!Number.isFinite(Number(t.z)))return!1;let s=this.active.get(e),r=s?s.path[s.index]:n.from;if(!r)return!1;let o={x:Number(t.x),z:Number(t.z)};if(Math.hypot(o.x-r.x,o.z-r.z)<ey)return this.active.delete(e),!1;let a=this.pathfinder.findPath(r,o);return a.length?(this.active.set(e,{path:a,index:0,target:o,nextAnimation:n.nextAnimation||"WORKING"}),this.onStateChange(e,{animation_state:"WALKING"}),!0):!1}syncSnapshot(e,t){if(!Array.isArray(e))return;let n=new Set;for(let s of e){let r=s.agent_id??s.id;if(!r)continue;n.add(r);let o=t.get(r),a=o?{x:o.group.position.x,z:o.group.position.z}:s.position,c=s.target||(s.animation_state==="WALKING"?s.destination||s.movement_destination:null),l=c&&Number.isFinite(Number(c.x))?{x:Number(c.x),z:Number(c.z)}:null;l&&Math.hypot(l.x-Number(a?.x??0),l.z-Number(a?.z??0))>.45?this.setDestination(r,l,{from:a,nextAnimation:s.next_animation||"WORKING"}):this.isMoving(r)?(this.active.delete(r),o&&a&&o.group.position.set(Number(a.x),0,Number(a.z)),this.onStateChange(r,{status:s.status||"IDLE",animation_state:s.animation_state||s.status||"IDLE"})):s.animation_state==="WALKING"&&l&&o&&a&&this.reportArrival(r,a,"WORKING")}for(let s of Array.from(this.active.keys()))n.has(s)||this.active.delete(s)}update(e,t){let n=Math.min(e,.05),s=[];for(let[r,o]of t)this.active.has(r)&&s.push({id:r,x:o.group.position.x,z:o.group.position.z});for(let[r,o]of Array.from(this.active.entries())){let a=t.get(r);if(!a){this.active.delete(r);continue}let c=o.path[o.index+1];if(!c){this.finish(r,o,a);continue}let l=c.x-a.group.position.x,d=c.z-a.group.position.z,u=Math.hypot(l,d),h=LP*n,f,v;if(u<=h+ey){if(f=c.x,v=c.z,o.index++,o.index>=o.path.length-1){a.group.position.set(f,0,v),this.finish(r,o,a);continue}}else l/=u,d/=u,f=a.group.position.x+l*h,v=a.group.position.z+d*h;let _=0,g=0;for(let S of s){if(S.id===r)continue;let x=a.group.position.x-S.x,k=a.group.position.z-S.z,C=Math.hypot(x,k);if(C>.001&&C<fm){let P=(fm-C)/fm;_+=x/C*P*.45,g+=k/C*P*.45}}if(_||g){let S=f+_*n*2,x=v+g*n*2;this.pathfinder.isPointBlocked(S,x)||(f=S,v=x)}let p=f-a.group.position.x,w=v-a.group.position.z;if(a.group.position.set(f,0,v),Math.hypot(p,w)>1e-4){let S=Math.atan2(p,w);a.group.rotation.y=NP(a.group.rotation.y,S,Math.min(1,n*9))}a.movement=!0}}finish(e,t,n){let s=t.target||t.path.at(-1);n.group.position.set(s.x,0,s.z),n.movement=!1,this.active.delete(e);let r=t.nextAnimation||"WORKING",o={MEETING:"MEETING",IDLE:"IDLE",WAITING:"WAITING",PAUSED:"PAUSED",OFFLINE:"OFFLINE"};this.onStateChange(e,{status:o[r]||"WORKING",animation_state:r}),this.onArrival(e,{x:Number(s.x.toFixed(3)),z:Number(s.z.toFixed(3))},r)}async reportArrival(e,t,n){let s={agent_id:e,x:t.x,z:t.z};for(let r=0;r<2;r++)try{return await q.post("/office/movement-completed",s),!0}catch(o){if(r===0&&o?.status>=400&&o.status!==401)continue;return o?.status!==401&&console.warn("[office] movement-completed failed",o?.message),!1}return!1}};var jd=class{constructor(e,t={}){this.container=e,this.options=t,this.agents=new Map,this.raycaster=new Pd,this.pointer=new Be,this.cameraTween=null,this.disposed=!1,this.lastTime=performance.now()/1e3,this.frameCount=0,this.scene=new ud,this.scene.background=new Re("#eef2f7"),this.scene.fog=new dd("#eef2f7",65,120);let n=e.getBoundingClientRect(),s=Math.max(320,n.width||800),r=Math.max(300,n.height||600),o=s/r,a=30;this.camera=new Ys(-a*o/2,a*o/2,a/2,-a/2,.1,200),this.camera.position.set(30,32,34),this.camera.lookAt(0,0,0),this.renderer=new ld({antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(s,r),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=yp,this.renderer.outputColorSpace=Kt,this.renderer.toneMapping=xp,this.renderer.toneMappingExposure=1.08,this.renderer.domElement.className="office-canvas",e.appendChild(this.renderer.domElement),this.controls=new zd(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.screenSpacePanning=!0,this.controls.maxPolarAngle=Math.PI*.42,this.controls.minPolarAngle=Math.PI*.16,this.controls.minZoom=.55,this.controls.maxZoom=3.4,this.controls.target.set(0,0,0),this.scene.add(new Ad(16777215,13358561,1.15)),this.scene.add(new Rd(16777215,.35));let c=new zr(16775149,1.55);c.position.set(18,34,20),c.castShadow=!0,c.shadow.mapSize.set(2048,2048),c.shadow.camera.left=-36,c.shadow.camera.right=36,c.shadow.camera.top=30,c.shadow.camera.bottom=-30,c.shadow.camera.near=1,c.shadow.camera.far=100,c.shadow.bias=-4e-4,this.scene.add(c);let l=new zr(12248829,.45);l.position.set(-22,18,-16),this.scene.add(l),this.furnitureRoot=null,this.agentsRoot=new vt,this.agentsRoot.name="Agents",this.scene.add(this.agentsRoot),this.clickTargets=[],this.pathfinder=new gc,this.movement=new qd(this.pathfinder,{onStateChange:(d,u)=>{let h=this.agents.get(d);h&&(h.state={...h.state,...u})},onArrival:(d,u,h)=>{this.movement.reportArrival(d,u,h),this.options.onArrival?.(d,u,h)}}),this._onResize=()=>this.resize(),window.addEventListener("resize",this._onResize),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e)),this._onClick=d=>{let u=this.pick(d.clientX,d.clientY);u&&this.options.onSelect?.(u)},this._onMove=d=>{let u=this.pick(d.clientX,d.clientY);this.renderer.domElement.style.cursor=u?"pointer":"grab",this.options.onHover?.(u,d.clientX,d.clientY)},this.renderer.domElement.addEventListener("click",this._onClick),this.renderer.domElement.addEventListener("pointermove",this._onMove),this.animate()}loadLayout(e){this.furnitureRoot&&(this.scene.remove(this.furnitureRoot),Op(this.furnitureRoot));let n=new Vd().build(e);this.furnitureRoot=n.group,this.scene.add(this.furnitureRoot),this.clickTargets=n.clickTargets,this.zoneCenters=n.zoneCenters;let s=[...e.obstacles||[],...n.obstacles];this.pathfinder=new gc(e.bounds||{},s),this.movement.setPathfinder(this.pathfinder),this.bounds=e.bounds||{min_x:-26,max_x:26,min_z:-20,max_z:20}}async syncPositions(e,t=[]){let n=new Map(t.map(r=>[r.id,r])),s=new Set;for(let r of e||[]){let o=r.agent_id??r.id;if(o==null)continue;s.add(o);let a=n.get(r.department_id)||r.department||{},c=r.color||a.color||"#6366f1",l=this.agents.get(o);if(!l){let d={...r,department:a,color:c},u=r.model_url?await Qb(d,{departmentColor:c}):pc(d,{departmentColor:c}),h=u.group;h.position.set(Number(r.position?.x??r.x??0),0,Number(r.position?.z??r.z??0)),this.agentsRoot.add(h),l={group:h,avatar:u,state:{...r},movement:!1},this.agents.set(o,l)}l.state={...l.state,...r,department:a,color:c,status:r.status||l.state.status||"IDLE",animation_state:r.animation_state||r.status||"IDLE"},l.avatar.setStatus(l.state.status),!this.movement.isMoving(o)&&Number.isFinite(Number(r.position?.x))&&l.group.position.set(Number(r.position.x),0,Number(r.position.z))}for(let[r,o]of Array.from(this.agents.entries()))s.has(r)||(this.agentsRoot.remove(o.group),o.avatar.dispose(),this.agents.delete(r));this.movement.syncSnapshot(e||[],this.agents)}setSelected(e){for(let[t,n]of this.agents)n.avatar.setSelected(String(t)===String(e))}setAgentOverlayState(e,t){let n=this.agents.get(e);if(n){if(t==null){n.overlay=null;return}n.overlay={...n.overlay||{},...t}}}moveAgent(e,t,n="WORKING"){let s=this.agents.get(e);return this.movement.setDestination(e,t,{from:s?{x:s.group.position.x,z:s.group.position.z}:null,nextAnimation:n})}focusOn(e,t,n=1.6){this.cameraTween={target:new U(Number(e)||0,0,Number(t)||0),zoom:n,start:performance.now()/1e3,duration:.7,fromTarget:this.controls.target.clone(),fromZoom:this.camera.zoom}}resetCamera(){this.focusOn(0,0,1)}resize(){if(this.disposed)return;let e=this.container.getBoundingClientRect(),t=Math.max(320,e.width),n=Math.max(300,e.height),s=t/n,r=30;this.camera.left=-r*s/2,this.camera.right=r*s/2,this.camera.top=r/2,this.camera.bottom=-r/2,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,n)}pick(e,t){let n=this.renderer.domElement.getBoundingClientRect();this.pointer.x=(e-n.left)/n.width*2-1,this.pointer.y=-((t-n.top)/n.height)*2+1,this.raycaster.setFromCamera(this.pointer,this.camera);let s=Array.from(this.agents.values()).map(a=>a.group),r=this.raycaster.intersectObjects(s,!0);if(r.length){let a=r[0].object;for(;a&&a.userData.agentId===void 0;)a=a.parent;if(a)return{type:"agent",id:a.userData.agentId}}let o=this.raycaster.intersectObjects(this.clickTargets,!1);if(o.length){let a=o[0].object.userData||{};if(a.clickable==="zone")return{type:"zone",code:a.zoneCode}}return null}project(e,t,n){let s=new U(e,t,n).project(this.camera),r=this.renderer.domElement.getBoundingClientRect();return{x:(s.x*.5+.5)*r.width,y:(-s.y*.5+.5)*r.height,visible:s.z<1&&s.z>-1}}agentScreenPosition(e,t=2.1){let n=this.agents.get(e);return n?this.project(n.group.position.x,t,n.group.position.z):null}animate(){if(this.disposed)return;this.raf=requestAnimationFrame(()=>this.animate());let e=performance.now()/1e3,t=Math.min(.1,e-this.lastTime);if(this.lastTime=e,this.cameraTween){let n=Math.min(1,(e-this.cameraTween.start)/this.cameraTween.duration),s=1-Math.pow(1-n,3);this.controls.target.lerpVectors(this.cameraTween.fromTarget,this.cameraTween.target,s),this.camera.zoom=this.cameraTween.fromZoom+(this.cameraTween.zoom-this.cameraTween.fromZoom)*s,this.camera.updateProjectionMatrix(),n>=1&&(this.cameraTween=null)}this.movement.update(t,this.agents);for(let n of this.agents.values())n.avatar.animate(t,e,n.overlay?{...n.state,...n.overlay}:n.state);this.controls.update(),this.renderer.render(this.scene,this.camera),this.frameCount++,this.options.onFrame?.(this.agents,e)}dispose(){this.disposed=!0,cancelAnimationFrame(this.raf),window.removeEventListener("resize",this._onResize),this.resizeObserver?.disconnect(),this.renderer.domElement.removeEventListener("click",this._onClick),this.renderer.domElement.removeEventListener("pointermove",this._onMove),this.controls.dispose(),this.furnitureRoot&&Op(this.furnitureRoot);for(let e of this.agents.values())e.avatar.dispose();this.agents.clear(),this.renderer.dispose(),this.renderer.domElement.remove()}};function ty(){let i={min_x:-25,max_x:25,min_z:-18,max_z:18},e={management:"#6366f1",research:"#0ea5e9",development:"#22c55e",design:"#ec4899",quality:"#f59e0b",marketing:"#f97316",operations:"#14b8a6",infrastructure:"#8b5cf6",executive:"#e11d48",reception:"#64748b"},t=[{code:"management",name:"Management",color:e.management},{code:"research",name:"Research",color:e.research},{code:"development",name:"Development",color:e.development},{code:"design",name:"Design",color:e.design},{code:"quality",name:"Quality Assurance",color:e.quality},{code:"executive",name:"Executive Wing",color:e.executive},{code:"marketing",name:"Marketing",color:e.marketing},{code:"operations",name:"Operations",color:e.operations},{code:"infrastructure",name:"Infrastructure",color:e.infrastructure},{code:"reception",name:"Reception & Lounge",color:e.reception}],n=[-23,-13.5,-4,5.5,15],s=9,r=[{min_z:-16.5,max_z:-8.5},{min_z:7.5,max_z:15.5}],o=[],a=[],c=[];t.forEach((f,v)=>{let _=v%5,g=Math.floor(v/5),p=n[_],w=p+s,{min_z:S,max_z:x}=r[g];o.push({id:v+1,code:f.code,name:f.name,type:"zone",zone_code:f.code,x:(p+w)/2,z:(S+x)/2,width:s,depth:x-S,metadata:{bounds:{min_x:p,max_x:w,min_z:S,max_z:x},color:f.color}});let k=.18,C=.6,P=g===0?x:S,O=g===0?S:x;c.push({x:(p+w)/2,z:O,width:s,depth:k,type:"wall",code:`${f.code}-n`},{x:p,z:(S+x)/2,width:k,depth:x-S,type:"wall",code:`${f.code}-w`},{x:w,z:(S+x)/2,width:k,depth:x-S,type:"wall",code:`${f.code}-e`},{x:p+2.1,z:P,width:4.2,depth:k,type:"wall",code:`${f.code}-s1`},{x:w-2.1,z:P,width:4.2,depth:k,type:"wall",code:`${f.code}-s2`});for(let A=0;A<2;A++){let E=p+2.35+A*4.3,D=g===0?(S+x)/2-.7:(S+x)/2+.7,V=2.25,H=1.05,W=g===0?D+1.15:D-1.15,J=a.length+1;a.push({id:J,code:`WS-${String(J).padStart(2,"0")}`,name:`${f.name} Desk ${A+1}`,type:"workstation",zone_code:f.code,x:E,z:W,rotation:g===0?Math.PI:0,width:1,depth:1,color:f.color,metadata:{desk_x:E,desk_z:D,desk_width:V,desk_depth:H,chair_x:E,chair_z:W}}),c.push({x:E,z:D,width:V,depth:H,type:"desk",code:`WS-${J}`})}});let l=[],d=0,u=-1;for(let f=0;f<12;f++){let v=f/12*Math.PI*2;l.push({id:100+f,code:`MS-${f+1}`,name:`Meeting Seat ${f+1}`,type:"meeting_seat",zone_code:"management",x:d+Math.cos(v)*3.1,z:u+Math.sin(v)*2.1,rotation:-v+Math.PI/2,metadata:{meeting_x:d,meeting_z:u}})}return c.push({x:d,z:u,width:5.2,depth:3.2,type:"meeting_table",code:"MEETING"}),{bounds:i,zones:o,workstations:a,meeting_seats:l,break_seats:[{id:200,code:"BS-1",name:"Break Sofa A",type:"break_seat",zone_code:"reception",x:17.5,z:-3.5,rotation:0},{id:201,code:"BS-2",name:"Break Sofa B",type:"break_seat",zone_code:"reception",x:21.5,z:-3.5,rotation:0},{id:202,code:"BS-3",name:"Coffee Table",type:"break_seat",zone_code:"reception",x:19.5,z:-1.5,rotation:0}],obstacles:c,isFallback:!0}}var bt=null,Xd=[],En=[],Qo=[],Ei=null,Ki=null,Yd=null,Es={labels:new Map,bubbles:new Map,badges:new Map},ny=Object.entries(wi);async function ay(i){Kd(),i.innerHTML=`<div class="office-page d-flex flex-column" style="min-height:calc(100vh - 60px)">
    <div class="office-toolbar d-flex flex-wrap align-items-center gap-2 px-3 py-2 bg-white border-bottom">
      <div class="d-flex align-items-center gap-2 me-auto">
        <span class="fw-bold"><i class="bi bi-buildings text-primary me-1"></i>Virtual Office</span>
        <span id="office-warning" class="badge text-bg-warning d-none"><i class="bi bi-exclamation-triangle me-1"></i>Fallback layout (API unavailable)</span>
      </div>
      <select id="office-employee-jump" class="form-select form-select-sm" style="width:auto"><option value="">Jump to employee\u2026</option></select>
      <select id="office-zone" class="form-select form-select-sm" style="width:auto"><option value="">All zones</option></select>
      <select id="office-status" class="form-select form-select-sm" style="width:auto">
        <option value="">All states</option>${ny.map(([r])=>`<option value="${r}">${Wn(r)}</option>`).join("")}
      </select>
      <button class="btn btn-sm btn-outline-secondary" id="office-reset">${le("arrow-counterclockwise")} Reset view</button>
      <button class="btn btn-sm btn-outline-primary" id="office-refresh">${le("arrow-repeat")} Sync</button>
    </div>
    <div id="meeting-banner" class="alert alert-purple d-none mb-0 rounded-0 py-2 px-3"></div>
    <div class="office-main flex-grow-1 position-relative d-flex">
      <div id="office-stage" class="office-stage flex-grow-1 position-relative">
        <div id="office-labels" class="office-labels position-absolute top-0 start-0 w-100 h-100 pe-none"></div>
        <div id="office-tooltip" class="office-tooltip position-absolute d-none"></div>
        <div id="office-loading" class="office-loading position-absolute top-50 start-50 translate-middle text-center">
          <div class="spinner-border text-primary mb-2"></div><div class="small text-muted">Building virtual office\u2026</div>
        </div>
        <div class="office-legend position-absolute bottom-0 start-0 m-3 p-2 bg-white bg-opacity-75 rounded shadow-sm d-flex flex-wrap gap-2">
          ${ny.map(([r,o])=>`<span class="legend-item"><i class="legend-dot" style="background:${o}"></i>${Wn(r)}</span>`).join("")}
        </div>
      </div>
      <aside id="office-detail" class="office-detail bg-white border-start p-3 d-none d-lg-block" style="width:320px;overflow:auto">
        ${Ye("Select an employee","Click any avatar in the 3D office to inspect status and actions.","bi-person-workspace")}
      </aside>
    </div>
    <div class="office-ticker bg-dark text-white small px-3 py-2 d-flex align-items-center gap-2 overflow-hidden">
      <span class="badge text-bg-primary flex-shrink-0">LIVE</span>
      <div id="office-ticker-text" class="text-truncate">Waiting for office events\u2026</div>
    </div>
  </div>`;let e=i.querySelector("#office-stage"),t=i.querySelector("#office-labels"),n=i.querySelector("#office-tooltip"),s=i.querySelector("#office-detail");return Es={labels:new Map,bubbles:new Map,badges:new Map},bt=new jd(e,{onSelect:r=>{if(r.type==="agent")oy(r.id);else if(r.type==="zone"){let o=Ei?.zoneCenters?.get(r.code);o&&(bt.focusOn(o.x,o.z,1.9),pm(`Focused zone: ${o.name}`))}},onHover:(r,o,a)=>{if(!r){n.classList.add("d-none");return}let c=e.getBoundingClientRect(),l=r.type==="zone"?Ei?.zoneCenters?.get(r.code)?.name||r.code:"";if(r.type==="agent"){let d=En.find(u=>String(u.agent_id??u.id)===String(r.id));l=d?`${d.name} \xB7 ${Wn(d.status||"IDLE")}${d.current_activity?" \xB7 "+d.current_activity:""}`:`Employee #${r.id}`}n.textContent=l,n.classList.remove("d-none"),n.style.left=`${Math.min(o-c.left+14,c.width-220)}px`,n.style.top=`${Math.max(8,a-c.top-34)}px`},onArrival:(r,o,a)=>{let c=En.find(l=>String(l.agent_id??l.id)===String(r));c?.position&&(c.position=o),Es.badges.delete(r),pm(`${c?.name||"Employee"} arrived at (${o.x}, ${o.z}) \u2192 ${Wn(a||"WORKING")}`)},onFrame:()=>ry(t)}),i.querySelector("#office-reset").addEventListener("click",()=>bt.resetCamera()),i.querySelector("#office-refresh").addEventListener("click",()=>iy(!0)),i.querySelector("#office-zone").addEventListener("change",r=>{let o=r.target.value;if(!o){bt.resetCamera();return}let a=Ei?.zoneCenters?.get(o);a&&bt.focusOn(a.x,a.z,2)}),i.querySelector("#office-employee-jump").addEventListener("change",r=>{let o=Number(r.target.value);o&&(oy(o),r.target.value="")}),i.querySelector("#office-status").addEventListener("change",()=>ry(t)),Xd.push(Oe.on("realtime:event",r=>kP(r.detail))),Xd.push(Oe.on("change:departments",r=>{Qo=r||[]})),s.addEventListener("click",async r=>{let o=r.target.closest("[data-action]");if(!o||Ki===null)return;let a=o.dataset.action;if(a==="focus"){let c=En.find(l=>String(l.agent_id??l.id)===String(Ki));c?.position&&bt.focusOn(c.position.x,c.position.z,2.2)}else if(a==="chat")window.dispatchEvent(new CustomEvent("aio:open-chat",{detail:{agentId:Number(Ki)}}));else if(a==="activity")window.dispatchEvent(new CustomEvent("aio:open-employee",{detail:{id:Number(Ki)}}));else if(["start","pause","resume","stop"].includes(a)){o.disabled=!0;let c=await q.post(`/employees/${Ki}/${a}`,{}).then(()=>({ok:!0})).catch(l=>({ok:!1,err:l}));o.disabled=!1,c.ok?(ve(`Employee ${a}ed`,"success"),Gr()):me(c.err,`Runtime ${a}`)}else if(a==="move"){let c=o.dataset.target;o.disabled=!0;let l=await q.post(`/office/agents/${Ki}/move`,{target:c}).then(()=>({ok:!0})).catch(d=>({ok:!1,err:d}));o.disabled=!1,l.ok?(ve(`Moving employee to ${c}`,"success"),Gr()):me(l.err,`Move to ${c}`)}}),await iy(),i.querySelector("#office-loading")?.remove(),{cleanup:Kd}}function Kd(){Xd.forEach(i=>i()),Xd=[],clearInterval(Yd),Yd=null,bt&&(bt.dispose(),bt=null),Ki=null}async function Gr(){try{En=await q.get("/office/positions"),Oe.set("positions",En),bt&&await bt.syncPositions(En,Qo),mm()}catch(i){me(i,"Office positions")}return En}async function iy(i=!1){try{let[e,t,n]=await Promise.all([q.get("/office/layout"),q.get("/departments"),q.get("/office/positions")]);Ei=e,Qo=Array.isArray(t)?t:t?.data||[],En=n,Oe.patch({layout:Ei,departments:Qo,positions:En}),bt&&(bt.loadLayout(Ei),await bt.syncPositions(En,Qo)),sy(),DP(),mm(),e?.isFallback&&document.querySelector("#office-warning")?.classList.remove("d-none"),i&&ve("Office state synchronized","success")}catch(e){Ei=Ei||ty(),document.querySelector("#office-warning")?.classList.remove("d-none"),bt&&bt.loadLayout(Ei),sy();try{En=await q.get("/office/positions"),bt&&await bt.syncPositions(En,Qo)}catch{}me(e,"Office layout")}}function sy(){let i=document.querySelector("#office-zone");if(!i||!Ei)return;let e=Ei.zones||[];i.innerHTML='<option value="">All zones</option>'+e.map(t=>`<option value="${I(t.zone_code||t.code)}">${I(t.name||t.code||t.zone_code)}</option>`).join("")}function DP(){let i=document.querySelector("#office-employee-jump");i&&(i.innerHTML='<option value="">Jump to employee\u2026</option>'+(En||[]).map(e=>`<option value="${I(e.agent_id??e.id)}">${I(e.name)} (${I(e.designation||"")})</option>`).join(""))}function pm(i){let e=document.querySelector("#office-ticker-text");e&&(e.textContent=`[${new Date().toLocaleTimeString()}] ${i}`)}function kP(i){if(!i||!bt)return;let{name:e,payload:t}=i,n=Gv(e,t),s=n.agentId,o=En.find(c=>String(c.agent_id??c.id)===String(s))?.name||n.agent?.name||`Employee #${s||"?"}`;if(e==="_poll:positions"){Gr();return}if(e==="_poll:dashboard")return;let a={"agent.online":`${o} came online`,"agent.offline":`${o} went offline`,"agent.status_changed":`${o} \u2192 ${Wn(n.payload.status||n.payload.animation_state||"updated")}`,"agent.movement_started":`${o} is moving`,"agent.movement_completed":`${o} arrived`,"agent.task_assigned":`${o} assigned to task #${n.payload.task_id??"?"}`,"agent.task_started":`${o} started task #${n.payload.task_id??"?"}`,"agent.task_progress":`${o} task progress ${n.payload.progress??"?"}%`,"agent.task_completed":`${o} completed task #${n.payload.task_id??"?"}`,"agent.task_failed":`${o} task #${n.payload.task_id??"?"} failed`,"agent.message_received":`${o}: ${String(n.payload.message||n.payload.preview||"").slice(0,90)}`,"meeting.started":`Meeting started: ${n.payload.topic||n.payload.title||""}`,"meeting.ended":"Meeting ended \u2014 participants returning to desks","approval.required":`Approval required: ${n.payload.title||"New request"}`};if(a[e]&&pm(a[e]),s!=null){let c=bt.agents.get(s);if(c){if((n.payload.animation_state||n.payload.status)&&(c.state.animation_state=n.payload.animation_state||n.payload.status,n.payload.status&&(c.state.status=n.payload.status),c.avatar.setStatus(c.state.status)),n.payload.current_activity&&(c.state.current_activity=n.payload.current_activity),e==="agent.movement_started"&&n.destination)n.position&&Number.isFinite(Number(n.position.x))&&c.group.position.set(Number(n.position.x),0,Number(n.position.z)),bt.moveAgent(s,n.destination,n.payload.next_animation||"WORKING");else if(e==="agent.movement_completed"){bt.movement.stop(s);let l=n.position||n.destination||n.payload.position;l&&Number.isFinite(Number(l.x))&&c.group.position.set(Number(l.x),0,Number(l.z));let d=n.payload.next_animation||n.payload.animation_state||n.payload.status||"IDLE",u=n.payload.status||(d==="WORKING"?"WORKING":c.state.status||"IDLE");c.state={...c.state,status:u,animation_state:d},c.avatar.setStatus(u),bt.setAgentOverlayState(s,null)}else if(e==="agent.task_progress")Es.badges.set(s,`${Math.round(Number(n.payload.progress)||0)}%`);else if(e==="agent.task_completed")Es.badges.delete(s),bt.setAgentOverlayState(s,{animation_state:"COMPLETED"}),setTimeout(()=>bt?.setAgentOverlayState(s,null),2800);else if(e==="agent.task_failed")Es.badges.delete(s),bt.setAgentOverlayState(s,{animation_state:"ERROR"}),setTimeout(()=>bt?.setAgentOverlayState(s,{animation_state:"IDLE"}),3500);else if(e==="agent.message_received"){let l=String(n.payload.message||n.payload.preview||"New message").slice(0,120);Es.bubbles.set(s,{text:l,until:Date.now()+7e3})}}}if(e==="meeting.started"){OP(n.payload);let c=Array.isArray(n.payload.participants)&&n.payload.participants.length?n.payload.participants:Array.isArray(n.payload.participant_ids)?n.payload.participant_ids:[],l=Array.isArray(n.payload.participant_details)?n.payload.participant_details:[],d=Ei?.meeting_seats||[];c.forEach((u,h)=>{let f=u!==null&&typeof u=="object",v=f?u.agent_id??u.id:Number(u),_=l.find(p=>Number(p.id)===Number(v)),g=f&&(u.position||u.target)||_?.position||(d.length?d[h%d.length]:null);v&&g&&bt.agents.has(Number(v))&&bt.moveAgent(Number(v),g,"MEETING")}),ve(`Meeting started: ${n.payload.topic||n.payload.title||"Live discussion"}`,"info")}else e==="meeting.ended"?(document.querySelector("#meeting-banner")?.classList.add("d-none"),Gr()):e==="approval.required"&&(ve(`Approval required: ${n.payload.title||"New approval"}`,"warning"),window.dispatchEvent(new CustomEvent("aio:refresh-notifications")));["agent.status_changed","agent.online","agent.offline","agent.task_assigned","agent.task_started","agent.task_completed","agent.task_failed","meeting.ended"].includes(e)&&(clearTimeout(Yd),Yd=setTimeout(()=>Gr(),1200)),["agent.message_received","approval.required","agent.task_completed","agent.task_failed"].includes(e)&&window.dispatchEvent(new CustomEvent("aio:refresh-notifications"))}function OP(i){let e=document.querySelector("#meeting-banner");if(!e)return;let n=(Array.isArray(i.participant_details)&&i.participant_details.length?i.participant_details:Array.isArray(i.participants)?i.participants:[]).map(s=>s===null||typeof s!="object"?I(`#${s}`):I(s.name||s.agent?.name||`#${s.agent_id??s.id}`)).join(", ");e.classList.remove("d-none"),e.innerHTML=`<i class="bi bi-camera-video me-2"></i><strong>Meeting in progress:</strong> ${I(i.topic||i.title||"Live meeting")}
    ${n?`<span class="ms-2 opacity-75">\xB7 ${n}</span>`:""}
    <a href="#/meetings" class="float-end text-white small">Open meetings \u2192</a>`}function ry(i){if(!bt||!i)return;let e=document.querySelector("#office-status")?.value||"",t=document.querySelector("#office-zone")?.value||"",n=Date.now(),s="";for(let[r,o]of bt.agents){let a=En.find(g=>String(g.agent_id??g.id)===String(r))||{};if(e&&String(a.status||o.state.status).toUpperCase()!==e||t&&a.desk?.zone_code&&a.desk.zone_code!==t&&a.zone_code!==t)continue;let c=bt.agentScreenPosition(r,2.15);if(!c||!c.visible)continue;let l=I(a.name||`Employee #${r}`),d=String(a.status||o.state.status||"IDLE"),u=wi[d]||"#94a3b8",h=String(Ki)===String(r),f=Es.bubbles.get(r),v=f&&f.until>n?`<div class="aio-speech" style="bottom:calc(100% + 6px)">${I(f.text)}</div>`:"";f&&f.until<=n&&Es.bubbles.delete(r);let _=Es.badges.get(r);s+=`<div class="aio-agent-label ${h?"is-selected":""}" style="left:${c.x}px;top:${c.y}px" data-label-id="${r}">
      ${v}
      <div class="aio-name-pill"><span class="status-dot" style="background:${u}"></span>${l}${_?`<span class="aio-progress-badge">${I(_)}</span>`:""}</div>
      <div class="aio-role-line">${I(a.designation||"")}</div>
    </div>`}i.innerHTML=s}function oy(i){Ki=i,bt?.setSelected(i);let e=En.find(t=>String(t.agent_id??t.id)===String(i));e?.position&&bt?.focusOn(e.position.x,e.position.z,2.1),mm()}function mm(){let i=document.querySelector("#office-detail");if(!i)return;let e=En.find(o=>String(o.agent_id??o.id)===String(Ki));if(!e){i.innerHTML=Ye("Select an employee","Click any avatar in the 3D office to inspect status and actions.","bi-person-workspace");return}let t=e.color||e.department?.color||"#6366f1",n=e.position||{x:0,z:0},s=e.target||null,r=e.runtime_state||"running";i.innerHTML=`<div class="d-flex align-items-center gap-3 mb-3">
      ${nn(e.name,t,46)}
      <div class="min-w-0"><div class="fw-bold text-truncate">${I(e.name)}</div>
        <div class="small text-muted">${I(e.designation||"")}</div>
        <div class="small">${Xe(e.status||"IDLE")} ${Xe(r,"ms-1")}</div>
      </div>
    </div>
    <div class="small border-top pt-3 mb-3">
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Department</span><strong>${I(e.department?.name||"\u2014")}</strong></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Animation</span><strong>${I(Wn(e.animation_state||e.status||"IDLE"))}</strong></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Activity</span><span class="text-end">${I(e.current_activity||"\u2014")}</span></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Position</span><code>(${Number(n.x).toFixed(1)}, ${Number(n.z).toFixed(1)})</code></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Destination</span>${s?`<code>(${Number(s.x).toFixed(1)}, ${Number(s.z).toFixed(1)})</code>`:'<span class="text-muted">\u2014</span>'}</div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Desk</span>${e.desk?`<code>${I(e.desk.location_id||e.desk.code||"")}</code>`:'<span class="text-muted">\u2014</span>'}</div>
      <div class="d-flex justify-content-between"><span class="text-muted">Current task</span>${e.task_id?`<a href="#/tasks?focus=${e.task_id}">#${e.task_id}</a>`:'<span class="text-muted">\u2014</span>'}</div>
    </div>
    <div class="d-grid gap-2">
      <div class="btn-group btn-group-sm">
        <button class="btn btn-outline-success" data-action="start" ${r==="running"?"disabled":""}>${le("play-circle")} Start</button>
        <button class="btn btn-outline-warning" data-action="pause" ${r!=="running"?"disabled":""}>${le("pause-circle")} Pause</button>
        <button class="btn btn-outline-primary" data-action="resume" ${r!=="paused"?"disabled":""}>${le("play")} Resume</button>
        <button class="btn btn-outline-danger" data-action="stop" ${r==="stopped"?"disabled":""}>${le("stop-circle")} Stop</button>
      </div>
      <div class="btn-group btn-group-sm">
        <button class="btn btn-outline-secondary" data-action="move" data-target="desk" title="Send to workstation">${le("laptop")} Desk</button>
        <button class="btn btn-outline-secondary" data-action="move" data-target="break" title="Send to break room">${le("cup-hot")} Break</button>
        <button class="btn btn-outline-secondary" data-action="move" data-target="reception" title="Send to reception">${le("door-open")} Reception</button>
      </div>
      <button class="btn btn-sm btn-outline-secondary" data-action="focus">${le("crosshair")} Focus camera</button>
      <button class="btn btn-sm btn-outline-primary" data-action="chat">${le("chat-dots")} Message employee</button>
      <button class="btn btn-sm btn-outline-dark" data-action="activity">${le("person-lines-fill")} Full profile</button>
    </div>`}Ft();Dn();Ft();var cy={web_research:"Web Research",document_read:"Document Read",extract_information:"Extract Info",report_create:"Create Report",file_read:"File Read",file_write:"File Write",file_edit:"File Edit",code_execute:"Code Execute",test_execute:"Test Execute",git_operations:"Git Operations",design_brief:"Design Brief",asset_organize:"Asset Organize",ui_specification:"UI Specification",csv_excel_process:"CSV / Excel",documentation:"Documentation",reporting:"Reporting"},UP={Research:["web_research","document_read","extract_information"],Development:["code_execute","test_execute","git_operations","file_read","file_write","file_edit"],Design:["design_brief","ui_specification","asset_organize"],"Data & Reporting":["csv_excel_process","report_create","reporting","documentation"]};async function FP(){try{let e=await q.get("/employees/tool-catalog"),t=Array.isArray(e)?e:e?.data||e?.tools||[];if(Array.isArray(t)&&t.length){let n={};for(let s of t){let r=typeof s=="string"?s:s.name||s.tool_name||s.slug;if(!r)continue;let o=s.group||"Other";(n[o]||(n[o]=[])).push({name:r,label:s.label||cy[r]||r,risk:s.risk||"low"})}return n}}catch{}let i={};for(let[e,t]of Object.entries(UP))i[e]=t.map(n=>({name:n,label:cy[n]||n,risk:"low"}));return i}function BP(i){return i?Array.isArray(i.skills)?i.skills.map(e=>typeof e=="string"?e:e.skill||e.name).filter(Boolean):Array.isArray(i.skill_names)?i.skill_names:[]:[]}function zP(i){return i?Array.isArray(i.tools)?i.tools.map(e=>typeof e=="string"?e:e.tool_name||e.name).filter(Boolean):Array.isArray(i.allowed_tools)?i.allowed_tools:["report_create"]:["report_create"]}async function Zd(i=null,e=()=>{}){let[t,n,s]=await Promise.all([q.get("/departments").catch(()=>[]),FP(),q.get("/ai/providers").catch(()=>[])]),r=Array.isArray(t)?t:t?.data||[],o=Array.isArray(s)?s:s?.data||[],a=new Set(zP(i)),c=BP(i),l=!!i?.id,d=Object.entries(n).map(([f,v])=>`<div class="col-md-6 mb-3"><div class="border rounded p-2 h-100">
      <div class="small fw-semibold mb-2">${I(f)}</div>
      ${v.map(_=>`<label class="d-flex align-items-center gap-2 small mb-1">
        <input type="checkbox" class="form-check-input mt-0" name="allowed_tools[]" value="${I(_.name)}" ${a.has(_.name)?"checked":""}>
        <span>${I(_.label||_.name)}</span>
        ${_.risk==="high"?'<span class="badge text-bg-danger ms-auto">high risk</span>':""}
      </label>`).join("")}
    </div></div>`).join(""),u=`<form id="employee-form" novalidate>
    <div class="row g-3">
      <div class="col-md-6">${Ge("Full name","name",'<input class="form-control" name="name" required value="'+I(i?.name||"")+'">',{required:!0})}</div>
      <div class="col-md-6">${Ge("Designation","designation",'<input class="form-control" name="designation" required value="'+I(i?.designation||"")+'">',{required:!0})}</div>
      <div class="col-md-4">${Ge("Department","department_id",`<select class="form-select" name="department_id" required>
        <option value="">Select department\u2026</option>
        ${r.map(f=>`<option value="${f.id}" ${String(f.id)===String(i?.department_id)?"selected":""}>${I(f.name)}</option>`).join("")}
      </select>`,{required:!0})}</div>
      <div class="col-md-4">${Ge("Avatar seed / color","avatar",'<input class="form-control" name="avatar" value="'+I(i?.avatar||"avatar-"+(i?.id||21))+'" placeholder="avatar-21">',{hint:"Determines palette & accessories"})}</div>
      <div class="col-md-4">${Ge("Max concurrent tasks","max_concurrent_tasks",'<input type="number" min="1" max="10" class="form-control" name="max_concurrent_tasks" value="'+I(i?.max_concurrent_tasks||1)+'">')}</div>
      <div class="col-12">${Ge("Description","description",'<input class="form-control" name="description" value="'+I(i?.description||"")+'">')}</div>
      <div class="col-12">${Ge("System prompt","system_prompt",'<textarea class="form-control" rows="3" name="system_prompt" placeholder="Role instructions for this employee\u2026">'+I(i?.system_prompt||"")+"</textarea>")}</div>
      <div class="col-12">
        <label class="form-label small fw-semibold">Skills</label>
        <div class="input-group input-group-sm mb-2"><input class="form-control" id="skill-input" placeholder="Add a skill and press Enter">
          <button class="btn btn-outline-primary" type="button" id="skill-add">Add</button></div>
        <div id="skill-chips" class="d-flex flex-wrap gap-1"></div>
      </div>
      <div class="col-md-6">${Ge("Preferred model","preferred_model",`<input class="form-control" name="preferred_model" list="model-list" value="${I(i?.preferred_model||"llama3.2:3b")}">
        <datalist id="model-list">${o.map(f=>`<option value="${I(f.model_name)}">${I(f.display_name||f.provider)}</option>`).join("")}</datalist>`)}</div>
      <div class="col-md-6">${Ge("Routing policy","routing_policy",`<select class="form-select" name="routing_policy">
        ${["local_first","cloud_first","cost_optimized","performance_optimized","manual"].map(f=>`<option value="${f}" ${f===(i?.routing_policy||"local_first")?"selected":""}>${f.replace(/_/g," ")}</option>`).join("")}
      </select>`)}</div>
      <div class="col-md-12"><label class="form-check"><input class="form-check-input" type="checkbox" name="allowed_cloud" ${i?.allowed_cloud?"checked":""}>
        <span class="form-check-label small">Allow cloud model fallback for this employee (requires global permission)</span></label></div>
      <div class="col-12"><label class="form-label small fw-semibold">Allowed tools</label>
        <div class="row g-2">${d||'<div class="text-muted small">Tool catalog unavailable.</div>'}</div></div>
      <div class="col-md-4">${Ge("Personality (JSON)","personality",ul("personality",i?.personality,4,'{"traits":[],"tone":""}'),{hint:"Valid JSON object"})}</div>
      <div class="col-md-4">${Ge("Work schedule (JSON)","work_schedule",ul("work_schedule",i?.work_schedule,4,"{}"))}</div>
      <div class="col-md-4">${Ge("Memory config (JSON)","memory_config",ul("memory_config",i?.memory_config,4,"{}"))}</div>
    </div>
    <div id="employee-form-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;return Gt({title:l?`Edit ${i.name}`:"Create Employee",size:"xl",body:u,footer:`<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn btn-primary" id="employee-save">${l?"Save changes":"Hire employee"}</button>`,onMount(f,{close:v}){let _=f.querySelector("#employee-form"),g=f.querySelector("#skill-chips"),p=f.querySelector("#skill-input"),w=f.querySelector("#employee-form-error"),S=()=>{g.innerHTML=c.map((C,P)=>`<span class="badge text-bg-primary d-inline-flex align-items-center gap-1">
          ${I(C)}<button type="button" class="btn-close btn-close-white btn-close-sm" data-remove="${P}" style="font-size:.55rem"></button></span>`).join("")||'<span class="text-muted small">No skills added</span>',g.querySelectorAll("[data-remove]").forEach(C=>C.addEventListener("click",()=>{c.splice(Number(C.dataset.remove),1),S()}))},x=()=>{let C=p.value.trim();C&&!c.includes(C)&&(c.push(C),S()),p.value=""};f.querySelector("#skill-add").addEventListener("click",x),p.addEventListener("keydown",C=>{C.key==="Enter"&&(C.preventDefault(),x())}),S();let k=f.querySelector("#employee-save");k.addEventListener("click",async()=>{w.classList.add("d-none"),$i(_,null);let C=Object.fromEntries(new FormData(_).entries());C.allowed_tools=Array.from(_.querySelectorAll('input[name="allowed_tools[]"]:checked')).map(P=>P.value),C.skills=c,C.allowed_cloud=!!C.allowed_cloud;for(let P of["personality","work_schedule","memory_config"])try{C[P]=C[P]?.trim()?JSON.parse(C[P]):{}}catch{w.textContent=`${P} must be valid JSON.`,w.classList.remove("d-none");return}if(!C.name?.trim()||!C.designation?.trim()||!C.department_id){w.textContent="Name, designation and department are required.",w.classList.remove("d-none");return}await Hi(k,async()=>{try{await(l?q.put(`/employees/${i.id}`,C):q.post("/employees",C)),ve(l?"Employee updated":"Employee created","success"),v(),e()}catch(P){$i(_,P),P.errors||me(P,"Save employee")}},"Saving\u2026")})}})}var In={search:"",department_id:"",status:"",page:1,view:"grid"},gm=null;async function dy(i){return gm?.(),i.innerHTML=`<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Employees</h4><div class="text-muted small">Your AI workforce \xB7 roles, skills, tools and runtime controls</div></div>
      <div class="d-flex flex-wrap gap-2">
        <button class="btn btn-outline-success btn-sm" id="emp-bulk-start">${le("play-circle")} Start All</button>
        <button class="btn btn-outline-warning btn-sm" id="emp-bulk-pause">${le("pause-circle")} Pause All</button>
        <button class="btn btn-primary btn-sm" id="emp-create">${le("person-plus")} Create Employee</button>
      </div>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2 align-items-center">
      <div class="input-group input-group-sm" style="max-width:260px"><span class="input-group-text">${le("search")}</span>
        <input class="form-control" id="emp-search" placeholder="Search name, designation, skill\u2026" value="${I(In.search)}"></div>
      <select class="form-select form-select-sm" id="emp-dept" style="max-width:200px"><option value="">All departments</option></select>
      <select class="form-select form-select-sm" id="emp-status" style="max-width:160px"><option value="">All statuses</option>
        ${["IDLE","WORKING","RESEARCHING","COMMUNICATING","MEETING","WAITING","ERROR","PAUSED","OFFLINE"].map(e=>`<option value="${e}">${e}</option>`).join("")}
      </select>
      <div class="btn-group btn-group-sm ms-auto">
        <button class="btn btn-outline-secondary" data-view="grid">${le("grid")}</button>
        <button class="btn btn-outline-secondary" data-view="table">${le("table")}</button>
      </div>
    </div></div>
    <div id="emp-content">${zt("Loading employees\u2026")}</div>
  </div>`,i.querySelector("#emp-search").addEventListener("input",Sr(e=>{In.search=e.target.value,In.page=1,Pn()},280)),i.querySelector("#emp-dept").addEventListener("change",e=>{In.department_id=e.target.value,In.page=1,Pn()}),i.querySelector("#emp-status").addEventListener("change",e=>{In.status=e.target.value,In.page=1,Pn()}),i.querySelectorAll("[data-view]").forEach(e=>e.addEventListener("click",()=>{In.view=e.dataset.view,Pn()})),i.querySelector("#emp-create").addEventListener("click",()=>Zd(null,Pn)),i.querySelector("#emp-bulk-start").addEventListener("click",()=>ly("start",i.querySelector("#emp-bulk-start"))),i.querySelector("#emp-bulk-pause").addEventListener("click",()=>ly("pause",i.querySelector("#emp-bulk-pause"))),i.querySelector("#emp-content").addEventListener("click",WP),gm=Oe.on("realtime:event",e=>{["agent.status_changed","agent.online","agent.offline","_poll:dashboard"].includes(e.detail.name)&&Pn()}),await Promise.all([$P(),Pn()]),{cleanup:()=>gm?.()}}async function ly(i,e){if(!(i==="pause"&&!await yn({title:"Pause all employees?",message:"Pause runtime execution for the filtered employees?",confirmText:"Pause All",danger:!1}))){e.disabled=!0;try{let t={action:i};In.department_id&&(t.department_id=Number(In.department_id));let n=await q.post("/employees/bulk-control",t);ve(`${Wn(i)} applied to ${n?.updated??0} employee(s)`,"success"),Pn()}catch(t){me(t,`Bulk ${i}`)}finally{e.disabled=!1}}}async function $P(){let i=await q.get("/departments").catch(()=>[]),e=Array.isArray(i)?i:i?.data||[];Oe.set("departments",e);let t=document.querySelector("#emp-dept");t&&(t.innerHTML='<option value="">All departments</option>'+e.map(n=>`<option value="${n.id}" ${String(In.department_id)===String(n.id)?"selected":""}>${I(n.name)}</option>`).join(""))}async function Pn(){let i=document.querySelector("#emp-content");if(i){i.innerHTML=zt("Loading employees\u2026");try{let t=(await q.list("/employees",{search:In.search,department_id:In.department_id,status:In.status,page:In.page})).items;Oe.set("employees",t),i.innerHTML=t.length?In.view==="table"?GP(t):VP(t):Ye("No employees found","Adjust filters or create a new employee.","bi-people")}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`}}}function vm(i){return((Array.isArray(i.skills)?i.skills.map(t=>typeof t=="string"?t:t.skill||t.name):i.skill_names||[])||[]).slice(0,5).map(t=>`<span class="badge bg-light text-dark border">${I(t)}</span>`).join("")||'<span class="text-muted small">No skills</span>'}function HP(i){let e=i.department||{},t=e.color||i.color||"#6366f1",n=i.performance_metrics||{},s=i.runtime_state||"running";return`<div class="col-md-6 col-xl-4">
    <div class="card border-0 shadow-sm h-100 aio-employee-card">
      <div class="card-body p-3">
        <div class="d-flex align-items-start gap-3">
          ${nn(i.name,t,44)}
          <div class="flex-grow-1 min-w-0">
            <div class="fw-bold text-truncate">${I(i.name)}</div>
            <div class="small text-muted text-truncate">${I(i.designation||"")}</div>
            <div class="mt-1 d-flex flex-wrap gap-1">${Xe(i.status)} ${Xe(s,"")}
              <span class="badge" style="background:${I(t)}22;color:${I(t)}"><i class="bi ${I(e.icon||"bi-diagram-3")} me-1"></i>${I(e.name||"Unassigned")}</span></div>
          </div>
          <button class="btn btn-sm btn-light" data-detail="${i.id}" title="Details">${le("three-dots-vertical")}</button>
        </div>
        <div class="mt-3 small text-muted text-truncate">${I(i.description||i.current_activity||"\u2014")}</div>
        <div class="d-flex flex-wrap gap-1 mt-2">${vm(i)}</div>
        <div class="d-flex justify-content-between small text-muted mt-3 pt-2 border-top">
          <span>${le("cpu")} ${I(i.preferred_model||"default")}</span>
          <span>${I(i.routing_policy||"local_first").replace(/_/g," ")}</span>
        </div>
        <div class="d-flex justify-content-between small text-muted mt-1">
          <span>${le("check2-circle")} ${it(n.tasks_completed||0)} tasks</span>
          <span>${le("clock")} ${I(Rt(i.last_seen_at||i.updated_at))}</span>
        </div>
        <div class="d-flex flex-wrap gap-1 mt-3">
          <button class="btn btn-sm btn-outline-primary" data-detail="${i.id}">View</button>
          <button class="btn btn-sm btn-outline-secondary" data-edit="${i.id}">Edit</button>
          <button class="btn btn-sm btn-outline-success" data-runtime="start" data-id="${i.id}" ${s==="running"?"disabled":""}>Start</button>
          <button class="btn btn-sm btn-outline-warning" data-runtime="pause" data-id="${i.id}" ${s!=="running"?"disabled":""}>Pause</button>
          <button class="btn btn-sm btn-outline-danger" data-runtime="stop" data-id="${i.id}" ${s==="stopped"?"disabled":""}>Stop</button>
          <button class="btn btn-sm btn-link text-decoration-none" data-chat="${i.id}">${le("chat-dots")}</button>
        </div>
      </div>
    </div></div>`}function VP(i){return`<div class="row g-3">${i.map(HP).join("")}</div>`}function GP(i){return`<div class="card border-0 shadow-sm"><div class="table-responsive"><table class="table table-hover align-middle mb-0 small">
    <thead class="table-light"><tr><th>Employee</th><th>Department</th><th>Status</th><th>Skills</th><th>Model / Policy</th><th>Tasks</th><th>Actions</th></tr></thead>
    <tbody>${i.map(e=>`<tr>
      <td><div class="d-flex align-items-center gap-2">${nn(e.name,e.department?.color||"#6366f1",32)}
        <div><div class="fw-semibold">${I(e.name)}</div><div class="text-muted">${I(e.designation||"")}</div></div></div></td>
      <td>${I(e.department?.name||"\u2014")}</td>
      <td>${Xe(e.status)} ${Xe(e.runtime_state||"running")}</td>
      <td>${vm(e)}</td>
      <td>${I(e.preferred_model||"default")}<div class="text-muted">${I(e.routing_policy||"")}</div></td>
      <td>${it(e.performance_metrics?.tasks_completed||0)}</td>
      <td class="text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-detail="${e.id}">View</button>
        <button class="btn btn-sm btn-outline-secondary" data-edit="${e.id}">Edit</button>
        <button class="btn btn-sm btn-outline-success" data-runtime="start" data-id="${e.id}" ${e.runtime_state==="running"?"disabled":""}>\u25B6</button>
        <button class="btn btn-sm btn-outline-warning" data-runtime="pause" data-id="${e.id}" ${e.runtime_state!=="running"?"disabled":""}>\u2161</button>
        <button class="btn btn-sm btn-outline-danger" data-runtime="stop" data-id="${e.id}" ${e.runtime_state==="stopped"?"disabled":""}>\u25A0</button>
      </td></tr>`).join("")}</tbody></table></div></div>`}async function WP(i){let e=i.target.closest("[data-detail],[data-edit],[data-runtime],[data-chat],[data-delete],[data-status]");if(!e)return;let t=e.dataset.id||e.dataset.detail||e.dataset.edit||e.dataset.chat||e.dataset.delete,n=(Oe.get("employees")||[]).find(s=>String(s.id)===String(t));if(e.dataset.detail)Jd(Number(t));else if(e.dataset.edit)Zd(n,Pn);else if(e.dataset.chat)window.dispatchEvent(new CustomEvent("aio:open-chat",{detail:{agentId:Number(t)}}));else if(e.dataset.runtime){e.disabled=!0;try{await q.post(`/employees/${t}/${e.dataset.runtime}`,{}),ve(`Runtime ${e.dataset.runtime} applied`,"success"),Pn()}catch(s){me(s,`Runtime ${e.dataset.runtime}`),e.disabled=!1}}else if(e.dataset.status)try{await q.patch(`/employees/${t}/status`,{status:e.dataset.status}),ve("Status updated","success"),Pn()}catch(s){me(s,"Status update")}else if(e.dataset.delete){if(!await yn({title:`Delete ${n?.name||"employee"}?`,message:"This removes the employee record and associated skills/tools. This cannot be undone.",confirmText:"Delete employee"}))return;try{await q.delete(`/employees/${t}`),ve("Employee deleted","success"),Pn()}catch(r){me(r,"Delete employee")}}}async function Jd(i){try{let[e,t]=await Promise.all([q.get(`/employees/${i}`),q.get(`/employees/${i}/activity`).catch(()=>[])]),n=e.performance_metrics||{},s=Array.isArray(t)?t:t?.data||t?.activities||[];Gt({title:`${e.name} \xB7 ${e.designation||""}`,size:"xl",body:`<div class="row g-3">
        <div class="col-md-5">
          <div class="d-flex align-items-center gap-3 mb-3">${nn(e.name,e.department?.color||"#6366f1",56)}
            <div>${Xe(e.status)} ${Xe(e.runtime_state)}<div class="small text-muted mt-1">${I(e.employee_code||"")}</div></div></div>
          <div class="small mb-2"><strong>Department:</strong> ${I(e.department?.name||"\u2014")}</div>
          <div class="small mb-2"><strong>Model:</strong> ${I(e.preferred_model||"default")} (${I(e.routing_policy||"local_first")})</div>
          <div class="small mb-2"><strong>Skills:</strong> ${vm(e)}</div>
          <div class="small mb-2"><strong>Tools:</strong> ${(e.tools||e.allowed_tools||[]).map(r=>`<span class="badge bg-light text-dark border">${I(typeof r=="string"?r:r.tool_name)}</span>`).join(" ")}</div>
          <div class="small mb-2"><strong>Description:</strong> ${I(e.description||"\u2014")}</div>
          <div class="small"><strong>System prompt:</strong><pre class="bg-light p-2 rounded small" style="white-space:pre-wrap">${I(e.system_prompt||"\u2014")}</pre></div>
        </div>
        <div class="col-md-7">
          <div class="row g-2 mb-3">
            ${[["Tasks completed",n.tasks_completed],["Tasks failed",n.tasks_failed],["Reviews passed",n.reviews_passed],["Avg duration (s)",n.avg_duration_seconds],["Total tokens",n.total_tokens]].map(([r,o])=>`<div class="col-4"><div class="border rounded p-2 text-center"><div class="fw-bold">${it(o||0)}</div><div class="small text-muted">${r}</div></div></div>`).join("")}
          </div>
          <h6 class="fw-semibold">Recent activity</h6>
          ${s.length?`<div class="aio-feed" style="max-height:280px;overflow:auto">${s.slice(0,20).map(r=>`<div class="small mb-2 pb-2 border-bottom">${I(r.description||r.event||JSON.stringify(r))}
              <div class="text-muted">${Rt(r.created_at)}</div></div>`).join("")}</div>`:Ye("No activity yet","This employee has not logged activity.","bi-clock-history")}
        </div>
      </div>`,footer:`<button class="btn btn-danger me-auto" data-modal-delete>${le("trash")} Delete</button>
        <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
        <button class="btn btn-outline-primary" data-modal-chat>${le("chat-dots")} Message</button>
        <button class="btn btn-primary" data-modal-edit>${le("pencil")} Edit</button>`,onMount(r,{close:o}){r.querySelector("[data-modal-edit]")?.addEventListener("click",()=>{o(),Zd(e,Pn)}),r.querySelector("[data-modal-chat]")?.addEventListener("click",()=>{o(),window.dispatchEvent(new CustomEvent("aio:open-chat",{detail:{agentId:Number(i)}}))}),r.querySelector("[data-modal-delete]")?.addEventListener("click",async()=>{if(await yn({title:`Delete ${e.name}?`,message:"Permanent action. Continue?",confirmText:"Delete"}))try{await q.delete(`/employees/${i}`),ve("Employee deleted","success"),o(),Pn()}catch(c){me(c,"Delete")}})}})}catch(e){me(e,"Employee detail")}}Ft();Ft();async function vc(i=null,e=()=>{}){let t=await q.get("/employees").catch(()=>[]),n=Array.isArray(t)?t:t?.data||[],s=n.find(c=>c.designation?.toLowerCase()==="ai manager"||c.name?.toLowerCase().includes("manager")),r=!!i?.id,o=i?.assigned_manager_id??(r?"":s?.id??""),a=`<form id="project-form" novalidate>
    <div class="row g-3">
      <div class="col-md-8">${Ge("Project name","name",`<input class="form-control" name="name" required value="${I(i?.name||"")}">`,{required:!0})}</div>
      <div class="col-md-4">${Ge("Priority","priority",`<select class="form-select" name="priority">${["low","medium","high","urgent"].map(c=>`<option ${c===(i?.priority||"medium")?"selected":""}>${c}</option>`).join("")}</select>`)}</div>
      <div class="col-12">${Ge("Description","description",`<textarea class="form-control" name="description" rows="3">${I(i?.description||"")}</textarea>`)}</div>
      <div class="col-12">${Ge("Objective","objective",`<textarea class="form-control" name="objective" rows="2" placeholder="What should this project achieve?">${I(i?.objective||"")}</textarea>`)}</div>
      <div class="col-md-6">${Ge("AI Manager","assigned_manager_id",`<select class="form-select" name="assigned_manager_id">
        <option value="">No manager</option>
        ${n.map(c=>`<option value="${c.id}" ${String(c.id)===String(o)?"selected":""}>${I(c.name)} \xB7 ${I(c.designation||"")}</option>`).join("")}
      </select>`)}</div>
      <div class="col-md-6">${Ge("Deadline","deadline",`<input type="datetime-local" class="form-control" name="deadline" value="${I((i?.deadline||"").slice(0,16))}">`)}</div>
      <div class="col-md-4">${Ge("Data classification","data_classification",`<select class="form-select" name="data_classification">
        ${["public","internal","confidential"].map(c=>`<option ${c===(i?.data_classification||"internal")?"selected":""}>${c}</option>`).join("")}
      </select>`)}</div>
      <div class="col-md-8 d-flex flex-wrap align-items-end gap-3 pb-3">
        <label class="form-check"><input class="form-check-input" type="checkbox" name="requires_approval" ${i?.requires_approval!==!1?"checked":""}>
          <span class="form-check-label small">Require delivery approval</span></label>
        <label class="form-check"><input class="form-check-input" type="checkbox" name="allow_cloud" ${i?.allow_cloud?"checked":""}>
          <span class="form-check-label small">Allow cloud models</span></label>
        <label class="form-check"><input class="form-check-input" type="checkbox" name="allow_confidential_cloud" ${i?.allow_confidential_cloud?"checked":""}>
          <span class="form-check-label small">Allow confidential \u2192 cloud</span></label>
        ${r?"":`<label class="form-check"><input class="form-check-input" type="checkbox" name="auto_plan" checked>
          <span class="form-check-label small fw-semibold text-primary">Auto-plan with AI Manager</span></label>`}
      </div>
    </div>
    <div id="project-form-error" class="alert alert-danger small mt-2 d-none"></div>
  </form>`;Gt({title:r?`Edit ${i.name}`:"Create Project",size:"lg",body:a,footer:`<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn btn-primary" id="project-save">${r?"Save changes":"Create project"}</button>`,onMount(c,{close:l}){let d=c.querySelector("#project-form");c.querySelector("#project-save").addEventListener("click",async u=>{let h=Object.fromEntries(new FormData(d).entries());if(!h.name?.trim()){ve("Project name is required","warning");return}h.assigned_manager_id&&(h.assigned_manager_id=Number(h.assigned_manager_id));for(let f of["requires_approval","allow_cloud","allow_confidential_cloud","auto_plan"])h[f]=!!h[f];await Hi(u,async()=>{try{if(r)await q.put(`/projects/${i.id}`,h);else{let f=await q.post("/projects",h);ve(h.auto_plan?"Project created \u2014 AI Manager planning started":"Project created","success"),l(),f?.id?window.location.hash=`#/projects/${f.id}`:e();return}ve("Project updated","success"),l(),e()}catch(f){let v=c.querySelector("#project-form-error");f.errors?$i(d,f):(v.textContent=f.message,v.classList.remove("d-none"))}},"Saving\u2026")})}})}var Qd={status:"",priority:"",search:""};async function uy(i){i.innerHTML=`<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Projects</h4><div class="text-muted small">Plan, execute and approve multi-agent deliverables</div></div>
      <button class="btn btn-primary btn-sm" id="proj-create">${le("plus-lg")} New Project</button>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2">
      <div class="input-group input-group-sm" style="max-width:260px"><span class="input-group-text">${le("search")}</span>
        <input class="form-control" id="proj-search" placeholder="Search projects\u2026"></div>
      <select class="form-select form-select-sm" id="proj-status" style="max-width:180px"><option value="">All statuses</option>
        ${["DRAFT","PLANNING","ACTIVE","ON_HOLD","REVIEW","COMPLETED","CANCELLED","FAILED"].map(e=>`<option>${e}</option>`).join("")}</select>
      <select class="form-select form-select-sm" id="proj-priority" style="max-width:150px"><option value="">All priorities</option>
        ${["low","medium","high","urgent"].map(e=>`<option>${e}</option>`).join("")}</select>
    </div></div>
    <div id="proj-content">${zt("Loading projects\u2026")}</div>
  </div>`,i.querySelector("#proj-create").addEventListener("click",()=>vc(null,Mi)),i.querySelector("#proj-search").addEventListener("input",e=>{Qd.search=e.target.value,Mi()}),i.querySelector("#proj-status").addEventListener("change",e=>{Qd.status=e.target.value,Mi()}),i.querySelector("#proj-priority").addEventListener("change",e=>{Qd.priority=e.target.value,Mi()}),i.querySelector("#proj-content").addEventListener("click",jP),await Mi()}async function Mi(){let i=document.querySelector("#proj-content");if(i)try{let t=(await q.list("/projects",Qd)).items;i.innerHTML=t.length?`<div class="row g-3">${t.map(qP).join("")}</div>`:Ye("No projects found","Create a project and let the AI Manager plan it.","bi-folder2-open")}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`}}function qP(i){let e=i.progress??(i.tasks_count?Math.round((i.completed_tasks_count||0)/i.tasks_count*100):0);return`<div class="col-md-6 col-xl-4">
    <div class="card border-0 shadow-sm h-100">
      <div class="card-body p-3 d-flex flex-column">
        <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div class="min-w-0"><a href="#/projects/${i.id}" class="fw-bold text-decoration-none text-truncate d-block">${I(i.name)}</a>
            <div class="small text-muted">${I(i.project_code||"")} \xB7 ${Rt(i.created_at)}</div></div>
          ${Xe(i.status)}
        </div>
        <div class="small text-muted mb-3" style="min-height:36px">${I((i.description||i.objective||"").slice(0,120))}</div>
        <div class="d-flex flex-wrap gap-1 mb-3">
          ${Xe(i.priority,"")}
          <span class="badge bg-light text-dark border">${I(i.data_classification||"internal")}</span>
          ${i.assigned_manager?`<span class="badge bg-light text-dark border">${le("person-badge")} ${I(i.assigned_manager.name)}</span>`:""}
        </div>
        <div class="mt-auto">
          <div class="d-flex justify-content-between small mb-1"><span>Progress</span><span>${Math.round(e||0)}%</span></div>
          ${Un(e||0)}
          <div class="d-flex justify-content-between small text-muted mt-2 mb-3">
            <span>${le("calendar")} ${on(i.deadline)}</span>
            <span>${le("list-task")} ${I(i.tasks_count??"\u2014")} tasks</span>
          </div>
          <div class="d-flex flex-wrap gap-1">
            <a href="#/projects/${i.id}" class="btn btn-sm btn-primary">Open</a>
            ${i.status==="DRAFT"?`<button class="btn btn-sm btn-outline-info" data-plan="${i.id}">${le("magic")} Plan</button>
              <button class="btn btn-sm btn-outline-success" data-start="${i.id}">Start</button>`:""}
            ${i.status==="REVIEW"?`<button class="btn btn-sm btn-outline-success" data-approve="${i.id}">Approve</button>`:""}
            <button class="btn btn-sm btn-outline-secondary" data-edit="${i.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-delete="${i.id}">${le("trash")}</button>
          </div>
        </div>
      </div>
    </div></div>`}async function jP(i){let e=i.target.closest("[data-plan],[data-start],[data-approve],[data-edit],[data-delete]");if(!e)return;let t=e.dataset.plan||e.dataset.start||e.dataset.approve||e.dataset.edit||e.dataset.delete;if(e.dataset.edit){let n=await q.get(`/projects/${t}`).catch(()=>({}));vc(n.project||n,Mi);return}if(e.dataset.plan){e.disabled=!0;try{await q.post(`/projects/${t}/plan`,{}),ve("AI Manager plan dispatched","success"),Mi()}catch(n){me(n,"Generate plan"),e.disabled=!1}}else if(e.dataset.start){e.disabled=!0;try{await q.post(`/projects/${t}/start`,{}),ve("Project started","success"),Mi()}catch(n){me(n,"Start project"),e.disabled=!1}}else if(e.dataset.approve){e.disabled=!0;try{await q.post(`/projects/${t}/approve`,{approved:!0}),ve("Final delivery approved","success"),Mi()}catch(n){me(n,"Approve project"),e.disabled=!1}}else if(e.dataset.delete){let n=await q.get(`/projects/${t}`).catch(()=>({})),s=(n.project||n).name||"this project";if(!await yn({title:"Delete project?",message:`This permanently deletes ${s} and all its tasks, deliverables and files. Type the project name to confirm.`,confirmText:"Delete project",requireText:s}))return;try{await q.delete(`/projects/${t}`,{confirm:!0}),ve("Project deleted","success"),Mi()}catch(o){me(o,"Delete project")}}}Ft();Ft();Dn();var XP=["COMPLETED","CANCELLED","FAILED"];async function Wr(i,e=()=>{}){let t;try{t=await q.get(`/tasks/${i}`)}catch(v){me(v,"Task detail");return}let n=t?.task||t,s=await q.get("/employees").catch(()=>[]),r=Array.isArray(s)?s:s?.data||[],[o,a]=await Promise.all([q.get(`/tasks/${i}/history`).catch(()=>[]),q.list("/tool-executions",{task_id:i}).catch(()=>({items:[]}))]),c=Array.isArray(o)?o:o?.data||o?.transitions||[],l=Array.isArray(a)?a:a.items||a.data||[],d=Array.isArray(n.deliverables)?n.deliverables:[],u=XP.includes(String(n.status||"").toUpperCase()),h=`<div class="task-detail">
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
      ${Xe(n.status)} ${Xe(n.priority,"")} ${Xe(n.complexity,"")}
      <span class="text-muted small">${I(n.task_code||`Task #${n.id}`)}</span>
      <span class="ms-auto small text-muted">${n.progress?Un(n.progress,"primary",7).replace('<div class="progress"','<div class="progress d-inline-block align-middle" style="width:110px"'):""}</span>
    </div>
    <div class="row g-3">
      <div class="col-lg-8">
        <h6 class="fw-bold">${I(n.title||"")}</h6>
        <div class="small mb-3">${I(n.description||"No description")}</div>
        ${n.instructions?`<div class="mb-3"><div class="small fw-semibold text-muted">Instructions</div><div class="small bg-light p-2 rounded">${I(n.instructions)}</div></div>`:""}
        ${n.deliverable_spec?`<div class="mb-3"><div class="small fw-semibold text-muted">Deliverable specification</div><div class="small">${I(n.deliverable_spec)}</div></div>`:""}
        ${n.result_summary?`<div class="mb-3"><div class="small fw-semibold text-muted">Result summary</div><div class="aio-markdown">${Gn(n.result_summary)}</div></div>`:""}
        ${n.review_notes?`<div class="alert alert-warning py-2 small mb-3"><strong>Review notes:</strong> ${I(n.review_notes)}</div>`:""}
        ${n.error_message?`<div class="alert alert-danger py-2 small mb-3"><strong>Error:</strong> ${I(n.error_message)}</div>`:""}
        <h6 class="fw-semibold mt-3">Deliverables (${d.length})</h6>
        ${d.length?d.map((v,_)=>{let g=typeof v=="string"?`Deliverable ${_+1}`:v.name||`Deliverable ${_+1}`,p=typeof v=="string"?v:v.content||v.preview||"",w=/\.md$/i.test(g||"")||!(v&&v.type&&/csv|json|xlsx|html/i.test(v.type));return`<div class="border rounded p-3 mb-2">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
              <div class="small fw-semibold text-truncate">${icon("file-earmark-text")} ${I(g)}
                ${v.size?`<span class="text-muted fw-normal">\xB7 ${Ia(v.size)}</span>`:""}</div>
              <button class="btn btn-sm btn-outline-primary flex-shrink-0" data-download="${_}">${icon("download")} Download</button>
            </div>
            ${p?`<div class="aio-markdown small" style="max-height:260px;overflow:auto">${w?Gn(String(p).slice(0,12e3)):`<pre class="mb-0">${I(String(p).slice(0,12e3))}</pre>`}</div>`:'<div class="small text-muted">Content available via download.</div>'}
          </div>`}).join(""):Ye("No deliverables yet","Files appear when the assigned employee completes the task.","bi-file-earmark-arrow-down")}
      </div>
      <div class="col-lg-4">
        <div class="border rounded p-3 mb-3 small">
          <div class="fw-semibold mb-2">Assignment</div>
          <div class="mb-2"><span class="text-muted">Assigned:</span> <strong>${I(n.assigned_agent?.name||"Unassigned")}</strong></div>
          <div class="mb-2"><span class="text-muted">Project:</span> ${n.project?`<a href="#/projects/${n.project_id}">${I(n.project.name||"#"+n.project_id)}</a>`:`Project #${n.project_id}`}</div>
          <div class="mb-2"><span class="text-muted">Deadline:</span> ${on(n.deadline)}</div>
          <div><span class="text-muted">Dependencies:</span> ${(n.dependencies||[]).map(v=>`<span class="badge bg-light text-dark border">#${v.id??v.task_id??v}</span>`).join(" ")||"None"}</div>
          <div class="mt-3">
            <label class="form-label small">${n.assigned_agent_id?"Reassign to":"Assign to"}</label>
            <select class="form-select form-select-sm" id="task-assign-select">
              <option value="">Select employee\u2026</option>
              ${r.map(v=>`<option value="${v.id}" ${String(v.id)===String(n.assigned_agent_id)?"selected":""}>${I(v.name)} \xB7 ${I(v.designation||"")}</option>`).join("")}
            </select>
            <button class="btn btn-sm btn-outline-primary w-100 mt-2" data-action="assign">${n.assigned_agent_id?"Reassign":"Assign"}</button>
          </div>
        </div>
        <div class="border rounded p-3 small">
          <div class="fw-semibold mb-2">Controls</div>
          <div class="d-grid gap-2">
            ${String(n.status)==="REVIEW"&&Tu()?`<button class="btn btn-sm btn-success" data-action="approve">${icon("check2-circle")} Approve delivery</button>
              <button class="btn btn-sm btn-danger" data-action="reject">${icon("x-circle")} Request rework</button>`:""}
            ${["FAILED","BLOCKED","CANCELLED"].includes(String(n.status))?`<button class="btn btn-sm btn-outline-warning" data-action="retry">${icon("arrow-counterclockwise")} Retry task</button>`:""}
            ${u?"":`<button class="btn btn-sm btn-outline-danger" data-action="cancel">${icon("slash-circle")} Cancel task</button>`}
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3 mt-1">
      <div class="col-md-6"><h6 class="fw-semibold">Status History</h6>
        ${c.length?`<div class="aio-timeline small">${c.map(v=>`<div class="aio-timeline-item">
          <strong>${I(v.from_status||"\u2014")} \u2192 ${I(v.to_status||v.status||"\u2014")}</strong>
          ${v.note?`<div class="text-muted">${I(v.note)}</div>`:""}
          <div class="text-muted">${Rt(v.created_at)}</div></div>`).join("")}</div>`:Ye("No history","","bi-clock-history")}
      </div>
      <div class="col-md-6"><h6 class="fw-semibold">Tool Executions</h6>
        ${l.length?`<div class="small">${l.slice(0,12).map(v=>`<div class="d-flex justify-content-between border-bottom py-1">
          <span>${I(v.tool_name)}</span><span>${Xe(v.status)} <span class="text-muted">${v.duration_ms?v.duration_ms+"ms":""}</span></span></div>`).join("")}</div>`:Ye("No tool executions","","bi-terminal")}
      </div>
    </div>
  </div>`;return Gt({title:`Task #${n.id} \xB7 ${n.title||""}`,size:"xl",body:h,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Close</button>',onMount(v,{close:_}){v.querySelectorAll("[data-download]").forEach(g=>g.addEventListener("click",()=>{Ev(n.id,Number(g.dataset.download),d[Number(g.dataset.download)]?.name||`task-${n.id}-deliverable`)})),v.querySelector('[data-action="assign"]')?.addEventListener("click",async g=>{let p=v.querySelector("#task-assign-select").value;if(!p){ve("Choose an employee first","warning");return}let w=n.assigned_agent_id?`/tasks/${n.id}/reassign`:`/tasks/${n.id}/assign`,S=n.assigned_agent_id?{agent_id:Number(p)}:{agent_id:Number(p)};try{await q.post(w,S),ve("Assignment updated","success"),_(),e()}catch(x){me(x,"Assignment")}}),v.querySelector('[data-action="approve"]')?.addEventListener("click",async()=>{if(await yn({title:"Approve this delivery?",message:`Approve deliverables for "${n.title}"?`,confirmText:"Approve",danger:!1}))try{await q.post(`/tasks/${n.id}/approve`,{}),ve("Task approved","success"),_(),e()}catch(p){me(p,"Approve task")}}),v.querySelector('[data-action="reject"]')?.addEventListener("click",()=>YP(n,e,_)),v.querySelector('[data-action="retry"]')?.addEventListener("click",async()=>{try{await q.post(`/tasks/${n.id}/retry`,{}),ve("Task queued for retry","success"),_(),e()}catch(g){me(g,"Retry task")}}),v.querySelector('[data-action="cancel"]')?.addEventListener("click",async()=>{if(await yn({title:"Cancel task?",message:`Cancel "${n.title}"?`,confirmText:"Cancel task"}))try{await q.post(`/tasks/${n.id}/cancel`,{}),ve("Task cancelled","warning"),_(),e()}catch(p){me(p,"Cancel task")}})}})}function YP(i,e,t){Gt({title:`Request rework \xB7 ${i.title||"#"+i.id}`,size:"sm",body:`<form id="rework-form">
      ${Ge("Feedback for the employee","feedback",'<textarea class="form-control" name="feedback" rows="4" required placeholder="Explain what needs to change\u2026"></textarea>',{required:!0})}
    </form>`,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-danger" id="rework-submit">Send back for rework</button>',onMount(n,{close:s}){n.querySelector("#rework-submit").addEventListener("click",async r=>{let o=n.querySelector('[name="feedback"]').value.trim();if(!o){ve("Feedback is required","warning");return}await Hi(r,async()=>{try{await q.post(`/tasks/${i.id}/reject`,{feedback:o,notes:o}),ve("Sent back for rework","warning"),s(),t(),e()}catch(a){me(a,"Rework")}},"Sending\u2026")})}})}async function ea(i=null,e=[],t=()=>{}){let n=await q.get("/employees").catch(()=>[]),s=Array.isArray(n)?n:n?.data||[],r=`<form id="task-create-form" novalidate>
    <div class="row g-3">
      <div class="col-12">${Ge("Title","title",'<input class="form-control" name="title" required>',{required:!0})}</div>
      <div class="col-12">${Ge("Description","description",'<textarea class="form-control" name="description" rows="2"></textarea>')}</div>
      <div class="col-12">${Ge("Instructions","instructions",'<textarea class="form-control" name="instructions" rows="2"></textarea>')}</div>
      <div class="col-12">${Ge("Deliverable specification","deliverable_spec",'<input class="form-control" name="deliverable_spec" placeholder="e.g. Markdown report with findings">')}</div>
      <div class="col-md-4">${Ge("Priority","priority",`<select class="form-select" name="priority">${["low","medium","high","urgent"].map(o=>`<option ${o==="medium"?"selected":""}>${o}</option>`).join("")}</select>`)}</div>
      <div class="col-md-4">${Ge("Complexity","complexity",`<select class="form-select" name="complexity">${["low","medium","high"].map(o=>`<option ${o==="medium"?"selected":""}>${o}</option>`).join("")}</select>`)}</div>
      <div class="col-md-4">${Ge("Deadline","deadline",'<input type="datetime-local" class="form-control" name="deadline">')}</div>
      <div class="col-md-6">${Ge("Assign employee","assigned_agent_id",`<select class="form-select" name="assigned_agent_id"><option value="">Unassigned</option>${s.map(o=>`<option value="${o.id}">${I(o.name)} \xB7 ${I(o.designation||"")}</option>`).join("")}</select>`)}</div>
      <div class="col-md-6">${Ge("Depends on tasks","dependencies[]",`<select class="form-select" name="dependencies[]" multiple size="3">${e.map(o=>`<option value="${o.id}">#${o.id} ${I(o.title)}</option>`).join("")}</select>`,{hint:"Hold Ctrl/Cmd to select multiple"})}</div>
      <div class="col-12"><label class="form-check"><input class="form-check-input" type="checkbox" name="approval_required" checked>
        <span class="form-check-label small">Require CEO approval on delivery</span></label></div>
    </div>
    <div id="task-create-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;Gt({title:"Create Task",size:"lg",body:r,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="task-create-save">Create task</button>',onMount(o,{close:a}){let c=o.querySelector("#task-create-form");o.querySelector("#task-create-save").addEventListener("click",async l=>{let d=Object.fromEntries(new FormData(c).entries());if(!d.title?.trim()){ve("Title is required","warning");return}i&&(d.project_id=Number(i)),d.assigned_agent_id&&(d.assigned_agent_id=Number(d.assigned_agent_id)),d.approval_required=!!d.approval_required,await Hi(l,async()=>{try{await q.post("/tasks",d),ve("Task created","success"),a(),t()}catch(u){$i(c,u),u.errors||me(u,"Create task")}},"Creating\u2026")})}})}var KP=[{key:"TODO",label:"Backlog",statuses:["CREATED","ASSIGNED","ACCEPTED"],tone:"secondary",fallback:"CREATED"},{key:"ACTIVE",label:"In Progress",statuses:["IN_PROGRESS"],tone:"primary",fallback:"IN_PROGRESS"},{key:"BLOCKED",label:"Blocked / Rework",statuses:["BLOCKED","REWORK","PAUSED"],tone:"warning",fallback:"BLOCKED"},{key:"REVIEW",label:"Review",statuses:["REVIEW"],tone:"info",fallback:"REVIEW"},{key:"DONE",label:"Completed",statuses:["COMPLETED","APPROVED"],tone:"success",fallback:"COMPLETED"},{key:"CLOSED",label:"Failed / Cancelled",statuses:["FAILED","CANCELLED"],tone:"danger",fallback:"FAILED"}],_m=null,eu="board",Zt=null;async function hy(i,e){tu();let t=e.id;return eu=e.tab||"board",i.innerHTML=`<div class="page-container">
    <div id="project-detail-root">${zt("Loading project\u2026")}</div>
  </div>`,i.querySelector("#project-detail-root").addEventListener("click",sL),i.querySelector("#project-detail-root").addEventListener("change",rL),i.querySelector("#project-detail-root").addEventListener("submit",oL),i.querySelector("#project-detail-root").addEventListener("dragstart",n=>{let s=n.target.closest("[data-drag-task]");s&&n.dataTransfer.setData("text/plain",s.dataset.dragTask)}),i.querySelector("#project-detail-root").addEventListener("dragover",n=>{n.target.closest("[data-drop-status]")&&n.preventDefault()}),i.querySelector("#project-detail-root").addEventListener("drop",aL),await Bi(t),_m=setInterval(()=>{document.visibilityState==="visible"&&Bi(t,!0)},12e3),{cleanup:tu}}function tu(){clearInterval(_m),_m=null}async function Bi(i,e=!1){let t=document.querySelector("#project-detail-root");if(t)try{let n=await q.get(`/projects/${i}`);Zt=n?.project||n;let s=Zt,r=Array.isArray(s.tasks)?s.tasks:[],o=Array.isArray(s.task_dependencies)?s.task_dependencies:[],a=Array.isArray(s.attachments)?s.attachments:[],c=Array.isArray(s.activity_logs)?s.activity_logs:[];t.innerHTML=`<div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
      <div><div class="d-flex align-items-center gap-2"><a href="#/projects" class="text-decoration-none small text-muted">${le("arrow-left")} Projects</a></div>
        <h4 class="fw-bold mb-1 mt-1">${I(s.name)}</h4>
        <div class="d-flex flex-wrap align-items-center gap-2">${Xe(s.status)} ${Xe(s.priority,"")}
          <span class="small text-muted">${I(s.project_code||`Project #${s.id}`)} \xB7 ${on(s.deadline)}</span></div></div>
      <div class="d-flex flex-wrap gap-1">
        ${s.status==="DRAFT"||s.status==="PLANNING"?`<button class="btn btn-sm btn-outline-info" data-cmd="plan">${le("magic")} Generate Plan</button>
          <button class="btn btn-sm btn-outline-success" data-cmd="start">Start Project</button>`:""}
        ${s.status==="REVIEW"?`<button class="btn btn-sm btn-success" data-cmd="approve">${le("check2-circle")} Approve Delivery</button>
          <button class="btn btn-sm btn-outline-danger" data-cmd="reject">Request Changes</button>`:""}
        <button class="btn btn-sm btn-primary" data-cmd="new-task">${le("plus-lg")} Add Task</button>
        <button class="btn btn-sm btn-outline-secondary" data-cmd="edit">Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-cmd="delete">${le("trash")}</button>
      </div>
    </div>

    <ul class="nav nav-tabs mb-3">
      ${[["board","Kanban Board"],["overview","Overview & Plan"],["timeline","Timeline"],["report","CEO Report"],["files",`Attachments (${a.length})`],["activity","Activity"]].map(([l,d])=>`<li class="nav-item"><button class="nav-link ${eu===l?"active fw-semibold":""}" data-tab="${l}">${d}</button></li>`).join("")}
    </ul>
    <div id="project-tab-body">${ZP(eu,s,r,o,a,c)}</div>`,e||(document.title=`${s.name} \xB7 AI Virtual Office`)}catch(n){t.innerHTML=`<div class="alert alert-danger">${I(n.message)} <a href="#/projects" class="btn btn-sm btn-outline-danger ms-2">Back</a></div>`}}function ZP(i,e,t,n,s,r){return i==="board"?JP(e,t):i==="overview"?QP(e,t,n):i==="timeline"?eL(t,e):i==="report"?tL(e):i==="files"?nL(e,s):iL(r)}function JP(i,e){return`<div class="d-flex flex-wrap gap-2 mb-3 small text-muted">
    <span>${le("list-task")} ${e.length} tasks</span>
    <span>${le("check2-circle")} ${e.filter(t=>["COMPLETED","APPROVED"].includes(t.status)).length} completed</span>
    <span>${le("link-45deg")} ${(i.dependencies||[]).length||0} dependencies</span>
  </div>
  <div class="aio-board d-flex gap-2 overflow-auto pb-2">
    ${KP.map(t=>{let n=e.filter(s=>t.statuses.includes(String(s.status||"").toUpperCase()));return`<div class="aio-board-col flex-shrink-0" data-drop-status="${t.fallback}">
        <div class="aio-board-head d-flex justify-content-between align-items-center">
          <span><i class="bi bi-circle-fill text-${t.tone}" style="font-size:.55rem"></i> ${t.label}</span>
          <span class="badge bg-light text-dark">${n.length}</span>
        </div>
        <div class="aio-board-list">${n.length?n.map(s=>`<div class="card border-0 shadow-sm mb-2 aio-task-card" draggable="true" data-drag-task="${s.id}">
          <div class="card-body p-2 small">
            <div class="d-flex justify-content-between gap-1 mb-1"><a href="#/tasks?focus=${s.id}" class="fw-semibold text-decoration-none" data-task-open="${s.id}">#${s.id} ${I(s.title)}</a></div>
            <div class="d-flex flex-wrap gap-1 mb-2">${Xe(s.status)} ${Xe(s.priority,"")}
              ${(s.dependencies||[]).length?`<span class="badge bg-light text-dark border" title="Dependencies">${le("link-45deg")} ${(s.dependencies||[]).length}</span>`:""}</div>
            ${s.assigned_agent?`<div class="d-flex align-items-center gap-1 text-muted mb-2">${nn(s.assigned_agent.name,s.assigned_agent.department?.color||"#6366f1",20)}
              <span class="text-truncate">${I(s.assigned_agent.name)}</span></div>`:'<div class="text-muted mb-2">Unassigned</div>'}
            ${Un(s.progress||0,t.tone,5)}
            <div class="d-flex flex-wrap gap-1 mt-2">
              <button class="btn btn-xs btn-outline-primary" data-task-open="${s.id}">Details</button>
              ${s.status==="REVIEW"?`<button class="btn btn-xs btn-outline-success" data-task-cmd="approve" data-id="${s.id}">Approve</button>
                <button class="btn btn-xs btn-outline-danger" data-task-cmd="reject" data-id="${s.id}">Rework</button>`:""}
              ${["FAILED","BLOCKED"].includes(s.status)?`<button class="btn btn-xs btn-outline-warning" data-task-cmd="retry" data-id="${s.id}">Retry</button>`:""}
              ${["COMPLETED","CANCELLED","FAILED"].includes(String(s.status))?"":`<button class="btn btn-xs btn-outline-secondary" data-task-cmd="cancel" data-id="${s.id}">Cancel</button>`}
            </div>
          </div></div>`).join(""):'<div class="text-center text-muted py-4 small">Drop tasks here</div>'}
        </div></div>`}).join("")}
  </div>`}function QP(i,e,t){let n=i.plan||{},s=Array.isArray(n.tasks)?n.tasks:[];return`<div class="row g-3">
    <div class="col-lg-6"><div class="card border-0 shadow-sm h-100"><div class="card-body">
      <h6 class="fw-bold">Project Details</h6>
      <div class="small mb-2"><strong>Objective:</strong> ${I(i.objective||"\u2014")}</div>
      <div class="small mb-2"><strong>Manager:</strong> ${I(i.assigned_manager?.name||"Unassigned")}</div>
      <div class="small mb-2"><strong>Classification:</strong> ${I(i.data_classification||"internal")} \xB7 Cloud: ${i.allow_cloud?"Allowed":"Blocked"}</div>
      <div class="small mb-2"><strong>Deadline:</strong> ${on(i.deadline)} \xB7 <strong>Started:</strong> ${on(i.start_date)}</div>
      <div class="small"><strong>Progress:</strong> ${Un(i.progress||0)}</div>
      ${i.description?`<div class="mt-3"><h6 class="fw-semibold">Description</h6><div class="aio-markdown small">${Gn(i.description)}</div></div>`:""}
    </div></div></div>
    <div class="col-lg-6"><div class="card border-0 shadow-sm h-100"><div class="card-body">
      <h6 class="fw-bold">AI Manager Plan</h6>
      ${s.length?`<p class="small text-muted">${I(n.plan_summary||"")}</p>
        <ol class="small">${s.map(r=>`<li class="mb-1"><strong>${I(r.title||"")}</strong> <span class="text-muted">(${I(r.suggested_department||r.priority||"")})</span></li>`).join("")}</ol>`:Ye("No plan generated",'Click "Generate Plan" to have the AI Manager decompose this project into tasks.',"bi-magic")}
      ${Array.isArray(t)&&t.length?`<div class="small mt-3"><strong>Dependencies (${t.length}):</strong> ${t.map(r=>`#${r.task_id} \u2190 #${r.depends_on_task_id}`).join(", ")}</div>`:""}
    </div></div></div>
  </div>`}function eL(i,e){let t=new Date(e.start_date||e.created_at||Date.now()).getTime(),n=new Date(e.deadline||Date.now()+864e5*14).getTime(),s=Math.max(864e5,n-t),r=o=>Math.max(0,Math.min(100,(new Date(o).getTime()-t)/s*100));return`<div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Execution Timeline</h6>
    ${i.length?i.map(o=>`<div class="row align-items-center g-2 mb-2 small">
      <div class="col-md-4 text-truncate"><a href="#/tasks?focus=${o.id}">#${o.id} ${I(o.title)}</a></div>
      <div class="col-md-8"><div class="position-relative bg-light rounded" style="height:22px">
        <div class="position-absolute top-0 bottom-0 rounded bg-primary bg-opacity-75" style="left:${r(o.started_at||o.created_at)}%;width:${Math.max(4,r(o.completed_at||o.deadline||Date.now())-r(o.started_at||o.created_at))}%"></div>
      </div></div></div>`).join(""):Ye("No tasks for timeline","","bi-calendar-range")}
  </div></div>`}function tL(i){return`<div class="card border-0 shadow-sm"><div class="card-body">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h6 class="fw-bold mb-0">Final CEO Report</h6>
      ${i.final_report?`<button class="btn btn-sm btn-outline-primary" data-report-download="${i.id}">${le("download")} Download Report (.md)</button>`:""}
    </div>
    ${i.final_report?`<div class="aio-markdown">${Gn(i.final_report)}</div>`:Ye("No final report yet","The AI Manager compiles a report after all tasks complete.","bi-file-earmark-text")}
    ${i.deliverables?.length?`<h6 class="fw-semibold mt-4">Project Deliverables</h6>
      <ul class="small">${(Array.isArray(i.deliverables)?i.deliverables:[]).map(e=>`<li>${I(typeof e=="string"?e:e.name||e.path||"Deliverable")}</li>`).join("")}</ul>`:""}
  </div></div>`}function nL(i,e){return`<div class="card border-0 shadow-sm mb-3"><div class="card-body">
    <h6 class="fw-bold mb-3">Upload Attachment</h6>
    <form id="attachment-form" class="d-flex flex-wrap gap-2 align-items-center">
      <input type="file" class="form-control form-control-sm" name="file" style="max-width:340px" required>
      <button class="btn btn-sm btn-primary" type="submit">${le("upload")} Upload</button>
    </form>
  </div></div>
  <div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Files (${e.length})</h6>
    ${e.length?`<div class="list-group list-group-flush">${e.map(t=>`<div class="list-group-item d-flex justify-content-between align-items-center px-0">
      <div class="small"><i class="bi bi-paperclip me-2"></i>${I(t.original_name||t.file_name||"File")}
        <span class="text-muted">\xB7 ${Ia(t.size)} \xB7 ${Rt(t.created_at)}</span></div>
      <button class="btn btn-sm btn-outline-primary" data-attachment-download="${t.id}">${le("download")} Download</button>
    </div>`).join("")}</div>`:Ye("No attachments","Upload project documents for agents to reference.","bi-folder-plus")}
  </div></div>`}function iL(i){return`<div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Activity Log</h6>
    ${i.length?`<div class="aio-timeline">${i.slice(0,50).map(e=>`<div class="aio-timeline-item">
      <div>${I(e.description||e.event)}</div><div class="small text-muted">${Rt(e.created_at)}</div></div>`).join("")}</div>`:Ye("No logged activity","","bi-clock-history")}
  </div></div>`}async function sL(i){let e=i.target.closest("[data-tab]");if(e){eu=e.dataset.tab,Bi(Zt.id);return}let t=i.target.closest("[data-cmd]");if(t&&Zt){let a=Zt.id,c=t.dataset.cmd;if(c==="new-task")ea(a,Zt.tasks||[],()=>Bi(a));else if(c==="edit")vc(Zt,()=>Bi(a));else if(c==="delete"){if(!await yn({title:"Delete project?",message:`Delete "${Zt.name}" and all its tasks? Type the project name to confirm.`,confirmText:"Delete project",requireText:Zt.name}))return;try{await q.delete(`/projects/${a}`,{confirm:!0}),ve("Project deleted","success"),window.location.hash="#/projects"}catch(d){me(d,"Delete project")}}else{t.disabled=!0;try{if(c==="plan")await q.post(`/projects/${a}/plan`,{});else if(c==="start")await q.post(`/projects/${a}/start`,{});else if(c==="approve")await q.post(`/projects/${a}/approve`,{approved:!0});else if(c==="reject"){let l=prompt("What should be changed before final delivery?");if(!l){t.disabled=!1;return}await q.post(`/projects/${a}/approve`,{approved:!1,feedback:l,notes:l})}ve(`${c} applied`,"success"),Bi(a)}catch(l){me(l,c),t.disabled=!1}}return}let n=i.target.closest("[data-task-open]");if(n){i.preventDefault(),Wr(Number(n.dataset.taskOpen),()=>Bi(Zt.id));return}let s=i.target.closest("[data-task-cmd]");if(s){let a=s.dataset.id,c=s.dataset.taskCmd;if(c==="reject"){Wr(Number(a),()=>Bi(Zt.id));return}try{c==="approve"?await q.post(`/tasks/${a}/approve`,{}):c==="retry"?await q.post(`/tasks/${a}/retry`,{}):c==="cancel"&&await q.post(`/tasks/${a}/cancel`,{}),ve(`Task ${c} applied`,"success"),Bi(Zt.id)}catch(l){me(l,`Task ${c}`)}return}if(i.target.closest("[data-report-download]")&&Zt){try{await q.download(`/api/projects/${Zt.id}/report/download`,`${Zt.project_code||"project"}-final-report.md`),ve("Report download started","success")}catch(a){me(a,"Download report")}return}let o=i.target.closest("[data-attachment-download]");if(o&&Zt)try{await q.download(`/api/projects/${Zt.id}/attachments/${o.dataset.attachmentDownload}/download`),ve("Download started","success")}catch(a){me(a,"Download")}}async function rL(i){i.target.id==="attachment-form"||i.target.closest("#attachment-form")}async function oL(i){if(i.target.id!=="attachment-form"||!Zt)return;i.preventDefault();let e=i.target.querySelector('[name="file"]')?.files?.[0];if(!e)return;let t=new FormData;t.append("file",e);try{await q.post(`/projects/${Zt.id}/attachments`,t),ve("Attachment uploaded","success"),Bi(Zt.id)}catch(n){me(n,"Upload")}}async function aL(i){let e=i.target.closest("[data-drop-status]");if(!e||!Zt)return;i.preventDefault();let t=i.dataTransfer.getData("text/plain"),n=e.dataset.dropStatus;if(t)try{await q.patch(`/tasks/${t}`,{status:n}),ve(`Task #${t} \u2192 ${n}`,"success"),Bi(Zt.id)}catch(s){me(s,`Cannot move task to ${n}`)}}Ft();var cL=[{label:"Backlog",statuses:["CREATED","ASSIGNED","ACCEPTED"],tone:"secondary"},{label:"In Progress",statuses:["IN_PROGRESS"],tone:"primary"},{label:"Blocked / Rework",statuses:["BLOCKED","REWORK","PAUSED"],tone:"warning"},{label:"Review",statuses:["REVIEW"],tone:"info"},{label:"Completed",statuses:["COMPLETED","APPROVED"],tone:"success"},{label:"Failed / Cancelled",statuses:["FAILED","CANCELLED"],tone:"danger"}],tr={project_id:"",status:"",assigned_agent_id:"",search:"",view:"kanban",page:1};async function fy(i,e){i.innerHTML=`<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Tasks &amp; Kanban</h4><div class="text-muted small">All tasks across projects \xB7 assign, approve, retry and inspect deliverables</div></div>
      <button class="btn btn-primary btn-sm" id="tasks-create">${le("plus-lg")} New Task</button>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2 align-items-center">
      <div class="input-group input-group-sm" style="max-width:230px"><span class="input-group-text">${le("search")}</span>
        <input class="form-control" id="tasks-search" placeholder="Search tasks\u2026"></div>
      <select class="form-select form-select-sm" id="tasks-status" style="max-width:180px"><option value="">All statuses</option>
        ${["CREATED","ASSIGNED","ACCEPTED","IN_PROGRESS","BLOCKED","REWORK","REVIEW","COMPLETED","FAILED","CANCELLED"].map(s=>`<option>${s}</option>`).join("")}</select>
      <select class="form-select form-select-sm" id="tasks-agent" style="max-width:190px"><option value="">All employees</option></select>
      <select class="form-select form-select-sm" id="tasks-project" style="max-width:190px"><option value="">All projects</option></select>
      <div class="btn-group btn-group-sm ms-auto">
        <button class="btn btn-outline-secondary" data-view="kanban">${le("kanban")}</button>
        <button class="btn btn-outline-secondary" data-view="table">${le("table")}</button>
      </div>
    </div></div>
    <div id="tasks-content">${zt("Loading tasks\u2026")}</div>
  </div>`;let[t,n]=await Promise.all([q.list("/employees").catch(()=>({items:[]})),q.list("/projects").catch(()=>({items:[]}))]);i.querySelector("#tasks-agent").innerHTML='<option value="">All employees</option>'+t.items.map(s=>`<option value="${s.id}">${I(s.name)}</option>`).join(""),i.querySelector("#tasks-project").innerHTML='<option value="">All projects</option>'+n.items.map(s=>`<option value="${s.id}">${I(s.name)}</option>`).join(""),i.querySelector("#tasks-search").addEventListener("input",s=>{tr.search=s.target.value,ei()}),i.querySelector("#tasks-status").addEventListener("change",s=>{tr.status=s.target.value,ei()}),i.querySelector("#tasks-agent").addEventListener("change",s=>{tr.assigned_agent_id=s.target.value,ei()}),i.querySelector("#tasks-project").addEventListener("change",s=>{tr.project_id=s.target.value,ei()}),i.querySelectorAll("[data-view]").forEach(s=>s.addEventListener("click",()=>{tr.view=s.dataset.view,ei()})),i.querySelector("#tasks-create").addEventListener("click",()=>ea(tr.project_id||null,[],ei)),i.querySelector("#tasks-content").addEventListener("click",uL),i.querySelector("#tasks-content").addEventListener("change",hL),await ei(),e?.focus&&Wr(Number(e.focus),ei)}async function ei(){let i=document.querySelector("#tasks-content");if(i)try{let t=(await q.list("/tasks",tr)).items;i.innerHTML=t.length?tr.view==="table"?dL(t):lL(t):Ye("No tasks found","Adjust filters or create a task.","bi-list-check")}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`}}function lL(i){return`<div class="aio-board d-flex gap-2 overflow-auto pb-2">
    ${cL.map(e=>{let t=i.filter(n=>e.statuses.includes(String(n.status||"").toUpperCase()));return`<div class="aio-board-col flex-shrink-0">
        <div class="aio-board-head d-flex justify-content-between"><span><i class="bi bi-circle-fill text-${e.tone}" style="font-size:.55rem"></i> ${e.label}</span><span class="badge bg-light text-dark">${t.length}</span></div>
        <div>${t.map(n=>`<div class="card border-0 shadow-sm mb-2"><div class="card-body p-2 small">
          <a href="#/tasks?focus=${n.id}" class="fw-semibold text-decoration-none d-block" data-open="${n.id}">#${n.id} ${I(n.title)}</a>
          <div class="text-muted mb-1">${I(n.project?.name||"Project #"+n.project_id)}</div>
          <div class="mb-2">${Xe(n.status)} ${Xe(n.priority,"")}</div>
          ${n.assigned_agent?`<div class="d-flex align-items-center gap-1 mb-2">${nn(n.assigned_agent.name,n.assigned_agent.department?.color||"#6366f1",20)}<span class="text-truncate">${I(n.assigned_agent.name)}</span></div>`:""}
          ${Un(n.progress||0,e.tone,5)}
          <div class="d-flex gap-1 mt-2"><button class="btn btn-xs btn-outline-primary" data-open="${n.id}">Open</button>
            ${n.status==="REVIEW"?`<button class="btn btn-xs btn-outline-success" data-cmd="approve" data-id="${n.id}">Approve</button>`:""}
            ${["FAILED","BLOCKED"].includes(n.status)?`<button class="btn btn-xs btn-outline-warning" data-cmd="retry" data-id="${n.id}">Retry</button>`:""}
          </div>
        </div></div>`).join("")||'<div class="text-center text-muted py-4 small">Empty</div>'}</div></div>`}).join("")}
  </div>`}function dL(i){return`<div class="card border-0 shadow-sm"><div class="table-responsive"><table class="table table-hover align-middle small mb-0">
    <thead class="table-light"><tr><th>#</th><th>Task</th><th>Project</th><th>Assignee</th><th>Status</th><th>Progress</th><th>Deadline</th><th>Actions</th></tr></thead>
    <tbody>${i.map(e=>`<tr>
      <td>${e.id}</td>
      <td class="fw-semibold"><a href="#/tasks?focus=${e.id}" data-open="${e.id}">${I(e.title)}</a></td>
      <td>${I(e.project?.name||"#"+e.project_id)}</td>
      <td>${I(e.assigned_agent?.name||"Unassigned")}</td>
      <td>${Xe(e.status)}</td>
      <td style="min-width:90px">${Un(e.progress||0,"primary",5)}</td>
      <td>${on(e.deadline)}</td>
      <td class="text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-open="${e.id}">Details</button>
        ${e.status==="REVIEW"?`<button class="btn btn-sm btn-outline-success" data-cmd="approve" data-id="${e.id}">Approve</button>`:""}
        ${["FAILED","BLOCKED","CANCELLED"].includes(e.status)?`<button class="btn btn-sm btn-outline-warning" data-cmd="retry" data-id="${e.id}">Retry</button>`:""}
        ${["COMPLETED","FAILED","CANCELLED"].includes(String(e.status))?"":`<button class="btn btn-sm btn-outline-danger" data-cmd="cancel" data-id="${e.id}">Cancel</button>`}
      </td></tr>`).join("")}</tbody></table></div></div>`}async function uL(i){let e=i.target.closest("[data-open]");if(e){i.preventDefault(),Wr(Number(e.dataset.open),ei);return}let t=i.target.closest("[data-cmd]");if(!t)return;let n=t.dataset.id,s=t.dataset.cmd;if(s==="reject"){Wr(Number(n),ei);return}t.disabled=!0;try{await q.post(`/tasks/${n}/${s}`,s==="approve"?{}:{}),ve(`Task ${s} applied`,"success"),ei()}catch(r){me(r,`Task ${s}`),t.disabled=!1}}async function hL(i){let e=i.target.closest("[data-assign]");if(!e)return;let t=e.dataset.assign,n=e.value;if(n)try{await q.post(`/tasks/${t}/assign`,{agent_id:Number(n)}),ve("Task assigned","success"),ei()}catch(s){me(s,"Assign task")}}Ft();var _c="PENDING";async function py(i){i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Approvals</h4><div class="text-muted small">CEO review of task deliveries, tool actions and external requests</div></div>
      <select class="form-select form-select-sm" id="appr-status" style="max-width:180px">
        ${["PENDING","APPROVED","REJECTED","CANCELLED",""].map(e=>`<option value="${e}" ${e==="PENDING"?"selected":""}>${e||"All statuses"}</option>`).join("")}
      </select>
    </div>
    <div id="appr-content">${zt("Loading approvals\u2026")}</div>
  </div>`,i.querySelector("#appr-status").addEventListener("change",e=>{_c=e.target.value,bc()}),i.querySelector("#appr-content").addEventListener("click",mL),await bc()}async function bc(){let i=document.querySelector("#appr-content");if(i)try{let t=(await q.list("/approvals",_c?{status:_c}:{})).items;i.innerHTML=t.length?`<div class="row g-3">${t.map(pL).join("")}</div>`:Ye("No approvals","Nothing waiting for your decision in this filter.","bi-patch-check"),fL(t.filter(n=>n.status==="PENDING").length)}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`}}function fL(i){Promise.resolve().then(()=>(Dn(),Jm)).then(({store:e})=>e.set("pendingApprovals",i))}function pL(i){let e=i.payload||{},t=Array.isArray(e.deliverables)?e.deliverables:[],n=e.summary||e.description||e.content||i.description||"";return`<div class="col-lg-6">
    <div class="card border-0 shadow-sm h-100"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div><div class="fw-bold">${I(i.title||`Approval #${i.id}`)}</div>
          <div class="small text-muted">${I(i.type||"")} \xB7 #${i.id} \xB7 ${Rt(i.created_at)}</div></div>
        ${Xe(i.status)}
      </div>
      ${i.description?`<div class="small mb-2">${I(i.description)}</div>`:""}
      ${n?`<div class="aio-markdown small bg-light p-2 rounded mb-2" style="max-height:140px;overflow:auto">${Gn(String(n).slice(0,4e3))}</div>`:""}
      ${t.length?`<div class="small mb-2"><strong>Deliverables:</strong> ${t.map(s=>`<span class="badge bg-light text-dark border">${I(typeof s=="string"?s:s.name||s.path||"file")}</span>`).join(" ")}</div>`:""}
      ${i.requested_by_agent?`<div class="small text-muted mb-2">Requested by ${I(i.requested_by_agent.name)}</div>`:""}
      ${i.decision_notes?`<div class="small text-muted mb-2">Decision notes: ${I(i.decision_notes)}</div>`:""}
      <div class="d-flex gap-2 mt-3">
        ${i.status==="PENDING"?`<button class="btn btn-sm btn-success" data-decision="approve" data-id="${i.id}">${le("check2-circle")} Approve</button>
          <button class="btn btn-sm btn-outline-danger" data-decision="reject" data-id="${i.id}">${le("x-circle")} Reject</button>`:""}
        <button class="btn btn-sm btn-outline-secondary" data-inspect="${i.id}">Inspect payload</button>
      </div>
    </div></div></div>`}async function mL(i){let e=i.target.closest("[data-decision],[data-inspect]");if(!e)return;if(e.dataset.inspect){let r=(await q.list("/approvals",_c?{status:_c}:{})).items.find(o=>String(o.id)===String(e.dataset.inspect));Gt({title:`Approval #${r?.id||""} \xB7 Payload`,size:"lg",body:`<pre class="bg-light p-3 rounded small mb-0" style="max-height:60vh;overflow:auto">${I(JSON.stringify(r?.payload||r||{},null,2))}</pre>`,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Close</button>'});return}let t=e.dataset.decision,n=e.dataset.id;Gt({title:t==="approve"?"Approve request":"Reject request",size:"sm",body:`<form id="decision-form">
      <label class="form-label small">Decision notes (optional)</label>
      <textarea class="form-control" name="decision_notes" rows="3" placeholder="Add context for the audit log\u2026"></textarea>
    </form>`,footer:`<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn ${t==="approve"?"btn-success":"btn-danger"}" id="decision-submit">${t==="approve"?"Approve":"Reject"}</button>`,onMount(s,{close:r}){s.querySelector("#decision-submit").addEventListener("click",async o=>{o.disabled=!0;let a=s.querySelector('[name="decision_notes"]').value.trim();try{await q.post(`/approvals/${n}/${t}`,{decision_notes:a}),ve(`Approval ${t}d`,t==="approve"?"success":"warning"),r(),bc()}catch(c){me(c,t),o.disabled=!1}})}})}Ft();Dn();var Jt=null,iu="",my=!1,ym=null,nu=null;async function gy(i,e){su(),i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Communication Center</h4><div class="text-muted small">Direct employee conversations, channels and live agent messages</div></div>
      <button class="btn btn-sm btn-outline-secondary" id="msg-read-all">${le("check2-all")} Mark all read</button>
    </div>
    <div class="card border-0 shadow-sm comm-layout">
      <div class="comm-sidebar border-end p-2">
        <div class="input-group input-group-sm mb-2"><span class="input-group-text">${le("search")}</span>
          <input class="form-control" id="comm-search" placeholder="Search conversations\u2026"></div>
        <div class="form-check form-switch small px-1 mb-2"><input class="form-check-input" type="checkbox" id="comm-unread">
          <label class="form-check-label" for="comm-unread">Unread only</label></div>
        <div id="comm-list" class="comm-list"><div class="text-center py-4 text-muted small">Loading\u2026</div></div>
      </div>
      <div class="comm-main d-flex flex-column">
        <div id="comm-header" class="comm-header border-bottom px-3 py-2 fw-semibold">Select a conversation</div>
        <div id="comm-thread" class="comm-thread p-3 flex-grow-1">${Ye("Select a conversation","Choose an employee or channel to view messages.","bi-chat-dots")}</div>
        <form id="comm-composer" class="comm-composer border-top p-2">
          <div class="d-flex flex-wrap gap-2 mb-2">
            <select class="form-select form-select-sm" name="message_type" style="max-width:170px">
              ${["chat","info_request","review_request","resource_request","ownership_transfer","error_report","ceo_chat"].map(o=>`<option>${o}</option>`).join("")}
            </select>
            <select class="form-select form-select-sm" name="project_id" style="max-width:170px"><option value="">No project context</option></select>
            <select class="form-select form-select-sm" name="task_id" style="max-width:150px"><option value="">No task context</option></select>
          </div>
          <div class="input-group">
            <textarea class="form-control" name="message" rows="2" placeholder="Write a message\u2026 (Enter to send)" required></textarea>
            <button class="btn btn-primary" type="submit" id="comm-send">${le("send")}</button>
          </div>
        </form>
      </div>
    </div>
  </div>`,i.querySelector("#comm-search").addEventListener("input",Sr(o=>{iu=o.target.value,nr()},250)),i.querySelector("#comm-unread").addEventListener("change",o=>{my=o.target.checked,nr()}),i.querySelector("#msg-read-all").addEventListener("click",async o=>{try{await q.post("/messages/read-all",{}),ve("All messages marked read","success"),xm()}catch(a){me(a,"Mark all read")}}),i.querySelector("#comm-composer").addEventListener("submit",gL),i.querySelector("#comm-composer textarea").addEventListener("keydown",o=>{o.key==="Enter"&&!o.shiftKey&&(o.preventDefault(),i.querySelector("#comm-composer").requestSubmit())}),i.querySelector("#comm-list").addEventListener("click",o=>{let a=o.target.closest("[data-conv]");if(a){try{Jt=JSON.parse(a.dataset.conv)}catch{return}qr(),nr()}}),nu=Oe.on("realtime:event",o=>{(o.detail.name==="agent.message_received"||o.detail.name==="_poll:dashboard")&&(nr(),qr(!0))}),ym=setInterval(()=>{document.visibilityState==="visible"&&Jt?.type==="agent"&&qr(!0)},6e3);let[t,n]=await Promise.all([q.list("/projects").catch(()=>({items:[]})),q.list("/tasks").catch(()=>({items:[]}))]),s=i.querySelector('[name="project_id"]'),r=i.querySelector('[name="task_id"]');if(s.innerHTML='<option value="">No project context</option>'+t.items.map(o=>`<option value="${o.id}">${I(o.name)}</option>`).join(""),r.innerHTML='<option value="">No task context</option>'+n.items.map(o=>`<option value="${o.id}">#${o.id} ${I(o.title)}</option>`).join(""),await nr(),e?.agentId){let o=(Oe.get("employees")||[]).find(a=>String(a.id)===String(e.agentId));Jt={type:"agent",id:Number(e.agentId),name:o?.name||`Employee #${e.agentId}`,avatar:o?.avatar,color:o?.department?.color}}if(!Jt){let o=document.querySelector("#comm-list [data-conv]");if(o)try{Jt=JSON.parse(o.dataset.conv)}catch{}}return Jt&&qr(),{cleanup:su}}function su(){clearInterval(ym),ym=null,nu&&(nu(),nu=null)}function bm(i){return`${i.type}:${i.id}`}async function nr(){let i=document.querySelector("#comm-list");if(i)try{let[e,t]=await Promise.all([q.list("/conversations").catch(()=>({items:[]})),q.list("/employees").catch(()=>({items:[]}))]);Oe.set("employees",t.items);let n=[],s=new Set;(e.items||[]).forEach(c=>{let l=c.type==="channel"||c.channel?"channel":"agent",d=l==="channel"?c.channel||c.name:c.agent_id??c.employee_id??c.agent?.id;if(d==null)return;let u=bm({type:l,id:d});s.add(l==="agent"?`agent:${d}`:`channel:${d}`),n.push({type:l,id:d,name:l==="channel"?String(c.channel||c.name||d):c.agent?.name||c.name||t.items.find(h=>String(h.id)===String(d))?.name||`Employee #${d}`,status:c.agent?.status||c.status,color:c.agent?.department?.color||c.color,unread_count:c.unread_count||0,last_message:c.last_message||c.preview||""})}),t.items.forEach(c=>{let l=`agent:${c.id}`;s.has(l)||n.push({type:"agent",id:c.id,name:c.name,status:c.status,color:c.department?.color||c.color,unread_count:0,last_message:""})});let r=await q.get("/channels").catch(()=>[]);(Array.isArray(r)?r:r?.data||[]).forEach(c=>{let l=typeof c=="string"?c:c.name||c.channel;l&&!n.some(d=>d.type==="channel"&&d.name===l)&&n.push({type:"channel",id:l,name:l,unread_count:0,last_message:""})});let o=iu.toLowerCase(),a=n.filter(c=>(!my||c.unread_count>0)&&(!o||c.name.toLowerCase().includes(o)||String(c.last_message).toLowerCase().includes(o)));i.innerHTML=a.length?a.map(c=>`<button class="list-group-item list-group-item-action d-flex align-items-center gap-2 px-2 py-2 border-0 rounded ${Jt&&bm(Jt)===bm(c)?"active":""}" data-conv="${I(JSON.stringify({type:c.type,id:c.id,name:c.name,color:c.color}))}">
        ${c.type==="agent"?nn(c.name,c.color,34):'<span class="aio-avatar" style="--av-bg:#6366f1;width:34px;height:34px"><i class="bi bi-hash"></i></span>'}
        <span class="flex-grow-1 min-w-0 text-start">
          <span class="d-flex justify-content-between"><strong class="small text-truncate">${I(c.name)}</strong>
            ${c.unread_count?`<span class="badge rounded-pill text-bg-danger">${c.unread_count}</span>`:""}</span>
          <span class="d-block small opacity-75 text-truncate">${I(c.last_message||(c.status?c.status.toLowerCase():""))}</span>
        </span></button>`).join(""):Ye("No conversations","","bi-chat-square"),Oe.set("unreadMessages",n.reduce((c,l)=>c+(l.unread_count||0),0))}catch(e){i.innerHTML=`<div class="small text-danger p-2">${I(e.message)}</div>`}}async function qr(i=!1){let e=document.querySelector("#comm-thread"),t=document.querySelector("#comm-header");if(!e||!Jt)return;i||(e.innerHTML='<div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary"></div></div>');let n=Jt.type==="agent"?{agent_id:Jt.id}:{channel:Jt.name};iu&&(n.search=iu);try{let r=(await q.list("/messages",n)).items;if(t.innerHTML=`<div class="d-flex align-items-center gap-2">
      ${Jt.type==="agent"?nn(Jt.name,Jt.color,30):'<i class="bi bi-hash text-primary"></i>'}
      <span>${I(Jt.name)}</span>
      ${Jt.type==="agent"?'<span class="small text-muted fw-normal">Direct AI chat \u2014 replies arrive asynchronously</span>':""}
    </div>`,!r.length){e.innerHTML=Ye("No messages yet","Send a message to start this conversation.","bi-chat-dots");return}let o=i?e.scrollTop:1/0;e.innerHTML=r.map(a=>{let c=a.sender_user_id&&!a.sender_agent_id||a.is_ceo||a.sender_type==="user",l=a.sender_agent?.name||(c?"You (CEO)":a.sender_user?.name||"System");return`<div class="d-flex mb-3 ${c?"justify-content-end":""}">
        <div class="aio-msg ${c?"aio-msg-mine":"aio-msg-them"}" data-msg-id="${a.id}" style="max-width:78%">
          <div class="d-flex align-items-center gap-2 mb-1 small">
            <strong>${I(l)}</strong>
            ${a.message_type&&a.message_type!=="chat"?`<span class="badge bg-light text-dark border">${I(a.message_type)}</span>`:""}
            <span class="opacity-75">${Rt(a.created_at)}</span>
            ${!a.is_read&&!c?`<button class="btn btn-link btn-sm p-0 ms-auto" data-mark-read="${a.id}">mark read</button>`:""}
          </div>
          <div class="aio-markdown small">${Gn(a.message||"")}</div>
        </div></div>`}).join(""),e.scrollTop=o===1/0?e.scrollHeight:o,e.querySelectorAll("[data-mark-read]").forEach(a=>a.addEventListener("click",async()=>{try{await q.post(`/messages/${a.dataset.markRead}/read`,{}),nr(),qr(!0)}catch(c){me(c,"Mark read")}}))}catch(s){i||(e.innerHTML=`<div class="alert alert-danger small">${I(s.message)}</div>`)}}async function gL(i){if(i.preventDefault(),!Jt){ve("Select a conversation first","warning");return}let e=i.target,t=e.querySelector("#comm-send"),n=Object.fromEntries(new FormData(e).entries());if(!n.message?.trim())return;let s={message:n.message.trim(),message_type:n.message_type||"chat"};Jt.type==="agent"?s.receiver_agent_id=Number(Jt.id):s.channel=Jt.name,n.project_id&&(s.project_id=Number(n.project_id)),n.task_id&&(s.task_id=Number(n.task_id)),t.disabled=!0;try{await q.post("/messages",s),e.querySelector('[name="message"]').value="",ve("Message sent","success"),await Promise.all([qr(),nr()])}catch(r){me(r,"Send message")}finally{t.disabled=!1}}function xm(){nr(),Jt&&qr(!0)}Ft();Dn();var wm=[];async function _y(i){return ru(),i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Meetings</h4><div class="text-muted small">Run multi-agent discussions with live transcript, summary and action items</div></div>
      <button class="btn btn-primary btn-sm" id="meeting-create">${le("plus-lg")} Schedule Meeting</button>
    </div>
    <div id="meeting-content">${zt("Loading meetings\u2026")}</div>
  </div>`,i.querySelector("#meeting-create").addEventListener("click",()=>bL(ir)),i.querySelector("#meeting-content").addEventListener("click",_L),await ir(),{cleanup:ru}}function ru(){wm.forEach(clearInterval),wm=[]}async function ir(){let i=document.querySelector("#meeting-content");if(i)try{let t=(await q.list("/meetings")).items;i.innerHTML=t.length?`<div class="row g-3">${t.map(vL).join("")}</div>`:Ye("No meetings scheduled","Create a meeting to bring employees together.","bi-camera-video")}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`}}function vL(i){let e=["STARTING","IN_PROGRESS"].includes(String(i.status||"").toUpperCase()),t=i.participants||i.participant_ids||[];return`<div class="col-lg-6">
    <div class="card border-0 shadow-sm h-100"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div><div class="fw-bold">${I(i.title||"Untitled meeting")}</div>
          <div class="small text-muted">#${i.id} \xB7 ${on(i.created_at)}</div></div>
        ${Xe(i.status)}
      </div>
      <div class="small mb-2">${I((i.topic||"").slice(0,220))}</div>
      <div class="small text-muted mb-2">${le("people")} ${t.length} participants ${i.project?`\xB7 ${le("folder2")} ${I(i.project.name)}`:""}</div>
      <div class="d-flex flex-wrap gap-2 mt-3">
        <button class="btn btn-sm btn-outline-primary" data-detail="${i.id}">${le("eye")} Details</button>
        ${i.status==="SCHEDULED"?`<button class="btn btn-sm btn-success" data-cmd="start" data-id="${i.id}">${le("play-circle")} Start</button>`:""}
        ${e?`<button class="btn btn-sm btn-danger" data-cmd="end" data-id="${i.id}">${le("stop-circle")} End</button>`:""}
        ${["SCHEDULED","STARTING","IN_PROGRESS"].includes(i.status)?`<button class="btn btn-sm btn-outline-danger" data-cmd="cancel" data-id="${i.id}">Cancel</button>`:""}
      </div>
    </div></div></div>`}async function _L(i){let e=i.target.closest("[data-detail],[data-cmd]");if(!e)return;if(e.dataset.detail){yL(Number(e.dataset.detail));return}let t=e.dataset.id,n=e.dataset.cmd;if(!(n==="cancel"&&!await yn({title:"Cancel meeting?",message:"Cancel this meeting?",confirmText:"Cancel meeting"}))){e.disabled=!0;try{await q.post(`/meetings/${t}/${n}`,{}),ve(`Meeting ${n}ed`,"success"),ir()}catch(s){me(s,`Meeting ${n}`),e.disabled=!1}}}async function bL(i=()=>{}){let[e,t,n]=await Promise.all([q.list("/employees").catch(()=>({items:[]})),q.list("/projects").catch(()=>({items:[]})),q.get("/office/layout").catch(()=>null)]),s=(n?.meeting_seats||[]).filter((o,a,c)=>c.findIndex(l=>l.zone_code===o.zone_code)===a),r=`<form id="meeting-form" novalidate>
    <div class="row g-3">
      <div class="col-md-8"><label class="form-label small fw-semibold">Title</label><input class="form-control" name="title" required placeholder="Sprint planning"></div>
      <div class="col-md-4"><label class="form-label small fw-semibold">Max rounds</label><select class="form-select" name="max_rounds"><option value="1">1</option><option value="2">2</option></select></div>
      <div class="col-12"><label class="form-label small fw-semibold">Topic / agenda</label><textarea class="form-control" name="topic" rows="3" required placeholder="What should the team discuss?"></textarea></div>
      <div class="col-md-6"><label class="form-label small fw-semibold">Project</label><select class="form-select" name="project_id"><option value="">None</option>
        ${t.items.map(o=>`<option value="${o.id}">${I(o.name)}</option>`).join("")}</select></div>
      <div class="col-md-6"><label class="form-label small fw-semibold">Meeting room</label><select class="form-select" name="room_location_id"><option value="">Default meeting table</option>
        ${s.map(o=>`<option value="${o.id}">${I(o.name||o.code)}</option>`).join("")}</select></div>
      <div class="col-12"><label class="form-label small fw-semibold">Participants</label>
        <div class="row g-1" style="max-height:210px;overflow:auto">
          ${e.items.map(o=>`<div class="col-md-4"><label class="d-flex align-items-center gap-2 small border rounded p-1">
            <input type="checkbox" class="form-check-input mt-0" name="participant_ids[]" value="${o.id}">
            ${nn(o.name,o.department?.color||"#6366f1",22)}<span class="text-truncate">${I(o.name)}</span></label></div>`).join("")}
        </div></div>
    </div>
    <div id="meeting-form-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;Gt({title:"Schedule Meeting",size:"lg",body:r,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="meeting-save">Create meeting</button>',onMount(o,{close:a}){o.querySelector("#meeting-save").addEventListener("click",async c=>{let l=o.querySelector("#meeting-form"),d=Object.fromEntries(new FormData(l).entries()),u=Array.from(l.querySelectorAll('[name="participant_ids[]"]:checked')).map(f=>Number(f.value)),h={title:d.title,topic:d.topic,max_rounds:Number(d.max_rounds||1),participant_ids:u,employee_ids:u};if(d.project_id&&(h.project_id=Number(d.project_id)),d.room_location_id&&(h.room_location_id=Number(d.room_location_id)),!h.title?.trim()||!h.topic?.trim()||!u.length){let f=o.querySelector("#meeting-form-error");f.textContent="Title, topic and at least one participant are required.",f.classList.remove("d-none");return}c.disabled=!0;try{await q.post("/meetings",h),ve("Meeting created","success"),a(),i()}catch(f){let v=o.querySelector("#meeting-form-error");v.textContent=f.message,v.classList.remove("d-none"),c.disabled=!1}})}})}async function yL(i){let e;try{e=await q.get(`/meetings/${i}`)}catch(o){me(o,"Meeting detail");return}let t=e?.meeting||e,n=await q.get(`/meetings/${i}/summary`).catch(()=>null),s=null;return Gt({title:`${t.title||"Meeting"} \xB7 #${t.id}`,size:"xl",body:'<div id="meeting-detail-body">'+vy(t,n)+"</div>",footer:'<button class="btn btn-light" data-bs-dismiss="modal">Close</button>',onMount(o,{close:a}){o.querySelector("#meeting-detail-body").addEventListener("click",async c=>{let l=c.target.closest("[data-mcmd],[data-action-item]");if(l){if(l.dataset.mcmd){let d=l.dataset.mcmd;l.disabled=!0;try{await q.post(`/meetings/${i}/${d}`,{}),ve(`Meeting ${d}ed`,"success"),a(),ir()}catch(u){me(u,`Meeting ${d}`),l.disabled=!1}}else if(l.dataset.actionItem)try{let d=JSON.parse(l.dataset.actionItem);a(),ea(t.project_id||null,[],ir),setTimeout(()=>{let u=document.querySelector("#task-create-form");u&&(u.elements.title.value=d.title||"Meeting action item",u.elements.description.value=d.description||"")},250)}catch{}}}),["STARTING","IN_PROGRESS"].includes(String(t.status||"").toUpperCase())&&(s=setInterval(async()=>{let c=o.querySelector("#meeting-detail-body");if(!c||!c.isConnected){clearInterval(s);return}try{let l=await q.get(`/meetings/${i}`),d=await q.get(`/meetings/${i}/summary`).catch(()=>null);c.innerHTML=vy(l?.meeting||l,d),["STARTING","IN_PROGRESS"].includes(String((l?.meeting||l).status||"").toUpperCase())||(clearInterval(s),ir())}catch{}},4e3),wm.push(s))}})}function vy(i,e){let t=["STARTING","IN_PROGRESS"].includes(String(i.status||"").toUpperCase()),n=Array.isArray(i.participants)?i.participants:[],s=Array.isArray(i.transcript)?i.transcript:e?.transcript||[],r=i.summary||e?.summary||"",o=Array.isArray(i.action_items)?i.action_items:e?.action_items||[];return`<div class="d-flex align-items-center gap-2 mb-2">${Xe(i.status)}
    ${t?'<span class="small text-info"><span class="spinner-border spinner-border-sm me-1"></span>Auto-refreshing every 4s\u2026</span>':""}</div>
    <div class="small mb-3">${I(i.topic||"")}</div>
    <div class="row g-3">
      <div class="col-lg-7">
        <h6 class="fw-semibold">Transcript (${s.length})</h6>
        ${s.length?`<div class="aio-feed" style="max-height:340px;overflow:auto">${s.map(a=>`<div class="d-flex gap-2 mb-3">
          ${nn(a.speaker_name||a.name||"Agent",a.color||"#6366f1",30)}
          <div class="flex-grow-1 small"><div><strong>${I(a.speaker_name||a.name||`Agent #${a.agent_id}`)}</strong>
            <span class="text-muted ms-2">${Rt(a.created_at||a.timestamp)}</span></div>
            <div class="aio-markdown">${Gn(a.content||a.message||"")}</div></div></div>`).join("")}</div>`:Ye("No transcript yet",t?"Agents are speaking now\u2026":"Start the meeting to generate a transcript.","bi-chat-left-text")}
      </div>
      <div class="col-lg-5">
        <h6 class="fw-semibold">Participants</h6>
        <div class="d-flex flex-wrap gap-2 mb-3">${n.length?n.map(a=>{let c=a.agent||a;return`<span class="badge bg-light text-dark border d-inline-flex align-items-center gap-1 py-2 px-2">
            ${nn(c.name||`Agent #${a.agent_id}`,c.department?.color||"#6366f1",22)} ${I(c.name||`Agent #${a.agent_id}`)}
            ${a.status?`<small class="text-muted">${I(a.status)}</small>`:""}</span>`}).join(""):(i.participant_ids||[]).map(a=>`<span class="badge bg-light text-dark border">Agent #${a}</span>`).join(" ")||"None"}</div>
        <h6 class="fw-semibold">Summary</h6>
        ${r?`<div class="aio-markdown small bg-light p-2 rounded mb-3">${Gn(r)}</div>`:'<div class="small text-muted mb-3">No summary yet.</div>'}
        <h6 class="fw-semibold">Action Items</h6>
        ${o.length?o.map(a=>`<div class="d-flex justify-content-between align-items-start small border-bottom py-2 gap-2">
          <div><strong>${I(a.title||"")}</strong><div class="text-muted">${I(a.description||"")}</div></div>
          <button class="btn btn-xs btn-outline-primary flex-shrink-0" data-action-item="${I(JSON.stringify(a))}">Task</button></div>`).join(""):'<div class="small text-muted">No action items yet.</div>'}
      </div>
    </div>
    <div class="d-flex gap-2 mt-3">
      ${i.status==="SCHEDULED"?'<button class="btn btn-sm btn-success" data-mcmd="start">Start meeting</button>':""}
      ${t?'<button class="btn btn-sm btn-danger" data-mcmd="end">End meeting</button>':""}
      ${["SCHEDULED","STARTING","IN_PROGRESS"].includes(i.status)?'<button class="btn btn-sm btn-outline-danger" data-mcmd="cancel">Cancel meeting</button>':""}
    </div>`}Ft();var ta={strategy:"local_first",fallback_enabled:!0,allow_cloud:!1,allow_confidential_cloud:!1},na=[];async function by(i){i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">AI Providers &amp; Routing</h4><div class="text-muted small">Local-first model control, confidential data safeguards and live connectivity tests</div></div>
      <button class="btn btn-primary btn-sm" id="prov-add">${le("plus-lg")} Add Provider</button>
    </div>
    <div class="alert alert-warning py-2 small"><i class="bi bi-shield-lock me-2"></i><strong>Confidentiality:</strong> Cloud models are blocked unless explicitly permitted. Confidential data requires BOTH global cloud permission and confidential\u2192cloud consent. API keys are masked and never returned to the browser.</div>
    <div id="prov-content">${zt("Loading AI configuration\u2026")}</div>
  </div>`,i.querySelector("#prov-add").addEventListener("click",()=>yy(null,sr)),i.querySelector("#prov-content").addEventListener("click",wL),i.querySelector("#prov-content").addEventListener("submit",xL),await sr()}async function sr(){let i=document.querySelector("#prov-content");if(i)try{let[e,t,n]=await Promise.all([q.get("/ai/providers").catch(()=>[]),q.get("/ai/routing").catch(()=>null),q.get("/ai/usage").catch(()=>null)]);na=Array.isArray(e)?e:Array.isArray(e?.providers)?e.providers:Array.isArray(e?.data)?e.data:[],ta={...ta,...t?.routing||t||e?.routing||{}};let s=na.find(o=>o.provider==="ollama")||{},r=Array.isArray(n)?n:n?.data||n?.usage||[];i.innerHTML=`<div class="row g-3">
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pt-3">Routing Strategy</div>
          <div class="card-body">
            <form id="routing-form">
              ${Ge("Strategy","strategy",`<select class="form-select" name="strategy">
                ${[["local_first","Local first (recommended)"],["cloud_first","Cloud first"],["cost_optimized","Cost optimized"],["performance_optimized","Performance optimized"],["manual","Manual"]].map(([o,a])=>`<option value="${o}" ${ta.strategy===o?"selected":""}>${a}</option>`).join("")}
              </select>`)}
              <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" name="fallback_enabled" ${ta.fallback_enabled?"checked":""}>
                <label class="form-check-label small">Enable provider fallback chain</label></div>
              <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" name="allow_cloud" ${ta.allow_cloud?"checked":""}>
                <label class="form-check-label small">Allow cloud providers <span class="text-warning">(extra cost / external data)</span></label></div>
              <div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" name="allow_confidential_cloud" ${ta.allow_confidential_cloud?"checked":""}>
                <label class="form-check-label small">Allow confidential data \u2192 cloud <span class="text-danger">(explicit CEO consent)</span></label></div>
              <button class="btn btn-primary btn-sm" type="submit">${le("save")} Save routing</button>
            </form>
          </div></div>
      </div>
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pt-3">Ollama Connection</div>
          <div class="card-body">
            <div class="small text-muted mb-3">Probe your local Ollama server and list installed models.</div>
            <form id="ollama-test-form">
              ${Ge("Base URL","base_url",`<input class="form-control" name="base_url" value="${I(s.base_url||"http://127.0.0.1:11434")}">`)}
              ${Ge("Model name","model_name",`<input class="form-control" name="model_name" value="${I(s.model_name||"llama3.2:3b")}">`)}
              <button class="btn btn-outline-primary btn-sm" type="submit" id="ollama-test-btn">${le("activity")} Test Connection</button>
            </form>
            <div id="ollama-test-result" class="mt-3"></div>
          </div></div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pt-3 d-flex justify-content-between align-items-center">
      <span>Configured Providers (${na.length})</span></div>
      <div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Base URL</th><th>Type</th><th>Status</th><th>Cost / 1M (in/out)</th><th>Last tested</th><th>Actions</th></tr></thead>
        <tbody>${na.length?na.map(o=>`<tr>
          <td class="fw-semibold">${I(o.provider)}</td>
          <td>${I(o.display_name||o.model_name)}<div class="text-muted">${I(o.model_name||"")}</div></td>
          <td class="text-truncate" style="max-width:200px">${I(o.base_url||"\u2014")}</td>
          <td>${o.is_local?'<span class="badge bg-success-subtle text-success">Local</span>':'<span class="badge bg-info-subtle text-info">Cloud</span>'}
            ${o.has_api_key?'<span class="badge bg-light text-dark border" title="API key configured">key set</span>':""}</td>
          <td>${Xe(o.is_available?"AVAILABLE":"OFFLINE")} ${o.is_enabled?"":Xe("PAUSED")}</td>
          <td>$${it(o.input_cost_per_1m||0,4)} / $${it(o.output_cost_per_1m||0,4)}</td>
          <td>${Rt(o.last_tested_at)}</td>
          <td class="text-nowrap">
            <button class="btn btn-sm btn-outline-primary" data-test="${o.id}">Test</button>
            <button class="btn btn-sm btn-outline-secondary" data-edit="${o.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-delete="${o.id}">${le("trash")}</button>
          </td></tr>`).join(""):'<tr><td colspan="8" class="text-center py-4 text-muted">No providers configured</td></tr>'}</tbody>
      </table></div></div>

    <div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pt-3">Model Usage</div>
      <div class="card-body">${r.length?`<div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Tokens</th><th>Est. cost</th><th>Status</th></tr></thead>
        <tbody>${r.slice(0,20).map(o=>`<tr><td>${I(o.provider||"\u2014")}</td><td>${I(o.model_name||"\u2014")}</td>
          <td>${it(o.total_tokens||0)}</td><td>$${it(o.estimated_cost||0,5)}</td><td>${Xe(o.status||"SUCCESS")}</td></tr>`).join("")}</tbody>
      </table></div>`:Ye("No model usage yet","Usage records appear as employees execute tasks.","bi-cpu")}</div></div>
  </div>`}catch(e){i.innerHTML=`<div class="alert alert-danger mb-0">${I(e.message)}</div>`,me(e,"AI configuration")}}async function xL(i){if(i.target.id==="routing-form"){i.preventDefault();let e=Object.fromEntries(new FormData(i.target).entries());e.fallback_enabled=!!e.fallback_enabled,e.allow_cloud=!!e.allow_cloud,e.allow_confidential_cloud=!!e.allow_confidential_cloud;try{await q.post("/ai/routing",e),ve("Routing settings saved","success"),sr()}catch(t){me(t,"Save routing")}}else if(i.target.id==="ollama-test-form"){i.preventDefault();let e=i.target.querySelector("#ollama-test-btn"),t=document.querySelector("#ollama-test-result"),n=Object.fromEntries(new FormData(i.target).entries());e.disabled=!0,t.innerHTML='<div class="small text-muted"><span class="spinner-border spinner-border-sm me-1"></span>Probing\u2026</div>';try{let s=await q.post("/ai/providers/test",{provider:"ollama",...n}),r=Array.isArray(s?.models)?s.models:[];t.innerHTML=`<div class="alert py-2 small ${s?.available?"alert-success":"alert-danger"}">
        <strong>${s?.available?"Connected":"Unavailable"}</strong> \xB7 ${s?.latency_ms??"\u2014"} ms
        <div>${I(s?.message||"")}</div>
        ${r.length?`<div class="mt-1">Models: ${r.map(o=>`<span class="badge bg-light text-dark border">${I(typeof o=="string"?o:o.name)}</span>`).join(" ")}</div>`:""}
      </div>`,s?.available&&ve("Ollama connection successful","success")}catch(s){t.innerHTML=`<div class="alert alert-danger py-2 small">${I(s.message)}</div>`,me(s,"Connection test")}finally{e.disabled=!1}}}async function wL(i){let e=i.target.closest("[data-test],[data-edit],[data-delete]");if(!e)return;let t=na.find(n=>String(n.id)===String(e.dataset.test||e.dataset.edit||e.dataset.delete));if(e.dataset.edit){yy(t,sr);return}if(e.dataset.delete){if(!await yn({title:`Delete ${t?.provider} / ${t?.model_name}?`,message:"Remove this provider configuration?",confirmText:"Delete"}))return;try{await q.delete(`/ai/providers/${t.id}`),ve("Provider removed","success"),sr()}catch(s){me(s,"Delete provider")}return}e.disabled=!0;try{let n=await q.post("/ai/providers/test",{id:t.id});ve(`${t.model_name}: ${n?.available?`available (${n.latency_ms??"?"}ms, ${(n.models||[]).length} models)`:"unavailable"}`,n?.available?"success":"warning"),sr()}catch(n){me(n,"Provider test"),e.disabled=!1}}function yy(i=null,e=()=>{}){let t=!!i?.id,n=`<form id="provider-form" novalidate><div class="row g-3">
    <div class="col-md-4">${Ge("Provider","provider",`<select class="form-select" name="provider">
      ${["ollama","openai","groq","openai_compatible","custom"].map(s=>`<option ${s===(i?.provider||"ollama")?"selected":""}>${s}</option>`).join("")}
    </select>`)}</div>
    <div class="col-md-4">${Ge("Model name","model_name",`<input class="form-control" name="model_name" required value="${I(i?.model_name||"")}">`,{required:!0})}</div>
    <div class="col-md-4">${Ge("Display name","display_name",`<input class="form-control" name="display_name" value="${I(i?.display_name||"")}">`)}</div>
    <div class="col-12">${Ge("Base URL","base_url",`<input class="form-control" name="base_url" value="${I(i?.base_url||"")}" placeholder="http://127.0.0.1:11434">`)}</div>
    <div class="col-12">${Ge("API key","api_key",`<input type="password" class="form-control" name="api_key" autocomplete="new-password" placeholder="${i?.has_api_key?"unchanged (leave blank to keep)":"Optional for local models"}">`,{hint:i?.has_api_key?"A key is already stored; leaving this blank keeps it unchanged.":"Stored encrypted server-side; never returned to the browser."})}</div>
    <div class="col-md-3">${Ge("Input cost / 1M","input_cost_per_1m",`<input type="number" step="0.000001" min="0" class="form-control" name="input_cost_per_1m" value="${I(i?.input_cost_per_1m??0)}">`)}</div>
    <div class="col-md-3">${Ge("Output cost / 1M","output_cost_per_1m",`<input type="number" step="0.000001" min="0" class="form-control" name="output_cost_per_1m" value="${I(i?.output_cost_per_1m??0)}">`)}</div>
    <div class="col-md-3">${Ge("Timeout (seconds)","timeout_seconds",`<input type="number" min="5" max="600" class="form-control" name="timeout_seconds" value="${I(i?.timeout_seconds||120)}">`)}</div>
    <div class="col-md-3 d-flex flex-column justify-content-end pb-2">
      <label class="form-check"><input class="form-check-input" type="checkbox" name="is_local" ${i?.is_local?"checked":""}><span class="form-check-label small">Local model</span></label>
      <label class="form-check"><input class="form-check-input" type="checkbox" name="is_enabled" ${i?.is_enabled!==!1?"checked":""}><span class="form-check-label small">Enabled</span></label>
      <label class="form-check"><input class="form-check-input" type="checkbox" name="supports_tools" ${i?.supports_tools!==!1?"checked":""}><span class="form-check-label small">Supports tools</span></label>
    </div>
  </div><div id="provider-form-error" class="alert alert-danger small mt-3 d-none"></div></form>`;Gt({title:t?`Edit provider \xB7 ${i.display_name||i.model_name}`:"Add AI Provider",size:"lg",body:n,footer:`<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="provider-save">${t?"Save":"Add provider"}</button>`,onMount(s,{close:r}){s.querySelector("#provider-save").addEventListener("click",async o=>{let a=s.querySelector("#provider-form"),c=Object.fromEntries(new FormData(a).entries());c.api_key||delete c.api_key,t&&(c.id=i.id);for(let l of["is_local","is_enabled","supports_tools"])c[l]=!!c[l];o.disabled=!0;try{await q.post("/ai/providers",c),ve("Provider saved","success"),r(),e()}catch(l){let d=s.querySelector("#provider-form-error");d.textContent=l.message,d.classList.remove("d-none"),o.disabled=!1}})}})}Ft();Dn();var ou=null,xy=null,wy=["primary","success","info","warning","purple","danger","dark","secondary"];async function Sy(i){return ou?.(),i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Analytics</h4>
        <div class="text-muted small">Model usage, token consumption, estimated costs and workforce outcomes</div></div>
      <button class="btn btn-sm btn-outline-primary" id="an-refresh">${le("arrow-repeat")} Refresh</button>
    </div>
    <div id="an-content">${zt("Loading analytics\u2026")}</div>
  </div>`,i.querySelector("#an-refresh").addEventListener("click",()=>ia(!0)),ou=Oe.on("realtime:event",e=>{(e.detail.name==="_poll:dashboard"||e.detail.name==="agent.task_completed")&&ia()}),await ia(),{cleanup:()=>{ou?.(),ou=null}}}async function ia(i=!1){let e=document.querySelector("#an-content");if(e)try{xy=await q.get("/analytics"),EL(e,xy||{}),i&&ve("Analytics refreshed","success")}catch(t){e.innerHTML=`<div class="alert alert-danger d-flex align-items-center justify-content-between">${I(t.message)}
      <button class="btn btn-sm btn-outline-danger" id="an-retry">Retry</button></div>`,e.querySelector("#an-retry")?.addEventListener("click",()=>ia()),me(t,"Analytics")}}function SL(i,...e){return(Array.isArray(i)?i:[]).reduce((t,n)=>t+e.reduce((s,r)=>s+(Number(n?.[r])||0),0),0)}function EL(i,e){let t=e.costs||{},n=Array.isArray(e.usage_by_provider)?e.usage_by_provider:[],s=Array.isArray(e.tokens_by_day)?e.tokens_by_day:[],r=e.task_status_counts||{},o=Array.isArray(e.department_workload)?e.department_workload:[],a=Array.isArray(e.top_agents)?e.top_agents:[],c=n.filter(_=>_.is_local||String(_.provider||"").toLowerCase().includes("ollama")).reduce((_,g)=>_+(Number(g.tokens??g.total_tokens)||0),0),l=n.filter(_=>!_.is_local&&!String(_.provider||"").toLowerCase().includes("ollama")).reduce((_,g)=>_+(Number(g.tokens??g.total_tokens)||0),0),d=c+l||1,u=Math.round(c/d*100),h=100-u,f=Object.entries(r).filter(([,_])=>Number(_)>0),v=Math.max(1,...f.map(([,_])=>Number(_)||0));i.innerHTML=`
    <div class="row g-3 mb-3">
      ${au("Total estimated cost",`$${it(t.total??0,4)}`,"bi-currency-dollar","primary","All model calls")}
      ${au("Local cost",`$${it(t.local??0,4)}`,"bi-hdd","success",`${u}% of provider tokens`)}
      ${au("Cloud cost",`$${it(t.cloud??0,4)}`,"bi-cloud","info",`${h}% of provider tokens`)}
      ${au("Total tokens",it(t.tokens??SL(n,"tokens","total_tokens")),"bi-cpu","purple","Input + output")}
    </div>

    <div class="row g-3 mb-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Local vs Cloud Token Usage</div>
          <div class="card-body">
            <div class="d-flex justify-content-between small mb-1"><span><i class="bi bi-hdd text-success me-1"></i>Local: ${it(c)} tokens</span>
              <span><i class="bi bi-cloud text-info me-1"></i>Cloud: ${it(l)} tokens</span></div>
            <div class="progress" style="height:14px">
              <div class="progress-bar bg-success" style="width:${u}%">${u>12?u+"%":""}</div>
              <div class="progress-bar bg-info" style="width:${h}%">${h>12?h+"%":""}</div>
            </div>
            <div class="small text-muted mt-2">Confidential tasks are blocked from cloud models unless explicitly consented by the CEO.</div>
            ${n.length?`<div class="table-responsive mt-3"><table class="table table-sm align-middle mb-0">
              <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Type</th><th class="text-end">Tokens</th><th class="text-end">Est. cost</th></tr></thead>
              <tbody>${n.map(_=>`<tr>
                <td class="fw-semibold">${I(_.provider||"\u2014")}</td>
                <td>${I(_.model_name||_.display_name||"\u2014")}</td>
                <td>${_.is_local?'<span class="badge bg-success-subtle text-success">Local</span>':'<span class="badge bg-info-subtle text-info">Cloud</span>'}</td>
                <td class="text-end">${it(_.tokens??_.total_tokens??0)}</td>
                <td class="text-end">$${it(_.estimated_cost??_.cost??0,4)}</td></tr>`).join("")}</tbody></table></div>`:Ye("No provider usage recorded","Usage appears once employees start executing tasks.","bi-cpu")}
          </div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Task Outcomes</div>
          <div class="card-body">${f.length?f.map(([_,g],p)=>`
            <div class="mb-3"><div class="d-flex justify-content-between small mb-1">
              <span>${Xe(_)}</span><strong>${it(g)}</strong></div>
              <div class="progress" style="height:7px"><div class="progress-bar bg-${wy[p%wy.length]}"
                style="width:${Math.round(Number(g)/v*100)}%"></div></div></div>`).join(""):Ye("No task outcomes yet","","bi-pie-chart")}
          </div></div>
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Token Consumption by Day</div>
          <div class="card-body">${ML(s)}</div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Department Workload</div>
          <div class="card-body">${o.length?o.map((_,g)=>{let p=Number(_.task_count??_.tasks??_.count??_.total??0),w=_.department?.name||_.name||_.department||"Department",S=_.department?.color||_.color||"#6366f1";return`<div class="d-flex align-items-center gap-2 mb-3">
              <span class="small text-truncate" style="min-width:130px">${I(w)}</span>
              <div class="progress flex-grow-1" style="height:9px"><div class="progress-bar" style="width:${Math.min(100,p*8)}%;background:${I(S)}"></div></div>
              <span class="small fw-semibold" style="min-width:28px;text-align:right">${it(p)}</span>
            </div>`}).join(""):Ye("No department workload data","","bi-diagram-3")}
          </div></div>
      </div>
    </div>

    <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">Top Agents</div>
      <div class="table-responsive">${a.length?`<table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>#</th><th>Agent</th><th>Department</th><th class="text-end">Tasks</th><th class="text-end">Completed</th><th class="text-end">Failed</th><th class="text-end">Tokens</th><th class="text-end">Est. cost</th></tr></thead>
        <tbody>${a.map((_,g)=>`<tr>
          <td class="text-muted">${g+1}</td>
          <td class="fw-semibold">${I(_.name||_.agent?.name||`Employee #${_.agent_id??_.id??"?"}`)}</td>
          <td>${I(_.department?.name||_.department||"\u2014")}</td>
          <td class="text-end">${it(_.total_tasks??_.tasks??0)}</td>
          <td class="text-end text-success">${it(_.completed_tasks??_.completed??0)}</td>
          <td class="text-end text-danger">${it(_.failed_tasks??_.failed??0)}</td>
          <td class="text-end">${it(_.total_tokens??_.tokens??0)}</td>
          <td class="text-end">$${it(_.estimated_cost??_.cost??0,4)}</td></tr>`).join("")}</tbody></table>`:Ye("No agent statistics yet","","bi-trophy")}</div></div>
  `}function au(i,e,t,n,s){return`<div class="col-6 col-xl-3"><div class="card border-0 shadow-sm h-100">
    <div class="card-body p-3"><div class="d-flex align-items-center justify-content-between">
      <span class="small text-muted">${I(i)}</span><span class="aio-metric-icon bg-${n}-subtle text-${n}"><i class="bi ${t}"></i></span></div>
      <div class="fs-4 fw-bold mt-2 text-truncate">${I(e)}</div>
      <div class="small text-muted">${I(s)}</div></div></div></div>`}function ML(i){if(!i.length)return Ye("No daily token data","Charts populate as tasks are executed.","bi-bar-chart");let e=i.slice(-14).map(d=>({label:String(d.date||d.day||"").slice(5,10),value:Number(d.tokens??d.total_tokens??0),cost:Number(d.estimated_cost??d.cost??0)})),t=Math.max(1,...e.map(d=>d.value)),n=560,s=200,r=28,a=(n-r*2)/e.length,c=Math.max(8,Math.min(34,a*.62)),l=e.map((d,u)=>{let h=Math.max(2,d.value/t*(s-r*2-20)),f=r+u*a+(a-c)/2,v=s-r-h;return`<g><rect x="${f.toFixed(1)}" y="${v.toFixed(1)}" width="${c.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#6366f1">
      <title>${I(d.label)}: ${it(d.value)} tokens \xB7 $${it(d.cost,4)}</title></rect>
      <text x="${(f+c/2).toFixed(1)}" y="${s-8}" font-size="10" text-anchor="middle" fill="#64748b">${I(d.label)}</text></g>`}).join("");return`<div class="table-responsive"><svg viewBox="0 0 ${n} ${s}" class="w-100" style="min-width:340px;max-height:230px" role="img" aria-label="Tokens by day">
    <line x1="${r}" y1="${s-r}" x2="${n-r}" y2="${s-r}" stroke="#e2e8f0"/>
    <text x="${r}" y="14" font-size="10" fill="#64748b">Max: ${it(t)} tokens</text>${l}</svg></div>`}Ft();Dn();var Ey=[{key:"activity",label:"Activity Logs",icon:"bi-clock-history"},{key:"tools",label:"Tool Executions",icon:"bi-terminal"},{key:"notifications",label:"Notifications",icon:"bi-bell"},{key:"health",label:"Service Health",icon:"bi-heart-pulse"}],Xt={tab:"activity",activity:{search:"",page:1,meta:{}},tools:{search:"",status:"",page:1,meta:{}},notifications:{page:1,meta:{}}},cu=null;async function Ay(i,e={}){return cu?.(),Ey.some(t=>t.key===e?.tab)&&(Xt.tab=e.tab),i.innerHTML=`<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Execution Logs &amp; Health</h4>
        <div class="text-muted small">Audit trail of CEO actions, agent tool runs, notifications and service status</div></div>
      <button class="btn btn-sm btn-outline-primary" id="logs-refresh">${le("arrow-repeat")} Refresh</button>
    </div>
    <ul class="nav nav-tabs mb-3" id="logs-tabs">
      ${Ey.map(t=>`<li class="nav-item"><button class="nav-link ${Xt.tab===t.key?"active":""}" data-tab="${t.key}">
        <i class="bi ${t.icon} me-1"></i>${t.label}</button></li>`).join("")}
    </ul>
    <div id="logs-panel">${zt("Loading\u2026")}</div>
  </div>`,i.querySelector("#logs-refresh").addEventListener("click",()=>Sm(!0)),i.querySelector("#logs-tabs").addEventListener("click",t=>{let n=t.target.closest("[data-tab]");n&&(Xt.tab=n.dataset.tab,i.querySelectorAll("[data-tab]").forEach(s=>s.classList.toggle("active",s===n)),Sm())}),i.querySelector("#logs-panel").addEventListener("click",AL),i.querySelector("#logs-panel").addEventListener("input",Sr(My,280)),i.querySelector("#logs-panel").addEventListener("change",My),cu=Oe.on("realtime:event",t=>{["approval.required","agent.task_completed","agent.task_failed","_poll:dashboard"].includes(t.detail.name)&&Xt.tab==="notifications"&&sa()}),await Sm(),{cleanup:()=>{cu?.(),cu=null}}}async function Sm(i=!1){Xt.tab==="activity"?await lu():Xt.tab==="tools"?await yc():Xt.tab==="notifications"?await sa():await Ty(),i&&ve("Logs refreshed","success")}function My(i){let e=i.target.closest("[data-search]");if(e){Xt[e.dataset.search].search=e.value,Xt[e.dataset.search].page=1,e.dataset.search==="activity"&&lu(),e.dataset.search==="tools"&&yc();return}i.target.matches("[data-tool-status]")&&(Xt.tools.status=i.target.value,Xt.tools.page=1,yc())}async function AL(i){let e=i.target.closest("[data-page]");if(e){let n=Number(e.dataset.page);if(n<=0)return;Xt.tab==="activity"?(Xt.activity.page=n,lu()):Xt.tab==="tools"?(Xt.tools.page=n,yc()):Xt.tab==="notifications"&&(Xt.notifications.page=n,sa());return}let t=i.target.closest("[data-read-id]");if(t){let n=t;try{await q.post(`/notifications/${n.dataset.readId}/read`,{}),await sa(),await xc()}catch(s){me(s,"Mark notification read")}return}if(i.target.closest("#notif-read-all")){try{await q.post("/notifications/read-all",{}),ve("All notifications marked read","success"),await sa(),await xc()}catch(n){me(n,"Mark all read")}return}if(i.target.closest("#health-refresh")){let n=i.target.closest("#health-refresh");n.disabled=!0;try{await Ty(),ve("Service health checked","success")}catch(s){me(s,"Health check")}finally{n.disabled=!1}}}async function lu(){let i=document.querySelector("#logs-panel");if(!i)return;i.innerHTML=zt("Loading activity logs\u2026");let e=Xt.activity;try{let t=await q.list("/activity-logs",{page:e.page,search:e.search||void 0});e.meta=t.pagination;let n=t.items;i.innerHTML=`<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-center gap-2 mb-3">
        <div class="input-group input-group-sm" style="max-width:320px"><span class="input-group-text">${le("search")}</span>
          <input class="form-control" data-search="activity" placeholder="Filter logs\u2026" value="${I(e.search)}"></div>
        <span class="small text-muted">${it(e.meta.total)} records</span>
      </div>
      ${n.length?`<div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>When</th><th>Actor</th><th>Action</th><th>Subject</th><th>Details</th><th>Status</th></tr></thead>
        <tbody>${n.map(s=>`<tr>
          <td class="text-nowrap" title="${I(on(s.created_at))}">${Rt(s.created_at)}</td>
          <td>${I(s.user?.name||s.actor?.name||s.user_name||s.actor||"System")}</td>
          <td><span class="badge bg-light text-dark border font-monospace">${I(s.action||s.event||"\u2014")}</span></td>
          <td>${I(s.subject_type||s.entity_type||"")} ${s.subject_id||s.entity_id?`#${I(s.subject_id||s.entity_id)}`:""}</td>
          <td class="text-muted" style="max-width:340px">${I(typeof s.details=="object"?JSON.stringify(s.details):s.details||s.description||s.message||"\u2014")}</td>
          <td>${s.status?Xe(s.status):"\u2014"}</td></tr>`).join("")}</tbody></table></div>`:Ye("No activity logs","Actions taken in the office appear here.","bi-clock-history")}
      ${ll(e.meta)}
    </div></div>`,dl(i,s=>{e.page=s,lu()})}catch(t){i.innerHTML=`<div class="alert alert-danger">${I(t.message)}</div>`,me(t,"Activity logs")}}async function yc(){let i=document.querySelector("#logs-panel");if(!i)return;i.innerHTML=zt("Loading tool executions\u2026");let e=Xt.tools;try{let t=await q.list("/tool-executions",{page:e.page,search:e.search||void 0,status:e.status||void 0});e.meta=t.pagination;let n=t.items;i.innerHTML=`<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex flex-wrap gap-2 align-items-center mb-3">
        <div class="input-group input-group-sm" style="max-width:280px"><span class="input-group-text">${le("search")}</span>
          <input class="form-control" data-search="tools" placeholder="Filter tool/agent\u2026" value="${I(e.search)}"></div>
        <select class="form-select form-select-sm" data-tool-status style="max-width:170px">
          <option value="">All statuses</option>
          ${["SUCCESS","FAILED","RUNNING","TIMEOUT","DENIED","PENDING"].map(s=>`<option value="${s}" ${e.status===s?"selected":""}>${s}</option>`).join("")}
        </select>
        <span class="small text-muted ms-auto">${it(e.meta.total)} executions</span>
      </div>
      ${n.length?`<div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>When</th><th>Tool</th><th>Agent</th><th>Status</th><th class="text-end">Duration</th><th>Arguments (redacted)</th><th>Result / Error</th></tr></thead>
        <tbody>${n.map(s=>`<tr>
          <td class="text-nowrap" title="${I(on(s.created_at||s.started_at))}">${Rt(s.created_at||s.started_at)}</td>
          <td class="font-monospace fw-semibold">${I(s.tool_name||s.tool||"\u2014")}</td>
          <td>${I(s.agent?.name||s.employee?.name||(s.agent_id?`Employee #${s.agent_id}`:"\u2014"))}</td>
          <td>${Xe(s.status||"SUCCESS")}</td>
          <td class="text-end">${s.duration_ms!=null?`${it(Number(s.duration_ms).toFixed(0))} ms`:"\u2014"}</td>
          <td style="max-width:260px"><pre class="aio-json-pre mb-0">${I(typeof s.arguments=="object"?JSON.stringify(s.arguments,null,2):s.arguments||s.input||"\u2014")}</pre></td>
          <td style="max-width:260px"><pre class="aio-json-pre mb-0">${I(typeof s.result=="object"?JSON.stringify(s.result):s.result||s.error||s.output||"\u2014")}</pre></td></tr>`).join("")}</tbody></table></div>`:Ye("No tool executions yet","Agent tool activity is audited here.","bi-terminal")}
      ${ll(e.meta)}
    </div></div>`,dl(i,s=>{e.page=s,yc()})}catch(t){i.innerHTML=`<div class="alert alert-danger">${I(t.message)}</div>`,me(t,"Tool executions")}}async function sa(){let i=document.querySelector("#logs-panel");if(i)try{let e=await q.list("/notifications",{page:Xt.notifications.page});Xt.notifications.meta=e.pagination;let t=e.items;i.innerHTML=`<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex align-items-center justify-content-between mb-3">
        <span class="small text-muted">${it(e.pagination.total)} notifications</span>
        <button class="btn btn-sm btn-outline-primary" id="notif-read-all">${le("check2-all")} Mark all read</button>
      </div>
      ${t.length?`<div class="list-group list-group-flush">${t.map(n=>`<div class="list-group-item d-flex align-items-start gap-3 ${n.is_read?"":"aio-unread"}">
        <span class="aio-notif-icon ${n.is_read?"bg-light text-muted":"bg-primary-subtle text-primary"}"><i class="bi ${Em(n.type)}"></i></span>
        <div class="flex-grow-1 min-w-0"><div class="fw-semibold small">${I(n.title||n.type||"Notification")}</div>
          <div class="small text-muted">${I(n.message||n.body||"")}</div>
          <div class="small text-muted mt-1">${Rt(n.created_at)}</div></div>
        ${n.is_read?'<span class="badge bg-light text-muted">Read</span>':`<button class="btn btn-sm btn-outline-secondary" data-read-id="${I(n.id)}">Mark read</button>`}
      </div>`).join("")}</div>`:Ye("No notifications","You are all caught up.","bi-bell-slash")}
      ${ll(Xt.notifications.meta)}
    </div></div>`,dl(i,n=>{Xt.notifications.page=n,sa()}),await xc()}catch(e){i.innerHTML=`<div class="alert alert-danger">${I(e.message)}</div>`,me(e,"Notifications")}}function Em(i){let e=String(i||"").toLowerCase();return e.includes("approval")?"bi-patch-check":e.includes("error")||e.includes("fail")?"bi-exclamation-triangle":e.includes("meeting")?"bi-camera-video":e.includes("message")?"bi-chat-dots":e.includes("task")||e.includes("complete")?"bi-check2-circle":"bi-bell"}async function xc(){try{let i=await q.list("/notifications"),e=i.items.filter(t=>!t.is_read).length;return Oe.set("unreadNotifications",e),Oe.set("notifications",i.items),i.items}catch{return[]}}async function Ty(){let i=document.querySelector("#logs-panel");if(i){i.innerHTML=zt("Checking services\u2026");try{let e=await q.get("/health/services"),t=TL(e);i.innerHTML=`<div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3 d-flex justify-content-between align-items-center">
      <span>Service Health</span><button class="btn btn-sm btn-outline-primary" id="health-refresh">${le("arrow-repeat")} Re-check</button></div>
      <div class="card-body"><div class="row g-3">
        ${t.map(n=>{let s=n.ok;return`<div class="col-md-6 col-lg-4"><div class="border rounded p-3 h-100 d-flex align-items-start gap-3">
            <span class="aio-health-icon ${s?"bg-success-subtle text-success":"bg-danger-subtle text-danger"}"><i class="bi ${s?"bi-check-circle":"bi-x-circle"}"></i></span>
            <div class="min-w-0 flex-grow-1"><div class="fw-semibold">${I(n.label)}</div>
              <div class="small text-muted">${I(n.statusText||(s?"Healthy":"Unavailable"))}</div>
              ${n.latency!=null?`<div class="small text-muted mt-1">${it(n.latency)} ms</div>`:""}
            </div>${Xe(s?"AVAILABLE":"OFFLINE")}</div></div>`}).join("")}
      </div>
      <div class="small text-muted mt-3">Checks database, Redis, Reverb WebSocket TCP, Python engine health and Ollama model server.</div>
    </div></div>`}catch(e){i.innerHTML=`<div class="alert alert-danger">${I(e.message)}</div>`,me(e,"Service health")}}}function TL(i){let e=Array.isArray(i)?i:i?.services||i?.checks||i||{};return(Array.isArray(e)?e.map((n,s)=>[n.name||n.service||n.label||`Service ${s+1}`,n]):Object.entries(e)).map(([n,s])=>{let r=s&&typeof s=="object"?s:{status:s},o=r.ok===!0||r.healthy===!0||["ok","healthy","up","available","true",!0].includes(String(r.status||"").toLowerCase()),a=r.message||r.error||r.status||(o?"OK":"Down");return{label:r.name||r.label||n.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase()),ok:o,statusText:String(a),latency:r.latency_ms??r.latency??r.response_ms??null}})}Ft();Dn();var ra=[],Mm={};async function Ry(i){return i.innerHTML=`<div class="page-container">
    <div class="mb-3"><h4 class="fw-bold mb-0">Settings</h4>
      <div class="text-muted small">System configuration, departments and service connectivity (non-secret values only)</div></div>
    <div id="set-content">${zt("Loading settings\u2026")}</div>
  </div>`,i.querySelector("#set-content").addEventListener("click",LL),i.querySelector("#set-content").addEventListener("submit",PL),await du(),{cleanup:()=>{}}}async function du(){let i=document.querySelector("#set-content");if(i)try{let[e,t,n,s]=await Promise.all([q.get("/settings").catch(()=>({})),q.list("/departments").catch(()=>({items:[]})),q.get("/health/services").catch(()=>null),q.get("/auth/me").catch(()=>null)]);Mm=e&&typeof e=="object"?e:{},ra=t.items||[];let r=s?.user||s||Oe.get("user")||{},o=Object.entries(n?.services||n?.checks||(n&&typeof n=="object"?n:{})).filter(([,a])=>a&&typeof a=="object").slice(0,6);i.innerHTML=`<div class="row g-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">System Settings</div>
          <div class="card-body">${IL(Mm)}</div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm mb-3"><div class="card-header bg-white border-0 fw-semibold pt-3">Signed-in Profile</div>
          <div class="card-body small">
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Name</span><strong>${I(r.name||"\u2014")}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Email</span><strong>${I(r.email||"\u2014")}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Role</span>${Xe(r.role||"CEO")}</div>
            <div class="d-flex justify-content-between"><span class="text-muted">Last login</span><span>${I(r.last_login_at?on(r.last_login_at):"\u2014")}</span></div>
            <div class="alert alert-info py-2 mt-3 mb-0 small"><i class="bi bi-shield-lock me-1"></i>Secrets, API keys and passwords are managed server-side and never exposed here.</div>
          </div></div>
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">Service Connectivity</div>
          <div class="card-body p-3">${o.length?o.map(([a,c])=>{let l=c.ok===!0||c.healthy===!0||["ok","healthy","up","available"].includes(String(c.status||"").toLowerCase());return`<div class="d-flex align-items-center justify-content-between py-2 border-bottom">
              <span class="small">${I(a.replace(/_/g," "))}</span>
              <span>${Xe(l?"AVAILABLE":"OFFLINE")} ${c.latency_ms!=null?`<span class="small text-muted">${c.latency_ms} ms</span>`:""}</span>
            </div>`}).join(""):'<div class="small text-muted">Health data unavailable</div>'}
          <div class="small text-muted mt-2">Full diagnostics available in <a href="#/logs?tab=health">Execution Logs \u2192 Service Health</a></div>
        </div></div>
      </div>
      <div class="col-12">
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3 d-flex justify-content-between align-items-center">
          <span>Departments (${ra.length})</span>
          <button class="btn btn-sm btn-primary" id="dept-add">${le("plus-lg")} Add Department</button></div>
          <div class="table-responsive">${ra.length?`<table class="table table-hover align-middle small mb-0">
            <thead class="table-light"><tr><th>Name</th><th>Code</th><th>Color</th><th>Description</th><th>Employees</th><th>Actions</th></tr></thead>
            <tbody>${ra.map(a=>`<tr>
              <td class="fw-semibold">${I(a.name)}</td>
              <td><code>${I(a.code||"\u2014")}</code></td>
              <td><span class="d-inline-block rounded" style="width:18px;height:18px;background:${I(a.color||"#6366f1")}"></span></td>
              <td class="text-muted">${I(a.description||"\u2014")}</td>
              <td>${I(a.employees_count??a.employee_count??"\u2014")}</td>
              <td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary" data-dept-edit="${I(a.id)}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-dept-delete="${I(a.id)}">${le("trash")}</button></td></tr>`).join("")}</tbody></table>`:Ye("No departments configured","Create departments to organize your AI workforce.","bi-diagram-3")}</div>
        </div>
      </div>
    </div>`}catch(e){i.innerHTML=`<div class="alert alert-danger">${I(e.message)}</div>`,me(e,"Settings")}}function CL(i){return/(secret|password|passwd|token|api[_-]?key|private[_-]?key|credential)/i.test(String(i))}function Am(i,e=""){let t=[];for(let[n,s]of Object.entries(i||{})){if(CL(n))continue;let r=e?`${e}.${n}`:n;s&&typeof s=="object"&&!Array.isArray(s)?t.push(...Am(s,r)):t.push({path:r,value:s})}return t}function RL(i){let e={};for(let[t,n]of Object.entries(i)){let s=t.split("."),r=e;for(let o=0;o<s.length-1;o++)(!r[s[o]]||typeof r[s[o]]!="object")&&(r[s[o]]={}),r=r[s[o]];r[s[s.length-1]]=n}return e}function IL(i){let e=Am(i);return e.length?`<form id="settings-form" novalidate>
    ${e.map(({path:t,value:n})=>{let s=t.replace(/\./g," \xB7 ").replace(/_/g," ").replace(/\b\w/g,a=>a.toUpperCase());if(typeof n=="boolean")return`<div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" name="${I(t)}" ${n?"checked":""}>
          <label class="form-check-label small fw-semibold">${I(s)}</label></div>`;if(typeof n=="number")return Ge(s,t,`<input type="number" step="any" class="form-control" name="${I(t)}" value="${I(n)}">`);if(Array.isArray(n))return Ge(s,t,`<textarea class="form-control font-monospace small" rows="2" name="${I(t)}">${I(JSON.stringify(n))}</textarea>`,{hint:"JSON array"});let r=n==null?"":String(n),o=r.length>90?`<textarea class="form-control small" rows="3" name="${I(t)}">${I(r)}</textarea>`:`<input class="form-control" name="${I(t)}" value="${I(r)}">`;return Ge(s,t,o)}).join("")}
    <button class="btn btn-primary btn-sm" type="submit" id="settings-save">${le("save")} Save settings</button>
    <div id="settings-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`:`<div class="small text-muted mb-3">No editable settings returned by the server. Saving will submit an empty update.</div>
    <button class="btn btn-primary btn-sm" type="submit">${le("save")} Save settings</button><div id="settings-error" class="alert alert-danger small mt-3 d-none"></div>`}async function PL(i){if(i.target.id!=="settings-form")return;i.preventDefault();let e=i.target,t=document.querySelector("#settings-error");t?.classList.add("d-none");let n={};for(let{path:r,value:o}of Am(Mm)){let a=e.querySelector(`[name="${CSS.escape(r)}"]`);if(!a)continue;let c;if(a.type==="checkbox")c=a.checked;else if(typeof o=="number")c=a.value===""?null:Number(a.value);else if(Array.isArray(o))try{c=JSON.parse(a.value)}catch{c=o}else c=a.value;n[r]=c}let s=e.querySelector("#settings-save");await Hi(s,async()=>{try{await q.put("/settings",RL(n)),ve("Settings saved","success"),await du()}catch(r){t&&(t.textContent=r.message,t.classList.remove("d-none")),$i(e,r),me(r,"Save settings")}},"Saving\u2026")}async function LL(i){if(i.target.closest("#dept-add")){Cy(null);return}let e=i.target.closest("[data-dept-edit]");if(e){let n=ra.find(s=>String(s.id)===String(e.dataset.deptEdit));Cy(n||null);return}let t=i.target.closest("[data-dept-delete]");if(t){let n=ra.find(r=>String(r.id)===String(t.dataset.deptDelete));if(!await yn({title:`Delete ${n?.name||"department"}?`,message:"Employees in this department may lose their assignment.",confirmText:"Delete"}))return;try{await q.delete(`/departments/${n.id}`),ve("Department deleted","success"),du()}catch(r){me(r,"Delete department")}}}function Cy(i=null){let e=!!i,t=`<form id="dept-form" novalidate>
    ${Ge("Name","name",`<input class="form-control" name="name" required value="${I(i?.name||"")}">`,{required:!0})}
    <div class="row g-3">${Ge("Code","code",`<input class="form-control" name="code" placeholder="e.g. ENGINEERING" value="${I(i?.code||"")}">`,{col:"col-md-6"})}
      ${Ge("Color","color",`<input type="color" class="form-control form-control-color" name="color" value="${I(i?.color||"#6366f1")}">`,{col:"col-md-6"})}</div>
    ${Ge("Description","description",`<textarea class="form-control" name="description" rows="3">${I(i?.description||"")}</textarea>`)}
    <div id="dept-error" class="alert alert-danger small d-none"></div>
  </form>`;Gt({title:e?"Edit department":"Add department",size:"md",body:t,footer:'<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="dept-save">Save</button>',onMount(n,{close:s}){let r=n.querySelector("#dept-form");n.querySelector("#dept-save").addEventListener("click",async o=>{let a=Object.fromEntries(new FormData(r).entries());if(!a.name?.trim()){me(new Error("Name is required"),"Department");return}await Hi(o,async()=>{try{e?await q.put(`/departments/${i.id}`,a):await q.post("/departments",a),ve(e?"Department updated":"Department created","success"),s(),du()}catch(c){let l=n.querySelector("#dept-error");l.textContent=c.message,l.classList.remove("d-none"),$i(r,c),me(c,"Save department")}},"Saving\u2026")})}})}var Iy={dashboard:{render:jv,cleanup:vl},office:{render:ay,cleanup:Kd},employees:{render:dy},projects:{render:uy},projectDetail:{render:hy,cleanup:tu},tasks:{render:fy},approvals:{render:py},communication:{render:gy,cleanup:su},meetings:{render:_y,cleanup:ru},providers:{render:by},analytics:{render:Sy},logs:{render:Ay},settings:{render:Ry}},NL={employees:Pn,projects:Mi,tasks:ei,approvals:bc,communication:xm,meetings:ir,providers:sr,analytics:ia,office:Gr},Cm=[],Tm=0,fu=!1,uu=[];function Py(){Cm.forEach(i=>{try{i?.()}catch(e){console.warn("cleanup",e)}}),Cm=[]}function Rm(){ml(),Py();let i=document.getElementById("app");Cv(i,()=>Ly())}async function Ly(){ml(),DL(),Vv([Sc,UL]),Oe.on("change:wsStatus",Im),qv(),Tv(Dy),Sc()}function DL(){let i=document.getElementById("app"),e=Oe.get("user")||{};i.innerHTML=`
    <div class="aio-shell">
      <div class="aio-backdrop d-lg-none" id="aio-backdrop"></div>
      <aside class="aio-sidebar" id="aio-sidebar">
        <div class="aio-brand d-flex align-items-center gap-2 px-3 py-3">
          <img src="/assets/office/images/logo.svg" alt="Logo" width="32" height="32">
          <div class="min-w-0"><div class="fw-bold text-white small">AI Virtual Office</div>
            <div class="text-white-50" style="font-size:10px">Executive Command Center</div></div>
          <button class="btn btn-sm btn-link text-white ms-auto d-lg-none" id="sidebar-close" aria-label="Close menu">${le("x-lg")}</button>
        </div>
        <nav class="aio-nav flex-grow-1 px-2 py-2" id="aio-nav">
          ${gh.map(s=>`<a href="#${s.href}" class="aio-nav-link d-flex align-items-center gap-2 px-3 py-2 rounded text-decoration-none" data-nav="${s.name}">
            <i class="bi ${s.icon}"></i><span class="flex-grow-1">${I(s.title)}</span>
            ${s.name==="approvals"?'<span class="badge rounded-pill text-bg-warning d-none" id="nav-badge-approvals">0</span>':""}
            ${s.name==="communication"?'<span class="badge rounded-pill text-bg-danger d-none" id="nav-badge-messages">0</span>':""}
          </a>`).join("")}
        </nav>
        <div class="aio-sidebar-footer p-3 border-top border-secondary border-opacity-25">
          <a href="#/settings" class="d-flex align-items-center gap-2 text-decoration-none mb-3" id="sidebar-profile">
            ${nn(e.name||e.email||"CEO","#6366f1",36)}
            <div class="min-w-0 text-white"><div class="small fw-semibold text-truncate">${I(e.name||e.email||"Administrator")}</div>
              <div class="aio-role-badge">${I(Wn(e.role||"CEO"))}</div></div>
          </a>
          <button class="btn btn-sm btn-outline-light w-100" id="sidebar-logout">${le("box-arrow-right")} Sign out</button>
        </div>
      </aside>

      <div class="aio-content d-flex flex-column min-vh-100">
        <header class="aio-topbar bg-white border-bottom px-3 py-2 d-flex align-items-center gap-3 sticky-top">
          <button class="btn btn-sm btn-outline-secondary d-lg-none" id="sidebar-toggle" aria-label="Toggle menu">${le("list")}</button>
          <div class="min-w-0 me-auto"><div class="fw-bold mb-0 text-truncate" id="topbar-title">Dashboard</div>
            <div class="text-muted small d-none d-sm-block" id="topbar-subtitle">AI Virtual Office</div></div>
          <button class="btn btn-sm btn-light border d-none d-sm-inline-flex align-items-center gap-2 text-muted" id="cmd-palette-trigger" title="Quick Search (Ctrl+K)">
            ${le("search")} <span class="small">Quick jump\u2026</span> <kbd class="bg-white text-muted border px-1 rounded" style="font-size:10px">Ctrl+K</kbd>
          </button>
          <span class="aio-ws-pill" id="ws-indicator" title="Realtime connection"><span class="aio-ws-dot"></span><span class="aio-ws-label">Connecting\u2026</span></span>
          <button class="btn btn-sm btn-light position-relative" id="notif-toggle" title="Notifications" aria-label="Notifications">
            <i class="bi bi-bell"></i><span class="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-danger d-none" id="notif-badge">0</span>
          </button>
          <div class="d-none d-md-flex align-items-center gap-2 ms-1">${nn(e.name||e.email||"CEO","#6366f1",30)}
            <span class="small fw-semibold">${I(e.name||e.email||"CEO")}</span>
            <span class="badge bg-primary-subtle text-primary">${I(Wn(e.role||"CEO"))}</span></div>
          <button class="btn btn-sm btn-outline-secondary ms-1" id="topbar-logout" title="Sign out">${le("box-arrow-right")}<span class="d-none d-xl-inline ms-1">Sign out</span></button>
        </header>
        <main id="page-root" class="flex-grow-1"></main>
      </div>

      <div class="aio-drawer-backdrop" id="drawer-backdrop"></div>
      <aside class="aio-notif-drawer bg-white shadow" id="aio-notif-drawer" aria-label="Notifications">
        <div class="d-flex align-items-center justify-content-between px-3 py-3 border-bottom">
          <h6 class="mb-0 fw-bold">${le("bell","me-1")}Notifications</h6>
          <div class="d-flex gap-2"><button class="btn btn-sm btn-link" id="drawer-read-all">Mark all read</button>
            <button class="btn btn-sm btn-link text-dark" id="drawer-close" aria-label="Close">${le("x-lg")}</button></div>
        </div>
        <div id="drawer-list" class="p-2 flex-grow-1 overflow-auto"></div>
        <div class="p-2 border-top text-center"><a href="#/logs?tab=notifications" class="small text-decoration-none" id="drawer-all-link">View all logs &amp; notifications</a></div>
      </aside>
    </div>`;let t=s=>{i.querySelector("#aio-sidebar").classList.toggle("show",s),i.querySelector("#aio-backdrop").classList.toggle("show",s)};i.querySelector("#sidebar-toggle").addEventListener("click",()=>t(!0)),i.querySelector("#sidebar-close").addEventListener("click",()=>t(!1)),i.querySelector("#aio-backdrop").addEventListener("click",()=>t(!1)),i.querySelector("#sidebar-profile").addEventListener("click",()=>t(!1)),i.querySelector("#aio-nav").addEventListener("click",s=>{s.target.closest("[data-nav]")&&t(!1)});let n=async s=>{s.disabled=!0,await Rv(),Rm()};i.querySelector("#sidebar-logout").addEventListener("click",s=>n(s.currentTarget)),i.querySelector("#topbar-logout").addEventListener("click",s=>n(s.currentTarget)),i.querySelector("#cmd-palette-trigger")?.addEventListener("click",ky),i.querySelector("#notif-toggle").addEventListener("click",()=>wc(!fu)),i.querySelector("#drawer-close").addEventListener("click",()=>wc(!1)),i.querySelector("#drawer-backdrop").addEventListener("click",()=>wc(!1)),i.querySelector("#drawer-all-link").addEventListener("click",()=>wc(!1)),i.querySelector("#drawer-read-all").addEventListener("click",async()=>{try{await q.post("/notifications/read-all",{}),ve("All notifications marked read","success"),await hu()}catch(s){me(s,"Mark all read")}}),i.querySelector("#drawer-list").addEventListener("click",async s=>{let r=s.target.closest("[data-notif-read]");if(r){try{await q.post(`/notifications/${r.dataset.notifRead}/read`,{}),await hu()}catch(a){me(a,"Mark read")}return}let o=s.target.closest("[data-notif-route]");o&&(wc(!1),Er(o.dataset.notifRoute))}),Im()}function wc(i){fu=i,document.getElementById("aio-notif-drawer")?.classList.toggle("show",i),document.getElementById("drawer-backdrop")?.classList.toggle("show",i),i&&hu()}function Im(){let i=document.getElementById("ws-indicator");if(!i)return;let e=Oe.get("wsStatus")||"offline";i.className=`aio-ws-pill aio-ws-${e}`,i.querySelector(".aio-ws-label").textContent=e==="online"?"Live":e==="connecting"?"Connecting\u2026":"Offline \xB7 polling",i.title=e==="online"?"Realtime WebSocket connected":e==="connecting"?"Connecting to Reverb\u2026":"WebSocket unavailable \u2014 safety polling active"}function kL(i){let e=String(i.type||"").toLowerCase();return e.includes("approval")?"/approvals":e.includes("meeting")?"/meetings":e.includes("message")?"/communication":e.includes("task")?"/tasks":e.includes("employee")||e.includes("agent")?"/employees":"/logs?tab=notifications"}async function hu(){try{uu=await xc(),Ny()}catch{}}function Ny(){let i=document.getElementById("drawer-list");i&&(i.innerHTML=uu.length?uu.map(e=>`
    <div class="aio-notif-row p-2 rounded mb-1 ${e.is_read?"":"aio-unread"}">
      <div class="d-flex align-items-start gap-2">
        <span class="aio-notif-icon ${e.is_read?"bg-light text-muted":"bg-primary-subtle text-primary"}"><i class="bi ${Em(e.type)}"></i></span>
        <div class="flex-grow-1 min-w-0" role="button" data-notif-route="${I(kL(e))}">
          <div class="small fw-semibold">${I(e.title||e.type||"Notification")}</div>
          <div class="small text-muted">${I(e.message||e.body||"")}</div>
          <div class="small text-muted">${Rt(e.created_at)}</div>
        </div>
        ${e.is_read?"":`<button class="btn btn-sm btn-link p-0" data-notif-read="${I(e.id)}" title="Mark read">${le("check2")}</button>`}
      </div>
    </div>`).join(""):'<div class="text-center text-muted small py-5"><i class="bi bi-bell-slash d-block fs-3 mb-2"></i>No notifications</div>')}async function Sc(){let[i,e,t,n]=await Promise.allSettled([q.get("/dashboard"),q.list("/conversations"),q.list("/approvals",{status:"PENDING"}),q.list("/notifications")]),s=i.status==="fulfilled"?i.value?.metrics||{}:{},r=t.status==="fulfilled"?t.value.items.length:Number(s.pending_approvals)||0,o=n.status==="fulfilled"?n.value.items:[],a=o.filter(l=>!l.is_read).length,c=e.status==="fulfilled"?e.value.items.reduce((l,d)=>l+(Number(d.unread_count)||0),0):0;Oe.patch({pendingApprovals:r,unreadNotifications:a,notifications:o,unreadMessages:c,activeMeeting:i.status==="fulfilled"?i.value?.active_meeting||null:Oe.get("activeMeeting")}),fu&&(uu=o,Ny()),OL()}function OL(){let i=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=String(t),n.classList.toggle("d-none",!t))};i("nav-badge-approvals",Oe.get("pendingApprovals")),i("nav-badge-messages",Oe.get("unreadMessages")),i("notif-badge",Oe.get("unreadNotifications"))}async function UL(){let i=Oe.get("route")?.name,e=NL[i];if(e)try{await e()}catch(t){console.warn("page refresh",t)}}async function Dy(i){let e=++Tm;Py(),document.getElementById("topbar-title").textContent=i.title,document.querySelectorAll("#aio-nav [data-nav]").forEach(s=>{s.classList.toggle("active",s.dataset.nav===i.name)});let t=document.getElementById("page-root");window.scrollTo({top:0,behavior:"instant"});let n=Iy[i.name]||Iy.dashboard;try{let s=await n.render(t,i.params);if(e!==Tm){try{s?.cleanup?.(),n.cleanup?.()}catch{}return}Cm=[()=>n.cleanup?.(),()=>s?.cleanup?.()]}catch(s){if(e!==Tm)return;console.error("Page render failed",s),t.innerHTML=`<div class="page-container"><div class="alert alert-danger d-flex align-items-center justify-content-between">
      <div><i class="bi bi-exclamation-triangle me-2"></i>${I(s.message||"Failed to load page")}</div>
      <button class="btn btn-sm btn-outline-danger" id="page-retry">Retry</button></div></div>`,t.querySelector("#page-retry")?.addEventListener("click",()=>Dy(i)),me(s,i.title)}}function FL(){Oe.on("realtime:event",i=>{let e=i.detail?.name;["approval.required","agent.message_received","agent.task_completed","agent.task_failed","_poll:dashboard","meeting.started","meeting.ended"].includes(e)&&Sc()}),window.addEventListener("aio:open-chat",i=>{let e=i.detail?.agentId;e&&Er(`/communication?agentId=${encodeURIComponent(e)}`)}),window.addEventListener("aio:open-employee",i=>{let e=i.detail?.id;e&&Jd(e)}),window.addEventListener("aio:refresh-notifications",()=>{Sc(),fu&&hu()}),document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&Ti()&&Sc()}),document.addEventListener("keydown",i=>{(i.ctrlKey||i.metaKey)&&i.key.toLowerCase()==="k"&&Ti()&&(i.preventDefault(),ky())})}async function ky(){if(document.getElementById("cmd-palette-input")){document.getElementById("cmd-palette-input").focus();return}let[i,e,t]=await Promise.all([Oe.get("employees")?.length?Promise.resolve({items:Oe.get("employees")}):q.list("/employees").catch(()=>({items:[]})),Oe.get("projects")?.length?Promise.resolve({items:Oe.get("projects")}):q.list("/projects").catch(()=>({items:[]})),q.list("/tasks").catch(()=>({items:[]}))]),n=[...gh.map(s=>({kind:"Page",label:s.title,sub:`#${s.href}`,icon:`bi ${s.icon}`,run:()=>Er(s.href)})),...(e.items||[]).map(s=>({kind:"Project",label:s.name,sub:`${s.project_code||""} \xB7 ${s.status}`,icon:"bi bi-folder2-open",run:()=>Er(`/projects/${s.id}`)})),...(t.items||[]).slice(0,60).map(s=>({kind:"Task",label:`#${s.id} ${s.title}`,sub:s.status,icon:"bi bi-list-check",run:()=>Er(`/tasks?focus=${s.id}`)})),...(i.items||[]).map(s=>({kind:"Employee",label:s.name,sub:`${s.designation||""} \xB7 ${s.status}`,icon:"bi bi-person",run:()=>Jd(s.id)}))];Gt({title:"Quick Jump (Ctrl+K)",size:"md",backdrop:!0,centered:!1,body:`<input id="cmd-palette-input" class="form-control mb-2" placeholder="Type a page, project, task, or employee name\u2026">
      <div id="cmd-palette-results" class="list-group list-group-flush" style="max-height:360px;overflow:auto"></div>`,onMount(s,{close:r}){let o=s.querySelector("#cmd-palette-input"),a=s.querySelector("#cmd-palette-results"),c=[],l=(d="")=>{let u=d.trim().toLowerCase();c=(u?n.filter(h=>`${h.kind} ${h.label} ${h.sub}`.toLowerCase().includes(u)):n).slice(0,14),a.innerHTML=c.length?c.map((h,f)=>`<button type="button" class="list-group-item list-group-item-action d-flex align-items-center gap-2 py-2" data-cmd-idx="${f}">
              <i class="${I(h.icon)} text-primary"></i>
              <div class="min-w-0 flex-grow-1 text-start"><div class="small fw-semibold text-truncate">${I(h.label)}</div>
                <div class="text-muted" style="font-size:11px">${I(h.sub)}</div></div>
              <span class="badge bg-light text-dark border">${I(h.kind)}</span></button>`).join(""):'<div class="text-center text-muted small py-4">No matching items</div>'};l(),setTimeout(()=>o.focus(),120),o.addEventListener("input",()=>l(o.value)),o.addEventListener("keydown",d=>{d.key==="Enter"&&c.length&&(d.preventDefault(),r(),c[0].run())}),a.addEventListener("click",d=>{let u=d.target.closest("[data-cmd-idx]");if(!u)return;let h=c[Number(u.dataset.cmdIdx)];h&&(r(),h.run())})}})}Eu(Rm);FL();(async function(){if(Ti())try{let e=await q.get("/auth/me"),t=e?.user||e||ua();if(t){Oe.patch({user:t,token:Ti()}),Ly();return}}catch(e){e?.status!==0?ha():ve("Cannot reach the server \u2014 check your connection","warning")}Rm(),Oe.on("change:wsStatus",e=>{document.getElementById("ws-indicator")||Im()})})();window.AIO_APP={store:Oe,emitEvent:Na,navigate:Er};
/*! Bundled license information:

pusher-js/dist/web/pusher.js:
  (*!
   * Pusher JavaScript Library v8.6.0
   * https://pusher.com/
   *
   * Copyright 2020, Pusher
   * Released under the MIT licence.
   *)

bootstrap/dist/js/bootstrap.esm.js:
  (*!
    * Bootstrap v5.3.9 (https://getbootstrap.com/)
    * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
    * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
    *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
