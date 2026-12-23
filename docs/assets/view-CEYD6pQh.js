import{n as e,r as t,t as n}from"./index-DtNYW_9r.js";var r=`attached`,i=1e3,a=1001,o=1002,s=1003,c=1004,l=1005,u=1006,d=1007,f=1008,p=1009,m=1010,h=1011,g=1012,_=1013,v=1014,y=1015,b=1016,x=1017,S=1018,C=1020,w=35902,T=35899,E=1021,D=1022,O=1023,k=1026,A=1027,j=1028,ee=1029,M=1030,N=1031,te=1033,P=33776,ne=33777,F=33778,re=33779,ie=35840,ae=35841,oe=35842,se=35843,I=36196,ce=37492,le=37496,ue=37488,de=37489,fe=37490,pe=37491,me=37808,he=37809,ge=37810,_e=37811,ve=37812,ye=37813,be=37814,xe=37815,Se=37816,Ce=37817,we=37818,Te=37819,Ee=37820,De=37821,Oe=36492,ke=36494,Ae=36495,je=36283,Me=36284,L=36285,Ne=36286,Pe=2300,Fe=2301,R=2302,Ie=2303,z=2400,B=2401,Le=2402,Re=3200,ze=`srgb`,Be=`srgb-linear`,Ve=`linear`,He=`srgb`,Ue=7680,We=35044,Ge=2e3;function Ke(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function qe(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Je(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ye(){let e=Je(`canvas`);return e.style.display=`block`,e}var Xe={};function Ze(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Qe(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function V(...e){e=Qe(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function H(...e){e=Qe(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function $e(...e){let t=e.join(` `);t in Xe||(Xe[t]=!0,V(...e))}function et(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var tt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},nt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},rt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),it=Math.PI/180,at=180/Math.PI;function ot(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(rt[e&255]+rt[e>>8&255]+rt[e>>16&255]+rt[e>>24&255]+`-`+rt[t&255]+rt[t>>8&255]+`-`+rt[t>>16&15|64]+rt[t>>24&255]+`-`+rt[n&63|128]+rt[n>>8&255]+`-`+rt[n>>16&255]+rt[n>>24&255]+rt[r&255]+rt[r>>8&255]+rt[r>>16&255]+rt[r>>24&255]).toLowerCase()}function U(e,t,n){return Math.max(t,Math.min(n,e))}function st(e,t){return(e%t+t)%t}function ct(e,t,n){return(1-n)*e+n*t}function lt(e){return 2**Math.floor(Math.log2(e))}function ut(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function dt(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ut(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ft(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ut(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var W=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},pt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:V(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(U(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ht.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ht.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return mt.copy(this).projectOnVector(e),this.sub(mt)}reflect(e){return this.sub(mt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},mt=new G,ht=new pt,K=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return $e(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(gt.makeScale(e,t)),this}rotate(e){return $e(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(gt.makeRotation(-e)),this}translate(e,t){return $e(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(gt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},gt=new K,_t=new K().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vt=new K().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function yt(){let e={enabled:!0,workingColorSpace:Be,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=bt(e.r),e.g=bt(e.g),e.b=bt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=xt(e.r),e.g=xt(e.g),e.b=xt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Ve:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Be]:{primaries:t,whitePoint:r,transfer:Ve,toXYZ:_t,fromXYZ:vt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ze},outputColorSpaceConfig:{drawingBufferColorSpace:ze}},[ze]:{primaries:t,whitePoint:r,transfer:He,toXYZ:_t,fromXYZ:vt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ze}}}),e}var q=yt();function bt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function xt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var St,Ct=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{St===void 0&&(St=Je(`canvas`)),St.width=e.width,St.height=e.height;let t=St.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=St}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Je(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=bt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(bt(t[e]/255)*255):t[e]=bt(t[e]);return{data:t,width:e.width,height:e.height}}return V(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},wt=0,Tt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:wt++}),this.uuid=ot(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Et(r[t].image)):e.push(Et(r[t]))}else e=Et(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Et(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Ct.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(V(`Texture: Unable to serialize Texture.`),{})}var Dt=0,Ot=new G,kt=class e extends nt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=a,i=a,o=u,s=f,c=O,l=p,d=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dt++}),this.uuid=ot(),this.name=``,this.source=new Tt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=o,this.minFilter=s,this.anisotropy=d,this.format=c,this.internalFormat=null,this.type=l,this.offset=new W(0,0),this.repeat=new W(1,1),this.center=new W(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new K,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ot).x}get height(){return this.source.getSize(Ot).y}get depth(){return this.source.getSize(Ot).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){V(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case i:e.x-=Math.floor(e.x);break;case a:e.x=e.x<0?0:1;break;case o:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case i:e.y-=Math.floor(e.y);break;case a:e.y=e.y<0?0:1;break;case o:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kt.DEFAULT_IMAGE=null,kt.DEFAULT_MAPPING=300,kt.DEFAULT_ANISOTROPY=1;var J=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=U(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this.w=U(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this.w=U(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},At=class extends nt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:u,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new J(0,0,e,t),this.scissorTest=!1,this.viewport=new J(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new kt({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:u,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Tt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},jt=class extends At{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Mt=class extends kt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=s,this.minFilter=s,this.wrapR=a,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Nt=class extends kt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=s,this.minFilter=s,this.wrapR=a,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Y=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Pt.setFromMatrixColumn(e,0).length(),i=1/Pt.setFromMatrixColumn(e,1).length(),a=1/Pt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(It,e,Lt)}lookAt(e,t,n){let r=this.elements;return Bt.subVectors(e,t),Bt.lengthSq()===0&&(Bt.z=1),Bt.normalize(),Rt.crossVectors(n,Bt),Rt.lengthSq()===0&&(Math.abs(n.z)===1?Bt.x+=1e-4:Bt.z+=1e-4,Bt.normalize(),Rt.crossVectors(n,Bt)),Rt.normalize(),zt.crossVectors(Bt,Rt),r[0]=Rt.x,r[4]=zt.x,r[8]=Bt.x,r[1]=Rt.y,r[5]=zt.y,r[9]=Bt.y,r[2]=Rt.z,r[6]=zt.z,r[10]=Bt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Pt.set(r[0],r[1],r[2]).length(),o=Pt.set(r[4],r[5],r[6]).length(),s=Pt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Ft.copy(this);let c=1/a,l=1/o,u=1/s;return Ft.elements[0]*=c,Ft.elements[1]*=c,Ft.elements[2]*=c,Ft.elements[4]*=l,Ft.elements[5]*=l,Ft.elements[6]*=l,Ft.elements[8]*=u,Ft.elements[9]*=u,Ft.elements[10]*=u,t.setFromRotationMatrix(Ft),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Ge,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Ge,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Pt=new G,Ft=new Y,It=new G(0,0,0),Lt=new G(1,1,1),Rt=new G,zt=new G,Bt=new G,Vt=new Y,Ht=new pt,Ut=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(U(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-U(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(U(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-U(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(U(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-U(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:V(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Vt.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Vt,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ht.setFromEuler(this),this.setFromQuaternion(Ht,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ut.DEFAULT_ORDER=`XYZ`;var Wt=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Gt=0,Kt=new G,qt=new pt,Jt=new Y,Yt=new G,Xt=new G,Zt=new G,Qt=new pt,$t=new G(1,0,0),en=new G(0,1,0),tn=new G(0,0,1),nn={type:`added`},rn={type:`removed`},an={type:`childadded`,child:null},on={type:`childremoved`,child:null},sn=!0,cn=!0,ln=class e extends nt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gt++}),this.uuid=ot(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new G,n=new Ut,r=new pt,i=new G(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Y},normalMatrix:{value:new K}}),this.matrix=new Y,this.matrixWorld=new Y,this.matrixAutoUpdate=sn,this.matrixWorldAutoUpdate=cn,this.matrixWorldNeedsUpdate=!1,this.layers=new Wt,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return qt.setFromAxisAngle(e,t),this.quaternion.multiply(qt),this}rotateOnWorldAxis(e,t){return qt.setFromAxisAngle(e,t),this.quaternion.premultiply(qt),this}rotateX(e){return this.rotateOnAxis($t,e)}rotateY(e){return this.rotateOnAxis(en,e)}rotateZ(e){return this.rotateOnAxis(tn,e)}translateOnAxis(e,t){return Kt.copy(e).applyQuaternion(this.quaternion),this.position.add(Kt.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis($t,e)}translateY(e){return this.translateOnAxis(en,e)}translateZ(e){return this.translateOnAxis(tn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Jt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Yt.copy(e):Yt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Xt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jt.lookAt(Xt,Yt,this.up):Jt.lookAt(Yt,Xt,this.up),this.quaternion.setFromRotationMatrix(Jt),r&&(Jt.extractRotation(r.matrixWorld),qt.setFromRotationMatrix(Jt),this.quaternion.premultiply(qt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(H(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(nn),an.child=e,this.dispatchEvent(an),an.child=null):H(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(rn),on.child=e,this.dispatchEvent(on),on.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Jt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Jt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Jt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(nn),an.child=e,this.dispatchEvent(an),an.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xt,e,Zt),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xt,Qt,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return $e(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),sn}static set DEFAULT_MATRIX_AUTO_UPDATE(e){$e(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),sn=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return $e(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),cn}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){$e(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),cn=e}};ln.DEFAULT_UP=new G(0,1,0);var un=class extends ln{constructor(){super(),this.isGroup=!0,this.type=`Group`}},dn={type:`move`},fn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(dn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new un;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mn={h:0,s:0,l:0},hn={h:0,s:0,l:0};function gn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ze){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,q.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=q.workingColorSpace){return this.r=e,this.g=t,this.b=n,q.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=q.workingColorSpace){if(e=st(e,1),t=U(t,0,1),n=U(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=gn(i,r,e+1/3),this.g=gn(i,r,e),this.b=gn(i,r,e-1/3)}return q.colorSpaceToWorking(this,r),this}setStyle(e,t=ze){function n(t){t!==void 0&&parseFloat(t)<1&&V(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:V(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);V(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ze){let n=pn[e.toLowerCase()];return n===void 0?V(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bt(e.r),this.g=bt(e.g),this.b=bt(e.b),this}copyLinearToSRGB(e){return this.r=xt(e.r),this.g=xt(e.g),this.b=xt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ze){return q.workingToColorSpace(_n.copy(this),e),Math.round(U(_n.r*255,0,255))*65536+Math.round(U(_n.g*255,0,255))*256+Math.round(U(_n.b*255,0,255))}getHexString(e=ze){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=q.workingColorSpace){q.workingToColorSpace(_n.copy(this),t);let n=_n.r,r=_n.g,i=_n.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=q.workingColorSpace){return q.workingToColorSpace(_n.copy(this),t),e.r=_n.r,e.g=_n.g,e.b=_n.b,e}getStyle(e=ze){q.workingToColorSpace(_n.copy(this),e);let t=_n.r,n=_n.g,r=_n.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(mn),this.setHSL(mn.h+e,mn.s+t,mn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(mn),e.getHSL(hn),mn.s===0&&(mn.h=hn.h),hn.s===0&&(hn.h=mn.h);let n=ct(mn.h,hn.h,t),r=ct(mn.s,hn.s,t),i=ct(mn.l,hn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_n=new X;X.NAMES=pn;var vn=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new X(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},yn=class extends ln{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ut,this.environmentIntensity=1,this.environmentRotation=new Ut,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},bn=new G,xn=new G,Sn=new G,Cn=new G,wn=new G,Tn=new G,En=new G,Dn=new G,On=new G,kn=new G,An=new J,jn=new J,Mn=new J,Nn=class e{constructor(e=new G,t=new G,n=new G){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),bn.subVectors(e,t),r.cross(bn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){bn.subVectors(r,t),xn.subVectors(n,t),Sn.subVectors(e,t);let a=bn.dot(bn),o=bn.dot(xn),s=bn.dot(Sn),c=xn.dot(xn),l=xn.dot(Sn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Cn)!==null&&Cn.x>=0&&Cn.y>=0&&Cn.x+Cn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Cn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Cn.x),s.addScaledVector(a,Cn.y),s.addScaledVector(o,Cn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return An.setScalar(0),jn.setScalar(0),Mn.setScalar(0),An.fromBufferAttribute(e,t),jn.fromBufferAttribute(e,n),Mn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(An,i.x),a.addScaledVector(jn,i.y),a.addScaledVector(Mn,i.z),a}static isFrontFacing(e,t,n,r){return bn.subVectors(n,t),xn.subVectors(e,t),bn.cross(xn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bn.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),bn.cross(xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;wn.subVectors(r,n),Tn.subVectors(i,n),Dn.subVectors(e,n);let s=wn.dot(Dn),c=Tn.dot(Dn);if(s<=0&&c<=0)return t.copy(n);On.subVectors(e,r);let l=wn.dot(On),u=Tn.dot(On);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(wn,a);kn.subVectors(e,i);let f=wn.dot(kn),p=Tn.dot(kn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Tn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return En.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(En,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(wn,a).addScaledVector(Tn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Pn=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(In.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(In.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=In.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,In):In.fromBufferAttribute(r,t),In.applyMatrix4(e.matrixWorld),this.expandByPoint(In);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Ln.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Ln.copy(e.boundingBox)),Ln.applyMatrix4(e.matrixWorld),this.union(Ln)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,In),In.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Wn),Gn.subVectors(this.max,Wn),Rn.subVectors(e.a,Wn),zn.subVectors(e.b,Wn),Bn.subVectors(e.c,Wn),!Yn(Jn,Rn,zn,Bn,Gn)))return!1;Vn.subVectors(zn,Rn),Hn.subVectors(Bn,zn),Un.subVectors(Rn,Bn);let t=[0,-Vn.z,Vn.y,0,-Hn.z,Hn.y,0,-Un.z,Un.y,Vn.z,0,-Vn.x,Hn.z,0,-Hn.x,Un.z,0,-Un.x,-Vn.y,Vn.x,0,-Hn.y,Hn.x,0,-Un.y,Un.x,0];return Yn(t,Rn,zn,Bn,Gn)?(Kn.crossVectors(Vn,Hn),t=[Kn.x,Kn.y,Kn.z],Yn(t,Rn,zn,Bn,Gn)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,In).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(In).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Fn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Fn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Fn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Fn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Fn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Fn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Fn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Fn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Fn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Fn=[new G,new G,new G,new G,new G,new G,new G,new G],In=new G,Ln=new Pn,Rn=new G,zn=new G,Bn=new G,Vn=new G,Hn=new G,Un=new G,Wn=new G,Gn=new G,Kn=new G,qn=new G,Jn=[1,0,0,0,1,0,0,0,1];function Yn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){qn.fromArray(e,a);let o=i.x*Math.abs(qn.x)+i.y*Math.abs(qn.y)+i.z*Math.abs(qn.z),s=t.dot(qn),c=n.dot(qn),l=r.dot(qn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Xn=new G,Zn=new W,Qn=0,$n=class extends nt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Qn++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=We,this.updateRanges=[],this.gpuType=y,this.version=0,this._normalizationScale=e===void 0?void 0:ut(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Zn.fromBufferAttribute(this,t),Zn.applyMatrix3(e),this.setXY(t,Zn.x,Zn.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Xn.fromBufferAttribute(this,t),Xn.applyMatrix3(e),this.setXYZ(t,Xn.x,Xn.y,Xn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Xn.fromBufferAttribute(this,t),Xn.applyMatrix4(e),this.setXYZ(t,Xn.x,Xn.y,Xn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xn.fromBufferAttribute(this,t),Xn.applyNormalMatrix(e),this.setXYZ(t,Xn.x,Xn.y,Xn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xn.fromBufferAttribute(this,t),Xn.transformDirection(e),this.setXYZ(t,Xn.x,Xn.y,Xn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?dt(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ft(e,this.array):Math.round(e*t)}},er=class extends $n{constructor(e,t,n){super(new Uint16Array(e),t,n)}},tr=class extends $n{constructor(e,t,n){super(new Uint32Array(e),t,n)}},nr=class extends $n{constructor(e,t,n){super(new Float32Array(e),t,n)}},rr=new Pn,ir=new G,ar=new G,or=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?rr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ir.subVectors(e,this.center);let t=ir.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ir,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ar.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ir.copy(e.center).add(ar)),this.expandByPoint(ir.copy(e.center).sub(ar))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},sr=0,cr=new Y,lr=new ln,ur=new G,dr=new Pn,fr=new Pn,pr=new G,mr=new G,hr=new G,gr=class e extends nt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:sr++}),this.uuid=ot(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Ke(e)?tr:er)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new K().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return cr.makeRotationFromQuaternion(e),this.applyMatrix4(cr),this}rotateX(e){return cr.makeRotationX(e),this.applyMatrix4(cr),this}rotateY(e){return cr.makeRotationY(e),this.applyMatrix4(cr),this}rotateZ(e){return cr.makeRotationZ(e),this.applyMatrix4(cr),this}translate(e,t,n){return cr.makeTranslation(e,t,n),this.applyMatrix4(cr),this}scale(e,t,n){return cr.makeScale(e,t,n),this.applyMatrix4(cr),this}lookAt(e){return lr.lookAt(e),lr.updateMatrix(),this.applyMatrix4(lr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ur).negate(),this.translate(ur.x,ur.y,ur.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new nr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&V(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];dr.setFromBufferAttribute(n),this.morphTargetsRelative?(mr.addVectors(this.boundingBox.min,dr.min),hr.addVectors(this.boundingBox.max,dr.max),this.boundingBox.expandByPoint(mr),this.boundingBox.expandByPoint(hr)):(this.boundingBox.expandByPoint(dr.min),this.boundingBox.expandByPoint(dr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&H(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new or);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new G,1/0);else if(e){let n=this.boundingSphere.center;if(dr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fr.setFromBufferAttribute(n),this.morphTargetsRelative?(mr.addVectors(dr.min,fr.min),hr.addVectors(dr.max,fr.max),dr.expandByPoint(mr),dr.expandByPoint(hr)):(dr.expandByPoint(fr.min),dr.expandByPoint(fr.max))}dr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)pr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(pr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)pr.fromBufferAttribute(a,t),o&&(ur.fromBufferAttribute(e,t),pr.add(ur)),r=Math.max(r,n.distanceToSquared(pr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&H(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){H(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new $n(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new G,s[e]=new G;let l=new G,u=new G,d=new G,f=new W,p=new W,m=new W,h=new G,g=new G;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new G,b=new G,x=new G,S=new G;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new $n(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new G,i=new G,a=new G,o=new G,s=new G,c=new G,l=new G,u=new G;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)pr.fromBufferAttribute(e,t),pr.normalize(),e.setXYZ(t,pr.x,pr.y,pr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new $n(a,r,i)}if(this.index===null)return V(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},_r=new G,vr=new G,yr=new K,br=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=_r.subVectors(n,t).cross(vr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(_r),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||yr.getNormalMatrix(e),r=this.coplanarPoint(_r).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},xr=0,Sr=class extends nt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xr++}),this.uuid=ot(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ue,this.stencilZFail=Ue,this.stencilZPass=Ue,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){V(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new X().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new br().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new W().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new W().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Cr=new G,wr=new G,Tr=new G,Er=new G,Dr=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Cr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Cr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Cr.copy(this.origin).addScaledVector(this.direction,t),Cr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){wr.copy(e).add(t).multiplyScalar(.5),Tr.copy(t).sub(e).normalize(),Er.copy(this.origin).sub(wr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Tr),o=Er.dot(this.direction),s=-Er.dot(Tr),c=Er.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(wr).addScaledVector(Tr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Cr.subVectors(e.center,this.origin);let n=Cr.dot(this.direction),r=Cr.dot(Cr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Cr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,te=C/w,P=1/w,ne=T-N*D,F=E-te*D,re=O-N*A,ie=k-te*A,ae=j-N*M,oe=ee-te*M,se=ae*ie-oe*re,I=ne*oe-F*ae,ce=re*F-ie*ne;if(r){if(se<0||I<0||ce<0)return null}else if((se<0||I<0||ce<0)&&(se>0||I>0||ce>0))return null;let le=se+I+ce;if(le===0)return null;let ue=P*(se*D+I*A+ce*M);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Or=class extends Sr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},kr=new Y,Ar=new Dr,jr=new or,Mr=new G,Nr=new G,Pr=new G,Fr=new G,Ir=new G,Lr=new G,Rr=new G,zr=new W,Br=new W,Vr=new W,Hr=new J,Ur=new J,Wr=new G,Gr=new G,Kr=class extends ln{constructor(e=new gr,t=new Or){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){Ur.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(Hr.fromBufferAttribute(a[e],t),o?Ur.addScaledVector(Hr,r):Ur.addScaledVector(Hr.sub(n),r))}n.add(Ur)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(i),Ar.copy(e.ray).recast(e.near),jr.containsPoint(Ar.origin)===!1&&(Ar.intersectSphere(jr,Mr)===null||Ar.origin.distanceToSquared(Mr)>(e.far-e.near)**2)||(kr.copy(i).invert(),Ar.copy(e.ray).applyMatrix4(kr),(n.boundingBox===null||Ar.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ar)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Jr(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Jr(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Jr(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Jr(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function qr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Gr.copy(s),Gr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Gr);return l<n.near||l>n.far?null:{distance:l,point:Gr.clone(),object:e}}function Jr(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,Nr),e.getVertexAttribute(`position`,c,Pr),e.getVertexAttribute(`position`,l,Fr);let u=qr(e,t,n,r,Nr,Pr,Fr,Wr);if(u){let t=new G;Nn.getBarycoord(Wr,Nr,Pr,Fr,t),i&&(e.getVertexAttribute(`uv`,s,zr),e.getVertexAttribute(`uv`,c,Br),e.getVertexAttribute(`uv`,l,Vr),u.uv=new W().addScaledVector(zr,t.x).addScaledVector(Br,t.y).addScaledVector(Vr,t.z)),a&&(e.getVertexAttribute(`uv1`,s,zr),e.getVertexAttribute(`uv1`,c,Br),e.getVertexAttribute(`uv1`,l,Vr),u.uv1=new W().addScaledVector(zr,t.x).addScaledVector(Br,t.y).addScaledVector(Vr,t.z)),o&&(e.getVertexAttribute(`normal`,s,Ir),e.getVertexAttribute(`normal`,c,Lr),e.getVertexAttribute(`normal`,l,Rr),u.normal=new G().addScaledVector(Ir,t.x).addScaledVector(Lr,t.y).addScaledVector(Rr,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new G,materialIndex:0};Nn.getNormal(Nr,Pr,Fr,n.normal),u.face=n,u.barycoord=t}return u}var Yr=new J,Xr=new J,Zr=new J,Qr=new J,$r=new J,ei=new G,ti=new or,ni=new Y,ri=new Dr,ii=class extends Kr{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=r,this.bindMatrix=new Y,this.bindMatrixInverse=new Y,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Pn),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,ei),this.boundingBox.expandByPoint(ei)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new or),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,ei),this.boundingSphere.expandByPoint(ei)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ti.copy(this.boundingSphere),ti.applyMatrix4(r),e.ray.intersectsSphere(ti)!==!1&&(ni.copy(r).invert(),ri.copy(e.ray).applyMatrix4(ni),(this.boundingBox===null||ri.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,ri)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&($r.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,$r),n.x=$r.x,n.y=$r.y,n.z=$r.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new J,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():V(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;Xr.fromBufferAttribute(r.attributes.skinIndex,e),Zr.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Yr.copy(t),t.set(0,0,0,0)):(Yr.set(t.x,t.y,t.z,1),t.set(0,0,0)),Yr.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=Zr.getComponent(e);if(r!==0){let i=Xr.getComponent(e);Qr.copy(Yr).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(Qr,r)}}return t.isVector4&&(t.w=Yr.w),t.applyMatrix4(this.bindMatrixInverse)}},ai=class extends ln{constructor(){super(),this.isBone=!0,this.type=`Bone`}},oi=class extends kt{constructor(e=null,t=1,n=1,r,i,a,o,c,l=s,u=s,d,f){super(null,a,o,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},si=new Y,ci=new Y,li=class e{constructor(e=[],t=[]){this.uuid=ot(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){V(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new Y)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new Y;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:ci;si.multiplyMatrices(i,t[r]),si.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new oi(t,e,e,O,y);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(V(`Skeleton: No bone found with UUID:`,r),i=new ai),this.bones.push(i),this.boneInverses.push(new Y().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},ui=class extends $n{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},di=new Y,fi=new Y,pi=[],mi=new Pn,hi=new Y,gi=new Kr,_i=new or,vi=class extends Kr{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ui(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,hi)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Pn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,di),mi.copy(e.boundingBox).applyMatrix4(di),this.boundingBox.union(mi)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new or),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,di),_i.copy(e.boundingSphere).applyMatrix4(di),this.boundingSphere.union(_i)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(gi.geometry=this.geometry,gi.material=this.material,gi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_i.copy(this.boundingSphere),_i.applyMatrix4(n),e.ray.intersectsSphere(_i)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,di),fi.multiplyMatrices(n,di),gi.matrixWorld=fi,gi.raycast(e,pi);for(let e=0,n=pi.length;e<n;e++){let n=pi[e];n.instanceId=i,n.object=this,t.push(n)}pi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ui(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new oi(new Float32Array(r*this.count),r,this.count,j,y));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},yi=new or,bi=new W(.5,.5),xi=new G,Si=class{constructor(e=new br,t=new br,n=new br,r=new br,i=new br,a=new br){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ge,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),yi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),yi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(yi)}intersectsSprite(e){return yi.center.set(0,0,0),yi.radius=.7071067811865476+bi.distanceTo(e.center),yi.applyMatrix4(e.matrixWorld),this.intersectsSphere(yi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(xi.x=r.normal.x>0?e.max.x:e.min.x,xi.y=r.normal.y>0?e.max.y:e.min.y,xi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(xi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ci=new Y,wi=class e{constructor(){this.coordinateSystem=Ge,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Ci.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Si),n[e].setFromProjectionMatrix(Ci,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Si),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Ti=class extends kt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ei=class extends kt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Di=class extends kt{constructor(e,t,n=v,r,i,a,o=s,c=s,l,u=k,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Tt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Oi=class extends Di{constructor(e,t=v,n=301,r,i,a=s,o=s,c,l=k){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,a,o,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ki=class extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ai=class e extends gr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new nr(c,3)),this.setAttribute(`normal`,new nr(l,3)),this.setAttribute(`uv`,new nr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new G;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ji=class e extends gr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new nr(u,3)),this.setAttribute(`normal`,new nr(d,3)),this.setAttribute(`uv`,new nr(f,2));function _(){let a=new G,_=new G,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new W,m=new G,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Mi=class e extends gr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new nr(p,3)),this.setAttribute(`normal`,new nr(m,3)),this.setAttribute(`uv`,new nr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Ni=class e extends gr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new G,p=new W;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new nr(s,3)),this.setAttribute(`normal`,new nr(c,3)),this.setAttribute(`uv`,new nr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Pi=class e extends gr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new G,d=new G,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new nr(p,3)),this.setAttribute(`normal`,new nr(m,3)),this.setAttribute(`uv`,new nr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Fi(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Li(i))i.isRenderTargetTexture?(V(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Li(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Ii(e){let t={};for(let n=0;n<e.length;n++){let r=Fi(e[n]);for(let e in r)t[e]=r[e]}return t}function Li(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Ri(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function zi(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:q.workingColorSpace}var Bi={clone:Fi,merge:Ii},Vi=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Hi=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ui=class extends Sr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vi,this.fragmentShader=Hi,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Fi(e.uniforms),this.uniformsGroups=Ri(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new X().setHex(r.value);break;case`v2`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new J().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Y().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Wi=class extends Ui{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Gi=class extends Sr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new X(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new W(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ki=class extends Sr{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new X(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new W(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},qi=class extends Sr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Re,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ji=class extends Sr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Yi(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Xi(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Zi=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Qi=class extends Zi{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:z,endingEnd:z}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case B:i=e,o=2*t-n;break;case Le:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case B:a=e,s=2*n-t;break;case Le:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},$i=class extends Zi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ea=class extends Zi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ta=class extends Zi{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ia(n,t,g,y,r);i[p]=na(x,o,_,b,m)}return i}};function na(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function ra(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ia(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=na(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=ra(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var aa=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Yi(t,this.TimeBufferType),this.values=Yi(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Yi(e.times,Array),values:Yi(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Xi(e.settings)&&(n.settings={inTangents:Yi(e.settings.inTangents,Array),outTangents:Yi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new $i(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Qi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ta(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Pe:t=this.InterpolantFactoryMethodDiscrete;break;case Fe:t=this.InterpolantFactoryMethodLinear;break;case R:t=this.InterpolantFactoryMethodSmooth;break;case Ie:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return V(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pe;case this.InterpolantFactoryMethodLinear:return Fe;case this.InterpolantFactoryMethodSmooth:return R;case this.InterpolantFactoryMethodBezier:return Ie}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Xi(this.settings)&&(oa(this.settings.inTangents,e),oa(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Xi(this.settings)&&(sa(this.settings.inTangents,e),sa(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(H(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(H(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){H(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){H(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&qe(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){H(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===R,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Xi(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function oa(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function sa(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}aa.prototype.ValueTypeName=``,aa.prototype.TimeBufferType=Float32Array,aa.prototype.ValueBufferType=Float32Array,aa.prototype.DefaultInterpolation=Fe;var ca=class extends aa{constructor(e,t,n){super(e,t,n)}};ca.prototype.ValueTypeName=`bool`,ca.prototype.ValueBufferType=Array,ca.prototype.DefaultInterpolation=Pe,ca.prototype.InterpolantFactoryMethodLinear=void 0,ca.prototype.InterpolantFactoryMethodSmooth=void 0;var la=class extends aa{constructor(e,t,n,r){super(e,t,n,r)}};la.prototype.ValueTypeName=`color`;var ua=class extends aa{constructor(e,t,n,r){super(e,t,n,r)}};ua.prototype.ValueTypeName=`number`;var da=class extends Zi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)pt.slerpFlat(i,0,a,c-o,a,c,s);return i}},fa=class extends aa{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new da(this.times,this.values,this.getValueSize(),e)}};fa.prototype.ValueTypeName=`quaternion`,fa.prototype.InterpolantFactoryMethodSmooth=void 0;var pa=class extends aa{constructor(e,t,n){super(e,t,n)}};pa.prototype.ValueTypeName=`string`,pa.prototype.ValueBufferType=Array,pa.prototype.DefaultInterpolation=Pe,pa.prototype.InterpolantFactoryMethodLinear=void 0,pa.prototype.InterpolantFactoryMethodSmooth=void 0;var ma=class extends aa{constructor(e,t,n,r){super(e,t,n,r)}};ma.prototype.ValueTypeName=`vector`;var ha=class extends ln{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new X(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ga=class extends ha{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.groundColor=new X(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},_a=new Y,va=new G,ya=new G,ba=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new W(512,512),this.mapType=p,this.map=null,this.mapPass=null,this.matrix=new Y,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Si,this._frameExtents=new W(1,1),this._viewportCount=1,this._viewports=[new J(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;va.setFromMatrixPosition(e.matrixWorld),t.position.copy(va),ya.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ya),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){_a.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(_a,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(_a)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},xa=new G,Sa=new pt,Ca=new G,wa=class extends ln{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Y,this.projectionMatrix=new Y,this.projectionMatrixInverse=new Y,this.coordinateSystem=Ge,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xa,Sa,Ca),Ca.x===1&&Ca.y===1&&Ca.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xa,Sa,Ca.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(xa,Sa,Ca),Ca.x===1&&Ca.y===1&&Ca.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xa,Sa,Ca.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},Ta=new G,Ea=new W,Da=new W,Oa=class extends wa{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=at*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(it*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return at*2*Math.atan(Math.tan(it*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ta.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ta.x,Ta.y).multiplyScalar(-e/Ta.z),Ta.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ta.x,Ta.y).multiplyScalar(-e/Ta.z)}getViewSize(e,t){return this.getViewBounds(e,Ea,Da),t.subVectors(Da,Ea)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(it*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ka=class extends wa{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Aa=class extends ba{constructor(){super(new ka(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ja=class extends ha{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.target=new ln,this.shadow=new Aa}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ma=class extends ha{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},Na=-90,Pa=1,Fa=class extends ln{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Oa(Na,Pa,e,t);r.layers=this.layers,this.add(r);let i=new Oa(Na,Pa,e,t);i.layers=this.layers,this.add(i);let a=new Oa(Na,Pa,e,t);a.layers=this.layers,this.add(a);let o=new Oa(Na,Pa,e,t);o.layers=this.layers,this.add(o);let s=new Oa(Na,Pa,e,t);s.layers=this.layers,this.add(s);let c=new Oa(Na,Pa,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ia=class extends Oa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},La=`\\[\\]\\.:\\/`,Ra=RegExp(`[\\[\\]\\.:\\/]`,`g`),za=`[^\\[\\]\\.:\\/]`,Ba=`[^`+La.replace(`\\.`,``)+`]`,Va=`((?:WC+[\\/:])*)`.replace(`WC`,za),Ha=`(WCOD+)?`.replace(`WCOD`,Ba),Ua=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,za),Wa=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,za),Ga=RegExp(`^`+Va+Ha+Ua+Wa+`$`),Ka=[`material`,`materials`,`bones`,`map`],qa=[`__proto__`,`constructor`,`prototype`],Ja=class{constructor(e,t,n){let r=n||Ya.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ya=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Ra,``)}static parseTrackName(e){let t=Ga.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Ka.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){V(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(qa.includes(r)||qa.includes(n.objectIndex)||qa.includes(i)||qa.includes(a)){H(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){H(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){H(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){H(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){H(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){H(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;H(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){H(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ya.Composite=Ja,Ya.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ya.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ya.prototype.GetterByBindingType=[Ya.prototype._getValue_direct,Ya.prototype._getValue_array,Ya.prototype._getValue_arrayElement,Ya.prototype._getValue_toArray],Ya.prototype.SetterByBindingTypeAndVersioning=[[Ya.prototype._setValue_direct,Ya.prototype._setValue_direct_setNeedsUpdate,Ya.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ya.prototype._setValue_array,Ya.prototype._setValue_array_setNeedsUpdate,Ya.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ya.prototype._setValue_arrayElement,Ya.prototype._setValue_arrayElement_setNeedsUpdate,Ya.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ya.prototype._setValue_fromArray,Ya.prototype._setValue_fromArray_setNeedsUpdate,Ya.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Xa(e,t,n,r){let i=Za(r);switch(n){case E:return e*t;case j:return e*t/i.components*i.byteLength;case ee:return e*t/i.components*i.byteLength;case M:return e*t*2/i.components*i.byteLength;case N:return e*t*2/i.components*i.byteLength;case D:return e*t*3/i.components*i.byteLength;case O:return e*t*4/i.components*i.byteLength;case te:return e*t*4/i.components*i.byteLength;case P:case ne:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case F:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ae:case se:return Math.max(e,16)*Math.max(t,8)/4;case ie:case oe:return Math.max(e,8)*Math.max(t,8)/2;case I:case ce:case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case le:case fe:case pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case _e:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ee:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case De:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Oe:case ke:case Ae:return Math.ceil(e/4)*Math.ceil(t/4)*16;case je:case Me:return Math.ceil(e/4)*Math.ceil(t/4)*8;case L:case Ne:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Za(e){switch(e){case p:case m:return{byteLength:1,components:1};case g:case h:case b:return{byteLength:2,components:1};case x:case S:return{byteLength:2,components:4};case v:case _:case y:return{byteLength:4,components:1};case w:case T:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?V(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function Qa(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function $a(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}function a(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function o(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function s(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:a,remove:o,update:s}}var Z={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},eo=class extends jt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ti(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Ai(5,5,5),i=new Ui({name:`CubemapFromEquirect`,uniforms:Fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Kr(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=u),new Fa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},to=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Fa(1,10,null),this._boxMesh=new Kr(new Ai(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ao(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=io(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ao(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=io(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function no(e,t,n){return new eo(e,{minFilter:f,generateMipmaps:t,type:b,colorSpace:Be,depthBuffer:n})}function ro(e,t,n){return new Ui({name:e,uniforms:t,vertexShader:Z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function io(e){return ro(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ao(e){return ro(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var oo=256,so=256,co=512,lo=class{constructor(e){this._cubeMapGenerator=new to(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(lt(6/i),16),oo),o=Math.min(2*a,so),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=no(a,!1,!1),n.texture.minFilter=u);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=uo());let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(l*l),f.level.value=Math.log2(d.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(lt(n),so),co);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=no(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function uo(){return ro(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Q={common:{diffuse:{value:new X(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new K}},envmap:{envMap:{value:null},envMapRotation:{value:new K},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new K}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new K}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new K},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new K},normalScale:{value:new W(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new K},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new K}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new K}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new K}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new X(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0},uvTransform:{value:new K}},sprite:{diffuse:{value:new X(16777215)},opacity:{value:1},center:{value:new W(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}}},fo={basic:{uniforms:Ii([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:Ii([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:Ii([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:Ii([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:Ii([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:Ii([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:Ii([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:Ii([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:Ii([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:Ii([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:Ii([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new K},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new K}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distance:{uniforms:Ii([Q.common,Q.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distance_vert,fragmentShader:Z.distance_frag},shadow:{uniforms:Ii([Q.lights,Q.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};fo.physical={uniforms:Ii([fo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new K},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new K},clearcoatNormalScale:{value:new W(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new K},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new K},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new K},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new K},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new K},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new K},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new K},transmissionSamplerSize:{value:new W},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new K},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new K},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new K},anisotropyVector:{value:new W},anisotropyMap:{value:null},anisotropyMapTransform:{value:new K}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var po={r:0,b:0,g:0},mo=new Y,ho=new K;ho.set(-1,0,0,0,1,0,0,0,1);function go(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new lo(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t){let r=!1,i=h(t);i===null?y(o,s):i&&i.isColor&&(y(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function v(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new Kr(new Ai(1,1,1),new Ui({name:`BackgroundCubeMaterial`,uniforms:Fi(fo.backgroundCube.uniforms),vertexShader:fo.backgroundCube.vertexShader,fragmentShader:fo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(mo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ho),l.material.toneMapped=q.getTransfer(i.colorSpace)!==He,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Kr(new Mi(2,2),new Ui({name:`BackgroundMaterial`,uniforms:Fi(fo.background.uniforms),vertexShader:fo.background.vertexShader,fragmentShader:fo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=q.getTransfer(i.colorSpace)!==He,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function y(t,r){t.getRGB(po,zi(e)),n.buffers.color.setClear(po.r,po.g,po.b,r,a)}function b(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,y(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,y(o,s)},render:_,addToRenderList:v,dispose:b}}function _o(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function vo(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function yo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(V(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&V(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&V(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function bo(e){let t=this,n=null,r=0,i=!1,a=!1,o=new br,s=new K,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var xo=256,So=3,Co=20,wo=256,To=16,Eo=3,Do=new G,Oo=new X,ko=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new to(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Do}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Oo));let h=new Fa(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(xo,lt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?xo:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=no(e,!1,!1),n=Math.log2(e)-So;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=no(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ao(),this._integrationMaterial=jo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/To);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Eo)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(wo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Mo());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function Ao(){return ro(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function jo(){return ro(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:To}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Mo(){return ro(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Co}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function No(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new eo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new ko(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new ko(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Po(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&$e(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Fo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?tr:er)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Io(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Lo(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:H(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Ro(e,t,n){let r=new WeakMap,i=new J;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Mt(h,p,m,u);g.type=y,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new W(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function zo(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Bo={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Vo(e,t,n,r,i,a){let o=new jt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new gr;u.setAttribute(`position`,new nr([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new nr([0,2,0,0,2,0],2));let d=new Wi({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Kr(u,d),p=new ka(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],x=!1,S=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,x=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new jt(t,n,{type:b,depthBuffer:!1,stencilBuffer:!1}),c=new jt(t,n,{type:b,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Di(t,n),a===!0&&(l.format=A,l.type=C)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return x===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return x},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-S)/1e3;S=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},q.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Bo[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var Ho=new kt,Uo=new Di(1,1),Wo=new Oi(1),Go=new Mt,Ko=new Nt,qo=new Ti,Jo=[],Yo=[],Xo=new Float32Array(16),Zo=new Float32Array(9),Qo=new Float32Array(4);function $o(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Jo[i];if(a===void 0&&(a=new Float32Array(i),Jo[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function es(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ts(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ns(e,t){let n=Yo[t];n===void 0&&(n=new Int32Array(t),Yo[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function rs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function is(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(es(n,t))return;e.uniform2fv(this.addr,t),ts(n,t)}}function as(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(es(n,t))return;e.uniform3fv(this.addr,t),ts(n,t)}}function os(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(es(n,t))return;e.uniform4fv(this.addr,t),ts(n,t)}}function ss(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(es(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ts(n,t)}else{if(es(n,r))return;Qo.set(r),e.uniformMatrix2fv(this.addr,!1,Qo),ts(n,r)}}function cs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(es(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ts(n,t)}else{if(es(n,r))return;Zo.set(r),e.uniformMatrix3fv(this.addr,!1,Zo),ts(n,r)}}function ls(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(es(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ts(n,t)}else{if(es(n,r))return;Xo.set(r),e.uniformMatrix4fv(this.addr,!1,Xo),ts(n,r)}}function us(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ds(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(es(n,t))return;e.uniform2iv(this.addr,t),ts(n,t)}}function fs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(es(n,t))return;e.uniform3iv(this.addr,t),ts(n,t)}}function ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(es(n,t))return;e.uniform4iv(this.addr,t),ts(n,t)}}function ms(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function hs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(es(n,t))return;e.uniform2uiv(this.addr,t),ts(n,t)}}function gs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(es(n,t))return;e.uniform3uiv(this.addr,t),ts(n,t)}}function _s(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(es(n,t))return;e.uniform4uiv(this.addr,t),ts(n,t)}}function vs(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function ys(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?vs(Uo):Ho,n.setTexture2D(t||a,i)}function bs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Ko,i)}function xs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?vs(Wo):qo,n.setTextureCube(t||a,i)}function Ss(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Go,i)}function Cs(e){switch(e){case 5126:return rs;case 35664:return is;case 35665:return as;case 35666:return os;case 35674:return ss;case 35675:return cs;case 35676:return ls;case 5124:case 35670:return us;case 35667:case 35671:return ds;case 35668:case 35672:return fs;case 35669:case 35673:return ps;case 5125:return ms;case 36294:return hs;case 36295:return gs;case 36296:return _s;case 35678:case 36198:case 36298:case 36306:case 35682:return ys;case 35679:case 36299:case 36307:return bs;case 35680:case 36300:case 36308:case 36293:return xs;case 36289:case 36303:case 36311:case 36292:return Ss}}function ws(e,t){e.uniform1fv(this.addr,t)}function Ts(e,t){let n=$o(t,this.size,2);e.uniform2fv(this.addr,n)}function Es(e,t){let n=$o(t,this.size,3);e.uniform3fv(this.addr,n)}function Ds(e,t){let n=$o(t,this.size,4);e.uniform4fv(this.addr,n)}function Os(e,t){let n=$o(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ks(e,t){let n=$o(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function As(e,t){let n=$o(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function js(e,t){e.uniform1iv(this.addr,t)}function Ms(e,t){e.uniform2iv(this.addr,t)}function Ns(e,t){e.uniform3iv(this.addr,t)}function Ps(e,t){e.uniform4iv(this.addr,t)}function Fs(e,t){e.uniform1uiv(this.addr,t)}function Is(e,t){e.uniform2uiv(this.addr,t)}function Ls(e,t){e.uniform3uiv(this.addr,t)}function Rs(e,t){e.uniform4uiv(this.addr,t)}function zs(e,t,n){let r=this.cache,i=t.length,a=ns(n,i);es(r,a)||(e.uniform1iv(this.addr,a),ts(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?vs(Uo):Ho;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Bs(e,t,n){let r=this.cache,i=t.length,a=ns(n,i);es(r,a)||(e.uniform1iv(this.addr,a),ts(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Ko,a[e])}function Vs(e,t,n){let r=this.cache,i=t.length,a=ns(n,i);es(r,a)||(e.uniform1iv(this.addr,a),ts(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?vs(Wo):qo;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Hs(e,t,n){let r=this.cache,i=t.length,a=ns(n,i);es(r,a)||(e.uniform1iv(this.addr,a),ts(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Go,a[e])}function Us(e){switch(e){case 5126:return ws;case 35664:return Ts;case 35665:return Es;case 35666:return Ds;case 35674:return Os;case 35675:return ks;case 35676:return As;case 5124:case 35670:return js;case 35667:case 35671:return Ms;case 35668:case 35672:return Ns;case 35669:case 35673:return Ps;case 5125:return Fs;case 36294:return Is;case 36295:return Ls;case 36296:return Rs;case 35678:case 36198:case 36298:case 36306:case 35682:return zs;case 35679:case 36299:case 36307:return Bs;case 35680:case 36300:case 36308:case 36293:return Vs;case 36289:case 36303:case 36311:case 36292:return Hs}}var Ws=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Cs(t.type)}},Gs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Us(t.type)}},Ks=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},qs=/(\w+)(\])?(\[|\.)?/g;function Js(e,t){e.seq.push(t),e.map[t.id]=t}function Ys(e,t,n){let r=e.name,i=r.length;for(qs.lastIndex=0;;){let a=qs.exec(r),o=qs.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Js(n,l===void 0?new Ws(s,e,t):new Gs(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Ks(s),Js(n,e)),n=e}}}var Xs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Ys(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Zs(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Qs=37297,$s=0;function ec(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var tc=new K;function nc(e){q._getMatrix(tc,q.workingColorSpace,e);let t=`mat3( ${tc.elements.map(e=>e.toFixed(4))} )`;switch(q.getTransfer(e)){case Ve:return[t,`LinearTransferOETF`];case He:return[t,`sRGBTransferOETF`];default:return V(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function rc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+ec(e.getShaderSource(t),r)}return i}function ic(e,t){let n=nc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var ac={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function oc(e,t){let n=ac[t];return n===void 0?(V(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var sc=new G;function cc(){return q.getLuminanceCoefficients(sc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${sc.x.toFixed(4)}, ${sc.y.toFixed(4)}, ${sc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function lc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(fc).join(`
`)}function uc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function dc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function fc(e){return e!==``}function pc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function mc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var hc=/^[ \t]*#include +<([\w\d./]+)>/gm;function gc(e){return e.replace(hc,_c)}function _c(e,t){let n=Z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return gc(n)}var vc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yc(e){return e.replace(vc,bc)}function bc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function xc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Sc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Cc(e){return Sc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var wc={302:`ENVMAP_MODE_REFRACTION`};function Tc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:wc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Ec={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Dc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Ec[e.combine]||`ENVMAP_BLENDING_NONE`}function Oc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Cc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Tc(n),d=Dc(n),f=lc(n),p=uc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(fc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(fc).join(`
`),g.length>0&&(g+=`
`)):(h=[xc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(fc).join(`
`),g=[xc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:oc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,ic(`linearToOutputTexel`,n.outputColorSpace),cc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(fc).join(`
`)),o=gc(o),o=pc(o,n),o=mc(o,n),s=gc(s),s=pc(s,n),s=mc(s,n),o=yc(o),s=yc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Zs(i,i.VERTEX_SHADER,v),x=Zs(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=rc(i,b,`vertex`),n=rc(i,x,`fragment`);H(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):V(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Xs(i,m),w=dc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Qs)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=$s++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var kc=0,Ac=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new jc(e),t.set(e,n)),n}},jc=class{constructor(e){this.id=kc++,this.code=e,this.usedTimes=0}};function Mc(e){return e===1030||e===37490||e===36285}function Nc(e,t,n,r,i,a){let o=new Wt,s=new Ac,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&V(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=fo[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,N=!!i.map,te=!!i.matcap,P=!!b,ne=P&&b.isPMREMTexture===!0,F=!!i.aoMap,re=!!i.lightMap,ie=!!i.bumpMap&&i.wireframe===!1,ae=!!i.normalMap,oe=!!i.displacementMap,se=!!i.emissiveMap,I=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,Se=me&&!!i.iridescenceMap,Ce=me&&!!i.iridescenceThicknessMap,we=he&&!!i.sheenColorMap,Te=he&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,De=!!i.specularColorMap,Oe=!!i.specularIntensityMap,ke=ge&&!!i.transmissionMap,Ae=ge&&!!i.thicknessMap,je=!!i.gradientMap,Me=!!i.alphaMap,L=i.alphaTest>0,Ne=!!i.alphaHash,Pe=!!i.extensions,Fe=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Fe=e.toneMapping);let R=ne?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ie={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:q.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:N,matcap:te,envMap:P,envMapMode:P&&b.mapping,envMapPMREM:ne,envMapMaxLod:ne?R.length-1:null,envMapSize:ne?R[0].width:null,aoMap:F,lightMap:re,bumpMap:ie,normalMap:ae,displacementMap:oe,emissiveMap:se,normalMapObjectSpace:ae&&i.normalMapType===1,normalMapTangentSpace:ae&&i.normalMapType===0,packedNormalMap:ae&&i.normalMapType===0&&Mc(i.normalMap.format),metalnessMap:I,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:he,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:Ee,specularColorMap:De,specularIntensityMap:Oe,transmission:ge,transmissionMap:ke,thicknessMap:Ae,gradientMap:je,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Me,alphaTest:L,alphaHash:Ne,combine:i.combine,mapUv:N&&p(i.map.channel),aoMapUv:F&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:ie&&p(i.bumpMap.channel),normalMapUv:ae&&p(i.normalMap.channel),displacementMapUv:oe&&p(i.displacementMap.channel),emissiveMapUv:se&&p(i.emissiveMap.channel),metalnessMapUv:I&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Se&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:De&&p(i.specularColorMap.channel),specularIntensityMapUv:Oe&&p(i.specularIntensityMap.channel),transmissionMapUv:ke&&p(i.transmissionMap.channel),thicknessMapUv:Ae&&p(i.thicknessMap.channel),alphaMapUv:Me&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ae||le),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(N||Me),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ae===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Fe,decodeVideoTexture:N&&i.map.isVideoTexture===!0&&q.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:se&&i.emissiveMap.isVideoTexture===!0&&q.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Pe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Pe&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ie.vertexUv1s=c.has(1),Ie.vertexUv2s=c.has(2),Ie.vertexUv3s=c.has(3),c.clear(),Ie}function h(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(g(t,e),_(t,e)),t.push(e.customProgramCacheKey),t.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=fo[t];n=Bi.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Oc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Pc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Fc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ic(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Lc(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Fc),r.length>1&&r.sort(t||Ic),i.length>1&&i.sort(t||Ic)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Rc(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Lc,e.set(t,[i])):n>=r.length?(i=new Lc,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function zc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new G,color:new X};break;case`SpotLight`:n={position:new G,direction:new G,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new G,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new G,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new G,halfWidth:new G,halfHeight:new G}}return e[t.id]=n,n}}}function Bc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Vc=0;function Hc(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Uc(e){let t=new zc,n=Bc(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new G,a=new Y,o=new Y;function s(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(Hc);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=Vc++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Wc(e){let t=new Uc(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Gc(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Wc(e),t.set(n,[a])):r>=i.length?(a=new Wc(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Kc=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,qc=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Jc=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],Yc=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Xc=new Y,Zc=new G,Qc=new G;function $c(e,t,n){let r=new Si,i=new W,a=new W,o=new J,c=new qi,l=new Ji,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new Ui({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new W},radius:{value:4}},vertexShader:Kc,fragmentShader:qc}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let g=new gr;g.setAttribute(`position`,new $n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Kr(g,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,c){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(V(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let l=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let l=0,d=t.length;l<d;l++){let d=t[l],p=d.shadow;if(p===void 0){V(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let g=p.getFrameExtents();i.multiply(g),a.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(a.x=Math.floor(f/g.x),i.x=a.x*g.x,p.mapSize.x=a.x),i.y>f&&(a.y=Math.floor(f/g.y),i.y=a.y*g.y,p.mapSize.y=a.y));let _=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=_,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){V(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new jt(i.x,i.y,{format:M,type:b,minFilter:u,magFilter:u,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new Di(i.x,i.y,y),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=k,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=s,p.map.depthTexture.magFilter=s}else d.isPointLight?(p.map=new eo(i.x),p.map.depthTexture=new Oi(i.x,v)):(p.map=new jt(i.x,i.y),p.map.depthTexture=new Di(i.x,i.y,v)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=k,this.type===1?(p.map.depthTexture.compareFunction=_?518:515,p.map.depthTexture.minFilter=u,p.map.depthTexture.magFilter=u):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=s,p.map.depthTexture.magFilter=s);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==i.x||p.map.height!==i.y)&&p.map.setSize(i.x,i.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,c);let S=p.camera.layers.mask&4294967294?p.camera.layers:c.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Zc.setFromMatrixPosition(d.matrixWorld),e.position.copy(Zc),Qc.copy(e.position),Qc.add(Jc[t]),e.up.copy(Yc[t]),e.lookAt(Qc),e.updateMatrixWorld(),n.makeTranslation(-Zc.x,-Zc.y,-Zc.z),Xc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(Xc,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),m.viewport(o)}r=p.getFrustum(t),T(n,c,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,c),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(l,d,p)};function C(n,r){let a=t.update(_);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new jt(i.x,i.y,{format:M,type:b}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,_,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,_,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function el(e,t){function n(){let t=!1,n=new J,r=null,i=new J(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?I(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=tt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?I(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,N=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),M=N>=2):(N=parseFloat(/^WebGL (\d)/.exec(te)[1]),M=N>=1);let P=null,ne={},F=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new J().fromArray(F),ae=new J().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),I(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),I(e.CULL_FACE),he(0);function I(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ce(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function le(t,n){return t===e.FRAMEBUFFER?f[e.DRAW_FRAMEBUFFER]===n&&f[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),f[e.DRAW_FRAMEBUFFER]=n,f[e.READ_FRAMEBUFFER]=n,!0):f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,!0)}function ue(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),f[t]||null}function de(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function fe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let pe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};pe[103]=e.MIN,pe[104]=e.MAX;let me={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function he(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ce(e.BLEND),g=!1);else if(g===!1&&(I(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:H(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:H(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:H(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:H(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(pe[n],pe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(me[r],me[i],me[o],me[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?ce(e.CULL_FACE):I(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?he(0):he(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?I(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?ce(e.CULL_FACE):(I(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(M&&e.lineWidth(t),k=t)}function be(t,n,r){t?(I(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ce(e.POLYGON_OFFSET_FILL)}function xe(t){t?I(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function Se(t){t===void 0&&(t=e.TEXTURE0+ee-1),P!==t&&(e.activeTexture(t),P=t)}function Ce(t,n,r){r===void 0&&(r=P===null?e.TEXTURE0+ee-1:P);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(P!==r&&(e.activeTexture(r),P=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)}function we(){let t=ne[P];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Te(){try{e.compressedTexImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ee(){try{e.compressedTexImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function De(){try{e.texSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Oe(){try{e.texSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function ke(){try{e.compressedTexSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ae(){try{e.compressedTexSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function je(){try{e.texStorage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Me(){try{e.texStorage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function L(){try{e.texImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ne(){try{e.texImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Pe(t){return d[t]===void 0?e.getParameter(t):d[t]}function Fe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function R(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function Ie(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))}function z(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function B(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Le(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},P=null,ne={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:I,disable:ce,bindFramebuffer:le,getBoundFramebuffer:ue,drawBuffers:de,useProgram:fe,setBlending:he,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:Se,bindTexture:Ce,unbindTexture:we,compressedTexImage2D:Te,compressedTexImage3D:Ee,texImage2D:L,texImage3D:Ne,pixelStorei:Fe,getParameter:Pe,updateUBOMapping:z,uniformBlockBinding:B,texStorage2D:je,texStorage3D:Me,texSubImage2D:De,texSubImage3D:Oe,compressedTexSubImage2D:ke,compressedTexSubImage3D:Ae,scissor:R,viewport:Ie,reset:Le}}function tl(e,t,n,r,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new W,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):Je(`canvas`)}function D(e,t,n){let r=1,i=B(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),V(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&V(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function O(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function k(t){e.generateMipmap(t)}function j(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function ee(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];V(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||V(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Ve:q.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function M(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,V(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function N(e,t){return O(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function te(e){let t=new WeakRef(e);r.get(e).__ref=t,C.add(t),w.register(e,t,t)}function P(e){let t=r.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function ne(e){re(e.target)}function F(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,ne),P(e),oe(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function ie(e){e.removeEventListener(`dispose`,F),P(e),I(e)}function ae(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}C.clear(),b.clear()}function oe(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=S.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&se(e),Object.keys(i).length===0&&S.delete(n)}r.remove(e)}function se(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=S.get(i);delete a[n.__cacheKey],h.memory.textures--}function I(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),r.remove(a[t])}r.remove(t)}let ce=0;function le(){ce=0}function ue(){return ce}function de(e){ce=e}function fe(){let e=ce;return e>=p.maxTextures&&V(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),ce+=1,e}function pe(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function me(t,i){let a=r.get(t);if(t.isVideoTexture&&Ie(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)V(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)V(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Te(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function he(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Te(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function ge(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Te(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function _e(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?Ee(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ve={[i]:e.REPEAT,[a]:e.CLAMP_TO_EDGE,[o]:e.MIRRORED_REPEAT},ye={[s]:e.NEAREST,[c]:e.NEAREST_MIPMAP_NEAREST,[l]:e.NEAREST_MIPMAP_LINEAR,[u]:e.LINEAR,[d]:e.LINEAR_MIPMAP_NEAREST,[f]:e.LINEAR_MIPMAP_LINEAR},be={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function xe(n,i){let a=i.magFilter,o=i.minFilter;if(i.type===1015&&i.format!==1026&&i.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((a!==1003||o!==1003&&o!==1004)&&$e(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),a=s,o=o!==1003&&o!==1006&&i.mipmaps.length>0?c:s),e.texParameteri(n,e.TEXTURE_WRAP_S,ve[i.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ve[i.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ve[i.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ye[a]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ye[o]),i.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,be[i.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(i.magFilter===1003||i.minFilter!==1005&&i.minFilter!==1008||i.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(i.anisotropy>1||r.get(i).__currentAnisotropy){let a=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,a.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(i.anisotropy,p.getMaxAnisotropy())),r.get(i).__currentAnisotropy=i.anisotropy}}}function Se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ne),te(n));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let o=pe(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&se(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function Ce(e,t,n){return Math.floor(Math.floor(e/n)/t)}function we(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=Ce(n.start,r.width,4),c=Ce(t.start,r.width,4);n.start<=i+1&&a===c&&Ce(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function Te(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=Se(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let l=r.get(c);if(c.version!==l.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=q.getPrimaries(q.workingColorSpace),r=i.colorSpace===``?null:q.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=D(i.image,!1,p.maxTextureSize);r=z(i,r);let u=m.convert(i.format,i.colorSpace),d=m.convert(i.type),f=ee(i.internalFormat,u,d,i.normalized,i.colorSpace,i.isVideoTexture);xe(o,i);let h,g=i.mipmaps,_=i.isVideoTexture!==!0,v=l.__version===void 0||s===!0,y=c.dataReady,x=N(i,r);if(i.isDepthTexture)f=M(i.format===A,i.type),v&&(_?n.texStorage2D(e.TEXTURE_2D,1,f,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,f,r.width,r.height,0,u,d,null));else if(i.isDataTexture){if(g.length>0){_&&v&&n.texStorage2D(e.TEXTURE_2D,x,f,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,u,d,h.data):n.texImage2D(e.TEXTURE_2D,t,f,h.width,h.height,0,u,d,h.data);i.generateMipmaps=!1}else _?(v&&n.texStorage2D(e.TEXTURE_2D,x,f,r.width,r.height),y&&we(i,r,u,d)):n.texImage2D(e.TEXTURE_2D,0,f,r.width,r.height,0,u,d,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){_&&v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,f,g[0].width,g[0].height,r.depth);for(let t=0,a=g.length;t<a;t++)if(h=g[t],i.format!==1023){if(u!==null){if(_){if(y){if(i.layerUpdates.size>0){let r=Xa(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,u,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,u,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,f,h.width,h.height,r.depth,0,h.data,0,0)}else V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?y&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,u,d,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,f,h.width,h.height,r.depth,0,u,d,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{_&&v&&n.texStorage2D(e.TEXTURE_2D,x,f,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],i.format===1023?_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,u,d,h.data):n.texImage2D(e.TEXTURE_2D,t,f,h.width,h.height,0,u,d,h.data):u===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?y&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,u,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,f,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(_){if(v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,f,r.width,r.height,r.depth),y){if(i.layerUpdates.size>0){let t=Xa(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,u,d,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,u,d,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,f,r.width,r.height,r.depth,0,u,d,r.data)}else if(i.isData3DTexture)_?(v&&n.texStorage3D(e.TEXTURE_3D,x,f,r.width,r.height,r.depth),y&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,u,d,r.data)):n.texImage3D(e.TEXTURE_3D,0,f,r.width,r.height,r.depth,0,u,d,r.data);else if(i.isFramebufferTexture){if(v){if(_)n.texStorage2D(e.TEXTURE_2D,x,f,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,f,t,i,0,u,d,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),b.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}let o;try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(v||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&v){let t=B(g[0]);n.texStorage2D(e.TEXTURE_2D,x,f,t.width,t.height)}for(let t=0,r=g.length;t<r;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,u,d,h):n.texImage2D(e.TEXTURE_2D,t,f,u,d,h);i.generateMipmaps=!1}else if(_){if(v){let t=B(r);n.texStorage2D(e.TEXTURE_2D,x,f,t.width,t.height)}y&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,u,d,r)}else n.texImage2D(e.TEXTURE_2D,0,f,u,d,r);O(i)&&i.mipmapsAutoUpdate===!0&&k(o),l.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function Ee(t,i,a){if(i.image.length!==6)return;let o=Se(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=q.getPrimaries(q.workingColorSpace),r=i.colorSpace===``?null:q.getPrimaries(i.colorSpace),l=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let u=i.isCompressedTexture||i.image[0].isCompressedTexture,d=i.image[0]&&i.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!u&&!d?f[e]=D(i.image[e],!0,p.maxCubemapSize):f[e]=d?i.image[e].image:i.image[e],f[e]=z(i,f[e]);let h=f[0],g=m.convert(i.format,i.colorSpace),_=m.convert(i.type),v=ee(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=N(i,h);xe(e.TEXTURE_CUBE_MAP,i);let C;if(i.isDepthTexture){if(v=M(i.format===A,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(u){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let a=C[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(C=i.mipmaps,y&&b){C.length>0&&S++;let t=B(f[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(d){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}O(i)&&i.mipmapsAutoUpdate===!0&&k(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function De(t,i,a,o,s,c){let l=m.convert(a.format,a.colorSpace),u=m.convert(a.type),d=ee(a.internalFormat,l,u,a.normalized,a.colorSpace),f=r.get(i),p=r.get(a);if(p.__renderTarget=i,!f.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,d,t,r,i.depth,0,l,u,null):n.texImage2D(s,c,d,t,r,0,l,u,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),R(i)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,p.__webglTexture,0,Fe(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,p.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Oe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=M(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;R(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Fe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Fe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=ee(a.internalFormat,o,s,a.normalized,a.colorSpace);R(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Fe(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Fe(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ke(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?_e(i.depthTexture,0):me(i.depthTexture,0);let l=s.__webglTexture,u=Fe(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,f=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)R(i)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else if(i.depthTexture.format===1027)R(i)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ae(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ke(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ke(i.__webglFramebuffer[0],t,0):ke(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Oe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Oe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function je(t,n,i){let a=r.get(t);n!==void 0&&De(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Ae(t)}function Me(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,F),te(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,h.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&R(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=m.convert(r.format,r.colorSpace),o=m.convert(r.type),c=ee(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=Fe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),Oe(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),xe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)De(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else De(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);O(i)?k(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),xe(l,o),De(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),O(o)&&k(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),xe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)De(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else De(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);O(i)?k(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&Ae(t)}function L(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(O(a)&&a.mipmapsAutoUpdate===!0){let t=j(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),k(t),n.unbindTexture()}}}let Ne=[];function Pe(t){if(t.samples>0){if(R(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),_===!0&&(Ne.length=0,Ne.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ne.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ne))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Fe(e){return Math.min(p.maxSamples,e.samples)}function R(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Ie(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function z(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(q.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&V(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):H(`WebGLTextures: Unsupported texture color space:`,n)),t}function B(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=fe,this.resetTextureUnits=le,this.getTextureUnits=ue,this.setTextureUnits=de,this.setTexture2D=me,this.setTexture2DArray=he,this.setTexture3D=ge,this.setTextureCube=_e,this.rebindTextures=je,this.setupRenderTarget=Me,this.updateRenderTargetMipmap=L,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=De,this.useMultisampledRTT=R,this.dispose=ae}function nl(e,t){function n(n,r=``){let i,a=q.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var rl=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,il=`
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

}`,al=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ki(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ui({vertexShader:rl,fragmentShader:il,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Kr(new Mi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ol=class extends nt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,m=null,h=typeof XRWebGLBinding<`u`,g=new al,_={},y=t.getContextAttributes(),b=null,x=null,S=[],w=[],T=new W,E=null,D=null,j=new Oa;j.viewport=new J;let ee=new Oa;ee.viewport=new J;let M=[j,ee],N=new Ia,te=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=S[e];return t===void 0&&(t=new fn,S[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=S[e];return t===void 0&&(t=new fn,S[e]=t),t.getGripSpace()},this.getHand=function(e){let t=S[e];return t===void 0&&(t=new fn,S[e]=t),t.getHandSpace()};function ne(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=S[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function F(){r.removeEventListener(`select`,ne),r.removeEventListener(`selectstart`,ne),r.removeEventListener(`selectend`,ne),r.removeEventListener(`squeeze`,ne),r.removeEventListener(`squeezestart`,ne),r.removeEventListener(`squeezeend`,ne),r.removeEventListener(`end`,F),r.removeEventListener(`inputsourceschange`,re);for(let e=0;e<S.length;e++){let t=w[e];t!==null&&(w[e]=null,S[e].disconnect(t))}te=null,P=null,g.reset();for(let e in _)delete _[e];if(e.setRenderTarget(b),f=null,d=null,u=null,r=null,x=null,I.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),D!==null){let e=D.camera;e.fov=D.fov,e.zoom=D.zoom,e.updateProjectionMatrix(),D=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,ne),r.addEventListener(`selectstart`,ne),r.addEventListener(`selectend`,ne),r.addEventListener(`squeeze`,ne),r.addEventListener(`squeezestart`,ne),r.addEventListener(`squeezeend`,ne),r.addEventListener(`end`,F),r.addEventListener(`inputsourceschange`,re),y.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?A:k,a=y.stencil?C:v);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new jt(d.textureWidth,d.textureHeight,{format:O,type:p,depthTexture:new Di(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new jt(f.framebufferWidth,f.framebufferHeight,{format:O,type:p,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),I.setContext(r),I.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function re(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,S[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<S.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=S[r];i&&i.connect(n)}}function ie(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;g.texture!==null&&(g.depthNear>0&&(t=g.depthNear),g.depthFar>0&&(n=g.depthFar)),N.near=ee.near=j.near=t,N.far=ee.far=j.far=n,(te!==N.near||P!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),te=N.near,P=N.far),N.layers.mask=e.layers.mask|6,j.layers.mask=N.layers.mask&-5,ee.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;ie(N,i);for(let e=0;e<a.length;e++)ie(a[e],i);N.projectionMatrix.copy(j.projectionMatrix),N.projectionMatrixInverse.copy(j.projectionMatrixInverse),D===null&&e.isPerspectiveCamera&&(D={camera:e,fov:e.fov,zoom:e.zoom}),ae(e,N,i)};function ae(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=at*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(e){return _[e]};let oe=null;function se(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(x,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(x))}let o=M[n];o===void 0&&(o=new Oa,o.layers.enable(n),o.viewport=new J,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&g.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new ki,_[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<S.length;e++){let t=w[e],n=S[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}oe&&oe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}let I=new Qa;I.setAnimationLoop(se),this.setAnimationLoop=function(e){oe=e},this.dispose=function(){}}},sl=new Y,cl=new K;cl.set(-1,0,0,0,1,0,0,0,1);function ll(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,zi(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(sl.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(cl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function ul(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?V(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):V(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var dl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),fl=null;function pl(){return fl===null&&(fl=new oi(dl,16,16,M,b),fl.name=`DFG_LUT`,fl.minFilter=u,fl.magFilter=u,fl.wrapS=a,fl.wrapT=a,fl.generateMipmaps=!1,fl.needsUpdate=!0),fl}var ml=class{constructor(e={}){let{canvas:t=Ye(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:m=p}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);h=n.getContextAttributes().alpha}else h=a;let _=m,y=new Set([te,N,ee]),w=new Set([p,v,g,C,x,S]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[],intensity:[]},O=null,k=null,A=[],j=[],M=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,ne=!1,F=null,re=null,ie=null,ae=null;this._outputColorSpace=ze;let oe=0,se=0,I=null,ce=-1,le=null,ue=new J,de=new J,fe=null,pe=new X(0),me=0,he=t.width,ge=t.height,_e=1,ve=null,ye=null,be=new J(0,0,he,ge),xe=new J(0,0,he,ge),Se=!1,Ce=new Si,we=new wi,Te=!1,Ee=!1,De=new Y,Oe=new G,ke=new J,Ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},je=!1;function Me(){return I===null?_e:1}let L=n;function Ne(e,n){return t.getContext(e,n)}let Pe,Fe,R,Ie,z,B,Le,Re,Be,Ve,He,Ue,We,Ke,qe,Je,Xe,Qe,$e,tt,nt,rt,it;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,U,!1),t.addEventListener(`webglcontextrestored`,st,!1),t.addEventListener(`webglcontextcreationerror`,ct,!1),L===null){let t=`webgl2`;if(L=Ne(t,e),L===null)throw Ne(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}at()}catch(e){throw t.removeEventListener(`webglcontextlost`,U,!1),t.removeEventListener(`webglcontextrestored`,st,!1),t.removeEventListener(`webglcontextcreationerror`,ct,!1),H(`WebGLRenderer: `+e.message),e}function at(){Pe=new Po(L),Pe.init(),nt=new nl(L,Pe),Fe=new yo(L,Pe,e,nt),R=new el(L,Pe),Fe.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),re=L.createFramebuffer(),ie=L.createFramebuffer(),ae=L.createFramebuffer(),Ie=new Lo(L),z=new Pc,B=new tl(L,Pe,R,z,Fe,nt,Ie),Le=new No(P),Re=new $a(L),rt=new _o(L,Re),Be=new Fo(L,Re,Ie,rt),Ve=new zo(L,Be,Re,rt,Ie),Qe=new Ro(L,Fe,B),qe=new bo(z),He=new Nc(P,Le,Pe,Fe,rt,qe),Ue=new ll(P,z),We=new Rc,Ke=new Gc(Pe),Xe=new go(P,Le,R,Ve,h,s),Je=new $c(P,Ve,Fe),it=new ul(L,Ie,Fe,R),$e=new vo(L,Pe,Ie),tt=new Io(L,Pe,Ie),Ie.programs=He.programs,P.capabilities=Fe,P.extensions=Pe,P.properties=z,P.renderLists=We,P.shadowMap=Je,P.state=R,P.info=Ie}_!==1009&&(M=new Vo(_,t.width,t.height,o,r,i));let ot=new ol(P,L);this.xr=ot,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Pe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Pe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(e){e!==void 0&&e!==_e&&(_e=e,this.setSize(he,ge,!1))},this.getSize=function(e){return e.set(he,ge)},this.setSize=function(e,n,r=!0){ot.isPresenting?V(`WebGLRenderer: Can't change size while VR device is presenting.`):(he=e,ge=n,t.width=Math.floor(e*_e),t.height=Math.floor(n*_e),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),M!==null&&M.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(he*_e,ge*_e).floor()},this.setDrawingBufferSize=function(e,n,r){he=e,ge=n,_e=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),M!==null&&M.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(_===1009)H(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){V(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}M.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ue)},this.getViewport=function(e){return e.copy(be)},this.setViewport=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),R.viewport(ue.copy(be).multiplyScalar(Me()).round())},this.getScissor=function(e){return e.copy(xe)},this.setScissor=function(e,t,n,r){e.isVector4?xe.set(e.x,e.y,e.z,e.w):xe.set(e,t,n,r),R.scissor(de.copy(xe).multiplyScalar(Me()).round())},this.getScissorTest=function(){return Se},this.setScissorTest=function(e){R.setScissorTest(Se=e)},this.setOpaqueSort=function(e){ve=e},this.setTransparentSort=function(e){ye=e},this.getClearColor=function(e){return e.copy(Xe.getClearColor())},this.setClearColor=function(){Xe.setClearColor(...arguments)},this.getClearAlpha=function(){return Xe.getClearAlpha()},this.setClearAlpha=function(){Xe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(I!==null){let t=I.texture.format;e=y.has(t)}if(e){let e=I.texture.type,t=w.has(e),n=Xe.getClearColor(),r=Xe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,L.clearBufferuiv(L.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,L.clearBufferiv(L.COLOR,0,E))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),F=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,U,!1),t.removeEventListener(`webglcontextrestored`,st,!1),t.removeEventListener(`webglcontextcreationerror`,ct,!1),M!==null&&M.dispose(),Xe.dispose(),We.dispose(),Ke.dispose(),B.dispose(),z.dispose(),Le.dispose(),Ve.dispose(),Be.dispose(),rt.dispose(),it.dispose(),He.dispose(),ot.dispose(),ot.removeEventListener(`sessionstart`,mt),ot.removeEventListener(`sessionend`,ht),K.stop()};function U(e){e.preventDefault(),Ze(`WebGLRenderer: Context Lost.`),ne=!0}function st(){Ze(`WebGLRenderer: Context Restored.`),ne=!1;let e=Ie.autoReset,t=Je.enabled,n=Je.autoUpdate,r=Je.needsUpdate,i=Je.type;at(),Ie.autoReset=e,Je.enabled=t,Je.autoUpdate=n,Je.needsUpdate=r,Je.type=i}function ct(e){H(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function lt(e){let t=e.target;t.removeEventListener(`dispose`,lt),ut(t)}function ut(e){dt(e),z.remove(e)}function dt(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){He.releaseProgram(e)}),(e.isShaderMaterial||e.isNodeMaterial)&&He.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ae);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Et(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Be.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;rt.setup(i,r,s,n,c);let h,g=$e;if(c!==null&&(h=Re.get(c),g=tt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*Me()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*Me()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(Pe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Re.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ft(e,t,n,r){F!==null&&e.isNodeMaterial&&F.setObject(r,e),Te===!0&&qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,St(e,t,r),e.side=0,e.needsUpdate=!0,St(e,t,r),e.side=2):St(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),F!==null&&F.renderStart(e,t,n),k=Ke.get(n),k.init(t),j.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),F!==null&&F.updateLights(k.state.lightsArray),Ee=this.localClippingEnabled,Te=qe.init(this.clippingPlanes,Ee),Te===!0&&qe.setGlobalState(this.clippingPlanes,t),F!==null&&Je.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ft(o,n,t,e),r.add(o)}else ft(i,n,t,e),r.add(i)}}),k=j.pop(),F!==null&&F.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=z.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Pe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let W=null;function pt(e){W&&W(e)}function mt(){K.stop()}function ht(){K.start()}let K=new Qa;K.setAnimationLoop(pt),typeof self<`u`&&K.setContext(self),this.setAnimationLoop=function(e){W=e,ot.setAnimationLoop(e),e===null?K.stop():K.start()},ot.addEventListener(`sessionstart`,mt),ot.addEventListener(`sessionend`,ht),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){H(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;F!==null&&F.renderStart(e,t);let n=ot.enabled===!0&&ot.isPresenting===!0,r=M!==null&&(I===null||n)&&M.begin(P,I);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(M===null||M.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(t),t=ot.getCamera()),e.isScene===!0&&e.onBeforeRender(P,e,t,I),k=Ke.get(e,j.length),k.init(t),k.state.textureUnits=B.getTextureUnits(),j.push(k),De.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?we.setFromArrayCamera(t):Ce.setFromProjectionMatrix(De,Ge,t.reversedDepth),Ee=this.localClippingEnabled,Te=qe.init(this.clippingPlanes,Ee),O=We.get(e,A.length),O.init(),A.push(O),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){let e=P.xr.getDepthSensingMesh();e!==null&&gt(e,t,-1/0,P.sortObjects)}gt(e,t,0,P.sortObjects),O.finish(),F!==null&&F.updateLights(k.state.lightsArray),P.sortObjects===!0&&O.sort(ve,ye),je=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,je&&Xe.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),Te===!0&&qe.beginShadows();let i=k.state.shadowsArray;if(Je.render(i,e,t),Te===!0&&qe.endShadows(),(r&&M.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];vt(n,r,e,a)}je&&Xe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];_t(O,e,n,n.viewport)}}else r.length>0&&vt(n,r,e,t),je&&Xe.render(e),_t(O,e,t)}I!==null&&se===0&&(B.updateMultisampleRenderTarget(I),B.updateRenderTargetMipmap(I)),r&&M.end(P),e.isScene===!0&&e.onAfterRender(P,e,t),rt.resetDefaultState(),ce=-1,le=null,j.pop(),j.length>0?(k=j[j.length-1],B.setTextureUnits(k.state.textureUnits),Te===!0&&qe.setGlobalState(P.clippingPlanes,k.state.camera)):k=null,A.pop(),O=A.length>0?A[A.length-1]:null,F!==null&&F.renderEnd()};function gt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?we:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ke.setFromMatrixPosition(e.matrixWorld).applyMatrix4(De);let i=Ve.update(e),a=e.material;a.visible&&O.push(e,i,a,n,ke.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?we:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ve.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ke.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ke.copy(e.boundingSphere.center)),ke.applyMatrix4(e.matrixWorld).applyMatrix4(De)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,ke.z,s,t)}}else a.visible&&O.push(e,i,a,n,ke.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)gt(i[e],t,n,r)}function _t(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Te===!0&&qe.setGlobalState(P.clippingPlanes,n),r&&R.viewport(ue.copy(r)),i.length>0&&yt(i,t,n),a.length>0&&yt(a,t,n),o.length>0&&yt(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function vt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=Pe.has(`EXT_color_buffer_half_float`)||Pe.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new jt(1,1,{generateMipmaps:!0,type:e?b:p,minFilter:f,samples:Math.max(4,Fe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:q.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||ue;a.setSize(o.z*P.transmissionResolutionScale,o.w*P.transmissionResolutionScale);let s=P.getRenderTarget(),c=P.getActiveCubeFace(),l=P.getActiveMipmapLevel();P.setRenderTarget(a),P.getClearColor(pe),me=P.getClearAlpha(),me<1&&P.setClearColor(16777215,.5),P.clear(),je&&Xe.render(n);let u=P.toneMapping;P.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Te===!0&&qe.setGlobalState(P.clippingPlanes,r),yt(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),Pe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,bt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}P.setRenderTarget(s,c,l),P.setClearColor(pe,me),d!==void 0&&(r.viewport=d),P.toneMapping=u}function yt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&bt(o,t,n,s,l,c)}}function bt(e,t,n,r,i,a){F!==null&&i.isNodeMaterial&&F.setObject(e,i),e.onBeforeRender(P,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(P,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=2):P.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(P,t,n,r,i,a)}function xt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function St(e,t,n){t.isScene!==!0&&(t=Ae);let r=z.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=He.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=He.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Le.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,lt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Tt(e,s),d}else s.uniforms=He.getUniforms(e),F!==null&&e.isNodeMaterial&&F.build(e,n,s),e.onBeforeCompile(s,P),d=He.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=qe.uniform),Tt(e,s),r.needsLights=Ot(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=xt(k.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Ct(e,t,n,r,i){let a=z.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=St(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function wt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Xs.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Tt(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Et(e,t,n,r,i){t.isScene!==!0&&(t=Ae),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=I===null?P.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:q.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Le.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(h=P.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),y=k.state.lights;if(Te===!0&&(Ee===!0||e!==le)){let t=e===le&&r.id===ce;qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==qe.numPlanes||v.numIntersection!==qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===xt(k.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Ct(r,t,i,s,h):St(r,t,i),F&&r.isNodeMaterial&&F.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(R.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==ce&&(ce=r.id,w=!0),C||le!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(L,`projectionMatrix`,e.projectionMatrix),E.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(L,Oe.setFromMatrixPosition(e.matrixWorld)),Fe.logarithmicDepthBuffer&&E.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),le!==e&&(le=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(L,`sunShadowMap`,y.state.sunShadowMap,B),y.state.directionalShadowMap.length>0&&E.setValue(L,`directionalShadowMap`,y.state.directionalShadowMap,B),y.state.spotShadowMap.length>0&&E.setValue(L,`spotShadowMap`,y.state.spotShadowMap,B),y.state.pointShadowMap.length>0&&E.setValue(L,`pointShadowMap`,y.state.pointShadowMap,B)),i.isSkinnedMesh){E.setOptional(L,i,`bindMatrix`),E.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(L,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(E.setOptional(L,i,`batchingTexture`),E.setValue(L,`batchingTexture`,i._matricesTexture,B),E.setOptional(L,i,`batchingIdTexture`),E.setValue(L,`batchingIdTexture`,i._indirectTexture,B),E.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(L,`batchingColorTexture`,i._colorsTexture,B));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&Qe.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=pl()),w){if(E.setValue(L,`toneMappingExposure`,P.toneMappingExposure),v.needsLights&&Dt(O,T),a&&r.fog===!0&&Ue.refreshFogUniforms(O,a),Ue.refreshMaterialUniforms(O,r,_e,ge,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of k.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution,O.probesIntensity.value=e.intensity}Xs.upload(L,wt(v),O,B)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Xs.upload(L,wt(v),O,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(L,`center`,i.center),E.setValue(L,`modelViewMatrix`,i.modelViewMatrix),E.setValue(L,`normalMatrix`,i.normalMatrix),E.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];it.update(n,S),it.bind(n,S)}}return S}function Dt(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Ot(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return se},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){I=e,oe=t,se=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),ue.copy(e.viewport),de.copy(e.scissor),fe=e.scissorTest,R.viewport(ue),R.scissor(de),R.setScissorTest(fe),ce=-1;return}if(o.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(o.__hasExternalTextures)B.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&B.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ue.copy(e.viewport),de.copy(e.scissor),fe=e.scissorTest}else ue.copy(be).multiplyScalar(_e).round(),de.copy(xe).multiplyScalar(_e).round(),fe=Se;if(n!==0&&(r=re),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(ue),R.scissor(de),R.setScissorTest(fe),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}ce=-1};function kt(e){let t=z.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Fe.textureFormatReadable(e.format),t.__typeReadable=Fe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=R.getBoundFramebuffer(L.READ_FRAMEBUFFER);R.bindFramebuffer(L.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=kt(o);if(u.__formatReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,nt.convert(c),nt.convert(l),a)}finally{R.bindFramebuffer(L.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=R.getBoundFramebuffer(L.READ_FRAMEBUFFER);R.bindFramebuffer(L.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let f=kt(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,p),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,nt.convert(u),nt.convert(d),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),R.bindFramebuffer(L.READ_FRAMEBUFFER,o);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await et(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,p),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(p),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),R.activeTexture(L.TEXTURE0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=nt.convert(t.format),_=nt.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,ie),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,ae);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){oe=0,se=0,I=null,R.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Ge}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=q._getDrawingBufferColorSpace(e),t.unpackColorSpace=q._getUnpackColorSpace()}},hl={bones:[[`hips`,-1,[0,.96,0]],[`spine`,0,[0,1.1,0]],[`chest`,1,[0,1.27,0]],[`neck`,2,[0,1.49,-.01]],[`head`,3,[0,1.57,0]],[`armL`,2,[.175,1.435,-.01]],[`foreL`,5,[.3801,1.2299,-.015]],[`handL`,6,[.5604,1.0496,-.005]],[`armR`,2,[-.175,1.435,-.01]],[`foreR`,8,[-.3801,1.2299,-.015]],[`handR`,9,[-.5604,1.0496,-.005]],[`thighL`,0,[.092,.93,0]],[`shinL`,11,[.1,.495,.01]],[`footL`,12,[.105,.085,-.02]],[`thighR`,0,[-.092,.93,0]],[`shinR`,14,[-.1,.495,.01]],[`footR`,15,[-.105,.085,-.02]]],parts:{head:[849,4497,0,5096,8492,11888,15284,18680],arm:[278,1506,27676,29344,30456,31568,32680,33792],hand:[384,2280,36804,39108,40644,42180,43716,45252],leg:[168,840,49812,50820,51492,52164,52836,53508],sock:[209,1185,55188,56444,57280,58116,58952,59788],boot:[267,1560,62160,63764,64832,65900,66968,68036],shirt:[1320,6900,71156,79076,84356,89636,94916,100196],shorts:[450,2655,113996,116696,118496,120296,122096,123896],hair0:[212,1260,129208,130480,131328,132176,133024,133872],hair1:[212,1260,136392,137664,138512,139360,140208,141056],hair2:[212,1260,143576,144848,145696,146544,147392,148240],hair3:[212,1260,150760,152032,152880,153728,154576,155424],hair4:[212,1260,157944,159216,160064,160912,161760,162608],beard:[132,780,165128,165920,166448,166976,167504,168032]}},gl=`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ABCuB1v/pAAAEK4HABCuBwAQrgcAEK4HABCuB1v/pABb/6QAW/+kAFv/pAAAEK4HW/+kAFv/pAAAEK4HW/+kAAAQrgdb/6QAABCuBwAQrgcAEK4HW/+kAFv/pABb/6QAW/+kAAAQrgdb/6QAABCuBwAQrgdb/6QAW/+kAFv/pABb/6QAABCuBwAQrgcAEK4HW/+kAFv/pAAAEK4HW/+kAAAQrgdb/6QAABCuBwAQrgdb/6QAW/+kAFv/pAADAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQIDBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAgMEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQIDBAECAwQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAgMEAQMCBAEDAgQBAwIEAQMEAgEDBAIBAwQCAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDBAIBAwIEAQMCBAEDAgQBAwIEAQMCBAEDBAIBAwQCAQMCBAEDAgQBAgMEAQMCBAEDAgQBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMCBAEDAgQBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgECAwQBAwIEAQMCBAEDAgQBAwIEAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQMCBAEDAgQBAgMEAQMCBAEDAgQBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMEAgEDBAIBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMCBAEDAgQBAwQCAQMEAgEDBAIBAwQCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQMCBAEDAgQBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAgMEAQMCBAEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMCBAEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDBAIBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAgMEAQIDBAEDAgQBAwIEAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMEAgEDBAIBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMCBAEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwQCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQIDBAEDAgQBAwQCAQMEAgEDBAIBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMCBAEDBAIBAwQCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQMCBAEDAgQBAwIEAQMCBAEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQIDBAEDAgQBAwIEAQMCBAEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMCBAEDAgQBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQMCBAEDBAIBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBAwQCAQMEAgEDBAIBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQIDBAEDAgQBAwIEAQMEAgEDBAIBAwQCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBAwIEAQMCBAEDAgQBAwQCAQMEAgEDBAIBAwQCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgECAwQBAwIEAQMCBAEDAgQBAwQCAQMEAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEEAwIBBAMCAQQDAgEDAgQBAwIEAQMCBAEDAgQBBAMCAQQDAgEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAECAwQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQIDBAEDAgQBAwIEAQMCBAEDAgQBAgMEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAgMEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAEDAgQBAwIEAQMCBAF9bRUAe3MRAHh1EgB7bxUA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HwAVACEAFwAXACEAIgAhABUAHgAjABIAGAATABkAGwAYABoAJAAlABwAGwAkABoAJgAdACYAGgAnAB4AHAAoACMAGAApABsAGQAqABsAKQArABsAKgAoABgAJAAbACsAJQAoACwAIwAkAC0AKAAkACYALgAlAC8AHAAwACYAMQAxACYAHQAyADEAHQAfADIAHQAhAB4AMwAzAB4AJwAoADQALAA1ACsAKgAtACQALgA2ABwALwAwAC4AJgAcADYAJwAtADQAKAA1ACUAKwA1AC8AJQA3ACoAKQA4ACoANwA4ADUAKgAtADkANAA6ADYALwAgADsAHwAiACEAPAA8ACEAPQA9ACEAMwA0AD4ALAAtAD8AOQAuAD8ALQAwADEAQABBADMAJwBBACcANgBCADUAOAAuAEMAPwAwAEMALgA2ADoARAAyAEAAMQAfAEUAMgAfADsARQA0AEYAPgBCAC8ANQBHAC8AQgBHADoALwAwAEAASABEAEEANgA3AEkAOABKADoARwBDADAASABLAEgAQABMAEAAMgA9ADMAQQBFAEwAMgA+AEYATQBNAEYATgA3AE8ASQBQAEYANAA5AFAANABRAEQAOgBMAEsAQABSAFMAVABSAFQAVQBWAFcAWABTAFIAWQBaAFYAWABYAFsAWgBSAFwAWQBdAFIAVQBaAFsAXgBSAF8AXABfAFIAXQBgAFYAWgBhAGAAWgBaAF4AYQBiAF8AXQBjAGAAYQA4AEkAZABCADgAZABkAEcAQgBDAGUAPwBDAEgAZgBKAFEAOgBBAEQAZwBTAGgAaQBUAFMAaQBqAFgAVwBrAGoAVwBqAGwAWABTAFkAaABsAFsAWABtAFkAXABuAF4AWwBtAFwAbwBfAG8AXABwAF4AbgBwAGEAXgBxAG8AXwBfAGIAcQBhAHIAYwBwAHIAYQBxAGIAcwB0AGMAcgA5AHUAUAA/AHUAOQBlAHUAPwBlAEMAZgBLAHYASABBAHcAPQB3AEEAZwB4AEwARQB5AHgARQA7AHoARQBFAHoAeQA8AD0AewB7AD0AdwB8AGkAfQB+AGoAawBpAGgAfQB+AH8AagCAAH0AaABqAH8AbABZAIAAaACBAGwAfwBZAIIAgABbAGwAgQCCAFkAbQCBAG4AWwCBAIMAbgCEAG0AbwBuAIUAcABuAIMAhQByAHAAhQCGAIQAbwBxAHMAhwCIAHQAcgCJAIoAiwCMAG8AcQByAIUAiACNAI4AiACJAI4AjQCGAIwAjwCQAJEATwBPAJEASQCSAE4ARgBQAJIARgBJAJEAZACTAEcAZACTAEoARwCUAEQAUQB2AGYASACUAGcARACVAHcAZwCWAH8AfgCWAH4AlwCYAH0AmQB9AJgAfAB9AIAAmQB/AJYAgQCBAJYAmgCCAJkAgACbAIEAmgCcAJ0AggCDAIEAmwBtAJwAggCdAJwAngBtAIQAnACfAIMAmwCFAIMAnwCgAJ4AnACgAJwAhACGAKAAhAChAIUAnwCIAIUAoQCGAKIAoACPAKIAhgCIAKEAowCjAI0AiACNAKMApACSAE0ATgClAJIAUAB1AKUAUACTAFEASgBmAHYApgCnAJUAZwBnAJQApwCoAEsAeABLAEwAeAB3AKkAewB3AJUAqQB5AKoAeACqAHkAegB7AKkAqwCsAK0ArgCYAK8AsACxAK8AmACyAJgAsACaAK4AswCWAKwArgCWAK4AmgCZALQAsQCZALEAmAC1AJoAswCdALQAggCCALQAmQCbAJoAtQC2AJsAtQCfAJsAtgC3AJ8AtgC4ALkAngCgALgAngC3AKEAnwChALcAugC7ALgAoACgALwAuwCiALwAoAChAL0AowC9AKEAugCNAKQAiQCjAL4ApAC+AKMAvQC/ALwAogDAAKIAjwDAAI8AjADAAIwAwQDCAJIAwwDCAE0AkgDEAMUAkACQAMUAkQClAMMAkgDFAGQAkQDGAGQAxQCTAGQAxgDHAJQAUQCmAHYASwCnAJQAxwDIAKgAeACnAMkAlQCVAMkAqQCqAMgAeACrAKkAygCpAMkAygCqAMsAyADMAKsAygCsAM0ArQCvAM4AsACwAM4AzwCzAK0A0ACuAK0AswCxANEArwC0ANIA0QC0ANEAsQCzANMAtQCdANQA0gCdANIAtADUAJ0A1QC1ANYAtgC5ANUAnQCeALkAnQC2ANYA1wC2ANcA2ADYALcAtgDZALcA2AC6ALcA2QC7ANoAuAC9ALoA2wC8ANwAuwC8AL8A3ADAAL8AogC9ANsAvgDAAN0AvwDeAN0AwACkAN8A4ADfAKQA4QDhAKQAvgDiAJMAxgDiAFEAkwBlAGYA4wBmAKYA4wBRAOIAxwCmAEsAqACnAOQAyQDIAOUAqADJAOQA5gDnAOUAyADJAOYAygDnAMgA6ADLAOgAyADpAMoA5gDqAOgAywDqAMsA6wDsAMwAygDsAMoA6QDtAOwA6QDOAOoA6wDuAOoAzgDPAM4A6wDNAOwA7QDvAOoA7gCtAM0A7QDtANAArQDQAO0A8ACvAO4AzgDvAO4ArwDvANEA8QCvANEA7wDQANMAswDQAPIA0wDTAPIA8wDSAPEA0QD0APEA0gDTAPMAtQDUAPQA0gC1APMA1gDVALkA9QDYANcA9gD1ALkAuADZANgA9gD1ALgA2gD3ANkA9gD3APYA+AD3ALoA2QD3APkAugC7APoA2gC6APkA2wDcAPoAuwDbAPsAvgDcAL8A/ADdAPwAvwC+AP0A4QC+APsA/QD+APwA3QD+AN0A3gDEAP8AxQClAAABwwDGAMUA/wB1AAEBpQBlAAEBdQACAWUA4wDjAKYAAwGnAMcA5ACmAKgAAwEDAagA5QAEAeYA5AAEAQUB5gDpAOYABQEGAekABQHtAOkABgHnAOgABwHqAAcB6ADtAAYB8ADqAO8ABwHvAAgBBwHwAAkB0ADQAAkB8gDxAAgB7wAIAfEACgHzAPIACwHxAAwBCgH0AAwB8QDUAA0B9ADzAA4B1gANAdQADwHVAA8B1AAQAdcADgEOAdcA1gAPAdUA9QAQAREB1wARAfYA1wASAfcA+AD3ABIB+QATAdoA+gDbAPkAFAEUAfsA2wAVAfoA3ADcAPwAFQHhABYB3wAWAeEA/QAXAf4A3gAYAd8AFgEZAcIAwwAAARkBwwAaAcYA/wClAAEBAAECAQEBZQDHABsB5ADkABsBBAEcAQMB5QDnABwB5QAEARsBBQEFARsBHQEdAQYBBQEGAR0BHgHwAAYBHgEJAfAAHgEJAR8B8gAfAQsB8gALASAB8wAgAQ4B8wAhAQ4BIAEiAQ4BIQEiARABDgEjAfYAEQEkAfYAIwHaACUB9QAkAfgA9gDaABMBJQEmARIB+AD6ACcBEwESASgB+QAoARQB+QAVAScB+gAUASkB+wD7ACoB/QAqAfsAKQErARUB/AD8AP4AKwH9ACoBFgEsASsB/gAsAf4AFwEtAcYAGgEtAeIAxgDiABsBxwAdARsBLgEcAecALwHnAAcBLwEJAR4BMAEvAQcBMQEIATEBBwEwAR8BCQEKATEBCAEyAQsBHwEzATEBCgE0AQsBMgEKATUBMwE0ASABCwEMATUBCgE2ATUB9AD0ADUBDAE2AfQADQENAQ8BNwEhATgBIgE5AQ8B9QA6ARABIgEQAToBEQElATkB9QAmAfgAJAEmATsBEgESATsBKAE8ARQBKAE9AScBFQE8ASkBFAE+AT0BFQE+ARUBKwEWAT8BGAEsARcBQAEAAUEBGQEaAf8AQgFCAf8AxAACAUMBAQFEARsB4gACAeMARQHjAAMBRQFEAS4BGwEDARwBRgFHAR0BLgFHAR4BHQFGARwBLwEwAR4BRwFIAR8BMAFJAR8BSAEfAUkBMgFKASABNAFLATUBNgEhASABSgE2AQ0BNwEPATkBNwE4AUwBIgFMAToBIgEjAREBOgFNASQBIwFOASQBTQElAU8BOQFOASYBJAFPASUBEwETAVABTwETAScBUAFRASgBOwFRATwBKAFQAScBUgFSAScBPQFTAVIBPQFUASoBKQFVAT4BKwFVASsBLAFWARYBKgFWASoBVAFXAVUBLAFAAVcBLAFYAT8BFgFYARYBVgEAAVkBQQEBAVkBAAEBAUMBWQFaAS0BGgEtAUQB4gBbAS4BRAFFAQMBRgFbAUcBLgEvAVwBRgFdATABRwExAVwBLwExAV4BXAFIATABXQEzAV4BMQFfAV4BMwFgATIBSQFfATMBNQFgATQBMgFLAV8BNQFgAUoBNAE2AWEBSwFiAWEBNgFjASEBSgE3AWIBNgFkASEBYwFkATgBIQE5AWUBNwFmAToBTAFlATkBZwEjAToBZgFNASMBZgE5AU8BZwEmAU4BaAFoATsBJgE8AWkBKQE9AT4BUwEpAWkBVAFqAVMBPgFqAT4BVQFrAT8BWAFBAWwBGQEaAUIBWgFtAS0BWgECAW4BQwFvAS0BbQFvAUQBLQFFAW4BAgFbAUQBbwFbAXABRwFHAXABcQFcAUUBRgFxAV0BRwFyAUgBXQFJAUgBcgFzAUoBYAFjAXQBZAF1AWIBNwF2ATgBZAFkAXQBdgF1ATcBZQF2AUwBOAFMAXYBZgF3AU4BTQFPAXgBZwFPAXkBeAFQAXkBTwE7AWgBUQF6AVEBaAFQAXsBeQF7AVABUgF6ATwBUQE8AXoBaQFSAVMBewF7AVMBfAF9AVQBaQFqAXwBUwF9AVYBVAF+AWoBVQF+AVUBVwF/AX4BVwFFAYABbgFwAVsBbwFFAYEBgAFdAXEBggFcAYEBRQFyAV0BggFeAYEBXAFeAYMBgQFfAYMBXgGDAV8BhAGFAWABSQFLAYQBXwGGAYQBSwGHAYYBYQFhAYYBSwGIAUoBcwFjAUoBiAGJAYcBYgFhAWIBhwGKAYsBjAGNAY4BjwGQAYwBiwGQAYsBkQGSAY4BjQGTAY4BkgF1AYkBYgGUAXQBYwGVAYwBkAGWAZMBlwGXAZMBkgGXAXQBlgF2AXQBlwF2AZcBmAFmAXYBmAFmAXcBTQFmAZgBdwFnAXgBZQGZAU4BdwGZAWgBTgGaAWkBegGaAZsBaQFpAZsBfQF8AWoBnAGdAZwBagF+AZ0BagFYAVYBngGeAVYBfQGfAaABawGfAWsBWAGfAVgBngFBAaEBbAGiAVoBQgGjAVoBogFZAaEBQQGkAVoBowGkAW0BWgFuAaUBQwGmAW8BbQGAAaUBbgGmAXABbwFxAXABpwFyAYIBqAGoAUkBcgGoAYUBSQGpAWABhQGpAXMBYAFjAYgBqgGrAYoBrAGqAZQBYwGMAawBigGtAY0BjwGuAZIBjQGvAYkBdQGuAbABkgGwAZcBkgGxAZgBlwGwAbEBlwGxAXcBmAGyAXcBsQF3AbIBswGzAZkBdwGzAWgBmQGzAbQBaAF5AbUBeAF6AWgBtAF6AbQBtgF7AbcBeQGaAXoBtgG4AbcBewG4AXsBfAGcAbgBfAF9AZsBuQG5AZ4BfQG6AZ0BfgG6AX4BfwG7AboBfwFZAbwBoQFZAb0BvAFDAb0BWQGlAb0BQwGkAaYBbQGnAXABpgGnAb4BcQGAAb8BwAGBAb8BgAGCAXEBvgGCAb4BwQGCAcEBwgGBAYMBvwGoAYIBwgHDAYUBqAHEAYQBhgHDAakBhQGGAYcBxAGpAYgBcwHFAYgBqQHFAcYBiAGIAcYBqgGsAccBqwHIAccBrAHJAcoBrQGtAcoBjQGJAa8BhwHKAa4BjQGwAa4BsgGyAbEBsAFlAa8BdQFlAcsBrwFlAcwBywGzAbIBzQF4AcwBZQG1AcwBeAF5Ac4BtQF5AbcBzgGaAbYBzwGbAZoBzwG5AdABngHQAZ8BngGhAdEBbAHSAaMBogHSAaQBowHTAaQB0gHTAaYBpAHUAaYB0wGlAYABwAHVAaYB1AHVAacBpgGnAdYBvgGDAdcBvwHCAdgBqAHZAagB2AHaAdcBgwGEAdoBgwHZAcMBqAHaAYQBxAHbAcQBhwHFAdwBxgHcAd0BxgHIAd4B3wHIAd8BxwHJAeABygGvAdsBhwHhAa4BygHhAeIBrgHiAbIBrgGyAeIB4wHNAbIB4wHkAbMBzQHkAbQBswHlAcwBtQG0AeYBtgHOAeUBtQHOAbcB5wHPAbYB5gHnAbcBuAHnAbgB6AHPAekBmwHoAbgBnAHoAZwB6gHqAZwBnQHrAbkB6QHpAbkBmwHrAdABuQG6AewBnQHtAewBugHtAboBuwHQAe4BnwHAAe8BpQHVAdYBpwG/AfABwAHWAcEBvgG/AfEB8AHWAfIBwQHCAcEB8gHXAfEBvwHyAdgBwgHaAcQB8wH0AakBwwHbAfMBxAH0AcUBqQH0AfUBxQHFAfUB3AHeAfYB3wHgAfcB4QHhAcoB4AHbAa8B+AH3AdwB+QH3Ad0B3AH3AeIB4QH6AfcB+QH6AeIB9wH4Aa8BywH6AeMB4gH6AfsB4wHjAfsB/AHNAeMB/AHMAf0BywH+AbQB/wG0AeQB/wHlAf0BzAGdAewB6gEAAu4B0AEAAtAB6wGhAQEC0QGhAQICAQIDAtIBogG8AQICoQEEAtMB0gGlAe8BvQEEAtQB0wHAAQUC7wHAAfABBQIGAtUB1AHWAdUBBwIHAggC1gHWAQgC8gEJAvEB1wHaAQkC1wEKAgkC2gHDAdkB9AHzAQoC2gELAvMB2wHbAfgBCwL5AdwB9QEMAvoB+QEMAg0C+gH6AQ0C+wH7AQ0CDgL4AcsBDwIOAhAC+wH7ARAC/AEQAhEC/AHNAfwBEQL9AQ8CywERAuQBzQH9AeUBEgLmAf4BEwK0Af4B5gHOARIC5QESAs4B5wETAhQC5gHPAeYBFALPARQC6QHqARUC6AEWAusBFwIXAusB6QHtARgCGQLrARYCAALtARkC7AHSAQMCGgK8ARsCAgK9ARsCvAG9Ae8BGwLwARwCBQLVAQYCHQLVAR0CBwLxAR4C8AEIAh8C8gEJAh4C8QEfAiAC8gHYAfIBIAIhAtgBIALZAdgBIQIhAvQB2QH5AfUBIgL4ASMCCwIiAgwC+QH4AQ8CIwL9ASQCDwL/ASUC/gH9ARICJALnASYCEgImAucBJwInAucB6AEVAicC6AEXAukBFAIoAhUC6gEoAuoB7AHsARkCKAIWAikCAAICAioCAQIDAisCGgIsAtIBGgIsAgQC0gEtAtQBBAIuAgYC1AEvAgcCHQLwATACHAIvAjECBwIHAjECCAIeAjAC8AEIAjECHwIeAgkCMgIzAiECIAI0AgkCCgI0AjICCQLzATUCCgI1AjQCCgL1AfQBIQI2AjUC8wE2AvMBCwIjAjYCCwIPAjcCIwINAgwCOAI4Ag4CDQI5Ag4COAI6AuQBEQLkAToC/wESAjsCJAI8Av4BJQI8AhMC/gE7AhICPQITAjwCPgImAj0CEgI/AhQCPgIUAhMCPgI/AkACFAIXAhQCQAIZAkECKAIpAhYCFwJBAhkCGAJBAhgCQgJDAgACKQJEAgECKgIrAgMCRQIbAkYCAgItAgQCLALvAUcCGwIuAtQBLQIFAhwCSAIGAi4CSQJKAhwCMAIGAkkCHQIdAkkCLwIeAksCTAIeAkwCMAIxAk0CHwJNAiACHwIyAksCHgJOAiECMwJPAiECTgL1ASECTwL1AU8CUAJQAiIC9QEjAlECNgI4AgwCIgI4AiICUAJRAiMCNwIPAlICNwIQAg4COQIQAjkCUwJSAg8CJAIQAlMCEQIRAlMCOgI6AlQC/wE7AlICJAI7AlUCUgIlAv8BVAI9AlUCOwImAlYCPQInAlYCJgIoAicCFQJXAhcCQAJXAikCFwIqAlgCRAIrAlkCGgICAkYCKgIaAlkCLAIbAkcCRgLvAVoCRwIFAloC7wEuAi0CWwJaAgUCSAJbAlwCLgJIAhwCSgJJAlwCXQJJAi4CXAJeAkoCMAJMAl4CMAJJAl0CXwJfAi8CSQJgAi8CXwJgAjECLwJhAkwCSwJNAjECYAIyAmICSwJhAksCYgJjAiACTQJjAjMCIAIzAmMCTgI0AmICMgI1AmQCNAJkAmICNAJPAk4CZQI2AmYCNQJmAmQCNQJPAmUCUAJmAjYCUQJnAjgCUAJnAjkCOAJoAjcCUgJnAlMCOQJUAmkCJQIlAmkCPAJpAj4CPAI+AmkCagJrAlUCPQJqAj8CPgJWAmsCPQJsAj8CagInAm0CVgJuAj8CbAJuAkACPwInAigCbQIoAm8CbQJXAkACbgJvAigCQQJCAnACQQJBAnACbwIpAlcCQwJDAlcCcQJFAnICKwIrAnICWQJGAlgCKgJKAnMCSAJdAlwCdAJeAnUCSgJeAkwCdgJ0AncCXQJdAncCXwJ2AkwCeAJ3AnkCXwJ5AmACXwJhAngCTAJ5AnoCYAJ6Ak0CYAJ7Ak0CegJhAmICfAJ7AmMCTQJ8AmICfQJ+Ak4CYwJkAn0CYgJOAn4CZQJmAn8CZAKAAlACZQJmAoECfwJRAoECZgKAAmcCUAI3AoICUQKBAlECggKCAjcCaAKDAmcCgAKDAoQCZwJnAoQCUwKFAmgCUgJTAoQCOgI6AoQChgKFAlIChwKGAlQCOgKHAlICVQKIAmkChgJpAlQChgJrAocCVQKJAmsCVgKJAlYCbQJXAooCcQJGAosCWAJbAowCXAJcAowCjQJ1Ao4CSgKOAnMCSgJ0AlwCjQJ1Al4CjwKQApECjQKRAnQCjQKPAl4CdgKPAnYCkgKPApICkwKRApQCdwKRAncCdAKUApUCdwJ4ApYCkgJ4ApICdgKVAnkCdwKWApcCkgKVApgCeQJhApYCeAKYAnoCeQJhApkClgKWApkClwJhAnwCmQKYApoCegJ6ApoCewJ7ApoCfgJ+AmMCewKZAnwCfQKbAmUCfgKcAn0CZAKcAmQCfwKdAmUCmwKdAoACZQKCAmgCngKeAmgChQKfAoQCgwKfAoYChAKfAogChgKIAqACaQKHAokCoQKHAmsCiQKgAmoCaQKgAmwCagKiAmwCoAKjAokCbQKiAm4CbAKjAm0CpAJtAm8CpAKlAqQCbwKlAm8CcAKKAlcCogKiAlcCbgKmAkQCWAKmAqcCRAKoAqkCRQJFAqkCcgKmAlgCiwJZAnICqQKqAlkCqQKqAiwCWQJGAkcCiwKrAo0CjAJ1AqwCjgKQAo0CqwKPAqwCdQKPAq0CrAKtAo8CkwKuApQCkAKQApQCkQKZAq8ClwKYArACmgKZArECrwKwArICmgKxApkCfQKvArECswKwArQCsgKbAn4CmgKaArICmwK1An0CnAJ9ArUCsQK2ApsCsgK3ApwCfwK1ApwCtwKdApsCtgK3An8CgQK4AoACnQKBArkCtwK4AoMCgAKCAp4CgQKBAp4CuQK4AroCnwKfAoMCuAKFArsCngKFAocCuwKIAp8CugK6AqACiAKHAqECuwKhAokCvAK8AokCowK9AqICoAKjAqQCvgK+AqQCpQKKAr8CwAK/AooCwQLBAooCogLAAnECigJHAsICiwLDAiwCqgJaAsQCRwLDAi0CLALFAi0CwwJaAsYCxAJbAsUCxwItAsUCWwJIAsYCWgJIAsgCxgJIAnMCyAJbAscCjAKOAsgCcwKrAowCxwLJApACqwLJAq4CkAK1ArMCsQK0AsoCsgK1AssCswKzAssCzAK0As0CygK1As4CzwK1As8CywKyAtACtgK1ArcCzgLKAtACsgLRAp0CtgLOArcCuQK2AtIC0QLRArgCnQK5Ap4C0wLRAtQCugK6ArgC0QKeArsC0wK8ArsCoQK9AqACugLUAr0CugLBAtUCvwLVAsECvQK+ArwCowLBAqICvQK+AqUC1gLXAqcCpgKoAtgCqQKLAtcCpgLXAosCwgJHAsQCwgLZAqsCxwKsAtoCjgLbAskCqwKsAq0C3ALdAq4CyQLLAt4CzALfAuACzQLNAuACygLhAs8CzgLQAsoC4ALiAuECzgLQAuAC4wLjAtIC0ALSArYC0ALiAs4CuQLhAuIC5ALjAuUC0gLiArkC5AK5AtMC5ALlAuYC0gLUAtEC0gLkAtMC5wLmAugC0gLSAugC1ALTAukC5wLTArsC6QLqAtUC5gLmAtUC6AK8AukCuwLrAtUC6gLoAtUCvQK9AtQC6ALpArwC7ALsArwCvgLsAr4C7QLrAr8C1QLtAr4C1gLuAtgCqALvAqkC2AKqAqkC7wLwAvECxwLwAscCxQLxAtkCxwLaAsgCjgKrAtkC2wKsAvIC2gLcAvICrALzAt0CyQLJAtsC8wLeAssC9ALLAvUC9ALLAs8C9QL2AuAC3wLhAvUCzwLhAvcC9QLgAvYC+ALjAuAC+ALkAvcC4QLkAvkC9wL4AuUC4wL6AuUC+AL7AvkC5AL8AuUC+gLkAucC+wLlAvwC5gL9AvsC5wLmAvwC/gLpAv8C5wLnAv8C/QL/AgAD/QLmAv4CAQPsAv8C6QL/AuwCAgP/AgIDAAMBA+oC5gLsAu0CAgMDA6oC7wIDA8MCqgIDA8UCwwLbAgQD8wIFA/QC9QIGAwcD3wIHA/YC3wL3AggD9QIFA/UCCAMJA/YCBwMJA/gC9gL4AgkD+gIIA/cC+QIIA/kCCgMKA/kC+wL6AgsD/AL9AgoD+wL9AgwDCgMNA/4CCwP+AvwCCwP9AgADDAMMAwADDgPvAtgC7gLEAg8DwgLIAhADxgLIAhEDEAPZAvECEgPbAtkCBAMTAwUDCAMUAwkDBwMIAwoDEwMUAwsDCQMLA/oCCQMKAwwDEwMUAw0DCwPXAsICFQMWA8UCAwMWA/ACxQLwAhcD8QLaAhgDyALIAhgDEQMEA9kCEgMZA6cC1wIVAxkD1wIPAxUDwgLEAhoDDwPGAhoDxAIWAxcD8AIbA+8C7gLGAhADGgMcAxID8QIcA/ECFwPyAhgD2gIdA90C8wIeA+8CGwMeAwMD7wIPAx8DFQMaAx8DDwMQAxEDGgMgAwQDEgMVAx8DGQMWAwMDHgMaAxEDIQPyAiIDGAPyAtwCIgPzAgQDIwMjAwQDIAMfAxoDJAMhAxEDJQMlAxEDGAMSAxwDIAMiA9wCJgMfAycDGQMfAygDJwMpAx4DGwMqAx4DKQMqAxYDHgMaAyEDJAMWAysDFwMXAysDHAMrAyADHAMiAyUDGAMkAygDHwMqAysDFgPzAiwDHQMjAywD8wIoAy0DJwMuAyoDKQMvAyoDLgMkAzADKAMxAyoDLwMqAzEDKwMhAzADJAMhAzIDMAMxAzMDKwMhAyUDMgMrAzMDIAMiAzQDJQM1AzQDIgM1AzYDNAMgAzcDIwM4AzkDOgMiAzsDNQMmAzsDIgMsAyMDPAM4AywDPAMdAywDOAM9Ay0DKAM9AygDPgM+AygDMAMyAz4DMAMyAyUDNAM/AzcDQAM3AyADMwNBA0IDOQM2A0MDNANDA0QDNANCA0EDQANAA0EDPwNBAzwDPwM8AyMDPwM/AyMDNwM4A0EDOQNBAzgDPAMtAz0DRQNGA0cDLwMvAy4DRgM9Az4DSANHAzEDLwNHA0kDMQNIAz4DSgNKAz4DMgNJA0sDMwNJAzMDMQM0A0oDMgNKAzQDRANLA0ADNwNLAzcDMwM9A0gDRQNFA0gDTANMA0gDTQNOA08DRgNGA08DRwNPA0kDRwNNA0gDSgNPA1ADSwNPA0sDSQNQA0ADSwMAANftgSBk/+ntMCDl/zDuhSCVANTtMyGA/6XuDiB5/3bugiAN/zruFCGZAKDuLiBnAGLuQyET/yTvjyHo/jzvYCGxAEvvUyKQAAHwyyHo/mjvyiIt/7btCCEYACTwaCFZAPrvSiK4AO7uFiDF//HwSCO/AEbx7iLA/qPxhiIPAELw1yLD/rrwniO6/prxhSJL/3rxzyKEAHzwFyQg/2/wSiTD/5XwFyReAA3yLyQRASvxvCVR/7jxJCVT/kPyDSUbAXbxGCYQAKPyzSLE/8jyUyOVANPxFiRE/qvx8yW9/rTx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ADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcAMK4HADCuBwAwrgcKCQgACgkIAAoJCAAKCQgACgkIAAoJCAAKCQgACgkIAAkKCAAJCggACQoIAAkKCAAJCggACQoIAAoJCAAJCggACQoIAAoJCAAJCggACQoIAAkKCAAJCggACQoIAAkKCAAJCggACQoIAAkKCAAJCggACQgKAAkICgAJCAoACQgKAAkICgAJCAoACQgKAAkICgAJCAoACQgKAAkICgAJCAoACQgKAAkICgAJCAoACQgKAAkICgAJCAoACQgKAAkICgAJCAoACAkKAAkICgAJCAoACAkKAAkICgAJCAoACQgKAAkICgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAICQoACAkKAAgJCgAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAYFBwAFBgcABQYHAAYFBwAGBQcABQYHAAUGBwAFBgcABQYHAAUGBwAFBgcABQYHAAYFBwAFBgcABgUHAAUGBwAFBgcABgUHAAYFBwAGBQcABgUHAAYFBwAFBgcABgUHAAUGBwAFBgcABgUHAAYFBwAGBQcABgUHAAYFBwAGBQcABgUHAAYFBwAGBwUABgUHAAYHBQAGBQcABgUHAAYHBQAGBwUABgcFAAYFBwAGBQcABgUHAAYFBwAGBQcABgcFAAYHBQAGBQcABwYFAAYHBQAHBgUABgcFAAYHBQAGBwUABgcFAAcGBQAGBwUABwYFAAcGBQAHBgUABwYFAAYHBQAHBgUABwYFAAcGBQAHBgUABwYFAOQbAAD7BAAAs0wAAIZ5AAClWgAAh3gAAIB/AACiXQAAj3AAAOMcAADZJgAA9wgAAPoFAAD8AwAAplkAAPcIAAD8AwAAiHcAAP4BAAD+AQAA/gEAAP4BAAD/AAAA/gEAAP4BAAD/AAAA/wAAAP8AAAD8AwAA9AsAAPYJAAD0CwAA6RYAAPwCAQD6BAEA/QIAAOkWAADxDgAA0S4AAPoEAQCtUgAA9QoAAPINAAD0CgEAn2AAAKVaAACUawAA8Q4AALFOAACEewAA8Q4AAL1CAACBfgAAyjUAAMY5AADFOgAAvUIAAIB/AACDfAAA1ygAAOYZAACAfwAAgH8AAIl2AADaJQAA4xwAAIB/AACAfwAA6BcAAOkWAAD4BwAA9gkAAOQbAADrFAAA9wgAANskAADaJQAA+gUAAPsEAAD8AwAA5RoAAP0CAAD8AwAA+QYAAOMcAADwDwAA/AMAAP4BAAD9AgAA/gEAAO0SAAD+AQAA/gEAAP0CAAD8AwAA+wQAAP4BAAD6BQAA/wAAAP8AAAD/AAAA7RIAAPYJAADzDAAA/wAAAPcIAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAPAPAAD/AAAA/wAAAPMMAAD/AAAA+gUAAP8AAAD/AAAA/wAAAPUKAAD6BQAA/wAAAOUaAAD/AAAA5RoAAP0CAADwDwAA/AMAAP8AAAD2CQAA/gEAAP0CAAD9AgAA2SYAAP4BAADcIwAA6BcAAP0CAADtEgAA/gEAAPoFAADiHQAAgH8AAIB/AADpFgAA+QYAAPsEAAD7BAAA6hUAAPcIAAD5BgAAgX4AAOIdAAD5BgAAyTYAAIB/AACIdwAAzDMAAIF+AACBfgAAgX4AAIF+AACHeAAAgX4AAOkWAACAfwAAwD8AAIF+AACBfgAAgX4AAOYZAAD0CgEAyDcAAMo1AADxDgAA+AcAAIJ9AAC9QgAAhXoAAId4AADzCwEA+wMBAPwCAQC5RgAA9gkAAKdYAACbZAAAlmkAAP4BAAD2CQAA/gEAAPgGAQDvEAAA/gEAAP4BAAD+AQAA7RIAANYpAAD8AwAA+AcAAPINAAD/AAAA/wAAAOsUAACHeAAA/QIAAI1yAAD/AAAA/gEAAP8AAAD/AAAAhXoAAPYJAACIdwAA7xAAAOQbAACNcgAA9wgAAIp1AAD7BAAApVoAANgnAACDfAAAAQAOAAAAAwAAAA4AAQACAA4AAAADAAgABgAOAAIABwABAAQABQAEAAAAAQAAAAQABwACAAEAAAAIAAUACAAJAAUABAARAAcABwAGAAIACgAGAAcACwAOAAYAEQAPAAcABAAFAAwACgALAAYADQAIAAMACQAMAAUAFQAIAA0ACQAIABUADQADABoAGgADAA4AEAALAAoACwAbAA4ACgAHAA8ADwAQAAoAFQAMAAkAFQANABkAEAAbAAsADQAaABkADgAbABoADAAXAAQAEgAbABAADwARABQADAATABcAFQATAAwAGQAWABUAEQAEABcAEQAXABQADwASABAAGgAbACAAFAAYAA8AEgAPABgAJQAbABIAHgAWABkAHQAZABoAHQAaACAAFgATABUAEwAWACMAHgAjABYAHAAlABIAHgAZACQAHQAkABkAJQAgABsAIgASABgAJgAkAB0AHQAgACYAFwATACcAHwAlABwAGAAUACEAIwAnABMAIgAcABIAHgApACMALAAkACYALQAgACUALgAmACAAIQAXACcAFwAhABQAIQAiABgAIwApACcAHgAoACkAMAAlAB8AJAAoAB4AKAAkACwAJgAuACwALgAgAC0AHAAiACoAKgAfABwAMAAtACUAJwArACEAKwAiACEAKQAvACcAMwAfACoAKAA4ACkAMAAfADMALAA6ACgALQAxAC4ALgA0ACwAKwAyACIAJwAvACsAIgAyACoAKQA2AC8AOAAoADkAKAA6ADkAMAAxAC0ANAA6ACwAMQA0AC4AKgAyADMAOAA2ACkAOgA0ADsALwA1ACsANQAyACsANwAyADUANQAvADYANwAzADIAOQA9ADgAQQA6ADsAOwA0ADwAPAA0ADEAMwA3AD4ANgA4AD0APwAwADMAPwAxADAAPwBAADEAQQA5ADoAMQBAADwANwA1AD4APQBCADYAPgA/ADMARAA9ADkARAA5AEEASgBBADsAOwBGAEoARgA7ADwANQA2AEIANQBCAEMARQBAAD8ANQBDAD4ARABJAD0ARwA8AEAARwBGADwAPQBQAEIAPgBMAEgASAA/AD4ARQA/AEgARQBHAEAATQBHAEUASgBEAEEARgBSAEoASwBDAEIAQwBMAD4ASQBQAD0ARABKAFEAUgBRAEoATgBSAEYATgBHAE8ARgBHAE4AUABLAEIASwBMAEMASQBEAFYAVgBEAFEATQBPAEcAUgBOAF0AUwBFAEgAUwBNAEUAWwBRAFIAUgBdAFsAXQBOAE8ATABVAEgASQBeAFAAVgBeAEkAVgBRAFcAWgBLAFAASwBUAEwAVABVAEwAVQBTAEgAWABNAFMAYABWAFcAWQBNAFgAWQBPAE0AVwBRAFsATwBZAFwAXABdAE8AWgBUAEsAUABhAFoAYQBQAF4AVgBgAF4AawBbAF0AVABnAFUAUwBVAF8AXwBYAFMAVwBbAGIAWQBvAFwAbgBrAF0AZABdAFwAZABuAF0AZQBUAFoAZQBnAFQAWgBmAGUAYQBmAFoAVQBnAF8AawBiAFsAbwBkAFwAaABYAF8AYABqAF4AaQBlAGYAZwBlAGkAYQBeAGoAdgBuAGQAbABmAGEAXwBnAG0AagBsAGEAbQBoAF8AYgBrAHIAbgByAGsAZABvAHUAcgBuAHYAZAB1AHYAdwBpAGYAaQB3AHAAdwBmAGwAaQBwAG0AbQBnAGkAcQB0AG8AbwB0AHUAcgB5AGIAeQByAHsAewByAHYAdQB8AHYAYgB+AHMAgAB0AHEAfgBiAHkAfAB1AHQAgQB7AHYAgQB2AHwAegBjAGgAegBxAGMAeAB6AGgAfgB9AHMAgwBxAHoAgwCAAHEAeQB/AH4AfwB5AHsAdACFAHwAgACFAHQAhAB/AHsAhAB7AIEAfgCHAH0AfwCHAH4AegB4AIIAgACJAIUAhwCKAH0AgwB6AIgAfwCLAIcAgACDAIkAhgB6AIIAhgCIAHoAgwCIAIkAhwCMAIoAjACHAIsAkACNAI4AkgCUAI4AjgCUAJAAlQCRAI8AkACTAI0AlACfAJAAkgCiAJQAogCSAJgAlgCRAJkAlQCPAKMAkQCVAJkAmwCaAJYAmwCWAJkAngCZAJUAmgCkAJgAkACfAJMAqwCfAJQAogCrAJQAngCVAKMAmwCZAJ4ApACaAJsApgCwAKIAmACmAKIApgCYAKQArACbAJ4ArACkAJsAnQClAKgAnAClAJ0AqACgAJ0AnwC0AKkAogCwAKsAowCnAJ4AnACuAKUAnACpAK4AqgCgAKgAlwCgAKoAngCnAK0ArQCsAJ4AsgCmAKQAsgCkAKwAsgCsAK0AuACuAKkAtAC4AKkApgC3ALAApgCyALcAswCoAKUAtQCqAKgArwCXAKoAoQCXAK8AqwC0AJ8AqwC9ALQAsQCzAKUArgC4ALEArgCxAKUAqACzALUAqgC1AK8AtgChAK8AuQCnAKEArQCnALsApwC5ALsArQC7ALIAuQChALYAugC3ALIAvACzALEAxAC1ALMAxwC4ALQAugDAALcAsgC7ALoAvgC8ALEAvADEALMAxwC+ALgAsQC4AL4AuwC5AMoAvwC1AMQAvwCvALUAtADLAMcAvQDLALQAwwCvAMEAwwC2AK8AtgDKALkArwC/AMEAwgDLAL0AygC2AMMAwADIAMIAyQDIAMAAyQDAALoAugC7AMoAxQC+AMcAywDCAMgAygDDAMwAyQC6AMoAvAC+AMUAvADFAMYAvADGAMQAxQDHANIAzADDAMEAyQDQAMgAzQDKAMwA0ADJAM0AzQDJAMoAxADGAM4AxwDcANIAxwDLANwAvwDEAM4AywDIAM8AwQDbAMwAzwDIANAAzwDQAOEA2wDNAMwA2wDQAM0A0QDFAOMAxQDRAMYAxgDRANQA3QDGANQAxQDSAOMAzgDGAN0A0wC/AM4A4QDQANsA3ADjANIA1wDTANYA0wDVANYA0wDOANUA2ADXANYA2gDZANcA2QDTANcA2QC/ANMA2gDXANgA5wC/ANkA3ADLAOAA5wDBAL8AywDPAOAA0QDiANQA6ADOAN0A6ADVAM4A1gDVAN4A1QDfAN4A1QDoAN8A3gDYANYA3gDfANoA3wDZANoA3wDnANkA3gDaANgA5wDbAMEA4QDpAM8A0QDrAOIA4wDrANEA4gDlANQA5QDdANQA5gDdAOUA5ADjANwA3ADuAOQA5wDfAOgA5wDqANsA6QDgAM8A4QDbAOoA4wD2AOsA5AD2AOMA3ADgAO4A5wDoAPAA4QDqAOkA7ADlAOIA5gDlAOwA9gDkAPQA5gDoAN0A5ADuAPQA8QDuAOAA8ADyAOoA5wDwAOoA6QDxAOAA6QDqAPIA9gDtAOsA4gDrAO0A7ADiAO0A7wDoAOYA8QDpAPIA7gD+APQA9wDoAO8A6AD3APAA7QD2APgA+AD2APoA7gD7AP4A9wACAfAA7gDxAPsA8gDwAAIB9QDtAPgA7QD1APkA+QDsAO0A8wDsAPkA9AD+APYA/AD7APEA/ADxAPIA/ADyAAIBCAHsAPMA+gD2AAAB5gDsAAgB/gAAAfYA+wD9AP4A7wDmAAgB7wABAfcA9wABAQIB/AD/APsA/AACAf8AAQHvAAgBBgH+AP0A/QD7AAYBBgH7AP8AAAEEAfoA/gAGAQABCQECAQEB/wACAQkBAwHzAPkA+gAEAQUBCQEBAQcBBgH/AAkB+gAFAfgAAQEQAQcBDAEIAfMA9QD4AAoB+QD1AAMBBgEJAREB9QAKAQMBCgH4AAUBBAETAQUBDwEBAQgBEAEBAQ8BBgELAQABBgERAQsBDAHzAAMBFQEAAQsBBAEAARUBBAEVARMBCQEHAREBEQEHARABBQENAQoBCgENAQMBDQEMAQMBDwEIAQwBDQEFARMBDQEOAQwBDwEMAQ4BDQETARIBDQESAQ4BEQEQAQ8BFQELAREBEgETARQBFAEOARIBFAETARUBFAEPAQ4BFQERARQBFAERAQ8BJesrHUgAHusgHXwAVuv4HMn/TesoHZH/VutMHSgAVuvzHIkAWeuMHZD/J+ssHcn/W+s1HQ4AZethHaoAk+sIHc3/Yuv/HD0AjesDHXEAg+shHf//ietAHaEAnOsvHfgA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W1gJAEeX9QC64mUAI6OxAG3+QQDA2WYAQNBjAHsT5wBTL6wATlbNAE9j/gBVMVEA78KTAL3VnQA68ZAA/IECAM+XMwAu83YAfOX3AHf31QBQCJ4AefzbAF/1rQBsQv0AWTy8AFw9PwBpRQ4ASJsbAEMBbAB4KAMAZDbIAHUwDABQ2KYAc8z1AHodEQBvIs0AAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HAFCuBwBQrgcAUK4HCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQoJAAEKCQABCgkAAQkKAAEKCQABCgkAAQkKAAEKCQABCQoAAQkKAAEKCQABCgkAAQkKAAEJCgABCQoAAQkKAAEJCgABCgkAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEJCgABCQoAAQkKAAEGBwABBgcAAQYHAAEGBwABBgcAAQYHAAEGBwABBgcAAQYHAAEGBwABBgcAAQYHAAEGBwABBgcAAQYHAAEGBwABBgcAAQYHAAEHBgABBgcAAQYHAAEGBwABBgcAAQYHAAEHBgABBwYAAQYHAAEGBwABBwYAAQcGAAEHBgABBwYAAQcGAAEGBwABBgcAAQYHAAEGBwABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQYHAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgABBwYAAQcGAAEHBgAB/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP4BAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP4BAAD+AQAA/wAAAP8AAAD9AgAA/gEAAPwDAAD9AgAA/QIAAPoFAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/AMAAP4BAAD/AAAA+QYAAPoFAAD9AgAA/QIAAP8AAAD+AQAA/gEAAP8AAAD8AwAA/AMAAPcIAAD8AwAA/gEAAP8AAAD/AAAA9wgAAPsEAAD8AwAA+AcAAP0CAAD8AwAA8wwAAPINAADwDwAA/gEAAPkGAAD8AwAA/gEAAPoFAAD/AAAA+AcAAOcYAAC2SQAA2yQAAO8QAADzDAAA5RoAAPUKAADMMwAA2iUAAIB/AAD1CgAA4B8AAPcIAACZZgAA6BcAAIV6AACDfAAAsU4AAIF+AACSbQAAgH8AAIB/AACCfQAA6hUAAIF+AAD2CQAA+AcAAPYJAAD0CwAAf4AAAIB/AACEewAA6RYAAP0CAACAfwAAinUAAPwDAAD+AQAA9QoAAPMMAAD5BgAA/gEAAP8AAAD/AAAA8wwAAPMMAAD4BwAA9QoAAP8AAAD/AAAA+QYAAP8AAAD9AgAA/wAAAP4BAAD/AAAA/gEAAP8AAAD4BwAA9gkAAP4BAAD9AgAA/wAAAP8AAADzDAAA/gEAAP8AAAD/AAAA/wAAAPQLAAD/AAAA/wAAAP8AAADzDAAA+QYAAP8AAACAfwAAgX4AAPkGAAD4BwAA+gUAAP4BAACBfgAAhXoAAPoFAAD+AQAA7BMAANolAACCfQAAvUIAAJdoAAD3CAAA9AsAAPcIAAD2CQAA8g0AAMc4AACCfQAA/wAAAPgHAAD+AQAAnGMAAIh3AAD9AgAA9QoAAM0yAACAfwAAhHsAAOcYAADmGQAA4R4AAIB/AACAfwAA/wAAAP4BAAD4BwAA8g0AAO4RAAD/AAAA/QIAAPgHAADxDgAAgX4AAP8AAAD/AAAA+wQAAPkGAAD5BgAA9gkAAP4BAAD/AAAA/wAAAP4BAAD9AgAA/AMAAOkWAADuEQAA/wAAAP0CAAD+AQAA+wQAAPkGAAD4BwAA9gkAAPYJAAD8AwAA/QIAAP0CAAD9AgAA/wAAAP4BAAD/AAAA/wAAAP0CAAD8AwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD8AwAA/wAAAP4BAAD+AQAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP0CAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAABQABAAsABwADAAIACAAHAAIABAALAAAAAAALAAEACQABAAUABwAIABMAJQADAAcABgADACUAJQAHABMAAQAWAAAACQAWAAEABAAAACcAJwAAABYABQALAAwAAgADAAoACgADABwACgANAAIACAACAA0ABQAMAA4ADgAJAAUABgAcAAMAEgAIAA0ABAASAAsAFwAJAA4ADwAUABcAFQAUAA8AEQAQABoABgAgABwAEwAIABIAIwAQABEAGQATABIAJwAZAAQABAAZABIAIAAGABgAIAAYACQAGAAGACUACQAoABYACQAXACgAKgAoABcAFAAqABcAFAAVACoAGQAlABMAFgAoACcALQAMAAsAGwARABoACgASAA0AEgAtAAsAFwAOACsAKwAPABcADwAdABUAGwAeABEAIAAeABwACgAfABIAHwAtABIAIgAVAB0AIAAjAB4AHgAjABEAIwAaABAAIwAhABoAIAAkACMAKQAqABUAFQAiACkAMwAhACMAIwAkADMAGAAlACQAJQAZACYAJgAZACcAJAAlADsAOwAlACYANAAmACcANAAnACgANQAbABoAHQAPACsAGgA2ADUALAAKABwALAAfAAoALQAOAAwADgAvACsAHgAbAC4ALAAcAC4AHAAeAC4ALQAvAA4AMAAiAB0AIQA2ABoAHwA5AC0AIQAxADYAMgAiADAAMgApACIAPAApADIAOgAxACEAOgAhADMARAAzACQAOwBEACQARQA0ACgARQAoACoAKgApADwASQA6ADMARQAqAEcARwAqADwALwA/ACsAHQArAD8ANQA3ABsAGwA3AC4ALAA4AB8APQAtADkAPQAvAC0AMAAdAD8AMQBAADYALwA9AD4ALwA+AD8AMwBEAEkAJgBGADsASwAmADQAUAA1ADYANwA1AFAALgA4ACwANgBAAFAAUABBADcANwBBAC4AQgAfADgAOQAfAEIAQwAyADAAMQBRAEAAQwA8ADIAOgBRADEAOwBKAEQASgBJAEQARgBKADsAJgBLAEYANABHAEsARQBHADQASABHADwATABJAEoASwBHAE8AOgBJAFIAUgBJAEwATQBLAE8ATwBHAE4AYgBSAEwATQBPAGQAVgA9ADkAPgBXAD8AQwAwAD8AOQBCAFYAPQBWAD4AQwBIADwAUQA6AF8AUwBKAEYASwBTAEYATgBHAEgAXwA6AFIASgBTAEwATQBTAEsAUwBiAEwATwBlAGQATgBlAE8AYwBiAFMAVABQAEAAVABBAFAAVQAuAEEAVQA4AC4AVQBCADgAVwBDAD8AUQBmAEAAQABmAFQAQQBUAFUAVQBoAEIAQgBoAFYAPgBWAFcAVwBbAEMASABbAFgASABDAFsAXgBYAFwAWQBIAFgAWQBYAGAAYABYAF4AWQBOAEgAbgBfAFIATQBwAFMAbwBuAFIAUgBiAG8ATQBkAHAAcQBkAGUAcwBVAFQAVgBaAFcAZgBRAF0AWABbAFwAXgBtAGAAXwBdAFEAYABtAGEAYQBZAGAAdwBOAFkAYQB3AFkAXwBuAHUAdwBlAE4AUwBwAGMAbwBiAGMAcABkAHEAVABmAGcAZwBzAFQAaABVAGsAVgBoAHoAegBaAFYAWwBXAFoAWwBaAGoAagBpAFsAWwBpAFwAbABeAFwAbABtAF4AXwCAAF0AdQCAAF8AfABuAG8AcQBlAH0AfgBjAHAAfgBwAHEAcgBnAGYAVQBzAGsAagB0AGkAbABcAGkAcgBmAF0AawB6AGgAgAByAF0AbAB2AG0AbQB2AGEAdwBhAIMAlwB1AG4AbgB8AJcAdwB9AGUAYwB+AG8AcQCOAH4AcgB4AGcAeABzAGcAWgB6AHkAeQBqAFoAeQB/AGoAagB/AHQAewBpAHQAewBsAGkAewB2AGwAgAB1AIUAYQB2AIIAdQCRAIUAggCDAGEAlwCRAHUAgwB9AHcAjQB8AG8AjQBvAH4AfQCOAHEAcwB4AIkAcwCJAGsAgACIAHIAigB7AHQAgQB2AHsAggB2AIEAkwB9AIMAjQCXAHwAkwCOAH0AmACNAH4AmAB+AI4AhAB/AHkAiACGAHIAhgB4AHIAfwCKAHQAhQCIAIAAgQB7AIoAiwCCAIEAggCLAIMAhgCJAHgAhwCJAIYAiQB6AGsAhAB5AHoAhAB6AIkAigB/AIQAkACBAIoAgQCQAIsAkQCWAIUAgwCLAIwAkwCDAIwAjACUAJMAoACNAJgAlACOAJMAjwCKAIQAjwCQAIoAhQCWAIgAiwCQAJIAkgCMAIsAmgCXAI0AowCXAJoAmgCNAKAAjgCUAJgAhwCGAKIAhACVAI8AkQCdAJYAlwCdAJEAnQCXAKMAnwCUAIwAoACYAKYAhwCiAJUAiQCHAJUAiQCVAIQAjwCVAJkAlgCbAIgAmwCGAIgAkACPAJkAnACSAJAAnACeAJIAngCMAJIAmACUAKYAngCfAIwAnwCeAKsApwCUAJ8AoQCiAIYAnACQAJkAmwChAIYAnQCbAJYAqgCeAJwApQCjAJoApACaAKAApAClAJoAoACmAKQAlACnAKYArQCVAKIAqQCVAK0AlQCpAJkAqQCcAJkAqQCuAJwAnACuAKoAqgCrAJ4AowCyAJ0AsgCjALMAqwCnAJ8ApQCzAKMAogCoAK0AoQCoAKIAqwCqALEApwCrAKwApgCnAKwAtQClAKQAtQCkAKYAsAC1AKYAsACmAKwAnQC6AJsAqgCuALEAsgC6AJ0AswClALQArACrAK8AtQC0AKUAsACsALYArQCoAL0AqQCtALcAoQC4AKgAugC4AJsAuAChAJsAsQCvAKsAtgC1ALAAqAC4AL0AtwC5AKkAuQCuAKkAsQCuALkAsgC7ALoAsgCzALsAswC0ALsArwC8AKwAwAC7ALQAvAC2AKwAtQDAALQAtgDAALUAvQC3AK0AuAC6AL8AwwCxALkAuwC/ALoAsQDDAK8ArwDDALwAvgC2ALwAwAC2AL4AvQC4AL8AuwDEAL8AvADDAL4AwADEALsAvQDBALcAuQC3AMEAvwDCAL0AwQC9AMIAwQDDALkAxADCAL8AxAC+AMEAvgDDAMEAxADAAL4AxADBAMIAyQDMAMUAxwDFAMYAyQDFAMcAzQDMAMkAzgDJAMcAzgDHAMoAxwDIAMoAyQDOAM0AzADLAMUAxgDIAMcAxgDQAMgAygDPAM4A1gDNAM4A1gDOAM8A1ADLAMwA0ADaAMgAzADZANQAzQDZAMwAyADaAMoA0QDZAM0AygDaANIA1gDRAM0A0gDPAMoAzwDTANYA0wDPANIA2ADQAMYA1QDSANoAxgDFANcAxgDXANgA2ADeANAA2gDQAN4A0QDmANkA5gDRAN8A0QDWAN8A4ADfANYA4ADWANMA0wDSANwAxQDLAPAAxQDwANcA0gDVANsA3ADgANMA3ADSANsA1wDwAOEAywDdAPAA1ADdAMsA4wDdANQA1ADZAOMA1QDaAOUA3ADbAOgA2ADXAOIA5QDaAN4A2QDsAOMA2QDmAOwA5gDfAPUA4ADnAN8A4ADpAOcA3ADpAOAA6QDcAOgA1wDhAO4A1wDuAOIA3QDzAPAA4gDqAOQA4gDkANgA5ADeANgA5QDeAOQA8QDbANUA6ADbAPYA9gDbAPEA/gDzAN0A/gDdAOMA5QDkAOsA7ADmAPUA5QDxANUA9QDfAAUB5wAFAd8A+wDpAOgA7gDhAO0A8wDyAPAA8ADyAOEA4gDuAO8A6gD3AOQA+AD+AOMA5AD3AOsA4wDsAPgA+wDoAPYA+gDpAPsA6QD6AOcA7QDhAPIA7wDqAOIA5QDrAPQA9ADxAOUABQHnAPoA7QDvAO4A/gDyAPMA+QDrAPcA6wD5APQAGgHsAPUA9QAFARoB9gDxAPQAAQHtAPIA/QDvAPwA6gDvAP0A/QADAeoAAwH/AOoA6gD/APcAAAH3AP8A+AAKAf4AAAH5APcA7AAaAfgA+wD2AAQBBAH2APQA+gAbARIBEgEFAfoA+gD7ABMBAQHyAAIB7wDtAPwA/gACAfIAEQH+AAoB+QAAAQQBBAH0APkAGgEFASUBBgH9APwABwH8AO0A/AAHAQYBCAEDAf0ACAEJAQsBCAELAQMB/gARAQIBAwELAf8ACwEAAf8AGQEAAQsBGQEEAQAB+AAaAQoBEgElAQUBEwH7AAQBGwH6ABMBDQEBAQwBDgH9AAYBAgEMAQEBDQEHAQEBDgEPAf0AEAEMAQIBBwHtAAEBCAH9AA8BAgERARABGgE2AQoBHwETAQQBBwEUAQYBFAEOAQYBCAEWARUBCAEPARYBCAEVAQkBFQEXAQkBGAEJARcBGAELAQkBEQEcARABGQELARgBCgEcAREBBAEZAR4BHwEEAR4BLgElARIBEgEbAS4BGwETAR8BKwEdARkBGAErARkBHQEeARkBNgEcAQoBJQE2ARoBHwEeAS8BOAEbASwBLgEbATgBLAEbAR8BMgEgAQwBDAEgAQ0BIAEmAQ0BDQEmAQcBBwEmARQBFAEoAQ4BKAEqAQ4BDwEOASoBDwEqASIBFgEhARUBFQEhARcBDAEQATIBMgEQATwBDwEjARYBIgEjAQ8BFgEjASEBIQEkARcBGAEXASQBGAEkASsBHAE8ARABHAFBATwBQQEcATYBHgEtAS8BNAE4ASwBJgEgATMBKAEUAScBKgEoASkBJAEhASMBIwErASQBIwEdASsBHQEtAR4BNwE2ASUBNAEsATUBLgFFASUBRQE3ASUBLgE4AUUBHwFEASwBLwFEAR8BIAEyAToBIAE6ATMBJgEzAUgBSAEnASYBJwEwASgBKgEpATEBIgEqATEBJwEUASYBPQEjASIBUQEjAT0BTAE8AUEBIwFRAR0BNQFNATQBLQEdAVEBQQE2ATcBRQE4ATQBRAE1ASwBRAEvAS0BKQE7ATEBMgE5AToBKAEwASkBMQE7ASIBOwFJASIBTAFBAU4BQgE/AT4BQAFNATUBQAE1AUMBQAFDAVIBQQFCAU4BQgE0AU0BQgFNAT8BUgFDAVABUAEtAVEBRQE0AUIBQwE1AUQBQwEtAVABNwFCAUEBQgE3AUUBQwFEAS0BUwE6ATkBOgFTAUYBRgFHAToBOwFUAUkBOgFHATMBMwFHAUgBSAFaAScBKQEwAVgBMgFKATkBSwEiAUkBPAFKATIBSwE9ASIBPAFMAUoBPgF0AU4BPgFcAXQBQAFlAU0BPgE/AVwBXAE/AU0BQAFSAU8BUAFPAVIBTgFCAT4BVAE7AWEBVAFZAUkBVQFTATkBSAFHAWkBSAFpAVYBSAFWAVoBMAFaAVcBMAFXAVgBSwFJAVkBJwFaATABKQFYAWEBKQFhATsBSgFVATkBZwE9AUsBSgFMAWQBTAFbAWQBTQFlAVwBTwF1AWYBcwF1AU8BUQFnAVABPQFnAVEBTgFbAUwBWwFOAXQBZQFAAWYBZgFAAU8BUAFzAU8BUwFdAUYBWgFWAV4BWAFXAWwBWAFsAWEBXwFUAWEBVAFiAVkBXwFiAVQBVQFdAVMBVQFvAV0BRgFgAUcBRgFdAWABRwFgAWkBYgFLAVkBbwFVAWMBZwFLAWIBSgFkAVUBYwFVAWQBWwF0AWMBYwFkAVsBdAFcAXoBXAF2AXoBXAFlAXYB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7wp+ANTxigDS+IoA7+d7AOP/fAAP4HoA/euDABX/fQAO1okAOtxrAA/5ggAk5HYABu+CAC8TdAAu54wAMf51AP8FgQApDXcASOJkAAr+gQBS3FoAQABuADLpcgBA65QAcugzAE34mwBW+6IAXQVXAC8BigB38dcAd/fUAHnyIwBz+8sAd/QrAE/wngBu+j4Aa/BDAH/+9gB+9g8AevjdAFnoqQBXAKMAaQVIAHjw2QB97AsAdATMAH/++wB9ARgAABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HABCuBwAQrgcAEK4HDg8ACw4PAAsOAA8LDgAPCw4PAAsODwALDw4ACw8OAAsPDgALDw4ACw8OAAsODwALDg8ACw4PAAsOAA8LDw4ACw8OAAsPDgALDw4ACw4PAAsODwALDg8ACw4ADwsOAA8LDw4ACw4PAAsODwALDgAPCw8OAAsPDgALDw4ACw8OAAsODwALDg8ACw4ADwsPDgALDg8ACw4PAAsPDgALDg8ACw4PAAsOAA8LDg8ACw4ADwsPDgALDw4ACw8OAAsOAA8LDgAPCw8OAAsPDgALDg8ACw4PAAsOAA8LDw4ACw8OAAsPDgALDg8LAA4PAAsPDgALDw4LAA8OCwAODwALDgAPCw4ADwsPDgALDw4LAA8OCwAODwALDg8LAA4PAAsODwALDw4LAA4PCwAOAAsPDgALDw4LAA8ODwsADgsADw4ADwsOAAsPAA4LDwAOCw8ACw4MCw4MAAsOAAwLDgAMCwAODAALDgwLDA4ACwwADgsADgwMCw4ADAsOAAwLDgAMCw4ACwwOAAsMDgALDAAOCwAMDgwLAA4MCwAODAsADgwLAA4LDAAOCwwADgsMAA4LAAwODAsADgwLAA4MCwAOCwwADgsADA4MCwAODAsADgsMAA4MCwAOCwwADgsMAA4LAAwOCwAMDgwLAA4MCwAODAsADgsMAA4MCwAOCwwADgsMAA4MCwAODAsADgwLAA4MCwAOCwwADgsMAA4LDAAOCwAMDgsADA4LAAwODAsADgwLAA4MCwAOCwwADgsMAA4MCwAODAsADgwLAA4MCwAOCwwADgsADA4MCwAODAsADgwLAA4MCwAODAsADgsMAA4LDAAOCwwADgwLAA4LDAAOCwwADgsMAA4LAAwOCwAMDgsMAA4LDAAOCwAMDgsMAA4LAAwO/AIBAPsEAAD8AgEA+wMBAOUaAAD6BQAA/wAAAO0SAADuEQAAiHcAAIB/AACBfgAA4xwAAPoDAgD8AgEA/wAAAP8AAADvEAAAgH8AANskAAD4BwAA5BsAAPwCAQD5BQEA7RIAAIJ9AAD4BgEA9wcBAP8AAADvEAAAhXoAAI9wAADSLQAA+wICAPcIAAD/AAAAh3gAAOMcAACCfQAA9wcBAOQbAAD7AwEA+QUBAPEOAAD/AAAA6xQAAPAPAAD6AwIA+QUBAIJ9AACFegAAyjUAAPYJAADxDQEA/wAAAP8AAADsEwAAh3gAAOIdAAD/AAAA8A8AAIp1AADnGAAA+QQCAN4hAAD/AAAA8A8AAIh3AADQLwAA2SYAAPgGAQD5BAEBg3wAAOEeAACyTQAA9gYCAfIJAgL3BAMB9QQEAvcGAQGKcwIAvz4CAIxtBgDHNgIA8gkCAvQFBALxCAQC9wUCAYpwBQD3BwEA+gQBAJ1hAQDrFAAAhHsAAIJ9AACCfQAA4B8AAOIdAAD6BAEA9gcBAesUAAD/AAAA8Q4AAI9wAACEewAA5BsAAPoEAQDyDAEA/wAAAP8AAAD/AAAA9wcBAPoDAgDvEAAAhXoAAMs0AACAfwAA9gkAAPgGAQD6BAEA9QkBAP8AAADsEwAA/wAAAOMcAADwDwAA+AYBAOIdAAD/AAAA/wAAAOwTAACEewAAzDMAAIt0AAD3CAAA+gMCAPkFAQD3BwEA7hEAAIN8AACOcQAA4R4AAPkFAQD/AAAA/wAAAOwTAACDfAAAgX4AAPwCAQD/AAAA8A8AAPINAACBfgAAgH8AANQrAADjHAAA+gQBAIB/AADlGgAA3iEAAPgHAAD8AgEA+wMBAPwDAAD7BAAA/AIBAP0BAQD8AgEAAgAAAAEAAgABAAMADgAAAAIAAQATAAQAAAATAAEABQADAAEADgAWAAAACgAHAAgAEgAHAAoACgAIAAkACwAKAAkADAAKAAsABAATABIACgAEABIABAAKAAwABAAMAAEADAAFAAEAEwAAABQAAAAWABQADQADAAUAAwANABcAIwAGABgACAAGAA8ACAAPABAABgAHABgACAAQABEABwAGAAgACAARAAkAHgAYABIABwASABgAHgASABMABQAMABUAFQANAAUAFAAWACEACQAZAAsAEwAgAB4AGQAMAAsADAAZABUAEwAUACAAIQAgABQADQAVABoAGwAXAA0AIQAWACIAHAARABAAGAAtACMAEQAcAB0AHwARAB0AHgAtABgACQARAB8AGQAJAB8AIAAmAB4AJQAaABUAIAAhACcAGgAwAA0ADQAwABsAIQAiACsALQAeACYAJAAZAB8AIAAzACYAGQAlABUAJAAlABkAMwAgACcAJwAhACkAIQArACkALQAsACMAJgAzADEAKAAqACUAJQAqABoAJwApADQAKgAwABoALgAdABwALgAfAB0AMQAtACYAKAAlACQAJwA0ADMAKQA/ADQALwAwACoALQA2ACwALgAcADcALQA4ADYALgAyAB8AMQA4AC0AMgAkAB8ANQAwAC8AQAA/ACkAOQAkADIAMwBEADEAOQA6ACQAOgAoACQANABEADMAKgAoADoAOgAvACoAPwBGADQAOwA8ADcANgBCAEEAPAAuADcANgA4AEIAPAA9AC4AQgA4AEMALgA9ADIAMQBDADgAMgA9ADkAQwAxAEQAOgA5AD4ANABGAEQAQQBCADsAQgA8ADsAQgBDADwAPABDAEgAPABIAD0ARABFAEMARgBFAEQARwA6AD4ARwAvADoAPwBPAEYALwBHAEsALwBLADUATwA/AEoAQABKAD8ASAA5AD0AQwBJAEgAQwBFAEkASABJAD4ASAA+ADkARQBNAEkARgBNAEUARwA+AEkATQBGAE4ATABHAEkASQBNAEwATABLAEcATwBOAEYATwBQAE4ATQBSAEwATgBSAE0ATABRAEsATABSAFEAUABSAE4AWABVAFQAWABUAFYAWABWAFMAWwBVAFgAVgBXAFMAVABZAGAAVABgAGEAYQBaAFYAYQBWAFQAVQBZAFQAagBZAFUAVgBaAFcAYwBqAFUAWwBjAFUAXwBcAF4AXQBfAGAAYQBfAF4AYABfAGEAWQBzAGAAagBzAFkAVwBaAGIAYgBrAFcAbQBsAGQAXABsAGUAXABkAGwAZABcAF8AXwBdAGQAXgBcAGYAZgBnAF4AaABeAGcAYABzAF0AaQBhAF4AXgBoAGkAagBvAHMAaQBaAGEAaQBiAFoAagB3AG8AYwB3AGoAbgBcAGUAXABuAGYAXQByAGQAcgBdAHMAcABrAGIAeQBtAHoAZAB6AG0AcQBmAG4AZAByAHoAcQBnAGYAdABnAHEAdABoAGcAfABpAGgAaAB0AHwAdQBzAG8AfABiAGkAdgBiAHwAdwB1AG8AdgBwAGIAeABrAHAAewBxAG4AegByAIsAiwByAIQAcwCEAHIAhABzAHUAfgCEAHUAdwB+AHUAiAB+AHcAeQB6AIAAfQBxAHsAegCCAIAAfQB0AHEAegCLAIIAfwB8AHQAfAB/AHYAfQB7AIEAfQCDAHQAhQB0AIMAhQB/AHQAhgCEAH4AdgB/AI4AcAB2AI4AhwBwAI4AiACUAH4AiQBwAIcAiQB4AHAAggCPAIAAggCRAI8AigB9AIEAgwB9AIoAiwCRAIIAhACaAIsAfwCFAI0AhACGAJoAlACGAH4AgwCKAIwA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M4OuBzODrgczg64HM4OuB0aIrgeIia4Ha4yuB7icrgdmnq4HM4OuBzODrgczg64HVYuuB8yHrgcgk64HZp6uB1aKrgcHna4HZp6uB0mHrgfqk64HlY6uB2aergdmnq4HN5GuBzODrgdYhq4HhYauB/2QrgcIk64HOoyuB2aergdmnq4HZp6uBzODrgczg64HzYeuBwmTrgdmnq4HZp6uBzODrgczg64HM4OuBzODrgczg64HvoSuBzODrgdmnq4HZp6uBzODrgczg64HM4OuBzODrgczg64HM4OuB7mLrgehla4H/4euBzODrgczg64HM4OuBzODrgfUg64HZp6uBzODrge/kK4HM4OuB2aergdmnq4HZp6uBzODrgczg64He4WuB2aergczg64HM4OuBzODrgczg64HM4OuBzKVrgdmnq4HM4OuBzODrgczg64HM4OuBzODrgd7i64HLYquB2aergczg64HM4OuBzODrgczg64HM4OuB3KKrgf1nK4HZp6uB2aergczg64HM4OuBzODrgczg64HM4OuB5yFrgcCla4HZp6uBzODrgczg64HM4OuBzODrgczg64H8oeuB+SMrgeTl64HZp6uB/abrgdmnq4HH4WuB0qFrgdciK4HGpKuB9GRrgeina4HZp6uB2aergd9i64Hu46uB1OVrgdmnq4HDxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIAEA8CAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIAEA8CABAPAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACABAPAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACABAPAgAPEAIADxACAA8QAgAQDwIADxACAA8QAgAPEAIADxACAA8QAgAPEAIAEA8CABAPAgAQDwIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAPEAIADxACAA8QAgAMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQ0MAAEMDQABDQwAAQwNAAEMDQABDA0AAQwNAAEMDQABDQwAAQwNAAENDAABDA0AAQwNAAEMDQABDQwAAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQ0MAAEMDQABDA0AAQ0MAAEMDQABDA0AAQwNAAENDAABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAEMDQABDA0AAQwNAAH/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAArlEAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACDfAAAsE8AAKRbAAD/AAAA/wAAAP0CAAD/AAAA/wAAAP8AAAD/AAAA/wAAAK1SAADbJAAAgn0AAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACAfwAAq1QAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAIB/AACKdQAA5xgAAK9QAAD/AAAArlEAANkmAAD/AAAA/wAAAP8AAAD/AAAA/wAAAIJ9AAC2SQAA1ygAAJVqAAD/AAAA/wAAAP8AAACDfAAA/wAAAKRbAACvUAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAr1AAALRLAADwDwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACyTQAAtkkAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAACFegAAh3gAAKVaAACRbgAA/wAAAP8AAAD/AAAA/wAAAP8AAADuEQAAtEsAAJZpAAD/AAAA/wAAAP8AAADVKgAA/wAAAP8AAAD/AAAA/wAAAP8AAAB/gAAApFsAAP8AAAD/AAAA+gUAALJNAAD/AAAAq1QAAP8AAAD/AAAA/wAAALtEAACEewAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAhHsAAIl2AAChXgAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAAsk0AALJNAACwTwAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAAAAAgAVAAEAAAAEAAEAAwACAAEAAgAAAAUAAQAEAAQADgAFAA8AAwABAAUABwABAAUABgAHAAUADgAGAAcADwABABAADwAIAAgADwAHAAgABwAJAAkABwAGABUACgAMAAAAFQAMAAQADAAYAAIACwAVAAAADAAEAAIAGQALAAQAGAANAA4ABAANAA0AGwAOAAIAAwAZAAMAGgAZAA8AGgADACMAGgAPAAYADgARACMADwAQAAgAJQAQACUACAAcABwACAAJABwACQAGABwABgARAAoAFAASAAsAEwAUABUACwAUABUAFAAKAAwACgAXABgADAAXABYAEwALABcADQAYABYACwAgABkAIAALABkAIQAgACEAGQAaACYAEQAbABsAEQAOABAAJQAjAC4AHAARAC4AEQAmABQAJwASABMAHQAnABMAJwAUAB4ACgASAB4AHwAKAB8AFwAKABcAHwAiABMAIAAdABYAIAATACIADQAXACIAGwANACsAIQAaACsAGgAtAC0AGgAjACMAJAAtACMAJQAkADoAJQAcADIAMAAdAB0AMAAnACgAHwAeAB0AKQAyACAAKQAdACIAHwAoACEAKQAgACkAIQAqACIALAAbACEAKwAqACwAJgAbACYALABBACUAOAAkADoAOAAlAC4AJgBBAB4AMQA1ACgAHgA1ACgANQAzACIAKAAzACkAKgA2ACwAIgAzACoANwA2ACsANwAqAC0ANwArAC0ASwA3ACQASwAtAEsAJAA4ADQAMAAyAC8AMAA0ADIAKQA0ACkAPwA0ADYAPwApADkALAAzAEEALAA5AC4AXwAcADUAMQA9AD0APgA1ADUAPgBAAEAAMwA1ADYAQwA/AEkAMwBAADcASAA2ADcASgBIADkAMwBJAEsASgA3AE0AOAA6AE4AXwAuAEEATgAuAC8ARQA7ADQARQAvADQAQwBFAD8AQwA0ADYARwBDAEcANgBIADgATQBLAE0AOgAcAF8ATQAcADkATgBBADwAQgBEAEQAPQA8AEUATwA7ADsATwBCAEQAPgA9AD4ARABRAFEAQAA+AEAAUQBGAEUAQwBSAFIAQwBTAEcAUwBDAFUAQABGAFUASQBAADkASQBVAFcASgBLAEwAOQBVAE0AVwBLAFgAVwBNAFAAQgBPAEIAUABEAFsAUQBEAEUAUgBPAFsARgBRAEYAWwBWAEcAVABTAFYAVQBGAEgAVABHAEgAXgBUAEoAXgBIAEoAVwBeAFUAVgBMAEwATgA5AFkARABQAFkAWwBEAE8AWgBQAFoAWQBQAE8AUgBaAFMAWgBSAFoAUwBdAFwAVgBbAFQAXQBTAFQAXgBdAGEAXgBXAGEAVwBYAGIAYQBYAE0AYgBYAF8AYgBNAF8ATgBMAGMAWQBaAF0AYwBaAFkAYABbAFsAYABcAGMAZQBZAFkAZQBgAF4AZABdAF0AZABjAFwAZwBWAGEAZABeAGcATABWAGIAZgBhAGYAYgBfAGcAZgBfAGcAXwBMAGMAZABlAGAAZQBcAGUAZwBcAGQAZgBlAGQAYQBmAGUAZgBnAG0AaABxAGsAcgBpAGsAagByAGwAagBrAGgAawBuAG0AbABrAG0AawBoAHAAaABuAG8AbABtAHUAbABvAHEAaABwAG8AbQBxAHYAbwBxAHYAcQBwAHoAagB9AGoAegB8AGoAfAByAGkAcwBrAGsAcwBuAG4AcwB0AHUAfQBqAHUAagBsAHAAbgB0AHQAgABwAG8AfwB1AJkAfwBvAHYAmQBvAHcAdgBwAHcAcACAAHkAeACBAIMAeAB8AHwAeAByAHIAeAB5AGkAcgB5AGkAeQB7AHoAgwB8AHMAaQB7AHMAewB+AHQAcwB+AHUAhwB9AIcAdQCIAHUAfwCIAIMAgQB4AHkAgQCCAHkAggCEAIQAewB5AIUAiwCDAHoAhQCDAH4AewCEAIQAhgB+AHoAfQCFAIYAiQB+AI4AhQB9AIkAdAB+AH0AhwCOAIkAgAB0AIAAiQCPAIgAfwCTAJkAkwB/AIAAjwB3AIMAlgCBAIoAhACCAJYAgwCLAIUAjQCLAIwAhgCEAI0AhQCOAI4AhwCRAIgAkQCHAJEAiACTAJkAlACTAIQAigCQAIsAlwCWAIwAhACQAIsAjQCXAJIAjACQAJIAhgCMAI0AnACXAI0AjgCYAJIAiQCGAJEAmACOAJUAiQCSAJUAjwCJAHcAmQB2AKAAdwCPAI8AlQCgAJAAigCaAJsAlwCcAJgAnACNAJEAnwCYAJMAnwCRAJMAqACfAJMAlACoALkAlACZAKAAsAB3AKIAlgCXAJsAogCXAJoAnQCQAJsAnACtAJIAkACdAJ4AkgCdAJwAowCtAKUAowCcAKcAkgCeAJgApQCcAJgApgClAJ8ApgCYAJUAkgCnAKAAlQCnAJ0ApACeAJ4ApACnAJ8AuACmAJ8ArwC4AJ8AqACvAKgAwgCvAMIAqACUALkAwgCUALkAmQB3AMQAuQB3AJsAtACiALQAqgCiAJoAoQCrAKsAnQCaAJ0AqwCsAKwApACdAK0AtACbALUAtACtAKMAtQCtAKUAtQCjALcAtQClAK4ApwCkAKYAwAClALcApQDAALgAwACmALEApwCuAKAApwCxALAAxAB3ALAAoACxALIAqgC0AKkAqgCyALMAqQCyAKkAswChALMAqwChALIAtAC8AKwAqwC2ALwAtAC1ALYApACsALwAtQC9AL0AtQC+ALcAvgC1AKQAtgCuAMAAuADBALgArwDBAMIAwQCvALEAxACwALIAugCzALoAuwCzALMAuwCrALIAvAC6ALsAtgCrAL8AtgC7ALcAxwC+AL8ArgC2AMcAtwDAAMcAwADIAK4AvwDDAMgAwADBAMMAsQCuAMoAwQDCAMwAygDCAMMAywCxALkAzADCAMQAzAC5AMsAxACxAMUAugC8ALsAugDFAMUAxgC7AMUAvQC+AL0AxQC8AMYAvwC7AL4AxwDFAMkAvwDGAMkAwwC/AMgAwQDKAMkAywDDAMwA0ADKANAAzADEANAAxADLAM0AxQDHAM0AzgDFAMUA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ePbZAH7y/wB+Bg8AdTD2AGZLAAByKiMAczLuAH3p+AD/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgf/r64H/6+uB/+vrgcQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CAA8QAgAQDwIAEA8CABAPAgAQDwIADxACAA8QAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CAA8QAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIADxACAA8QAgAPEAIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIADxACABAPAgAPEAIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CAA8QAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAPEAIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIADxACAA8QAgAPEAIADxACABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAQDwIAEA8CABAPAgAPEAIADxACAA8QAgAQDwIAEA8CAA8QAgANDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDA0AAQwNAAEMDQABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDA0AAQwNAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAEMDQABDA0AAQwNAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDA0AAQ0MAAEMDQABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAEMDQABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDA0AAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQwNAAEMDQABDA0AAQwNAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQwNAAENDAABDA0AAQ0MAAENDAABDQwAAQ0MAAENDAABDQwAAQ0MAAENDAABDA0AAQ0MAAH/AAAA/wAAAP8AAAD/AAAAjHMAAP8AAADwDwAA/wAAAP8AAAD/AAAAmGcAAP8AAACAfwAAgH8AAJBvAAD/AAAA/wAAAP8AAADkGwAA/wAAAIJ9AAD/AAAA/wAAAKpVAADJNgAA9QoAAPkGAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD9AgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACEewAA5RoAAP8AAACAfwAAgH8AAIB/AAD/AAAA+AcAAP8AAAD6BQAA/wAAAP8AAAD/AAAA/wAAAP8AAACRbgAA/wAAAP8AAAD/AAAAq1QAAMU6AAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAACAfwAA/wAAAP8AAAD/AAAAgH8AAPwDAAD/AAAA/wAAAP8AAAD/AAAA4R4AAP8AAAD/AAAA/wAAAP8AAAD+AQAA/wAAAP8AAACxTgAA2yQAAP8AAAD/AAAAgH8AAP8AAAD8AwAA+QYAAP8AAAD/AAAA+wQAAIB/AAChXgAA6BcAAP8AAAD/AAAAiHcAAIB/AACAfwAA/wAAAPYJAACzTAAA9gkAAPoFAACAfwAAmmUAAPAPAACbZAAA6hUAAPMMAACMcwAA/wAAAP8AAAD/AAAA/wAAAIB/AAD5BgAAl2gAAPYJAAD6BQAAj3AAAIB/AAD/AAAA/wAAAP8AAAD/AAAAsU4AAP8AAAD/AAAAgH8AAP8AAAD/AAAAgH8AAOQbAAD/AAAA/wAAAP8AAACAfwAAgH8AAP0CAAD5BgAA/wAAAPsEAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/gEAAP8AAAD/AAAA/wAAAP8AAAD/AAAArVIAAMQ7AAD+AQAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAgH8AAI9wAAD/AAAAgH8AAP8AAAD5BgAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA4xwAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAsE8AAMg3AAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAAgH8AAP8AAAD/AAAA/wAAAPkGAAD+AQAA/wAAAPoFAAD/AAAA/wAAAP8AAAD/AAAAinUAAPsEAAD/AAAAgH8AAOcYAACAfwAA/wAAAK9QAACNcgAA9QoAAP8AAAD/AAAAgH8AAJBvAADxDgAA/wAAAP8AAAD/AAAA9wgAAP8AAAABAAIAAAAFAAIAAQAIAAMAAAACABEACAACAAgAAAALABEAAgABAAcABQAFAAsAAgAOAAQABgAUAA0ABAADAAgACQAAAAMAJQAGABEACwAAACUAAQAlABMAAQAEAAwACgAEAAoABgANAAwABAABABMABwAFABUACwAzAA4ABgAGAAsAMwAzAAsAFQAOADMAFwAOABQABAAZABQADgAZAA4AGgAOABcAGgAPABAACAAQAAkACAARAA8ACAASAA8AEQAGAAoAEgAGABIAEQANAEAADAAUAEAADQBBAEAAFAAFABYAFQAWAAUABwAXABgAGgAdABwAGwAfAB4AGwAfABsAHAAhACAAHgAhAB4AHwAiACAAIQAbABAAHQAQACMAHQAQAA8AIwAQABsACQAJABsAHgAJAB4AIAAiACQAIAAkAAkAIAAxAAcAEwAxABYABwAWADIAFQAzABUAMgAYABcAMwAUAE8AQQBFABoAGABPABQAQwAZAEMAFAAmAEMAGQAaACYAGQApACgAJwAcAB0AJwAoABwAJwA4ABwAKAAcADgAHwAfADgAIQArACoAIgAhACsAIgA4ACsAIQAsACoAKwAnACMAKQAjAC4AKQAjAA8ALgAjACcAHQAqACQAIgAsAC8AKgAvACQAKgAvAAkAJAAvADAACQAJADAAAwAMADwACgAKAD0AEgA8AD0ACgAtABIAPQASAC0ADwAwACUAAwAMAEAAPwA0ADMAMgA0ABgAMwAmAFEAQwA3ADYANQAoACkANQA2ACgANQA4ACgANgA6ADkALAArADoALAA4ADoAKwA7ADkAOgA1AC4ANwAuAC0ANwAuAA8ALQAuADUAKQA5AC8ALAA7AD4AOQA+AC8AOQA+ADAALwA8AAwAPwBmABMAJQAxABMAZgBCABYAMQAyABYAQgA0AFAAGABzAEMAUQBEACYAGgBEABoARQBHAEYANgBHADYANwBGADgANgBIAEoASQA6AEgASQA4AEgAOgBJADsAOgBLAD0APAA9AFsALQA3AC0ARwBHAC0ATABKAE0ASQBJAE0AOwBNAD4AOwBNAGoAPgA+AGoAMAA8AD8AWgAlADAATgBOAGYAJQBAAF4APwBBAF4AQAA0ADIAaQBPAF4AQQBPAEMAcwBFABgAUABHAFIARgBGAFIAUwBUAEYAUwA4AEYAVABUAFUAOABVAFYAOABWAFcAOABXAFkAWABIAFcAWAA4AFcASABYAEoASABaAEsAPAAtAFsATABHAEwAUgBMAFwAUgBMAFsAXABSAFwAUwBZAF0AWABYAF0ASgBdAE0ASgBdAGoATQB9AFoAPwA/AF4AfQBnAEIAMQBsAF4ATwBzAGwATwBfAEUAUABzAFEAdABfAEQARQBTAGAAVABhAFUAVABhAFQAYABiAFYAVQBiAFUAYQBjAFcAVgBjAFYAYgBjAFkAVwBLAGQAPQA9AGQAWwBTAFwAYABcAFsAYABgAFsAYQBhAFsAYgBiAFsAYwBjAFsAZQBjAGUAWQBlAF0AWQBlAGoAXQBqAE4AMAAxAGYAZwBoADIAQgBoAGkAMgBpAFAANABbAGoAZQBqAGsATgBrAGYATgBeAHAAfQBnAGgAQgBsAHAAXgBQAGkAbQB2AFAAbQBQAHYAXwB2AEQAXwBbAG4AagBkAG8AWwBbAG8AbgB7AGYAawB+AH0AcAB7AGcAZgBnAHsAaABoAHEAcgByAGkAaABtAGkAcgBwAGwAgQBsAIIAgQBzAIIAbAB0AIIAcwBEAHYAdQB3AEsAWgB4AEsAdwBkAEsAeAB3AFoAfQBkAHgAeQBkAHkAbwBuAHoAagB6AGsAagB6AHsAawBxAGgAfwB/AGgAewCBAH4AcAB2AG0AfAB1AIMAdAB0AIMAggB1AHYAgwBvAHoAbgB3AH0AfgB5AIAAbwBvAIAAcQBvAHEAegB6AHEAfwB6AH8AewCAAHIAcQB8AG0AgACAAG0AcgCGAIEAggCDAHYAfACDAIYAggCAAHkAeACEAHcAfgB4AIUAgACFAHwAgACBAIQAfgCBAIYAhACGAHwAhQCGAIMAfAB3AIQAeAB4AIQAhQCEAIYAhQCgAIcAlQCKAJUAhwCKAIcAiACKAIgAiQCPAJUAigCRAIoAiQCaAI8AigCSAJoAigCSAIoAkwCKAJEAkwCOAIgAjACOAIsAlwCXAIsAjQCJAIgAjgCPAKUAlQCmAKUAjwCJAJAAkQCPAJoApgCUAIcAoAChAIcAlACIAIcAoQCMAIgAoQCOAIwAiwCYAJcAjQCYAI0AlgCWAJ4AmACZAI4AlwCOAJkAiQCZAJcAmACQAIkAmQCaALsApgC7AJoAqACSAKgAmgCbAKgAkgCTAJsAkgCcAIsAjACcAKMAiwCjAI0AiwChAJwAjACVAJ0AoACVAKUAnQCfAJgAngCYAJ8AmQCZAKcAkACnAJEAkACnAKoAkQCqAJMAkQCbAL0AqACjAJYAjQCWAKQAngDSAJkAnwCnAJkAuQC5AJkA0gDvAKgAvQCpAJsAkwCpAJMAqgCtAKwAqwCvAK4AqwCvAKsArACxALAArgCxAK4ArwCzALIAsACzALAAsQC0ALIAswDEAJQAoAChALUAnAC1ALYAnACrAKIArQCiALYArQCiAJwAtgCiAKsAnACcAKsArgCcAK4AsACcALAAsgC0ALcAsgC3AJwAsgC3AKMAnACgAJ0AxACjALgAlgC4AKQAlgClAMcAnQCmAMcApQC6AKcAuQC7AMcApgC6ALwApwC8AKoApwC7AKgA7wDAAL8AvgCsAK0AvgC/AKwAvgDMAKwAvwCsAMwArwCvAMwAsQCxAMwAswDCAMEAtACzAMIAtADMAMIAswDDAMEAwgDEAMUAlADFAKEAlAC+ALYAwAC2ALUAwAC2AL4ArQDBALcAtADDAMYAwQDGALcAwQDGAKMAtwD6AMQAnQCdAMcA+gCfAJ4AyADIANIAnwDcAMcAuwDvANwAuwDJAKoAvADvAL0A8ADJAKkAqgDLAMoAvwDLAL8AwADKAMwAvwDOAM0AwwDCAM4AwwDMAM4AwgDPAM0AzgDFANAAoQChANAAtQDAALUAywDNAMYAwwDPANEAzQDRAMYAzQDRAKMAxgDRANsAowDIAJ4ApADUANMAygDUAMoAywDKANUAzADTANUAygDWANgA1wDOANYA1wDMANYAzgDXAM8AzgDQAOYAtQDmANkAtQDLALUA1ADUALUA2QDYANoA1wDXANoAzwDaANEAzwDaANsA0QDbALgAowDqAKQAuADHAOsA+gDSAMgA7gC5ANIA7gDcAOsAxwDJALwA3QDyAKkAyQDUAN4A0wDfANUA0wDfANMA3gDVAN8A4ADhANUA4ADMANUA4QDhAOIAzADiAOMAzADjAOUA5ADWAOMA5ADMAOMA1gDkANgA1gDUANkA3gDZAOYA3gDeAOYA3wDfAOYA5wDfAOcA4ADlAOgA5ADkAOgA2ADoANoA2ADoANsA2gDFAPsA0ADQAPsA5gDbAOkAuADpAOoAuACkAOoAyAD8APoA6wDsAO4AyADtALoAuQC5AO4A7QDrANwA/gDdALwAugDcAAAB/gDvAAAB3ADwAAAB7wCpAPIA8QDgAPMA4QD0AOIA4QD0AOEA8wD1AOMA4gD1AOIA9AD1AOUA4wDgAOcA8wDnAPkA8wDnAOYA+QDzAPkA9AD0APkA9QD1APkA9gD1APYA5QD2AOgA5QD2ANsA6AD3AMUAxAD7AMUA9wD3AMQA+gDqAP0AyAD4ALoA7QD4AN0AugD+APwA6wDxAAkB8ADwAAkBAAHxAPIACQH2APkA2wABAeYA+wDmAAEB+QD5AOkA2wDpAP0A6gADAfoA/AD3APoAAwHIAP0A7ADsAAcB7gAGAfgA7QDtAO4ABwH/AN0A+AAJAf4AAAHyAMkA3QDyAN0A/wD5AAIB6QD3AAMBBAH3AAQB+wD7AAQBBQH7AAUBBgH7AAYBAQEIAewA/QAIAQcB7AAFAfgABgEGAe0ABwEFAf8A+AD+AAMB/AD+AAkBAwEJAfIA/wAKAfkAAQECAfkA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CAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEAAQIIAAECCAAIAgEAAQIIAAgCAQAIAgEAAQIIAAgCAQAIAgEAAgEIAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggBAAIIAQACCAECAAgBAAIIAQACCAECAAgBAAIIAQIACAECAAgBAggAAQIACAECCAABAAIIAQIACAECCAABAgAIAQIACAECCAACAQgACAIBAAIBCAACCAEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEAAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAEAAggBAAIIAQACCAEAAggBAgAIAQIACAECAAgCAQAIAgEIAAIBCAACAQgAAgEIAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEAAAECCAABAggAAQIIAAECCAABAggBAAIIAQACCAEAAggBAgAIAQIACAECAAgCAQAIAgEACAIBAAgCAQAIAgEIAAIBAAgIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEAAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAABAggBAAIIAQIACAECAAgCAQAIAgEACAIBAAgCAQgAAgEACAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAABAggAAQIIAAECCAEAAggBAAIIAQACCAECAAgBAgAIAQIACAIBAAgCAQAIAgEACAIBAAgCAQAICAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQAIAgEAAAECCAABAggAAQIIAAECCAABAggAAQIIAAECCAEAAggBAgAIAgEACAIBAAgCAQAIAgEACAIBAAgCCAEACAIBAAgCAQAIAgEACAIBAAgCAQAAAQIIAAECCAABAggAAQIIAAECCAEAAggBAAIIAQIACAECAAgBAgAIAgEACAIBAAgCAQAIAggBAAgCAQAIAgEACAIBAAgCAQAAAQIFAAECCAABAggAAQIIAAECCAABAggAAQIIAQACCAECAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBCAACCAEACAIBAAgCAQACCAEAAgEAAwgCAQAAAQIIAAECCAABAggAAQIIAQACCAEAAggBAAIIAQIACAECAAgBAgAIAgEACAECAAgCAQAIAgEACAIBCAACAQgAAggBAAIIAQACCAEAAggBAAIIAQACCAEAAggBAAABAggAAQIIAAECCAABAggBAgAIAgEACAIBAAgCAQAIAgEIAAIIAQACAQAIAggBAAIIAQACCAEAAggBAAABAggAAQIIAAECCAEAAggAAQIIAQACCAECAAgBAgAIAgEACAIBAAgCAQAIAgEACAIBAAgCAQADAggBAAABAgUAAQIIAAECCAABAggAAQIIAQACCAECAAgCAQAIAgEACAIBAAgCAQAIAgEACAIBAAMCAQAIAgEIAAIBAAMCAQADAgEAAwIBAAgCCAEAAggBAAIIAQACCAEAAggBAAIIAQAAAQIIAAECCAABAggBAAIIAQIACAECAAgCAQAIAgEACAIBAAMCAQADAgEIAAIBAAMCAQgAAgEIAAIIAQACAQAIAggBAAIBAAMCAQgAAgEAAwIIAQACAQgAAggBAAIBCAACCAEAAggBAAIBAAMCCAEAAgEIAAIBAAMCAQADAggBAAIBAAMAAQIFAAECCAABAgUAAQIIAAECCAABAggBAgAIAgEACAIBAAgCAQAIAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQAIAgEAAwIBAAMCAQAIAgEAAwIBAAMCAQADAgEAAwIBAAMAAQIIAAECCAABAggBAAIIAQACCAABAggBAgAIAQIACAIBAAgCAQAIAgEABQIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAAECCAABAggBAgAIAQIACAIBAAgCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAAECBQABAggBAAIIAgEABQIBAAUCAQAIAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwABAgUAAQIFAAECCAABAgUBAgAFAQIABQIBAAUCAQAIAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAAECBQABAgUAAQIFAQACBQEAAgUBAgAFAgEABQIBAAUCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwABAgUAAQIFAAECBQEAAgUBAgAFAgEABQIBAAUCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAAECBQABAgUAAQIFAQACBQABAgUBAgAFAQIABQECAAUCAQAFAgEABQIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMAAQIFAAECBQIBAAUCAQAFAgEABQIBAAUCAQADAgEAAwIBAAMCAQADAgEAAwIBAAUCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMAAQIFAAECBQABAgUAAQIFAQACBQABAgUBAAIFAQIABQIBAAUCAQAFAgEFAAIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwABAgUAAQIFAQACBQECAAUBAgAFAgEABQIBAAUCAQAFAgEABQIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMCAQADAgEAAwIBAAMAAQIIAAECBQABAgUAAQIFAAECBQABAgUBAAIFAQIABQIBAAUCAQAFAgEFAAIBBQACBQEAAgUBAAIBAAUCAQAFAgEAAwIBAAMCAQADAgUBAAIBBQACAQUAAgEAAwIBBQACAQADAgEABQIBAAMCAQADAgEABQIBAAMCBQEAAgEAAwIBAAUCAQAFAAECBQABAgUAAQIFAQACBQECAAUBAgAFAQIABQIBAAUCAQAFAgEABQIBAAUCBQEAAgUBAAIFAQACBQEAAgUBAAIFAQACBQEAAgUBAAIFAQACBQEAAgUBAAIBBQACBQEAAgUBAAIFAQACBQEAAgUBAAIFAQAAAQIFAAECBQABAgUBAgAFAgEABQIBAAUFAgEAAgUBAAIFAQAFAgEAAgUBAAIFAQACBQEAAAECBQABAgUAAQIFAQACBQEAAgUBAgAFAQIABQIBAAUCAQAFAgUBAAIFAQACBQEABQIBAAUCAQAFAgEABQIBAAUCAQAAAQIFAAECBQABAgUAAQIFAQIABQIBBQACAQAFAgUBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAABAgUAAQIFAAECBQABAgUAAQIFAAECBQEAAgUBAAIFAQACBQECAAUBAgAFAQIABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUFAgEAAAECBQABAgUAAQIFAAECBQABAgUBAAIFAgEABQUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUBAAIFAQACBQECAAUBAgAFAQIABQECAAUCAQAFAgEABQIBAAUCAQAFAgEABQUCAQAFAgEABQIBAAUCAQAFAgEAAAECBQABAgUAAQIFAAECBQEAAgUBAgAFAQIABQIBAAUCAQAFAgEABQIBAAUFAgEABQIBAAUCAQAAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUBAAIFAQACBQECAAUBAgAFAQIABQIBAAUCAQAFAgEABQIBBQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEAAAECBQABAgUBAAIFAQIABQECAAUCAQAFAgEABQIBBQACAQUAAgEFAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQEAAgUBAAIFAQIABQECAAUBAgAFAQIABQECAAUBAgAFAgEFAAIBBQACBQEAAgUBAAUCAQAFAgEABQIBAAUCAQAFAgEAAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUBAAIFAAECBQEAAgUBAAIFAQACBQEAAgUBAAIFAQIABQECAAUBAgAFAQIABQECBQACBQEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQABAgUAAQIFAAECBQECAAUBAgAFAQIABQECAAUBAgUAAQIFAAECBQABAgUAAQIFAAECBQAFAgEAAgUBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQABAgUAAQIABQECBQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQAFAgEABQIBAAUCAQD/AAAA/gEAAP4BAAD/AAAA/gEAAP8AAAD+AQAA/wAAAP4BAAD/AAAA/wAAAP4BAAD+AQAA/wAAAP0BAQD+AQAA/gEAAP4BAAD+AQAA/gEAAP4BAAD+AQAA/gEAAP8AAAD+AQAA/wAAAP8AAAD/AAAA/wAAAP0BAQD+AQAA/gEAAP4BAAD+AQAA/QEBAP8AAAD/AAAA/QEBAP0BAQD9AQEA/QEBAP4BAAD+AQAA/gEAAP4BAAD9AQEA/QEBAP0BAQD9AQEA/QIAAP4BAAD9AQEA/QEBAP0BAQD9AQEA/QEBAP0BAQD9AQEA/gEAAP0CAAD+AQAA/gEAAP4BAAD/AAAA/QEBAP0BAQD9AQEA/QEBAP0BAQD9AQEA/QEBAP0BAQD9AQEA/AIBAP0BAQD8AgEA/QIAAP0BAQD9AQEA/QEBAP0BAQD8AgEA/QEBAP0BAQD8AgEA/AIBAP0CAAD9AQEA/QEBAP0BAQD9AQEA+wIBAfoCAgH7AgEB+gICAfwCAQD6AwIA/AIBAPwCAQD8AgEA/AIBAPsDAQD6AgIB+QMCAfoCAgH5AwIB+QMCAfoCAgH5AwIB9gUDAfwCAQD8AgEA/AIBAPwCAQD8AgEA+wMBAP0CAAD8AwAA/AMAAPsDAQD8AwAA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/QEBAP0BAQD9AQEA/QEBAP0BAQD7AgEB/QEBAP0BAQD+AQAA/gEAAP4BAAD9AQEA/QEBAP0BAQD9AQEA/QEBAP0BAQD+AQAA/gEAAP4BAAD+AQAA/QEBAP0BAQD9AQEA/QEBAP0BAQD9AQEA/gEAAP4BAAD+AQAA/wAAAP4BAAD9AQEA/QEBAP4BAAD+AQAA/QEBAP0BAQD+AQAA/gEAAP4BAAD+AQAA/QEBAP0BAQD+AQAA/gEAAP8AAAD/AAAA/gEAAP0BAQD+AQAA/wAAAP4BAAD/AAAA/gEAAP4BAAD/AAAA/gEAAP8AAAD+AQAA/wAAAP4BAAD+AQAA/gEAAP4BAAD+AQAA/gEAAP4BAAD+AQAA/gEAAP4BAAD/AAAA/gEAAP4BAAAAAAEAAgADAAQABQAGAAEABwAIAAIAAQAJAAoACwAFAAoACQAMAAcADQAOAA0ADwAMAA0ADgAKABAACwAQAAoAEQARAAoAEgASAAoABQAHAAwABgAGAAwAEwAMAA4AEwASABQAEQARABQAFQABABYACAAGABYAAQAXAAkAGAADAAUAGQADABkAGgAaABkAGwANABwADwAcAB0ADwAcAB4AHQAfAAkACwAfABgACQAOAA8AHQAgAB8ACwAQACAACwAhABcAIgAZAAUAFwAbABkAIwAcACQAHgAlACYAHgAkACUAHgAnABcAGAAnACIAFwAJABcABQAmAB0AHgAYAB8AJwAoAA4AHQAmACgAHQApACAAEAAQABEAKQAWACoACAArABYABgArAAYAEwAsAAgAKgAiAC0AIQAkAC4AJQAuAC8AJQAXACEAGQAvACYAJQAfACAAMAAoADEADgApABEAMgAyABEAFQAjADMANAA1AC4AJAAiADYALQAhAC0AGQAZADMAIwAiADcANgAnADcAIgAvADgAJgA4ACgAJgAwACcAHwA5ACcAMAA6ADAAIAAgACkAOgA7ABMADgA7ACsAEwA8ADIAFQAVABQAPAA8ABQAPQAtAD4APwAtAD8AGQAZAD8AMwAuADUAQAAvAC4AQABBAC8AQAA3AEIANgA3ACcAOQAOADEAOwAqABYAKwBDAD4ARABFADUARgA2AEQALQBHAEQANgAtAEQAPgBFAEgANQBIAEAANQBIAEEAQABCAEcANgBJAC8AQQBJADgALwA3AEoAQgA5AEoANwBLACgAOABMADoAKQBMACkAMgBNAD4AQwBNAE4APgBPAEYAUABRAEYATwBEAFIAQwA/AD4ATgAzAD8ATgBRAEUARgBHAFIARABFAFEASABCAFMARwBKAFMAQgBUADgASQBUAEsAOAAoAEsAVQBVADEAKABWADAAOgBWADoATABXAFAAWABZAE0AWgBDAFsAXABNAEMAXABNAFwAWgBPAFAAXQBeAE8AXQBRAE8AXgBSAFsAQwBfAFsAUgBIAFEAYABHAF8AUgBHAGEAXwBTAGEARwBKAGIAUwBiAEoAYwBLAFQAZABKADkAYwAwAGMAOQAqACsAZQBmAFcAZwBaAFwAaABaAGgAaQBaAGkAagBaAGoAWQBQAFcAZgBrAFAAZgBQAGsAXQBbAGgAXABrAGwAXgBdAGsAXgBtAGgAWwBIAGAAbgBuAEEASABJAEEAbgBiAG8AUwBkAHAASwBwAFUASwAwAHEAYwByAHEAMAAwAFYAcgBzAFYATAB0AEwAMgB0ADIAPAA9AHUAPAAqAHYALAAqAGUAdgArAHcAZQArADsAdwB0ADwAeAB4ADwAdQB5AGoAaQBmAGcAegBmAHoAewBmAHsAawBoAHwAaQBRAF4AbABRAGwAYABvAGEAUwBuAFQASQBjAH0AYgB9AGMAcQByAFYAcwBVAH4AMQBMAH8AcwB0AH8ATAAxAHcAOwCAAHkAaQCBAHkAgAB7AHoAggBpAHwAgAB7AIMAawCDAGwAawBoAG0AfABfAIQAWwCEAG0AWwBhAIQAXwBvAIUAYQBUAG4AhgBiAIUAbwBiAH0AhQCHAHAAZACHAFUAcAByAIgAcQCIAHIAiQByAHMAiQCKAHcAMQB+AIoAMQCLAH8AdAB0AHgAiwB3AIwAZQCMAHcAigCNAHYAjgCOAHYAZQCOAGUAjACAAHwAjwCAAJAAgQCPAJAAgAB7AIIAkQB8AJIAjwB7AJEAkwB7AJMAgwBtAJIAfACTAJQAgwCUAGwAgwBgAGwAlABgAIYAbgCVAFQAhgBkAFQAlQBxAJYAfQCXAFUAhwCXAH4AVQCYAIoAfgCJAHMAmQB/AJkAcwCLAJkAfwCLAHgAmgCMAJsAjgCaAHgAnACdAJ4AjwCPAJ4AkACRAJ8AoAChAJEAoACiAJ0AkgCPAJIAnQCRAKMAkwChAKMAkQCjAKQAkwCUAJMApAClAJIAbQClAKIAkgCUAKQApgCEAKUAbQCmAGAAlACnAGAApgCFAIQAYQCnAIYAYACoAIYApwB9AKkAhQCoAJUAhgCVAIcAZACqAIcAlQBxAIgAqwCWAHEAqwCqAJcAhwCIAKwAqwCIAIkArACXAJgAfgCYAK0AigCZAIsArgCaAK4AiwCMAIoArQCbAIwArQCvAJoAnACwAI4AmwCxALIAswC0ALMAtQCyALEAtgC3ALgAuQCfALcAuQCdALoAtgCdALYAsQCgAJ8AuQC5ALsAvACgALkAvACdALEAngChAKAAvACjAKEAvACjALwAvQCiAL4AnQCjAL0ApAC/AKQAvQClAMAAogCiAMAAvgC/AKYApADBAMAApQDCAKYAvwCEAMEApQDCAKcApgDDAKcAwgDEAMEAhACFAMQAhADDAKgApwCpAMQAhQB9AMUAqQCWAMUAfQDGAJgAlwCsAIkAxwDHAIkAmQDGAK0AmADIAMcAmQCZAK4AyACbAK0AyQDKAK4AmgCwAMkAywDJALAAmwDKAJoArwDMAM0AzgDPAMwA0ADNAMwAzwDRANIA0wDUANIA0QDVANEA0wDWAM0AzwDRANUA1wDYAM4AzQDZAM4A2ADYAM0A1gDaANQA0QDaANEA1wDaANsA1ADcANsA2gDdANoA1wDeANwA2gDdAN4A2gDfANgA4ADfAOAA4QDiAN8A4QDjAOQA5QDmAOcA6ADpAOUA6gDrAOUA6QDsAOcA5gDtAOkA6gDmAO4A7wDtAPAA8QDyAPMA9ACyAPQA7ACyAOwAswC1AOwA5gD1AOsA7QCyAPIA9ACzAOwAtQD1AO0A8QC2ALoA8gC2APIAsgC7ALkA9QC7APUA8QD2ALsA8QC8ALsAvQD3APgAugCdAPcAugC+APcAnQC/AL0AuwC7APkAvwC+AMAA9wD6AL8A+QD3AMAA+wDBAPsAwAD6AMIAvwDCAPoA/ADCAPwAwwD7AMQA/QDBAMQA+wD+AMMA/ACpAP0AxAD+AKgAwwDFAP0AqQD+AJUAqACqAJUA/gCWAP8AxQCrAP8AlgAAAZcAqgABAasArADGAJcAAAHHAAEBrADHAAIBAQHGAAMBrQADAckArQAEAcgArgDKAAQBrgAFAcoArwAGAcwABwHMAAYB0ADSAAgB0wDOAAcBzAAJAQcBzgDTAAoB1QDVAAoBCwHVAAsBDAHXANUADAENAQkBzgDZAA0BzgAOAdcADAEMAQ8BEAEOAQwBEAEOAd0A1wDZABEBDQERAdkAEgHYABIB2QDfABIB2AATAeMA3QAOARMB3QAOARABFAHnABEBEgETAQ4BFAHoABIB3wDnABIB6ADiAOgA3wATAeQA4wAVAREB5wD0ABUB5wDwAOQAEwHkAOoA5QDqAOQA8ADwABMBFgH0AOcA7ADzABcBFQHzABUB9ADwAO0A6gDxAPAAFgHxABYBGAEZARcB8wAZAfMA8gAYAfYA8QC6ABkB8gC6ABoBGQG7APYAGwH4ABoBugD3ABwB+AC7ABsB+QD3AB0BHAH6APkAHgH3AB8BHQH7AB8B9wAgAfoAHgH8APoAIAH7AP0AHwH9ACEBHwEiAfwAIAH+APwAIgH9ACMBIQH+ACIBJAHFACMB/QAlAf4AJAElAaoA/gDGAAABJgEDAcYAJgHHAMgAAgEDAScByQAnASgByQApAQQBygAFASkBygDLAMkAKAEqAQcBKwEHASoBBgHTAAgBCgEJASwBKwEHAQkBKwELAS0BDAEsAQkBDQEMAS0BDwERAS4BDQEvARABDwEvARQBEAEwAS4BEQEVATABEQEVARcBMAEUARYBEwEUAS8BFgEWAS8BMQEyATABFwEYARYBMQEZATIBFwEZATMBMgEYATQBNQEaATMBGQE1AfYAGAE2ATMBGgE3ARsBNQE1ARsB9gD4ADYBGgH4ADgBNgEbATcBOQEcATgB+AA4ARwBOgH5ABsBOQEcAR0BOgE5AR4B+QAfATsBHQEgAR4BPAEfASEBOwE9ASIBIAEgATwBPQHFAD4BIwE/ASUBJAHFAEABPgH/AEABxQAlAQABqgCrAAEB/wAmAQABQQEmAUIBAwFCAScBAwFDAUQBywDLACgBQwFFASoBKwEIAUYBCgFHAUUBKwEsAUcBKwFGAQsBCgFGAUgBCwELAUgBLQFJASwBDQFJAUcBLAEtAUgBSgEtAUoBDwENAS4BSQFJAS4BSwEPAUoBTAFMAS8BDwExAS8BTAEwATIBTQE0ARgBMQFOAU8BNAE0AU8BNQFQATcBNQE4AVEBNgFQATkBNwFQAVIBOQE6AVEBOAE6AR0BUwFSAR4BOQFSAVQBHgE7AVMBHQEeAVQBPAFTATsBVQFWAT0BPAEhAVUBOwEhASMBVQFXASIBPQE9AVYBVwE+AVUBIwE+AUABVQFXAT8BJAFXASQBIgFYASUBPwFZASUBWAH/AFoBQAFZAQABJQFbAQABWQEAAVsBQQECAcgAXAEEAVwByAApAV0BBAFeASoBRQFHAV8BRQFHAWABXwFgAUcBSQFgAUkBSwEwAUsBLgFNAUsBMAFhATEBTAFiATQBYQFhATQBMQEyAWMBTQFkAWMBMgFOATQBYgFlAWQBMwEzAWQBMgFmAU8BTgFnATUBTwEzATYBZQFoATUBZwFQATUBaAFpAVIBUAE6AWoBUQE6AWsBagFrAToBUwFpAVQBUgFUAWwBPAFrAVMBbQFVAW0BUwE8AWwBVgFtAVUBbgFVAUABbgFAAW8BbgFwAVgBPwFXAXABPwFAAVoBbwH/AHEBWgFxAQEBcgH/AAEBcQECAXIBAQECAXMBcgECAXQBcwEmAXUBQgECAVwBdAFdAVwBBAF2AV0BKQF3AUMBKAF4AV4BRQEIAXkBRgF4AUUBXwFGAXoBSAFIAXoBewFIAXsBSgFKAXsBfAFLAX0BYAF8AUwBSgFLAX4BfQF8AWEBTAFNAX4BSwFNAWMBfgF/AWEBfAF/AWIBYQF/AU4BYgGAAU4BfwFmAU4BgAFnAU8BZgE2AYEBZQGCAVABaAFRAYEBNgFRAYMBgQGCAWkBUAFpAYIBhAFqAYMBUQFUAYQBhQFUAWkBhAGFAWwBVAGGAVYBbAGHAVcBVgFWAYYBhwGIAXABVwGIAVcBhwFYAVsBWQGJASYBQQF1ASYBiQF1AXcBJwEnAUIBdQEoAScBdwGKAUQBQwGKAYsBRAFDAXcBigGMAY0BeAGNAV4BeAFGAXkBjgFfAYwBeAGPAYwBXwF6AUYBjgGPAV8BYAGQAXwBewGRAXwBkAF+AWMBkgGRAX8BfAFkAZIBYwFkAZMBkgGUAYABfwFlAZMBZAFlAZUBkwGBAZUBZQGWAWgBZwGCAWgBlgFqAZcBgwFqAWsBmAGXAWoBmAGZAWwBhQFrAW0BmgGYAWsBmgGZAYYBbAFtAW4BmgGaAW4BmwFuAW8BmwFaAZsBbwFwAZwBWAFxAZsBWgGcAVsBWAGdAVsBnAGdAUEBWwGJAUEBnQEGAZ4BnwGgAY4BeQGgAXoBjgGhAXoBoAGhAXsBegFgAaIBjwGQAXsBoQF9AaIBYAF9AaMBogGjAX0BfgGQAaQBkQF/AZEBpQF/AaUBlAGmAZIBkwGTAZUBpgGnAWcBZgGnAZYBZwGoAYIBlgGDAakBgQGqAYQBggGXAakBgwGrAYQBqgGrAYUBhAGsAYYBmQGsAa0BhgGtAYcBhgGtAYgBhwGcAXABiAFxAa4BmwGuAXEBcgGvAYkBnQGuAXIBcwGvAbABdQGvAXUBiQF0AVwBsQGwAbIBdQF1AbIBdwGyAYoBdwGzAbQBjAG0AY0BjAGPAbMBjAGPAbUBswGiAbUBjwG2AZABoQGkAZABtgF+AbcBowG4AZEBpAF+AZIBtwGlAZEBuAGSAaYBuQG6AZQBpQG7AZQBugG7AYABlAGBAbwBlQGBAb0BvAG+AacBZgGpAb0BgQG/AYIBqAGqAYIBvwGYAcABlwGFAasBwQHBAZkBhQHCAcABmAHBAawBmQGaAcIBmAGaAcMBwgHEAYgBrQGaAcUBwwGaAZsBxQHEAcYBiAGcAYgBxgGuAcUBmwGcAccBnQHIAVwBXQHJAV0BdgF5AcoBoAGgAcoBywGhAaABywG2AcwBpAGjAc0BogGjAbcBzQGSAbkBtwGVAbwBpgG7AWYBgAG+AWYBuwG9Ac4BvAHPAZYBpwHPAagBlgGpAdABvQGqAb8B0QGXAdABqQHRAasBqgHSAa0BrAHSAcQBrQHHAZwBxgGdAdMBrwFzAXQB1AHTAbABrwGxAdQBdAGwAdUBsgHWAcgBXQHJAdYBXQHXAYsBigHXAdgBiwHXAYoBsgHZAbQBswG1AdkBswHaAaEBywHaAbYBoQGiAdsBtQHaAcwBtgHbAaIBzQHcAaQB3QHcAbgBpAG3AbkBzQHcAaUBuAHcAd4BpQHeAboBpQHfAboB3gHfAbsBugHgAbsB3wHgAb4BuwG9AeEBzgG9AeIB4QHQAeIBvQHQAZcB4wHAAeMBlwHkAcEBqwHlAdIBrAHDAcUB5gHSAcYBxAHHAdMBnQGwAecB1QHIAbEBXAHVAdcBsgHoAcoBeQHLAcoB6QG1AeoB2QHpAdoBywHbAeoBtQHrAcwB2gHdAaQBzAHNAewB2wGmAe0BuQG8Ae0BpgHtAbwBzgHuAb4B4AHOAeEB7wG+Ae4B8AG+AfABpwHPAacB8AHxAagBzwG/AagB8QHQAfIB4gHRAb8B8wHkAasB0QHlAawBwQHDAfQBwgHSAeUB9QHDAeYB9AHSAfYBxgHSAfUB9gHFAfcB5gGuAfgBxQGuAXMB+QH5AXMB1AGwAdMB+gGwAfoB5wHVAfsB/AHVAecB+wH9AcgB1gH+AdgB/wHWAckB/QH/AdgBAAIAAtgB1wEAAtcB1QEAAtUB/AEBAtoB6QHrAdoBAQLbAQIC6gHsAQIC2wEDAtwB3QHNAe0B7AG5Ae0BzQEEAtwBAwIEAt4B3AEEAt8B3gHOAQUC7QEGAuAB3wHuAeABBgIHAr8B8QHzAb8BBwIIAsEB5AEJAsEBCAIJAuUBwQH2AQoCxgELAgwCDQIKAscBxgEOAg8CEAILAg0CEQISAvoB0wETAhQCFQIWAhcCDwIQAg8CGAITAv8BDQINAv8BAAIXAhkCDwIPAhoCGAIPAhkCGgIbAhgCHAIdAvsB5wHnAfoBHgKxAcgBHwITAhUC/wEgAhUCIQIVAiAC/gEVAv4B/wEiAl4BjQEjAiQCJQImAtkB6gHqAQICJgInAswB6wEnAt0BzAEnAgMC3QEGAt8BBALvASgCzgHuASkC8AEpAs8B8AEqAtEB8wEqAuQB0QHAASsC4wHCASwCwAHCAfQBLAL1AeUBLQL2AfUBLgL2AS4CLwIvAgoC9gH4AfcBxQEwAg0CMQIwAjICDQIxAg0CDAIzAg4CNAI0Ag4CEAI0AhACNQIyAhMCDQKuAfkB+AEUAhMCMgIYAjUCEAI2AjUCGAISAtMBNwLUATgC+QE2AhgCGwI5AjYCOgI7Ah4C+gH6ARICPAI9Aj4CPwKxAUAC1AFAArEBQQIhAj4CQgIhAhQCPgIhAhUCFAJBArEBHwLZAUMCtAHsAUQCAgJFAgMCJwLsAe0BRAJGAgMCRQJGAgQCAwJHAgQCRgJIAu0BBQJHAgYCBAJJAgYCRwLvAUoCKAJLAs8BKQJLAvEBzwHyAUwC4gHQAU0C8gHjAU0C0AHjASsCTQJOAgkCCAItAuUBCQItAi4C9QExAk8CMAIxAgwCTwJPAgwCUAJRAjMCNAJSAlECNAI0AjUCUgJTAlICNQIyAlQCVQIyAjACVALHAQoC0wH5AVYC+AFXAlUCWAJXAhQCMgJXAjICVQI2AlMCNQJZAlMCNgI3AtMBCgJXAlgCWgI5AlkCNgI8AhICWwJcAlkCXQI3Al4CEgI4Al8CYAI4AmAC+QFhAj4CFAJhAhQCVwI+AmECPwJiAgEC6QFiAusBAQICAmMCJgICAkQCYwLtAUgCRALOAWQCBQJlAgYCSQJlAu4BBgLhAWYC7wHiAWYC4QHiAUwCZgIqAvMBBwIsAisCwAH0AWcCLAJOAi0CCQJoAi4CLQLmAWkC9AHmAWoCaQJrAk8CUAJsAm0CUQJsAlECUgLmAfcBagJuAjACTwJvAmwCUgJuAlQCMAJTAm8CUgJwAm8CUwL4AXEC9wFUAnICVQL4AVYCcQJVAnICWAJTAlkCcAJcAnACWQJzAl4CNwK0AUMCjQF0Ap4BBgF1AusBYgJ1AicC6wFFAicCdQJEAkgCYwJGAnYCRwIFAmQCSALOASgCZALuAWUCdwJ3AikC7gF4AvEBSwJ4AgcC8QHkASoCeQIIAuQBeQL0AWkCZwJ6Am4CTwJ6AnsCbgJPAmsCegJtAmwCfAJ9AnwCbAJ7An4CbgJ9AmwCbwJ9Am8CfwJUAm4CfgKAAlQCfgJwAn8CbwIKAi8CgQKCAnECgwL3AXECggJUAoACcgJwAoQCfwKBAoUCCgKFAjcCCgKFAnMCNwKGAoQCcAKHAkMC2QHKAYgC6QHoAYgCygEmAocC2QGIAmIC6QFjAokCJgJjAkgCiQKKAkYCRQJ2AkkCRwJlAkkCiwJKAowCKALvAY0CSgKNAu8BZgJNAkwC8gF5AioCBwKOAggCeQKOAk4CCAIsAmcCKwJOAo8CLQJ9ApACfAIvAi4CkQKSAn4CewKSApMCfgKCAmoC9wGDApQCggJ+ApMCgAKRAoECLwJDAiICjQElAiQCCAGVAmICiAJ1AmIClQKWAkUCdQJIApcCiQKWAooCRQJIApgClwKZAkYCigJ2AkYCmQJkApgCSAIoApoCZAKLAkkCdgJKAo0CjAJ5AgcCeAKbAk4CjgJnApwCKwKdAk4CmwKdAo8CTgItAo8CaAKeAnoCawKfAp4CawKgAm0CfAKQAqACfAKeApICewJ7AnoCngKhApACfQKRAi4CaAKhAn0CfwJ/AqICoQKjAmoCggKTAqQCpQKEAqICfwKEAqYCogKnAqYChAKnAoQChgIjAqgCJAImAqkChwKJAqkCJgKqAnUClQKqApYCdQKrAnYCmQKaApgCZAKLAnYCqwKMApoCKAKsAmUCiwKsAncCZQJ3AksCKQKtAksCdwKtAngCSwKuAnkCeAKuAo4CeQJpAq8CZwKwAmgCjwKxArACjwKyArMCngKfArICngK0AqACkAK1AmgCsAJqAq8CaQJqArYCrwKzApICngKzArcCkgK4ArQCkAKhArgCkAKRAmgCtQKSArcCuQJqAqMCtgK5ApMCkgK6ApMCuQK1AoECkQK6AqQCkwKBArsChQKHArwCQwK8Ar0CQwKXAr4CiQKXAr8CwAKYAr8ClwKaAr8CmALBAosCqwLCAosCwQKNAsMCjAKNAmYCxALFAmYCTAJNAsUCTAIrApwCTQKuApsCjgLGArICnwLHAqACtALIArgCoQKhAqICyAK1AskCgQKjAsoCywK5AswCugKiAqYCyAKmAs0CyALJArsCgQLJAs4CuwLNAqYCpwLOAs8CuwLQApUCiALRApUC0ALRAqoClQKJAr4CqQKWAqoC0QKXAsACvgKrApkCigLDApoCjALCAqwCiwKNAtICwwLEAtICjQLTAq0CdwLUAngCrQLFAsQCZgKuAngC1ALVAp0CmwLWAp0C1QLWAo8CnQLWArECjwKzAtcCtwLYAtcCswLYArMCsgLYArICxgLZAscCtALaArQCuALaAtkCtAK1ArAC2wK3AtcCuQK4AsgC2gKjAtwCtgK5AtcC3QKjAssC3ALdAswCuQLcAssC3gLdAt8CzALNAuAC4QLoAdACiAKpAuIChwKpAr4C4gLjApYC0QKWAuMC5ALkAooClgKKAuQC5QLAAuYC5wK/AuYCwAKrAooC5QKaAuYCvwLoAsICwQLpAsIC6AJ3AqwC0wLqAq4C1ALrApsCrgLVApsC6wJnAuwCnALtAtgCxgLZAu4CxwLvAtcC2ALZAtoC8ALbAskCtQLvAt0C1wLxAvAC2gLxAtoCyALdAu8C8gLNAvECyALyAt8C3QLxAs0C8wLhAvMCzQL0As4C9QLiArwChwLRAtAC9gLRAvYC4wL3AqsC5QL4AqsC9wL4AsECqwKaAvkC5gL6AsIC6QL6AqwCwgLTAqwC+gLTAvsCrQL7AtQCrQL8AtQC+wL8Av0C1AL9AuoC1ALqAusCrgKvAuwCZwKxAv4CsALbArAC/gLYAv8C7wLtAv8C2AL/Au0CAAMBA+4C2QLwAgED2QICA/AC8QIDA/IC7wLeAgQD3AIFA98C8gIGAwQDBwPyAgMDCAPyAggDCQMCA/ECCgPzAgoD8QLzAuECCwP0AvUCDAMEAwYDDQMJAwgDDgMPAwoD8wIQAxEDDAMSAxMDFAPQAugBFQPQAhUD9gK+AhYD4gLAAhYDvgLAAhcDFgPnAhcDwAL3AuUC5ALmAhgD5wLoAsEC+ALmAvkCGAOaAhkD+QKaAsMCGQPEAhoD0gKcAhsDTQIcA7EC1gKvAh0D7AIcA/4CsQK2Ah0DrwLcAh4DtgLJAtsCHwMgA/8CAAMhAwEDIgMiAwED8ALwAgIDIgMjAwMD7wIjA+8C/wL/AiADIwMkAyIDAgMlA84CyQImAwMDIwMIAwMDJgMlAwwD9QIlA/UCzgIkAwIDJwMKAycDAgMOAwgDKAMpAwgDJgMoAwgDKQMKAyoDJwMrAywDLQMPAy4DCgMQAwwDKwMNAy8DMAMvAw0DMQMxAzIDLwMpAzMDKAMkAhUD6AE0A/YCFQM0A+MC9gI1A+MCNAM1A+QC4wL3AuQCNQPnAjYDFwMYAzYD5wIYAzcDNgP5AjgDGAM5A+kC6ALpAjkD+gLTAvoCOgPSAhkDwwI6AzsD0wIaAxkD0gLTAjsD+wLFAhoDxAI8A/0C/AJNAj0DxQI+A+oC/QIbAz0DTQI+A+sC6gIcA9YC1QK2Aj8DHQO2Ah4DPwMhAyIDQAMEAx4D3AIjAyADJgMgA0EDJgNCA0ADIgMkA0IDIgNDA0IDJANEA0ADQgNEA0IDQwNFA0MDJAMnA0UDJANGAyYDQQMqA0cDJwNIA0kDSgMrA0gDLAMzAykDSwNLAykDJgMmA0YDSwNMAzMDSwNNA04DTwNQA0sDRgPiAlEDvAIWA1ED4gJSA1EDFgMXA1IDFgNTA/cCNQP4AvcCUwM4AzcDGAP4AjkD6AIZAzgD+QI5A1QD+gI6A/oCVAPFAj0DGgNVA+sCPgOcAlYDGwNVA9UC6wLsAlYDnAJVAxwD1QIMA1cDKwMrA1cDSANYA0kDWQNJA0gDWQNNA1oDMgNbA00DTwNcA1ADRgNcA0YDXQNdA0YDWANdA1gDWQNeA70CvAIVAyQCXwNRA14DvAIVA18DNANSAxcDYAM2A2ADFwNhA/gCUwNiA/gCYQM4A2MDNwNiAzkD+AIZA2QDOAMaA2QDGQNlA/0CPAP9AmUDPgNmAz4DZQNmA1UDPgNnAxwDVQMcA2gD/gLsAh0DPwPbAv4CaANpAx8D2wIfAyUDyQIEA2oDHgMNA2sDBAMlA2wDDAMwA2sDDQNtAy8DMgMyA1oDbQNbA1oDTQNuA1wDXQNuA10DWQNRA28DXgNRA3ADbwNSA3ADUQNxAzUDNANTAzUDcQNyA2EDUwNUAzkDYgNkA2MDOANUA3MDOgM7AzoDcwN0A1UDZgNWA+wCdQN0A2cDVQPsAnYDdQM/A3YD7AIcA2cDaANoA2kD2wJ3Ax8DaQN3AyUDHwNsA1cDDAMwA3gDawMvA3gDMANXA3kDSANZA0gDeQNbA3oDWgN7A3oDWwNuA3wDXAN9A70CXgOoAn4DJAIkAn4DXwNvA30DXgNfA34DfwN/AzQDXwN/A3EDNANgA3ADUgNwA2ADgAOAA2ADgQOBA2ADNgNhA3IDggM3A4MDNgOBAzYDgwOEA2EDggNhA4QDYgNiA4QDhQNjA4MDNwNjA4YDgwOFA1QDYgOFA4cDVANjA4gDhgNkA4gDYwNzA1QDhwMaA4gDZAOJA/sCOwMaA4oDiAOLA/wC+wL8AosDjAOMAzwD/AI9A4oDGgNlAzwDjAMbA4oDPQONA2UDjAMbA44DigNWA44DGwONA2YDZQNWA3UDjgNmA40DjwN0A2YDjwM/Ax4DdgMeA5ADdgOQAx4DagMlA3cDbAMEA2sDagMvA20DeANZA3kDbgO9An0DkQOSA5MDvQKUA30DbwOVA3EDfwOVA1MDcQOVA3IDUwOCA3IDlQOGA5YDgwNzA4kDOwOLA/sCiQONA4wDlwN1A3YDmANnA5kDaAOYA3YDkANpA2gDmgObA3cDmgN3A2kDmgOQA2oDnANqA50DnANsA54DnwOfA1cDbAOfA6ADVwOgA3kDVwN9A6EDkQORA5IDvQJDApMDIgKoAqIDfgN9A5QDoQN+A6IDfwNwA5QDbwNwA6MDlAOAA6MDcAOkA6MDgAOCA5UDpQOBA6QDgAOBA6YDpAOEA4IDpwOoA4QDpwOmA4EDqQOpA4EDgwOpA4MDlgOEA6gDhQOoA6oDhQOGA6sDlgOqA4cDhQOIA6sDhgOIA6wDqwOHA6oDcwOtA4kDcwOIA64DrAOKA64DiAOvA4wDiwOMA68DlwOKA44DrgONA5cDsAN1A7EDjgOwA48DjQOPA7ADsgOyA3QDjwN1A5gDsQOzA3QDsgOzA2cDdANnA7MDmQOZA7QDaAOQA7UDmAO0A5oDaAO1A5ADnAObA7YDdwO2A2wDdwO2A54DbAN5A7cDbgO3A3wDbgOUA5EDoQN/A6IDuAO5A38DuAN/A7kDlQOlA5UDuQOjA6QDugOnA4IDpQO7A6QDpgOoA6cDvAOoA7wDvQOpA5YDqwOoA70DqgOqA70DvgO+A3MDqgO+A60DcwOtA78DiQOLA78DwAOLA4kDvwPAA8EDiwPBA68DiwOXA68DsAOuA44DwgOxA8IDjgOYA8MDsQOYA7UDwwOcA8QDtQO0A5sDmgPFA58DngMUA6IDqALGA5EDlAPHA8gDuAOiA8cDuAPGA5QDyQO4A8gDuQOjA8kDlAPIA8oDuQO6A8kDowPKA6UDuQPKA8sDpQOkA7sDugPMA6cDpQPMA6UDywPNA7sDzgPOA7sDpgOnA8wDvAPOA6YDzwO8A8wD0APPA6YDqQO9A7wD0QOrA9IDqQPSA6sD0wOsA9MDqwOtA74DvwOsA9QD0wOuA9QDrAOvA9UDsAOvA8ED1QOuA8ID1AOwA9UD1gPDA8IDsQOwA9YD1wPXA7IDsAOzA7ID1wOZA7MD2AO1A9kDwwO1A8QD2QO0A9gD2gO0A5kD2APaA5sDtAOcA9sDxAPaA7YDmwPcA7YD2gPcA90DtgOdA94DnANqA94DnQPdA54DtgPfA54D3QNqA+AD3gNqA2sD4APfA8UDngPhA+ADawNrA3gD4QOgA58DxQOgA8UD4gN4A20D4wPkA3kDoAOgA+ID5ANaA+MDbQPlA1oDegPkA7cDeQPkA+YDtwPlA3oDewO3A+cDfAPoA5IDkQOiAxQDxwPoA5EDxgO7A8kDugPpA8kDuwO7A80D6QPqA7wD0APqA9EDvAPSA+sDqQPPA6kD6wPRA74DvQPTA+sD0gPRA+wDvgPsA8ADvgPAA78DvgPtA9MD1APAA+4DwQPBA+4D7wPBA+8D1QPtA9QDwgPtA8ID8APCA8MD8APDA/ED8APyA7MD1wPZA/EDwwPzA/ED2QPYA/ID9APYA7MD8gPEA/UD2QPaA9gD9APEA9sD9QOcA/YD2wPeA/YDnAPhA3gD9wN4A+MD9wP4A+MDWgNaA+UD+AP5A+UD+gPoA/sDkgMUA/wDxwPGA/sD6AP9A/sDxgP8A/4DxwP+A8gDxwPJA/8DxgP9A8YD/wMABMgD/gMABMoDyAPpA/8DyQPpAwEE/wMCBMsDAATLA8oDAATNAwEE6QMBBM0DAwQCBMwDywMEBAUEAgTNA84DAwQFBMwDAgQDBM4DBgQFBNADzAPPAwYEzgPPAwcEBgQIBNADBQQIBOoD0APPAwkEBwQJBM8DCgQIBAsE6gMLBNED6gPrAwoEzwMLBAwE0QMMBOwD0QPrAw0ECgTsAwwEDgTTAw0E6wMOBMAD7APuA8ADDgQNBNMD7QMPBO8D7gPwAxAE7QMQBPAD8QMRBNYD7wPWA9UD7wPWAxEEEgQSBNcD1gMTBPED8wPyAxIEFATyA9cDEgTZA/UD8wMUBPQD8gMVBNoD9APcA9oDFQQWBN8D3QPfAxcExQPfAxYEFwQXBOIDxQMYBJID+wMYBBkEkgOSAxkEkwMaBBsEFAP8AxQDGwT7AxwEGAT7A/0DHAQdBPwDGwQdBP4D/AP9Ax4EHAT+Ax0EAAQfBB4EIAQeBP0DIAQeBB8EHAQhBAAEHQT9A/8DIgQgBP0DIwQjBP0DIgQjBCIEJAQiBCUEJAQiBP8DJQQlBCYEJAT/AycEJQQmBCUEKAQoBCUEJwT/AwEEJwQABAQEAgQhBAQEAAQnBAMEKQQnBAEEAwQpBAMEKgQrBCwEBAQsBAUEBAQDBAYELQQDBC0EKgQrBC4ELAQqBC0ELwQqBC8EMAQuBDEELAQwBC8EMgQIBAUELAQGBAcELQQtBDMELwQHBDMELQQ0BDUEMQQsBDYECAQIBDYECwQJBDcEBwQHBDcEMwQ2BCwEMQQ4BAsENgQ4BAwECwQ5BAoEDQQ6BAoEOQQ4BA4EDAQ5BA0EOwQOBDgEDwQPBO4DDgTtAzsEDQQQBDsE7QM8BO8DDwQ8BBEE7wM9BDsEEAQQBPEDPQQ9BPEDEwQRBD4EEgTzAz8EEwQ+BBQEEgQ+BEAEFATzA0EEPwT1A0EE8wNABEIEFATbA0EE9QPbA0MEQQRCBPQDFARCBBUE9ANEBBUEQgRFBBUERARFBNwDFQT2A0YE2wMXBEcE4gNHBOQD4gNIBPgD5QNJBEgE5QP5A0kE5QMYBBwESgQYBEoEGQQZBEoESwQaBEwEGwRMBB0EGwRMBCEEHQQcBE0ETgQcBE4ESgRKBE8ESwRQBFEEUgRMBFIEIQQgBFMEHwRNBBwEHwRTBE0EHwROBE0EUwQjBFQEUwQjBFMEIARTBFQETgROBFUESgRKBFUEVgQkBFQEIwRUBCQEJgROBFQEJgQoBE4EJgRXBFgEUQRRBFgEUgQnBCkETgQnBE4EKAROBCkEVQQhBFIEBAQpBFkEVQRXBFoEWARYBCsEUgQrBAQEUgRaBCsEWAQpBCoEWQRaBC4EKwQqBDAEWQQzBFsELwRcBDUENARbBDMENwRcBF0ENQQ1BF0EMQRdBDYEMQRcBF4EXQRfBDcECQQKBDoECQQJBDoEXwRfBGAENwQ3BGAEWwRcBGEEXgRbBGAEYgRjBGQEXgRkBF0EXgRdBGQENgQ2BGQEOARfBDoEZQQ5BGUEOgRmBGcEZARkBA8EOARkBGcEDwQ7BGgEOQQ5BGgEZQRnBDwEDwQ8BGcEaQQ8BGkEagQ7BGsEaAQ7BD0EawRqBBEEPARrBD0EbARqBD4EEQRqBG0EPgQTBGwEPQRsBBMEbgQ/BG4EEwQ+BG0EbwRvBEAEPgQ/BEEEbgRBBEMEbgRABEQEQgRABG8ERARGBEME2wNFBN0D3ANwBN0DRQTeA3EE9gNwBBYE3QPgA3EE3gPhA3EE4APhA3IEcQRzBBcEFgThA/cDcgRzBEcEFwT3A+MDdATkA0cEdQT4A3QE4wN1BOYD5AN1BHYE5gNiBHcEeARjBGYEZAR5BHoEYQRiBHsEdwRjBHoEZgRfBHwEYAR5BH0EegRfBGUEfAR9BH4EegR6BGcEZgR/BGUEaARlBH8EfAR6BGkEZwR+BGkEegRoBGsEfwR/BIAEfAR9BIEEfgR8BIAEggR+BIEEaQRrBIMEfwSEBGkEgQSEBGoEaQSDBGsEbARtBGoEhASDBGwEhQRtBIQEhgRuBIUEbASHBG0EhgRuBIgEhQSHBG8EbQSJBIgEbgRDBIkEbgSHBEQEbwSKBEQEhwRDBEYEiQRFBEQEigRxBIsE9gOLBHEEjARwBI0EFgSNBHMEFgT3A3QEcgT4A44EdASOBPgDSASPBI4ESAR1BJAEdgSPBEgESQSRBI8ESQSSBIAEfwSTBJQEgQSSBJUEgASSBH8ElgSBBJcEhASUBJcEgQSYBJYEgwR/BIMElgSEBJcEmQSYBIMEhQSGBIQEmQSaBIYEmQSIBJgEhQSaBIcEhgSbBIcEmgSKBIcEmwScBEUEigSdBEUEnAT2A54ERgSdBHAERQT2A4sEngSNBHAEnQRxBHIEnwSMBHEEnwRzBI0EoARyBHQEnwSgBKEERwRHBHMEoAR1BEcEoQSQBHUEoQSiBJIElgSjBJIEogSSBKQElQSjBKQEkgSlBJQEpgSYBKIElgSXBJQEpQSZBJcEpQSnBIgEqASYBIgEpwSJBKgEiASpBIoEmwSpBJwEigRGBKoEiQRGBKsEqgRGBJ4EqwSsBI0ErQSfBK4EjASfBK8ErgSsBKAEjQR0BLAEnwSwBK8EnwSxBLIEoQSxBKEEoASOBLAEdASzBLAEjgShBLIEtASzBI4EjwSPBLUEswSPBJEEtQS0BJAEoQS2BKMEogS2BKQEowS3BKYEuASlBKYEtwSYBLkEogS6BJkEpQS6BJoEmQSbBJoEuwSoBIkEvASJBKoEvASrBJ4EvQS+BI0EnQSLBL0EngSLBL8EvQStBI0EvgS/BIwErgSLBIwEvwSwBMAErwSwBMEEwASwBLMEwQTCBLMEtQTCBMEEswTDBLQEsgTEBLcEuATEBLgExQSiBLkExgSiBMYEtgS2BMYExwS3BLoEpQSYBKcEuQTIBJoEugS7BJoEyATJBKcEqASpBJsEuwSqBMoEvASuBMsEvwStBMwErASsBMwEoASvBMsErgTABM0ErwTNBMsErwTOBKAEzASyBLEEzgSxBKAEzgSyBM8EwwTQBMQExQTQBLcExATRBLkE0gS5BNEExgTGBNEExwTHBNEE0wTQBNQEtwS3BNQEugTIBLoE1AS5BNUE0gTJBNUEpwSnBNUEuQTWBKkEuwScBKkE1gSqBNcEygSrBNcEqgS9BNgEqwS9BL8E2QS/BMsE2QTaBM0EwATaBMAEwQTaBMEE2wTPBLIEzgTbBMEEwgTcBMMEzwTdBNEE0gTeBNQE0ATeBMgE1ATVBN0E0gTVBN8E3QTRBN0E0wTdBOAE0wTTBOAE4QTeBOIEyATiBOMEyATfBNUEyQTjBLsEyASoBLwEyQTkBJ0EnASrBNgE1wSdBOUEvgTNBOYEywTnBM4EzATaBOYEzQTnBM8EzgTbBMIE6ATpBOIE3gTjBOIE6QTJBOoE3wTJBOsE6gTfBOoE3QS7BOME1gTJBOwE6wS8BOwEyQS8BMoE7ATkBJwE1gTlBJ0E5AStBL4E5QS9BO0E2AS9BNkE7QTuBMwErQTLBOYE2QTmBNoE7wTvBNoE2wTvBNsE6ATvBOgE8ATxBNwE8gTyBNwEzwTyBM8E5wTzBOME6QTzBNYE4wTsBPQE6wTzBPUE1gTkBNYE9QTKBNcE7ATYBPYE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H3CuB/xvrgdQcq4HE3CuB+RurgdWcK4H9G6uBx9wrgf2ca4HwHKuBxVzrgdpb64Hq3KuB4ZtrgcibK4HTm2uB8Vtrgcwcq4HpHCuB6Zsrgdvba4HEW2uB+Jqrgfdaq4HYWuuBy9urgcQb64H/2yuB+9srgeUaa4HqW2uB7ZmrgeMaq4Hp2yuB+Frrgfdb64HFWuuB49qrgcja64HO2uuB6Znrgcgaq4HVWauB1RprgczY64H4WmuB8lorgePaK4H0mmuB6xnrgeraK4HPGauB35rrgfFaK4HsWeuB8lmrgejZ64Ho2euB4Bmrgcuaa4HiGquB9RkrgdFZq4HxWquBz5krgdAZK4H+WOuB+ZlrgezZa4HxmiuB+dnrgffZa4HM2OuBzNjrgeOZq4HM2OuBzNjrgczY64Hv2OuB4hjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgeVZK4HM2OuBzNjrgczY64HSGOuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuB55rrgencK4HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuB3dkrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgczY64HM2OuBzNjrgeXZK4HlGOuBzNjrgczY64HM2OuBzNjrgeSY64HY2OuBzNjrgcmZa4Hh2OuBzNjrgczY64HhWOuBzNjrge5Y64HbWOuB+BkrgczY64Hn2auBxVlrgcuZa4H02SuBwpmrgczY64HemeuB+FjrgczY64HGmeuB0Borge9Zq4HGWiuB8JmrgfBZ64HN2WuB1hsrgesZq4HAWiuB41rrgfhZa4HYWquB5Nprgdsa64HbWmuBxNqrgdbZ64HJWeuB5xprgdPcq4HhWquBxZprgd5a64HO2quB896rgfieK4H9GmuB95rrgcTa64Hf2euB/dprgd1ca4HHG6uB6Nrrgdna64HB2quB8dqrgd0bK4HdGmuB41yrgdWY64Hr3CuB6Burgcxba4HzWuuB+xrrgdVbq4H622uB+5srgeobK4HRnKuBxZurgdAbq4H/W6uB6Bwrgfxbq4Hk3SuB6lvrgenb64HTG+uBwlwrgdJcK4HgnCuB3Jwrgcjc64Hb26uB0NvrgfVca4H3W+uB8xvrgfPcq4HGHeuB3lyrgfSca4HHnKuB/1xrgfcc64HAnKuB/hyrge1cq4HvXKuB8Vyrgf0cq4HLHSuB7tzrgdDda4H4XOuB25zrgfCcq4HcnSuB4Z0rgePdK4HeXSuBytyrgckdK4HFHWuB5h0rgdVdK4HhneuB4N1rgeqdq4H2XWuB792rgfzdq4HyXSuB7J1rgfwda4HCnauB3V1rgdIda4HOHWuB5h0rgeOd64HYXiuB4t0rgffd64H33muB1p3rgf9dq4HVHmuB0x4rgfhdq4HSXauBxF7rgfHeq4H7HquB9t7rgcNeq4HOHmuB7B6rgcLea4HEHquB3B6rgdzea4HhHyuB3h8rgd6e64HbnuuB+56rgdLe64Ho3yuB2R9rgdNfa4HYX2uBzR8rgcOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEADgsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQAOCwEOAAsBAA4LAQ4ACwEOAAsBDgALAQ4ACwEOAAsBDgALAQAOCwEOAAsBDgALAQ4ACwEOAAsBDgALAQAOCwEOAAsBAA4LAQAOCwEOAAsBAA4LAQAOCwEADgsBAA4LAQ4ACwEOCwABDgsAAQ4ACwEOAAsBDgALAQ4ACwEOAAsBAA4LAQ4ACwEADgsBAA4LAQsADgEOAAsBDgsAAQ4LAAEOCwABDgALAQ4ACwEADgsBAA4LAQAOCwEADgsBAA4LAQAOCwEOCwABDgsAAQ4LAAEOCwABDgsAAQ4LAAEACw4BAAsOAQALDgEOCwABDgsAAQ4LAAEOCwABDgALAQ4LAAEOAAsBAA4LAQ4ACwEADgsBAA4LAQALDgEACw4BAAsOAQAOCwEACw4BAAsOAQALDgEADgsBAA4LAQsOAAELDgABCw4AAQsOAAELDgABAAsOAQsOAAELAA4BCw4AAQALDgEACw4BAAsOAQAOCwEACw4BAAsOAQALDgEACw4BAA4LAQALDgEADgsBAA4LAQALDgELDgABCw4AAQsADgELAA4BAAsOAQALDgEACw4BAAsOAQAOCwELDgABCwAOAQsADgELAA4BAAsOAQsADgEACw4BAAsOAQAOCwEACw4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQALDgELAA4BCwAOAQsADgELAA4BCwAOAQALDgELAA4BAAsOAQALDgELAA4BCwAOAQsADgELDgABCwAOAQsADgELAA4BCwAOAQsADgEACw4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQALDgEACw4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgELAA4BCwAOAQsADgH9AgAA/gEAAP0CAAD9AgAA/QIAAP4BAAD+AQAA/QIAAP0CAAD8AwAA/AMAAPsEAAD7BAAA9gkAAP0CAAD9AgAA/QIAAPsEAAD6BQAA+wQAAPsEAAD3CAAA9gkAAPUKAAD1CgAA/QIAAPoFAAD7BAAA9gkAAPYJAAD1CgAA9gkAAPYJAADzDAAA/gEAAP4BAAD+AQAA/QIAAPsEAAD1CgAA+gUAAP0CAAD9AgAA/AMAAPkGAAD1CgAA8wwAAPEOAAD6BQAA+wQAAPsEAAD7BAAA+wQAAPsEAAD0CwAA8g0AAPMMAAD0CwAA/QIAAPsEAADzDAAA9AsAAPINAAD6BQAA+QYAAPEOAAD5BgAA8wwAAPQLAADzDAAA7xAAAP0CAAD5BgAA7BMAAPINAAD7BAAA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HgAaABIAHAAfABwAEgAcAB8ALgAhAB0AHgAuAB8AIAAhABgAHQA/AC4AIAA/ACAAFwBLAD8AFwAoABcAGAAoAEsAFwAoABgAIQApACIAJQAiAAUAJQAjAAUAIgAjACQABQAqABkADwApACUALAAaACwAJQAmABsAGQAbACYAJwAsABoALQAtABoAHAAbACcAHgAeACcAIQAuAD4AHAAoACEALwAZACoAKwAZACsAJgAcAD4ALQAuAFQAPgAvACEAJwAyADEAMAAyADMAMQA1ADAAMQBDADAANQA0ADUAMQA0ADEAMwA5ADUANAA2ADQAMwA2ADMANwA4AEMANQA4ADUAOQA2ADkANAA5ADYARQBFADYANwBHACIAKQAqADoAKwA7ACYAKwAsAEcAKQAsAEgARwA9ACYAOwBIACwAPAA9ACcAJgAtADwALAAtAD4APAA9AC8AJwBUADwAPgBKAFQALgA/AEoALgBvACgALwBAADAAVQBWADAAQAAwAFYAMgBWAF0AMgAyAF0AMwBdAEIAMwBBAFUAMABDAEEAMAA3ADMAQgA3AEIARgBBAEMATgBEAE4AQwBEAEMAOABEADgAOQBFAEQAOQBFADcAWABYADcARgAkAA4ABgAOAI0AKgA8AFEASAA8AFMAUQBUAFMAPABJAC8APQBlAEoAPwBLAGUAPwCIAEsAKABvAIgAKABvAC8ASQBMAEAAVQBMALoAQABAALoAVgBBAF4AVQBNAF4AQQBOAE0AQQBYAEYATwBqAFAARwBHACMAIgBQACMARwArAFIAOwBSAD0AOwBHAEgAUQBJAD0AUgBKAFoAVABMAFUAZgBnAFcAQgBdAGcAQgBmAFUAXgBXAEYAQgBPAEYAVwBYAEQARQCNAIMAKgArADoAWQBHAG0AagBZAFIAKwBHAGEAbQBRAGEARwBhAFEAUwCAAFMAVABaAIAAVABlAFoASgCIAGUASwBmAFwATABbAFwAZgBcALoATABmAF4AaABEAE0ATgBfAFgATwBfAE8AYACDADoAKgBiAFIAWQBiAEkAUgBjAEkAYgBuAGEAUwBuAFMAgABkAEkAYwBaAIcAgACRAG8ASQBJAGQAkQBdAHEAZwByAFcAZwByAE8AVwByAGAATwBNAGgAXgBzAGgATQBqAGkAUABQAGsAIwBpAGsAUAAkAI0ADgA6AGwAWQCDAGwAOgBiAFkAbABhAHUAbQBuAHUAYQBbAGYAcAC6AHgAVgBWAHgAXQB4AHEAXQBnAHEAeQB5AHIAZwBmAIEAcABoAIEAZgBoAHwAgQBzAHwAaABYAE0ARABfAGAAiwCCAGkAagAkAJkAjQBtAIIAagBtAIQAggB0AGIAbAB1AIQAbQBuAH4AdQBuAIUAfgB2AGQAYwCAAIUAbgClAIgAbwCRAKUAbwCRAGQAdgCSAHcAcABwAHcAWwB3AFwAWwCBAJIAcAB6AHIAeQB7AHIAegB7AGAAcgB7AIsAYADFAHwAcwBrAGkAggBrAK4AIwB9AGIAdAB1AI8AhAB9AGMAYgCPAHUAfgB/AGMAfQB/AHYAYwCGAIUAgACHAIYAgACkAFoAZQCTAHcAkgB5AHEAigCBAHwAlgBfAE0AWACLAJcAXwCuACQAIwAkAK8AmQBsAIMAjgCOAHQAbAB/AH0AdACPAH4AkACFAJAAfgC3AIcAWgCIAKQAZQClALgAiACJAJMAkgB4AJQAcQCKAHEAlACBAKgAkgCBAKwAqACsAIEAlgCeAIsAewDFAJYAfADFAHMATQBfAMUATQCMAGsAggCDAI0AjgCEAIwAggCEAJoAjACOAH8AdACOAJsAfwCEAI8AmgCQAJwAjwCFAKIAkAB2AH8AmwCiAIUAowCGAKMAhQC2AKMAhgC3ALYAhgCHALcAhgCkALcAWgCVAHkAigCVAHoAeQCVAHsAegCVAJ4AewCLAJ4AlwCYAIwArQBrAIwAmAAkALsArwCZAJ8AjQCOAI0AnwCtAIwAmgCPALMAmgCcALMAjwCiAJwAkACbAJ0AdgCmAHYAnQCmAKUAkQCRAHYApgCoAIkAkgCWAOIArAABAeIAlgDFAAEBlgAkAK4AuwCfAKAAjgCOAKAAmwCaALEArQCbAKAAoQCzALEAmgCbAKEAnQCnAIkAqACJAKkAkwCKAJQAqgCrAIoAqgCrAJUAigCYAK4AawCvALAAmQCfALAAoACZALAAnwCgALIAoQCxALMAvgC0AKEAsgCzAL8AvgC0AJ0AoQCcAL8AswDAAL8AogCiAL8AnACdALQAtQCjAMAAogC2AMAAowC4AKQAiAD0ALgApQCnAKkAiQCTAFwAdwB4AKoAlACsAKcAqACsAMQApwCsAPcAxACsAOIA9wCtAMYAmACuAJgAxgC7AL0ArwCwAL0AoACvAL0AsACtALwAxgC9ALIAoACxALwArQC8ALEAvgDXAL4AvwDBAJ0AtQC2AN4AwADCAJ0AwQCmAJ0AwgDeALYAtwDzAN4AtwDzALcApADCAKUApgDCAPQApQDDAKkApwBcALkAugC6AMwAeADMAKoAeACnAMQAwwDOAJUAqwDHAK4AxgCuAMgAuwDHAMgArgC7AMgAyQC9ALsAyQC8AMoAxgDLAL0AyQDLALIAvQDKALwA1QDTALIAywC+ANUAvADTALQAsgDVAL4A1wDTAN0AtQC1ALQA0wDZANcAvwDBALUA3QAKAaQAuADEAOEAwwDNAM4AqwDGAM8AxwDQAMcAzwDQAMgAxwDRAMgA0ADRAMkAyADKAM8AxgDPAMoA1ADRAMsAyQDPANQA0ADQANIA0QDQANQA0gDTAMsA0QDVANYAygDKANYA1ADRANIA0wDUANgA0gDUANYA2ADSANgA0wDaANUA1wDVANoA1gDWANoA2wDWANsA2ADYAN0A0wDZANoA1wDvANgA2wDZANwA2gDYAO8A3QC/ANwA2QDfAN0A7wDfAMEA3QDAAN4AvwDeANwAvwDfAMIAwQAKAfMApAD0AAoBuAD2AKkAwwD2ACYBqQDhAPYAwwDgAKsAqgDNAKsA4ADEAPcA4QDjAOUA5wDkAOUA4wDkAOYA5QDrAOcA5QDpAOUA5gDrAOUA6QDqAOkA5gDoAOcA6wD8AOcA6ADbAOgA6wDsAOsA6QDbAOsA7ADwAOkA6gDsAOkA8ADaAPwA6ADtAPwA2gDaAOgA2wDbAOwA7wDcAO4A7QDcAO0A2gDvAOwA8ADcABEB7gDvAPAA3wDfAPAA8QDcAN4AEQHxAMIA3wDCAPEA8gAJAQgB3gDzAAkB3gALAfQAwgDCAPIACwH1ACYB9gDMAOAAqgDhAP4A9gA9AQEBxQCXAD0BxQD5AOcAAgH5AOMA5wDjAPkA5AD5ACAB5ADkACAB5gAgAfoA5gD7AOYA+gDqAOYA+wD8AAMBAgHnAPwAAgEEAQMB/AD9AOoA+wDuAAQB/ADwAOoA/QDuAPwA7QDeAAYBEQHwAP0A8QAIAQYB3gD0ACwBCgETAfUA9gATAfYA/gD3AP4A4QD3APgA/gD3AOIA+AD4AOIAHAEBARwB4gAfAQIBDAEfAfkAAgEgARYB+gADAQwBAgEQAfsA+gD7ABABBQEFAf0A+wDuABgBBAERARgB7gD9AAcB8QAHAfIA8QAKAQkB8wALASwB9AC6ALkAzADNAOAAFQE7ARwBAQE9ATsBAQENAR8BDAEXAfoAFgEXARAB+gADAQ4BDAEPARABFwEQAQ8BBQEEASIBAwEDASIBDgEiAQQBGAEYAREBEgEGARIBEQEHAf0ABQEGAQgBGQEJARkBCAE2AQkBCgETARQB9QD1AE8BJgEUAU8B9QCTALkAXAD+ACUBEwEVAc4AzQD/AM4AFQH+APgAJQEcARsB+AAeAVkBDAFZAQ0BDAEOAR4BDAEeAQ4BIQEiASEBDgEjAQUBDwEjAQcBBQEaAQcBIwEkASoBEgESAQYBJAEZASQBBgEaAfIABwE2ARkBCQE2AQoBLAE4ASwBCwELAfIAGgElARQBEwGpALkAkwD4ABsBJQEdAVkBHgEgAScBFgEWASgBFwEnASgBFgEoASkBFwEXASkBDwEjAQ8BKQEYASoBIgEqARgBEgEZAUIBJAE2AU4BGQE4AQsBGgGpACYBuQC5AOAAzAAcATsBGwEvAT0BlwAwAR0BHgEhATABHgEwASEBMgEzASkBKAEiATQBIQEhATQBMgEiASoBNAErASMBKQEkATUBKgFBATUBJAErARoBIwFCAUEBJAFOAUIBGQE3ATYBLAE4ARoBKwE5ARQBJQEVAeAALQH/ABUBLQFGAQAB/wBJAfkAHwEoAScBMQExATMBKAErASkBMwEqATUBNAE5AU8BFAG5AEUB4AAtAeAARQH/AC0BOgE6AUYB/wAlARsBVAEbATsBVAE8AS4BAAE9AVUBOwFHAVcBLwEvAS4BRwFIAT4BMAEwAT8BHQE+AT8BMAE/AVkBHQENAUkBHwEyAUgBMAEyAUsBSAE0AUsBMgE0AV0BSwFAASsBMwE1AV0BNAE1AUEBTQFAAUMBKwFgAU4BNgE4ATcBLAE4ASsBQwFTATkBJQFTASUBVAE7AVUBVAFGATwBAAFHAS4BPAH5AEoBIAEnAUwBMQFMATMBMQFMAUABMwE1AV4BXQFNAV4BNQFSAU0BQQFCAVIBQQFCAV8BUgFOAV8BQgFhAWoBOAE4AUMBYQFTAU8BOQFPAUQBJgEtAUUBOgE8AUYBOgFmAT4BSAFJAUoB+QAgAVABJwFIAVwBZgFLAVwBSAFLAV0BXAFRAUABTAFRAUMBQAFhAUMBUQFgAV8BTgFqATcBOAFiAU8BUwEmAWMBuQC5ADoBRQFyAToBuQBWATwBOgFHATwBVgF3AS8BVwFXAUcBZQE+AVgBPwFYAVkBPwFQAVoBJwFaAVsBTAEnAVoBTAFRAUwBWwFoAV4BTQFoAU0BUgFhAVEBawFSAV8BaAFpATYBNwFsAWIBUwFyAW0BOgFTAXMBbAFUAXMBUwFVAXMBVAFzAVUBdgFWAWQBRwE9AXYBVQFkAWUBRwFmAVgBPgFZAa0BDQFcAW8BZgFnAVEBWwFdAW8BXAFdAXABbwFeAXABXQFoAXABXgFgATYBaQFrAWoBYQFiAUQBTwFEAWMBJgFtAVYBOgFtAXQBVgFWAXQBZAF3AT0BLwF3AVcBZQFuAXcBZQF1AW4BZQFlAWQBdQF5AWcBWwFnAXEBUQFRAXEBawFoAXoBcAF8AWsBcQF7AXoBaAFfAXsBaAFgAYgBXwGJATcBagFsAUQBYgFjAXIBuQB+AWwBcwF+AXMBjgF0AYABdQF1AWQBdAF2AY4BcwGCAXYBPQGCAT0BdwGEAVgBZgGtAUkBDQFKAXgBIAFQAXkBWgFbAVoBeQFvAYQBZgFxAWcBeQFvAYUBhAFwAYUBbwFwAXoBhQGHAXoBewF8AX0BawFfAYgBewFpAaMBYAGZAWkBNwGJAZkBNwF9AYkBagFqAWsBfQFEAWwBfgFyAX8BdAFjAX8BcgF0AW0BcgF2AYEBjgGAAYMBdQGCAYEBdgF3AW4BgwGDAW4BdQFYAa0BWQF4AVABIAFQAZQBeQGVAXEBeQGFAXoBlgGGAXwBcQGWAXoBhwGGAX0BfAGHAXsBiAGjAYgBYAGKAUQBfgGKAYsBRAFEAYwBYwGLAYwBRAFjAY0BfwGMAY0BYwF/AY0BdAF+AY4BigGQAYABjQGAAXQBjQGKAY4BjwGBAY8BjgGSAYMBkAGDAYABkAGPAYEBoAGBAYIBoAGRAaABggGRAYIBdwGSAZEBdwGSAXcBgwGTAYQBpAFYAYQBkwF4AZQBUAGhAXkBlAGVAXkBoQGEAaYBpAFxAZUBhgGEAacBpgGFAacBhAGFAZYBpwGYAX0BhgGqAZYBhwGHAYgBqgF9AZgBlwGjAaoBiAGZAYkBlwGXAYkBfQGaAYsBigGbAYwBiwGbAYsBmgGcAYwBmwGNAYwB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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//PrgcEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAf8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAACQAAAAwACQAMAA4AAQATAAIABAABAAIAAQADABMAAQAEAAUAAAABAAUABgAFAAQAAAADAAEABwAFAAYACQADAAAADAAAAAUADAAFAAsACwAFAAcACAADAAkACgALAAcADQAIAAkACwAPAAwADwALAAoADwAKABoADQAJAA4ADgAMAA8AEAAOAA8AGwANAA4AGwAOABAAHQAbABAAEwASAAIAEwARABIAEgAUAAIAFQACABQAFQAEAAIAFQAGAAQAAwAhABMAFgAhAAMAFwAHAAYAFgADAAgAFwAKAAcAFwAYAAoAJAAWAAgADQAkAAgAGgAKABgAGQAaABgALwAkAA0AHAAQAA8AHAAPABoAHAAaACgADQApAC8AGwApAA0AMAApABsAGwAdADAAHQAQABwAHQAcACoAHgARACsAEQAeABIAHgAgABIAEwAfACsAEwArABEAIAAUABIAIAAVABQAFQAgACMAIQAfABMAFQAjAAYALQAhABYABgAjABcAFgAiAC0AFwAjABgAJAAiABYAIwAZABgAJAAmACIAGQAlABoAGgAlACcALwAmACQAGgAnACgAHAAoACoAHQA4ADAAOAAdAEEAQQAdACoAKwAsAB4AKwAfADQAIwAgAJ0AIQAtADQAIQA0AB8AIgA1AC0AOwA1ACIAIwAuABkAJQAZAC4AOwAiACYALwA+ACYAKQA+AC8AKAAxACoAKQA/AD4AKgAxADIAPwApADcAMAA3ACkAMAA4ADcAKgAyAEEAMwArADkAMwAsACsAHgCbACAAIACbAJ0ANAA5ACsALQBKADQALgAnACUANgAnAC4ARwA7ACYAPQAoACcARwAmAD4AMQAoAD0AMgBCAEEANwA4AEkASQA4AEEANABKADkALQA6AEoANQA6AC0ATAA6ADUATAA1ADsARQA7AEcANgA8ACcAJwA8AD0AMQA9AEAAQAAyADEASAA+AD8APwA3AEgASQBBAEIAOQBEADMAQwBEADkARAAsADMAcQAeACwAOQBKAEMASwBKADoAOwBFAEwALgBGADYAPAA2AEYATQA9ADwARwA+AE8ATwA+AEgAUgAyAEAAQgAyAFIAUQBIADcAUQA3AEkAQgBWAEkAVgBCAFIASgBXAEMAOgBTAEsATABTADoATABZAFMARQBHAFoAWgBHAFQATQBOAD0AVABHAE8ATgBAAD0AUABAAE4AUABSAEAAXwBPAEgAUQBfAEgAVgBRAEkAcQCbAB4AWABXAEoAWABKAEsAZABYAEsAZABLAFMAIwBGAC4ARQBZAEwAWQBFAFoAXgBUAE8AXgBPAF8AUgBQAFUAYQBSAFUAYABfAFEAUQBWAGAAaABWAFIAaABSAGEAVwBiAEMAYgBEAEMAIwBzAEYAPABGAFsAWwBNADwATQBdAE4AXABdAE0AbABaAFQAVAB0AGwAXQBQAE4AdABUAF4AVQBQAF0AZwBeAF8AYABnAF8AeQBgAFYAaAB5AFYAbwBiAFcAVwBYAG8AbwBYAGMAZABjAFgAUwByAGQAUwBpAHIAWQBpAFMAaQBZAGoAWQBaAGoAZQBNAFsAXABNAGUAdABeAG4AVQBdAGYAVQB3AGEAdwBVAGYAZwBuAF4AdwBoAGEAdwB6AGgAeQBnAGAAcgBjAGQAcwBbAEYAWgB8AGoAbAB8AFoAawBdAFwAawBtAF0AdABuAHUAZgBdAG0AgAB5AGgAegCAAGgAYgBwAEQAewBjAHIAagCCAGkAfACCAGoAXABlAH0AbAB+AHwAfQBrAFwAdAB+AGwAbQB4AGYAdgB1AG4AdgBuAGcAdwBmAHgAeQB2AGcAbwBjAHsAcgCGAHsAcgCHAIYAaQCHAHIAaQCIAIcAggCIAGkAawB/AG0AdQB+AHQAeABtAH8AgQB6AHcAeACBAHcAhQB2AHkAgACFAHkAgQCAAHoAbwBwAGIAjABwAG8AewCMAG8AWwBzAIMAgwBlAFsAjwBlAIMAfACOAIIAjwB9AGUAfAB+AI4AfwBrAH0AdQCQAH4AkAB1AIoAeAB/AIQAigB1AHYAeACEAIEAhQCKAHYAgACLAIUAiwCAAIEAcACZAEQAewCNAIwAhgCNAHsAcwAjAJ0AfwB9AIkAjgB+AJAAkgCKAIUAiwCSAIUARABxACwAhgCcAI0AmwCuAJ0AhwCcAIYAiACtAIcAiACeAK0AiACCAJ4AggCOAJ4AjwCJAH0AkAChAI4AkQB/AIkAkQCEAH8AigCjAJAAlQCjAIoAkgCVAIoAlwCBAKUApQCBAIQAlgCSAIsAlgCBAJcAiwCBAJYAmABwAIwARACZAHEAmgCMAI0AmACMAJoAnACaAI0AhwCtAJwAcwCgAIMAcwCTAKAAjgChAJ4AgwCgAI8AoACUAI8AjwCUAIkAlACRAIkAowChAJAApQCEAJEAmACZAHAApgCaAJwArQCmAJwAnwCtAJ4AoQCfAJ4AowCiAKEApACiAKMAlQCkAKMApQCxAJcAsQClAJEAkgCkAJUAqQCSAJYAqQCWAKoAqgCWAJcAmgCsAJgArACaALUAtQCaAKYAnQCTAHMAkwCnAKAArwCfAKEAlACgAKcAogCvAKEAsQCRAKgAqACRAJQAqwCXALEApACSAKkAqgCXAKsAmQCYALIArACyAJgApgC2ALUApgC4ALYApgCtALgArgC6AJ0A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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uBwQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIB/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAADAAEAAgADAAAAAQAEAAAAAwAFAAMAAgAEAAMABQAXAAQABQABAA8ABgAHAAEABgAAAA8AAQAIAA8AAAACAAEABwAHAAkAAgATAAgAAAACAAkACgALAAIACgAFAAIACwAEABMAAAAMABMABAAOAAUACwAEAA0ADAAEABcADQAXAAUADgAOABgAFwAPABEABgAQABEADwARABwABgAoABAADwAcAAcABgAIACgADwAcABQABwAHABQACQAIABMAEgAJABQACgAqABIAEwALAAoAFAArACoAEwALABQAFQAMACsAEwAWAA4ACwAWAAsAFQAMAB8AKwANAB8ADAANAC8AHwAvAA0AGQAZAA0AFwAZABcAGAAaABkAGAARABAAGwAoABsAEAAIACkAKAASACkACAApABIAKgAVABQAHQAeABYAFQAdAB4AFQArAB8APgAOABYAIAAgABgADgAYACAAIQAvAC4AHwAaABgAIQAaACEAJQAlACEAIgAkABkAGgAkABoAJQAjAC8AGQAjABkAJAAjACQAJgAkACUAJgAyACMAJgAzABsAJwAbADMAEQAoACcAGwA9ACkAKgAqACsAPQA9ACsAPgAWAB4ALAAsAC0AFgAfADQAPgAWAC0AIAAfAC4ANAAgADAAIQAhADAAIgAvADYALgAlACIAMQAjADYALwAjADcANgAlADgAJgA4ACUAMQAjADIANwAmADoAMgA6ACYAOAAoAEYAJwApAEYAKABGACkAVwA9AFcAKQAeAB0APwAeAD8ALAAuAEoANAAwADUAIgBKAC4ANgAiADUAMQA2ADcAQwAxADkAOAAyAEQANwAyADoARQA7ADwAJwA8ADMAJwAzAFYAEQBWABwAEQA7ACcARgBXAD0ARwA9AD4ARwAtACwAPwBAAD4ANABBACAALQBBADAAIABKAEAANAA2AFAASgBDAFAANgBCADkAMQBEAEMANwA6ADgATQBTAEQAMgBFAFMAMgBNAEUAOgBXAEcATwA+AFkARwAtAD8ASABIAEEALQBZAD4AQABJAEEASAAwAEEASQBJADUAMABLADUASQBLADEANQBLAEwAMQAxAEwAQgBSADkAQgBRAFAAQwBSADgAOQBeAFEAQwBeAEMARABNADgAUgBTAF4ARABTAEUAVQBVAEUATQBOADwAOwBpAE4ARgA7AEYATgBXAGkARgAUABwAigBPAEcAWACKAD8AFAAUAD8AHQBYAEcAWQBZAEAAYgBaAEkASABiAEAAWwBKAFsAQABKAFAAWwBNAFIAVABmAF4AUwBfAGkAVwBPAF8AVwBPAFgAXwBIAD8AYQBIAGEAWgBJAFoAXABJAFwASwBcAEwASwBbAFAAeABdAEIATABRAHgAUABCAF0AUgBkAHgAUQBSAF0AZQBkAFEAXgBlAFQAUgBmAGQAXgBoAE0AVABmAFMAVQBnAGYAVQBVAE0AaABWAKEAHABZAGAAWABzAGAAWQBiAHMAWQBiAFsAdQBjAEwAXAB1AFsAeABjAF0ATABoAGcAVQCBAE4AaQAcAKEArQCtAIoAHABYAHsAXwBYAGAAewBaAGEAagBqAFwAWgBcAGoAawB1AHMAYgBsAFwAawBuAGMAbQBjAGwAbQBjAFwAbABvAG4AbQBxAHAAbgBwAGMAbgBwAF0AYwBxAG4AbwByAF0AcAB4AGQAhQByAGUAXQCHAGQAZgCHAH8AZABUAHoAaACHAGYAZwB6AGcAaABOAIkAPACqADMAPACCAIEAaQBfAIIAaQBfAHsAggBgAHMAfABhAD8AdABhAHQAagB+AGwAawBtAGwAdgBsAHcAdgBsAH4AdwB2AG8AbQB2AHcAcQB3AHAAcQB3AHIAcAB2AHEAbwB/AIUAZAB5AHoAVABUAGUAeQCQAIcAZwB6AJAAZwCBAIkATgAzAKoAVgBgAIMAewBgAHwAgwB0AD8AigB8AHMAiwB9AGoAdABqAH0AawBzAHUAiwCLAHUAlwB1AHgAhAB+AHIAdwB4AIUAhACAAGUAcgBlAIAAeQCJAKoAPAB7AIMAggB8AJQAgwB8AIsAlABrAH0AjACMAH4AawCEAJcAdQCGAHIAfgCFAI4AhACAAHIAhgCOAIUAfwCPAI4AfwCAAJ4AeQCPAH8AhwCeAHoAeQCeAIgAegCIAJAAegCgAIkAgQCRAIEAggCgAIEAkQCRAIIAkgCDAJIAggCDAJMAkgCUAJMAgwCGAH4AjQCZAI8AhwCZAIcAkACIAJkAkAB0AIoAlQCLAKMAlACVAH0AdACWAH0AlQCXAKMAiwCWAIwAfQCcAH4AjACNAH4AnACmAJcAhACOAKYAhACnAKYAjgCeAIAAmACYAIAAhgCPAKcAjgCpAIgAngCfAJkAiACgAKoAiQCSAKwAkQCTAJoArACTAKwAkgCUALgAkwCjALgAlACVAJsApACVAKQAlgCwAKMAlwCWAJwAjACdAI0AnACmALAAlwCdAIYAjQCdAJgAhgCeAJgAqQCPAKgApwCoAI8AmQCfAKgAmQCfAIgAqQCRAKsAoACrAJEArAC4AJoAkwCiAJsAigCVAIoAmwCuALgAowCkAKUAlgCwAK4AowCcAJYApQCwAKYAsgCmALQAsgCzAJgAnQC0AKYApwCnAKgAtACzAKkAmACfAL0AqACpAL0AnwC1AKoAoAC1AKAAqwCsAMAAqwCsALYAwACsAJoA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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64HBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgH/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAAIAEwAAAAQAAgAAAAUABAADAAsAAgAEAAsAAQACAAsABAAGAAYABAAFAAwACwAGAAcAAAAPAAAABwAIABMAEAAAAAAACAADAAQAAAADABQAAwAIAAkAEwABAAEAEwACAAUAAwAKAAEAFwAJAAYABQAKAAwAAQALABcAAQAMAAwABgANAA0ABgAKAAwAHgAXABAADgAPABAADwAAABMAEgAOABMADgAQAAcAEQAIABEAFAAIABsAEgATAAkAGwATABUAAwAUAAoAAwAVAB0AGwAJABcAHQAJAAoAFgAYAB8ADQAKAB8ACgAYAA0AKQAMACkADQAfACkAHgAMAA4AIAAPABkAIAAOAA8AGgAHACAAGgAPAC0AGQAOAAcAGgARABIALQAOAC0AEgAhABEAHAAUABIAGwAhABUAFAAcAAoAFQAWABsAJAAiAB0AJAAbADMAHQAXADMAFwAeAB4AKQAoADMAHgAoACgAKQArABkALAAgAC4AIQAbACIALgAbABUAIwAWACMAJQAWABYAJQAnACcAGAAWACQAHQAmACYAHQAzACoAHwAYADMAKAA5ADIAKQAxACkAHwAxADEAHwAqACgAKwA5ADIAKwApACwAGQBXACEANAAtACIALwAuAC4ALwA1AC8AIgAkADAAJwAlADYALwAkAD0ANgAkACQAJgA9ACcARgAYAEYAKgAYAD8AMwA5ACoAOgAxABkALQA0AFcAGQA0ACEAQgA0AC4AQgAhAEIALgA1ADUALwA2ADoAKgBGAEcAOQArADwAMgAxADsARwArACsAMgA7ABEAGgAcACMAFQA3ACUAIwA3ADcAMAAlADgAMAA3ACcAMABGAD0AJgAzAD8APQAzAD8AOQBHADoAPAAxAEEARwA7ADIAPAA7AFcANABKADQAQgBKADUAQwBCABwAGgA3ADUAVABDADcAFQAcADYAVAA1ADYAWQBUAEQAMAA4AEQAPgAwAD0ATAA2AD4ARgAwAEYAPgBFAEUAQABGAD8ARwBPAEkAPAA6AEgAQQA7AEgAOwA8AEIASwBKAEsAQgBDAGMAOAA3AFkANgBMAD0AVQBMAFwAVQA9AE8AXAA9AD0APwBPAFIAOgBGAFIARgBAADoAUgBJAE8ARwBQAEEAUABHAFEASAA8AFEAPABJAFcASgBqAEMAUwBLAEMAVABTAE0APgBEAE4ARQA+AE4APgBNAE4AQABFAFYAXABPAFAAVgBPAGAAZwBBAGAAQQBIAFEAYABIAGIAUQBJAGIASQBSAFgAagBKAEoASwBYAFMAWABLAGMARAA4AEwAdwBZAFUAdwBMAFUAXABbAF4AVgBQAFAAQQBnAGEAYABRACAAoQAaAFMAawBYAFQAWQBTAEQAYwBaAFoATQBEAFsAdwBVAGQATgBNAEAATgBdAEAAXQBmAFwAVgBtAGUAbQBWAFIAQABmAF4AZQBWAFIAXwBiAGcAXgBQAGIAYQBRAGkAagBYAGsAaQBYAKEAbAAaAFMAegBrAGwANwAaAFkAegBTAFkAdwBwAFsAcgB3AF0ATgBkAHIAWwBcAHIAXABtAGYAXwBSAGEAZwBgAHYAYQBiAF8AdgBiAFcAagB+AFcAaAAsAGsAbwBpADcAbABjAFkAcAB6AHEATQBaAE0AcQBkAHQAbQBlAG4AXwBmAF4AdQBlAGcAdQBeAHwAZwBhAH8AbwBrAHEAcwBkAF0AZABzAHIAbQCBAGUAhwB0AHUAhwBlAG4AdgBfAHwAdQBnAH0AfABhAHYAfQBhAGoAaQCKAG8AigBpAHAAdwCDAHIAhQB3AHEAewBzAHgAXQBzAF0AeABmAIEAbQB0AHgAbgBmAHYAbgB5AHwAggB1AI4AfQB2AGgAIAAsAGoAigB+AHoAfwBrAHcAhQCDAHgAcwB7AIcAgQB0AHUAggCHAHYAeQCOAHoAkQB/AHoAgwCRAHoAcACDAGMAbACEAIQAWgBjAIMAhQCZAIAAcQBaAHsAcQCAAHIAgQCFAHgAewCGAJ0AgQCHAIwAeQBuAHgAjABuAIIAfAB9AI4AggB9AIoAbwCQAH8AkABvAJAAfwCRAIUAgQCcAI0AhwCCAI4AeQCIAIkAggCOAH4AjwBXAFcAjwBoAJkAkQCDAIAAWgCEAIYAewCAAJwAgQCTAHgAhgCLAJ0AkwCBAI0AnQCHAIwAnwB5AJ8AiAB5AI4AiACJAKEAIABoAJUAfgCKAJUAigCWAJAAlgCKAJcAkACRAJcAkQCjAJkAowCRAIUApQCZAJIAhgCAAKUAhQCcAJIAiwCGAIwAeACLAJ0AqACTAJ4AnQCNAI0AggCeAJ4AggCJAJ4AiQCUAJQAiQCIAI8AfgCVAJcAlgCQAKMAqwCXAIQAbACbAJkAmgCjAJsAgACEAKUAmgCZAJIAgACbAKgArACTAKAAjACLAJ4AqACdAJ8AjACgAKkAngCUAIgAnwCUAKoAjwCVAKoAlQCWAJcAsgCWAKIAmABsALQAqwCjAGwAmACkAGwApACbALQAowCaAJIAmwCmAJwAmgClAKwAmgCcAJMArACcAIsAkgCmAKcAiwCmAKcAoACLAKAApwCvAJ4ArgCoAK4AngCpAKkAlACfALcAqQCfAJ8ArwC3AJ8AoACvALEAjwCqAKoAlgCyAJcAugCyAKsAugCXALoAqwC0AL8AmwCkALQAmgC9AKYAmwC/AL0AmgCsAKwAtQC9ALUArACoAK8ApwCtAKgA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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//PrgcEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAf8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAADQAAAAEADQAOAAAABQACAAMABQADAAYABAAVAAIABAACAAUACAAEAAUACAAFAAAAAAAFAAYAAQAGAAcACQABAAcAAAAGAAEAGAAEABsAGwAEAAgACgABAAkADwABAAoADwANAAEADwAKAAsACAAMABsADgAIAAAADAAIAA4ADgANAA8AHgAMAA4AHwAeAA4AAgARABAAAgAQABIAAgASAAMAFQARAAIAAwASABMAEwAWAAMABgADABYABAAUABUAFgAHAAYAFgAXAAcABAAYABQAFwAJAAcAGQAKAAkAGQAaAAoAGgALAAoAGgAcAAsAHQALABwAHQAPAAsADAAlABsAKAAOAA8AKAAPAB0AKAAdACcADAAeACUADgAoAB8AEQAqACAAEQAgACEAEQAhABAAEQAVACoAKgAUADUAFQAUACoAFAAsADUAFgAiABcAFwAiACMAGAAsABQAGAA4ACwAGQAkABoAHAAaACQAGwA4ABgAHAAmAB0AGwAuADgAGwAlAC4AHQAmACcAHgA5ACUAHgA6ADkAHwA6AB4AOgAfAEEAQQAfACgAIQAgADEAIQApABAAEgAQACkAKQA0ABIANAArABIAKwATABIAKwAWABMAFwAjADcANwAJABcAJAAtABwAJgAcAC0AOQAuACUAJwAvACgAKAAvADAAKAAwAEEAMgAhADEAKQAhADIAIAAqADMAKgA1ADMANgAWACsALAA9ADUAFgA2ACIAJAAZAGwAJABOAC0APgAmAC0ARQA4AEYALgBGADgAPwAnACYAUgBGAC4AOQBSAC4ALwAnAD8AUwBSADkAUwA5AFQAOQA6AFQAMABVAEEAVAA6AEcARwA6AEEASAAxAEkAMQBIADIAOwApADIAIAAzAEkAIABJADEAOwA0ACkAPAArADQAQwAzADUANgArADwAPQBDADUAIgA2ACMAPQAsAEQACQBsABkAOABEACwAOABFAEQAPgAtAE4AJgA+AD8ALwA/AEAAQAAwAC8ARwBBAFUASABCADIAPAA0ADsAQwBJADMAPQBXAEMANgBYACMAPQBEAFcANwAjAGQAJABsAE4ARgBNAEUAUAA/AD4AVgAwAEAAVQAwAFYAXQBUAEcAQgBfADIAPAA7AEoAYQBJAEMASwA2ADwAYQBDAFcAWAA2AEsAZAAjAFgATAAJADcARQBlAEQAZQBFAE0APgBOAE8ATQBGAGYATwBQAD4AZgBGAFIAUABRAD8AUQBAAD8AWwBTAFQAWwBUAF0AaABdAEcAVQBoAEcAXgBCAEgAMgBfADsAXgBJAGAASABJAF4ASgA7AF8APABKAEsAawBXAEQATAA3AGQARABlAGsAZgBSAGcAUwBnAFIAWwBnAFMAVgBAAFwAaQBoAFUAaQBVAFYAaQBWAFwASQBhAGAAYwBYAEsACQBMAFkAWQBsAAkAbQBlAE0ATQBmAG0AiQBPAE4AWgBRAFAAXABAAFEAXQB0AFsAagBLAEoAVwB9AGEAYgBjAEsAVwBrAH0AZABYAGMAiQBOAGwAWgBQAE8AZwBbAHQAXABRAHUAbwB0AF0AdQBpAFwAaABvAF0AcABCAF4AXgBgAHAAYQCFAGAAYgBLAGoAhQBhAH0AZgByAG0AZgBzAHIAbgBRAFoAcwBmAGcAdABzAGcAdQBRAG4AewBvAGgAewBoAGkAQgCOAF8AcABgAIMAXwBxAEoAYACFAIMAcQBqAEoAawCAAH0AeABMAGQAeABZAEwAZQBtAIAAawBlAIAAeQBuAFoAbgB2AHUAggB0AG8AdwBxAF8AeABkAGMAbQCHAIAAcwCLAHIAiwBzAIEAgQBzAHQAdgBuAHoAgQB0AIIAfABpAHUAdgB8AHUAewCCAG8AfAB7AGkAcACOAEIAjgB3AF8AfgBqAHEAfgBiAGoAfwBiAH4AfwBjAGIAfQCAAIYAeABjAH8AiQBsAIgAbQCRAIcAcgCRAG0AiQBaAE8AeQBaAIkAcgCLAIoAegBuAHkAdgB6AKUAdgClAHwAewCMAIIAjAB7AHwAhACNAHAAcACDAIQAfQCGAIUAgACQAIYAhwCQAIAAcgCKAJEAegB5AJIAgQCTAIsAggCTAIEAmACTAIIAjACYAIIAjQCOAHAAjgCoAHcAqACPAHcAcQB3AI8AmwCDAIUAcQCPAH4AnQCFAIYAnQCbAIUAnwB4AH8AlABZAHgAigChAJEAlgCKAIsAkwCWAIsAkgClAHoAmQB8AKUArQCYAIwArQB8AJkAjAB8AK0AgwCnAIQAmwCnAIMAfgCPAJ4AngB/AH4AkACdAIYAkACwAJ0AhwCwAJAAlABsAFkAhwCRALIAkQChALIAlQCJAIgAlQCiAIkAiQCiAHkAogCXAHkAlgChAIoAeQCXAJIAowCWAJMApACjAJMAmACkAJMAhACnAKYAhACmAI0AjQCmAJoAjQCaAI4AjgCaAKgAjwCoAJwAnACeAI8AngCfAH8AeACfAKAAlAB4AKAAhwCyALAAlgCzAKEApQCuAJkArgClAJIApACYAK0AtwCoAJoAnACoALcAmwCpAKcAngCcAK8AnQCpAJsAlACIAGwAswCyAKEAqgCiAJUAlwCiAKoAvgCzAJYArgCSAKsAqwCSAJcAowC+AJYAowCsAL4AowCkAKwArQCZAK4AtgCaAKYAtwCaALYAtQCnAKkAnAC3AK8AnQC5AKkAngCvALoAnwCeALoAuQCdALAAoACxAJQAuQCwALsAsgC7ALAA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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uBwQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIB/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAAAAAkACwABAAIADgABAAMABAAAAAEABAAFAAQAAwAAAAIAAQAGAAQABQAJAAAABAAJAAQABgAHAAIAAAAIAAkABgAKAAcAAAAMAAkACAAMAAgAFAAKAAAACwALAAkADAAVAAoACwAXABUACwAOAA8AAQAOAA0ADwAQAAEADwAQAAMAAQAQAAUAAwACABsADgARABsAAgASAAYABQARAAIABwASAAgABgASABMACAAeABEABwAKAB4ABwAUAAgAEwAfABQAEwAoAB4ACgAWAAsADAAWAAwAFAAWABQAIgAVACgACgApACgAFQAVABcAKQAXAAsAFgAXABYAIwAYAA0AJAANABgADwAYABoADwAOABkAJAAOACQADQAaABAADwAQABoAHQAbABkADgAQAB0ABQAFAB0AEgARABwAGwASAB0AEwAeABwAEQAdAB8AEwAeACAAHAAUAB8AIQAoACAAHgAUACEAIgAWACIAIwAXADEAKQAxABcANwA3ABcAIwAkACUAGAAkABkALQAdABoAqgAbACYALQAbAC0AGQAcACYAGwAuACYAHAAdACcAHwAuABwAIAAoADUAIAAiACoAIwAjACoAKwA1ACgAMAApADAAKAApADEAMAAjACsANwAsACUAJAAYAKcAGgAaAKcAqgAtACwAJAAmAD0ALQAnACEAHwAvACEAJwAyAC4AIAA0ACIAIQAyACAANQAqACIANAArAEoANwAwADEAPAA8ADEANwAtAD0ALAAmAD4APQA+ACYALgA6AD4ALgAuAEAAOgBAAC4AMgAvADMAIQBAADIAQgAhADMANABCADIANQAqADQANgA2ACsAKgA1ADAASQA8ADcASgA4ADkALAA5ACUALABxABgAJQAsAD0AOAAnADsALwAzAC8AOwBDADQAMwBCADUAUgBJAFIANQBLACsANgBKACsASwBbAEkAMABbADAAPAA6AFQAPgA6AEwAVABMADoAQABMAEEAPwBAAEEATABCAEEAQABGAD8AQQBGAEEAQgBDAEQANABGAE4APwBFAE4ARgBIAEYAQgBSAEgAQgBEADYANABFAEYAUQBRAEYASABHAFEASABbAFoASQBnAFsAPABKAGcAPABxAKcAGABTADgAPQBTAD0APgBfAFMAPgBfAD4AVAAdADsAJwBVAEwATQA/AE0ATABOAE0APwBFAE8ATgBPAEUAUABFAFEAUABSAEkAZQBQAFEAZgBmAFEARwBaAGUASQBLADYAXABoAGcASgBoAEoASwBoAEsAXABdADkAOABMAGAAVAAdAHMAOwBgAEwAVQBNAGEAVQAzADsAVgBiAGEATQBWAEMAMwBiAE0ATgBOAGMAYgBDAFgARABXAFgAQwBPAGMATgBjAE8AawBYADYARABPAFAAawBIAG4ARwBIAFIAbgBuAFIAZQBcADYAWABkAGsAUABZAEcAbgBkAFAAZgBmAEcAWQA4AFMAXQBdAFMAXgBfAF4AUwBUAHIAXwBgAHIAVABVAGEAaQBVAGkAYABXAEMAVgBcAFgAdwBvAFoAWwB3AGgAXAB3AHkAaABnAG8AWwB6AF4AXwByAHoAXwBpAGEAagBzAFYAOwBiAHQAYQBjAHQAYgBsAFgAVwBjAH4AdAB+AGMAawBrAGQAbQCAAG4AZQBlAFoAgAB3AFgAbAB1AGQAZgB1AG0AZABZAHUAZgCIAIAAWgBvAIgAWgCCAG8AZwCCAGcAaAB5AIIAaABdAHAAOQBgAHsAcgBgAGkAewB7AGkAagBhAHwAagB0AHwAYQB9AGwAVwBrAH8AfgB/AGsAbQCRAHYAbgBuAHYAWQCAAJEAbgBsAHgAdwB2AHUAWQCJAIgAbwBdAF4AlQB6AJUAXgByAIoAegB7AIoAcgBqAIQAewBqAHwAhACOAHwAdAB+AI4AdAB4AGwAgQBtAIYAfwCGAG0AdQCHAIYAdQB2AIcAdQCDAHkAdwB4AIMAdwCCAIkAbwCDAIIAeQCUAHAAXQCVAJQAXQB6AIoAlQB7AIsAigCMAHsAhACMAIsAewBWAHMAhQCNAIQAfACFAFcAVgB9AFcAhQCOAI0AfACBAGwAfQCOAH4AmwB/AJsAfgCAAJ0AkQCSAJ0AgACGAJsAfwCHAHYAkQCAAIgAkgB4AIEArgB4AK4AgwCCAJMAiQCTAIIAgwBwAKUAOQBzAB0AqgCNAJgAhACEAJgAjACYAI0AjgCYAI4AmwCBAH0AjwCRAJoAkACRAJ0AmgCHAJAAngCQAIcAkQCbAIYAngCeAIYAhwCJAJIAiACgAJIAiQCTAKAAiQA5AHEAJQCKAKgAlQCKAJYAqACLAJYAigCMAJcAlgCLAIwAlgCZAIwAmACZAJcAjACyAJcAmQCYAJwAmQCZAJAAsgCZAJwAkACyAJAAmgCYAJsAnACsAJoAnQCcAJsAngCcAJ4AkACfAIEAjwCfAK4AgQCjAIMArgCvAKAAkwC0AK8AkwC0AIMAowCTAIMAtACkAHAAlAA5AKUAcQCmAJQAlQCkAJQApgCoAKYAlQCWAJcAqQBzAKsAhQBzAKEAqwCyAKkAlwCFAKsAfQCrAKIAfQB9AKIAjwCsALIAmgCiAJ8AjwCSAKwAnQCtAKwAkgCgAK0AkgCvAK0AoACkAKUAcACwAKYAqACWALAAqACwAJYAqQCuALUAowC1AK4AnwCmALYApAC2AKYAsACqAKEAcwChALEAqwCyAL8AqQC3AL8AsgCiAKsAsQCsALcAsgC1AJ8AswCzAJ8AogCtALcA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/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//Prgf/z64H/8+uB//PrgcEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgEEAAIBBAACAQQAAgH/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAABAAAABwADAAAAAQADAAEAAgAEAAIACgAEAAoACwBAAAAAAwAEAAMAAgA2AEAAAwA2AAMABQAFAAMABAAFAAQACwABAA0ABgABAAYAAgACAAYACAAHAA0AAQACAAgACgAHAAAACQAKABAACwBAAAkAAAANABcAEgANABIABgAGABIADAAGAAwACAAHABMADQATAAcADgAIAA8AEAAKAAgAEAAJAA4ABwALABAAFgAFAAsAEQARAAsAFgASABgADAANABMAFwAMABQACAATAA4AHQAIABQADwAQABUAFgAVABkAFgAbABIAFwAYABIAGwAUAAwAGAAcABMAHQATABwAFwAQAA8AFQARABYAGQAhABgAGwAbABcAHAAYACEAIgAUABgAIgAeABQAIgAeAA8AFAAOADwAHQAfABUADwAfABkAFQA3ADYABQA3AAUAEQAaABEAGQAaADcAEQAoABsAHAAbACgAIQAeACQADwAkAB8ADwAgABkAHwAaABkAIAAoABwAJwAwACIAIQAdACcAHAA8ACcAHQAiACMAHgAfACQAJQAmAB8AJQAgAB8AJgAwACMAIgAjACkAHgAqAB4AKQAqACQAHgAkACoAKwArACUAJAA5ACUAKwAyACYAJQAsADQAJgAgACYANAAtABoAIAAaAC0ANwAvACEAKAAuACcAOgAnAC4AKAAhAC8AMAA8ADoAJwAOAGoAPAAyACUAOQAmADEAMwAxACYAMgAzACwAJgA1ACAANAAtACAANQA4ADkAKwAJAGoADgAsADUANABAAGoACQBBAD4ALgAuAD4AKAAoAD4ALwAvADsAMAAwAD8AIwAjAD8AKQA4ACsAKgBqAFIAPABJADkAOAAyAEgAMQBJAEgAMgBJADIAOQA9ADUALAA+ADsALwA6AEEALgBGAEEAOgA7AEIAMAA8AFIAOgBCAD8AMAApAEMAKgBDADgAKgBqAHAAUgBfAEAANgAtAFoANwBSAEYAOgApAD8AVABUAEMAKQBVAEkAOABIAEQAMQBEADMAMQAzAFAALAA9ACwAUAA9AEUANQA1AEUASwBLAC0ANQBMAFoALQBBAE4APgBOADsAPgA7AFcAQgBCAE8APwBPAFQAPwBHAEMAVABHADgAQwBHAFUAOABKADMARABKAFAAMwBQAEUAPQBMAC0ASwBNAE4AQQBOAFEAOwA7AFEAVwBBAEYATQBWAEQASABWAEgASQBSAFwARgBGAFwATQBXAFMAQgBPAEIAUwBwAGMAUgBHAF4AVQBWAEkAVQBWAFUAWABEAFYASgBLAFsATABfAGoAQABaAEwAWwBNAGAATgBSAGIAXABUAE8AZABHAFQAZABZAEoAVgBYAFkAVgBZAFAASgBZAEUAUABZAEsARQBbAEsAWQBgAFEATgBNAFwAYABTAF0ATwBPAF0AZABkAF4ARwBYAFUAXgBYAF4AWQBZAF4AWwBaAFsAZQBRAGAAYQBRAGEAVwBTAFcAYQBcAGwAYABjAGIAUgBkAF0AaABoAF4AZABmAFsAXgBlAHUAWgBlAFsAZgBnAFMAYQBrAFwAYgBcAGsAbABdAFMAZwBjAGsAYgBdAG0AaABoAGkAXgBeAGkAZgB0ADYANwB0ADcAWgB1AHQAWgBmAHUAZQBhAGAAbABvAGwAawBtAF0AZwBoAG0AcgBpAGgAcgBmAGkAcwB0AF8ANgB1AGYAcwBuAGEAbABvAG4AbAB2AGcAYQBxAGcAdgBxAG0AZwBjAG8AawBjAHAAbwByAG0AcQBzAGkAcgB2AGEAbgBuAHkAdgBuAG8AegBwAHsAbwB6AG8AewB3AHIAcQBqAHsAcAByAHgAcwB0AHUAeAB4AHUAcwB5AG4AegB2AHkAcQB8AHEAeQB8AHcAcQB7AIAAegBqAIAAewBqAIEAgAB4AHcAfQB4AHIAdwCBAGoAXwB+AF8AdAB+AHQAfQB9AHQAeAB6AH8AeQB8AHkAfwB6AIMAfwB/AIIAfACAAIMAegB/AIMAggCBAIMAgAB9AHcAfACCAH0AfACBAF8AgwCDAF8AggCCAF8AfgCCAH4AfQA=`,_l=(()=>{let e=atob(gl),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t.buffer})(),vl=[`head`,`arm`,`hand`,`leg`,`sock`,`boot`,`shirt`,`shorts`],yl=new Map;function bl(e,t){let n=`${e}|${t}`,r=yl.get(n);if(r)return r;let i=[...vl,...e>=0?[`hair${e}`]:[],...t?[`beard`]:[]],a=i.reduce((e,t)=>e+hl.parts[t][0],0),o=i.reduce((e,t)=>e+hl.parts[t][1],0),s=new Float32Array(a*3),c=new Int8Array(a*4),l=new Uint16Array(a*2),u=new Uint8Array(a*4),d=new Uint8Array(a*4),f=new Uint16Array(o),p=0,m=0;for(let e of i){let[t,n,r,i,a,o,h,g]=hl.parts[e],_=new Int16Array(_l,r,t*3);for(let e=0;e<t*3;e++)s[p*3+e]=_[e]/8e3;c.set(new Int8Array(_l,i,t*4),p*4),l.set(new Uint16Array(_l,a,t*2),p*2),u.set(new Uint8Array(_l,o,t*4),p*4),d.set(new Uint8Array(_l,h,t*4),p*4);let v=new Uint16Array(_l,g,n);for(let e=0;e<n;e++)f[m+e]=v[e]+p;p+=t,m+=n}let h=new gr;return h.setAttribute(`position`,new $n(s,3)),h.setAttribute(`normal`,new $n(c,4,!0)),h.setAttribute(`uv`,new $n(l,2,!0)),h.setAttribute(`skinIndex`,new $n(u,4)),h.setAttribute(`skinWeight`,new $n(d,4,!0)),h.setIndex(new $n(f,1)),yl.set(n,h),h}var xl=[`#f0c8a8`,`#e2b08a`,`#cd946c`,`#a8734e`,`#7c5136`,`#54362a`],Sl=[`#17110d`,`#2b1c13`,`#4a3020`,`#7a5230`,`#b98d4f`,`#d9b978`];function Cl(e,t){let n=e*2654435761>>>0,r=()=>(n=Math.imul(n^n>>>15,2246822519)+2654435769>>>0,n/4294967296),i=t??``,a=/^(SN|NG|GH|CI|CM|ML|CD|GN|BF|TG|BJ|GM|SL|LR|AO|MZ|ZM|ZW|KE|UG|GA|CG|GQ|GW|CV|JM|HT|TT|CW|SR|BI|RW|TZ|MG|NE|TD|CF|KM|SO|ET|SS|GP|MQ|GF|BB|GD)$/.test(i)?.92:/^(FR|GB-ENG|ENG|GB|NL|BE|BR|US|PT|CA|DO|CO|EC|HN|CR|PA|ZA|CU|VE|CH)$/.test(i)?.42:/^(DE|DK|SE|NO|AT|IT|ES|GB-WLS|IE|FI|PE)$/.test(i)?.09:.03,o=/^(MA|DZ|TN|EG|TR|SA|IR|IQ|SY|JO|LB|PS|LY|AE|QA|IN|PK|BR|CO|EC|VE|MX|PE|BO|PY|HN|CR|PA|DO|CU|UZ|ID|TH|PH)$/.test(i)?.6:/^(ES|IT|PT|GR|AR|UY|CL|CY|AL|XK|MT)$/.test(i)?.22:.05,s=r(),c=s<a?r()<.55?4:r()<.6?5:3:s<a+o*(1-a)?r()<.65?2:3:r()<.55?0:1,l=/^(SE|NO|DK|FI|IS|DE|NL|PL|CZ|UA|RU|AT|LT|LV|EE|BY|SK)$/.test(i)?.42:.12,u=c>=3?r()<.93?0:4:c===2?r()<.8?0:1:r()<l?r()<.5?4:5:1+Math.floor(r()*3),d=r();return{skin:c,hair:u,hairStyle:d<.07?-1:d<.4?0:d<.74?1:d<(c>=3?.92:.82)?2:d<.95?3:4,beard:r()<.38,boots:[`#f4f4f4`,`#ff5a36`,`#141414`,`#e8ff3c`,`#35c8ff`,`#ff4fa3`][Math.floor(r()*6)]}}function wl(e,t){return`rgb(${[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)).map(e=>Math.max(0,Math.min(255,Math.round(t>0?e+(255-e)*t:e*(1+t))))).join(`,`)})`}var Tl=e=>parseInt(e.slice(1,3),16)*.299+parseInt(e.slice(3,5),16)*.587+parseInt(e.slice(5,7),16)*.114;function El(e,t,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=e;let o=a.getContext(`2d`),s=e,c=s*.86,l=xl[n.skin],u=Sl[n.hair];for(let e of[0,1]){let n=e*s/2,a=s/2;if(o.save(),o.beginPath(),o.rect(n,0,a,c),o.clip(),o.fillStyle=t.shirt,o.fillRect(n,0,a,c),o.fillStyle=t.shirt2,t.pattern===`stripes`)for(let e=-3;e<=3;e++)o.fillRect(n+a*(.5+e*.17-.0425),0,a*.085,c);if(t.pattern===`hoops`)for(let e=0;e<5;e++)o.fillRect(n,c*(.1+e*.2),a,c*.1);if(t.pattern===`halves`&&o.fillRect(e?n:n+a/2,0,a/2,c),t.pattern===`sash`){o.beginPath();let t=e?-1:1,r=n+a/2;o.moveTo(r-t*a*.3,0),o.lineTo(r-t*a*.12,0),o.lineTo(r+t*a*.34,c),o.lineTo(r+t*a*.14,c),o.fill()}let l=t.pattern===`solid`?t.shirt2:Tl(t.shirt)>140?`#20242c`:`#f2f2f2`;o.fillStyle=l,o.beginPath(),o.ellipse(n+a/2,c*(e?.045:.075),a*.15,c*.075,0,0,7),o.fill(),o.globalAlpha=.9,o.fillRect(n+a*.06,0,a*.025,c*.5),o.fillRect(n+a*.915,0,a*.025,c*.5),o.globalAlpha=1;let u=o.createLinearGradient(n+a*.2,0,n+a*.8,0);u.addColorStop(0,`rgba(0,0,0,0.20)`),u.addColorStop(.25,`rgba(0,0,0,0)`),u.addColorStop(.75,`rgba(0,0,0,0)`),u.addColorStop(1,`rgba(0,0,0,0.20)`),o.fillStyle=u,o.fillRect(n,0,a,c);let d=t.pattern!==`solid`&&t.pattern!==`sash`,f=d?Tl(t.shirt)+Tl(t.shirt2)>300?`#10131a`:`#ffffff`:Tl(t.shirt)>150?`#10131a`:`#ffffff`;o.textAlign=`center`,o.textBaseline=`middle`,o.lineJoin=`round`;let p=(e,t,n,r)=>{o.font=`800 ${r}px system-ui, Arial, sans-serif`,d&&(o.lineWidth=r*.22,o.strokeStyle=f===`#ffffff`?`#10131a`:`#ffffff`,o.strokeText(e,t,n)),o.fillStyle=f,o.fillText(e,t,n)};if(e){r&&p(String(r),n+a/2,c*.46,s*.17);let e=i.toUpperCase().slice(0,12);p(e,n+a/2,c*.245,s*Math.min(.045,.34/Math.max(5,e.length)))}else r&&p(String(r),n+a*.4,c*.36,s*.06),o.fillStyle=l,o.beginPath(),o.arc(n+a*.62,c*.33,s*.018,0,7),o.fill();o.restore()}let d=s/8,f=c,p=(e,t)=>{o.fillStyle=t,o.fillRect(e*d,f,d+1,s-f)};p(0,l),p(1,t.gk?t.shirt:l),p(2,t.gk?`#f3f3f3`:l),p(3,t.shorts),o.fillStyle=Tl(t.shorts)>140?wl(t.shorts,-.35):wl(t.shorts,.35),o.fillRect(3*d+d*.7,f,d*.3,s-f),p(4,t.socks),o.fillStyle=Tl(t.socks)>140?t.shirt2:wl(t.socks,.6),o.fillRect(4*d+d*.7,f,d*.3,s-f),p(5,n.boots),p(6,u),p(7,l);let m=s-d,h=7*d,g=e=>h+e*d,_=e=>m+(1-e)*d;o.fillStyle=wl(l,-.28),o.globalAlpha=.5,o.fillRect(g(.02),_(.02),0,0),o.beginPath(),o.ellipse(g(.34),_(.52),d*.085,d*.05,0,0,7),o.ellipse(g(.66),_(.52),d*.085,d*.05,0,0,7),o.fill(),o.globalAlpha=1;for(let e of[.345,.655])o.fillStyle=`#f7f5f2`,o.beginPath(),o.ellipse(g(e),_(.515),d*.055,d*.026,0,0,7),o.fill(),o.fillStyle=n.skin<2&&n.hair>3?`#4d7390`:`#2a1a12`,o.beginPath(),o.arc(g(e),_(.515),d*.024,0,7),o.fill(),o.fillStyle=n.hair>3?wl(u,-.35):u,o.beginPath(),o.ellipse(g(e),_(.6),d*.08,d*.018,e<.5?-.12:.12,0,7),o.fill();return o.fillStyle=n.skin>=3?`#5e3226`:`#b56a5c`,o.beginPath(),o.ellipse(g(.5),_(.285),d*.1,d*.022,0,0,7),o.fill(),n.beard&&(o.fillStyle=u,o.globalAlpha=.35,o.fillRect(g(.12),_(.34),d*.76,d*.3),o.globalAlpha=1,o.fillStyle=n.skin>=3?`#5e3226`:`#b56a5c`,o.beginPath(),o.ellipse(g(.5),_(.285),d*.1,d*.022,0,0,7),o.fill()),a}var Dl=hl.bones.map(e=>new G(...e[2])),Ol=Dl[0].clone(),kl=Dl.map(e=>new Y().makeTranslation(-e.x,-e.y,-e.z)),Al=class{group=new un;bones=[];mesh;tex;mat;constructor(e,t,n,r,i,a,o){hl.bones.forEach((e,t)=>{let n=new ai,r=Dl[t],i=e[1];n.position.copy(i>=0?r.clone().sub(Dl[i]):r),this.bones.push(n),i>=0&&this.bones[i].add(n)}),this.tex=new Ei(El(a,e,t,n,r)),this.tex.colorSpace=ze,this.tex.anisotropy=o,this.tex.minFilter=f,this.mat=new Gi({map:this.tex,roughness:.78,metalness:0}),this.mat.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`diffuseColor *= texture2D(map, vMapUv, -1.4);`)},this.mat.customProgramCacheKey=()=>`futbolista`,this.mesh=new ii(bl(t.hairStyle,t.beard),this.mat),this.mesh.add(this.bones[0]),this.mesh.bind(new li(this.bones,kl),new Y),this.mesh.frustumCulled=!1,this.mesh.castShadow=!0,this.mesh.receiveShadow=!1;let s=Math.max(1.6,Math.min(2.06,i/100))/1.8;this.group.scale.set(s*(i>190?1.01:1),s,s),this.group.add(this.mesh)}dispose(){this.tex.dispose(),this.mat.dispose(),this.mesh.skeleton.dispose()}},$={lean:0,side:1,twist:2,headX:3,headY:4,hipL:5,hipR:6,abdL:7,abdR:8,kneeL:9,kneeR:10,footL:11,footR:12,swL:13,swR:14,abL:15,abR:16,elL:17,elR:18,y:19,pitch:20,roll:21,ground:22},jl=()=>new Float32Array(23),Ml=[34,27,14,0,-12,-10,8,30,46,50,45,39],Nl=[18,38,42,30,17,32,72,98,102,78,40,18],Pl=[-5,-12,-14,-4,18,26,18,6,0,-2,-4,-6],Fl=[27,24,17,9,1,-7,-11,-5,9,21,28,28],Il=[4,15,18,12,6,5,14,38,58,50,22,5],Ll=[-2,6,2,-5,-9,-6,12,16,4,-2,-4,-4];function Rl(e,t){let n=e.length,r=(t%1+1)%1*n,i=Math.floor(r),a=r-i,o=e[(i+n-1)%n],s=e[i%n],c=e[(i+1)%n],l=e[(i+2)%n];return s+.5*a*(c-o+a*(2*o-5*s+4*c-l+a*(3*(s-c)+l-o)))}var zl=(e,t,n)=>e+(t-e)*n,Bl=(e,t=0,n=1)=>e<t?t:e>n?n:e,Vl=e=>(e=Bl(e),e*e*(3-2*e));function Hl(e){return e<2.2?.95+e*.38:1.2+e*.42}function Ul(e,t,n,r,i){e.fill(0);let a=Vl((n-1.8)/1.6),o=Vl((n-4.5)/3.5),s=Vl(n/.9),c=e=>[zl(Rl(Fl,e),Rl(Ml,e)*zl(.72,1.12,o),a)*s,zl(Rl(Il,e),Rl(Nl,e)*zl(.8,1.12,o),a)*s,zl(Rl(Ll,e),Rl(Pl,e),a)*s],[l,u,d]=c(t),[f,p,m]=c(t+.5),h=1-s,g=Math.sin(r*1.1+i)*h;e[$.hipL]=l+4*h,e[$.kneeL]=u+7*h,e[$.footL]=d-2*h,e[$.hipR]=f+3*h,e[$.kneeR]=p+6*h,e[$.footR]=m-2*h,e[$.abdL]=5*h+2,e[$.abdR]=5*h+2;let _=Math.sin((t+.02)*Math.PI*2+Math.PI/2),v=zl(20,zl(34,52,o),a)*s;e[$.swL]=-_*v-8*a+g*2,e[$.swR]=_*v-8*a-g*2,e[$.abL]=zl(8,15,a),e[$.abR]=zl(8,15,a),e[$.elL]=zl(14,zl(72,92,o),a)-_*10*a,e[$.elR]=zl(14,zl(72,92,o),a)+_*10*a,e[$.lean]=zl(2,zl(7,14,o),a)*s+2*h,e[$.twist]=_*zl(5,11,a)*s,e[$.side]=g*1.2,e[$.headX]=-e[$.lean]*.6,e[$.y]=Math.abs(Math.sin((t*2+.17)*Math.PI))*.045*a,e[$.ground]=1}function Wl(e,t,n,r=1){let i=0;for(;i<t.length-1&&n>=t[i+1][0];)i++;let a=t[i],o=t[Math.min(t.length-1,i+1)],s=o[0]>a[0]?Vl((n-a[0])/(o[0]-a[0])):0,c=new Set([...Object.keys(a[1]),...Object.keys(o[1])]);for(let t of c){let n=$[t],i=e[n];e[n]=zl(i,zl(a[1][t]??i,o[1][t]??i,s),r)}}var Gl=[[-.42,{}],[-.2,{hipR:-38,kneeR:88,footR:25,hipL:14,kneeL:18,lean:2,twist:-20,swL:50,abL:42,elL:30,swR:-35,abR:28,elR:40}],[-.06,{hipR:4,kneeR:78,footR:28,hipL:8,kneeL:22,lean:8,twist:-4,swL:20,abL:48,elL:28,swR:-20,abR:32,elR:35}],[.03,{hipR:38,kneeR:14,footR:26,hipL:0,kneeL:20,lean:10,twist:12,swL:-20,abL:45,elL:30,swR:10,abR:34,elR:35}],[.16,{hipR:72,kneeR:12,footR:15,hipL:-8,kneeL:12,lean:4,twist:22,swL:-42,abL:40,elL:30,swR:28,abR:30,elR:35}],[.42,{}]],Kl=[[-.3,{}],[-.13,{hipR:-24,kneeR:48,footR:-4,abdR:14,hipL:10,kneeL:18,twist:-12,swL:26,abL:26}],[.02,{hipR:24,kneeR:14,footR:-6,abdR:10,hipL:2,kneeL:16,twist:8,swL:-14,abL:26}],[.14,{hipR:42,kneeR:12,footR:-4,abdR:4,hipL:-4,kneeL:12,twist:14,swL:-22,abL:22}],[.32,{}]],ql=[[-.5,{}],[-.36,{hipL:42,hipR:42,kneeL:62,kneeR:62,footL:-14,footR:-14,lean:24,swL:-45,swR:-45,elL:40,elR:40}],[-.2,{hipL:0,hipR:-6,kneeL:22,kneeR:34,footL:35,footR:35,lean:-14,headX:-14,swL:80,swR:80,abL:45,abR:45,elL:70,elR:70,ground:0}],[0,{hipL:14,hipR:6,kneeL:48,kneeR:58,footL:30,footR:30,lean:18,headX:14,swL:25,swR:25,abL:55,abR:55,elL:70,elR:70,ground:0}],[.24,{hipL:22,hipR:18,kneeL:30,kneeR:34,lean:16,abL:40,abR:40,ground:1}],[.45,{}]],Jl=[[0,{}],[.16,{pitch:-58,y:-.66,hipL:62,kneeL:10,footL:-8,hipR:34,kneeR:104,lean:10,swL:-58,abL:40,elL:20,swR:20,abR:60,elR:40,headX:30,ground:0}],[.62,{pitch:-62,y:-.7,hipL:60,kneeL:14,footL:-5,hipR:38,kneeR:108,lean:14,swL:-62,abL:44,elL:20,swR:10,abR:60,elR:40,headX:30,ground:0}],[1,{pitch:0,y:-.25,hipL:70,kneeL:90,hipR:20,kneeR:90,lean:30,ground:0}],[1.25,{}]],Yl=[[0,{}],[.28,{pitch:62,y:-.55,hipL:20,hipR:10,kneeL:50,kneeR:70,swL:110,swR:100,elL:50,elR:50,abL:30,abR:30,ground:0,headX:-20}],[.42,{pitch:80,y:-.76,hipL:14,hipR:6,kneeL:30,kneeR:60,swL:125,swR:115,elL:80,elR:80,abL:34,abR:34,ground:0,headX:-25}],[.85,{pitch:80,y:-.76,hipL:10,hipR:30,kneeL:30,kneeR:80,swL:110,swR:100,elL:90,elR:90,abL:34,abR:34,ground:0,headX:-25}],[1.25,{pitch:20,y:-.3,hipL:80,kneeL:95,hipR:10,kneeR:95,lean:30,ground:0}],[1.5,{}]],Xl=[[-.6,{swL:165,swR:165,elL:55,elR:55,abL:8,abR:8,lean:-4}],[-.2,{swL:200,swR:200,elL:95,elR:95,abL:8,abR:8,lean:-16,hipR:-14,kneeR:18,hipL:14}],[0,{swL:150,swR:150,elL:22,elR:22,abL:8,abR:8,lean:12,hipR:-18,kneeR:24,hipL:14}],[.22,{swL:95,swR:95,elL:12,elR:12,abL:10,abR:10,lean:22,hipR:-20,kneeR:26,hipL:14}],[.5,{}]],Zl=[[0,{}],[.25,{swL:95,swR:95,elL:40,elR:40,abL:6,abR:6,lean:6}],[.7,{swL:62,swR:62,elL:95,elR:95,abL:4,abR:4,lean:10}],[1,{}]];function Ql(e,t){let n=t.t;switch(t.kind){case`kick`:Wl(e,Gl,n);break;case`pass`:Wl(e,Kl,n);break;case`head`:Wl(e,ql,n),n>-.3&&n<.3&&(e[$.y]=.5*(1-n/.3*(n/.3)));break;case`slide`:Wl(e,Jl,n);break;case`fall`:Wl(e,Yl,t.dur>1.5?Math.min(n,Math.max(.5,n-(t.dur-1.5))):n);break;case`throw`:Wl(e,Xl,n);break;case`catch`:Wl(e,Zl,n);break;case`dive`:{let r=Bl(n/Math.max(.35,t.dur-.7)),i=n-Math.max(.35,t.dur-.7),a=i>.55?1-Vl((i-.55)/.5):1,o=Vl(r*1.5)*a,s=t.side;if(Wl(e,[[0,{hipL:40,hipR:40,kneeL:60,kneeR:60,lean:20,swL:40,swR:40,elL:50,elR:50,ground:1}],[.18,{hipL:10,hipR:10,kneeL:20,kneeR:28,lean:0,swL:150,swR:150,elL:18,elR:18,abL:14,abR:14,ground:0}]],n),a<1)for(let t of[$.swL,$.swR])e[t]=zl(30,150,a);e[$.roll]=-s*82*o,e[$.abdL]=10,e[$.abdR]=14;let c=t.var,l=Math.sin(Bl(r)*Math.PI*.75);e[$.y]=i>0?zl(-.02-.76*o,0,1-o):zl(0,-.62+c*.75,o)*(.35+.65*l),i>0&&(e[$.y]=Math.max(-.78*o,(-.62+c*.75)*.8-i*3.2)*o),e[$.ground]=o>.1?0:1;break}case`celebrate`:{let r=Math.sin(n*7);t.var%3==0?(e[$.swL]=20,e[$.swR]=20,e[$.abL]=118+r*8,e[$.abR]=118-r*8,e[$.elL]=12,e[$.elR]=12,e[$.lean]=-4,e[$.headX]=-12):t.var%3==1?(e[$.swR]=165,e[$.elR]=20+r*25,e[$.abR]=12,e[$.headX]=-10):(e[$.swL]=20,e[$.swR]=20,e[$.abL]=78,e[$.abR]=78,e[$.elL]=6,e[$.elR]=6,e[$.lean]=6,e[$.roll]=r*5);break}}}function $l(e,t){t<=0||Wl(e,[[0,{hipL:34,hipR:34,kneeL:44,kneeR:44,footL:-10,footR:-10,abdL:12,abdR:12,lean:24,headX:-18,swL:22,swR:22,abL:28,abR:28,elL:58,elR:58}]],0,t)}function eu(e,t){t<=0||Wl(e,[[0,{swL:40,swR:40,abL:2,abR:2,elL:98,elR:98}]],0,t)}function tu(e,t,n,r){for(let i=0;i<23;i++)e[i]=zl(t[i],n[i],r)}var nu=Math.PI/180,ru=new G(1,0,0),iu=new G(0,1,0),au=new G(0,0,1),ou=new G(Math.SQRT1_2,Math.SQRT1_2,0),su=new G(Math.SQRT1_2,-Math.SQRT1_2,0),cu=new pt,lu=new pt,uu=(e,t,n)=>e.quaternion.setFromAxisAngle(t,n*nu),du=(e,t,n)=>e.quaternion.multiply(cu.setFromAxisAngle(t,n*nu)),fu=.435,pu=.41;function mu(e,t,n){let r=e[0];r.quaternion.setFromAxisAngle(au,t[$.roll]*nu).multiply(lu.setFromAxisAngle(ru,t[$.pitch]*nu)).multiply(cu.setFromAxisAngle(iu,-t[$.twist]*.5*nu));let i=(e,t)=>fu*Math.cos(e*nu)+pu*Math.cos((e-t)*nu),a=Math.max(i(t[$.hipL],t[$.kneeL]),i(t[$.hipR],t[$.kneeR]))-.845;r.position.copy(n),r.position.y+=a*t[$.ground]+t[$.y],uu(e[1],ru,t[$.lean]*.5),du(e[1],au,t[$.side]),du(e[1],iu,t[$.twist]*.7),uu(e[2],ru,t[$.lean]*.5),du(e[2],iu,t[$.twist]*.8),uu(e[3],ru,t[$.headX]*.4),uu(e[4],ru,t[$.headX]*.6),du(e[4],iu,t[$.headY]),uu(e[5],au,t[$.abL]-45),e[5].quaternion.premultiply(cu.setFromAxisAngle(ru,-t[$.swL]*nu)),uu(e[8],au,45-t[$.abR]),e[8].quaternion.premultiply(cu.setFromAxisAngle(ru,-t[$.swR]*nu)),uu(e[6],ou,-t[$.elL]),uu(e[9],su,-t[$.elR]),uu(e[11],ru,-t[$.hipL]),du(e[11],au,t[$.abdL]),uu(e[14],ru,-t[$.hipR]),du(e[14],au,-t[$.abdR]),uu(e[12],ru,t[$.kneeL]),uu(e[15],ru,t[$.kneeR]);let o=t[$.hipL]-t[$.kneeL],s=t[$.hipR]-t[$.kneeR];uu(e[13],ru,t[$.footL]+Math.max(-25,Math.min(35,o*(t[$.kneeL]<45?.75:.1)))),uu(e[16],ru,t[$.footR]+Math.max(-25,Math.min(35,s*(t[$.kneeR]<45?.75:.1))))}var hu=e=>parseInt(e.slice(1,3),16)*.3+parseInt(e.slice(3,5),16)*.59+parseInt(e.slice(5,7),16)*.11,gu=105,_u=68,vu=gu/2,yu=_u/2;function bu(e){let t=e>>>0||1;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}function xu(e,t,n,r=!0){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`));let o=new Ei(a);return o.colorSpace=ze,r&&(o.wrapS=o.wrapT=i),o.minFilter=f,o}var Su=class{pos=[];idx=[];quad(e,t,n,r,i=.12){let a=n-e,o=r-t,s=Math.hypot(a,o)||1,c=-o/s*i/2,l=a/s*i/2,u=this.pos.length/3,d=.012;this.pos.push(e+c,d,t+l,n+c,d,r+l,n-c,d,r-l,e-c,d,t-l),this.idx.push(u,u+1,u+2,u,u+2,u+3)}rect(e,t,n,r){let i=.06;this.quad(e-i,t,n+i,t),this.quad(e-i,r,n+i,r),this.quad(e,t,e,r),this.quad(n,t,n,r)}arc(e,t,n,r,i,a=48){for(let o=0;o<a;o++){let s=r+(i-r)*o/a,c=r+(i-r)*(o+1)/a;this.quad(e+Math.cos(s)*n,t+Math.sin(s)*n,e+Math.cos(c)*n,t+Math.sin(c)*n)}}mesh(e){let t=new gr;t.setAttribute(`position`,new $n(new Float32Array(this.pos),3));let n=new Float32Array(this.pos.length);for(let e=1;e<n.length;e+=3)n[e]=1;return t.setAttribute(`normal`,new $n(n,3)),t.setIndex(this.idx),new Kr(t,e)}};function Cu(e,t){let n=bu(t.seed*7919+13),r=new un;e.add(r);let i=[],a=e=>(i.push(e),e),o=t.night?`#050912`:`#3f7fc4`,s=t.night?`#1a2538`:`#cfe1ee`,c=a(xu(8,256,e=>{let n=e.createLinearGradient(0,0,0,256);n.addColorStop(0,o),n.addColorStop(.42,t.night?`#0f1829`:`#8dbbe2`),n.addColorStop(.52,s),n.addColorStop(1,s),e.fillStyle=n,e.fillRect(0,0,8,256)},!1)),l=new Kr(a(new Pi(420,24,14)),a(new Or({map:c,side:1,fog:!1,depthWrite:!1})));r.add(l),e.fog=new vn(new X(s),170,520),r.add(new ga(t.night?13622527:15003903,t.night?3493935:5995077,t.night?1.5:1.55)),r.add(new Ma(16777215,.25));let u=new ja(t.night?15922943:16773590,t.night?2.1:2.9);if(u.position.set(-38,62,34),r.add(u,u.target),t.night){let e=new ja(15265791,.9);e.position.set(40,60,-40),r.add(e)}let d=a(xu(512,512,e=>{e.fillStyle=`#ffffff`,e.fillRect(0,0,512,512);for(let t=0;t<26e3;t++)e.fillStyle=n()<.5?`rgba(20,45,15,${.05+n()*.12})`:`rgba(255,255,210,${.03+n()*.1})`,e.fillRect(n()*512,n()*512,1+n()*1.5,2+n()*4);for(let t=0;t<40;t++){let t=n()*512,r=n()*512,i=30+n()*70,a=e.createRadialGradient(t,r,0,t,r,i),o=n()<.5?`60,80,20`:`220,240,170`;a.addColorStop(0,`rgba(${o},0.07)`),a.addColorStop(1,`rgba(${o},0)`),e.fillStyle=a,e.fillRect(t-i,r-i,i*2,i*2)}}));d.anisotropy=t.aniso;{let e=gu/20,t=[-61.5];for(let n=0;n<=20;n++)t.push(-52.5+n*e);t.push(61.5);let n=[],i=[],o=[],s=[],c=[],l=new X(`#40732f`),u=new X(`#4b8338`),f=new X(`#38662a`);for(let e=0;e<t.length-1;e++){let r=e===0||e===t.length-2?f:e%2?l:u,a=n.length/3;for(let[a,s]of[[t[e],-42],[t[e+1],-42],[t[e+1],42],[t[e],42]])n.push(a,0,s),c.push(0,1,0),i.push(r.r,r.g,r.b),o.push(a/7,s/7);s.push(a,a+2,a+1,a,a+3,a+2)}let p=a(new gr);p.setAttribute(`position`,new $n(new Float32Array(n),3)),p.setAttribute(`normal`,new $n(new Float32Array(c),3)),p.setAttribute(`color`,new $n(new Float32Array(i),3)),p.setAttribute(`uv`,new $n(new Float32Array(o),2)),p.setIndex(s);let m=new Kr(p,a(new Ki({map:d,vertexColors:!0})));m.receiveShadow=!0,r.add(m);let h=new Kr(a(new Mi(420,360)),a(new Ki({color:`#565b62`})));h.rotation.x=-Math.PI/2,h.position.y=-.06,h.receiveShadow=!1,r.add(h)}{let e=new Su;e.rect(-52.5,-34,vu,yu),e.quad(0,-34,0,yu),e.arc(0,0,9.15,0,Math.PI*2,72),e.arc(0,0,.12,0,Math.PI*2,10);for(let t of[-1,1]){e.rect(t*vu,-20.16,t*36,20.16),e.rect(t*vu,-9.16,t*47,9.16),e.arc(t*41.5,0,.1,0,Math.PI*2,10);let n=Math.acos(5.5/9.15);e.arc(t*41.5,0,9.15,(t>0?Math.PI:0)-n,(t>0?Math.PI:0)+n,24);for(let n of[-1,1])e.arc(t*vu,n*yu,1,t>0?n>0?Math.PI:Math.PI/2:n>0?-Math.PI/2:0,t>0?n>0?Math.PI*1.5:Math.PI:n>0?0:Math.PI/2,8)}let t=e.mesh(a(new Ki({color:`#f6f8f2`,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2})));t.receiveShadow=!0,i.push(t.geometry),r.add(t)}let f=a(new Gi({color:`#ffffff`,roughness:.35})),p=a(xu(64,64,e=>{e.fillStyle=`rgba(235,240,245,0.10)`,e.fillRect(0,0,64,64),e.strokeStyle=`rgba(255,255,255,1)`,e.lineWidth=13,e.strokeRect(0,0,64,64)}));p.anisotropy=t.aniso;let m=a(new Ki({map:p,transparent:!0,side:2,depthWrite:!1,opacity:.8})),h=[];for(let e of[-1,1]){let t=new un,n=(e,t=.06)=>new Kr(a(new ji(t,t,e,10)),f);for(let e of[-3.72,3.72]){let r=n(2.5);r.position.set(0,1.25,e),r.castShadow=!0,t.add(r)}let i=n(7.56);i.rotation.x=Math.PI/2,i.position.set(0,2.5,0),i.castShadow=!0,t.add(i);for(let e of[-3.72,3.72]){let r=n(2.1,.025);r.position.set(2,1.05,e),t.add(r)}let o=[],s=[],c=[],l=[[.04,2.46],[.9,2.4],[1.75,2.12],[1.98,1.4],[2.02,.7],[2.05,.02]],u=(e,t,n,r,i)=>{let a=o.length/3;for(let a=0;a<=n;a++)for(let c=0;c<=t;c++)o.push(...e(c/t,a)),s.push(c/t*r,a/n*i);for(let e=0;e<n;e++)for(let n=0;n<t;n++){let r=a+e*(t+1)+n;c.push(r,r+1,r+t+2,r,r+t+2,r+t+1)}};u((e,t)=>[l[t][0],l[t][1],-3.68+e*7.36],16,5,46,26);for(let e of[-3.68,3.68])u((t,n)=>{let r=n/4*2.42;return[.04+t*(r>2.1?1.75*(1-(r-2.1)/.6):2.03),r,e]},5,4,13,16);let d=a(new gr);d.setAttribute(`position`,new $n(new Float32Array(o),3)),d.setAttribute(`uv`,new $n(new Float32Array(s),2)),d.setIndex(c),d.computeVertexNormals();let p=new Kr(d,m);h.push({geo:d,rest:new Float32Array(o),k:0}),t.add(p),t.position.set(e*52.56,0,0),t.scale.x=e,r.add(t)}let g=a(new Ki({color:t.colors[0]??`#ff4040`,side:2}));for(let e of[-1,1])for(let t of[-1,1]){let n=new Kr(a(new ji(.025,.025,1.5,6)),f);n.position.set(e*vu,.75,t*yu);let i=new Kr(a(new Mi(.45,.32)),g);i.position.set(e*vu+.23,1.33,t*yu),r.add(n,i)}let _=[[`FutSim`,`#0f1a12`,`#35e07f`],[`VOLTA MOTOR`,`#0a3d91`,`#ffffff`],[t.homeName,t.colors[0]??`#222222`,`#ffffff`],[`Café Alameda`,`#5a2d14`,`#ffe2b0`],[`NUBELIA`,`#ffffff`,`#1a57d6`],[`Seguros Roble`,`#0c5b3c`,`#ffffff`],[`PIXELTEL`,`#d3122f`,`#ffffff`],[`Aguas del Moncayo`,`#bfe7ff`,`#0b3a66`]],v=a(xu(2048,64,e=>{_.forEach(([t,n,r],i)=>{e.fillStyle=n,e.fillRect(i*256,0,256,64),e.fillStyle=r,e.font=`800 ${t.length>14?26:34}px system-ui, Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(t,i*256+128,34,236)})}));v.anisotropy=t.aniso;let y=(e,n,i,o)=>{let s=v.clone();s.needsUpdate=!0,s.repeat.set(e/48,1),a(s);let c=new Kr(a(new Mi(e,.95)),a(new Or({map:s,color:t.night?`#e6e6e6`:`#d8d8d8`})));c.position.set(n,.5,i),c.rotation.y=o;let l=new Kr(a(new Ai(e,.95,.12)),a(new Ki({color:`#22262c`})));l.position.set(n-Math.sin(o)*.08,.5,i-Math.cos(o)*.08),l.rotation.y=o,r.add(c,l)};y(111,0,-39.2,0),y(62,-59.3,0,Math.PI/2),y(62,59.3,0,-Math.PI/2);let b=t.capacity>55e3?34:t.capacity>32e3?27:t.capacity>18e3?20:13,x=a((e=>xu(2048,256,r=>{r.clearRect(0,0,2048,256);let i=[`#e8e8e8`,`#2b2f38`,`#4b5563`,`#7a2f2f`,`#30486f`,`#c9b48a`,`#5d6b52`,`#8a8f98`,`#1c1f26`,`#b9c4d0`];for(let a=0;a<4;a++)for(let o=0;o<64;o++){let s=o*32+16+(n()-.5)*6,c=a*64+64;if(r.fillStyle=e,r.fillRect(o*32+3,c-22,26,22),n()>.93)continue;let l=44+n()*10,u=n()<(hu(t.colors[0])>200?.3:.5);r.fillStyle=u?t.colors[n()<.72?0:1]:i[Math.floor(n()*i.length)],r.beginPath(),r.roundRect(s-11,c-l+17,22,l,7),r.fill(),r.fillStyle=`rgba(0,0,0,0.18)`,r.fillRect(s-11,c-12,22,12);let d=[`#eec3a0`,`#e0ab85`,`#c98e66`,`#8d5d3f`][Math.floor(n()*3.4)];r.fillStyle=d,r.beginPath(),r.arc(s,c-l+9,7.6,0,7),r.fill(),r.fillStyle=[`#1b1410`,`#3a2618`,`#6b4a2c`,`#a9a9a9`,`#c49a55`][Math.floor(n()*5)],r.beginPath(),r.arc(s,c-l+7,7.8,Math.PI,0),r.fill(),n()<.12&&(r.strokeStyle=d,r.lineWidth=5,r.beginPath(),r.moveTo(s-9,c-l+24),r.lineTo(s-13,c-l+2),r.moveTo(s+9,c-l+24),r.lineTo(s+13,c-l+2),r.stroke()),u&&n()<.25&&(r.fillStyle=t.colors[1],r.fillRect(s-9,c-l+16,18,5))}}))(hu(t.colors[0])>200?hu(t.colors[1])>200?`#54708f`:t.colors[1]:t.colors[0]));x.anisotropy=Math.min(4,t.aniso);let S={uT:{value:0},uE:{value:0}},C=a(new Ki({map:x,alphaTest:.5,side:2,color:t.night?`#7d828c`:`#a9acb2`}));C.onBeforeCompile=e=>{e.uniforms.uT=S.uT,e.uniforms.uE=S.uE,e.vertexShader=`uniform float uT; uniform float uE; attribute float aRow;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 float cw = position.x * 0.35 + position.z * 0.35 + aRow * 2.4;
 transformed.y += (0.02 + uE * 0.28) * abs(sin(uT * (2.0 + uE * 5.0) + cw));`)};let w=a(new Ki({color:t.night?`#6c727c`:`#9aa0a8`,side:2})),T=a(new Ki({color:`#2b3038`,side:2})),E=a(new Ki({color:t.night?`#39414d`:`#dfe4ea`,side:2})),D=.46,O=.82,k={pos:[],nor:[],uv:[],row:[],idx:[]},A=(e,i,o,s,c)=>{new Y().makeRotationY(o);let l=(e,t,n)=>{let r=Math.cos(o),a=Math.sin(o);return[e*r+(n-i)*a,t,-e*a+(n-i)*r]},u=Math.floor(s*.52),d=[],f=[],p=1.5,m=0,h=(e,t,n,r,i,a)=>{let o=d.length/3;d.push(...l(e,t,n),...l(r,t,n),...l(r,i,a),...l(e,i,a)),f.push(o,o+1,o+2,o,o+2,o+3)};h(-e/2,0,.35,e/2,1.5,.35);for(let t=0;t<s;t++){t===u&&s>16&&(h(-e/2,p,m,e/2,p,m-2),m-=2,h(-e/2,p,m,e/2,p+2.6,m),p+=2.6),h(-e/2,p,m,e/2,p,m-O);let r=k.pos.length/3,i=e/33.28,a=n(),o=Math.floor(n()*4)/4,c=l(0,0,1),d=l(0,0,0);for(let[n,r,s,u]of[[-e/2,0,0,0],[e/2,0,i,0],[e/2,1.14,i,1],[-e/2,1.14,0,1]]){let e=l(n,p+r-.02,m-.42);k.pos.push(e[0],e[1],e[2]),k.nor.push((c[0]-d[0])*.5,.86,(c[2]-d[2])*.5),k.uv.push(a+s,o+(u?.248:.003)),k.row.push(t+a)}k.idx.push(r,r+1,r+2,r,r+2,r+3),m-=O,p+=D,h(-e/2,p-D,m,e/2,p,m)}h(-e/2,p,m,e/2,p+3.2,m);let g=a(new gr);g.setAttribute(`position`,new $n(new Float32Array(d),3)),g.setIndex(f),g.computeVertexNormals();let _=new Kr(g,w);if(r.add(_),c){let n=[],i=[0,1,2,0,2,3,4,5,6,4,6,7],s=p+8.5;n.push(...l(-e/2-2,s+1.6,m*.18),...l(e/2+2,s+1.6,m*.18),...l(e/2+2,s-1,m-4),...l(-e/2-2,s-1,m-4)),n.push(...l(-e/2-2,s+1.6,m*.18),...l(e/2+2,s+1.6,m*.18),...l(e/2+2,s+.3,m*.18),...l(-e/2-2,s+.3,m*.18));let c=a(new gr);c.setAttribute(`position`,new $n(new Float32Array(n),3)),c.setIndex(i),c.computeVertexNormals(),r.add(new Kr(c,E));let u=a(new gr);u.setAttribute(`position`,new $n(new Float32Array([...l(-e/2,p+3.2,m),...l(e/2,p+3.2,m),...l(e/2,s,m-2),...l(-e/2,s,m-2)]),3)),u.setIndex([0,1,2,0,2,3]),u.computeVertexNormals(),r.add(new Kr(u,T));let d=Math.floor(e/5),f=new vi(a(new Ai(1.7,.28,.4)),a(new Or({color:t.night?`#ffffff`:`#f4f1e4`})),d),h=new ln;for(let t=0;t<d;t++){let n=l(-e/2+(t+.5)*5,s+.15,m*.18+.3);h.position.set(n[0],n[1],n[2]),h.rotation.y=o,h.updateMatrix(),f.setMatrixAt(t,h.matrix)}a(f),r.add(f)}return m};A(119,42.5,0,b,!0),A(80,63,Math.PI/2,Math.max(9,Math.round(b*.8)),!0),A(80,63,-Math.PI/2,Math.max(9,Math.round(b*.8)),!0),A(119,42.5,Math.PI,Math.min(14,b),!1);{let e=a(new gr);e.setAttribute(`position`,new $n(new Float32Array(k.pos),3)),e.setAttribute(`normal`,new $n(new Float32Array(k.nor),3)),e.setAttribute(`uv`,new $n(new Float32Array(k.uv),2)),e.setAttribute(`aRow`,new $n(new Float32Array(k.row),1)),e.setIndex(k.idx);let t=new Kr(e,C);t.frustumCulled=!1,r.add(t)}for(let e of[-14,14])new Kr(a(new Ai(9,.1,1.6)),T).position.set(e,2.1,-40.6);return{sun:u,update(e,t){S.uT.value=e,S.uE.value=t;for(let t of h){if(t.k<=.002)continue;t.k*=.93;let n=t.geo.getAttribute(`position`);for(let r=0;r<n.count;r++){let i=t.rest[r*3],a=t.rest[r*3+1],o=t.rest[r*3+2],s=Math.min(1,i/2)*Math.exp(-(o*o/9))*(1-Math.abs(a-1.1)/3);n.setX(r,i+s*t.k*(.55+.45*Math.cos(e*16)))}n.needsUpdate=!0}},nets:{shake:(e,t)=>{h[e].k=t}},dispose(){for(let e of i)e.dispose();e.remove(r)}}}var wu=.2,Tu=(e,t)=>{let n=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),[r,i]=[n(e),n(t)];return Math.hypot(r[0]-i[0],r[1]-i[1],r[2]-i[2])};function Eu(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`),n=t.createImageData(512,256),r=(1+Math.sqrt(5))/2,i=[];for(let[e,t]of[[1,r],[-1,r],[1,-r],[-1,-r]])i.push(new G(0,e,t).normalize(),new G(e,t,0).normalize(),new G(t,0,e).normalize());for(let e=0;e<256;e++)for(let t=0;t<512;t++){let r=e/256*Math.PI,a=t/512*Math.PI*2,o=new G(Math.sin(r)*Math.cos(a),Math.cos(r),Math.sin(r)*Math.sin(a)),s=i.map(e=>e.dot(o)).sort((e,t)=>t-e),c=[246,247,249];s[0]>.935?c=[26,32,46]:s[0]-s[1]<.012?c=[176,182,190]:s[0]>.915&&(c=[255,122,40]),n.data.set([...c,255],(e*512+t)*4)}t.putImageData(n,0,0);let a=new Ei(e);return a.colorSpace=ze,a}var Du=class{canvas;match;opts;is2d=!1;renderer;scene=new yn;camera=new Oa(26,16/9,1,700);cam=`tv`;labels=!0;stadium;bodies=[];refs=[];frames=[];acts=[];lastAnimT=[];ball=new un;ballMesh;ballShadow;ring;bp=new G;err=new G;bmode=``;bv=0;time=0;tgt=new G(0,0,0);zoom=1;snap=!0;excite=0;lastNet=-99;pr=1;slow=0;fast=0;blobs=[];kits;tmp=jl();tmp2=jl();high;shadowsOn=!0;owner=-1;orbit={a:0,r:60,h:14,x:0,z:0};constructor(e,t,r){this.canvas=e,this.match=t,this.opts=r,this.high=r.quality!==`baja`,this.renderer=new ml({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.12,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.pr=Math.min(window.devicePixelRatio||1,this.high?2:1.25);let i=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),[a,o]=t.teams;this.stadium=Cu(this.scene,{colors:[a.kit.shirt,a.kit.shirt2],homeName:a.name,awayName:o.name,capacity:r.capacity,night:r.night,seed:r.seed,aniso:i,high:this.high});let s=this.stadium.sun;s.castShadow=!0,s.shadow.mapSize.set(this.high?2048:1024,this.high?2048:1024);let c=s.shadow.camera;c.left=-46,c.right=46,c.top=40,c.bottom=-40,c.near=10,c.far=160,s.shadow.bias=-6e-4,s.shadow.normalBias=.03,s.shadow.intensity=.72;let l=e=>({...e}),[u,d]=n(a.kit,o.kit);this.kits=[l(a.kit),l(o.kit),{...u,gk:!0},{...d,gk:!0}];let f=new Gi({map:Eu(),roughness:.4});this.ballMesh=new Kr(new Pi(.135,20,14),f),this.ballMesh.castShadow=!0,this.ball.add(this.ballMesh),this.scene.add(this.ball);let p=this.blobTex(),m=new Or({map:p,transparent:!0,depthWrite:!1,opacity:.5,polygonOffset:!0,polygonOffsetFactor:-3});this.ballShadow=new Kr(new Mi(.5,.5),m),this.ballShadow.rotation.x=-Math.PI/2,this.scene.add(this.ballShadow),this.ring=new Kr(new Ni(.42,.52,36),new Or({color:`#ffffff`,transparent:!0,opacity:.85,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4})),this.ring.rotation.x=-Math.PI/2,this.scene.add(this.ring);let h=new Or({map:p,transparent:!0,depthWrite:!1,opacity:.42,polygonOffset:!0,polygonOffsetFactor:-2});for(let e=0;e<25;e++){let e=new Kr(this.ballShadow.geometry,h);e.rotation.x=-Math.PI/2,e.scale.setScalar(2.1),e.visible=!1,this.blobs.push(e),this.scene.add(e)}let g={shirt:Tu(`#f2dd2e`,a.kit.shirt)>120&&Tu(`#f2dd2e`,o.kit.shirt)>120?`#f2dd2e`:`#e8506e`,shirt2:`#111111`,shorts:`#15171b`,socks:`#15171b`,pattern:`solid`};for(let e=0;e<3;e++){let t=this.newBody(-1);t.f=new Al(g,{...Cl(r.seed*31+e*977,`ES`),boots:`#141414`},0,``,180,256,i),this.scene.add(t.f.group),this.refs.push(t)}this.refs[0].x=-8,this.refs[0].z=6,this.refs[1].x=20,this.refs[1].z=-34.8,this.refs[2].x=-20,this.refs[2].z=34.8,this.reset(t),this.resize()}blobTex(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(0,0,0,0.9)`),n.addColorStop(.5,`rgba(0,0,0,0.45)`),n.addColorStop(1,`rgba(0,0,0,0)`),t.fillStyle=n,t.fillRect(0,0,64,64),new Ei(e)}newBody(e){return{f:null,pid:e,phase:Math.abs(Math.sin(e*12.9898)*43758.5453)%1,head:0,look:0,v:0,pose:jl(),x:0,z:0,ready:0,hold:0}}make(e){let t=this.match.P[e],n=this.kits[(t.pos===`GK`?2:0)+t.team],r=t.info.short.replace(/^[A-ZÁÉÍÓÚÑ]\.\s*/u,``),i=new Al(n,Cl(t.info.id,t.info.nat),t.info.shirt||0,r,t.info.height||180,this.high?512:256,4);return this.scene.add(i.group),i}reset(e){for(this.match=e,this.frames=[],this.acts=[],this.lastAnimT=e.P.map(e=>e.animT),this.bmode=``,this.err.set(0,0,0),this.bv=0,this.lastNet=-99;this.bodies.length<e.P.length;)this.bodies.push(this.newBody(this.bodies.length));this.push(),this.frames[0].reset=!0;for(let t of this.bodies){let n=e.P[t.pid];t.x=n.x-52.5,t.z=n.y-34,t.head=Math.atan2(e.bx-n.x,e.by-n.y),t.v=0,t.ready=0,t.hold=0}this.snap=!0}get lastN(){return this.frames[this.frames.length-1].n}get firstN(){return this.frames[0].n}push(){let e=this.match,t=e.P.length,n=new Float32Array(t*4),r=new Uint8Array(t),i=e.flight&&e.ball===`flight`?e.flight:null;for(let t of e.P){n.set([t.x,t.y,t.fx,t.fy],t.i*4),r[t.i]=+!!t.on;let a=this.lastAnimT[t.i]??0;if(t.anim&&t.animT>a+1e-6&&t.on){let n=t.anim,r=e.stepN,a=0,o=0,s=1,c=t.i;if(i&&i.from===t.i&&i.t<.21&&(a=i.ex-i.sx,o=i.ey-i.sy),n===`kick`){let e=Math.hypot(a,o);(!i||i.from!==t.i||i.kind===`pass`&&e<24&&i.peak<2)&&(n=`pass`)}if(n===`head`&&i&&i.from!==t.i&&(r+=(i.T-i.t)/wu),n===`dive`){let n=i?.gx??t.x,r=i?.gy??t.y+1,a=e.bx-t.x,o=e.by-t.y;s=(n-t.x)*o-(r-t.y)*a>=0?1:-1,c=i?Math.max(.15,Math.min(2.3,i.ez)):.4}!this.acts.some(e=>e.pid===t.i&&e.kind===n&&Math.abs(e.n0-r)<3)&&n!==`run`&&this.acts.push({kind:n,pid:t.i,n0:r,t:0,dur:t.animT,side:s,var:c,dx:a,dy:o})}this.lastAnimT[t.i]=t.anim?t.animT:0}let a=e.owner>=0?e.P[e.owner]:void 0,o=a&&a.pos===`GK`&&a.team===0==(e.dir(0)===1)?a.x<17:!!a&&a.pos===`GK`&&a.x>88;this.frames.push({n:e.stepN,px:n,on:r,ball:[e.bx,e.by,e.bz],state:e.ball,owner:e.owner,hands:!!o&&e.bz>.3,fl:i,ft:i?i.t:0,dead:e.ball===`dead`&&e.dead?e.dead.kind:null,taker:e.dead?.taker??-1,danger:e.danger,reset:!1}),this.frames.length>40&&this.frames.shift(),this.acts.length>60&&(this.acts=this.acts.filter(t=>t.n0>e.stepN-60))}resize(){let e=this.canvas.clientWidth||640,t=this.canvas.clientHeight||360;this.renderer.setPixelRatio(this.pr),this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}snapCamera(){this.snap=!0}render(e,t,n=t){let r=this.frames;this.time+=n;let i=r.length-1;for(;i>0&&r[i].n>e;)i--;let a=r[i],o=r[Math.min(r.length-1,i+1)],s=o.n>a.n?Math.max(0,Math.min(1,(e-a.n)/(o.n-a.n))):0,c=r[Math.max(0,i-1)],l=r[Math.min(r.length-1,i+2)],u=(e,t)=>{let n=c.px[e*4+t],r=a.px[e*4+t],i=o.px[e*4+t],u=l.px[e*4+t];return Math.abs(i-r)>4?s<.5?r:i:r+.5*s*(i-n+s*(2*n-5*r+4*i-u+s*(3*(r-i)+u-n)))},d=o.state===`owned`?o.owner:a.state===`owned`&&s<.6?a.owner:-1;this.owner=a.state===`owned`?a.owner:-1;let f=this.bp.x,p=this.bp.z,m=0;for(let n of this.bodies){let r=n.pid;if(!(s<.5?a.on[r]:o.on[r])){n.f&&(n.f.group.visible=!1);continue}n.f||=this.make(r);let i=u(r,0)-52.5,c=u(r,1)-34,l=0,h=0;t>1e-4&&!this.snap&&(l=(i-n.x)/t,h=(c-n.z)/t,Math.hypot(l,h)>14&&(l=0,h=0));let g=this.match.P[r],_=d===r,v=null;if(_&&(v=Math.atan2(u(r,2),u(r,3))),this.animate(n,i,c,l,h,t,e,v,f,p,g.pos===`GK`,a,o,s,_),!this.shadowsOn){let e=this.blobs[m++];e&&(e.visible=!0,e.position.set(i,.015,c))}}for(;m<this.blobs.length;m++)this.blobs[m].visible=!1;this.moveBall(a,o,s,e,t,d),this.moveRefs(t,a);let h=this.owner>=0?this.bodies[this.owner]:null;this.ring.visible=this.labels&&!!h,h&&(this.ring.position.set(h.x,.02,h.z),this.ring.material.color.set(this.match.P[h.pid].team===this.opts.me?`#ffffff`:`#ff6a5a`)),this.excite+=((a.danger>.6?.45:.05)-this.excite)*Math.min(1,n*1.5),this.acts.some(t=>t.kind===`celebrate`&&e>t.n0&&e<t.n0+40)&&(this.excite=1),this.stadium.update(this.time,this.excite),this.moveCamera(n,a),this.renderer.render(this.scene,this.camera),this.snap=!1}animate(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m){e.v+=(Math.hypot(r,i)-e.v)*Math.min(1,a*14+(a===0?0:.02));let h=e.v;e.x=t,e.z=n;let g=Math.atan2(c-t,l-n),_=null;for(let t of this.acts){if(t.pid!==e.pid)continue;let n=(o-t.n0)*wu,[r,i]=t.kind===`kick`?[-.42,.42]:t.kind===`pass`?[-.3,.32]:t.kind===`head`?[-.5,.45]:t.kind===`throw`?[-.6,.5]:t.kind===`slide`?[0,1.25]:t.kind===`dive`?[0,t.dur+1]:t.kind===`fall`?[0,Math.max(1.5,t.dur)]:t.kind===`catch`?[0,1]:[0,t.dur];n<r||n>i||_&&t.kind===`celebrate`||(t.t=n,_=t)}let v=s??(h>1.4?Math.atan2(r,i):g);s===null&&h<(u?4.5:3)&&(v=g),_&&(_.kind===`kick`||_.kind===`pass`||_.kind===`throw`)&&Math.hypot(_.dx,_.dy)>.5&&(v=Math.atan2(_.dx,_.dy)+(_.kind===`kick`?.12:0)),_&&(_.kind===`dive`||_.kind===`catch`)&&(v=g),_&&(_.kind===`slide`||_.kind===`fall`)&&(v=e.head),this.snap&&(e.head=v);let y=v-e.head;y=Math.atan2(Math.sin(y),Math.cos(y));let b=(_?12:h>4?7:8)*a;e.head+=y*Math.min(1,b);let x=r*Math.sin(e.head)+i*Math.cos(e.head),S=r*Math.cos(e.head)-i*Math.sin(e.head);e.phase+=(x<-.3?-1:1)*h*a/Hl(h);let C=e.pose;if(Ul(C,e.phase,h,this.time,e.pid*1.7),Math.abs(S)>Math.abs(x)&&h>.4){let t=Math.sin(e.phase*Math.PI*2)*Math.min(1,h/3)*16;C[$.hipL]=C[$.hipL]*.4,C[$.hipR]=C[$.hipR]*.4,C[$.abdL]=9+t*Math.sign(S),C[$.abdR]=9+t*Math.sign(S)}if(u){let r=d.danger>.5&&Math.hypot(c-t,l-n)<40&&h<3.5&&!d.hands;e.ready+=(+!!r-e.ready)*Math.min(1,a*5),e.ready>.02&&(this.tmp.set(C),$l(this.tmp,1),tu(C,C,this.tmp,e.ready*(h>1?.6:.9)))}let w=m&&(d.hands||f.hands);if(e.hold+=(+!!w-e.hold)*Math.min(1,a*9),e.hold>.02&&eu(C,e.hold),!_&&d.dead===`throw`&&d.taker===e.pid&&d.ball[2]>1.5&&Ql(C,{kind:`throw`,t:-.6,dur:1,side:1,var:0}),_){if(_.kind===`kick`||_.kind===`pass`){this.tmp2.set(C);let e=Math.max(0,1-Math.abs(_.t)/.42);for(let t of[$.hipL,$.kneeL,$.footL])C[t]=C[t]*(1-e*.6)}Ql(C,_)}let T=g-e.head;T=Math.atan2(Math.sin(T),Math.cos(T))*180/Math.PI,e.look+=((Math.abs(T)>130?0:Math.max(-68,Math.min(68,T)))-e.look)*Math.min(1,a*6),C[$.headY]=e.look;let E=e.f.group;E.visible=!0,E.position.set(t,0,n),E.rotation.y=e.head,mu(e.f.bones,C,Ol)}moveBall(e,n,r,i,a,o){let s=.135,c,l,u,d;if(e.fl&&e.fl===n.fl){let i=(e.ft+(n.ft-e.ft)*r)/e.fl.T,a=t(e.fl,Math.min(1,i));[c,u,l]=a,d=`f${e.n-e.ft}`,d=`flight`}else if(e.fl){let i=Math.min(1,(e.ft+r*wu)/e.fl.T),a=t(e.fl,i),o=Math.max(0,(e.ft+r*wu-e.fl.T)/wu)/Math.max(.01,1-Math.min(.99,(e.fl.T-e.ft)/wu)),s=Math.min(1,o);c=a[0]+(n.ball[0]-a[0])*s,u=a[1]+(n.ball[1]-a[1])*s,l=a[2]+(n.ball[2]-a[2])*s,d=`flight`}else c=e.ball[0]+(n.ball[0]-e.ball[0])*r,u=e.ball[1]+(n.ball[1]-e.ball[1])*r,l=e.ball[2]+(n.ball[2]-e.ball[2])*r,d=e.state,Math.hypot(n.ball[0]-e.ball[0],n.ball[1]-e.ball[1])>7&&(c=n.ball[0],u=n.ball[1],l=n.ball[2],d=`jump`);if(c-=52.5,u-=34,o>=0&&e.state===`owned`&&n.state===`owned`&&e.owner===n.owner){let t=this.bodies[o],r=Math.sin(t.head),i=Math.cos(t.head);if(e.hands||n.hands)c=t.x+r*.36,u=t.z+i*.36,l=1.16,d=`hands`;else{let e=(t.phase%1+1)%1,n=.42+Math.min(1,t.v*.13)*4*e*(1-e)*.8;c=t.x+r*n+i*-.1,u=t.z+i*n-r*-.1,l=0,d=`foot`+o}}if(e.dead===`throw`&&e.taker>=0&&e.ball[2]>1.5){let t=this.bodies[e.taker];c=t.x-Math.sin(t.head)*.12,u=t.z-Math.cos(t.head)*.12,l=2.02,d=`throwhold`}l=Math.max(0,l)+s,this.snap||d===`jump`?this.err.set(0,0,0):d!==this.bmode&&(this.err.set(this.bp.x-c,this.bp.y-l,this.bp.z-u),this.err.length()>3&&this.err.set(0,0,0)),this.bmode=d,this.err.multiplyScalar(Math.exp(-a*13));let f=c+this.err.x,p=Math.max(s,l+this.err.y),m=u+this.err.z,h=f-this.bp.x,g=m-this.bp.z,_=Math.hypot(h,g);_>1e-4&&_<5&&this.ballMesh.quaternion.premultiply(new pt().setFromAxisAngle(new G(g/_,0,-h/_),_/s*(p>.23500000000000001?.35:1))),a>1e-4&&_<5&&(this.bv+=(h/a-this.bv)*Math.min(1,a*5)),this.bp.set(f,p,m),this.ball.position.copy(this.bp),this.ballShadow.position.set(f,.014,m),this.ballShadow.scale.setScalar(1+p*.08),this.ballShadow.material.opacity=.5/(1+p*.25),Math.abs(f)>53.6&&Math.abs(f)<55.5&&Math.abs(m)<3.7&&p<2.5&&i-this.lastNet>30&&(this.lastNet=i,this.stadium.nets.shake(+(f>0),.75))}moveRefs(e,t){let n=this.bp,r=e=>this.match.absX(e,this.match.offsideLine(e))-52.5,i=this.match.dir(0),a=r(i===1?0:1),o=r(+(i===1)),s=[[Math.max(-44,Math.min(44,n.x*.86-Math.sign(n.x||1)*5)),Math.max(-26,Math.min(26,n.z*.55+(n.x>0?9:-9)))],[Math.max(0,Math.min(52.5,Math.max(a,0))),-34.9],[Math.min(0,Math.max(-52.5,Math.min(o,0))),34.9]];this.refs.forEach((r,i)=>{let[a,o]=s[i];this.snap&&(r.x=a,r.z=o,r.v=0);let c=a-r.x,l=o-r.z,u=Math.hypot(c,l),d=u<.6?0:Math.min(i?6.2:5.6,u*.8),f=r.v+Math.max(-4*e,Math.min(4*e,d-r.v)),p=u>.01?c/u*f:0,m=u>.01?l/u*f:0;this.animate(r,r.x+p*e,r.z+m*e,p,m,e,-999,null,n.x,n.z,!1,t,t,0,!1)})}moveCamera(e,t){let n=this.camera,r=this.bp,i=this.snap?1:1-Math.exp(-e*2.6),a=n.aspect,o=Math.max(1,1.6/a),s=this.stadium.sun;if(this.cam===`tv`){let a=Math.max(0,Math.min(1,(900-this.canvas.clientWidth)/500)),s=Math.max(-43,Math.min(43,r.x)),c=Math.max(-24,Math.min(22,r.z*(.78+a*.12))),l=this.snap||e<.001?0:Math.max(-9,Math.min(9,this.bv*.55));this.tgt.x+=(Math.max(-43,Math.min(43,s+l))-this.tgt.x)*i,this.tgt.z+=(c-this.tgt.z)*i;let u=Math.min(5,Math.max(0,r.y-2)*.5);this.tgt.y+=(.6+u-this.tgt.y)*(this.snap?1:1-Math.exp(-e*4));let d=(t.danger>.8&&Math.abs(r.x)>26?.8:1)+Math.min(.3,Math.max(0,r.y-3)*.035);this.zoom+=(d-this.zoom)*(this.snap?1:1-Math.exp(-e*1.1)),n.fov=(20.5-a*7.5)*this.zoom*Math.min(1.35,o),n.position.set(this.tgt.x*.78,17.5,58),n.lookAt(this.tgt.x,this.tgt.y,this.tgt.z-.5)}else if(this.cam===`behind`){let e=this.match.dir(this.opts.me);this.tgt.x+=(r.x-this.tgt.x)*i,this.tgt.z+=(r.z*.8-this.tgt.z)*i,n.fov=38*Math.min(1.3,o),n.position.set(Math.max(-66,Math.min(66,this.tgt.x-e*19)),8.2,this.tgt.z*.85),n.lookAt(this.tgt.x+e*9,.4,this.tgt.z)}else if(this.cam===`goal`){let e=this.tgt.y,t=this.snap?r.x>=0?1:-1:e||1;this.tgt.y=t,this.tgt.x+=(r.x-this.tgt.x)*i,this.tgt.z+=(r.z-this.tgt.z)*i,n.fov=34*Math.min(1.3,o),n.position.set(t*60.5,5.6,10.5),n.lookAt(this.tgt.x*.9,.9,this.tgt.z*.9)}else if(this.cam===`orbit`){let e=this.orbit;n.fov=34,n.position.set(e.x+Math.sin(e.a)*e.r,e.h,e.z+Math.cos(e.a)*e.r),n.lookAt(e.x,1,e.z)}else this.tgt.set(0,0,0),n.fov=33*o,n.position.set(0,62,82),n.lookAt(0,0,4);n.updateProjectionMatrix();let c=this.cam===`full`||this.cam===`orbit`?0:this.tgt.x*.95,l=this.cam===`full`?62:46,u=s.shadow.camera;u.right!==l&&(u.left=-l,u.right=l,u.updateProjectionMatrix());let d=.5,f=Math.round(c/d)*d;s.position.set(f-38,62,34),s.target.position.set(f,0,0)}measure(e){this.opts.quality&&this.opts.quality!==`auto`||e>200||(e>27?(this.slow++,this.fast=0):e<14?this.fast++:this.slow=Math.max(0,this.slow-.2),this.slow>45&&(this.slow=0,this.pr>1.3?this.pr=Math.max(1.1,this.pr*.78):this.shadowsOn?this.setShadows(!1):this.pr>.75&&(this.pr=.75),this.resize()))}setShadows(e){this.shadowsOn=e,this.stadium.sun.castShadow=e}screenOf(e){let t=this.bodies[e];if(!t?.f?.group.visible)return null;let n=new G(t.x,2.25,t.z).project(this.camera);return n.z>1||Math.abs(n.x)>1.05||Math.abs(n.y)>1.05?null:[(n.x+1)/2,(1-n.y)/2]}dispose(){for(let e of[...this.bodies,...this.refs])e.f?.dispose();this.stadium.dispose(),this.renderer.dispose()}};export{e as LAG,Du as MatchView};